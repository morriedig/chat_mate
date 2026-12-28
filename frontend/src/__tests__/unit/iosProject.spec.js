import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { CJK_ANY } from '../../../scripts/check-daily.mjs'

// Settings in ios/App/App.xcodeproj that `npx cap sync ios` and the lock screen widget depend on
// (docs/ios.md "Project file").
const IOS_APP = path.resolve(__dirname, '../../../ios/App')
const APP_TARGET_ID = '504EC3031FED79650016851F'

// Swift source without comments; a "//" inside a string (a URL) stays.
const stripComments = src => src.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|\/\/.*$/gm, m => (m.startsWith('"') ? m : ''))

// Direct reads of an item's text in the views (they must go through WidgetText.value(_:in:)): item.title / item?.title ...,
// a word / pattern taken apart with `case .word(let w)` or `case let .word(w)`, w.note / p.when ...
const DIRECT_READS = [
  /\bitem\??\.(title|lockTitle|inlineTitle|meaning|lockMeaning|example|lockExample|teaching|mistake|collocations|collocationsLine|collocationPhrases|note|when|word|pattern|phonetic|definition)\b/,
  /case (let )?\.(word|pattern)\((let\b)?/,
  /\b(w|p)\.(word|pattern|phonetic|meaning|lockMeaning|note|when|example|lockExample|mistake|collocations|lockTitle|inlineTitle|definition)\b/,
]

describe('iOS project settings the widget depends on', () => {
  const pbxproj = fs.readFileSync(path.join(IOS_APP, 'App.xcodeproj/project.pbxproj'), 'utf8')

  it('keeps the App target first in targets, which is the one Capacitor edits', () => {
    expect(pbxproj.match(/targets = \(\s*([0-9A-F]{24})/)[1]).toBe(APP_TARGET_ID)
  })

  it('keeps 15.0 as the first IPHONEOS_DEPLOYMENT_TARGET, which cap sync writes into CapApp-SPM/Package.swift', () => {
    expect(pbxproj.match(/IPHONEOS_DEPLOYMENT_TARGET = ([\d.]+);/)[1]).toBe('15.0')
  })

  it('ships the widget\'s privacy manifest in its Resources, declaring UserDefaults with reason CA92.1', () => {
    const resources = pbxproj.match(/F0C4A7E1D000000000000034 \/\* Resources \*\/ = \{[\s\S]*?files = \(([\s\S]*?)\);/)[1]
    expect(resources).toContain('PrivacyInfo.xcprivacy in Resources')
    const manifest = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/PrivacyInfo.xcprivacy'), 'utf8')
    expect(manifest).toMatch(/<key>NSPrivacyAccessedAPIType<\/key>\s*<string>NSPrivacyAccessedAPICategoryUserDefaults<\/string>/)
    expect(manifest).toMatch(/<key>NSPrivacyAccessedAPITypeReasons<\/key>\s*<array>\s*<string>CA92\.1<\/string>/)
    expect(manifest).toMatch(/<key>NSPrivacyTracking<\/key>\s*<false\/>/)
  })

  it('keeps the first two widget kinds and adds the quiz, since renaming one drops the widgets people already placed', () => {
    const widget = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/ChatMateWidget.swift'), 'utf8')
    expect(widget).toContain('let kind = "ChatMateWidget"')
    expect(widget).toContain('let kind = "ChatMateExampleWidget"')
    // the quiz's kind string is written once; its `kind` and both intents' reloadTimelines(ofKind:) use that constant
    expect(widget).toContain('static let kindString = "ChatMateQuizWidget"')
    expect(widget).toContain('let kind = ChatMateQuizWidget.kindString')
    expect(widget.match(/let kind = "/g)).toHaveLength(2)
    expect(stripComments(widget).match(/"ChatMateQuizWidget"/g)).toHaveLength(1)
    // the quiz's buttons reload only the quiz (the other kinds do not move when its answer is turned over)
    for (const intent of ['RevealQuizIntent', 'NextQuizIntent']) {
      const body = widget.split(`struct ${intent}: AppIntent {`)[1].split('\n}\n')[0]
      expect(body, intent).toContain('static let isDiscoverable = false')
      expect(body, intent).toContain('WidgetCenter.shared.reloadTimelines(ofKind: ChatMateQuizWidget.kindString)')
      expect(body, intent).not.toContain('reloadAllTimelines')
    }
  })

  it('turns over the question the 看答案 button was drawn on: its position and item id are intent parameters, not worked out when the intent runs', () => {
    const widget = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/ChatMateWidget.swift'), 'utf8')
    const reveal = widget.split('struct RevealQuizIntent: AppIntent {')[1].split('\n}\n')[0]
    expect(reveal).toContain('@Parameter(title: "位置") var position: Int')
    expect(reveal).toContain('@Parameter(title: "題目") var itemId: String')
    expect(reveal).toContain('QuizState.reveal(QuizSlot(position: position, itemId: itemId))')
    expect(stripComments(reveal)).not.toMatch(/Date\(\)|quizPosition|slot\(at/)
    const state = widget.split('enum QuizState {')[1].split('\n}\n')[0]
    expect(stripComments(state)).not.toMatch(/Date\(\)|quizPosition/)
    expect(state).toContain('UserDefaults.standard.set(slot.stored, forKey: WidgetSchedule.quizRevealedKey)')
    expect(state).toContain('QuizSlot(stored: UserDefaults.standard.object(forKey: WidgetSchedule.quizRevealedKey))')
    const views = stripComments(fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/WidgetViews.swift'), 'utf8'))
    expect(views).toContain('RevealQuizIntent(slot: quizSlot')
    expect(widget).toContain('quizSlot: entry.quizPosition.map { QuizSlot(position: $0, itemId: entry.item.id) }')
  })

  it('compiles the widget\'s intent definition in the widget target only, with the three intents (Word, Example, Quiz) and their defaults', () => {
    const sources = pbxproj.match(/F0C4A7E1D000000000000032 \/\* Sources \*\/ = \{[\s\S]*?files = \(([\s\S]*?)\);/)[1]
    expect(sources).toContain('ChatMateWidget.intentdefinition in Sources')
    // the App target's Sources does not take it
    const appSources = pbxproj.match(/504EC3001FED79650016851F \/\* Sources \*\/ = \{[\s\S]*?files = \(([\s\S]*?)\);/)[1]
    expect(appSources).not.toContain('intentdefinition')
    expect(pbxproj).toMatch(/ChatMateWidget\.intentdefinition \*\/ = \{isa = PBXFileReference; lastKnownFileType = file\.intentdefinition;/)
    const def = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/ChatMateWidget.intentdefinition'), 'utf8')
    // INIntentName without "Intent": Xcode generates WordWidgetConfigurationIntent / ExampleWidgetConfigurationIntent / QuizWidgetConfigurationIntent
    for (const name of ['WordWidgetConfiguration', 'ExampleWidgetConfiguration', 'QuizWidgetConfiguration']) {
      expect(def).toContain(`<key>INIntentName</key><string>${name}</string>`)
    }
    expect(def.match(/<key>INIntentEligibleForWidgets<\/key><true\/>/g)).toHaveLength(3)
    expect(def.match(/<key>INIntentParameterName<\/key><string>content<\/string>/g)).toHaveLength(3)
    // The word / pattern widget has the "解釋" enum `explanation`; the example widget keeps the Boolean `showChinese`
    const [wordIntent, exampleIntent] = ['WordWidgetConfiguration', 'ExampleWidgetConfiguration']
      .map(name => def.split('<key>INIntentEligibleForWidgets</key>').find(block => block.includes(`<key>INIntentName</key><string>${name}</string>`)))
    expect(wordIntent).toContain('<key>INIntentParameterName</key><string>explanation</string>')
    expect(wordIntent).not.toContain('showChinese')
    expect(exampleIntent).toContain('<key>INIntentParameterName</key><string>showChinese</string>')
    expect(exampleIntent).not.toContain('explanation')
    expect(def.match(/<key>INIntentParameterName<\/key><string>showChinese<\/string>/g)).toHaveLength(1)
    expect(def.match(/<key>INIntentParameterName<\/key><string>explanation<\/string>/g)).toHaveLength(1)
    // defaults: mixed content (both), Chinese shown (the example widget's Boolean true), the Chinese explanation (the word widget's enum)
    expect(def.match(/<key>INIntentParameterMetadataDefaultValue<\/key><string>mixed<\/string>/g)).toHaveLength(3)
    expect(def.match(/<key>INIntentParameterMetadataDefaultValue<\/key><true\/>/g)).toHaveLength(1)
    expect(wordIntent).toContain('<key>INIntentParameterMetadataDefaultValue</key><string>chinese</string>')
    // enum numbers are fixed (WidgetContentFilter in WidgetItem.swift): mixed 1, wordsOnly 2, patternsOnly 3
    for (const [name, index] of [['mixed', 1], ['wordsOnly', 2], ['patternsOnly', 3]]) {
      expect(def).toContain(`<key>INEnumValueIndex</key><integer>${index}</integer><key>INEnumValueName</key><string>${name}</string>`)
    }
    // the "解釋" enum (WidgetExplanation in WidgetItem.swift): chinese 1, english 2, hidden 3 ("hidden", not "none": Optional.none)
    expect(def).toContain('<key>INEnumName</key><string>WidgetExplanationOption</string>')
    expect(wordIntent).toContain('<key>INIntentParameterEnumType</key><string>WidgetExplanationOption</string>')
    for (const [name, index] of [['chinese', 1], ['english', 2], ['hidden', 3]]) {
      expect(def).toContain(`<key>INEnumValueIndex</key><integer>${index}</integer><key>INEnumValueName</key><string>${name}</string>`)
    }
    expect(def).not.toContain('<string>none</string>')
    // the word intent's newest parameter has a tag and display name IDs of its own (showChinese's tag 3, p2, f, t are not reused)
    expect(wordIntent).toContain('<key>INIntentParameterTag</key><integer>4</integer>')
    expect(wordIntent).toContain('<key>INIntentLastParameterTag</key><integer>5</integer>')
    expect(wordIntent).not.toMatch(/WordWidgetConfiguration(p2|f|t)</)
    // followLock ("跟鎖定畫面同一則"): a Boolean, off by default, tag 5, after explanation, in the word intent only
    const followLock = wordIntent.split('<key>INIntentParameterConfigurable</key>').find(part => part.includes('<string>followLock</string>'))
    expect(followLock).toContain('<key>INIntentParameterDisplayName</key><string>跟鎖定畫面同一則</string>')
    expect(followLock).toContain('<key>INIntentParameterType</key><string>Boolean</string>')
    expect(followLock).toContain('<key>INIntentParameterMetadataDefaultValue</key><false/>')
    expect(followLock).toContain('<key>INIntentParameterTag</key><integer>5</integer>')
    expect(wordIntent.indexOf('<string>followLock</string>')).toBeGreaterThan(wordIntent.indexOf('<string>explanation</string>'))
    expect(exampleIntent).not.toContain('followLock')
    expect(exampleIntent).toContain('<key>INIntentLastParameterTag</key><integer>3</integer>')
    expect(def.match(/<key>INIntentParameterName<\/key><string>followLock<\/string>/g)).toHaveLength(1)
    // the quiz intent (ChatMateQuizWidget): the "內容" parameter only, the existing enum (WidgetContentOption: no new enum), a tag and display name ID of its own
    const quizIntent = def.split('<key>INIntentEligibleForWidgets</key>').find(block => block.includes('<key>INIntentName</key><string>QuizWidgetConfiguration</string>'))
    expect(quizIntent).toContain('<key>INIntentParameterEnumType</key><string>WidgetContentOption</string>')
    expect(quizIntent).toContain('<key>INIntentParameterDisplayNameID</key><string>QuizWidgetConfigurationp1</string>')
    expect(quizIntent).toContain('<key>INIntentParameterTag</key><integer>2</integer>')
    expect(quizIntent).toContain('<key>INIntentLastParameterTag</key><integer>2</integer>')
    expect([...quizIntent.matchAll(/<key>INIntentParameterTag<\/key><integer>(\d+)<\/integer>/g)].map(m => m[1])).toEqual(['2'])
    expect(quizIntent).not.toMatch(/showChinese|explanation|followLock/)
    expect(def.match(/<key>INEnumName<\/key>/g)).toHaveLength(2)
    expect(def).toContain('<key>INIntentTitleID</key><string>QuizWidgetConfigurationtt</string>')
    // every parameter tag is used once per intent
    const tags = [...wordIntent.matchAll(/<key>INIntentParameterTag<\/key><integer>(\d+)<\/integer>/g)].map(m => m[1])
    expect(tags).toEqual(['2', '4', '5'])
    const paramIds = [...def.matchAll(/<key>(?:INIntentParameterDisplayNameID|INIntentParameterMetadata(?:True|False)DisplayNameID)<\/key><string>([^<]+)<\/string>/g)].map(m => m[1])
    expect(new Set(paramIds).size).toBe(paramIds.length)
    const ids = [...def.matchAll(/<key>(?:INEnumDisplayNameID|INEnumValueDisplayNameID)<\/key><string>([^<]+)<\/string>/g)].map(m => m[1])
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toEqual(expect.arrayContaining(['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9']))
  })

  it('names the third "解釋" value 隱藏 (not 不顯示) and says so in the widget description, which the docs quote word for word', () => {
    const def = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/ChatMateWidget.intentdefinition'), 'utf8')
    expect(def).toContain('<key>INEnumValueDisplayName</key><string>隱藏</string><key>INEnumValueDisplayNameID</key><string>e9</string>'
      + '<key>INEnumValueIndex</key><integer>3</integer><key>INEnumValueName</key><string>hidden</string>')
    expect(def).not.toContain('不顯示')
    const widget = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/ChatMateWidget.swift'), 'utf8')
    const description = widget.match(/\.configurationDisplayName\("英文單字、句型"\)\s*\.description\("([^"]+)"\)/)[1]
    // the setting's name and its two other values are the words the description uses
    for (const word of ['解釋', '英文', '隱藏']) expect(description, word).toContain(word)
    expect(description).not.toContain('隱藏中文')
    for (const doc of ['docs/plans/lockscreen-widget.md', 'docs/plans/build-8-checklist.md']) {
      expect(fs.readFileSync(path.resolve(IOS_APP, '../../..', doc), 'utf8'), doc).toContain(`「${description}」`)
    }
    const docs = ['docs/apps.md', 'docs/ios.md', 'docs/plans/lockscreen-widget.md', 'docs/plans/build-8-checklist.md']
    for (const doc of docs) expect(fs.readFileSync(path.resolve(IOS_APP, '../../..', doc), 'utf8'), doc).not.toContain('不顯示」')
  })

  it('has the same CJK ranges in Swift containsCJK and in check-daily CJK_ANY', () => {
    const swift = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/WidgetItem.swift'), 'utf8')
    const body = swift.match(/var containsCJK: Bool \{([\s\S]*?)\n    \}/)[1]
    const swiftRanges = [...stripComments(body).matchAll(/0x([0-9A-F]+)\.\.\.0x([0-9A-F]+)/g)].map(m => [parseInt(m[1], 16), parseInt(m[2], 16)])
    const jsRanges = [...CJK_ANY.source.matchAll(/\\u\{?([0-9A-F]+)\}?-\\u\{?([0-9A-F]+)\}?/g)].map(m => [parseInt(m[1], 16), parseInt(m[2], 16)])
    expect(swiftRanges.length).toBeGreaterThan(10)
    expect(jsRanges).toEqual(swiftRanges)
    // a lone `case 0x...` without a range would slip past the parse above
    expect(stripComments(body)).not.toMatch(/case 0x[0-9A-F]+\s*[,:]/)
    // and the regex itself takes the edges of every range and nothing just outside (the one code point past each edge, unless another
    // range covers it)
    const covered = codePoint => swiftRanges.some(([low, high]) => codePoint >= low && codePoint <= high)
    for (const [low, high] of swiftRanges) {
      expect(CJK_ANY.test(String.fromCodePoint(low)), low.toString(16)).toBe(true)
      expect(CJK_ANY.test(String.fromCodePoint(high)), high.toString(16)).toBe(true)
      for (const outside of [low - 1, high + 1]) {
        if (!covered(outside)) expect(CJK_ANY.test(String.fromCodePoint(outside)), `just outside: ${outside.toString(16)}`).toBe(false)
      }
    }
  })

  it('configures every widget kind with an IntentConfiguration, so one kind works on iOS 16 and 17+', () => {
    const widget = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/ChatMateWidget.swift'), 'utf8')
    expect(widget).toContain('IntentConfiguration(kind: kind, intent: WordWidgetConfigurationIntent.self')
    expect(widget).toContain('IntentConfiguration(kind: kind, intent: ExampleWidgetConfigurationIntent.self')
    expect(widget).toContain('IntentConfiguration(kind: kind, intent: QuizWidgetConfigurationIntent.self')
    expect(widget.match(/IntentConfiguration\(kind: kind/g)).toHaveLength(3)
    expect(widget).not.toContain('StaticConfiguration')
  })

  it('offers the example kind on the home screen too and the quiz on small / medium only, and says in the quiz description that buttons need an unlocked phone', () => {
    const widget = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/ChatMateWidget.swift'), 'utf8')
    const exampleKind = widget.split('struct ChatMateExampleWidget: Widget {')[1].split('\n}\n')[0]
    expect(exampleKind).toContain('.supportedFamilies([.accessoryRectangular, .systemSmall, .systemMedium])')
    // the description speaks of the home screen as well as the lock screen
    expect(exampleKind.match(/\.description\("([^"]+)"\)/)[1]).toMatch(/主畫面/)
    const quizKind = widget.split('struct ChatMateQuizWidget: Widget {')[1].split('\n}\n')[0]
    expect(quizKind).toContain('.supportedFamilies([.systemSmall, .systemMedium])')
    expect(quizKind.match(/\.description\("([^"]+)"\)/)[1]).toContain('鎖定狀態下按鈕要先解鎖')
    expect(quizKind).toContain('.configurationDisplayName("英文小測驗")')
  })

  it('keeps the three UserDefaults keys the extension stores (a renamed key forgets the offset and the quiz state of every placed widget)', () => {
    const item = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/WidgetItem.swift'), 'utf8')
    expect(item).toContain('static let offsetKey = "nextOffset"')
    expect(item).toContain('static let quizOffsetKey = "quizOffset"')
    expect(item).toContain('static let quizRevealedKey = "quizRevealedPosition"')
  })

  it('stores the revealed question as "<position>|<item id>", so a question whose item is not the one revealed (a changed pool) shows the question again', () => {
    const item = fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/WidgetItem.swift'), 'utf8')
    expect(item).toContain('var stored: String { "\\(position)|\\(itemId)" }')
    expect(item).toContain('revealed == slot')
    expect(item).toContain('(a String, `QuizSlot.stored`: "<position>|<item id>")')
  })

  it('draws item texts only through WidgetText.value(_:in:), so the "中文關" check covers every drawn field', () => {
    // Drop comments but not a "//" inside a string (a URL), then look for the common direct reads of an item's
    // text: item.title ..., a word / pattern taken apart with `case .word(let w)`, w.note / p.when ... The inline
    // title is the one text not read through value(_:in:): WidgetInline cuts lockTitle / inlineTitle (no CJK character).
    for (const file of ['ChatMateWidget/WidgetViews.swift', 'ChatMateWidget/ChatMateWidget.swift']) {
      const code = stripComments(fs.readFileSync(path.join(IOS_APP, file), 'utf8'))
      for (const rule of DIRECT_READS) expect(code, `${file} ${rule}`).not.toMatch(rule)
    }
    const views = stripComments(fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/WidgetViews.swift'), 'utf8'))
    expect(views).toContain('.value(')
  })

  it('the direct-read rules catch each way of reading an item, and let value(_:in:) through', () => {
    const caught = ['item.title', 'item?.meaning', 'let t = item?.lockTitle ?? ""', 'case .word(let w):', 'case let .word(w):',
      'case let .pattern(p):', 'if case .pattern(let p) = item {', 'w.note', 'p.when', 'p.lockMeaning', 'item.definition', 'w.definition', 'p.definition']
    for (const code of caught) expect(DIRECT_READS.some(rule => rule.test(code)), code).toBe(true)
    for (const code of ['text.value(.title, in: .small)', 'item.isWord', 'item.id', 'case .word:', 'case .small:', 'WidgetText(item, explanation: x)', 'text.value(.definition, in: .small)']) {
      expect(DIRECT_READS.some(rule => rule.test(code)), code).toBe(false)
    }
  })

  it('the comment stripper keeps a // inside a string and drops comments', () => {
    expect(stripComments('let u = "https://x.test/a" // item.title\nlet y = 1 /* w.note */ + 2')).toBe('let u = "https://x.test/a" \nlet y = 1  + 2')
  })

  it('gives the widget extension the bundle ID com.morrie.chatmate.widget', () => {
    const widgetConfigs = pbxproj.split(/\n\t\t[0-9A-F]{24} \/\* (?:Debug|Release) \*\/ = \{/)
      .filter(block => block.includes('INFOPLIST_FILE = ChatMateWidget/Info.plist;'))
    expect(widgetConfigs).toHaveLength(2)
    for (const block of widgetConfigs) {
      expect(block).toContain('PRODUCT_BUNDLE_IDENTIFIER = com.morrie.chatmate.widget;')
    }
  })

  it('compiles SpeakIntent.swift into both the App and the widget, since an AudioPlaybackIntent runs in the app\'s process', () => {
    const sources = id => pbxproj.match(new RegExp(`${id} /\\* Sources \\*/ = \\{[\\s\\S]*?files = \\(([\\s\\S]*?)\\);`))[1]
    // the App's Sources phase and the widget's
    expect(sources('504EC3001FED79650016851F')).toContain('SpeakIntent.swift in Sources')
    expect(sources('F0C4A7E1D000000000000032')).toContain('SpeakIntent.swift in Sources')
    // one file reference, in the widget's group
    expect(pbxproj.match(/path = SpeakIntent\.swift;/g)).toHaveLength(1)
    expect(pbxproj.match(/F0C4A7E1D000000000000021 \/\* ChatMateWidget \*\/ = \{[\s\S]*?children = \(([\s\S]*?)\);/)[1]).toContain('SpeakIntent.swift')
    // two build files, one per target (a target cannot share one)
    const buildFiles = pbxproj.match(/[0-9A-F]{24} \/\* SpeakIntent\.swift in Sources \*\/ = \{isa = PBXBuildFile;/g)
    expect(buildFiles).toHaveLength(2)
  })

  it('keeps the speaker intent hidden from Shortcuts and plays audio the way the plan says (.playback, duck others, give the session back)', () => {
    const speak = stripComments(fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/SpeakIntent.swift'), 'utf8'))
    expect(speak).toMatch(/@available\(iOS 17\.0, \*\)\s*struct SpeakTextIntent: AudioPlaybackIntent/)
    expect(speak).toContain('static let isDiscoverable = false')
    expect(speak).toContain('@Parameter(title: "Text") var text: String')
    expect(speak).toContain('setCategory(.playback, options: [.duckOthers])')
    expect(speak).toContain('setActive(false, options: .notifyOthersOnDeactivation)')
    expect(speak).toContain('AVSpeechSynthesisVoice(language: "en-US")')
    // no US voice: any English one, and without one nothing is said (never the system's default voice)
    expect(speak).toContain('AVSpeechSynthesisVoice(language: "en-US") ?? AVSpeechSynthesisVoice(language: "en")')
    expect(speak).toMatch(/guard let voice = [^\n]*else \{ return \}/)
    expect(speak).not.toMatch(/utterance\.voice = AVSpeechSynthesisVoice/)
    // always .playback, and the latest speech gives the session back (the app never records in the background, so there is no recording session to share)
    expect(speak).not.toContain('playAndRecord')
    expect(speak).not.toContain('appIsRecording')
    expect(speak).toMatch(/try session\.setCategory\(\.playback, options: \[\.duckOthers\]\)\s*try session\.setActive\(true\)/)
    expect(speak).toMatch(/if generation == mine \{\s*try\? session\.setActive\(false, options: \.notifyOthersOnDeactivation\)/)
    expect(speak).toContain('"聽發音"')
    // the views build the button with the text the card says (the kind carries it, so a speaker without one cannot be built), and only where buttons work (iOS 17+)
    const views = stripComments(fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/WidgetViews.swift'), 'utf8'))
    expect(views).toContain('case speak(String)')
    // the speaker's tap area is lopsided: 2pt toward the corner, the rest of the 20pt toward the title (formula and views both read these)
    expect(views).toContain('static let innerButtonToward: CGFloat = 2')
    expect(views).toContain('static let innerButtonAway: CGFloat = buttonTapSize - buttonSize - innerButtonToward')
    expect(views).toContain('case .speak(let text): pressable(SpeakTextIntent(text: text))')
    expect(views).toContain('case .speak: return "聽發音"')
    expect(views).toContain('case .speak: return .symbol("speaker.wave.2")')
  })

  it('lets the app keep speaking after a widget tap: audio background mode in the App\'s Info.plist, not in the widget\'s', () => {
    const app = fs.readFileSync(path.join(IOS_APP, 'App/Info.plist'), 'utf8')
    expect(app).toMatch(/<key>UIBackgroundModes<\/key>\s*<array>\s*<string>audio<\/string>\s*<\/array>/)
    expect(fs.readFileSync(path.join(IOS_APP, 'ChatMateWidget/Info.plist'), 'utf8')).not.toContain('UIBackgroundModes')
  })
})
