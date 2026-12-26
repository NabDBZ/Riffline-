#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Builds the iPhone and iPad app on a Mac, checks it, and can send it to TestFlight (ios/README.md).
#   APPLE_TEAM_ID=XXXXXXXXXX bash ios/build.sh            builds and checks, sends nothing
#   APPLE_TEAM_ID=XXXXXXXXXX bash ios/build.sh --upload   also sends it to App Store Connect
#
# It signs with the Apple account signed in to Xcode on this Mac. No Apple password or key is read here or kept in
# GitHub. Kept to what the Mac's own bash (3.2) understands.
set -euo pipefail
umask 077

fail() { echo "build: $*" >&2; exit 1; }

case "${1:-}" in
  '') upload=no ;;
  --upload) upload=yes ;;
  *) fail "Unknown option: $1 (only --upload)" ;;
esac
[[ $(uname -s) == Darwin ]] || fail "iPhone apps are built on a Mac."
team=${APPLE_TEAM_ID:-}
[[ $team =~ ^[A-Z0-9]{10}$ ]] || fail "Set APPLE_TEAM_ID to the ten characters shown under Membership on developer.apple.com."

ios=$(cd "$(dirname "$0")" && pwd -P)
version=$(tr -d '[:space:]' < "$ios/../VERSION")
free=$(df -Pk "$ios" | awk 'NR == 2 { print int($4 / 1048576) }')
[[ $free -ge 5 ]] || fail "Only $free GB free on this Mac: free up at least 5 GB."

# Apple accepts apps built with Xcode 26 or later. The Mac's current Xcode is used when it is recent enough, otherwise
# the first recent one in /Applications, for this build only.
recent() { [[ -x "$1/usr/bin/xcodebuild" ]] && DEVELOPER_DIR="$1" xcodebuild -version 2>/dev/null |
  awk '/^Xcode / { split($2, v, "."); ok = v[1] >= 26 } END { exit !ok }'; }
xcode=
for candidate in "${DEVELOPER_DIR:-}" "$(xcode-select -p 2>/dev/null || true)" /Applications/Xcode*.app/Contents/Developer; do
  if [[ -n $candidate ]] && recent "$candidate"; then xcode=$candidate; break; fi
done
[[ -n $xcode ]] || fail "No Xcode 26 or later on this Mac. Install one from the Mac App Store and open it once."
export DEVELOPER_DIR=$xcode
xcode_version=$(xcodebuild -version | head -1)
echo "Riffline $version, $xcode_version"

scratch=$(mktemp -d "${TMPDIR:-/tmp}/riffline-ios.XXXXXX")
trap 'rm -rf "$scratch"' EXIT
logs=${IOS_LOG_DIR:-$ios/build/logs}
mkdir -p "$logs"

# Apple's own tools first in PATH: with Homebrew's rsync ahead, the export step fails.
xcode_step() {
  local step=$1; shift
  echo "xcodebuild: $step (log: $logs/$step.log)"
  if ! PATH="/usr/bin:/bin:/usr/sbin:/sbin:$PATH" xcodebuild "$@" > "$logs/$step.log" 2>&1; then
    grep -E '(^|[^a-z])error:|errSec|No profiles|No Accounts|requires a development team' "$logs/$step.log" | sort -u | tail -20 >&2 || true
    tail -30 "$logs/$step.log" >&2
    fail "The $step step stopped. If the lines above mention signing or an account, open Xcode on this Mac: Settings, Accounts."
  fi
}

archive="$scratch/Riffline.xcarchive"
xcode_step archive -project "$ios/Riffline.xcodeproj" -scheme Riffline -configuration Release \
  -destination 'generic/platform=iOS' -derivedDataPath "$scratch/derived" -archivePath "$archive" \
  -allowProvisioningUpdates DEVELOPMENT_TEAM="$team" MARKETING_VERSION="$version" archive

app="$archive/Products/Applications/Riffline.app"
[[ -d $app ]] || fail "The archive holds no Riffline.app."
codesign --verify --deep --strict "$app"
codesign --display --entitlements - --xml "$app" > "$scratch/entitlements.plist" 2>/dev/null
python3 "$ios/check-app.py" "$app" "$scratch/entitlements.plist" "$version" "$team"

if [[ $upload == yes ]]; then
  # Xcode gives each upload the next free build number.
  python3 - "$scratch/export.plist" "$team" <<'PY'
import plistlib, sys
with open(sys.argv[1], "wb") as file:
    plistlib.dump({"method": "app-store-connect", "destination": "upload", "signingStyle": "automatic",
                   "teamID": sys.argv[2], "manageAppVersionAndBuildNumber": True, "uploadSymbols": True}, file)
PY
  xcode_step upload -exportArchive -allowProvisioningUpdates -archivePath "$archive" \
    -exportOptionsPlist "$scratch/export.plist" -exportPath "$scratch/export"
  result="Sent to App Store Connect. It shows up in TestFlight once Apple has processed it."
else
  result="Built and checked. Nothing was sent to Apple."
fi
echo "$result"
if [[ -n ${GITHUB_STEP_SUMMARY:-} ]]; then
  printf '### Riffline %s\n\n%s\n\n- Commit: %s\n- %s\n' "$version" "$result" "${GITHUB_SHA:-?}" "$xcode_version" >> "$GITHUB_STEP_SUMMARY"
fi
