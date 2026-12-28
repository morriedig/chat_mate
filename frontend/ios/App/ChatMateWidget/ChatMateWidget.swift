import SwiftUI
import WidgetKit
import AppIntents
import Intents

// Three widget kinds in one extension (docs/plans/lockscreen-widget.md):
// - "ChatMateWidget" (英文單字、句型): an English word or pattern with its Chinese; lock screen (inline,
//   rectangular) and home screen (small, medium). Its kind string must not change: a renamed kind makes the widgets
//   users have already added disappear.
// - "ChatMateExampleWidget" (英文例句): the same item's example sentence and its Chinese. Lock screen rectangular, meant to
//   sit to the right of the first one; home screen small / medium, a random batch.
// - "ChatMateQuizWidget" (英文小測驗, home screen small / medium only): the Chinese meaning, then the English on a button press.
// The lock screen sizes' item depends on the time (20-minute slots on the local clock), the offset that "換一則"
// raises and the "內容" setting (below), so both rectangular kinds show the same item and change together as long
// as they have the same "內容". The extension stores three values in its own UserDefaults.standard
// (PrivacyInfo.xcprivacy, reason CA92.1): that offset, and the quiz's `quizOffset` and `quizRevealedPosition`; no App Group,
// since only this extension reads and writes them. The home screen sizes of the first two kinds keep a fresh random batch per timeline.
// "編輯小工具": "內容" (單字和句型輪流 / 只有單字 / 只有句型, all three kinds) and, for 英文單字、句型, "解釋" (中文 / 英文 / 隱藏:
// what stands where the Chinese meaning was); 英文例句 has "顯示中文" instead; 英文小測驗 has "內容" only. It is a SiriKit
// IntentConfiguration (ChatMateWidget.intentdefinition, iOS 14+; the widget's deployment target is 16.0), so one kind
// stays one kind on every iOS version. The system keeps the values (no UserDefaults key of ours for them); a widget placed
// before the setting existed has none and reads as the defaults (WidgetOptions).

struct ItemEntry: TimelineEntry {
    let date: Date
    let item: WidgetItem
    /// The "解釋" setting of the widget this entry is for (the example widget's "顯示中文" as chinese / hidden).
    var explanation: WidgetExplanation = .chinese
    /// The quiz kind: the answer is turned over for this entry (QuizProvider; the other kinds never set it).
    var showsAnswer: Bool = false
    /// The quiz kind: this entry's position in the quiz sequence, which its "看答案" button carries (nil for the other kinds).
    var quizPosition: Int? = nil
}

/// The offset "換一則" raises (WidgetSchedule.offsetKey). A value that is missing or not a number reads as 0.
enum NextItemOffset {
    static var current: Int { UserDefaults.standard.integer(forKey: WidgetSchedule.offsetKey) }

    static func advance() {
        UserDefaults.standard.set(current &+ 1, forKey: WidgetSchedule.offsetKey)
    }
}

/// The quiz widget's state (the extension's own UserDefaults, shared by every quiz widget placed): how many times "下一題" was pressed, and the
/// question whose answer "看答案" turned over (its position and item id, QuizSlot). The answer shows only for exactly that question, so the next
/// slot, "下一題" and a changed pool go back to the question.
enum QuizState {
    static var offset: Int { UserDefaults.standard.integer(forKey: WidgetSchedule.quizOffsetKey) }

    static var revealed: QuizSlot? { QuizSlot(stored: UserDefaults.standard.object(forKey: WidgetSchedule.quizRevealedKey)) }

    /// `slot` is the question on the screen the button was pressed on (the intent carries it; nothing is worked out from the clock here).
    static func reveal(_ slot: QuizSlot) {
        UserDefaults.standard.set(slot.stored, forKey: WidgetSchedule.quizRevealedKey)
    }

    static func next() {
        UserDefaults.standard.set(offset &+ 1, forKey: WidgetSchedule.quizOffsetKey)
    }
}

/// What all three generated intents (ChatMateWidget.intentdefinition) have: the "內容" enum (its rawValue 0 is `unknown`). Each turns
/// its own other setting into the plain WidgetOptions: the word / pattern widget's "解釋" enum, the example widget's
/// "顯示中文" (nil until the user has set it); the quiz has no other setting.
protocol ContentConfigIntent: INIntent {
    var options: WidgetOptions { get }
}

extension WordWidgetConfigurationIntent: ContentConfigIntent {
    /// The generated values as plain ones; a missing value is the default (WidgetOptions).
    var options: WidgetOptions {
        WidgetOptions(contentRawValue: content.rawValue, explanationRawValue: explanation.rawValue,
                      followLock: followLock?.boolValue)
    }
}

extension ExampleWidgetConfigurationIntent: ContentConfigIntent {
    var options: WidgetOptions {
        WidgetOptions(contentRawValue: content.rawValue, showChinese: showChinese?.boolValue)
    }
}

extension QuizWidgetConfigurationIntent: ContentConfigIntent {
    var options: WidgetOptions {
        WidgetOptions(contentRawValue: content.rawValue, explanationRawValue: nil)
    }
}

/// The quiz kind: its own sequence over everything (WidgetSchedule.quizItem), the position moved by the 20-minute slot and "下一題", the
/// face by "看答案". Only this kind reloads when the buttons are pressed.
struct QuizProvider: IntentTimelineProvider {
    typealias Intent = QuizWidgetConfigurationIntent
    typealias Entry = ItemEntry

    func placeholder(in context: Context) -> ItemEntry {
        ItemEntry(date: Date(), item: WidgetContent.preview(in: WidgetShared.data))
    }

    func getSnapshot(for configuration: QuizWidgetConfigurationIntent, in context: Context, completion: @escaping (ItemEntry) -> Void) {
        completion(ItemEntry(date: Date(), item: WidgetContent.preview(in: WidgetShared.data, content: configuration.options.content)))
    }

    func getTimeline(for configuration: QuizWidgetConfigurationIntent, in context: Context, completion: @escaping (Timeline<ItemEntry>) -> Void) {
        let start = Date()
        let pool = WidgetSchedule.quizPool(data: WidgetShared.data, content: configuration.options.content)
        let entries = WidgetSchedule.quizTimeline(pool: pool, start: start, offset: QuizState.offset, revealed: QuizState.revealed, timeZone: .current)
        let policy: TimelineReloadPolicy = WidgetSchedule.retryDate(for: WidgetShared.data, start: start).map { .after($0) } ?? .atEnd
        completion(Timeline(entries: entries.map { ItemEntry(date: $0.date, item: $0.item, showsAnswer: $0.showsAnswer, quizPosition: $0.position) },
                            policy: policy))
    }
}

/// Shared by the word / pattern and example kinds (the quiz has its own, QuizProvider): the lock screen families get the time-based item, the
/// home screen ones a random batch, both from the items the widget's "內容" setting allows.
struct ConfiguredProvider<I: ContentConfigIntent>: IntentTimelineProvider {
    typealias Intent = I
    typealias Entry = ItemEntry

    static var data: WidgetData { WidgetShared.data }

    /// The defaults, so the widget gallery shows the usual look.
    func placeholder(in context: Context) -> ItemEntry {
        ItemEntry(date: Date(), item: WidgetContent.preview(in: Self.data))
    }

    /// The gallery and the "編輯小工具" preview, drawn with the settings chosen so far.
    func getSnapshot(for configuration: I, in context: Context, completion: @escaping (ItemEntry) -> Void) {
        let options = configuration.options
        completion(ItemEntry(date: Date(), item: WidgetContent.preview(in: Self.data, content: options.content),
                             explanation: options.explanation))
    }

    func getTimeline(for configuration: I, in context: Context, completion: @escaping (Timeline<ItemEntry>) -> Void) {
        let options = configuration.options
        let start = Date()
        let family = WidgetShared.family(context.family)
        let pool = WidgetSchedule.pool(family: family, data: Self.data, content: options.content, followLock: options.followLock)
        let entries: [(date: Date, item: WidgetItem)]
        if WidgetSchedule.usesLockSchedule(family: family, followLock: options.followLock) {
            entries = WidgetSchedule.lockTimeline(pool: pool, start: start, offset: NextItemOffset.current, timeZone: .current)
        } else {
            var rng = SystemRandomNumberGenerator()
            entries = WidgetSchedule.timeline(for: pool, start: start, using: &rng)
        }
        let policy: TimelineReloadPolicy = WidgetSchedule.retryDate(for: Self.data, start: start).map { .after($0) } ?? .atEnd
        completion(Timeline(entries: entries.map { ItemEntry(date: $0.date, item: $0.item, explanation: options.explanation) },
                            policy: policy))
    }
}

/// The widget data and the WidgetFamily mapping the kinds use (not a provider).
enum WidgetShared {
    static let data = WidgetContent.load(from: Bundle.main.url(forResource: "widget-data", withExtension: "json"))

    static func family(_ family: WidgetFamily) -> WidgetSchedule.Family {
        switch family {
        case .accessoryInline: return .inline
        case .accessoryRectangular: return .rectangular
        case .systemMedium: return .medium
        default: return .small
        }
    }
}

/// "換一則": raises the offset and reloads every timeline (`reloadAllTimelines`, the quiz kind included: its state is its own and does not
/// change), so the lock screen pair moves on to the same next item together. Pressed on the home screen it moves the lock screen pair on too
/// (and the home screen reshuffles).
/// Runs in the widget extension (iOS 17 interactive widgets), which owns the UserDefaults it writes.
@available(iOS 17.0, *)
struct NextItemIntent: AppIntent {
    static let title: LocalizedStringResource = "換一則"
    static let isDiscoverable = false

    func perform() async throws -> some IntentResult {
        NextItemOffset.advance()
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

/// "看答案": turns over the question the button was pressed on. The position and the item id come from the screen (the button is built with them), so a
/// press just after a slot change reveals the question that was on the screen, never the next one.
@available(iOS 17.0, *)
struct RevealQuizIntent: AppIntent {
    static let title: LocalizedStringResource = "看答案"
    static let isDiscoverable = false

    @Parameter(title: "位置") var position: Int
    @Parameter(title: "題目") var itemId: String

    init() {}

    init(slot: QuizSlot) {
        self.position = slot.position
        self.itemId = slot.itemId
    }

    func perform() async throws -> some IntentResult {
        QuizState.reveal(QuizSlot(position: position, itemId: itemId))
        WidgetCenter.shared.reloadTimelines(ofKind: ChatMateQuizWidget.kindString)
        return .result()
    }
}

@available(iOS 17.0, *)
struct NextQuizIntent: AppIntent {
    static let title: LocalizedStringResource = "下一題"
    static let isDiscoverable = false

    func perform() async throws -> some IntentResult {
        QuizState.next()
        WidgetCenter.shared.reloadTimelines(ofKind: ChatMateQuizWidget.kindString)
        return .result()
    }
}

struct ChatMateWidgetEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ItemEntry

    var body: some View {
        WidgetContentView(item: entry.item, size: size, explanation: entry.explanation)
    }

    private var size: WidgetSize {
        switch family {
        case .accessoryInline: return .inline
        case .accessoryRectangular: return .rectangular
        case .systemMedium: return .medium
        default: return .small
        }
    }
}

struct ChatMateWidget: Widget {
    let kind = "ChatMateWidget"

    var body: some WidgetConfiguration {
        IntentConfiguration(kind: kind, intent: WordWidgetConfigurationIntent.self,
                            provider: ConfiguredProvider<WordWidgetConfigurationIntent>()) { entry in
            ChatMateWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("英文單字、句型")
        .description("一則英文單字或句型，附中文意思，每 20 分鐘換一則。鎖定畫面右邊可以再放「英文例句」，看同一則的例句。編輯小工具可以設定只看單字、只看句型，或把解釋改成英文或隱藏。主畫面、今天顯示也可以設定跟鎖定畫面同一則。")
        .supportedFamilies([.accessoryInline, .accessoryRectangular, .systemSmall, .systemMedium])
    }
}

/// The example kind: the lock screen rectangle (the same item as the word card beside it), and on the home screen small / medium a random
/// batch (the practice word or pattern as a small label, the example, its Chinese).
struct ExampleEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ItemEntry

    var body: some View {
        WidgetContentView(item: entry.item, size: size, explanation: entry.explanation)
    }

    private var size: WidgetSize {
        switch family {
        case .systemSmall: return .exampleSmall
        case .systemMedium: return .exampleMedium
        case .accessoryRectangular: return .example
        // The kind lists only the three families above; a family it does not list is never asked for. `default` rather than `@unknown default`:
        // the SDK also has `.systemExtraLargePortrait` (iOS 18), which a target of iOS 16 cannot name, and `@unknown default` would warn about it.
        // A size added to the kind's `supportedFamilies` needs its own case here.
        case .systemLarge, .systemExtraLarge, .accessoryCircular, .accessoryInline: return .example
        default: return .example
        }
    }
}

struct ChatMateExampleWidget: Widget {
    let kind = "ChatMateExampleWidget"

    var body: some WidgetConfiguration {
        IntentConfiguration(kind: kind, intent: ExampleWidgetConfigurationIntent.self,
                            provider: ConfiguredProvider<ExampleWidgetConfigurationIntent>()) { entry in
            ExampleEntryView(entry: entry)
        }
        .configurationDisplayName("英文例句")
        .description("一句英文例句，上方標出練的單字或句型，附中文翻譯，可隱藏中文。主畫面每 20 分鐘換一句，按「換一則」馬上換。鎖定畫面可和「英文單字、句型」並排，「內容」選一樣就會一起換。")
        .supportedFamilies([.accessoryRectangular, .systemSmall, .systemMedium])
    }
}

/// The quiz kind (home screen small / medium): the Chinese meaning of a word or pattern (a pattern's `when` in small text under it when it
/// fits whole and has no Latin letter); "看答案" turns it over to the English.
struct QuizEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ItemEntry

    var body: some View {
        WidgetContentView(item: entry.item, size: size, quizShowsAnswer: entry.showsAnswer,
                          quizSlot: entry.quizPosition.map { QuizSlot(position: $0, itemId: entry.item.id) })
    }

    private var size: WidgetSize {
        switch family {
        case .systemSmall: return .quizSmall
        case .systemMedium: return .quizMedium
        // The kind lists only small and medium (never asked for another); `default` for the iOS 18 `.systemExtraLargePortrait` and later ones, as in
        // ExampleEntryView. A size added to `supportedFamilies` needs its own case here.
        case .systemLarge, .systemExtraLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline: return .quizSmall
        default: return .quizSmall
        }
    }
}

struct ChatMateQuizWidget: Widget {
    /// The kind string, written once: the widget's `kind` and the intents' `reloadTimelines(ofKind:)` both use it. Renaming it drops the quiz widgets
    /// people have placed.
    static let kindString = "ChatMateQuizWidget"
    let kind = ChatMateQuizWidget.kindString

    var body: some WidgetConfiguration {
        IntentConfiguration(kind: kind, intent: QuizWidgetConfigurationIntent.self, provider: QuizProvider()) { entry in
            QuizEntryView(entry: entry)
        }
        .configurationDisplayName("英文小測驗")
        .description("看中文意思，想想英文怎麼說，按「看答案」翻面，再按「下一題」。每 20 分鐘換一題。鎖定狀態下按鈕要先解鎖。iOS 16 沒有按鈕，答案直接附在題目下面。")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

@main
struct ChatMateWidgets: WidgetBundle {
    var body: some Widget {
        ChatMateWidget()
        ChatMateExampleWidget()
        ChatMateQuizWidget()
    }
}
