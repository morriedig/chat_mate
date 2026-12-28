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

`frontend/ios/App/ChatMateWidget/` is a WidgetKit extension target in `App.xcodeproj` (plan: `docs/plans/lockscreen-widget.md`). One extension, three widget kinds (`WidgetBundle`):

- `ChatMateWidget` (英文單字、句型; configurable, see below): a beginner/intermediate word or pattern with its Chinese meaning, a teaching line and an example, on the lock screen (inline, rectangular) and the home screen (small, medium). Inline shows only the word or pattern (a pattern too wide for the line gets its lead and " ...", estimated at 15pt semibold in 214pt)
- `ChatMateExampleWidget` (英文例句, lock screen rectangular and home screen small / medium; configurable): on the lock screen the same item's example (`lockExample` when the yml has a shorter one) and its Chinese, meant to sit to the right of the first one; on the home screen (sizes `.exampleSmall` / `.exampleMedium`) a small label with the word or pattern practised, the example in larger type and its Chinese (only with 顯示中文; whole or not drawn), a random batch (no 跟鎖定畫面同一則), with the 換一則 button
- `ChatMateQuizWidget` (英文小測驗, home screen small / medium only; intent `QuizWidgetConfiguration`, parameter `content` of the existing enum `WidgetContentOption`, tag 2): question face = the Chinese meaning (a pattern's `when` in small text under it when it fits whole and has no Latin letter: a `when` that quotes English would give the answer away, so 20 of the 50 patterns show the meaning alone; the meaning itself is not filtered) plus 「英文怎麼說？」 and a 「看答案」 button (the first layer at 17pt `.title` when it fits, its widest unbreakable run included, then 15 / 14pt; in the tinted look the pill has a dark fill that is not accented and a 1pt outline, so its accented text keeps 4.5:1); answer face = title, phonetic, English example and a 「下一題」 icon button in the corner (a later speaker button goes inside it). Its own deterministic sequence over all items (`WidgetSchedule.quizItem`, lock screen rounds with seeds run through SplitMix64 and mixed with a constant, so the order is not the word card's), position = 20-minute slot + `quizOffset`. State in the extension's own UserDefaults: `quizOffset` and `quizRevealedPosition` (the question whose answer is turned over, stored as "<position>|<item id>" (`QuizSlot`); the answer shows only while the current position and item id both equal it, so the next slot, 下一題 and a pool changed by an app update return to the question); two quiz widgets share both. `RevealQuizIntent` carries the shown question's position and item id as parameters (not worked out again when it runs, so a tap at a slot change turns over the question on screen). `RevealQuizIntent` / `NextQuizIntent` (iOS 17, `isDiscoverable = false`) reload only the quiz kind (its kind string is written once, `ChatMateQuizWidget.kindString`). iOS 16 (no working buttons): the question (the meaning) with the answer in small text under it; the last layers, the cut last resort too, are the question alone. Buttons need an unlocked phone (stated in the widget description). Layers are `HomeLayer.layers` (WidgetViews.swift); render.swift keeps its own reference copy
- Settings (long press the widget → 編輯小工具; on the lock screen: long press → 自訂 → tap the widget): 內容 (單字和句型輪流 default / 只有單字 / 只有句型) on all three kinds; on 英文單字、句型 also 解釋 (中文 default / 英文 / 隱藏: the parameter `explanation`, enum `WidgetExplanationOption`; 英文 puts the item's `definition`, a simple English explanation, where the Chinese meaning was and shows no other Chinese; 隱藏 leaves no Chinese and no explanation), on 英文例句 also 顯示中文 (a Boolean `showChinese`, default shown; it has no English option because it only has the example and its translation; read as `.chinese` / `.hidden`; given `.english` anyway it reads as `.chinese`, in one place: `WidgetExplanation.forExampleWidget`, which `WidgetText.value(_:in:)` applies to the example size and `ExampleLayout.candidates(explanation:)` uses, so the views, `strings(for: .example)` and the layout list agree). No Chinese on any size when 解釋 is not 中文: while the views take their text only through `WidgetText.value(_:in:)`, what they draw and the per-size field list the render / timeline-test no-CJK check reads agree; `iosProject.spec.js` blocks the common direct reads, and the one exception is the inline title, cut by `WidgetInline` from `lockTitle` / `inlineTitle` (a " ..." added, no CJK character). Implemented as an `IntentConfiguration` with `ChatMateWidget/ChatMateWidget.intentdefinition` (SiriKit custom intents, iOS 14+, so iOS 16 can configure too and the kind stays one kind); Xcode generates `WordWidgetConfigurationIntent`, `ExampleWidgetConfigurationIntent` and `QuizWidgetConfigurationIntent` (內容 only) in the widget target. Enum numbers in the definition (mixed 1, wordsOnly 2, patternsOnly 3; chinese 1, english 2, hidden 3) may only be added to; the intent names, the parameter names (`content`, `explanation`, `showChinese`) and the enum value names may not change either (a later move to AppIntent reconnects the saved settings through them; the third value of 解釋 is `hidden`, not `none`, which clashes with `Optional.none`), and an option only one of the widgets needs goes in a new enum. The system stores the values; a widget placed before the settings existed has none and reads as the defaults. Both kinds with the same 內容 show the same lock screen item and change together. 英文單字、句型 also has 跟鎖定畫面同一則 (a Boolean `followLock`, tag 5, default off; read by `WidgetOptions.followLock`, nil as off): on, small / medium (also the 今天顯示 page) use the lock schedule and the `.rectangular` pool (`WidgetSchedule.usesLockSchedule(family:followLock:)`, `pool(family:data:content:followLock:)`), so with the same 內容 they show the lock screen rectangle's item and change with it and with 換一則; off, they keep the random batch. Lock screen families are not affected; the 英文例句 widget has no such setting
- The kind strings are a contract: renaming one makes the widgets users have added disappear

- Bundle ID: `com.morrie.chatmate.widget`; extension deployment target iOS 16 (the app stays iOS 15); display name "Chat Mate 單字"
- No App Group, no network: it reads the bundled `widget-data.json`. The lock screen sizes pick the item from the time (20-minute slots on the local clock) plus an offset, so the two rectangular kinds show the same item and change together (while they have the same 內容 setting); the home screen sizes get a fresh shuffle per timeline (24 items, words and patterns in turns, one every 20 minutes). On iOS 17+ the "換一則" button (and a tap on either rectangular lock screen widget) runs an intent (`NextItemIntent`) that adds 1 to the offset in the extension's own `UserDefaults.standard` and reloads every timeline (`reloadAllTimelines`; the quiz kind comes back unchanged, its state is its own), so the lock screen pair moves on together. The quiz kind has its own pair of intents that reload only `ChatMateQuizWidget` (`reloadTimelines(ofKind:)`): `RevealQuizIntent` and `NextQuizIntent`. The quiz is a fixed sequence on the home screen (no random batch: the same position gives the same item in every quiz widget, the position moves with the slot and `quizOffset`), not a reshuffle per timeline like the other two kinds. The stored values (the offset, `quizOffset`, `quizRevealedPosition`) are declared in `ChatMateWidget/PrivacyInfo.xcprivacy` (UserDefaults, reason CA92.1), which is in the widget target's Resources
- Layout of small / medium, by 解釋: with 中文 (the default; rules in docs/plans/lockscreen-widget.md 〈中文模式的文字不截斷〉) every sentence (title, phonetic, meaning, note / `when`, example, ✗ ✓) is shown whole or left out, never cut at the default text size: shorter text first (the item's own `lockExample`), then one size smaller (`WidgetTextSize.bodySmall` / `captionSmall`, written-out points), then the secondary line dropped (title row and meaning stay together at the top; when only one group is left under the meaning, the example or the note / `when`, it is centered in the height left, at least 8pt from the meaning, decided by what the layer shows and not by its name; the meaning alone stays at the top); the cutting layouts remain only as the last resort at big Dynamic Type. 英文 and 隱藏 keep their older rule on purpose (a cut explanation before no explanation). `render ... --zh-only` checks the 中文 rule on SE and 17 Pro; combinations of id, device and size the owner agreed may stay cut go in `WidgetSnapshots/zh-default-exceptions.json` (`{"exceptions": [{id, device, size, reason}]}`; size small or medium); only the user can agree to an entry, and render fails when an id is no longer in the data. The home screen example / quiz cards (`render ... --home-only`) have the same kind of file, `WidgetSnapshots/home-default-exceptions.json` (same form, size `example-small`): the three SE 英文例句 small ids the owner agreed to (`pattern:intermediate:where-youre-coming-from`, `building-on`, `status-update`, shown with 中文 and with it hidden), and nothing else. It exempts only SE × the example card's small size; any other device or size, and the quiz, still needs 0 cut text. render reports an id that is not in the data ("is not in the data any more"), an entry that is not cut any more, a file that is not that JSON, a device other than `se` or a size other than `example-small` (both files are read, checked and reported by the same functions, the messages name the file). A closing mark (，。；：？！、, closing brackets and quotes, and the ellipsis …) at the start of a line is a problem on every home card, the small and medium widget and the lock screen (`lineStartProblems` and `checkLockLineStarts` in render.swift; `widget-data.json` glues them to the character before them with U+2060, see `keepClosingPunctuation` in `scripts/build-widget-data.mjs`).
- The ChatMateWidget scheme is listed by `xcodebuild -list`; building the App scheme builds and embeds the widget
- Speaker button (iOS 17+, plan `docs/plans/lockscreen-widget.md` 〈發音按鈕〉): the word card (small, medium), the example card (small, medium) and the quiz answer have a speaker icon (`speaker.wave.2`, VoiceOver 「聽發音」, the same words as the app's own pronunciation button) beside "換一則" / "下一題" (the corner button stays in the corner, the speaker is inside it). A tap does not open the app: `SpeakTextIntent` (`ChatMateWidget/SpeakIntent.swift`, an `AudioPlaybackIntent`) runs in the **app's** process and says the text with `AVSpeechSynthesizer` (the en-US voice, else any English one; without one it says nothing). That is why `SpeakIntent.swift` is in both the App and the widget target, the App's `Info.plist` has `UIBackgroundModes: [audio]`, and AppIntents must be a **weak** link in the App (it deploys to iOS 15; `otool -l App.app/App | grep -B2 -A4 AppIntents` shows `LC_LOAD_WEAK_DYLIB`; check it on an unsigned Release build, `xcodebuild -project frontend/ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build`: Xcode's Debug build keeps the code in `App.debug.dylib`). What it says (`WidgetText.spokenText(for:drawnExample:)`): a word's title; a pattern's short title when it has one and it has no "..." / "…" (the synthesizer cannot read a gap), else the example the layer draws (the full one or `lockExample`; `lockExample` when the layer draws none: the buttons sit inside each layer, so the speaker says what that layer shows); the example card says the sentence the layer draws; U+2011 is put back to "-", U+2060 removed, U+00A0 a plain space, and `timeline-test.swift` and `render.swift` (`checkSpeakerTexts`) check that no card says Chinese, an ellipsis or an empty text, and that a layer with an example says that example. The quiz question has no speaker (it would say the answer), nor do the lock screen sizes and iOS 16 (buttons do not work there).
  - Layout: on medium the title row ends 80pt from the right edge (28 for "換一則", an 8pt gap, 44 for the speaker's tap area, which reaches 2pt toward the corner and 18pt toward the title) instead of 28, so with the speaker the title of the word card, the example's label and the quiz answer's title have 52pt less width. This is a deliberate trade-off; the Chinese explanation at the default text size on SE and 17 Pro still has no cut text (render.swift checks it), English and hidden medium titles may be cut a little sooner (they may be cut by design, tail truncation). On small the two buttons sit side by side in the bottom row (the row was already reserved). Tap areas are 44pt, at least 8pt apart, do not overlap and are not over the text (render.swift `checkButtonTapAreas`, which also measures the tap areas the views really draw and compares them with `WidgetLayout.buttonTapRects`).
  - Limits: a locked phone asks to unlock first; the speech ignores the silent switch (`.playback`); the first press after the app was not running starts the app's process, so the sound can come a moment late; other apps' audio is ducked while it speaks and comes back after; the speaker always sets the session to `.playback` (ducking others) and gives it back after the latest speech: the app stops listening as soon as it goes to the background and the recognizer sets its own category every time it starts, so pressing the speaker from the Home Screen never meets a running microphone (a speaker pressed while the app is recording is not reachable on an iPhone), and the music of other apps always returns to its volume; iOS 16 has no speaker.
  - App Review Notes (when uploading): "The widget's speaker button reads the word or sentence on the widget aloud (text-to-speech) when the user taps it. The audio background mode is used only for this: it lets the app finish speaking after the tap without opening the app. The app never plays audio in the background otherwise, and it stops listening to the microphone as soon as it goes to the background."
- `frontend/ios/App/WidgetSnapshots/` is not in any target (commands at the top of each file): `timeline-test.swift` tests the schedule rules (lock screen time-based pick, home screen shuffle), the settings (intent values read as plain ones, pools per 內容, no CJK text with 解釋 英文 or 隱藏, the English explanation only with 英文) and JSON decoding; `render.swift` writes PNGs of the views on a Mac, checks every layout (also with 解釋 隱藏: `-zhoff` folders, `zhoff-` files; and with 解釋 英文: `-en` folders, `-en-` files, checks `en-small` / `en-medium` at 100% on both devices at the default size, plus per size: no room left unused when the explanation is cut or missing, whole titles where a layout needs them, and counter-proofs on synthetic items; a no-CJK check for both; `content-*-{zh,zhoff,en}.png` sheets for the three 內容 settings) and measures the lock screen exclusion list (`lock-screen-excluded.json`, measured with Chinese shown only); `render ... --home-only` runs only the example / quiz home screen checks (docs/plans/lockscreen-widget.md 〈多種樣式〉; also every text's drawn lines against its measure, the buttons' tap-area checks (`checkButtonTapAreas`: 44pt, 8pt apart, not over the text, the views' measured areas against the formula) and what the speaker says (`checkSpeakerTexts`), and the lock screen's line-start checks) and `render ... --home-sheet <png>` draws a sheet of them; `simrender/main.swift` draws the same views in the iOS simulator (iOS fonts; stand-ins for the three intents), including a lock screen mock-up of the two rectangular kinds side by side and a sequence showing they stay in step (its built binary is git-ignored)

### Widget data

`widget-data.json` is generated from `frontend/src/data/daily/en/{beginner,intermediate}/vocab.yml` and `patterns.yml`:

```bash
cd frontend && npm run widget:data
```

Re-run it after changing those yml files, then upload a new TestFlight build: the data ships inside the app. `src/__tests__/unit/widgetData.spec.js` fails when the committed JSON differs from the yml. CI (`deploy.yml`) does not run vitest, so only local test runs (and the weekly chapter job, which runs vitest before pushing) catch it.

Every item also has a `definition` (a simple English explanation, required: `npm run widget:data` and `check:daily` fail without it; how to write one: `frontend/src/data/daily/README.md`), which only the 解釋 英文 setting shows and the app does not read.

After changing beginner/intermediate patterns, words, their Chinese, their `definition`, examples or `lockExample`, also run `render.swift` on a Mac. Vitest catches data that was not regenerated (JSON or exclusion list out of sync); render catches text that no longer fits, and exits 1 when `WidgetSnapshots/lock-screen-excluded.json` is stale: rerun it with `--write-lock-screen-excluded WidgetSnapshots/lock-screen-excluded.json`, then `npm run widget:data`. The list has two columns: `left` (cut in the word/pattern widget even in its short versions) and `right` (the example widget fits none of its layouts); both lock screen widgets leave out every id in either. Renaming or removing an id that is on the list makes the whole `widgetData.spec.js` fail while it loads. How to write a `lockExample`: `frontend/src/data/daily/README.md`.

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
- Things only a device shows (lock screen monochrome look, the rectangular widgets on the wallpaper, real widget sizes, the two lock screen kinds changing together) are in `docs/plans/build-6-checklist.md` and `docs/plans/build-7-checklist.md`
- The archive's `App.app/PlugIns/ChatMateWidget.appex/PrivacyInfo.xcprivacy` must exist (the widget's privacy manifest)

## Chinese edition (Chat Mate 華語)

A second app for learning Taiwan Mandarin, built from the same repo. It loads `/chat_mate/zh/app/`; the plan is `docs/plans/zh-edition.md`.

- Bundle ID: `com.morrie.chatmate.zh` (its own App Store Connect app record; never upload it to the English one)
- Native project: `frontend/ios-zh/` (a copy of `ios/` with its own bundle ID, display name, usage descriptions and icon); same iPhone-only, portrait, iOS 15+ settings. When copying `ios/` to `ios-zh/` again, remove the ChatMateWidget target (the widget is English-only), also take the `SpeakIntent.swift` build file out of the App target's Sources and the `UIBackgroundModes` entry out of its `Info.plist` (they exist only for the widget's speaker button)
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
