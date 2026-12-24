import SwiftUI
import WidgetKit
import AppIntents

// Lock screen / home screen widget: one random English word or pattern (docs/plans/lockscreen-widget.md).
// Stores nothing: every getTimeline reshuffles; "換一則" (iOS 17+) only makes the system ask again.

struct ItemEntry: TimelineEntry {
    let date: Date
    let item: WidgetItem
}

struct ItemProvider: TimelineProvider {
    static let data = WidgetContent.load(from: Bundle.main.url(forResource: "widget-data", withExtension: "json"))

    func placeholder(in context: Context) -> ItemEntry {
        ItemEntry(date: Date(), item: WidgetContent.preview(in: Self.data))
    }

    func getSnapshot(in context: Context, completion: @escaping (ItemEntry) -> Void) {
        completion(placeholder(in: context))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<ItemEntry>) -> Void) {
        var rng = SystemRandomNumberGenerator()
        let start = Date()
        let entries = WidgetSchedule.timeline(for: Self.data, start: start, using: &rng)
            .map { ItemEntry(date: $0.date, item: $0.item) }
        let policy: TimelineReloadPolicy = WidgetSchedule.retryDate(for: Self.data, start: start).map { .after($0) } ?? .atEnd
        completion(Timeline(entries: entries, policy: policy))
    }
}

/// "換一則": does nothing itself; after it runs the system calls getTimeline again, which reshuffles.
@available(iOS 17.0, *)
struct NextItemIntent: AppIntent {
    static let title: LocalizedStringResource = "換一則"
    static let isDiscoverable = false

    func perform() async throws -> some IntentResult {
        .result()
    }
}

struct ChatMateWidgetEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ItemEntry

    var body: some View {
        WidgetContentView(item: entry.item, size: size)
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

@main
struct ChatMateWidget: Widget {
    let kind = "ChatMateWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ItemProvider()) { entry in
            ChatMateWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("英文單字、句型")
        .description("每次隨機一則英文單字或句型，附中文和例句。")
        .supportedFamilies([.accessoryInline, .accessoryRectangular, .systemSmall, .systemMedium])
    }
}
