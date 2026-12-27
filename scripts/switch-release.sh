#!/usr/bin/env bash
# Run on the release host (or a disposable local fixture).
# Compare-and-switch under one lock for full and document publications.
set -euo pipefail
root="${1:?release root required}"
expected="${2:?expected current release required}"
next="${3:?next release required}"
valid() {
  [[ "$1" =~ ^releases/[A-Za-z0-9][A-Za-z0-9._-]*$ ]]
}
valid "$expected" && valid "$next" || { echo "INVALID_RELEASE_TARGET" >&2; exit 6; }
cd "$root"
exec 9>.publish-switch.lock
flock -x -w 15 9 || { echo "PUBLISH_BUSY" >&2; exit 6; }
if [ "$(readlink current)" != "$expected" ]; then
  echo "PUBLISH_RELEASE_CHANGED: current release no longer matches the expected release" >&2
  exit 6
fi
if [ ! -d "$next" ] || [ -L "$next" ] || [ ! -s "$next/index.html" ] || [ -L "$next/index.html" ]; then
  echo "INVALID_RELEASE_CONTENT" >&2
  exit 6
fi
temporary="$(mktemp -d .release-switch.XXXXXX)"
trap 'rm -rf -- "$temporary"' EXIT
ln -s -- "$next" "$temporary/current"
mv -Tf -- "$temporary/current" current
