# Riffline for iPhone and iPad

A small Swift app around the same `game` folder the web edition uses. The whole game is inside the app, so it plays
without a connection. Only YouTube needs one. There is no account, no tracking and no server.

| File | What it does |
| --- | --- |
| `Riffline/App.swift` | Starts the app, keeps sound on with the silent switch, opens shared links |
| `Riffline/GameController.swift` | Shows the game full screen and answers its messages (share, YouTube) |
| `Riffline/BundleFiles.swift` | Gives the page its files at `riffline://game/` |
| `Riffline/VideoPlayer.swift` | YouTube's own player, in its own web view, identified the way YouTube asks |
| `Riffline/Smoke.swift` | A self-check for the simulator, left out of store builds |

`node --test scripts/ios.test.cjs` checks the project from any computer. Building needs a Mac with Xcode 26 or later.

## On the Mac

```bash
python3 ios/smoke.py                                  # plays a song in the simulator
APPLE_TEAM_ID=XXXXXXXXXX bash ios/build.sh            # builds, signs and checks, sends nothing
APPLE_TEAM_ID=XXXXXXXXXX bash ios/build.sh --upload   # also sends it to TestFlight
```

The team ID is the ten characters under Membership on developer.apple.com. The build signs with the Apple account
signed in to Xcode on that Mac. No Apple password or key is stored in this repository or in GitHub.

## TestFlight

Before the first upload, in App Store Connect: Apps, **+**, New App, iOS, bundle ID `com.riffline.mobile`. The ID appears
in the list after one build without `--upload`. It cannot change once the app exists.

In App Store Connect, TestFlight, add yourself as an internal tester: internal testers get a build as soon as Apple has
processed it. External testers wait for a short review by Apple first.

If a build stops:

- **`Failed to Use Accounts`** while sending: open Xcode on the Mac, Settings, Accounts, and sign in again.

## Good to know

- Shared links made in the app start with `riffline://open/` and open the app. Once the web edition has an address, put
  it in `site` in `game/platform.js` so the links also work for people without the app.
- The sound a player adds stays on the device, in the app's own storage. Deleting the app deletes it.
