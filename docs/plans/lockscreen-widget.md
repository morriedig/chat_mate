# 鎖定畫面小工具：單字、句型隨機一則（英文版）

2026-12-20 使用者：「chat mate 部分，我想要鎖定畫面可以有單字、句型教學或是範例」「每次隨機」。

## 0. 終點
- **任務**：Chat Mate（英文版，`com.morrie.chatmate`）加一個 iOS 小工具，在鎖定畫面和主畫面隨機顯示一則單字或句型，附中文意思、用法說明（教學）與範例。
- **做完的樣子**：
  1. `frontend/ios/App` 多一個 WidgetKit extension target `ChatMateWidget`，`xcodebuild -list` 看得到。照正式流程「`npm run build` → `npx cap sync ios` → `xcodebuild`」模擬器 build 成功；sync 後 `ios/App/CapApp-SPM/Package.swift` 仍是 `.iOS(.v15)`。
  2. generic iOS archive 成功（驗證用，加 `CODE_SIGNING_ALLOWED=NO`，不動開發者帳號）；archive 裡 `App.app/PlugIns/ChatMateWidget.appex` 存在，bundle ID 是 `com.morrie.chatmate.widget`。
  3. 在 Mac 輸出三種尺寸（rectangular、small、medium）的 PNG：「一般的一則」與「該尺寸會被截斷的欄位最長的一則」，用 17 Pro 與最小支援尺寸（SE，medium 321×148）各一組，再加一組 17 Pro 深色模式（共 30 張，方法見 §4）；inline 只看模擬器，內容是真實資料、中文正常；最長的資料照 §2 的行數上限截斷，不會擠成看不懂，句型的正確寫法（✓）一定看得到開頭。另外在 iOS 模擬器把小工具實際加到主畫面截圖一次，跟 Mac 輸出的版面對照。
  4. 「換一則」在 iOS 17+ 按下後會重新抽一則（隨機，極少數會抽到同一則，見 §2）；不按也會依排程自動換。洗牌與排程寫成純函式並有測試；模擬器上按按鈕前後各截一張圖。
  5. 資料由腳本從 yml 產生；腳本有測試（含缺 `note`、缺 `mistake`、id 唯一），且有一支測試確認 commit 進去的 JSON 等於用 yml 重新產生的結果；英文版與中文版 vitest 都綠。
- **什麼時候停下來問**：要在 App Store Connect 建新 bundle ID／provisioning profile、上傳 TestFlight 之前。

## 1. 會碰到的地方
| 檔案 | 為什麼 |
|---|---|
| `frontend/src/data/daily/en/{beginner,intermediate}/vocab.yml`、`patterns.yml` | 內容來源（只讀）。vocab：`id`、`word`、`pos`、`phonetic`、`meaning`、`example.en/zh` 每筆都有；`collocations` 也每筆都有；`note` 部分才有（初級缺 18／60、中級缺 7／60）。patterns：`id`、`pattern`、`meaning`、`when`、`examples[]` 每筆都有；`mistake` 部分才有 |
| 新增 `frontend/scripts/build-widget-data.mjs`＋`src/__tests__/` 下的測試 | 把 yml 轉成小工具用的 JSON（只留需要的欄位） |
| 新增 `frontend/ios/App/ChatMateWidget/`：`ChatMateWidget.swift`（Widget、TimelineProvider、AppIntent，用 WidgetKit）、`WidgetViews.swift`（純 SwiftUI 畫面，尺寸用參數傳入、不 import WidgetKit 型別以外的 iOS 專用 API）、`WidgetItem.swift`（資料模型＋解析）、`Info.plist`、`Assets.xcassets`、`widget-data.json` | extension 本體 |
| 新增 `frontend/ios/App/WidgetSnapshots/render.swift`、`timeline-test.swift`（在 `ChatMateWidget/` 外面，不加進任何 target） | 在 Mac 上用 `swiftc` 跟 `WidgetViews.swift`、`WidgetItem.swift` 一起編：輸出 PNG（§4），以及測洗牌／排程純函式 |
| `frontend/ios/App/App.xcodeproj/project.pbxproj` | 加 target、Embed Foundation Extensions、相依；`WidgetSnapshots/` 不進 target |
| 新增測試：pbxproj 第一個 `IPHONEOS_DEPLOYMENT_TARGET` 是 15.0、widget target 的 bundle ID 是 `com.morrie.chatmate.widget` | 防 cap sync 把 SPM 改成 iOS 16（§2 風險） |
| `frontend/package.json` | 加 `widget:data` script |
| `docs/ios.md` | 小工具段落；資料更新方式；`cap migrate` 會改所有 target 的部署目標；上傳：widget 也要 App Store profile、ExportOptions 的 `provisioningProfiles` 要加 widget；archive 指令的 `-allowProvisioningUpdates` 會替新 bundle ID 自動註冊，第一次上傳前要先建好；build 號用命令列帶 |
| 新增 `docs/plans/build-6-checklist.md` | 照之前每個 build 一份 checklist 的慣例：Build 6 要實機確認的項目（鎖定畫面加小工具、會換、換一則、單色效果） |
| `docs/apps.md`、`frontend/src/data/daily/README.md`、`CLAUDE.md`（scripts 清單、目錄樹） | 補小工具、資料同步測試只在本機跑（CI 不跑 vitest）、TestFlight build 號 |

不能變的規則：
- App 本體仍是載入線上網址的 Capacitor 外殼，App 部署目標維持 iOS 15；中文版 `ios-zh/` 不動。
- 不加 App Group、不改 App 的 entitlements、小工具不存任何狀態（不用 UserDefaults、不寫檔，所以不需要 PrivacyInfo）。
- `npx cap sync ios` 之後一切照常（Package.swift 仍 `.v15`；sync 不呼叫改 bundle ID 的 `editProjectSettingsIOS`，那只在 `cap add` 時跑）。

## 2. 設計
- **內容**：每則是「單字」或「句型」，從初級＋中級抽（單字 120、句型 50）（高級太長、先不放；不做設定頁，需求沒要求）。id 用既有格式 `word:<level>:<id>`、`pattern:<level>:<id>`（`advice`、`convenient` 在初級與中級都有，加上 level 才唯一）。
  - 單字：word、phonetic、meaning；中尺寸加「教學」與例句英中。教學優先用 `note`，沒有 `note` 時改顯示 `collocations` 前 2 個（「常用：a boring class · boring work」）；兩者都沒有（現有資料沒有這種，只在測試資料涵蓋）就只放例句。
  - 句型：pattern、meaning；中尺寸加 `when`（什麼時候用）與一句範例英中（腳本從 `examples[]` 挑最短的一句）。有 `mistake` 時，systemMedium 不放範例，改成兩行：「✗ wrong」一行、「✓ right」一行到兩行（right 有「/」多個答案時只取第一個），正確寫法不會被擠掉。✗／✓ 用 SF Symbols `xmark`／`checkmark`，排成 `HStack(alignment: .firstTextBaseline)`：左邊圖示（固定寬度 `WidgetLayout.markWidth`，兩行文字起點對齊）、右邊文字，換行時文字對齊在圖示右邊（懸掛縮排）。
  - 文字整理：腳本把中文欄位（meaning、when、note、例句中文）裡的「......」（六個半形句點）轉成「……」；英文的「...」不動。畫面上這些中文欄位加 `.environment(\.locale, zh-Hant-TW)`（iOS 17+ 再加 `typesettingLanguage`），讓「……」與標點照中文排版。
- **長度**：腳本不因長度報錯（現有資料最長 `when` 96 字、句型範例 103 字（每個句型取最短一句時最長 91 字）、單字例句 71 字、`note` 93 字）。由畫面截斷：每段文字設 `lineLimit` 與 `.truncationMode(.tail)`，上限如下：

  | 尺寸 | 內容與行數 |
  |---|---|
  | `accessoryInline` | 一行：`word — 中文`／`pattern — 中文` |
  | `accessoryRectangular` | 標題 1 行、中文 1 行、第 3 行 1 行：單字是範例英文；句型的範例如果以句型原文開頭（拿掉「...」「……」後取第一段、去掉結尾的 . ? ! 與空白、忽略大小寫比對；例如 `I'm not sure that's the best option.` 對 `I'm not sure that's the best option for ...` 算開頭相同），改顯示 `when`，免得重複標題（腳本先算好放在 `rectangularLine`）；iOS 17+ 整塊包在 `Button(intent: NextItemIntent())` 裡（`.buttonStyle(.plain)`），點一下換一則（不打開 App） |
  | `systemSmall` | 單字：word 1 行（不放音標，音標只在 medium；`minimumScaleFactor(0.7)`，`approximately` 這種長字縮小而不截斷；標題可用滿寬度，SE 上 `approximately` 不縮、維持 17pt）、中文 2 行、例句英文最多 3 行。句型：中文 2 行；範例以句型原文開頭的（腳本先算好放在 `exampleRepeatsPattern`，判斷同 rectangular，50 則中 46 則）不放例句，免得同一句印兩次，改放 `when`（教學）。版面依序試（第 4 輪重新規劃：多行文字放不下時 SwiftUI 直接截斷、不會套用 `minimumScaleFactor`，所以字級改成明確寫在候選版面裡，不靠縮放）：① 標題 17pt 最多 3 行＋中文 15pt 2 行＋when 13pt 2 行；② 同上 when 1 行；③ 標題 17pt 3 行＋中文 15pt 2 行；④ 標題 15pt 最多 4 行＋中文 15pt 1 行；⑤ 標題 13.6pt 最多 4 行＋中文 13pt 1 行（中文跟著縮，維持標題比中文大；SE 上最長的 where-youre-coming-from 用這層，量得約 112pt，可用 116pt）；⑥ 最後退路：⑤ 但標題截斷。其餘句型（例句不重複標題）在 ① 之前先試「標題 17pt 2 行＋中文 2 行＋1 行例句英文」。多行標題被 `lineLimit` 截斷時 `ViewThatFits` 仍會判成「放得下」，所以 ①～⑤ 的標題包在 `WholeTitleLayout`（自訂 `Layout`，iOS 16+）：同時量有行數上限與沒有上限的標題，沒上限的比較高（會被截斷）就回報放不下，讓 `ViewThatFits` 換下一個；只有 ⑥ 不包。驗證：render 的 small「最高的句型」要把例句與 when 都算進高度；SE 上全部 50 個句型都要輸出檢查（`se-small-all/`，不算在 30 張裡；stdout 印每則用第幾個候選、標題有無截斷），除了 ⑥ 以外不得有標題被截斷。標題一律 `minimumScaleFactor(0.8)`。版面用 `ViewThatFits` 依序試（單字例句 3→2→1 行；句型如上），文字一律停在按鈕上方，不會跑到按鈕底下。高度先給標題、再給中文（`layoutPriority` 2／1），最後才是例句。iOS 17+ 右下角只有圖示的「換一則」（`arrow.clockwise`，圖示 24pt；外層點擊區 44×44，用負 padding 讓圓鈕仍貼在原本角落、版面不變大；small 的點擊區往右、往下各延伸 16pt（不超過系統內距，44×44 全在小工具內），往上、往左各 4pt（落在按鈕列上方 4pt 間距，不蓋到文字）），標題不預留右側空間 |
  | `systemMedium` | 標題 1 行、中文 1 行、教學／when 2 行（13pt），接著「範例英文 1 行＋範例中文 1 行」或「✗ wrong 1 行＋✓ right 2 行」（13pt）；分三組（「標題＋中文」、「教學／when」、「範例或 ✗✓」），組間 8pt、組內 4pt；標題與音標間距 4pt；iOS 17+ 右上角同樣只有圖示的「換一則」（點擊區 44×44，四邊各延伸 10pt），標題右側預留按鈕寬＋兩側各 4pt（32pt），不佔下方版面高度 |

  **內距**：逐尺寸處理。small／medium：iOS 17+ 由系統自動加內距，iOS 16 與 Mac 截圖時畫面自己加同樣的內距（以模擬器量到的為準，預設 16pt）。accessory 尺寸系統不加內距，畫面也不加。三種情況文字可用的空間一致。
  medium 用 `ViewThatFits` 準備三種版面：完整版（when／教學 2 行）放不下時先退成 when／教學 1 行，再放不下就拿掉 when／教學，正確寫法（✓）與例句不被壓。單字版同理：放不下時先拿掉例句中文，再縮教學。以上都是組間 8pt；最後再加一個「最精簡版面＋組間 4pt」當退路。最小支援尺寸是 iPhone SE（375pt 寬）；放大顯示模式更小的尺寸不保證。
  **顏色與對比**：所有文字都用 `.primary`（`.secondary` 在 iOS 淺色對白約 3.44:1，低於 4.5:1），層級只靠字級與字重；✗／✓ 靠前面圖示的顏色區分，深淺色各自一個值、對背景至少 3:1：✓ 淺色 #1E8E3E、深色 systemGreen；✗ 淺色 #D93025、深色 systemRed（iOS 用 `Color(UIColor { trait in ... })`，Mac 截圖用等效的動態 `NSColor`）。版面數字（間距、圖示尺寸、縮放比例、字級點數）集中在 `WidgetViews.swift` 的 `WidgetLayout` 並註明來源，`render.swift` 量字也讀同一組點數。
  字體一律用明確點數 `.system(size:weight:)`，照 iOS 文字樣式的預設點數（標題 17 semibold、內文 15、說明 13、accessory 用 13／12），不用 `.body` 這類語意字體：語意字體在 macOS 對應的點數比 iOS 小約 25%，Mac 截圖會看起來比實機寬鬆。腳本的測試只檢查必有欄位不為空字串。
- **隨機，不存狀態**：
  - TimelineProvider 每次 `getTimeline` 把單字、句型各自用系統亂數洗牌，交錯排 24 則（單字、句型輪流，第一則是哪一種也隨機），每 20 分鐘一則，同一批內不重複，排完 `.atEnd` 再排下一批。單字和句型各占一半，不會因為單字比較多就幾乎都是單字。這段寫成 `WidgetItem.swift` 裡的純函式（亂數產生器用參數傳入），方便測試。
  - 資料讀不到、解析失敗或是空的（只剩內建的一則）時，timeline 改用 `.after(開始時間 + 20 分鐘)`，不用 `.atEnd`（只有一則時 `.atEnd` 會馬上又來要）；判斷寫成 `WidgetSchedule.retryDate` 純函式並有測試。
  - 「換一則」：`Button(intent: NextItemIntent())`（`isDiscoverable = false`，不出現在捷徑 App 與 Spotlight），只在 `if #available(iOS 17, *)` 時顯示。intent 的 `perform()` 什麼都不存、直接回傳；系統隨後重新呼叫 `getTimeline`，重新洗牌，所以第一則會換成隨機的一則。`StaticConfiguration` 的 `getTimeline` 拿不到 intent 參數，不存狀態就無法排除「上一則」，所以接受極小的機率抽到同一則（約 1/120 或 1/50）（不做排除，避免為了這點加 UserDefaults 與 PrivacyInfo）。iOS 16 沒有按鈕，只靠排程換。
  - 主畫面尺寸點按鈕以外的地方打開 App；長方形鎖定畫面尺寸在 iOS 17+ 點了是換一則，iOS 16 點了打開 App。
- **只有一個 widget kind**（`StaticConfiguration`），iOS 16／17 差別只在畫面裡有沒有按鈕，使用者升級系統小工具不會不見。
- **顯示名稱**：加小工具時看到的名稱「英文單字、句型」、說明「每次隨機一則英文單字或句型，附中文和例句。」；extension 的 `CFBundleDisplayName` 是「Chat Mate 單字」。
- **預覽**：`placeholder` 與 `getSnapshot` 用固定的一則（`borrow`），小工具選單裡的預覽不隨機。
- **背景**：`if #available(iOS 17, *)` 用 `.containerBackground(for: .widget)`，iOS 16 用 `.background`（不加的話 iOS 17+ 會顯示「Please adopt containerBackground API」）。accessoryRectangular 與 accessoryInline 都不放 `AccessoryWidgetBackground`（accessory 尺寸系統不加內距，放了文字會貼著底色邊緣）：iOS 17+ 的 containerBackground 給透明（`Color.clear`），iOS 16 不加背景；Mac 截圖也不畫替代底色。
- **解析失敗**：JSON 讀不到或解析失敗時顯示內建的一則（寫死在 Swift 裡），不當機，20 分鐘後再要一次 timeline（見上方「隨機，不存狀態」）。`note`、`collocations`、`mistake` 在 Swift 是 optional。
- **資料流程**：`npm run widget:data` 讀 yml → 輸出 `ios/App/ChatMateWidget/widget-data.json`。yml 改了要重跑並重新上傳 TestFlight；資料同步測試會擋「改了 yml 忘了重跑」，但 CI（deploy.yml）不跑 vitest，所以只在本機跑測試時擋得到，寫進 docs。每週排程（`weekly-chapter.sh`）會跑 vitest，有人改了 daily yml 忘了重跑時，每週新章節會因測試紅推不上去；docs 寫明這是可能原因與修法（`npm run widget:data`）。每週自動加的是章節（`scripts/weekly-chapter.sh` 寫 `chapters/en/intermediate/`），不碰 daily，不受影響。
- **版本**：extension 部署目標 iOS 16。widget target 自己的 build settings 設 `MARKETING_VERSION = 1.0`、`CURRENT_PROJECT_VERSION = 1`（跟 App target 現值一樣），Info.plist 用 `$(MARKETING_VERSION)`／`$(CURRENT_PROJECT_VERSION)`。上傳時在 `xcodebuild archive` 命令列帶 `CURRENT_PROJECT_VERSION=6 MARKETING_VERSION=1.0`，命令列的值會套到所有 target，App 與 widget 一致。下一個是 Build 6（docs/apps.md 記到 Build 5）。repo 裡沒有這種帶法的前例，所以驗證時用 archive 實測：帶 `CURRENT_PROJECT_VERSION=6` 後，App 與 appex 的 `CFBundleVersion` 都是 6。
- **bundle ID**：`com.morrie.chatmate.widget`。
- **怎麼加 target**：用 Node 腳本（放 scratchpad，不進 repo）直接插入 pbxproj 文字，用傳統的 `PBXGroup`／`PBXFileReference`／`PBXBuildFile`，`objectVersion` 維持 60（不用 Xcode 27 範本的 `PBXFileSystemSynchronizedRootGroup`，那要 77，而且會把資料夾裡所有檔案自動加進 target）。`targets` 清單裡 App 維持第一個（`@capacitor/cli/dist/util/xcode.js` 用 `getFirstTarget()`）。新 target：`productType = com.apple.product-type.app-extension`，appex 檔案參照 `explicitFileType = wrapper.app-extension`；自己的 Sources、Frameworks、Resources（`widget-data.json`、`Assets.xcassets`）三個 phase；App 對它的相依用 `PBXContainerItemProxy`＋`PBXTargetDependency`；App 的 Embed Foundation Extensions 是 `PBXCopyFilesBuildPhase`（`dstSubfolderSpec = 13`），appex 的 build file 帶 `RemoveHeadersOnCopy`。build settings 明確設 `PRODUCT_NAME = $(TARGET_NAME)`、`LD_RUNPATH_SEARCH_PATHS = @executable_path/Frameworks @executable_path/../../Frameworks`、`SWIFT_VERSION = 5.0`、`SKIP_INSTALL = YES`（沒設的話 archive 會變成 Generic Xcode Archive，上傳失敗）、`PRODUCT_BUNDLE_IDENTIFIER = com.morrie.chatmate.widget`、`INFOPLIST_FILE = ChatMateWidget/Info.plist`、`IPHONEOS_DEPLOYMENT_TARGET = 16.0`、`TARGETED_DEVICE_FAMILY = 1`；Info.plist 要有 `CFBundleExecutable = $(EXECUTABLE_NAME)`、`CFBundleIdentifier = $(PRODUCT_BUNDLE_IDENTIFIER)`、`CFBundlePackageType = $(PRODUCT_BUNDLE_PACKAGE_TYPE)`（extension 是 `XPC!`）、`CFBundleName`、`CFBundleDisplayName`、版本兩欄，以及 `NSExtension` → `NSExtensionPointIdentifier = com.apple.widgetkit-extension`（少了它 build 會過，但小工具不會出現）。不設 `ASSETCATALOG_COMPILER_WIDGET_BACKGROUND_COLOR_NAME`／`GLOBAL_ACCENT_COLOR_NAME`（或在 Assets 裡放對應顏色）。物件 ID 用固定的 24 位十六進位、`F` 開頭（排序在 `504EC314…` 之後），所以專案層的 15.0 仍是檔案裡第一個出現的 deployment target。不用 xcodeproj gem（本機有 cocoapods 附帶的版本，但存檔會重排整個檔案，diff 難審）。改完確認：diff 只有新增，以及這幾處既有物件的修改：PBXProject 的 `targets` 清單（加在 App 後面）、main group 與 Products group 的 children、App target 的 `buildPhases`（Embed Foundation Extensions）與 `dependencies`；`plutil -lint` 通過、`xcodebuild -list` 看得到。
- **風險**：Capacitor CLI 只讀 pbxproj 第一個 `IPHONEOS_DEPLOYMENT_TARGET` 寫進 `CapApp-SPM/Package.swift`（`@capacitor/cli/dist/ios/common.js` `getMajoriOSVersion`、`dist/util/spm.js`）；若 widget 的 16.0 排在前面，App（15.0）會 build 失敗。以 ID 排序＋§1 的測試＋驗證時跑 sync 防範。`cap migrate`（升 Capacitor）會把所有 target 的部署目標一起改（`tasks/migrate.js`），寫進 docs/ios.md。

## 2.5 先跟使用者講清楚
- iOS 沒有「每次亮螢幕就換」的機制：鎖定畫面的小工具是每 20 分鐘自動換一則。iOS 17+ 的長方形鎖定畫面小工具整塊就是「換一則」按鈕：解鎖（Face ID）後點一下就換（iOS 17 起鎖定畫面小工具可以互動）；一行的 inline 尺寸不能互動，只靠自動換。
- 主畫面的兩種尺寸（small／medium）是加碼，使用者不要可以拿掉，不影響鎖定畫面。

## 3. 不做
- 小工具設定（選單字／句型、程度）：需求外，之後要再加。
- 「換一則」保證不重複（要存狀態）。
- 使用者自己的錯誤、存的單字（要 App Group＋JS 橋接）。
- 高級程度的內容。
- 中文版（`ios-zh/`）、動態島／Live Activity、Apple Watch。

## 4. 驗證
- `cd frontend && NODE_OPTIONS=--no-experimental-webstorage npx vitest run`，以及 `VITE_EDITION=zh` 再跑一次（照 docs/apps.md）。
- `cd frontend && npm run build && ./node_modules/.bin/cap sync ios && grep platforms ios/App/CapApp-SPM/Package.swift`（要看到 `.v15`）。
- `xcodebuild -list -project ios/App/App.xcodeproj`（有 ChatMateWidget）。
- `xcodebuild -project ios/App/App.xcodeproj -scheme App -destination 'platform=iOS Simulator,name=P51 17Pro' CODE_SIGNING_ALLOWED=NO build`。
- generic iOS archive：`-destination 'generic/platform=iOS' archive -archivePath <scratchpad>/… CURRENT_PROJECT_VERSION=6 MARKETING_VERSION=1.0`，加 `CODE_SIGNING_ALLOWED=NO`，不上傳；確認 `PlistBuddy -c 'Print :ApplicationProperties' <xcarchive>/Info.plist` 印得出來、`<xcarchive>/Products` 底下只有 `Applications`（是 iOS App archive，不是 Generic Xcode Archive）； `App.app/PlugIns/ChatMateWidget.appex/Info.plist` 的 bundle ID 是 `com.morrie.chatmate.widget`，App 與 appex 的 `CFBundleVersion` 都是 6、`CFBundleShortVersionString` 都是 1.0；`plutil -p` 印 appex 的 Info.plist，確認 `CFBundlePackageType` 是 `XPC!`、`CFBundleExecutable` 有值、`NSExtensionPointIdentifier` 正確。
- 洗牌／排程純函式：`swiftc -parse-as-library ChatMateWidget/WidgetItem.swift WidgetSnapshots/timeline-test.swift`（`timeline-test.swift` 用 `@main`）在 Mac 上跑，斷言 24 則、同批不重複、單字句型交錯、間隔 20 分鐘、JSON 解析（含缺 note／mistake）、資料壞掉或空的時 20 分鐘後重排。
- **畫面截圖**：
  - `WidgetViews.swift` 的畫面以參數接收尺寸種類（自己的 enum），不讀 `@Environment(\.widgetFamily)`（那只在 widget 裡由系統設定）；widget 端讀 environment 後把值傳進去。iOS 專用的部分（`containerBackground`、按鈕）用 `#if os(iOS)` 包起來；按鈕在非 iOS 時換成同尺寸的佔位，版面跟實機一樣。
  - `WidgetSnapshots/render.swift` 在 Mac 上跑：`swiftc -parse-as-library ChatMateWidget/WidgetItem.swift ChatMateWidget/WidgetViews.swift WidgetSnapshots/render.swift -o <scratchpad>/render && <scratchpad>/render <輸出資料夾>`。用 `ImageRenderer`，把畫面放進 `.frame(width:height:)` 固定點數，`scale = 3`，套上 §2 的內距。本 session 無法操作模擬器畫面，尺寸用 HIG 表值，實機確認列入 build-6-checklist：17 Pro 那組用 HIG 表上 430pt 寬機型的值（402pt 寬的 17 Pro 表上沒有）；SE 那組 small 148×148、medium 321×148、rectangular 153×69 都是 HIG 表值。
  - 讀真的 `widget-data.json`。「最長的一則」只由 `render.swift` 挑（腳本不挑）：它用跟畫面相同的字體量每一則各欄位的實際寬高，依每種尺寸會被截斷的地方挑：rectangular 挑第 3 行（`rectangularLine`）最寬的；small 從單字挑標題最寬的一則（句型標題會換行，由「句型最高」涵蓋；`render` 會印出單字標題實際的點數），以及單字、句型中各段總高度最高的一則；medium 挑三則（教學最長的單字、when 最長的句型、mistake 最長的句型）。加上每種尺寸一則一般的，每組 10 張（rectangular 2、small 4、medium 4）；用 17 Pro 尺寸與 SE 尺寸（HIG 表值，見上）各輸出一組，再用 17 Pro 尺寸輸出一組深色模式（背景與 colorScheme 都切深色，檔名前綴 `17pro-dark-`），共 30 張，給使用者與角度 7。
  - accessoryInline 由系統決定字體與排版，自訂字級與 `lineLimit` 無效，所以不在 Mac 截圖，只看模擬器截圖；長句型的中文在 inline 被系統截掉是可接受的（inline 只是一行提示）。
  - 模擬器實機對照：`P51 17Pro` 裝 Debug build，主 agent 用 computer use 在模擬器主畫面加 systemSmall 與 systemMedium，`xcrun simctl io booted screenshot` 截圖；按「換一則」再截一張，確認有換。另在 `P51 SE` 加 medium 截一張量尺寸；再在 17 Pro 把主畫面切成「著色」模式截一張，確認文字對比。鎖定畫面在模擬器也嘗試加 accessoryRectangular，加不了就寫明。`CODE_SIGNING_ALLOWED=NO` 的 build 如果系統認不到小工具，改用模擬器的 ad-hoc 簽章（`CODE_SIGN_IDENTITY=-`）重 build，不動開發者帳號。
  - Mac 截不出來的：鎖定畫面的單色（vibrant）效果、桌布疊加，靠模擬器截圖與使用者在 TestFlight 實機確認。
  - 未在本機驗證、靠模擬器測試確認的 WidgetKit 行為：按鈕觸發的 intent 執行後，系統會重新呼叫 `getTimeline`，而且不算背景更新額度。
- iOS 16 只能確認編得過（本機只有 iOS 27 模擬器），實際行為未測，回報時註明。
- 上傳 TestFlight 前停下來問：要先在 App Store Connect 建 `com.morrie.chatmate.widget` 的 bundle ID 與 App Store provisioning profile，並在 ExportOptions 加上它。

## 5. 上線準備七題
不碰外部服務、錢、伺服器排程（timeline 是裝置上的）、寄信：小工具只讀打包資料、不連網、不存狀態。
1. 失敗怎麼恢復：JSON 讀不到就顯示內建的一則；timeline 由系統排程，下次重新抽。
2. 誰會知道出事：沒有伺服器端；使用者回報或 TestFlight 當機報告。
3. 管理員看得懂嗎：沒有管理員操作。
4. 正式站真的會跑嗎：資料打包在 App 裡，跟 TestFlight build 一起出去；驗證靠 archive 內容檢查。
5. 會用完的額度：WidgetKit 有每日重新整理次數上限，每 20 分鐘一則（每天 72 則、3 次 timeline）在上限內；「換一則」由使用者手動觸發，不算進背景配額。
6. 測試與正式分開：同一份靜態資料，沒有寄信或花錢。
7. 上線後怎麼確認：TestFlight 裝到實機，加到鎖定畫面看得到、會換、按「換一則」有反應。

## 檢查後改了什麼
計畫檢查（角度 0）跑了 5 輪，每輪是新的 reviewer。
- 第 1 輪：「換一則」排除上一則在不存狀態下做不到 → 改成重新隨機抽、接受極少重複；Mac 截圖改成固定尺寸並設行數上限；`note` 改成選填，沒有時顯示常用搭配詞。另補：id 加程度、iOS 17 背景 API、build 號用命令列帶、上傳要補 widget 的 profile。
- 第 2 輪：Mac 語意字體比 iPhone 小約 25% → 一律寫死 iPhone 點數；中尺寸常見錯誤只給 1 行會截掉正確寫法 → ✗、✓ 分行。另補：單字句型輪流、中文顯示名稱、build 號實測、模擬器實際加小工具截圖。
- 第 3 輪：Mac 截圖少算系統內距 → 補內距、尺寸先從模擬器量；小尺寸放不下最長句型 → 句型在小尺寸不放例句；pbxproj 少 `SKIP_INSTALL` 會傳不上去 → 補上並加 archive 檢查。另補：鎖定畫面長方形整塊點一下換一則（iOS 17+）、Build 6 checklist。
- 第 4 輪：小尺寸標題放不下長單字與音標 → 小尺寸不放音標、長字自動縮小、照實際寬度挑最長的截圖。另補：逐尺寸內距、鎖定畫面背景寫法、pbxproj／Info.plist 完整清單。
- 第 5 輪：中尺寸在 SE 小螢幕放不下最長的常見錯誤，驗證也抓不到 → 改用 `ViewThatFits`（放不下就拿掉 when），Mac 截圖多輸出一組 SE 尺寸。這條改完**沒有再經過檢查**（已達 5 輪上限）。另補：預覽固定一則、按鈕樣式、`LD_RUNPATH_SEARCH_PATHS`、著色模式截圖、每週排程可能因資料同步測試失敗。

## 進度 checklist
- [x] 計畫檢查 5 輪、使用者核可（2026-12-20，主畫面尺寸一起做）
- [x] coder 實作（資料腳本＋測試、Swift、pbxproj、docs）
- [ ] 模擬器量尺寸、實際加小工具截圖、換一則前後、SE、著色模式（本 session 無法操作模擬器畫面，改列入 build-6-checklist 實機確認）
- [x] Mac 截圖 30 張
- [x] tester：vitest 兩版、cap sync 後 .v15、模擬器 build、archive 檢查（第 3 輪 8 項全過）
- [x] reviewer 角度 1、2、3、4、7（第 3 輪全部 APPROVE）
- [x] 修正循環（2 輪）
- [x] 停下來問：建 widget bundle ID／profile、上傳 TestFlight Build 6（使用者核可「註冊並上傳 Build 6」「小方塊句型先改再上傳」）
- [x] 小方塊句型改版（第 4～6 輪：例句重複不放、字級分層 ①～⑥、WholeTitleLayout、點擊區不超出內距）；tester 8 項全過、角度 1、7 APPROVE
- [x] Build 6 上傳 TestFlight（2026-12-21，VALID，內部群組「Me」）
- [ ] 實機確認（見 build-6-checklist.md）
