#!/usr/bin/env bash
# Usage: scripts/publish-document.sh <path-in-repo> [--apply]
# Publishes one committed document from origin/main to the live site without an Astro build.
set -euo pipefail
path="${1:?usage: publish-document.sh <path> [--apply]}"
apply="${2:-}"
repo="babunidev/babuni.dev"
key="$HOME/.ssh/id_ed25519_babuni_deploy"
server="babunideploy@89.167.120.88"
remote="/var/www/babuni.dev"
ssh_cmd="ssh -i $key -o IdentitiesOnly=yes -o BatchMode=yes"

cd "$(dirname "$0")/.."
git fetch -q origin main
work="$(mktemp -d)"
agent_started=0
trap 'rm -rf "$work"; if [ "$agent_started" = 1 ]; then ssh-agent -k >/dev/null 2>&1 || true; fi' EXIT
if ! ssh-add -l 2>/dev/null | grep -q "babuni.dev deployment"; then
  [ -t 0 ] || { echo "SSH_KEY_NOT_LOADED: unlock the deployment key in your SSH agent first" >&2; exit 3; }
  eval "$(ssh-agent -s)" >/dev/null
  agent_started=1
  ssh-add "$key"
fi

previous="$($ssh_cmd -n "$server" "readlink $remote/current")"
[[ "$previous" =~ ^releases/[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || { echo "INVALID_RELEASE_TARGET" >&2; exit 6; }
echo "Live release: $previous"
mkdir -p "$work/site" "$work/out"
rsync -a --delete -e "$ssh_cmd" "$server:$remote/$previous/" "$work/site/"
git show "origin/main:$path" > "$work/source.md"
node --experimental-strip-types scripts/publish-document.mjs \
  --site "$work/site" --out "$work/out" --repo "$repo" --path "$path" --from "$work/source.md" >/dev/null
node scripts/check-built-secrets.mjs "$work/out"
node scripts/check-public-text.mjs "$work/out"

changed=0
echo "--- files this document feeds ---"
while IFS= read -r f; do
  if cmp -s "$work/site/$f" "$work/out/$f"; then echo "unchanged  $f"
  else echo "CHANGED    $f"; changed=$((changed+1)); fi
done < <(cd "$work/out" && find . -type f | sed 's|^\./||' | sort)

if [ "$changed" -eq 0 ]; then echo "Nothing to publish."; exit 0; fi
if [ "$apply" != "--apply" ]; then echo "Dry run: $changed file(s) would change. Add --apply to publish."; exit 0; fi

release="$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short origin/main)-doc"
echo "Creating release $release"
$ssh_cmd -n "$server" "cd $remote && mkdir releases/$release && cp -al $previous/. releases/$release/"
rsync -rtc --chmod=F644,D755 -e "$ssh_cmd" "$work/out/" "$server:$remote/releases/$release/"
$ssh_cmd -n "$server" "cd $remote/releases/$release && printf '%s\n' $release > release.txt.tmp && mv -f release.txt.tmp release.txt && test -s index.html"
$ssh_cmd "$server" bash -s -- "$remote" "$previous" "releases/$release" < scripts/switch-release.sh
# Verify both the release marker and a successful public homepage response.
# Only roll back if our own release is still current.
live="$(curl -fsS --max-time 20 "https://www.babuni.dev/release.txt?check=$(date +%s)" || true)"
homepage="$(curl -sS --max-time 20 -o /dev/null -w '%{http_code}' "https://www.babuni.dev/" || true)"
if [ "$live" != "$release" ] || [ "$homepage" != 200 ]; then
  if $ssh_cmd "$server" bash -s -- "$remote" "releases/$release" "$previous" < scripts/switch-release.sh; then
    echo "VERIFY_FAILED: restored the previous release" >&2
  else
    echo "VERIFY_FAILED: automatic rollback refused; inspect current release" >&2
  fi
  exit 5
fi
echo "Published and verified: $release"
echo "Rollback: ssh ... 'cd $remote && ln -s $previous .rb && mv -Tf .rb current'"
