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
- 不加 App Group、不改 App 的 entitlements。小工具只存 extension 自己 `UserDefaults.standard` 裡的三個值：第 8 輪起的「換一則」次數（offset，為了讓鎖定畫面左右兩個小工具同步，見 §2「選題」），以及 w6 起英文小測驗的 `quizOffset`（「下一題」次數）與 `quizRevealedPosition`（翻開答案的那一題，存「位置|題目 id」，見〈多種樣式〉）；因此 widget target 加了 `PrivacyInfo.xcprivacy`（UserDefaults，理由 CA92.1）。不寫檔。
- `npx cap sync ios` 之後一切照常（Package.swift 仍 `.v15`；sync 不呼叫改 bundle ID 的 `editProjectSettingsIOS`，那只在 `cap add` 時跑）。

## 2. 設計
- **內容**：每則是「單字」或「句型」，從初級＋中級抽（單字 120、句型 50）（高級太長、先不放；不做設定頁，需求沒要求）。id 用既有格式 `word:<level>:<id>`、`pattern:<level>:<id>`（`advice`、`convenient` 在初級與中級都有，加上 level 才唯一）。
  - 單字：word、phonetic、meaning；中尺寸加「教學」與例句英中。教學優先用 `note`，沒有 `note` 時改顯示 `collocations` 前 2 個（「常用：a boring class · boring work」）；兩者都沒有（現有資料沒有這種，只在測試資料涵蓋）就只放例句。
  - 句型：pattern、meaning；中尺寸加 `when`（什麼時候用）與一句範例英中（腳本從 `examples[]` 挑最短的一句）。有 `mistake` 時，systemMedium 不放範例，改成兩行：「✗ wrong」一行、「✓ right」一行到兩行（right 有「/」多個答案時只取第一個），正確寫法不會被擠掉。✗／✓ 用 SF Symbols `xmark`／`checkmark`，排成 `HStack(alignment: .firstTextBaseline)`：左邊圖示（固定寬度 `WidgetLayout.markWidth`，兩行文字起點對齊）、右邊文字，換行時文字對齊在圖示右邊（懸掛縮排）。
  - 文字整理：腳本把中文欄位（meaning、when、note、例句中文）裡的「......」（六個半形句點）轉成「……」；英文的「...」不動。中文斷行不拆詞：腳本用 Node 的 `Intl.Segmenter('zh-Hant', {granularity: 'word'})` 切詞，詞內字元之間插 U+2060 WORD JOINER（「我｜認為」不會拆成「我認｜為」）；夾在中文裡的短英文片語（3 個字以內、15 字元以內，如「比 I want 禮貌」）字間空格改 U+00A0，較長的英文句子保留一般空格（整句黏在一起比小尺寸還寬時，iOS 會從字中間硬斷）。只套在顯示用的欄位（meaning、when、note、例句中文、有中文的 mistake，以及鎖定畫面短版本）。iOS 模擬器實測：U+2060 不畫出任何東西（有無 U+2060 的同一行像素完全相同），斷行改善。畫面上這些中文欄位加 `.environment(\.locale, zh-Hant-TW)`（iOS 17+ 再加 `typesettingLanguage`），讓「……」與標點照中文排版。
- **長度**：腳本不因長度報錯（現有資料最長 `when` 96 字、句型範例 103 字（每個句型取最短一句時最長 91 字）、單字例句 71 字、`note` 93 字）。由畫面截斷：每段文字設 `lineLimit` 與 `.truncationMode(.tail)`，上限如下：

  | 尺寸 | 內容與行數 |
  |---|---|
  | `accessoryInline` | 一行，只放單字或句型本身（句型有「/」多種說法時取第一個，`lockTitle`）。系統決定字體與寬度；小工具以 15pt semibold、SE 寬 214pt 估算（`WidgetLayout.inlineFits`），放不下時改用短版本（`WidgetInline.title`）：句型開頭加「 ...」（腳本產生的 `inlineTitle`，如 `I'm not saying ...`），仍放不下再從句尾一個字一個字拿掉（如 `I'm not sure that's the best ...`）。render 對每則鎖定畫面條目估算，選出來的仍超過 214pt 時 `exit(1)`。第 8 輪起與長方形顯示同一則（時間選題） |
  | `accessoryRectangular` | 底下鋪 `AccessoryWidgetBackground()` 半透明底（淺色桌布上白字才看得清楚），文字在底內留左右 8pt、上下 4pt（`WidgetLayout.accessoryInsetH／V`），不貼底色邊緣；字比主畫面粗一級（標題 13pt bold、其他行 12pt semibold；整個小工具的文字字重只有 regular／semibold／bold 三種），每行 `minimumScaleFactor(0.8)`（不低於 11pt）。版面只有標題＋中文（例句交給右邊的「英文例句」，不再有第 3 行；2026-12-25 使用者回饋兩個長方形並排內容重複），依序試（`RectangularLayout.candidates`，`ViewThatFits`）：① 標題＋中文各 1 行；② 標題 2 行＋中文 1 行；③ 標題 1 行＋中文 2 行；④ 各 2 行；⑤ 標題 3 行＋中文 1 行；有短版本的條目再用短版本（`lockTitle`：句型取「/」前第一個說法；`lockMeaning`：中文去掉括號說明、取「；」前第一個義項，「……／……」兩個完整說法取第一個）把 ①～⑤ 試一次；最後退路（只有大字級才會用到後兩個）：標題 2 行＋中文 1 行、標題＋中文各 1 行、只有標題，可截斷。①～⑤ 每行用 `WholeTitleLayout` 檢查「縮到 0.8 倍仍完整」，放不下就換下一個。預設字級下 17 Pro 與 SE 的 170 則全部用 render 量過：短版本也放不下的 4 則記在 `WidgetSnapshots/lock-screen-excluded.json` 的 `left` 欄（「英文例句」放不下的記在 `right` 欄，都由 render 量測後寫出），兩欄的 id 在資料裡都標 `lockScreen: false`，鎖定畫面三種小工具（兩個長方形、inline）共用的選題池不抽它們（`WidgetData.forLockScreen`），所以左右永遠配得起來。iOS 17+ 整塊包在 `Button(intent: NextItemIntent())` 裡（`.buttonStyle(.plain)`），點一下換一則（不打開 App） |
  | `accessoryRectangular`（第二個小工具「英文例句」，第 8 輪） | 同一則的例句英文＋例句中文（`lockExample`：yml 補寫的鎖定畫面短例句，沒有就用 `example`；句型的 `example` 是英文最短的那句），兩行都一定顯示。底色、內距、整塊是「換一則」按鈕都跟左邊一樣。不縮字（`minimumScaleFactor` 1.0），四層明確字級（基準字級照 `DynamicTypeScale` 以 caption 1 的比例隨動態字級放大；英文 bold、中文 semibold，與左邊標題／內文同字重）：① 英文 13pt 最多 2 行＋中文 12pt 最多 2 行；② 英文 12＋中文 11，各最多 2 行；③ 英文 12pt 最多 3 行＋中文 11pt 1 行；④ 英文 11pt 最多 3 行＋中文 11pt 1 行。每層都要英文與中文整句完整（`WholeTitleLayout`，探測字級就是該層字級）才算放得下。預設字級下 SE 四層都放不下的條目記在排除名單 `right` 欄。大字級才用的退路（可截斷，`ExampleLayout.candidates` 依序）：英文 3 行＋中文 1 行（④ 的字級但允許截斷）、英文 2 行＋中文 1 行、英文 1 行＋中文 1 行、只有英文 1 行（輔助使用字級下一行英文加一行中文就超過小工具高度，比照左邊的「只有標題」）。render 實測（全部 170 則）：xxxLarge 時多數落在英文 3 行或 2 行＋中文 1 行；accessibility3 時 17 Pro 全部是英文 1 行＋中文 1 行、SE 全部只剩英文 1 行。左邊只有標題＋中文，右邊只有例句，並排時不重複 |
  | `systemSmall` | 單字：word 1 行（不放音標，音標只在 medium；`minimumScaleFactor(0.7)`，`approximately` 這種長字縮小而不截斷；標題可用滿寬度，SE 上 `approximately` 不縮、維持 17pt）、中文 2 行、例句英文最多 3 行；依序試例句 3→2→1 行、不放例句、中文 1 行，這些都要標題完整（縮到 0.7 倍放得進一行）；最後退路允許標題截斷，再退成只有標題（後兩個只有大字級會用到）。句型：一律不放例句（例句重複標題時沒有新資訊；不重複時，例句開頭通常也看不到句型本身），中文 2 行下面放 `when`（教學）。版面依序試（字級寫在候選版面裡，不靠縮放：`minimumScaleFactor` 對多行文字也會縮（Mac 與 iOS 模擬器實測 2 行文字會縮到下限），但縮多少由 SwiftUI 決定、`ViewThatFits` 又只看 `lineLimit` 之後的高度，寫明字級才能確定用哪一級、標題比中文大）：① 標題 17pt 最多 3 行＋中文 15pt 2 行＋when 13pt 2 行；② 同上 when 1 行；③ 標題 17pt 3 行＋中文 15pt 2 行；④ 標題 15pt semibold 最多 4 行＋中文 15pt 1 行（標題一律 semibold）；⑤ 標題 13.6pt 最多 4 行＋中文 12.6pt 1 行（中文字級由標題推算：比標題小 1pt、不低於 11pt，任何字級都維持標題比中文大；SE 上最長的 where-youre-coming-from 用這層）；⑥ 最後退路：⑤ 但標題截斷；大字級時 ⑥ 再依序退成標題 3、2、1 行＋中文 1 行、只有標題（都可截斷），文字一律停在按鈕上方。多行標題被 `lineLimit` 截斷時 `ViewThatFits` 仍會判成「放得下」，所以 ①～⑤ 的標題包在 `WholeTitleLayout`（自訂 `Layout`，iOS 16+）：用兩個隱藏的量測文字（標題以它可能畫出的最小字級，有行數上限與沒有上限各一）比高度，沒上限的比較高（會被截斷）就回報放不下，讓 `ViewThatFits` 換下一個；只有退路不包。驗證：render 在預設字級、xxxLarge、accessibility3 把 SE small 的 50 句型＋120 單字全部輸出（`se-small-all/`、`se-small-all-xxxLarge/`、`se-small-all-accessibility3/`），印每則用第幾個候選、標題有無截斷、`ViewThatFits` 挑的跟逐一量的是否相同；退路以外有標題截斷、兩者不同、或連最後一個候選都放不下時 `exit(1)`。標題 `minimumScaleFactor`：單字 0.7、句型 0.8（都不低於 11pt）。高度先給標題、再給中文（`layoutPriority` 2／1），最後才是例句或 when。iOS 17+ 右下角只有圖示的「換一則」（`arrow.clockwise`，圓鈕 24pt；外層點擊區 44×44，用負 padding 讓圓鈕仍貼在原本角落、版面不變大；點擊區往右、往下各延伸 16pt（到系統內距為止，44×44 全在小工具內），往上、往左各 4pt（落在按鈕列上方 4pt 間距，不蓋到文字）），標題不預留右側空間（解釋＝中文時改用另一套規則，見〈中文模式的文字不截斷〉；本列是原本的版面：中文模式改為大字級的退路，英文模式另見〈第 8 輪修改〉的「英文放不下時的規則」。） |
  | `systemMedium` | 標題 1 行、中文 1 行、教學／when 2 行（13pt），接著「範例英文 1 行＋範例中文 1 行」或「✗ wrong 1 行＋✓ right 2 行」（13pt）；分三組（「標題＋中文」、「教學／when」、「範例或 ✗✓」），組間 8pt、組內 4pt；標題與音標間距 4pt；iOS 17+ 右上角同樣只有圖示的「換一則」：點擊區 44×44，跟 small 一樣不對稱延伸——往上、往右各 16pt（到系統內距為止），往左、往下各 4pt，圓鈕位置不變。標題右側預留 28pt（`buttonReserve` = 圓鈕 24＋點擊區往左的 4pt），標題結束處就是點擊區左緣；標題那一列最少 24pt 高（`mediumTitleRowMinHeight`），加上組內 4pt，中文從點擊區下緣（圓鈕下方 4pt）開始，不在點擊區內（解釋＝中文時改用另一套規則，見〈中文模式的文字不截斷〉；本列是原本的版面：中文模式改為大字級的退路，英文模式另見〈第 8 輪修改〉的「英文放不下時的規則」。） |

  **內距**：逐尺寸處理。small／medium：iOS 17+ 由系統自動加內距，iOS 16 與 Mac 截圖時畫面自己加同樣的內距（以模擬器量到的為準，預設 16pt）。accessory 尺寸系統不加內距，畫面也不加。三種情況文字可用的空間一致。
  medium 用 `ViewThatFits` 準備三種版面：完整版（when／教學 2 行）放不下時先退成 when／教學 1 行，再放不下就拿掉 when／教學，正確寫法（✓）與例句不被壓。單字版同理：放不下時先拿掉例句中文，再縮教學。以上都是組間 8pt；最後再加一個「最精簡版面＋組間 4pt」當退路。最小支援尺寸是 iPhone SE（375pt 寬）；放大顯示模式更小的尺寸不保證。
  **顏色與對比**：所有文字都用 `.primary`（`.secondary` 在 iOS 淺色對白約 3.44:1，低於 4.5:1），層級只靠字級與字重；✗／✓ 靠前面圖示的顏色區分，深淺色各自一個值、對背景至少 3:1：✓ 淺色 #1E8E3E、深色 systemGreen；✗ 淺色 #D93025、深色 systemRed（iOS 用 `Color(UIColor { trait in ... })`，Mac 截圖用等效的動態 `NSColor`）。版面數字都在 `WidgetViews.swift`、各自註明來源，但分在幾處：共用的間距、內距、按鈕與點擊區尺寸、縮放下限在 `WidgetLayout`；字級點數與跟著動態字級放大的方式在 `WidgetTextSize`；各尺寸的候選版面（行數與該層字級）在 `SmallLayout`、`MediumVariant`、`RectangularLayout`、`ExampleLayout`。`render.swift` 量字直接用這些型別的點數；小工具尺寸（HIG 表值）只在 `render.swift` 的 `DeviceSizes`。
  字體用明確點數 `.system(size:weight:)`，預設字級（Large）照 iOS 文字樣式的點數（標題 17 semibold＝headline、內文 15＝subheadline、說明 13＝footnote、accessory 用 13／12＝footnote／caption 1），不用 `.body` 這類語意字體（語意字體在 macOS 對應的點數比 iOS 小約 25%，Mac 截圖會看起來比實機寬鬆）。點數跟著系統動態字級放大（`WidgetTextSize.points`，讀 `@Environment(\.dynamicTypeSize)`）：iOS 用 `UIFont.preferredFont(forTextStyle:compatibleWith:)` 在該字級與 Large 的比例；Mac 截圖用 HIG Typography 表的同一組點數（`DynamicTypeScale.table`），iOS 模擬器實測兩者 12 個字級 × 4 種樣式全部相同。不用 `UIFontMetrics.scaledValue`：模擬器上它的放大曲線跟系統字型不同（caption 1 在 accessibility3 是 29.3 而不是 32），Mac 截圖會對不上。任何字級、任何縮放後都不小於 11pt（`WidgetLayout.minimumTextSize`）。按鈕尺寸、內距、間距不跟著放大；✗／✓ 圖示與欄寬跟著說明文字放大。大字級時版面靠各尺寸的候選自然退到較精簡的版面（見上表；medium 在最精簡版面之後再退成「第三組只留一行（範例英文或只有 ✓）」與「只有標題＋中文」）。主畫面著色模式（`widgetRenderingMode == .accented`）：標題與「換一則」加 `widgetAccentable()`，著色時跟著系統色；圓鈕底色在非全彩模式改用 `.tertiary`，避免淡到看不見；✗／✓ 在非全彩模式（著色 accented、vibrant）改用 `.primary`（反正會被系統去色），靠 `xmark`／`checkmark` 圖示形狀區分。腳本的測試只檢查必有欄位不為空字串。
- **選題**（第 8 輪改：原本「每次 getTimeline 重洗、不存狀態」，鎖定畫面要左右兩個小工具同步，所以鎖定畫面改成時間決定）：
  - 鎖定畫面（兩個長方形與 inline）：選題池是 `WidgetSchedule.pool(isLockScreen: true)`（拿掉 `lockScreen: false` 的條目；只剩這些時退回全部），三者相同。某時間點顯示的是位置 `k = slot + offset` 那一則：`slot` 是本地時間的 20 分鐘格（`floor((時間 + 時區偏移) / 1200)`，所以換題落在牆上時鐘的 :00、:20、:40，+5:45 這種時區也一樣）；`offset` 是「換一則」按過的次數。`k` 偶數取單字、奇數取句型（某一類是空的就全部取另一類，兩類都空用內建的一則），在該類第 `n = k / 2` 則：第 `n / 該類數量` 輪、輪內第 `n % 該類數量` 個；每一輪用 `WidgetSeededGenerator`（SplitMix64，種子＝類別＋輪次）做 Fisher–Yates 排出順序，所以一輪內不重複；新一輪第一則若等於上一輪最後一則，與第二則交換（只有 1 則不交換；只有 2 則時上一輪本身可能交換過，換輪仍可能重複，接受）。任何小工具、任何時間點算出來都一樣（`WidgetSchedule.lockItem`，純函式）。timeline：第一筆是現在（目前格子那一則），之後每筆在格子改變的時間點（下一個 :00／:20／:40，或夏令時間切換的那一刻，`WidgetSchedule.nextSlotChange`），共 24 筆，`.atEnd`；每一筆都是「依它自己的時間算」的那一則（`lockItem(at: 該筆時間)`），所以切換前與切換後產生的 timeline 在重疊的時間顯示同一則，兩邊不會因為產生時間不同而錯開。夏令時間切換時格子跳動一小時（重複或略過幾則），接受；換時區的當下兩邊可能短暫不同步，接受。
  - `offset` 存在 extension 自己的 `UserDefaults.standard`（key `nextOffset`，讀不到當 0）。不用 App Group：三個 kind 都在同一個 extension，intent 也在 extension 執行，看得到同一份 UserDefaults；只有 App 本體要讀寫時才需要 App Group（實機若證明不同步，備案是 App Group，要先問使用者）。
  - 主畫面（small／medium）維持原本：每次 `getTimeline` 把單字、句型各自用系統亂數洗牌，交錯排 24 則（第一則是哪一種也隨機），每 20 分鐘一則，同一批內不重複，`.atEnd`（`WidgetSchedule.timeline`／`batch`，亂數產生器用參數傳入，可測）。
  - 資料讀不到、解析失敗或是空的（只剩內建的一則）時，timeline 改用 `.after(開始時間 + 20 分鐘)`，不用 `.atEnd`（只有一則時 `.atEnd` 會馬上又來要）；判斷寫成 `WidgetSchedule.retryDate` 純函式並有測試。
  - 「換一則」：`Button(intent: NextItemIntent())`（`isDiscoverable = false`，不出現在捷徑 App 與 Spotlight），只在 `if #available(iOS 17, *)` 時顯示。`perform()` 把 offset +1，再 `WidgetCenter.shared.reloadAllTimelines()`，三個 kind 都重算（小測驗的位置只看時段與自己的 `quizOffset`，畫面不變），鎖定畫面那一對一起換成下一則（下一個位置，一定跟目前不同）。主畫面的按鈕用同一個 intent：按了主畫面也重洗，鎖定畫面那一對也會跟著換一則（接受）。iOS 16 沒有按鈕，只靠排程換。
  - 主畫面尺寸點按鈕以外的地方打開 App；長方形鎖定畫面尺寸（兩個都是）在 iOS 17+ 點了是換一則，iOS 16 點了打開 App。
- **三個 widget kind，同一個 extension**（第 8 輪兩個、w6 加第三個；`@main` 是 `WidgetBundle`）：原本的 `"ChatMateWidget"`（kind 字串不變：改名會讓使用者已加的小工具消失）、第 8 輪加的 `"ChatMateExampleWidget"`（第 8 輪只有 accessoryRectangular，w6 加主畫面 small／medium），以及 w6 的 `"ChatMateQuizWidget"`（英文小測驗，只有 small／medium，見〈多種樣式〉）。三者都是 `IntentConfiguration`（見檔尾「編輯小工具」與〈多種樣式〉）；前兩者共用泛型 `ConfiguredProvider`，小測驗用自己的 `QuizProvider`。iOS 16／17 差別只在畫面裡有沒有按鈕，使用者升級系統小工具不會不見。
- **顯示名稱**：加小工具時看到的名稱「英文單字、句型」、說明「一則英文單字或句型，附中文意思，每 20 分鐘換一則。鎖定畫面右邊可以再放「英文例句」，看同一則的例句。編輯小工具可以設定只看單字、只看句型，或把解釋改成英文或隱藏。主畫面、今天顯示也可以設定跟鎖定畫面同一則。」（2026-12-25 加編輯小工具時改）；第二個「英文例句」、說明「一句英文例句，上方標出練的單字或句型，附中文翻譯，可隱藏中文。主畫面每 20 分鐘換一句，按「換一則」馬上換。鎖定畫面可和「英文單字、句型」並排，「內容」選一樣就會一起換。」；第三個「英文小測驗」（只有主畫面 small／medium）、說明「看中文意思，想想英文怎麼說，按「看答案」翻面，再按「下一題」。每 20 分鐘換一題。鎖定狀態下按鈕要先解鎖。iOS 16 沒有按鈕，答案直接附在題目下面。」；extension 的 `CFBundleDisplayName` 是「Chat Mate 單字」。
- **預覽**：`placeholder` 用固定的一則（`borrow`、預設設定）；`getSnapshot` 套用目前選的設定（「只有句型」顯示一則句型），小工具選單與編輯畫面裡的預覽不隨機。
- **背景**：`if #available(iOS 17, *)` 用 `.containerBackground(for: .widget)`，iOS 16 用 `.background`（不加的話 iOS 17+ 會顯示「Please adopt containerBackground API」）。accessory 尺寸的 containerBackground 給透明（`Color.clear`），iOS 16 不加背景。兩個 accessoryRectangular 都在畫面裡自己鋪 `AccessoryWidgetBackground()`（2026-12-24 使用者實機：淺色桌布上白字看不清楚），文字在底內留 8pt／4pt，不貼邊（accessory 尺寸系統不加內距）；inline 不放（系統不允許）。`AccessoryWidgetBackground` 在小工具以外（Mac 截圖、模擬器 ImageRenderer）畫不出來，Mac 截圖用半透明深色圓角矩形當替代，實際效果要實機看。
- **解析失敗**：JSON 讀不到或解析失敗時顯示內建的一則（寫死在 Swift 裡），不當機，20 分鐘後再要一次 timeline（見上方「選題」）。`note`、`collocations`、`mistake` 在 Swift 是 optional。
- **資料流程**：`npm run widget:data` 讀 yml → 輸出 `ios/App/ChatMateWidget/widget-data.json`。yml 改了要重跑並重新上傳 TestFlight；資料同步測試會擋「改了 yml 忘了重跑」，但 CI（deploy.yml）不跑 vitest，所以只在本機跑測試時擋得到，寫進 docs。每週排程（`weekly-chapter.sh`）會跑 vitest，有人改了 daily yml 忘了重跑時，每週新章節會因測試紅推不上去；docs 寫明這是可能原因與修法（`npm run widget:data`）。每週自動加的是章節（`scripts/weekly-chapter.sh` 寫 `chapters/en/intermediate/`），不碰 daily，不受影響。
- **版本**：extension 部署目標 iOS 16。widget target 自己的 build settings 設 `MARKETING_VERSION = 1.0`、`CURRENT_PROJECT_VERSION = 1`（跟 App target 現值一樣），Info.plist 用 `$(MARKETING_VERSION)`／`$(CURRENT_PROJECT_VERSION)`。上傳時在 `xcodebuild archive` 命令列帶 `CURRENT_PROJECT_VERSION=6 MARKETING_VERSION=1.0`，命令列的值會套到所有 target，App 與 widget 一致。下一個是 Build 6（docs/apps.md 記到 Build 5）。repo 裡沒有這種帶法的前例，所以驗證時用 archive 實測：帶 `CURRENT_PROJECT_VERSION=6` 後，App 與 appex 的 `CFBundleVersion` 都是 6。
- **bundle ID**：`com.morrie.chatmate.widget`。
- **怎麼加 target**：用 Node 腳本（放 scratchpad，不進 repo）直接插入 pbxproj 文字，用傳統的 `PBXGroup`／`PBXFileReference`／`PBXBuildFile`，`objectVersion` 維持 60（不用 Xcode 27 範本的 `PBXFileSystemSynchronizedRootGroup`，那要 77，而且會把資料夾裡所有檔案自動加進 target）。`targets` 清單裡 App 維持第一個（`@capacitor/cli/dist/util/xcode.js` 用 `getFirstTarget()`）。新 target：`productType = com.apple.product-type.app-extension`，appex 檔案參照 `explicitFileType = wrapper.app-extension`；自己的 Sources、Frameworks、Resources（`widget-data.json`、`Assets.xcassets`）三個 phase；App 對它的相依用 `PBXContainerItemProxy`＋`PBXTargetDependency`；App 的 Embed Foundation Extensions 是 `PBXCopyFilesBuildPhase`（`dstSubfolderSpec = 13`），appex 的 build file 帶 `RemoveHeadersOnCopy`。build settings 明確設 `PRODUCT_NAME = $(TARGET_NAME)`、`LD_RUNPATH_SEARCH_PATHS = @executable_path/Frameworks @executable_path/../../Frameworks`、`SWIFT_VERSION = 5.0`、`SKIP_INSTALL = YES`（沒設的話 archive 會變成 Generic Xcode Archive，上傳失敗）、`PRODUCT_BUNDLE_IDENTIFIER = com.morrie.chatmate.widget`、`INFOPLIST_FILE = ChatMateWidget/Info.plist`、`IPHONEOS_DEPLOYMENT_TARGET = 16.0`、`TARGETED_DEVICE_FAMILY = 1`；Info.plist 要有 `CFBundleExecutable = $(EXECUTABLE_NAME)`、`CFBundleIdentifier = $(PRODUCT_BUNDLE_IDENTIFIER)`、`CFBundlePackageType = $(PRODUCT_BUNDLE_PACKAGE_TYPE)`（extension 是 `XPC!`）、`CFBundleName`、`CFBundleDisplayName`、版本兩欄，以及 `NSExtension` → `NSExtensionPointIdentifier = com.apple.widgetkit-extension`（少了它 build 會過，但小工具不會出現）。不設 `ASSETCATALOG_COMPILER_WIDGET_BACKGROUND_COLOR_NAME`／`GLOBAL_ACCENT_COLOR_NAME`（或在 Assets 裡放對應顏色）。物件 ID 用固定的 24 位十六進位、`F` 開頭（排序在 `504EC314…` 之後），所以專案層的 15.0 仍是檔案裡第一個出現的 deployment target。不用 xcodeproj gem（本機有 cocoapods 附帶的版本，但存檔會重排整個檔案，diff 難審）。改完確認：diff 只有新增，以及這幾處既有物件的修改：PBXProject 的 `targets` 清單（加在 App 後面）、main group 與 Products group 的 children、App target 的 `buildPhases`（Embed Foundation Extensions）與 `dependencies`；`plutil -lint` 通過、`xcodebuild -list` 看得到。
- **風險**：Capacitor CLI 只讀 pbxproj 第一個 `IPHONEOS_DEPLOYMENT_TARGET` 寫進 `CapApp-SPM/Package.swift`（`@capacitor/cli/dist/ios/common.js` `getMajoriOSVersion`、`dist/util/spm.js`）；若 widget 的 16.0 排在前面，App（15.0）會 build 失敗。以 ID 排序＋§1 的測試＋驗證時跑 sync 防範。`cap migrate`（升 Capacitor）會把所有 target 的部署目標一起改（`tasks/migrate.js`），寫進 docs/ios.md。

## 2.5 先跟使用者講清楚
- iOS 沒有「每次亮螢幕就換」的機制：鎖定畫面的小工具是每 20 分鐘自動換一則。iOS 17+ 的長方形鎖定畫面小工具整塊就是「換一則」按鈕：解鎖（Face ID）後點一下就換（iOS 17 起鎖定畫面小工具可以互動）；一行的 inline 尺寸不能互動，只靠自動換。
- 主畫面的兩種尺寸（small／medium）是加碼，使用者不要可以拿掉，不影響鎖定畫面。

## 3. 不做
- 小工具設定的「程度」、換字頻率、字庫／主題選擇、點了才顯示中文：需求外（單字／句型與顯示中文的設定在 2026-12-25 加了，「英文單字、句型」的「顯示中文」同日改成三選一的「解釋」，見檔尾「編輯小工具」）。
- 主畫面「換一則」保證不重複（主畫面仍是每次隨機；鎖定畫面第 8 輪起換一則一定是下一則、一輪內不重複）。
- 使用者自己的錯誤、存的單字（要 App Group＋JS 橋接）。
- 高級程度的內容。
- 中文版（`ios-zh/`）、動態島／Live Activity、Apple Watch。
- 每個英文小測驗各自記翻面與換題（w6）：所有小測驗共用 `quizOffset`、`quizRevealedPosition`。SiriKit 的 `IntentConfiguration` 拿不到單一小工具的身分，要各自記得換設定機制，已放的小工具會消失。

## 4. 驗證
- `cd frontend && NODE_OPTIONS=--no-experimental-webstorage npx vitest run`，以及 `VITE_EDITION=zh` 再跑一次（照 docs/apps.md）。
- `cd frontend && npm run build && ./node_modules/.bin/cap sync ios && grep platforms ios/App/CapApp-SPM/Package.swift`（要看到 `.v15`）。
- `xcodebuild -list -project ios/App/App.xcodeproj`（有 ChatMateWidget）。
- `xcodebuild -project ios/App/App.xcodeproj -scheme App -destination 'platform=iOS Simulator,name=P51 17Pro' CODE_SIGNING_ALLOWED=NO build`。
- generic iOS archive：`-destination 'generic/platform=iOS' archive -archivePath <scratchpad>/… CURRENT_PROJECT_VERSION=6 MARKETING_VERSION=1.0`，加 `CODE_SIGNING_ALLOWED=NO`，不上傳；確認 `PlistBuddy -c 'Print :ApplicationProperties' <xcarchive>/Info.plist` 印得出來、`<xcarchive>/Products` 底下只有 `Applications`（是 iOS App archive，不是 Generic Xcode Archive）； `App.app/PlugIns/ChatMateWidget.appex/Info.plist` 的 bundle ID 是 `com.morrie.chatmate.widget`，App 與 appex 的 `CFBundleVersion` 都是 6、`CFBundleShortVersionString` 都是 1.0；`plutil -p` 印 appex 的 Info.plist，確認 `CFBundlePackageType` 是 `XPC!`、`CFBundleExecutable` 有值、`NSExtensionPointIdentifier` 正確。
- 洗牌／排程純函式：`swiftc -parse-as-library ChatMateWidget/WidgetItem.swift WidgetSnapshots/timeline-test.swift`（`timeline-test.swift` 用 `@main`）在 Mac 上跑，斷言主畫面 24 則、同批不重複、單字句型交錯、間隔 20 分鐘；鎖定畫面：兩個 kind 與 inline 拿到同一個池、同一時間＋同一 offset 同一則、格子對齊 :00／:20／:40（含 +5:45 時區）、offset +1 換下一則、永遠交替、各類一輪不重複、換輪不連續重複（每類 ≥3 則；另用每類只有 3 則的池子跑各 600 個換輪點，每個換輪點有 1/3 機率需要交換，停用 `pick` 的交換時一定會紅）、0／1／2 則與 fallbackData；inline 短版本；JSON 解析（含缺 note／mistake、`lockExample`、`inlineTitle`）、資料壞掉或空的時 20 分鐘後重排。
- **畫面截圖**：
  - `WidgetViews.swift` 的畫面以參數接收尺寸種類（自己的 enum），不讀 `@Environment(\.widgetFamily)`（那只在 widget 裡由系統設定）；widget 端讀 environment 後把值傳進去。iOS 專用的部分（`containerBackground`、按鈕）用 `#if os(iOS)` 包起來；按鈕在非 iOS 時換成同尺寸的佔位，版面跟實機一樣。
  - `WidgetSnapshots/render.swift` 在 Mac 上跑：`swiftc -parse-as-library ChatMateWidget/WidgetItem.swift ChatMateWidget/WidgetViews.swift WidgetSnapshots/render.swift -o <scratchpad>/render && <scratchpad>/render <輸出資料夾> ChatMateWidget/widget-data.json`（資料路徑可用絕對路徑；只有用絕對路徑編譯時才可省略）。render 另外輸出：xxxLarge／accessibility3 的樣本（檔名 `17pro-xxxLarge-…`、`se-accessibility3-…`）；17 Pro 的著色（tinted，`17pro-tinted-…`）與鎖定畫面 vibrant 模擬（淺色／深色桌布，`17pro-vibrant-…`），兩者是近似：去色＋深色外觀＋底板，系統替 accentable 部分上色的效果畫不出來；三種字級下 SE small 全部條目（見 §2 systemSmall）、SE medium 每則用第幾個版面、17 Pro 與 SE rectangular 全部條目（`lock-rect-all-<裝置>[-字級]/`）。第 8 輪起另外輸出「英文例句」：每組 2 張（一般、例句最高）、17 Pro 與 SE 全部條目（`lock-example-all-<裝置>[-字級]/`），vibrant 近似也輸出；medium 也比照 small／rectangular 逐則比對 `ViewThatFits` 的像素（medium 標題設計上是 1 行、可截斷，不算截斷檢查）。`exit(1)` 條件（三種字級）：small 標題在退路以外截斷、rectangular 或例句版在退路以外截斷、連最後一個版面都放不下、`ViewThatFits` 挑的跟逐一量的不同（small、medium、rectangular、例句版）；預設字級另外：排除名單以外的鎖定畫面條目在 rectangular 或例句版有截斷、排除名單（`left`／`right` 任一欄）與量測不符、資料的 `lockScreen` 與名單不符、inline 選出的標題仍超過 214pt。排除名單用 `render <輸出資料夾> <資料> --write-lock-screen-excluded WidgetSnapshots/lock-screen-excluded.json` 重新量測寫出（這次執行改以新名單判斷，新名單造成的截斷不算失敗），再跑 `npm run widget:data`，再不帶參數跑一次 render。render 也印出鎖定畫面池（單字／句型各剩幾則）與計畫第 9 項的停止條件（例句版自己造成的排除 ≤ 池的 10%、每類 ≥ 80%）；印出 EXCEEDED 時也算 problems、render `exit(1)`（帶 `--write-lock-screen-excluded` 時照樣先寫檔）。英文解釋另有 (a)～(d) 四類檢查與標題實際畫出的高度檢查，都會 exit(1)（見「英文解釋」一節）。inline 的字體與寬度由系統決定，render 以 15pt semibold 估算（17 Pro 234pt、SE 214pt）。用 `ImageRenderer`，把畫面放進 `.frame(width:height:)` 固定點數，`scale = 3`，套上 §2 的內距。本 session 無法操作模擬器畫面，尺寸用 HIG 表值，實機確認列入 build-6-checklist：17 Pro 那組用 HIG 表上 430pt 寬機型的值（402pt 寬的 17 Pro 表上沒有）；SE 那組 small 148×148、medium 321×148、rectangular 153×69 都是 HIG 表值。（解釋＝中文的 small／medium 檢查另見〈中文模式的文字不截斷〉。）
  - 讀真的 `widget-data.json`。「最長的一則」只由 `render.swift` 挑（腳本不挑）：它用跟畫面相同的字體量每一則各欄位的實際寬高，依每種尺寸會被截斷的地方挑：rectangular 挑中文（`meaning`）最寬的；small 從單字挑標題最寬的一則（句型標題會換行，由「句型最高」涵蓋；`render` 會印出單字標題實際的點數），以及單字、句型中各段總高度最高的一則；medium 挑三則（教學最長的單字、when 最長的句型、mistake 最長的句型）。加上每種尺寸一則一般的，每組 10 張（rectangular 2、small 4、medium 4）；用 17 Pro 尺寸與 SE 尺寸（HIG 表值，見上）各輸出一組，再用 17 Pro 尺寸輸出一組深色模式（背景與 colorScheme 都切深色，檔名前綴 `17pro-dark-`），共 30 張，給使用者與角度 7。
  - accessoryInline 由系統決定字體與排版，自訂字級與 `lineLimit` 無效，所以不在 Mac 截圖，只看模擬器截圖；長句型的中文在 inline 被系統截掉是可接受的（inline 只是一行提示）。
  - 模擬器實機對照：`P51 17Pro` 裝 Debug build，主 agent 用 computer use 在模擬器主畫面加 systemSmall 與 systemMedium，`xcrun simctl io booted screenshot` 截圖；按「換一則」再截一張，確認有換。另在 `P51 SE` 加 medium 截一張量尺寸；再在 17 Pro 把主畫面切成「著色」模式截一張，確認文字對比。鎖定畫面在模擬器也嘗試加 accessoryRectangular，加不了就寫明。`CODE_SIGNING_ALLOWED=NO` 的 build 如果系統認不到小工具，改用模擬器的 ad-hoc 簽章（`CODE_SIGN_IDENTITY=-`）重 build，不動開發者帳號。
  - Mac 截不出來的：鎖定畫面的單色（vibrant）效果、桌布疊加，靠模擬器截圖與使用者在 TestFlight 實機確認。
  - iOS 模擬器渲染（第 8 輪進 repo：`WidgetSnapshots/simrender/main.swift`，執行檔不進 git、不加進任何 target；`NextItemIntent` 用註明的替身，因為 `ChatMateWidget.swift` 含 `@main` 與 widget 設定，執行檔不能一起編）：同一份 SwiftUI 程式用 iOS 字型在 `P51 17Pro`、`P51 SE` 執行，輸出兩個長方形全部條目的量測、鎖定畫面樣張（時鐘下方左右並排兩個長方形：淺色桌布、深色桌布、vibrant 近似）與同步序列圖（連續 4 個時間格＋在最後一格按 1～3 次換一則，兩個 kind 各自呼叫 `WidgetSchedule.lockItem`，印出每步是否同一則）。`AccessoryWidgetBackground` 在小工具外畫不出來，樣張用半透明替代底色。真的把兩個小工具加到鎖定畫面、按按鈕要操作模擬器畫面，這台做不到，列進 `build-7-checklist.md`。
  - 未在本機驗證、靠模擬器測試確認的 WidgetKit 行為：按鈕觸發的 intent 執行後，系統會重新呼叫 `getTimeline`，而且不算背景更新額度。
- iOS 16 只能確認編得過（本機只有 iOS 27 模擬器），實際行為未測，回報時註明。
- 上傳 TestFlight 前停下來問：要先在 App Store Connect 建 `com.morrie.chatmate.widget` 的 bundle ID 與 App Store provisioning profile，並在 ExportOptions 加上它。

## 5. 上線準備七題
不碰外部服務、錢、伺服器排程（timeline 是裝置上的）、寄信：小工具只讀打包資料、不連網；只存三個值：「換一則」次數（offset，第 8 輪起）與小測驗的 `quizOffset`、`quizRevealedPosition`（w6）。
1. 失敗怎麼恢復：JSON 讀不到就顯示內建的一則；timeline 由系統排程，下次重新抽。offset 讀不到（或被系統清掉）當 0：只是從時間決定的那一則重新開始，左右仍同步。小測驗的 `quizOffset` 讀不到當 0、`quizRevealedPosition` 讀不到或格式不對當沒翻開：只是回到題目面。
2. 誰會知道出事：沒有伺服器端；使用者回報或 TestFlight 當機報告。
3. 管理員看得懂嗎：沒有管理員操作。
4. 正式站真的會跑嗎：資料打包在 App 裡，跟 TestFlight build 一起出去；驗證靠 archive 內容檢查。
5. 會用完的額度：WidgetKit 有每日重新整理次數上限，每 20 分鐘一則（每天 72 則、3 次 timeline）在上限內；「換一則」由使用者手動觸發，被按的那個小工具不算進背景配額。被 `reloadAllTimelines` 帶動的另一個小工具（以及主畫面的）算不算額度未驗證：實機連按 10 次以上看另一邊是否每次都跟上（`build-7-checklist.md`），若不同步就記錄並回報。英文小測驗（w6）的「看答案」「下一題」只重載小測驗自己（`reloadTimelines(ofKind:)`），由使用者手動觸發；「換一則」的 `reloadAllTimelines` 也會帶動小測驗重算一次（畫面不變），同樣算不算額度未驗證。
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
- [x] Build 7 上傳 TestFlight（2026-12-25，VALID，內部群組「Me」）：例句版小工具、第 7～9 輪修改
- [ ] 實機確認（見 build-6-checklist.md）
- [x] 第 8 輪：修正清單 12 項＋「英文例句」小工具（coder 完成，待 tester／reviewer）
- [ ] 實機確認 Build 7（見 build-7-checklist.md）


## 第 7 輪修改（2026-12-24，使用者實機回饋）
- small 句型的例句版面拿掉（看不到句型的例句片段不再出現）；句型開頭判斷把「 + 」佔位符也當切點（how-about-ing 的 exampleRepeatsPattern 變 true、鎖定畫面第 3 行改 when）。這兩個欄位與長方形第 3 行已在 2026-12-25 拿掉（見「長方形拿掉第 3 行」）。
- medium「換一則」點擊區改成往上、往右 16pt、往左、往下 4pt；標題預留 28pt、標題列最少 24pt，中文那一行不在點擊區內。（階段 C 起，有喇叭的 medium 標題預留是 80pt：28＋兩顆點擊區之間 8pt＋喇叭點擊區 44pt，見〈發音按鈕〉。）
- 中文顯示欄位用 U+2060／U+00A0 防止拆詞斷行。
- 字級跟系統動態字級放大；各尺寸補大字級的退路版面。
- render：截斷與 `ViewThatFits` 不一致直接 `exit(1)`、跑三種字級、資料路徑參數。
- 鎖定畫面：rectangular 加 `AccessoryWidgetBackground` 與內距、字加粗、行可縮 0.8、第 3 行放得下才顯示（2026-12-25 已拿掉）、短版本、量測產生的排除名單；inline 只放單字／句型。
- 主畫面著色模式：標題與「換一則」accentable，圓鈕底色加深。

## 第 8 輪修改（2026-12-25）
審查修正（第 7 輪第 1 次審查的修正清單）：
- 中文斷行：標點、空白、斜線之間 6 個中文字以內的片段整段插 U+2060（「我必須」「過得怎麼樣」「我認為不」黏住），更長的片段照詞切；標題與中文裡英文字中間的「-」換成 U+2011（只套顯示欄位，比對用原字串；iOS 模擬器實測與「-」像素相同）。
- inline 放不下改用短版本（見 §2 表），render 估算超寬 `exit(1)`。
- small：④ 標題 semibold；⑤、⑥ 與退路的中文字級由標題推算（比標題小 1pt），任何字級都比標題小。
- 字重收斂成 regular／semibold／bold（鎖定畫面其他行 medium → semibold），重量後排除名單不變（4 則）。
- 主畫面非全彩模式 ✓✗ 用 `.primary`；medium 也做 `ViewThatFits` 像素比對；註解與命名常數整理；`--write-lock-screen-excluded` 以新名單判斷。
- 文件：`frontend/src/data/daily/README.md`、`docs/ios.md`、`docs/apps.md`、`docs/plans/weekly-chapter.md` 寫明改初級／中級句型或中文後要在 Mac 跑 render；build-6-checklist 加 VoiceOver。

第 9 項（使用者 12-24 需求，計畫檢查 5 輪後核可）：
- 新增「英文例句」小工具（`ChatMateExampleWidget`，只有鎖定畫面長方形），與原本的放在同一個 extension（`WidgetBundle`）；鎖定畫面改成時間選題、「換一則」存 offset、`reloadAllTimelines`，左右永遠同一則、一起換；inline 也跟長方形同一則（行為改變）。主畫面維持隨機。
- `PrivacyInfo.xcprivacy`（UserDefaults、CA92.1）進 widget target Resources。
- 例句版放不下的 78 則在 daily yml 補寫 `lockExample`（單字 52、句型 26；這些句型的另一個現有例句也放不下，沒有可直接複製的），vitest 用 `usesPattern`／詞形規則與簡體檢查驗證；固定句型（沒有 `...`／` + ` 空格）的 `lockExample` 另要含句型全文（任一個「 / 」說法，去掉結尾標點、大小寫不計）。補寫後排除名單 `left` 與 `right` 都是同樣 4 則（例句版自己造成的排除 0），鎖定畫面池單字 120（100%）、句型 46（92%）。
- 實機項目在 `build-7-checklist.md`。

第 8 輪審查後修正（2026-12-25）：
- `lockExample` 用字：afraid-dont-agree 補回 quite（「I'm afraid I don't quite agree with that.」／「恐怕我不太同意那一點。」）；not-sure-best-option 改回 option 的說法（「I'm not sure that's the best option here.」／「我不確定那是最好的選擇。」）；not-saying 英文改成「I'm not saying no; what I'm saying is, let's wait.」（中文維持「不是不要，是再等等。」：改成「我不是說不要，我是說再等等。」時 SE 例句版四層都放不下）；id-say-because 中文「我覺得週五好了，……」、could-be-wrong 中文「我可能記錯，……」。重量 render 後排除名單不變（`left`、`right` 同樣 4 則），鎖定畫面池單字 120（100%）、句型 46（92%）。
- vitest：固定句型的 `lockExample` 要含句型全文；`iosProject.spec.js` 鎖住兩個 widget kind 字串（改名會讓使用者已加的小工具消失）。
- timeline-test：每類 3 則的小池子跑各 600 個換輪點，停用交換會紅。
- 鎖定畫面兩個長方形內容靠左上（`.topLeading`），並排時第一行對齊；長方形整塊的換一則按鈕（iOS 17+）加 VoiceOver 提示「點一下換一則」（主畫面圓鈕原本就有 label「換一則」）。
- render：停止條件 EXCEEDED 也讓 render exit 1。
- 文件：daily README 補 `IRREGULAR` 表與 Node／ICU 升級會讓同步測試紅（weekly-chapter.md 同步）；build-6-checklist 恢復 Build 6 實際內容，第 7 輪項目搬到 build-7-checklist，另加「鎖定畫面按換一則後主畫面是否重洗」與「App 更新後兩邊是否仍同一則」。

第 9 輪審查後修正（2026-12-25）：
- 夏令時間：原本 `slotStart` 拿「本地秒數當 UTC」去查時區偏移、`lockTimeline` 每筆用「起始格＋i」選題，切換前後產生的兩份 timeline 會在同一時刻顯示不同則。改成每筆依自己的時間算（`lockItem(at:)`），下一筆的時間用 `nextSlotChange`（下一個 :00／:20／:40 或切換那一刻）；`slotStart` 改在實際時間點查偏移。timeline-test 加 New York（春、秋）、London、Sydney 各兩次切換：每筆等於它那個時間的那一則、切換前後各產生的 timeline 每 5 分鐘比對相同、格子起點是本地 :00／:20／:40、切換前後 6 小時內每個格子的 `slotStart` 都落在該格；換回舊寫法會紅。
- 鎖定畫面選題池依 family 抽成 `WidgetSchedule.pool(family:)`（inline、rectangular 用鎖定畫面池，small、medium 用全部），`WidgetShared.family`（`ChatMateWidget.swift`）把 `WidgetFamily` 對應過去；timeline-test 驗 rectangular 與 inline 是同一個池（加編輯小工具後池是 `WidgetSchedule.pool(family:data:content:)`），左右同步靠兩個 kind 共用 `ConfiguredProvider` 與這個池，所以兩邊選同一個「內容」才會一起換。
- timeline-test 加「每一輪順序不同」（`roundOrder` 相鄰輪次不同、20 輪 20 種順序）；種子拿掉輪次會紅。
- `lockExample`：one-downside 改「One downside of the job is that the commute is long.」／「這份工作缺點是通勤很久。」（英文要保留句型的 is that，vitest `usesPattern` 才過；英文在 SE 要 3 行，中文只剩 1 行，「這份工作的一個缺點是通勤很久。」放不下）；figure-out 改「I finally figured out how the settings work.」／「我終於搞懂設定怎麼用了。」。重量 render 後排除名單不變（`left`、`right` 同樣 4 則），鎖定畫面池單字 120（100%）、句型 46（92%）。

長方形拿掉第 3 行（2026-12-25，使用者回饋兩個長方形並排內容重複）：
- 「英文單字、句型」長方形只顯示標題＋中文；`RectangularLayout` 不再有 `third`，widget-data.json 不再有 `exampleRepeatsPattern`、`rectangularLine`（`when` 仍給 small／medium 用）；render 的「widest-example」樣張改為 `widest-meaning`。
- 小工具說明改成「一則英文單字或句型和中文，每 20 分鐘換一則；想看例句，可在右邊放「英文例句」。」

編輯小工具（2026-12-25，使用者回饋「兩個都顯示一樣的」，問鎖定的時候要顯示句子還是單字）：
- 兩個 kind（kind 字串不變；w6 起三個，小測驗只有「內容」，見〈多種樣式〉）都可以長按小工具 →「編輯小工具」（鎖定畫面：長按鎖定畫面 →「自訂」→ 點小工具）設定：「內容」（單字和句型輪流〔預設〕／只有單字／只有句型）。「英文單字、句型」另有「解釋」（中文〔預設〕／英文／隱藏），「英文單字、句型」再有「跟鎖定畫面同一則」（開／關〔預設〕，Boolean `followLock`，tag 5；只管主畫面 small／medium，也就是「今天顯示」用的尺寸：打開後那一則跟鎖定畫面長方形同一則、同時換、按「換一則」一起換；關閉維持每次各自隨機一批。鎖定畫面本來就是同一則，不受影響）。「英文例句」另有「顯示中文」（顯示〔預設〕／隱藏）。「英文單字、句型」的設定套用到它所有尺寸（inline 本來沒有中文，只受「內容」影響）；「英文例句」的「內容」決定它跟哪一個序列同步，「顯示中文」關掉就只剩英文例句，沒有英文解釋可選（它只有例句與翻譯）。
- 同步規則：鎖定畫面的那一則只由（時間格、「換一則」offset、「內容」）決定。兩個 kind 選一樣的「內容」就顯示同一則、一起換；選不同的就各走各的。「只有單字」＝單字序列的第 k 個（`pick(words, kind: 0, n: k)`），「只有句型」同理，「輪流」跟原本完全相同。主畫面 small／medium 的隨機批次也只從選的那一種出；「跟鎖定畫面同一則」打開時例外，small／medium 改用鎖定排程與 rectangular 的選題池（含排除名單與空池退回規則），「內容」一樣時任何時刻都跟鎖定長方形同一則（`WidgetSchedule.usesLockSchedule`、`pool(family:data:content:followLock:)`，timeline-test 比對 `lockTimeline` 逐筆相同）。
- 「英文單字、句型」不提供「例句」選項：鎖定畫面看例句有專門的「英文例句」小工具；放進來會讓兩個小工具再度顯示一樣的內容；inline 一行放不下例句；主畫面 small／medium 本來就有例句。
- 機制：SiriKit `IntentConfiguration`＋`ChatMateWidget/ChatMateWidget.intentdefinition`（iOS 14 起，widget 部署目標維持 16.0，iOS 16 也能設定）。不用 `AppIntentConfiguration`：`WidgetBundleBuilder` 沒有 `buildEither`，同 kind 依 `#available` 切兩種設定寫法編不過，而把部署目標升到 17 會讓 iOS 16 沒有小工具。兩個 intent（`WordWidgetConfiguration`、`ExampleWidgetConfiguration`，Xcode 產生 `...Intent` 類別，只產生在 widget target；w6 加第三個 `QuizWidgetConfiguration`，只有 `content`，見〈多種樣式〉）各有 `content`（enum：mixed=1、wordsOnly=2、patternsOnly=3，0 是自動產生的 `unknown`；號碼之後只能加不能改。intent 名稱、參數名稱 `content`／`explanation`／`showChinese`、enum 值名稱也不能改：之後遷移到 AppIntent 要靠它們接回已存的設定；要加只給某一個小工具的選項時另開 enum，不加進 `content`）；「英文例句」另有 `showChinese`（Boolean，預設 true），「英文單字、句型」改用 `explanation`（enum `WidgetExplanationOption`：chinese=1〔預設〕、english=2、hidden=3，tag 4，第三個值叫 `hidden`、不叫 `none`，以免和 `Optional.none` 相撞；原本的 `showChinese` 從這個 intent 拿掉，Build 8 尚未上架所以沒有已存的設定要接）；「英文單字、句型」另有 `followLock`（Boolean，預設 false，tag 5，`INIntentLastParameterTag` 5）；只有靜態選項，不需要 Intents Extension 或 handler，也沒有捷徑／Siri。設定值由系統保存：不新增 UserDefaults key、不需要 App Group、`PrivacyInfo.xcprivacy` 不變。
- 沒給值一律當預設：升級前已放的小工具沒有設定值，`WidgetOptions(contentRawValue:explanationRawValue:)` 把 0、不認得的值讀成 mixed／中文、`nil` 讀成預設（timeline-test 測 0、1、2、3、99、-1、4、nil；例句小工具的 `showChinese` 另測 true、false、nil）。intent 類別只出現在 `ChatMateWidget.swift`；`WidgetItem.swift` 是不 import Intents 的 `WidgetContentFilter`／`WidgetOptions`，render、simrender、timeline-test 只用它們。
- 選題池：先 `forLockScreen`（鎖定畫面），再依「內容」過濾；過濾後為空（該種全被鎖定畫面排除）就退回同一種的全部，資料裡沒有那一種才用內建的 `borrow`（`WidgetSchedule.pool(family:data:content:)`）。
- 「隱藏」（解釋選「隱藏」，同一個未上架版本稍早叫「隱藏中文」）拿掉：單字與句型的中文意思（含鎖定畫面短版）、例句中文、「常用：」前綴與 `when`、`note`，以及 medium 句型 ✗ ✓ 兩行中含中日韓字元的（how-was-your、what-if-we）整塊；不含中文的錯句提示照常顯示；medium 單字保留英文片語（`collocations`，不帶前綴）。
- 檢查怎麼涵蓋畫面：`WidgetItem.swift` 的 `WidgetField` 列出所有欄位，`WidgetText.fields(for: 尺寸)` 列出每個尺寸會畫的欄位，`strings(for:)` 由同一份清單產生，render 與 timeline-test 用它檢查「隱藏」與「英文」時任何尺寸都沒有中日韓字元（`accessibilityLabel` 不算）。畫面只用 `WidgetText.value(欄位, in: 尺寸)` 取字時，畫面與清單一致（沒列在該尺寸的欄位一律取到 nil）；這一點靠慣例，不是型別保證：`iosProject.spec.js` 只擋常見的直接讀法（`item.title`、`item.meaning`、`item.collocations`、`case .word(let` 解構、`w.note`／`p.when` 等，掃 `WidgetViews.swift` 與 `ChatMateWidget.swift`）。例外：inline 的截短標題由 `WidgetInline`（`WidgetItem.swift`）算，是 `lockTitle`／`inlineTitle` 的前段加「 ...」，不含中日韓字元，不經 `value(_:in:)`。
- 「隱藏」的版面：
  - rectangular 只剩標題（1～3 行）；例句只剩英文（13／12／11pt）。
  - small 單字：標題加英文例句（從 5 行往下試，放得下就多顯示，放不下才截斷）。
  - small 句型：三級標題（17pt 3 行、15pt 4 行、約 13.6pt 4 行）各先試例句 5～2 行；三級都放不下 2 行時，再依序試各級例句 1 行；最後才是只有標題、截斷標題的退路。**每個含例句的版面（不論行數）都估算 N 行內實際露出的字**（`WidgetLayout.exampleEchoesTitle`：整字為單位、最後一行扣掉「…」的寬度）：例句被截斷時，露出的字若只是標題開頭、或在標題開頭之外少於 2 個完整的新字（例：標題「I have some reservations about ...」，2 行例句露出「I have some / reservations about」；「Based on my / experience, booking」只多 1 字），該版面跳過、改試下一個（較小標題、更多行、最後只有標題）；整句放得下則不受 2 個新字限制，只要整句不等於標題（`WidgetEcho.isEcho`、`SmallLayout.skipsEchoedExample`）。render 以 TextKit 另排一次交叉比對（寬度先扣掉「…」），對所有 `exampleLines >= 1` 的選中版面檢查；90% 門檻管「有多少句型保有例句」，這條管「露出的例句有沒有資訊」。
  - medium 單字：標題、音標、英文片語（前 2 個，片語內的空格是不斷行空格，只在「 · 」換行；一行放不下兩個時退成第一個完整放下，仍放不下才截斷第一個，再退才拿掉）與英文例句；medium 句型：標題、✗ ✓（含中文的 how-was-your、what-if-we 沒有）與英文例句（和 ✗ ✓ 隔一個組間距 8pt，不像第三條對錯例）。medium 的英文例句先試 2 行，再退 1 行。高度不夠時 medium 句型會退到只有 ✗ ✓（`.englishOnly`），再不夠才用較緊的間距、一行、整塊拿掉。
- 「英文解釋」（2026-12-25）：每個 beginner／intermediate 單字與句型（170 個）有必填的 `definition`（簡單英文，不含原字、`v.` 以 `to ` 開頭、無 CJK、單字目標 40／上限 45 字元，句型 30／40，`check-daily.mjs` 檢查）。選「英文」時 `definition` 放在原本中文意思的位置，其他中文（例句中文、用法說明、✗ ✓ 含中文者）都拿掉；「隱藏」就是同一個未上架版本稍早加的「隱藏中文」（只是改了名字，版面沒變），畫面與加「英文」之前逐位元組相同（以未加「英文」的原始碼編出的 render 對照，兩邊各 5274 張 PNG 皆同，中文與隱藏的樣張都包含在內；w4 第 1 輪的比對，本輪另以 36fc3cc 的基準重比，見下）。例句小工具沒有英文選項：它若收到 `.english` 一律當 `.chinese`（`WidgetExplanation.forExampleWidget`：`WidgetText.value(_:in:)` 對 `.example` 尺寸、`ExampleLayout.candidates(explanation:)` 都經過它，所以畫面、`WidgetText.strings(for: .example)`、版面清單、render、simrender 讀到的一致；timeline-test 對 `.english` 的 `strings(for: .example)` 斷言它等於 `.chinese` 的）。
  - 版面（英文放不下時的規則，2026-12-25）：預設字級下，small 與 medium 的英文解釋一律整段、不截斷；rectangular 鎖定畫面池不用「可截斷」或「只有標題」的版面。放不下才往大字退，退的順序是：**整段標題的版面先於截斷標題的版面，截斷解釋的版面先於沒有解釋的版面，同一個版面還能多放一行解釋就不能停在少一行的版面。**
    - small 單字：解釋 3 行必須完整（例句 5～1 行，再拿掉例句）；再退成解釋 3 行可截斷、2 行可截斷、1 行可截斷（標題仍整段）；之後才是「標題可截斷＋解釋 1 行可截斷」；只有標題與最後的截斷標題退路在最後。
    - small 句型：三級標題各先試例句（解釋 3 行整段），再試解釋獨佔，再依序解釋 3、2、1 行可截斷（標題整段）；三級都試完才輪到「標題 4／3／2／1 行可截斷＋解釋 2、1 行可截斷」（標題比只有標題的版面先），然後才是只有標題、④、截斷標題的退路。
    - medium：解釋 2 行整段（放不下才 2 行可截斷、再 1 行可截斷、最後拿掉），「2 行可截斷」是新加的一級。
    - rectangular：標題 1～3 行＋解釋 1～2 行（沒有 3＋2，SE 放不下）。「退路」那一組把截斷旗標拆成標題旗標（`allowsCutTitle`）與解釋旗標（`allowsCutMeaning`）：先試標題整段、解釋可截斷的版面（1＋2、2＋1、3＋1），再試標題可截斷；中文與「隱藏」兩個旗標都等於舊的 `allowsCut`，版面與圖逐位元組不變。
  - 英文模式的標題不得小於解釋：標題的縮小下限是解釋的點數（預設字級 12／13，約 0.92），標題要縮得更小才放得下時，改用「小字」版面（每個 1～3 行組合再一份，解釋小 1pt，預設 11pt，`WidgetTextSize.accessoryCompact`；標題可縮到 11pt，仍不小於解釋），排在一般版面之後、短版之前。render 量的是版面實際畫出來的標題那一行有多高（`TextRenderer` 取每個 Text 的第一行，和同點數的粗體 "Ag" 比），不是給 view 的下限。
  - 例句小工具沒有英文選項，`WidgetText.strings(for: .example)` 與畫面都經 `forExampleWidget`，同一處。
  - render 門檻（任一項沒過就 exit 1；實作在 `render.swift` 的 `checkEnglishDefaults`、`checkEnglishFallbacks`、`checkEnglishCounterProofs`）：
    - (a) 預設字級（large）17 Pro 與 SE：鎖定畫面池（排除名單以外的 166 則）選到「可截斷」或「沒有解釋」版面的數量 0；small 單字與句型、medium 單字與句型的「標題與解釋整段」兩台各 100%（另以 `isLineCut` 獨立量測）。SE 不再有 95% 的門檻。
    - (b) large、xxxLarge、accessibility3 三種字級、兩台：選中的版面解釋被截斷或沒有解釋，而同一個版面多放一行解釋（上限：rectangular 2 行、small 3 行、medium 2 行；沒有解釋的版面還要試後面每個有解釋的版面）也放得下，算「留白沒用」，錯。xLarge、xxLarge 不查（不保證）。
    - (c) 標明要標題整段的 rectangular 或 small 版面，標題被截斷，錯。
    - (d) 反證：每種各用一筆合成資料，拿掉一個版面或把順序顛倒，(b)／(c) 必須報出至少一個錯誤；完整清單必須先選到被拿掉的那個版面，否則視為反證資料無效，也 exit 1。
    - 其他不變：鎖定畫面 rectangular 截斷 0（排除名單內的 id 不算）；英文模式 rectangular 的標題實際畫出的高度不小於解釋同點數的粗體行（兩台、三種字級）；大字另檢查 small、medium、rectangular 的 ViewThatFits 與單一版面一致。
  - 實測（本輪 render，`widget-data.json` 為本輪資料）：預設字級 small「標題與解釋整段」17 Pro 句型 50／50、單字 120／120，SE 句型 50／50、單字 120／120；medium 兩台各 170／170；rectangular 鎖定畫面池 `可截斷` 與 `沒有解釋` 0 個（兩台）；(b) 在真實資料 0 個錯；反證五項（rect 1 個、small 單字 1 個、small 句型 5 個、medium 1 個、(c) 1 個，皆 SE xxxLarge）都報出錯誤；實際畫出的標題比解釋小的：兩台三種字級共 0 個。
  - 改前的數字來源：以 5442d39 的版面清單（拿掉本輪新加的 ★ 版面）搭同一份新 render 檢查，在 5442d39 的資料上跑一次（一次性的，不留在 repo），(a)／(b) 共 83 行：medium 17 Pro accessibility3 5（yet、interested、free、end-up、discuss）、rectangular 17 Pro xxxLarge 1（free）、rectangular SE xxxLarge 13、small 17 Pro xxxLarge 6、small SE accessibility3 32、small 17 Pro accessibility3 25，其中 1 行是 SE 預設字級 small 句型 49／50（where-youre-coming-from）。同一組舊清單在本輪資料上 (b) 仍有 87 個錯（medium 5、rect 17 Pro xxxLarge 1、rect SE xxxLarge 14、small 17 Pro xxxLarge 10、small 17 Pro accessibility3 25、small SE accessibility3 32），新清單 0 個。
  - where-youre-coming-from 的 definition 改成「to get it, then differ」（22 字元，SE small ③ 一行約 114pt、可用 116pt）後，預設字級 SE small 整段放得下；它與 last-time-you-mentioned 仍在 `lock-screen-excluded.json`（量測依中文，沒有改）。render 的 `en rectangular cut at the default size` 仍列出這兩個，但鎖定畫面池 0 個。預設字級用到「小字」版面：SE 11 則（解釋 2 行 2、各 2 行 9），17 Pro 0 則。
  - 刻意的改變（2026-12-25）：xxxLarge 與 accessibility3 下，原本落在「只有標題」或「少放一行解釋」的條目，現在改用較前面的版面（多放一行解釋，或標題整段）；這是順序規則造成的，不是版面壞掉。樣張在 scratchpad 的 `w4-shots-r3/`。
- `lock-screen-excluded.json` 仍只依預設版面（解釋＝中文）量測；render 對「隱藏」（`-zhoff` 資料夾、`zhoff-` 檔名）與「英文」（`-en` 資料夾、`-en-` 檔名、`content-*-en.png`）版面另外量，只檢查截斷，不改寫名單。
- 實機項目在 `build-8-checklist.md`。

## 中文模式的文字不截斷（w6 階段 A，2026-12-26）
範圍：只動「解釋＝中文」的 small／medium 版面與 render 檢查；英文、隱藏模式的層與檢查（隱藏模式 ≥90% 門檻、英文 5(a)-(d)）一行沒動。
- **規則與英文模式刻意不同**：中文模式「先換短、再縮字、再拿掉次要行，最後才截斷」；英文模式維持 w4 的「截斷的解釋先於沒有解釋」。中文模式的整句旗標（`SmallLayout.wholeSentences`、`MediumVariant.whole`）每個版本各自一個、預設關。
- 縮字寫成明確字級（`WidgetTextSize`）：標題小一階＝`.bodyTitle`（15pt semibold，既有）；意思小一階＝`.bodySmall`（14pt，subheadline 縮放；只用在兩處：medium 標題縮成 15pt 的兩個階段，意思同步用它，維持與標題一階的差距；small 單字「意思小一階 ≤3 行」的層。縮字時意思不跟著縮：medium b2 與 small 單字的「小字」層只縮 note／例句）；note／when／例句小一階＝`.captionSmall`（12pt，footnote 縮放）。不用 `minimumScaleFactor`，例外：small 標題沿用既有的縮放（單字 0.7、句型 0.8），但仍要整句放得下。
- medium 階梯（`MediumView.wholeSentenceLadder`）：標題階梯在外層（標題同列 → 拿掉音標 → 標題小一階 → 標題 2 行；每層都要整句），內容層在內層：a（note／when ≤2 行＋例句 ≤2 行＋例句中文整句放得下才放）→ b（自己的 `lockExample`）→ b2（a、b 的 note／例句小一階，意思維持原字級）→ c（只有例句：全文、自己的 lockExample）→ d（只有 note／when）→ e（只有意思，≤3 行；a–d 意思 ≤2 行）。句型有 ✗／✓ 時例句位置是兩行 ✗／✓（整句判斷）。標題列與意思是同一組（間距同 a 層），每一層都固定在頂端，換一則時意思的位置不跳動。意思以下只剩一組內容（c 層的例句或 ✗／✓、d 層的 note／when，以及沒有教學行（單字沒有 note 也沒有搭配詞；句型沒有 `when`）的條目其 a／b／b2 去重後只剩例句的那一層：看那一層實際有沒有拿掉 note／when，不看層名）時，那一組在意思以下的剩餘高度垂直置中（`TitleThenCenteredLayout`），且與意思之間至少保留組間距 8pt（內容剛好塞滿時與 a 層畫面相同）；有 note／when 又有例句的 a、b、b2 靠上；e 層只有意思，整組靠上不置中。這些層全放不下（大字級）才退到原本可截斷的層。
- small 單字：意思整句 ≤2 行；例句階梯（每個例句最多 3 行）：全文 → 自己的 lockExample → 小字（`captionSmall`，意思維持原字級）全文 → 小字自己的 lockExample → 意思小一階（≤3 行）加小字全文 → 小字自己的 lockExample → 才不放例句（意思 ≤2 行，再放不下意思小一階 ≤3 行）。small 句型：一律不放例句（既有設計），意思整句、`when` 整句（最多 3 行；第 ③ 階標題 13.6pt、意思 12.6pt 3 行、`when` 12pt），標題縮小的層在拿掉 `when` 之前。
- render 的 `checkChineseDefaults`（SE、17 Pro 兩組尺寸、預設字級、small／medium）：用到可截斷層＝錯；標題、音標、意思、note／when、例句英文、例句中文、✗／✓ 逐行量（不靠 WholeTitleLayout）有截斷＝錯；空白檢查用 render 自己另外寫的「參照清單」（`zhReferenceSmallLayouts`／`zhReferenceMediumVariants`，不呼叫畫面的清單；另有一項檢查要求它與畫面的整句清單逐層相同）：選到的層前面有放得下的層＝錯。置中的層另量（意思底到內容頂、內容底到內距底，差 ≤2pt；剩餘高度的一半小於 8pt 時意思底到內容頂＝8pt；任何時候都不少於 8pt），e 層與有 note／when 的 a 層量「靠上」（不能畫成置中）；反證（6）～（6c）各自要能報錯；（8）同一則的整句層與舊版 classic 版面，標題列加意思的高度相同（容許 0.5pt）。印出各層用量與落到 b2／c／d／e 的 id。`checkChineseCounterProofs` 永遠跑：標題階梯、3 行意思、長 note＋例句、拿掉 b2（medium）與拿掉小字例句層（small）後必須報錯、4 行意思的截斷必須被量到。`WidgetSnapshots/zh-default-exceptions.json`（`{"exceptions": [{id, device, size, reason}]}`，只豁免那個裝置與尺寸；檔案不存在＝無例外；id 在資料裡不存在 render 報錯，反證（7b）要求不存在的 id 必須報錯、存在的不報）只有使用者同意才能加。例外清單檔壞掉、device 不是 `se`／`17pro`、size 不是 `small`／`medium` 都報錯；例外項目這次其實沒截斷只印提醒。路徑不依賴工作目錄。`render ... --zh-only` 只跑這組檢查。
- 已知：`pattern:intermediate:where-youre-coming-from` 在 SE small 沒有任何整句層放得下（標題要 4 行、意思再 2 行高度不夠），使用者 2026-12-26 決定列入例外清單（SE＋small），資料不改。

## 多種樣式（w6 階段 B，2026-12-26）
範圍：「英文例句」kind 加主畫面 small／medium，新 kind「英文小測驗」（`ChatMateQuizWidget`，只有 small／medium）；今天顯示可以疊單字卡、例句、小測驗三種。鎖定長方形版面與排程、「換一則」、英文／隱藏模式與階段 A 的 render 檢查沒動。資料面有一處連帶：`build-widget-data.mjs` 在中文結尾標點與刪節號「…」前加 U+2060（`keepClosingPunctuation`，含 ✗／✓ 行與英文備註裡的「…」），鎖定畫面與單字卡畫的中文也多了這個黏字字元；版面程式沒動，完整 render 的排除名單檢查證明鎖定畫面的選題池不變。黏字規則依 SE small 一行約 9 字定：「……」前的長片段只讓詞界之後的一小段黏住（切點取 `Intl.Segmenter` 詞界中最靠後、黏住部分連標點不超過 5 字的那個，如「根據我的｜經驗，……」「要我說｜的話，……」；ICU 詞界不合用時由 `BOUNDARY_OVERRIDES` 覆寫：「的話」合成一個詞、「從來沒有」拆成「從來｜沒有」；找不到這樣的詞界取最後一個詞界，整段沒有詞界才切在詞中間並印 NOTE），切點存在 `widget-segments.json` 的 `cut:` 項，改切法要先清掉舊項再重產。代價是 `word:beginner:ago` 在 SE small xxxLarge 從第 4 層「整句 無例句」退到第 9 層「無例句」（意思不再整句顯示），預設字級不受影響（2026-12-28 使用者決定接受）。以後加更窄的樣式要回頭看這條。
- **例句（`.exampleSmall`／`.exampleMedium`）**：上方小字標出練的單字或句型（`lockTitle`，`.accessory`，small ≤3 行、medium ≤2 行，整句或不放），英文例句大字（`.bodyTitle` 15pt semibold；小一階 `.bodyTitleSmall` 14pt），中文翻譯（`.caption`／`.captionSmall`）。層的順序（`HomeLayer.layers`）：有中文時，全文 → 自己的 `lockExample` → 小一階全文 → 小一階 `lockExample`，每層都帶中文；都放不下才同一串不帶中文；再放不下才「拿掉上方標籤」（使用者 2026-12-28 決定）：同樣的順序，先帶中文再不帶；「顯示中文」關掉沒有中文那一串。其後是可截斷的退路（大字級才會用到）。有「換一則」（同單字卡位置與規則）；主畫面隨機一批，不加 followLock；「解釋」經 `forExampleWidget`。`.description` 已改成也講主畫面。
- **小測驗**：`content` 沿用 `WidgetContentOption`（intent `QuizWidgetConfiguration`，tag 2、顯示名稱 ID `QuizWidgetConfigurationp1`，LastParameterTag 2）。題目面＝中文意思（單字與句型都用 `meaning`；句型的 `when` 放得下才以小字放在意思下方，整句放不下就拿掉；`when` 含拉丁字母（例：「比 I want 禮貌」）時題目面一律不放，免得洩漏答案：2026-12-28 依使用者「照建議做」的常設指示加的規則，50 則句型中 20 則因此題目只有意思；`meaning` 不套用）＋「英文怎麼說？」＋「看答案」膠囊按鈕；答案面＝標題＋音標（單字）＋英文例句＋「下一題」圖示按鈕（角落，同「換一則」尺寸與點擊區規則；階段 C 的喇叭放它內側，現在不做）。題目退層（使用者 2026-12-28 決定；第一層的 17pt 是同日照建議加的）：17pt（`.title`，最寬的不可斷片段也要放得進寬度）意思＋when → 意思＋when 全文（15pt）→ 意思＋when 小一階 → 只有意思 → 意思小一階 → 拿掉提示（單字沒有 when：17pt 層只有意思，15pt 與小一階的「意思＋when」兩層不存在）；答案退層：標題＋音標＋例句全文 → `lockExample` → 拿掉音標 → 小一階 → 小一階＋音標、拿掉例句（單字；例句放不下但標題＋音標放得下時留住音標，2026-12-28 照建議加）→ 小一階只有標題。iOS 16 沒有按鈕：題目面下方直接附答案（小字），退層：題目＋提示＋答案（標題＋例句）→ 同上但例句用 `lockExample` → 答案只留標題 → 拿掉提示，各自再小一階；最後一層只放題目（不放答案，點小工具開 App；先帶提示再不帶），連最後的截斷退路也只放題目。iOS 16 的題目也用意思，不放 when；題目與答案之間留 8pt（組內行距 4pt 的兩倍），答案的英文標題 semibold（`.captionTitle`，12／13pt）、例句 regular，題目 semibold；例句卡的標籤與例句、答案面的標題＋音標與例句之間也是組間 8pt；著色模式下「看答案」膠囊用不參與 accent 的深色底加 1pt 描邊、文字參與 accent（render 在著色截圖量文字對底 ≥4.5:1）；提示與題目文字都用 `.primary`，層級只靠字級與字重（整份小工具不用 `.secondary` 灰字）。
- **排程與狀態**：池＝依「內容」過濾的全部資料（不是鎖定畫面池）；`WidgetSchedule.quizItem(position:pool:)` 與 `lockItem` 同一套輪次方法（單字句型輪流、每輪不重複），每輪種子先過一次 SplitMix64 再與常數 `quizSeedMix` 混合，所以順序不等於單字卡（timeline-test 驗證，並以固定的前 10 個位置證明 kind 0／1 的公式沒變）；每 20 分鐘換，位置＝時段＋`quizOffset`。widget 自己的 UserDefaults 存兩個值：`quizOffset`（「下一題」按了幾次）與 `quizRevealedPosition`（翻開答案的那一題，存「位置|題目 id」，`QuizSlot`；目前位置與題目 id 都相同才顯示答案面，所以時間到、「下一題」、App 更新後題庫變了都自動回題目面）。「看答案」的 `RevealQuizIntent` 帶畫面上那一題的位置與題目 id（intent 參數），不在執行當下重算，所以剛好在換題那一刻按也翻開畫面上那一題。夏令時間結束、時鐘倒退時，翻開過的那一題可能在同一時段再出現一次答案面（跟鎖定畫面接受的夏令時間重複同一類，接受）。放兩個小測驗會共用這兩個值（「內容」相同時一起翻開，接受）。`RevealQuizIntent`／`NextQuizIntent`（iOS 17、`isDiscoverable = false`）只重載小測驗這個 kind（kind 字串只寫一次，`ChatMateQuizWidget.kindString`）。鎖定狀態下按鈕要先解鎖，寫在小工具說明裡。
- **render 檢查**（`checkHomeCards`、`checkHomeCounterProofs`；`--home-only` 跑這組加鎖定畫面的行首檢查（`checkLockLineStarts`、`checkLineStartCounterProofs`），`--home-sheet <png>` 畫截圖總表）：SE、17 Pro、預設字級、small／medium，例句（中文顯示／隱藏）、題目面、答案面、iOS 16 版（render 的「無互動」參數：不畫按鈕、走 `.both`）每一則：行首不是結尾標點（「，。；：？！、」與右括號、右引號；`lineStartProblems`，用 SwiftUI 自己斷的行量，涵蓋這幾張卡與階段 A 的 small／medium 與鎖定畫面，另有反證）、用到可截斷的層＝錯、標籤／標題／音標逐行量有截斷＝錯、卡片上每段文字實際畫的行數與字數跟單獨量的不同＝錯（`homeDrawnLineProblems`，用 `TextRenderer` 記錄 SwiftUI 實際畫出的行，抓得到「量起來 2 行、畫出來只給 1 行」）、參照清單（`homeReferenceLayers`，不呼叫畫面的清單，另有一項檢查要求兩者逐層相同）排在選到的層前面且放得下＝錯、ViewThatFits 畫的與量的是同一層。反證：拿掉選到的那一層必須報 room left、塞放不下的長文必須落到可截斷層並報出被截的那一行（例句、題目或標題）、舊的畫法（高度不夠時標題只畫 1 行）必須被實際行數檢查抓到、標籤與答案標題的截斷量得到、題目沒有中文與答案有中文都會被偵測。顯示中文關掉的例句沒有中文（`checkNoChinese`、timeline-test 的 `sizes` 含新尺寸）；小測驗題目面一定有中文、答案面沒有（timeline-test 與 render 各一條）。
- **例外**（使用者 2026-12-28 同意）：`WidgetSnapshots/home-default-exceptions.json`（格式同 `zh-default-exceptions.json`，device 只能是 `se`、size 只能是 `example-small`；合法的 size 由卡片與尺寸組出來，跟豁免判斷同一處）列 SE × 例句 small 在無標籤版也放不下的 3 則：`pattern:intermediate:where-youre-coming-from`、`building-on`、`status-update`（顯示中文與隱藏都算）。只豁免 SE 的例句 small，其他尺寸、17 Pro、小測驗仍要 0 截斷；檔案裡的 id 不在資料裡（訊息「is not in the data any more」）、或這次沒有截斷（用不到）、device／size 不合法，render 都報錯（兩個例外檔用同一組函式讀、查、報，訊息帶檔名）；反證（6）證明未列例外的截斷仍 FAILED、例外不及於 medium、小測驗與 17 Pro，也證明不存在的 id 與沒截斷的項目會報錯。`zh-default-exceptions.json` 仍只管階段 A 的中文單字卡。

## 發音按鈕（w6 階段 C，2026-12-28）
範圍：單字卡（small／medium）、例句（small／medium）、小測驗答案面加喇叭，iOS 17 以上，點了不開 App 直接念。鎖定畫面尺寸、小測驗題目面（會念出答案）、iOS 16（按鈕不能用）都不畫。
- **按鈕列**：`HomeCard.cornerButtons(speaking:)`（陣列，角落按鈕在前；`.speak(String)` 帶要念的英文）：例句＝`[.nextItem, .speak]`、題目＝`[.reveal]`、答案＝`[.nextQuestion, .speak]`、iOS 16 的 `both`＝空；單字卡 `WidgetLayout.wordCardButtons(speaking:)`＝`[.nextItem, .speak(text)]`。喇叭在角落按鈕內側：兩顆圓圈相距 14pt（角落按鈕往內 4pt＋兩顆點擊區之間 `buttonGap` 8pt＋喇叭往角落 2pt），兩個點擊區（各 44pt）之間留 8pt，不相接；喇叭點擊區不對稱：往角落只伸 2pt、往標題伸 18pt（角落按鈕往邊緣 16pt、往內 4pt）。點擊區的延伸量只寫在 `WidgetLayout.tapTowardEdge`／`tapAwayFromEdge`，畫面（`CornerButton` 的 insets 與框）和 `buttonTapRects` 都從那裡取。medium 標題列右側預留 `WidgetLayout.buttonReserve(kinds)`：一顆＝圓圈寬＋4（換一則 28、看答案 60），兩顆＝80（28＋8＋44）。small 兩顆在底部按鈕列並排（該列本來就預留 24pt 高）。
- **念什麼**（`WidgetText.spokenText(for:drawnExample:)`，`drawnExample` 必填）：單字卡與小測驗答案＝單字標題；句型＝短標題（`lockTitle` 與 `pattern` 不同時，且短標題不含「...」或「…」），沒有則念該版面層畫出來的例句（單字卡 small／medium 與小測驗答案的層有畫例句時念畫出的那句：全文 `example.en` 或 `lockExample`；層沒畫例句才念 `lockExample`，沒有則 `example.en`；句型含「...」直接念不通順）；例句卡＝該版面層畫出來的那句英文（全文或 `lockExample`）。所以喇叭放在每個版面層裡（`HomeCardView`、`SmallView`、`MediumView` 各層都自己帶喇叭，念的是該層的 `spokenSource`／`drawnExample`），`spokenText(for:drawnExample:)`（單字卡由 `WordCardButtons.spokenText(_:drawnExample:)` 轉呼叫）。U+2011 換回「-」、U+2060 拿掉、U+00A0 換一般空格。
- **播放**：`ChatMateWidget/SpeakIntent.swift` 的 `SpeakTextIntent: AudioPlaybackIntent`（`isDiscoverable = false`）在 App 行程執行：`AVAudioSession` `.playback`＋`.duckOthers`，`AVSpeechSynthesizer`（en-US；取不到就用任一英文語音，再取不到就不念，不用系統預設語音），念完（只有最新那次）或逾時 15 秒後 `setActive(false, .notifyOthersOnDeactivation)`；失敗一律靜默返回。不看 App 的 audio session 現況：App 一進背景就停止收音（進背景停止收音只寫在 `stt.js` 一處，進背景時收音中的那次以 `'interrupted'` 結束，背景裡也不開始新的收音），外掛每次開始收音都會重新 setCategory，所以喇叭在背景時不會碰到正在跑的麥克風（App 在前景收音時從通知中心按喇叭的情況假設頁面已 hidden，待 Build 8 實機確認），也不會因為 App 用過麥克風（category 停在 `.playAndRecord`）而不設 `.playback`、念完不歸還。同一個檔加進 App 與 widget 兩個 target；App（部署 iOS 15）的 AppIntents 必須是 weak link（Release 免簽 build 後 `otool -l` 看到 `LC_LOAD_WEAK_DYLIB`）；App Info.plist `UIBackgroundModes: [audio]`。
- **取捨**：加了喇叭，medium 的標題列少 52pt 寬（44＋兩顆之間 8）。中文模式預設字級（SE、17 Pro）照樣 0 截斷（`checkChineseDefaults` 與 `checkHomeCards`，例外清單沒有新增）；英文與隱藏模式的 medium 標題本來就允許尾端截斷，變窄是刻意取捨。
- **render 檢查**：`checkButtonTapAreas`（`--home-only` 與完整 render 都跑）：四種卡（單字卡、例句、小測驗題目、小測驗答案）× small／medium × SE／17 Pro 的點擊區矩形，各自 ≥44pt、兩兩不重疊且相距 ≥8pt、不出小工具、不蓋標題文字（medium 在標題列預留之內、不伸進下面的文字；small 在文字下方的按鈕列），公式的矩形與畫面實際畫出的點擊區（Mac 替身用 preference 量按鈕的 frame）都要過，而且兩者一致；加反證（各條規則、間距，以及「只改畫面 padding、沒改公式」要紅）。`checkSpeakerTexts`（`--home-only` 與完整 render 都跑）：例句卡、小測驗答案、單字卡 small／medium 每一層的喇叭文字，不為空、不含中文、不含「...」「…」，有畫例句的層（短標題不能念時）念畫出的那句，加反證。`timeline-test` 的 `speakTests`：真實資料所有 `spokenText` 不含中文、不含 U+2011／U+2060／U+00A0、不含「...」「…」、不為空。
- **順帶改的**：`OneRowLayout`（標題與音標同列）的容差從 0.5pt 改成 0.1pt（常數 `OneRowLayout.tolerance`，render 的 `zhMediumCutLines`、`homeCutLines` 判定同列也用它）。標題列變窄後（預留當時是 72pt，現在是 80pt），SE 中尺寸 accessibility3 的 `word:beginner:tiring` 標題＋音標的隱藏副本在小工具量到 217.5、在 render 的 NSHostingController 量到 218（容器 217pt）：0.5 的容差讓真畫面判成放得下（標題被擠掉看不見），render 判成放不下，兩邊選的版面不同。0.1 讓兩邊都判成放不下（改選拿掉音標），而「寬度等於它自己回報的寬度」的列（`TitleThenCenteredLayout` 用最寬的子視圖的寬度排版）仍放得下。
