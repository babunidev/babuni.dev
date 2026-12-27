#!/usr/bin/env bash
set -euo pipefail
script="$(cd "$(dirname "$0")/.." && pwd)/scripts/switch-release.sh"
root="$(mktemp -d)"
trap 'rm -rf -- "$root"' EXIT
mkdir -p "$root/releases/old" "$root/releases/new" "$root/releases/other" "$root/releases/incomplete"
for release in old new other; do
  printf '%s\n' "$release" > "$root/releases/$release/index.html"
done
ln -s releases/old "$root/current"
bash "$script" "$root" releases/old releases/new
test "$(readlink "$root/current")" = releases/new
# A stale activation or rollback must never replace a newer release.
if bash "$script" "$root" releases/old releases/other; then exit 1; fi
test "$(readlink "$root/current")" = releases/new
# Refuse incomplete or unsafe release targets.
if bash "$script" "$root" releases/new releases/incomplete; then exit 1; fi
if bash "$script" "$root" releases/new ../outside; then exit 1; fi
ln -s old "$root/releases/linked"
if bash "$script" "$root" releases/new releases/linked; then exit 1; fi
test "$(readlink "$root/current")" = releases/new
# A rollback of the currently activated release is allowed.
bash "$script" "$root" releases/new releases/old
test "$(readlink "$root/current")" = releases/old
test "$(cat "$root/current/index.html")" = old
echo "Release switch and rollback fixtures passed."
