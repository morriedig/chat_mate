# iOS App

The iOS app is a Capacitor shell that loads the live app at `/chat_mate/app/` (`server.url` in `frontend/capacitor.config.ts`, which replaced `capacitor.config.json` so one file can describe both apps); `/chat_mate/` is a landing page that forwards older builds there.
Pushing to `master` updates the app content too; a new App Store / TestFlight build is only needed when the native shell changes (icon, permissions, Capacitor version) or the lock screen widget's data or code changes.

Loading the live site keeps the request origin at `https://morriedig.github.io`, so the Apps Script `ALLOWED_ORIGINS` property does not need a `capacitor://localhost` entry.

## Build

```bash
cd frontend
npm install   # capacitor.config.ts needs the typescript devDependency
npm run build && npx cap sync ios
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -archivePath build/ChatMate.xcarchive archive \
  CURRENT_PROJECT_VERSION=<build number> MARKETING_VERSION=<version> \
  DEVELOPMENT_TEAM=<team id> CODE_SIGN_STYLE=Automatic -allowProvisioningUpdates \
  -authenticationKeyPath <.p8 path> -authenticationKeyID <key id> -authenticationKeyIssuerID <issuer id>
```

Team ID and App Store Connect API key values stay outside the repo. The build number and version go on the command line so the app and the lock screen widget get the same values (see "Build number and upload" below).

- Bundle ID: `com.morrie.chatmate`
- iPhone only, portrait, iOS 15+
- Capacitor 8+ is required: apps built with the iOS 27 SDK must use the UIScene life cycle (`SceneDelegate.swift`), and the Capacitor 7 template crashes on launch without it
- Native plugins: `@capgo/capacitor-speech-recognition` (speech input; `@capacitor-community/speech-recognition` has no Swift Package support) and `@capacitor-community/text-to-speech`. `src/utils/stt.js` and `tts.js` use them when `Capacitor.isNativePlatform()`; adding or upgrading a plugin needs `cap sync ios` and a new TestFlight build
- The App Store Connect app record has to be created once on the website; the API cannot create it.

## Lock screen widget (English app only)

`frontend/ios/App/ChatMateWidget/` is a WidgetKit extension target in `App.xcodeproj` (plan: `docs/plans/lockscreen-widget.md`). It shows one random beginner/intermediate word or pattern with its Chinese meaning, a teaching line and an example, on the lock screen (inline, rectangular) and the home screen (small, medium).

- Bundle ID: `com.morrie.chatmate.widget`; extension deployment target iOS 16 (the app stays iOS 15); display name "Chat Mate 單字"
- No App Group, no stored state, no network: it reads the bundled `widget-data.json`. Each timeline is a fresh shuffle (24 items, words and patterns in turns, one every 20 minutes). On iOS 17+ the "換一則" button (and a tap on the rectangular lock screen widget) runs an intent that does nothing, so the system asks for a new timeline
- The ChatMateWidget scheme is listed by `xcodebuild -list`; building the App scheme builds and embeds the widget
- `frontend/ios/App/WidgetSnapshots/` is not in any target: `timeline-test.swift` tests the shuffle and JSON decoding, `render.swift` writes PNGs of the views on a Mac (commands at the top of each file)

### Widget data

`widget-data.json` is generated from `frontend/src/data/daily/en/{beginner,intermediate}/vocab.yml` and `patterns.yml`:

```bash
cd frontend && npm run widget:data
```

Re-run it after changing those yml files, then upload a new TestFlight build: the data ships inside the app. `src/__tests__/unit/widgetData.spec.js` fails when the committed JSON differs from the yml. CI (`deploy.yml`) does not run vitest, so only local test runs (and the weekly chapter job, which runs vitest before pushing) catch it.

### Project file

The target was added as plain text with fixed `F0C4A7E1D…` object IDs (`objectVersion` 60, classic groups). Two rules keep `npx cap sync ios` working:

- `App` stays the first entry of `targets` (Capacitor edits the first target)
- The first `IPHONEOS_DEPLOYMENT_TARGET` in `project.pbxproj` stays the project's 15.0: Capacitor copies the first one it finds into `CapApp-SPM/Package.swift`, and the widget's 16.0 there would break the app build. `src/__tests__/unit/iosProject.spec.js` checks this and that `App` is first in `targets`; after a sync, `grep platforms ios/App/CapApp-SPM/Package.swift` should show `.iOS(.v15)`

`npx cap migrate` (Capacitor upgrades) rewrites the deployment target of every target, the widget included; set the widget back to 16.0 and the app to 15.0 afterwards.

### Build number and upload

Archive with the command in [Build](#build), filling in `CURRENT_PROJECT_VERSION=<build number> MARKETING_VERSION=<version>` (for example `6` and `1.0`). Values on the command line apply to every target, so the app and the widget get the same ones (both targets keep `MARKETING_VERSION = 1.0`, `CURRENT_PROJECT_VERSION = 1` in the project).

Check the archive before uploading:

```bash
X=build/ChatMate.xcarchive
/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties' $X/Info.plist   # must print (an iOS App archive, not a Generic Xcode Archive)
ls $X/Products                                                           # only Applications
/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' $X/Products/Applications/App.app/PlugIns/ChatMateWidget.appex/Info.plist
# com.morrie.chatmate.widget
/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' $X/Products/Applications/App.app/PlugIns/ChatMateWidget.appex/Info.plist
# same as the app's
```

- `-allowProvisioningUpdates` registers missing bundle IDs automatically; create `com.morrie.chatmate.widget` in App Store Connect (Identifiers) yourself before the first widget upload instead of relying on it
- The widget needs its own App Store provisioning profile (same "Apple Distribution" certificate, see Upload below), and ExportOptions `provisioningProfiles` needs both entries: `com.morrie.chatmate` and `com.morrie.chatmate.widget`
- Things only a device shows (lock screen monochrome look, the background-less rectangular widget on the wallpaper, real widget sizes) are in `docs/plans/build-6-checklist.md`

## Chinese edition (Chat Mate 華語)

A second app for learning Taiwan Mandarin, built from the same repo. It loads `/chat_mate/zh/app/`; the plan is `docs/plans/zh-edition.md`.

- Bundle ID: `com.morrie.chatmate.zh` (its own App Store Connect app record; never upload it to the English one)
- Native project: `frontend/ios-zh/` (a copy of `ios/` with its own bundle ID, display name, usage descriptions and icon); same iPhone-only, portrait, iOS 15+ settings. When copying `ios/` to `ios-zh/` again, remove the ChatMateWidget target (the widget is English-only)
- `capacitor.config.ts` picks the app from `CHATMATE_EDITION`: unset gives the English config above, `zh` gives the Chinese one (`webDir: dist-zh`, `ios.path: ios-zh`). `VITE_EDITION=zh` makes Vite build the Chinese web app into `dist-zh/`

```bash
cd frontend
CHATMATE_EDITION=zh VITE_EDITION=zh npm run build && CHATMATE_EDITION=zh npx cap sync ios
xcodebuild -project ios-zh/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -archivePath build/ChatMateZh.xcarchive archive \
  DEVELOPMENT_TEAM=<team id> CODE_SIGN_STYLE=Automatic -allowProvisioningUpdates \
  -authenticationKeyPath <.p8 path> -authenticationKeyID <key id> -authenticationKeyIssuerID <issuer id>
```

`npx cap sync ios` without `CHATMATE_EDITION=zh` syncs the English project in `ios/`, not `ios-zh/`. Before uploading, check the archive's bundle ID:

```bash
/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' build/ChatMateZh.xcarchive/Products/Applications/App.app/Info.plist
# com.morrie.chatmate.zh
```

### Upload

Export with **manual** signing; automatic cloud signing fails with "Cloud signing permission error" for the API key. Each bundle ID needs an App Store provisioning profile made from the local "Apple Distribution" certificate (create it with the App Store Connect API `POST /v1/profiles`, type `IOS_APP_STORE`, and install it into `~/Library/MobileDevice/Provisioning Profiles/`). Profiles:

- `com.morrie.chatmate.zh` → "Chat Mate Mandarin App Store"
- `com.morrie.chatmate` (English app) → "Chat Mate App Store"
- `com.morrie.chatmate.widget` (English app's widget) → "Chat Mate Widget App Store"; the English ExportOptions lists both English entries

ExportOptions.plist (kept outside the repo because it holds the team ID): `method` app-store-connect, `destination` upload, `signingStyle` manual, `signingCertificate` Apple Distribution, `provisioningProfiles` {bundle ID: profile name}, `manageAppVersionAndBuildNumber` false. Then `xcodebuild -exportArchive -archivePath … -exportOptionsPlist … -exportPath …` with the same `-authenticationKey*` flags; it prints "Uploaded App".

TestFlight: the internal group "Me" (all builds) exists on both apps.
