# Build 6：checklist（2026-12-20）

規格見 `lockscreen-widget.md`（使用者：「我想要鎖定畫面可以有單字、句型教學或是範例」「每次隨機」；主畫面尺寸一起做）。

- [x] 1. 小工具資料：`npm run widget:data`（初級＋中級，單字 120、句型 50）與資料同步測試
- [x] 2. WidgetKit extension `ChatMateWidget`（`com.morrie.chatmate.widget`，iOS 16+）：inline、rectangular、small、medium
- [x] 3. 「換一則」（iOS 17+）、每 20 分鐘自動換、洗牌與排程的 Swift 測試
- [ ] 4. 模擬器（Mac 上無法操作模擬器畫面，併入下面實機測）：量小工具尺寸、加到主畫面截圖、換一則前後、SE、著色模式、鎖定畫面
- [x] 5. 全部測試、cap sync 後 Package.swift 仍 `.v15`、模擬器 build、archive 檢查
- [x] 6. App Store Connect 建 `com.morrie.chatmate.widget` 的 bundle ID 與 App Store 描述檔，ExportOptions 加上它（先問使用者）
- [x] 7. Build 6 上 TestFlight（archive 帶 `CURRENT_PROJECT_VERSION=6 MARKETING_VERSION=1.0`；2026-12-21 上傳，VALID，內部群組「Me」測試中）
- [ ] 實機測：鎖定畫面加長方形與一行小工具，看得到、中文正常
- [ ] 實機測：放著不動，20 分鐘後會換一則
- [ ] 實機測：解鎖後點長方形小工具會換一則；主畫面小尺寸按右下角、中尺寸按右上角圖示會換、點其他地方打開 App
- [ ] 實機測：鎖定畫面長方形（無底色）與 inline 的外觀：文字在桌布上看得清楚、沒有被裁切
- [ ] 實機測：「換一則」有反應（長方形整塊點一下、主畫面小尺寸右下角／中尺寸右上角圖示），按完換成另一則
- [ ] 實機測：中文刪節號「……」置中（Mac 截圖是貼底線的點，iOS 未確認）；小尺寸「換一則」右下角邊緣點得到（點擊區假設系統內距 16pt）
- [ ] 實機測：鎖定畫面的單色效果文字看得清楚；主畫面「著色」模式文字與「換一則」圖示對比夠
- [ ] 實機測：SE（375pt 寬）的小工具尺寸與 Mac 截圖用的 HIG 表值（small 148×148、medium 321×148、rectangular 153×69）一致，版面沒有擠壞；17 Pro（402pt 寬）的實際尺寸也記下來（Mac 截圖用的是 430pt 寬機型的表值）
- [ ] 實機測：App 本體照常（載入網頁、語音輸入、朗讀、備份）

第 7 輪修改（Build 6 上傳之後才有：`AccessoryWidgetBackground` 半透明底、動態字級、中文斷行、VoiceOver 與 U+2060、點擊區往外 16pt 等）的實機測項目改到 `build-7-checklist.md` 驗。
