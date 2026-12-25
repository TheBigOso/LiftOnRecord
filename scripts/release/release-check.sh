#!/usr/bin/env bash
# Release check (GYM-93.3, GYM-80.1, GYM-43): export the release build of the app with no test flag, then fail if any
# bundle (web client, web server, and native bundles when asked) holds test-only code or anything shaped like a secret.
#
# Usage:
#   scripts/release/release-check.sh                 export web, scan dist/client and dist/server
#   scripts/release/release-check.sh --native        also export ios and android and scan those bundles
#   scripts/release/release-check.sh --scan <dir>    scan an existing export folder only (no build)
#   KEEP=1 scripts/release/release-check.sh          keep the temp export folder for a look afterwards
#
# The export runs under flock -o /tmp/gym-heavy.lock so it never fights other heavy jobs on a shared machine.
# Exit code 0 when clean, 1 when the scan finds anything, 3 when the export itself fails.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../.." && pwd)"
app="${APP_DIR:-$repo/liftonrecord}"
lock="${HEAVY_LOCK:-/tmp/gym-heavy.lock}"
scanner="$here/scan_bundles.py"

native=0
scan_only=""
while [ $# -gt 0 ]; do
  case "$1" in
    --native) native=1 ;;
    --scan) scan_only="${2:?folder}"; shift ;;
    -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "unknown option $1" >&2; exit 2 ;;
  esac
  shift
done

if [ -n "$scan_only" ]; then
  exec python3 -I "$scanner" "$scan_only"
fi

# A release build must never carry the test flag, from the shell or from a .env file Expo would load.
unset EXPO_PUBLIC_TEST_BUILD
for envfile in "$app"/.env "$app"/.env.local "$app"/.env.production "$app"/.env.production.local; do
  if [ -f "$envfile" ] && grep -Eq '^[[:space:]]*(export[[:space:]]+)?EXPO_PUBLIC_TEST_BUILD=' "$envfile"; then
    echo "FAIL: $envfile sets EXPO_PUBLIC_TEST_BUILD; a release build must not." >&2
    exit 1
  fi
done

out="$(mktemp -d "${TMPDIR:-/tmp}/gym-release-XXXXXX")"
if [ "${KEEP:-0}" != "1" ]; then trap 'rm -rf "$out"' EXIT; fi
log="$out/export.log"
echo "release export into $out (log $log)"

export_platform() {
  local platform="$1" dest="$2"
  # NODE_ENV=production and no --dev: the same settings a store or hosting release uses.
  if ! (cd "$app" && NODE_ENV=production CI=1 flock -o "$lock" npx expo export -p "$platform" --output-dir "$dest" --clear) >>"$log" 2>&1; then
    echo "FAIL: expo export -p $platform failed; last lines of the log:" >&2
    tail -20 "$log" >&2
    exit 3
  fi
}

export_platform web "$out/web"
targets=("$out/web")
if [ "$native" = "1" ]; then
  export_platform ios "$out/ios"
  export_platform android "$out/android"
  targets+=("$out/ios" "$out/android")
fi

for t in "${targets[@]}"; do
  echo "== $(basename "$t"): $(find "$t" -type f | wc -l) files"
done
if python3 -I "$scanner" "${targets[@]}"; then
  echo "RELEASE CHECK PASSED"
else
  echo "RELEASE CHECK FAILED: remove the test code or secrets above before releasing." >&2
  [ "${KEEP:-0}" = "1" ] && echo "export kept at $out" >&2
  exit 1
fi
