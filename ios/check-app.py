#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""Checks a built app before it is sent to Apple (called by build.sh):
check-app.py Riffline.app entitlements.plist version team"""
import filecmp, pathlib, plistlib, sys

app, entitlements, version, team = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4]
game = pathlib.Path(__file__).resolve().parent.parent / "game"
problems = []


def expect(name, value, wanted):
    if value != wanted:
        problems.append(f"{name}: {value!r}, expected {wanted!r}")


info = plistlib.loads((app / "Info.plist").read_bytes())
expect("bundle ID", info.get("CFBundleIdentifier"), "com.riffline.mobile")
expect("version", info.get("CFBundleShortVersionString"), version)
expect("encryption answer", info.get("ITSAppUsesNonExemptEncryption"), False)
expect("privacy file", (app / "PrivacyInfo.xcprivacy").is_file(), True)
expect("icon", (app / "Assets.car").is_file(), True)

with open(entitlements, "rb") as file:
    rights = plistlib.load(file)
expect("team", rights.get("com.apple.developer.team-identifier"), team)

# The very same game as in this commit: no missing, extra or changed file.
files = lambda root: {str(p.relative_to(root)) for p in root.rglob("*") if p.is_file() and p.name != ".DS_Store"}
wanted, inside = files(game), files(app / "game")
expect("missing game files", sorted(wanted - inside), [])
expect("extra game files", sorted(inside - wanted), [])
expect("changed game files", sorted(name for name in wanted & inside if not filecmp.cmp(game / name, app / "game" / name, shallow=False)), [])

if problems:
    sys.exit("check-app: " + "\ncheck-app: ".join(problems))
print(f"Checked: {info['CFBundleIdentifier']} {version}, {len(inside)} game files.")
