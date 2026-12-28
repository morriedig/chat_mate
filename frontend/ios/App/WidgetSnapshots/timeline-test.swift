// Tests for the schedule rules and JSON decoding in ChatMateWidget/WidgetItem.swift.
// Not part of any Xcode target. Run from frontend/ios/App:
//   swiftc -parse-as-library ChatMateWidget/WidgetItem.swift WidgetSnapshots/timeline-test.swift -o <dir>/timeline-test && <dir>/timeline-test
// Home screen: the random batch (24 items, no repeats, words and patterns in turns), with WidgetSeededGenerator so
// failures can be reproduced. Lock screen: the item from the time and the offset (both rectangular kinds and inline
// get the same pool and item; slots on the local clock, also at +5:45 and across daylight saving changes; "換一則"
// moves on by one; rounds without repeats, each round in a new order; small and empty pools). Inline's shorter titles. JSON decoding and the fallbacks.
// Settings ("編輯小工具", settingsTests): the intent values as plain ones (0 / unknown values / nil read as the defaults),
// the pool under each "內容" (also when the lock screen pool leaves a kind empty), the lock screen sequence of each content
// (same content: same item for both kinds, only words / only patterns), the home screen batch, the preview, and what
// "顯示中文" off leaves on screen (no CJK text). The quiz kind (quizTests): its own sequence over everything (not the word card's order), the stored
// question (QuizSlot: position and item id) and when its answer shows (the same question only; a slot change, "下一題", a changed pool and a press at a
// slot boundary go back to the question), and what each face may draw (Chinese question without a Latin letter in the `when`, English answer). Exits 1 on any failure.
import Foundation

var failures = 0
func check(_ ok: Bool, _ message: String, line: Int = #line) {
    if !ok { failures += 1; print("FAIL (line \(line)): \(message)") }
}

/// What a quiz question draws apart from its prompt (the meaning may quote English; a pattern's `when` may not): the strings of the face with the prompt taken out once.
func questionStringsWithoutPrompt(_ strings: [String], prompt: String?) -> [String] {
    var out = strings
    if let prompt, let at = out.firstIndex(of: prompt) { out.remove(at: at) }
    return out
}

func word(_ i: Int) -> WordEntry {
    WordEntry(id: "word:beginner:w\(i)", word: "w\(i)", phonetic: "/w/", meaning: "字\(i)",
              example: WidgetExample(en: "e\(i)", zh: "例\(i)"), note: nil, collocations: nil)
}
func pattern(_ i: Int) -> PatternEntry {
    PatternEntry(id: "pattern:beginner:p\(i)", pattern: "p\(i)", meaning: "句\(i)", when: "when",
                 example: WidgetExample(en: "e\(i)", zh: "例\(i)"), mistake: nil)
}

@main
struct TimelineTest {
    static func main() {
        let words = (0..<120).map(word)
        let patterns = (0..<50).map(pattern)
        let data = WidgetData(words: words, patterns: patterns)
        let start = Date(timeIntervalSince1970: 1_800_000_000)

        // A batch: 24 entries, no repeats, kinds alternate, 20 minutes apart, both kinds can go first
        var firstKinds = Set<Bool>()
        var firstIds = Set<String>()
        for seed in UInt64(0)..<200 {
            var rng = WidgetSeededGenerator(state: seed)
            let entries = WidgetSchedule.timeline(for: data, start: start, using: &rng)
            check(entries.count == 24, "seed \(seed): \(entries.count) entries, expected 24")
            check(Set(entries.map { $0.item.id }).count == entries.count, "seed \(seed): repeated item in one batch")
            for i in 1..<entries.count {
                check(entries[i].item.isWord != entries[i - 1].item.isWord, "seed \(seed): entries \(i - 1) and \(i) are the same kind")
                check(entries[i].date.timeIntervalSince(entries[i - 1].date) == 20 * 60, "seed \(seed): entry \(i) is not 20 minutes after the previous one")
            }
            check(entries[0].date == start, "seed \(seed): first entry does not start now")
            check(entries.filter { $0.item.isWord }.count == 12, "seed \(seed): words do not take half the slots")
            firstKinds.insert(entries[0].item.isWord)
            firstIds.insert(entries[0].item.id)
        }
        check(firstKinds == [true, false], "the first entry is always the same kind")
        check(firstIds.count > 50, "the first entry is not random enough (\(firstIds.count) distinct in 200 batches)")

        // One kind runs out: the other fills the rest, still without repeats
        var rng = WidgetSeededGenerator(state: 1)
        let short = WidgetSchedule.batch(words: Array(words.prefix(20)), patterns: Array(patterns.prefix(3)), using: &rng)
        check(short.count == 23, "short batch has \(short.count) items, expected all 23")
        check(Set(short.map { $0.id }).count == short.count, "short batch repeats an item")
        check(short.filter { !$0.isWord }.count == 3, "short batch lost a pattern")

        // No data at all still gives one entry (the built-in item)
        let empty = WidgetSchedule.timeline(for: WidgetData(words: [], patterns: []), start: start, using: &rng)
        check(empty.map { $0.item.id } == [WidgetContent.builtIn.id], "empty data does not fall back to the built-in item")

        // JSON: optional note / collocations / mistake may be missing
        // MARK: Lock screen schedule
        let utc = TimeZone(identifier: "UTC")!, kathmandu = TimeZone(identifier: "Asia/Kathmandu")!
        let lockPool = WidgetSchedule.pool(isLockScreen: true, data: data)
        check(lockPool == WidgetSchedule.pool(isLockScreen: true, data: data) && lockPool == data.forLockScreen,
              "the lock screen pool is not forLockScreen")
        check(WidgetSchedule.pool(isLockScreen: false, data: data) == data, "the home screen does not use all items")

        // Both rectangular kinds (and inline) compute the item on their own: same time + offset → same item.
        // The guarantee: both kinds use the same ConfiguredProvider (ChatMateWidget.swift), which takes the pool from
        // WidgetSchedule.pool(family:data:content:) — the lock screen pool for rectangular and inline alike — and the
        // item from the pure WidgetSchedule.lockItem; they only differ in the "內容" setting each one is given, so
        // they only move together with the same content. So the pool per family is checked here, then the item per time.
        var excludedWord = words[1]
        excludedWord.lockScreen = false
        let withExcluded = WidgetData(words: [words[0], excludedWord], patterns: [patterns[0]])
        let rectPool = WidgetSchedule.pool(family: .rectangular, data: withExcluded)
        check(rectPool == WidgetSchedule.pool(family: .inline, data: withExcluded) && rectPool == withExcluded.forLockScreen
              && rectPool.words.map(\.id) == [words[0].id], "rectangular and inline do not share the lock screen pool")
        check(WidgetSchedule.pool(family: .small, data: withExcluded) == withExcluded
              && WidgetSchedule.pool(family: .medium, data: withExcluded) == withExcluded, "small / medium do not use all items")
        check(WidgetSchedule.Family.rectangular.isLockScreen && WidgetSchedule.Family.inline.isLockScreen
              && !WidgetSchedule.Family.small.isLockScreen && !WidgetSchedule.Family.medium.isLockScreen, "lock screen families are wrong")
        for minutes in stride(from: 0, to: 3 * 24 * 60, by: 7) {
            let t = start.addingTimeInterval(Double(minutes) * 60)
            for offset in [0, 1, 5] {
                // What the two kinds (rectangular) and inline each get from the shared pool function, per family
                let rectangular = WidgetSchedule.lockItem(at: t, offset: offset, pool: WidgetSchedule.pool(family: .rectangular, data: data), timeZone: kathmandu)
                let inline = WidgetSchedule.lockItem(at: t, offset: offset, pool: WidgetSchedule.pool(family: .inline, data: data), timeZone: kathmandu)
                check(rectangular == inline, "rectangular and inline differ at +\(minutes) min, offset \(offset)")
            }
        }

        // Slots start at :00 / :20 / :40 on the local clock, also at +5:45
        for zone in [utc, kathmandu] {
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = zone
            let entries = WidgetSchedule.lockTimeline(pool: lockPool, start: start, offset: 0, timeZone: zone)
            check(entries.count == 24, "\(zone.identifier): \(entries.count) lock screen entries, expected 24")
            check(entries[0].date == start, "\(zone.identifier): the first lock screen entry does not start now")
            for e in entries.dropFirst() {
                let c = calendar.dateComponents([.minute, .second], from: e.date)
                check(c.minute! % 20 == 0 && c.second == 0, "\(zone.identifier): entry at \(c.minute!):\(c.second!) is not on a 20-minute mark")
            }
            check(entries[1].date > start && entries[1].date.timeIntervalSince(start) <= 20 * 60,
                  "\(zone.identifier): the second entry is not the next slot start")
            for (i, e) in entries.enumerated() {
                check(e.item == WidgetSchedule.lockItem(at: e.date, offset: 0, pool: lockPool, timeZone: zone),
                      "\(zone.identifier): entry \(i) is not the item of its own time")
            }
            for i in 1..<entries.count {
                check(entries[i].item.isWord != entries[i - 1].item.isWord, "\(zone.identifier): lock entries \(i - 1) and \(i) are the same kind")
            }
        }
        let slotNow = WidgetSchedule.slot(at: start, timeZone: kathmandu)
        check(WidgetSchedule.slot(at: WidgetSchedule.slotStart(slotNow + 1, timeZone: kathmandu), timeZone: kathmandu) == slotNow + 1,
              "slotStart is not the start of its slot")
        check(WidgetSchedule.slot(at: WidgetSchedule.slotStart(slotNow + 1, timeZone: kathmandu).addingTimeInterval(-1), timeZone: kathmandu) == slotNow,
              "the second before a slot start is in the next slot")

        // Daylight saving changes (New York spring and autumn, London, Sydney): every entry is the item of its own
        // time; timelines made before and after the change show the same item wherever they overlap; entries after
        // the first start at :00 / :20 / :40 local; slotStart finds every slot that exists around the change.
        let dstCases: [(String, Date)] = [
            ("America/New_York", Date(timeIntervalSince1970: 1_804_000_000)),   // 2027-03 (spring forward)
            ("America/New_York", Date(timeIntervalSince1970: 1_824_000_000)),   // 2027-11 (fall back)
            ("Europe/London", Date(timeIntervalSince1970: 1_804_000_000)),      // 2027-03
            ("Europe/London", Date(timeIntervalSince1970: 1_820_000_000)),      // 2027-10
            ("Australia/Sydney", Date(timeIntervalSince1970: 1_806_000_000)),   // 2027-04 (fall back)
            ("Australia/Sydney", Date(timeIntervalSince1970: 1_820_000_000)),   // 2027-10 (spring forward)
        ]
        for (zoneId, searchFrom) in dstCases {
            let zone = TimeZone(identifier: zoneId)!
            guard let change = zone.nextDaylightSavingTimeTransition(after: searchFrom) else {
                check(false, "\(zoneId): no daylight saving change after \(searchFrom)"); continue
            }
            let name = "\(zoneId) \(change)"
            check(zone.secondsFromGMT(for: change.addingTimeInterval(-1)) != zone.secondsFromGMT(for: change), "\(name): the offset does not change")
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = zone
            func shown(_ entries: [(date: Date, item: WidgetItem)], at t: Date) -> WidgetItem? {
                entries.last { $0.date <= t }?.item
            }
            for offset in [0, 3] {
                let beforeSeconds: [TimeInterval] = [-25_200, -10_800, -3_660, -1_500, -60]   // 7 h, 3 h, 61 min, 25 min, 1 min
                let befores = beforeSeconds.map { change.addingTimeInterval($0) }
                let afterSeconds: [TimeInterval] = [0, 60, 1_800, 7_200]                       // 0, 1 min, 30 min, 2 h
                let afters = afterSeconds.map { change.addingTimeInterval($0) }
                let timelines = (befores + afters).map { WidgetSchedule.lockTimeline(pool: lockPool, start: $0, offset: offset, timeZone: zone) }
                for entries in timelines {
                    // (a) each entry is the item of its own time
                    for (i, e) in entries.enumerated() {
                        check(e.item == WidgetSchedule.lockItem(at: e.date, offset: offset, pool: lockPool, timeZone: zone),
                              "\(name) offset \(offset): entry \(i) at \(e.date) is not the item of its own time")
                    }
                    // (c) slot starts on the local wall clock
                    for e in entries.dropFirst() {
                        let c = calendar.dateComponents([.minute, .second], from: e.date)
                        check(c.minute! % 20 == 0 && c.second == 0, "\(name): entry at \(e.date) is at local :\(c.minute!):\(c.second!)")
                    }
                    check(zip(entries, entries.dropFirst()).allSatisfy { $0.date < $1.date }, "\(name): entries are not in time order")
                }
                // (b) a timeline from before the change and one from after it agree every 5 minutes where they overlap
                // (and match the item of that moment)
                for early in timelines.prefix(befores.count) {
                    for late in timelines.suffix(afters.count) {
                        let from = late[0].date, to = min(early.last!.date, late.last!.date)
                        guard from <= to else { continue }
                        for t in stride(from: from.timeIntervalSince1970, through: to.timeIntervalSince1970, by: 5 * 60).map(Date.init(timeIntervalSince1970:)) {
                            let a = shown(early, at: t), b = shown(late, at: t)
                            check(a == b && a == WidgetSchedule.lockItem(at: t, offset: offset, pool: lockPool, timeZone: zone),
                                  "\(name) offset \(offset): timelines from \(early[0].date) and \(late[0].date) differ at \(t)")
                        }
                    }
                }
            }
            // slotStart: every slot that occurs within 6 hours of the change starts at its first instant
            var seen = Set<Int>()
            for minute in stride(from: -6 * 60, through: 6 * 60, by: 1) {
                let t = change.addingTimeInterval(Double(minute) * 60)
                let s = WidgetSchedule.slot(at: t, timeZone: zone)
                guard seen.insert(s).inserted, minute > -6 * 60 else { continue }
                let startOfS = WidgetSchedule.slotStart(s, timeZone: zone)
                check(WidgetSchedule.slot(at: startOfS, timeZone: zone) == s, "\(name): slotStart(\(s)) is not in slot \(s)")
            }
        }

        // "換一則": offset + 1 shows the next position, and the timeline after it starts there
        for minutes in [0, 13, 59, 600] {
            let t = start.addingTimeInterval(Double(minutes) * 60)
            let next = WidgetSchedule.lockItem(at: t, offset: 1, pool: lockPool, timeZone: utc)
            check(next == WidgetSchedule.lockItem(position: WidgetSchedule.slot(at: t, timeZone: utc) + 1, pool: lockPool),
                  "offset + 1 is not the next position at +\(minutes) min")
            check(next != WidgetSchedule.lockItem(at: t, offset: 0, pool: lockPool, timeZone: utc), "offset + 1 shows the same item")
        }
        let afterPress = WidgetSchedule.lockTimeline(pool: lockPool, start: start, offset: 1, timeZone: utc)
        check(afterPress[0].item == WidgetSchedule.lockItem(at: start, offset: 1, pool: lockPool, timeZone: utc),
              "the timeline after a press does not start with the next item")

        // Each kind: every item once per round; no item twice in a row across rounds (kinds with 3+ items)
        let base = 600_000   // a round start for both 120 words and 50 patterns
        for (kindCount, positions) in [(words.count, stride(from: 0, to: 2 * words.count * 6, by: 2)),
                                        (patterns.count, stride(from: 1, to: 2 * patterns.count * 6, by: 2))] {
            let sequence = positions.map { WidgetSchedule.lockItem(position: base * 2 + $0, pool: lockPool).id }
            for round in 0..<5 {
                let chunk = sequence[(round * kindCount)..<((round + 1) * kindCount)]
                check(Set(chunk).count == kindCount, "a round of \(kindCount) repeats an item")
            }
            for i in 1..<sequence.count {
                check(sequence[i] != sequence[i - 1], "the same item twice in a row at \(i) (\(kindCount) items)")
            }
        }
        // Round changes with 3 items per kind: a 1-in-3 chance per change that a round starts with the item the last
        // one ended on, so 600 changes per kind would show a repeat if the swap in `pick` were missing
        let tiny = WidgetData(words: Array(words.prefix(3)), patterns: Array(patterns.prefix(3)))
        for (kindName, first) in [("word", 0), ("pattern", 1)] {
            let tinySequence = stride(from: first, to: 2 * 3 * 600, by: 2).map { WidgetSchedule.lockItem(position: $0, pool: tiny).id }
            var tinyRepeats = 0
            for i in 1..<tinySequence.count where tinySequence[i] == tinySequence[i - 1] { tinyRepeats += 1 }
            check(tinyRepeats == 0, "3 \(kindName)s: the same item twice in a row \(tinyRepeats) times over 600 round changes")
            for round in 0..<600 {
                check(Set(tinySequence[(round * 3)..<((round + 1) * 3)]).count == 3, "3 \(kindName)s: round \(round) repeats an item")
            }
        }
        check((0..<60).map { WidgetSchedule.lockItem(position: $0, pool: lockPool).id }
              != (0..<60).map { $0 % 2 == 0 ? data.words[$0 / 2].id : data.patterns[$0 / 2].id }, "rounds are not shuffled")

        // Small pools: one kind empty takes every slot; 1 or 2 items; nothing at all → the built-in item
        let onlyWords = WidgetData(words: Array(words.prefix(3)), patterns: [])
        check((0..<12).allSatisfy { WidgetSchedule.lockItem(position: $0, pool: onlyWords).isWord }, "an empty pattern pool does not leave every slot to words")
        let onlyPatterns = WidgetData(words: [], patterns: Array(patterns.prefix(3)))
        check((0..<12).allSatisfy { !WidgetSchedule.lockItem(position: $0, pool: onlyPatterns).isWord }, "an empty word pool does not leave every slot to patterns")
        let one = WidgetData(words: [words[0]], patterns: [patterns[0]])
        check((0..<20).map { WidgetSchedule.lockItem(position: $0, pool: one).id } == (0..<20).map { $0 % 2 == 0 ? words[0].id : patterns[0].id },
              "a pool of one word and one pattern does not alternate them")
        let two = WidgetData(words: Array(words.prefix(2)), patterns: Array(patterns.prefix(2)))
        let twoIds = (0..<40).map { WidgetSchedule.lockItem(position: $0, pool: two).id }
        check(Set(twoIds) == Set(two.words.map(\.id) + two.patterns.map(\.id)), "a pool of 2 + 2 does not show all four")
        check(WidgetSchedule.lockItem(position: 7, pool: WidgetData(words: [], patterns: [])) == .word(WidgetContent.builtIn),
              "an empty pool does not fall back to the built-in item")
        let fallbackEntries = WidgetSchedule.lockTimeline(pool: WidgetSchedule.pool(isLockScreen: true, data: WidgetContent.fallbackData),
                                                          start: start, offset: 3, timeZone: utc)
        check(fallbackEntries.allSatisfy { $0.item == .word(WidgetContent.builtIn) }, "fallbackData (no patterns) does not show the built-in item")
        check(WidgetSchedule.retryDate(for: WidgetContent.fallbackData, start: start) == start.addingTimeInterval(20 * 60),
              "fallbackData does not retry after 20 minutes")
        check(WidgetSchedule.roundOrder(count: 10, kind: 0, round: 3) == WidgetSchedule.roundOrder(count: 10, kind: 0, round: 3)
              && WidgetSchedule.roundOrder(count: 10, kind: 0, round: 3) != WidgetSchedule.roundOrder(count: 10, kind: 1, round: 3),
              "round orders are not fixed by kind and round")
        // Each round gets a new order (the seed includes the round)
        for round in [0, 1, 3, 10, 999] {
            for kind in UInt64(0)...1 {
                check(WidgetSchedule.roundOrder(count: 10, kind: kind, round: round) != WidgetSchedule.roundOrder(count: 10, kind: kind, round: round + 1),
                      "kind \(kind): rounds \(round) and \(round + 1) have the same order")
            }
        }
        check(Set((0..<20).map { WidgetSchedule.roundOrder(count: 10, kind: 0, round: $0) }).count == 20, "20 rounds do not have 20 different orders")

        // Inline: the lock title when it fits, else the lead and " ...", else fewer words
        let fitsIn = { (limit: Int) in { (text: String) in text.count <= limit } }
        var longPattern = PatternEntry(id: "pattern:x:long", pattern: "I'm not saying ...; what I'm saying is ...", meaning: "m", when: "w",
                                   example: WidgetExample(en: "e", zh: "z"), mistake: nil)
        longPattern.inlineTitle = "I'm not saying ..."
        let long = WidgetItem.pattern(longPattern)
        check(WidgetInline.title(for: long, fits: fitsIn(60)) == long.lockTitle, "inline does not keep a title that fits")
        check(WidgetInline.title(for: long, fits: fitsIn(20)) == "I'm not saying ...", "inline does not use the lead")
        check(WidgetInline.title(for: long, fits: fitsIn(14)) == "I'm not ...", "inline does not cut the lead to fewer words")
        let noLead = PatternEntry(id: "pattern:x:whole", pattern: "I'm not sure that's the best option.", meaning: "m", when: "w",
                              example: WidgetExample(en: "e", zh: "z"), mistake: nil)
        check(WidgetInline.title(for: .pattern(noLead), fits: fitsIn(32)) == "I'm not sure that's the best ...",
              "inline does not cut a pattern without a lead")
        check(WidgetInline.title(for: .word(words[0]), fits: fitsIn(1)) == words[0].word, "inline changes a one-word title")

        let json = """
        {"words":[
          {"id":"word:beginner:a","word":"a","phonetic":"/a/","meaning":"甲","example":{"en":"A.","zh":"甲。"},"note":"注意"},
          {"id":"word:beginner:b","word":"b","phonetic":"/b/","meaning":"乙","example":{"en":"B.","zh":"乙。"},"collocations":["b one","b two"]},
          {"id":"word:beginner:c","word":"c","phonetic":"/c/","meaning":"丙","example":{"en":"C.","zh":"丙。"},"lockExample":{"en":"Cc.","zh":"丙丙。"}}
        ],"patterns":[
          {"id":"pattern:beginner:x","pattern":"X ...","meaning":"叉","when":"用法","example":{"en":"X.","zh":"叉。"},"mistake":{"wrong":"W","right":"R"}},
          {"id":"pattern:beginner:y","pattern":"Y ...","meaning":"歪","when":"用法","example":{"en":"Y.","zh":"歪。"}},
          {"id":"pattern:beginner:z","pattern":"Z. / Zed.","meaning":"仄（說明）","when":"用法","example":{"en":"Z.","zh":"仄。"},"lockTitle":"Z.","lockMeaning":"仄","lockScreen":false,"inlineTitle":"Z ...","lockExample":{"en":"Zz.","zh":"仄仄。"}}
        ]}
        """
        if let decoded = WidgetContent.decode(Data(json.utf8)) {
            check(WidgetItem.word(decoded.words[0]).teaching == "注意", "note is not the teaching line")
            check(WidgetItem.word(decoded.words[1]).teaching == "常用：b one · b two", "collocations are not the teaching line without a note")
            check(WidgetItem.word(decoded.words[2]).teaching == nil, "a word with neither note nor collocations has a teaching line")
            check(WidgetItem.pattern(decoded.patterns[0]).mistake == WidgetMistake(wrong: "W", right: "R"), "mistake not decoded")
            check(WidgetItem.pattern(decoded.patterns[1]).mistake == nil, "missing mistake is not nil")
            check(WidgetItem.pattern(decoded.patterns[1]).teaching == "用法", "a pattern's teaching line is not `when`")
            // Lock screen: short texts and exclusions
            let z = WidgetItem.pattern(decoded.patterns[2])
            check(z.lockTitle == "Z." && z.lockMeaning == "仄" && z.hasLockShort, "lockTitle / lockMeaning not decoded")
            check(!z.onLockScreen, "lockScreen: false not decoded")
            let y = WidgetItem.pattern(decoded.patterns[1])
            check(y.lockTitle == "Y ..." && y.lockMeaning == "歪" && !y.hasLockShort && y.onLockScreen,
                  "without lock screen fields the full texts are not used")
            check(decoded.forLockScreen.patterns.map(\.id) == ["pattern:beginner:x", "pattern:beginner:y"]
                  && decoded.forLockScreen.words.count == 3, "forLockScreen does not leave out only the excluded item")
            check(WidgetItem.word(decoded.words[2]).lockExample == WidgetExample(en: "Cc.", zh: "丙丙。")
                  && z.lockExample == WidgetExample(en: "Zz.", zh: "仄仄。"), "lockExample not decoded")
            check(WidgetItem.word(decoded.words[0]).lockExample == decoded.words[0].example && y.lockExample == decoded.patterns[1].example,
                  "without lockExample the example widget does not use the example")
            check(z.inlineTitle == "Z ..." && y.inlineTitle == nil && WidgetItem.word(decoded.words[0]).inlineTitle == nil, "inlineTitle not decoded")
            let allOut = WidgetData(words: [], patterns: [decoded.patterns[2]])
            check(allOut.forLockScreen == allOut, "forLockScreen leaves nothing instead of falling back to everything")
        } else {
            check(false, "valid JSON with missing optional fields did not decode")
        }

        // Broken or missing JSON falls back to the built-in item instead of crashing
        check(WidgetContent.decode(Data("{\"words\":[{\"id\":1}]}".utf8)) == nil, "broken JSON decoded")
        check(WidgetContent.load(from: URL(fileURLWithPath: "/nonexistent/widget-data.json")) == WidgetContent.fallbackData, "missing file does not fall back")
        check(WidgetContent.load(from: nil) == WidgetContent.fallbackData, "nil URL does not fall back")

        // Reload policy: normal data waits for the end of the batch; missing / broken / empty data retries in 20 minutes
        check(WidgetSchedule.retryDate(for: data, start: start) == nil, "usable data does not use .atEnd")
        check(WidgetSchedule.retryDate(for: WidgetContent.load(from: nil), start: start) == start.addingTimeInterval(20 * 60),
              "missing data does not retry after 20 minutes")
        let broken = WidgetContent.decode(Data("{\"words\":[{\"id\":1}]}".utf8)) ?? WidgetContent.fallbackData
        check(WidgetSchedule.retryDate(for: broken, start: start) == start.addingTimeInterval(20 * 60),
              "broken data does not retry after 20 minutes")
        check(WidgetSchedule.retryDate(for: WidgetData(words: [], patterns: []), start: start) == start.addingTimeInterval(20 * 60),
              "empty data does not retry after 20 minutes")

        // Placeholder / snapshot: always `borrow`
        check(WidgetContent.preview(in: data) == .word(WidgetContent.builtIn), "preview without borrow in the data is not the built-in borrow")
        let real = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("../ChatMateWidget/widget-data.json").standardizedFileURL
        let realData = WidgetContent.load(from: real)
        // Counts straight from the JSON, so the check does not need updating when the yml grows
        let rawCounts = (try? Data(contentsOf: real))
            .flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: [Any]] }
            .map { ($0["words"]?.count ?? 0, $0["patterns"]?.count ?? 0) } ?? (0, 0)
        check(rawCounts.0 > 0 && rawCounts.1 > 0, "real widget-data.json has no words or no patterns")
        let decodedAll = realData.words.count == rawCounts.0 && realData.patterns.count == rawCounts.1
        check(decodedAll, "real widget-data.json did not decode (\(realData.words.count)/\(rawCounts.0) words, \(realData.patterns.count)/\(rawCounts.1) patterns)")
        check(WidgetContent.preview(in: realData).id == "word:beginner:borrow", "preview is not borrow")
        let rawExcluded = (try? Data(contentsOf: real))
            .flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: [[String: Any]]] }
            .map { ($0["words"] ?? []) + ($0["patterns"] ?? []) }
            .map { $0.filter { $0["lockScreen"] as? Bool == false }.count } ?? -1
        let rawLockExamples = (try? Data(contentsOf: real))
            .flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: [[String: Any]]] }
            .map { ($0["words"] ?? []) + ($0["patterns"] ?? []) }
            .map { $0.filter { $0["lockExample"] != nil }.count } ?? -1
        let decodedLockExamples = realData.words.filter { $0.lockExample != nil }.count + realData.patterns.filter { $0.lockExample != nil }.count
        check(decodedLockExamples == rawLockExamples, "real widget-data.json lockExample not decoded (\(decodedLockExamples)/\(rawLockExamples))")
        let lockCount = realData.forLockScreen.words.count + realData.forLockScreen.patterns.count
        check(lockCount == realData.words.count + realData.patterns.count - rawExcluded,
              "real widget-data.json lock screen exclusions not applied (\(lockCount) items, \(rawExcluded) excluded)")

        settingsTests(words: words, patterns: patterns, data: data, start: start, utc: utc, realData: realData)
        quizTests(words: words, patterns: patterns, data: data, start: start, utc: utc, realData: realData)
        speakTests(realData: realData)

        if failures == 0 {
            print("timeline-test: all checks passed")
        } else {
            print("timeline-test: \(failures) failure(s)")
            exit(1)
        }
    }
}

/// Tests of the "編輯小工具" settings (ChatMateWidget.intentdefinition → WidgetOptions → pools and texts).
func settingsTests(words: [WordEntry], patterns: [PatternEntry], data: WidgetData, start: Date, utc: TimeZone, realData: WidgetData) {
    // The generated intent's values as plain ones: rawValue 0 (unknown), values this version does not know and a missing
    // Boolean are the defaults; the numbers in the intent definition are fixed (mixed 1, wordsOnly 2, patternsOnly 3)
    check(WidgetOptions() == WidgetOptions(content: .mixed, explanation: .chinese), "the default options are not mixed with Chinese")
    for raw in [0, 99, -1, 4] {
        check(WidgetOptions(contentRawValue: raw, showChinese: nil) == WidgetOptions(), "content \(raw) / no Boolean do not read as the defaults")
        check(WidgetContentFilter(configurationRawValue: raw) == .mixed, "content \(raw) does not read as mixed")
    }
    check(WidgetContentFilter(configurationRawValue: 1) == .mixed && WidgetContentFilter(configurationRawValue: 2) == .wordsOnly
          && WidgetContentFilter(configurationRawValue: 3) == .patternsOnly, "the intent's content numbers are not 1 / 2 / 3")
    // The example widget: its "顯示中文" Boolean (true / false / nil) reads as chinese / hidden / chinese
    check(WidgetOptions(contentRawValue: 2, showChinese: false) == WidgetOptions(content: .wordsOnly, explanation: .hidden)
          && WidgetOptions(contentRawValue: 3, showChinese: true) == WidgetOptions(content: .patternsOnly, explanation: .chinese)
          && WidgetOptions(contentRawValue: 1, showChinese: false).explanation == .hidden
          && WidgetOptions(contentRawValue: 1, showChinese: nil).explanation == .chinese, "set values are not kept")
    // The word / pattern widget: the "解釋" enum's rawValue (chinese 1, english 2, hidden 3; 0 = unknown, anything else, nil = chinese)
    check(WidgetExplanation.chinese.rawValue == 1 && WidgetExplanation.english.rawValue == 2 && WidgetExplanation.hidden.rawValue == 3
          && WidgetExplanation.allCases == [.chinese, .english, .hidden], "the intent's explanation numbers are not 1 / 2 / 3")
    for (raw, expected) in [(0, WidgetExplanation.chinese), (1, .chinese), (2, .english), (3, .hidden), (99, .chinese), (-1, .chinese), (4, .chinese)] {
        check(WidgetExplanation(configurationRawValue: raw) == expected && WidgetOptions(contentRawValue: 1, explanationRawValue: raw).explanation == expected,
              "explanation \(raw) does not read as \(expected)")
    }
    // The example widget has no English setting: .english (never given to it) reads as its default, chinese
    check(WidgetExplanation.english.forExampleWidget == .chinese && WidgetExplanation.chinese.forExampleWidget == .chinese
          && WidgetExplanation.hidden.forExampleWidget == .hidden, "the example widget's reading of the explanation is wrong")
    check(WidgetOptions(contentRawValue: 1, explanationRawValue: nil) == WidgetOptions() && WidgetOptions(contentRawValue: 0, explanationRawValue: 0) == WidgetOptions()
          && WidgetOptions(contentRawValue: 2, explanationRawValue: 2) == WidgetOptions(content: .wordsOnly, explanation: .english)
          && WidgetOptions(contentRawValue: 3, explanationRawValue: 3) == WidgetOptions(content: .patternsOnly, explanation: .hidden),
          "the word widget's options are not read right")

    // "跟鎖定畫面同一則" (the word widget's Boolean followLock): nil / false are off, true is on; the example widget never has it
    check(!WidgetOptions().followLock && !WidgetOptions(contentRawValue: 1, explanationRawValue: 1).followLock
          && !WidgetOptions(contentRawValue: 1, showChinese: true).followLock, "followLock is not off by default")
    check(!WidgetOptions(contentRawValue: 1, explanationRawValue: 1, followLock: nil).followLock
          && WidgetOptions(contentRawValue: 1, explanationRawValue: 1, followLock: true).followLock
          && !WidgetOptions(contentRawValue: 1, explanationRawValue: 1, followLock: false).followLock
          && WidgetOptions(contentRawValue: 2, explanationRawValue: 2, followLock: true)
              == WidgetOptions(content: .wordsOnly, explanation: .english, followLock: true), "followLock is not read right")
    for family in [WidgetSchedule.Family.inline, .rectangular, .small, .medium] {
        check(WidgetSchedule.usesLockSchedule(family: family, followLock: true), "\(family) with followLock does not use the lock schedule")
        check(WidgetSchedule.usesLockSchedule(family: family, followLock: false) == family.isLockScreen,
              "\(family) without followLock does not keep its schedule")
    }
    var followOut = words[1], followPatternOut = patterns[1]
    followOut.lockScreen = false
    followPatternOut.lockScreen = false
    let followExcluded = WidgetData(words: [words[0], followOut], patterns: [patterns[0], followPatternOut])
    let followNoPatterns = WidgetData(words: [words[0]], patterns: [])
    let followAllPatternsOut = WidgetData(words: [words[0]], patterns: [followPatternOut])
    for source in [data, followExcluded, followNoPatterns, followAllPatternsOut] {
        for content in WidgetContentFilter.allCases {
            let rectangular = WidgetSchedule.pool(family: .rectangular, data: source, content: content)
            for family in [WidgetSchedule.Family.small, .medium] {
                check(WidgetSchedule.pool(family: family, data: source, content: content, followLock: true) == rectangular,
                      "\(family) with followLock has another pool than rectangular (\(content))")
                check(WidgetSchedule.pool(family: family, data: source, content: content, followLock: false)
                        == WidgetSchedule.pool(family: family, data: source, content: content)
                        && WidgetSchedule.pool(family: family, data: source, content: content, followLock: false) == source.filtered(content),
                      "\(family) without followLock does not take all the data (\(content))")
            }
            for family in [WidgetSchedule.Family.inline, .rectangular] {
                check(WidgetSchedule.pool(family: family, data: source, content: content, followLock: true)
                        == WidgetSchedule.pool(family: family, data: source, content: content, followLock: false)
                        && WidgetSchedule.pool(family: family, data: source, content: content, followLock: false)
                        == WidgetSchedule.pool(family: family, data: source, content: content),
                      "followLock changes the \(family) pool (\(content))")
            }
        }
    }
    check(WidgetSchedule.pool(family: .small, data: followNoPatterns, content: .patternsOnly, followLock: true).isEmpty, "an empty pool is not kept with followLock")
    check(WidgetSchedule.pool(family: .medium, data: followAllPatternsOut, content: .patternsOnly, followLock: true).patterns.map(\.id) == [followPatternOut.id],
          "followLock does not fall back to the patterns when every one is left out of the lock screen")
    for content in WidgetContentFilter.allCases {
        for offset in [0, 3] {
            let lockPool = WidgetSchedule.pool(family: .rectangular, data: data, content: content)
            let rectangular = WidgetSchedule.lockTimeline(pool: lockPool, start: start, offset: offset, timeZone: utc)
            for family in [WidgetSchedule.Family.small, .medium] {
                let followed = WidgetSchedule.lockTimeline(pool: WidgetSchedule.pool(family: family, data: data, content: content, followLock: true),
                                                           start: start, offset: offset, timeZone: utc)
                check(followed.count == rectangular.count && zip(followed, rectangular).allSatisfy { $0.date == $1.date && $0.item == $1.item },
                      "\(family) with followLock shows other items than rectangular (\(content), offset \(offset))")
            }
        }
    }

    // Pools: mixed is the family's pool as it was; only words / only patterns filter it (after the lock screen pool)
    for family in [WidgetSchedule.Family.inline, .rectangular, .small, .medium] {
        check(WidgetSchedule.pool(family: family, data: data, content: .mixed) == WidgetSchedule.pool(family: family, data: data),
              "mixed changes the \(family) pool")
        let w = WidgetSchedule.pool(family: family, data: data, content: .wordsOnly)
        let p = WidgetSchedule.pool(family: family, data: data, content: .patternsOnly)
        check(w.patterns.isEmpty && w.words == WidgetSchedule.pool(family: family, data: data).words, "wordsOnly \(family) pool is wrong")
        check(p.words.isEmpty && p.patterns == WidgetSchedule.pool(family: family, data: data).patterns, "patternsOnly \(family) pool is wrong")
    }
    // The lock screen pool is applied first: an excluded item stays out of the lock screen, in any content
    var excludedWord = words[1], excludedPattern = patterns[1]
    excludedWord.lockScreen = false
    excludedPattern.lockScreen = false
    let withExcluded = WidgetData(words: [words[0], excludedWord], patterns: [patterns[0], excludedPattern])
    check(WidgetSchedule.pool(family: .rectangular, data: withExcluded, content: .wordsOnly).words.map(\.id) == [words[0].id]
          && WidgetSchedule.pool(family: .inline, data: withExcluded, content: .patternsOnly).patterns.map(\.id) == [patterns[0].id],
          "an item left out of the lock screen is in a filtered lock screen pool")
    check(WidgetSchedule.pool(family: .small, data: withExcluded, content: .wordsOnly).words.count == 2, "the home screen leaves out an item")
    // Every item of the chosen kind is left out of the lock screen: that kind from all the data, not the other kind
    let allPatternsOut = WidgetData(words: [words[0]], patterns: [excludedPattern])
    let fallbackPool = WidgetSchedule.pool(family: .rectangular, data: allPatternsOut, content: .patternsOnly)
    check(fallbackPool.words.isEmpty && fallbackPool.patterns.map(\.id) == [excludedPattern.id],
          "patternsOnly with every pattern left out of the lock screen does not fall back to the patterns")
    check(WidgetSchedule.lockItem(position: 3, pool: fallbackPool).id == excludedPattern.id, "that fallback pool does not show the pattern")
    // The data has none of the chosen kind: an empty pool, and the lock screen / home screen show the built-in item
    let noPatterns = WidgetData(words: [words[0]], patterns: [])
    let emptyPool = WidgetSchedule.pool(family: .rectangular, data: noPatterns, content: .patternsOnly)
    check(emptyPool.isEmpty, "patternsOnly without patterns is not an empty pool")
    check(WidgetSchedule.lockItem(position: 5, pool: emptyPool) == .word(WidgetContent.builtIn), "an empty content pool does not show the built-in item")
    var emptyRng = WidgetSeededGenerator(state: 3)
    check(WidgetSchedule.timeline(for: WidgetSchedule.pool(family: .medium, data: noPatterns, content: .patternsOnly), start: start, using: &emptyRng)
            .map { $0.item.id } == [WidgetContent.builtIn.id], "the home screen without patterns does not fall back to the built-in item")
    check(WidgetSchedule.pool(family: .rectangular, data: WidgetData(words: [], patterns: []), content: .mixed).isEmpty, "empty data has a pool")

    // Lock screen sequences: the same content gives the same item for the two kinds and every position; only words
    // gives words in the order of the word sequence, only patterns patterns
    let lockPool = WidgetSchedule.pool(family: .rectangular, data: data)
    let wordsPool = WidgetSchedule.pool(family: .rectangular, data: data, content: .wordsOnly)
    let patternsPool = WidgetSchedule.pool(family: .rectangular, data: data, content: .patternsOnly)
    let mixedPool = WidgetSchedule.pool(family: .inline, data: data, content: .mixed)
    for position in 0..<400 {
        let mixed = WidgetSchedule.lockItem(position: position, pool: mixedPool)
        check(mixed == WidgetSchedule.lockItem(position: position, pool: lockPool), "mixed does not equal today's lock screen item at \(position)")
        let w = WidgetSchedule.lockItem(position: position, pool: wordsPool), p = WidgetSchedule.lockItem(position: position, pool: patternsPool)
        check(w.isWord && !p.isWord, "wordsOnly / patternsOnly at \(position) shows the wrong kind")
        // Position k is the word sequence's kth word (the mixed sequence shows it at 2k)
        check(w == WidgetSchedule.lockItem(position: 2 * position, pool: lockPool), "wordsOnly at \(position) is not the word sequence's \(position)th word")
        check(p == WidgetSchedule.lockItem(position: 2 * position + 1, pool: lockPool), "patternsOnly at \(position) is not the pattern sequence's \(position)th pattern")
    }
    let sheet = (0..<data.words.count).map { WidgetSchedule.lockItem(position: 120 * 60 + $0, pool: wordsPool).id }
    check(Set(sheet).count == data.words.count, "a round of wordsOnly repeats a word")
    for minutes in stride(from: 0, to: 24 * 60, by: 20) {
        let t = start.addingTimeInterval(Double(minutes) * 60)
        for offset in [0, 2] {
            // The two kinds get their item from the same pure functions (the sync itself comes from the shared
            // ConfiguredProvider); here: rectangular and inline, two families, agree for every content
            for content in WidgetContentFilter.allCases {
                let rectangular = WidgetSchedule.lockItem(at: t, offset: offset, pool: WidgetSchedule.pool(family: .rectangular, data: data, content: content), timeZone: utc)
                let inline = WidgetSchedule.lockItem(at: t, offset: offset, pool: WidgetSchedule.pool(family: .inline, data: data, content: content), timeZone: utc)
                check(rectangular == inline, "inline differs from rectangular with the same content \(content) at +\(minutes) min")
            }
        }
    }
    // Different contents go their own way (the two kinds only move together with the same content)
    check((0..<20).contains { WidgetSchedule.lockItem(position: $0, pool: wordsPool) != WidgetSchedule.lockItem(position: $0, pool: patternsPool) },
          "words only and patterns only show the same items")
    // "換一則" moves each content on by one position
    for content in [WidgetContentFilter.wordsOnly, .patternsOnly] {
        let pool = WidgetSchedule.pool(family: .rectangular, data: data, content: content)
        check(WidgetSchedule.lockItem(at: start, offset: 1, pool: pool, timeZone: utc)
                == WidgetSchedule.lockItem(position: WidgetSchedule.slot(at: start, timeZone: utc) + 1, pool: pool), "offset + 1 is not the next position (\(content))")
        let timeline = WidgetSchedule.lockTimeline(pool: pool, start: start, offset: 0, timeZone: utc)
        check(timeline.count == 24 && timeline.allSatisfy { $0.item.isWord == (content == .wordsOnly) }, "the \(content) timeline has the other kind")
    }

    // Home screen batch: only the chosen kind, still 24 without repeats
    for seed in UInt64(0)..<20 {
        var rng = WidgetSeededGenerator(state: seed)
        let w = WidgetSchedule.timeline(for: WidgetSchedule.pool(family: .small, data: data, content: .wordsOnly), start: start, using: &rng).map(\.item)
        let p = WidgetSchedule.timeline(for: WidgetSchedule.pool(family: .medium, data: data, content: .patternsOnly), start: start, using: &rng).map(\.item)
        check(w.count == 24 && w.allSatisfy(\.isWord) && Set(w.map(\.id)).count == 24, "seed \(seed): the wordsOnly batch is wrong")
        check(p.count == 24 && p.allSatisfy { !$0.isWord } && Set(p.map(\.id)).count == 24, "seed \(seed): the patternsOnly batch is wrong")
    }

    // Preview (placeholder and editing snapshot): borrow, except patternsOnly shows a pattern
    check(WidgetContent.preview(in: data, content: .mixed) == WidgetContent.preview(in: data)
          && WidgetContent.preview(in: data, content: .wordsOnly) == WidgetContent.preview(in: data), "the mixed / wordsOnly preview is not the usual one")
    check(!WidgetContent.preview(in: data, content: .patternsOnly).isWord, "the patternsOnly preview is not a pattern")
    check(WidgetContent.preview(in: noPatterns, content: .patternsOnly) == WidgetContent.preview(in: noPatterns), "the patternsOnly preview without patterns is not the usual one")

    // "顯示中文" off: no CJK text for any size; on: the Chinese is there. Hand-made items first, then the real data
    check("borrow".containsCJK == false && "（向別人）借入".containsCJK && "我可以借你的傘嗎？".containsCJK && "「」".containsCJK && "，".containsCJK
          && "ㄅㄆ".containsCJK && "あ".containsCJK && "한".containsCJK && "!?".containsCJK == false && "I'm ... —".containsCJK == false && "\u{2060}".containsCJK == false,
          "containsCJK is wrong")
    // The example kind's home screen sizes come last on purpose: `sizes.dropFirst(3)` (the sizes that show Chinese for borrow) still covers them.
    // The quiz has no "顯示中文" setting (it is always read with Chinese), so its sizes are not here: `quizSizes`, checked per face below.
    let sizes: [WidgetSize] = [.inline, .rectangular, .example, .small, .medium, .exampleSmall, .exampleMedium]
    let quizSizes: [WidgetSize] = [.quizSmall, .quizMedium]
    let exampleSizes: [WidgetSize] = [.example, .exampleSmall, .exampleMedium]
    let worded = PatternEntry(id: "p:cjk", pattern: "How was your ...?", meaning: "你的……過得怎麼樣？", when: "用法", example: WidgetExample(en: "How was your day?", zh: "你今天過得如何？"),
                          mistake: WidgetMistake(wrong: "How is your day yesterday?", right: "你的……過得怎麼樣？"))
    let plainMistake = PatternEntry(id: "p:plain", pattern: "I'd like to ...", meaning: "我想要……", when: "用法", example: WidgetExample(en: "I'd like tea.", zh: "我想要茶。"),
                                    mistake: WidgetMistake(wrong: "I want tea.", right: "I'd like tea."))
    check(WidgetText(.pattern(worded), explanation: .hidden).mistake == nil, "a Chinese mistake line stays with Chinese hidden")
    check(WidgetText(.pattern(worded), explanation: .chinese).mistake == worded.mistake, "a Chinese mistake line goes with Chinese shown")
    check(WidgetText(.pattern(plainMistake), explanation: .hidden).mistake == plainMistake.mistake, "an English mistake does not stay with Chinese hidden")
    check(WidgetText(.pattern(plainMistake), explanation: .hidden).teaching == nil && WidgetText(.pattern(plainMistake), explanation: .hidden).meaning == nil
          && WidgetText(.pattern(plainMistake), explanation: .hidden).exampleZh == nil && WidgetText(.pattern(plainMistake), explanation: .hidden).lockExampleZh == nil,
          "Chinese texts stay with Chinese hidden")
    let borrow = WidgetItem.word(WidgetContent.builtIn)
    check(WidgetText(borrow, explanation: .hidden).teaching == nil && borrow.teaching != nil && WidgetText(borrow).teaching == borrow.teaching
          && WidgetText(borrow).meaning == borrow.meaning && WidgetText(borrow).exampleZh == borrow.example.zh, "the defaults change the texts")
    // The shorter texts: a shorter meaning alone does not count without Chinese, a shorter title does
    var shortMeaning = plainMistake, shortTitle = plainMistake
    shortMeaning.lockMeaning = "想要"
    shortTitle.lockTitle = "I'd like ..."
    check(WidgetText(.pattern(plainMistake)).hasLockShort == false && WidgetText(.pattern(plainMistake), explanation: .hidden).hasLockShort == false
          && WidgetText(.pattern(shortMeaning)).hasLockShort && !WidgetText(.pattern(shortMeaning), explanation: .hidden).hasLockShort
          && WidgetText(.pattern(shortTitle)).hasLockShort && WidgetText(.pattern(shortTitle), explanation: .hidden).hasLockShort, "hasLockShort is wrong")
    // Without Chinese a word keeps its collocations (English, no "常用："); a pattern and a word without any have none
    func still(note: String?, _ collocations: [String]?) -> WidgetItem {
        .word(WordEntry(id: "w:coll", word: "still", phonetic: "/stɪl/", meaning: "仍然", example: WidgetExample(en: "I'm still working.", zh: "我還在工作。"),
                        note: note, collocations: collocations))
    }
    let collocatedItem = still(note: "還在做某事", ["still working", "still hungry", "still here"])
    // The spaces inside a phrase are no-break spaces, so a line breaks only at the " · " between phrases
    let nb = "\u{00A0}"
    check(WidgetText(collocatedItem, explanation: .hidden).teaching == "still\(nb)working · still\(nb)hungry"
          && WidgetText(collocatedItem, explanation: .hidden).teachingFirstPhrase == "still\(nb)working"
          && WidgetText(collocatedItem, explanation: .hidden).value(.teachingFirstPhrase, in: .medium) == "still\(nb)working"
          && WidgetText(collocatedItem, explanation: .hidden).value(.teachingFirstPhrase, in: .small) == nil
          && WidgetText(collocatedItem).teachingFirstPhrase == nil
          && WidgetText(collocatedItem).teaching == "還在做某事" && collocatedItem.teaching == "還在做某事", "a word's collocations are wrong with Chinese hidden")
    check(WidgetText.nonBreaking("arrange for someone to + V") == "arrange\(nb)for\(nb)someone\(nb)to\(nb)+\(nb)V"
          && !WidgetText(collocatedItem, explanation: .hidden).teaching!.replacingOccurrences(of: " · ", with: "").contains(" "),
          "a space inside a collocation can break the line")
    check(WidgetText(still(note: nil, ["still working", "still hungry", "still here"])).teaching == "常用：still working · still hungry"
          && WidgetText(still(note: nil, ["still working", "still hungry"]), explanation: .hidden).teaching == "still\(nb)working · still\(nb)hungry",
          "the collocations line changed with Chinese shown")
    check(WidgetText(still(note: nil, ["常用說法", "still here", "still on"]), explanation: .hidden).teaching == "still\(nb)here · still\(nb)on"
          && WidgetText(still(note: nil, ["常用說法", "still here", "still on"]), explanation: .hidden).teachingFirstPhrase == "still\(nb)here",
          "a Chinese collocation stays with Chinese hidden")
    check(WidgetText(still(note: "還在做某事", nil), explanation: .hidden).teaching == nil && WidgetText(still(note: nil, []), explanation: .hidden).teaching == nil,
          "a word without collocations has a teaching line without Chinese")
    // The fields: a size draws only what it lists, every field belongs to some size, and the other texts are nil
    for field in WidgetField.allCases {
        check((sizes + quizSizes).contains { WidgetText.fields(for: $0).contains(field) }, "\(field) is in no size's list")
        for size in sizes + quizSizes where !WidgetText.fields(for: size).contains(field) {
            check(WidgetText(borrow).value(field, in: size) == nil && WidgetText(.pattern(plainMistake)).value(field, in: size) == nil,
                  "\(field) comes back for \(size), which does not list it")
        }
    }
    check(WidgetText(borrow).value(.meaning, in: .small) == borrow.meaning && WidgetText(borrow).value(.exampleZh, in: .medium) == borrow.example.zh
          && WidgetText(borrow).value(.phonetic, in: .medium) == "/ˈbɑːroʊ/" && WidgetText(.pattern(plainMistake)).value(.phonetic, in: .medium) == nil
          && WidgetText(borrow, explanation: .hidden).value(.meaning, in: .small) == nil, "value(_:in:) does not give the item's text")
    // The item's own lock screen example: the Chinese small / medium layouts try it when the full example does not fit whole (hasOwnLockExample
    // tells the views, which never read item.lockExample themselves); lockExampleEn is a small and medium field, lockExampleZh a medium one that
    // comes back only with Chinese shown
    var lockWord = word(1)
    lockWord.lockExample = WidgetExample(en: "short e", zh: "短例")
    let lockText = WidgetText(.word(lockWord)), lockTextHidden = WidgetText(.word(lockWord), explanation: .hidden)
    check(lockText.hasOwnLockExample && !WidgetText(.word(word(2))).hasOwnLockExample, "hasOwnLockExample does not tell an own lock example from the fallback")
    check(lockText.value(.lockExampleEn, in: .small) == "short e" && lockText.value(.lockExampleEn, in: .medium) == "short e"
          && lockText.value(.lockExampleZh, in: .medium) == "短例" && lockText.value(.lockExampleZh, in: .small) == nil
          && lockTextHidden.value(.lockExampleEn, in: .medium) == "short e" && lockTextHidden.value(.lockExampleZh, in: .medium) == nil
          && !lockTextHidden.strings(for: .medium).contains(where: \.containsCJK) && !lockTextHidden.strings(for: .small).contains(where: \.containsCJK),
          "the lock screen example is not a small / medium field the way the Chinese layouts need it")
    // (the order of the strings is not part of the contract)
    check(Set(WidgetText(.pattern(plainMistake), explanation: .hidden).strings(for: .medium)) == ["I'd like to ...", "I want tea.", "I'd like tea."]
          && WidgetText(.pattern(plainMistake), explanation: .hidden).strings(for: .medium).count == 5
          && Set(WidgetText(.pattern(plainMistake), explanation: .hidden).strings(for: .small)) == ["I'd like to ...", "I'd like tea."]
          && WidgetText(.pattern(plainMistake), explanation: .hidden).strings(for: .small).count == 3,
          "the English example and ✗ ✓ are not in the strings of a pattern with Chinese hidden")
    for item in [WidgetItem.pattern(worded), .pattern(plainMistake), borrow, collocatedItem] + (data.words.prefix(3).map(WidgetItem.word) + data.patterns.prefix(3).map(WidgetItem.pattern)) {
        for size in sizes {
            check(!WidgetText(item, explanation: .hidden).strings(for: size).contains(where: \.containsCJK), "\(item.id) \(size): Chinese shown with Chinese hidden")
        }
    }
    check(sizes.dropFirst(3).allSatisfy { WidgetText(borrow).strings(for: $0).contains(where: \.containsCJK) }
          && WidgetText(borrow).strings(for: .rectangular).contains(where: \.containsCJK) && WidgetText(borrow).strings(for: .example).contains(where: \.containsCJK)
          && !WidgetText(borrow).strings(for: .inline).contains(where: \.containsCJK), "with Chinese shown the sizes lack their Chinese")
    // The real data, every item and size
    var withCJK = 0, total = 0
    for item in realData.words.map(WidgetItem.word) + realData.patterns.map(WidgetItem.pattern) {
        for size in sizes {
            for text in WidgetText(item, explanation: .hidden).strings(for: size) {
                total += 1
                if text.containsCJK { withCJK += 1; check(false, "\(item.id) \(size): \"\(text)\" shown with Chinese hidden") }
            }
        }
    }
    check(total > 0 && withCJK == 0, "real data: \(withCJK) of \(total) strings have Chinese with Chinese hidden")

    // "解釋" 英文: the English explanation (`definition`) stands where the meaning was, no Chinese anywhere
    check(WidgetContent.builtIn.definition == "to take something and give it back later" && borrow.definition == WidgetContent.builtIn.definition,
          "the built-in item has no English explanation")
    let definedPattern = PatternEntry(id: "p:def", pattern: "I'd like ...", meaning: "我想要……", when: "用法", example: WidgetExample(en: "I'd like tea.", zh: "我想要茶。"),
                                      mistake: WidgetMistake(wrong: "I want tea.", right: "I'd like tea."), definition: "a polite way to ask for things")
    check(WidgetItem.pattern(definedPattern).definition == "a polite way to ask for things" && WidgetItem.pattern(plainMistake).definition == nil,
          "WidgetItem.definition is wrong")
    let english = WidgetText(borrow, explanation: .english)
    check(english.definition == borrow.definition && english.meaning == nil && english.lockMeaning == nil && english.exampleZh == nil
          && english.lockExampleZh == nil && english.teaching == nil && WidgetText(borrow, explanation: .hidden).definition == nil
          && WidgetText(borrow).definition == nil, "the English explanation is not given only with the 英文 setting")
    for size in [WidgetSize.rectangular, .small, .medium] {
        check(english.value(.definition, in: size) == borrow.definition && english.value(.meaning, in: size) == nil
              && english.strings(for: size).contains(borrow.definition!), "\(size): the English explanation is not drawn with 英文")
        check(WidgetText(borrow).value(.definition, in: size) == nil && WidgetText(borrow, explanation: .hidden).value(.definition, in: size) == nil
              && !WidgetText(borrow).strings(for: size).contains(borrow.definition!), "\(size): the English explanation is drawn without 英文")
    }
    for size in [WidgetSize.inline, .example, .exampleSmall, .exampleMedium] + quizSizes {
        check(english.value(.definition, in: size) == nil && !english.strings(for: size).contains(borrow.definition!),
              "\(size) draws the English explanation, which it does not list")
    }
    // Rectangular and inline are the same item whatever the setting (the setting only changes the text)
    for explanation in WidgetExplanation.allCases {
        let rectangular = WidgetSchedule.lockItem(at: start, offset: 2, pool: WidgetSchedule.pool(family: .rectangular, data: realData, content: .mixed), timeZone: utc)
        let inline = WidgetSchedule.lockItem(at: start, offset: 2, pool: WidgetSchedule.pool(family: .inline, data: realData, content: .mixed), timeZone: utc)
        check(rectangular == inline && WidgetText(inline, explanation: explanation).value(.lockTitle, in: .inline) == inline.lockTitle,
              "\(explanation): inline and rectangular do not show the same item")
    }
    // The shorter title exists with English too (the explanation has no shorter text), and the English example of a mistake stays
    check(WidgetText(.pattern(shortTitle), explanation: .english).hasLockShort && !WidgetText(.pattern(shortMeaning), explanation: .english).hasLockShort
          && WidgetText(.pattern(plainMistake), explanation: .english).mistake == plainMistake.mistake && WidgetText(.pattern(worded), explanation: .english).mistake == nil,
          "hasLockShort or the mistake lines are wrong with English")
    // An item without a `definition` (the field is optional in the JSON): English shows nothing there, never the Chinese
    let noDefinition = WidgetItem.pattern(plainMistake)
    check(WidgetText(noDefinition, explanation: .english).value(.definition, in: .small) == nil
          && !WidgetText(noDefinition, explanation: .english).strings(for: .small).contains(where: \.containsCJK)
          && WidgetText(noDefinition, explanation: .english).value(.meaning, in: .small) == nil, "an item without an English explanation shows something else")
    let withoutField = Data(#"{"words":[{"id":"w","word":"a","phonetic":"/a/","meaning":"一","example":{"en":"a","zh":"一"}}],"patterns":[{"id":"p","pattern":"b","meaning":"二","when":"三","example":{"en":"b","zh":"二"}}]}"#.utf8)
    let withField = Data(#"{"words":[{"id":"w","word":"a","phonetic":"/a/","meaning":"一","definition":"the first","example":{"en":"a","zh":"一"}}],"patterns":[{"id":"p","pattern":"b","meaning":"二","definition":"the second","when":"三","example":{"en":"b","zh":"二"}}]}"#.utf8)
    check(WidgetContent.decode(withoutField)?.words.first?.definition == nil && WidgetContent.decode(withoutField)?.patterns.first?.definition == nil
          && WidgetContent.decode(withField)?.words.first?.definition == "the first" && WidgetContent.decode(withField)?.patterns.first?.definition == "the second",
          "definition is not read from the JSON, or a JSON without it does not decode")
    // The real data: every item has one, and the English screens have no Chinese
    var missing = 0, englishStrings = 0
    for item in realData.words.map(WidgetItem.word) + realData.patterns.map(WidgetItem.pattern) {
        if (item.definition ?? "").isEmpty { missing += 1; check(false, "\(item.id) has no English explanation") }
        // The example widget has no English option: it shows what it shows with Chinese (the views read through the same WidgetText)
        for size in sizes where !size.isExample {
            for text in WidgetText(item, explanation: .english).strings(for: size) {
                englishStrings += 1
                if text.containsCJK { check(false, "\(item.id) \(size): \"\(text)\" shown with English") }
            }
        }
        for size in exampleSizes {
            check(WidgetText(item, explanation: .english).strings(for: size) == WidgetText(item, explanation: .chinese).strings(for: size)
                  && WidgetText(item, explanation: .english).strings(for: size).contains(item.lockExample.zh),
                  "\(item.id) \(size): given English, the example widget does not read as Chinese")
        }
        check(WidgetText(item, explanation: .english).strings(for: .rectangular).contains(item.definition ?? "\u{0}"), "\(item.id): the English rectangular does not draw its explanation")
        check(WidgetText(item, explanation: .english).hasLockShort == (item.lockTitle != item.title), "\(item.id): hasLockShort differs with English")
    }
    check(missing == 0 && englishStrings > 0, "real data: \(missing) items without an English explanation")

    // WidgetEcho: an example (any number of lines) that shows no more than the title's opening words (small, Chinese hidden)
    check(WidgetEcho.words("Can I ...?") == ["can", "i"] && WidgetEcho.words("I'm afraid, I don't") == ["im", "afraid", "i", "dont"],
          "WidgetEcho.words does not strip punctuation, apostrophes and \"...\"")
    check(WidgetEcho.repeatsTitle(shown: "I'm afraid I don't", title: "I'm afraid I don't quite agree.")
          && WidgetEcho.repeatsTitle(shown: "I'd like", title: "I'd like ...")
          && WidgetEcho.repeatsTitle(shown: "", title: "I'd like ..."), "an example that only repeats the title is not seen")
    check(!WidgetEcho.repeatsTitle(shown: "I'd like a bowl of", title: "I'd like ...")
          && !WidgetEcho.repeatsTitle(shown: "I think we need", title: "I think ... because ...")
          && !WidgetEcho.repeatsTitle(shown: "Hey, it's been ages!", title: "What have you been up to lately?"),
          "an example with more than the title's words counts as repeating it")

    // isEcho: what stays of a cut example needs 2 new words after the title's opening; a whole example only must not be the title
    let reservations = "I have some reservations about ..."
    check(WidgetEcho.isEcho(shown: "I have some reservations about", title: reservations, cut: true),
          "a cut example that repeats the title (2 lines: have-reservations) is not seen")
    check(WidgetEcho.isEcho(shown: "I'm not sure that's the best option", title: "I'm not sure that's the best option.", cut: true),
          "a cut example that repeats the whole title is not seen")
    check(WidgetEcho.isEcho(shown: "Based on my experience, booking", title: "Based on my experience, ...", cut: true)
          && WidgetEcho.newWordCount(shown: "Based on my experience, booking", title: "Based on my experience, ...") == 1,
          "one new word after the title's opening counts as enough")
    check(!WidgetEcho.isEcho(shown: "Based on my experience, booking flights", title: "Based on my experience, ...", cut: true)
          && WidgetEcho.newWordCount(shown: "Based on my experience, booking flights", title: "Based on my experience, ...") == 2,
          "two new words after the title's opening are not enough")
    check(WidgetEcho.isEcho(shown: "I have some reservations about", title: reservations, cut: false)
          && WidgetEcho.isEcho(shown: "I have some reservations about ...", title: reservations, cut: false),
          "a whole example that is the title is not seen")
    check(!WidgetEcho.isEcho(shown: "I have some reservations about outsourcing", title: reservations, cut: false),
          "a whole example with more than the title is seen as an echo")
    check(!WidgetEcho.isEcho(shown: "Let's grab lunch", title: "What have you been up to lately?", cut: true)
          && WidgetEcho.isEcho(shown: "Let's", title: "What have you been up to lately?", cut: true)
          && !WidgetEcho.isEcho(shown: "Hey, it's been ages!", title: "What have you been up to lately?", cut: false),
          "an example different from the title is judged by its own words (cut: 2 words needed; whole: always fine)")
}

/// Tests of the quiz kind (ChatMateQuizWidget, docs/plans/lockscreen-widget.md "多種樣式"): its own deterministic sequence, the state that
/// turns the answer over, and what each face may show.
func quizTests(words: [WordEntry], patterns: [PatternEntry], data: WidgetData, start: Date, utc: TimeZone, realData: WidgetData) {
    // The lock screen's formula is untouched (kind 0 words, kind 1 patterns, taken in turns): the order of the first positions of the synthetic data
    // is the one it had before the quiz was added
    func tail(_ item: WidgetItem) -> String { String(item.id.split(separator: ":").last!) }
    check((0..<10).map { tail(WidgetSchedule.lockItem(position: $0, pool: data)) }.joined(separator: " ") == "w67 p0 w103 p40 w30 p42 w54 p34 w17 p26"
          && (0..<10).map { tail(WidgetSchedule.lockItem(position: 300 + $0, pool: data)) }.joined(separator: " ") == "w30 p23 w32 p16 w34 p49 w88 p29 w68 p14",
          "the lock screen sequence changed")
    check(WidgetSchedule.roundOrder(count: 10, kind: 0, round: 3) == WidgetSchedule.roundOrder(count: 10, kind: 0, round: 3), "roundOrder is not deterministic")

    // The quiz's sequence: deterministic, the same turns (words on even positions, patterns on odd ones), each round without repeats, and not the
    // word card's order (the lock screen's seeds are run through SplitMix64 once and a constant is mixed in)
    for (name, source) in [("synthetic", data), ("real", realData)] {
        let pool = WidgetSchedule.quizPool(data: source, content: .mixed)
        check(pool == source, "\(name): the quiz pool is not everything")
        let first = (0..<40).map { WidgetSchedule.quizItem(position: $0, pool: pool) }
        check(first == (0..<40).map { WidgetSchedule.quizItem(position: $0, pool: pool) }, "\(name): the quiz sequence is not deterministic")
        check(first.enumerated().allSatisfy { $0.element.isWord == ($0.offset % 2 == 0) }, "\(name): the quiz does not take words and patterns in turns")
        let lock = (0..<40).map { WidgetSchedule.lockItem(position: $0, pool: pool) }
        check(first != lock, "\(name): the quiz's first 40 positions are the word card's")
        check(zip(first, lock).filter { $0 != $1 }.count > 30, "\(name): the quiz shares too much of the word card's order (\(zip(first, lock).filter { $0 == $1 }.count) of 40 the same)")
        // 3 rounds of the shorter kind, kind by kind: no repeat within a round
        let patternCount = pool.patterns.count
        let patternIds = (0..<(patternCount * 3)).map { WidgetSchedule.quizItem(position: $0 * 2 + 1, pool: pool).id }
        for round in 0..<3 {
            let ids = patternIds[(round * patternCount)..<((round + 1) * patternCount)]
            check(Set(ids).count == patternCount, "\(name): the quiz repeats a pattern within round \(round)")
        }
        check(Array(patternIds[0..<patternCount]) != Array(patternIds[patternCount..<(patternCount * 2)]), "\(name): two quiz rounds have the same order")
        // A position below zero reads as the first, like the lock screen's
        check(WidgetSchedule.quizItem(position: -5, pool: pool) == WidgetSchedule.quizItem(position: 0, pool: pool), "\(name): a negative position is not the first")
    }
    // The real data: for each kind, rounds 0 to 2 are not the word card's (`roundOrder`), whole rounds compared
    for (kind, count) in [(UInt64(0), realData.words.count), (UInt64(1), realData.patterns.count)] {
        for round in 0..<3 {
            check(WidgetSchedule.quizRoundOrder(count: count, kind: kind, round: round) != WidgetSchedule.roundOrder(count: count, kind: kind, round: round),
                  "real data: the quiz's round \(round) of kind \(kind) is the word card's order")
            check(Set(WidgetSchedule.quizRoundOrder(count: count, kind: kind, round: round)) == Set(0..<count), "real data: the quiz's round \(round) of kind \(kind) is not a permutation")
        }
    }
    check(WidgetSchedule.quizRoundOrder(count: 10, kind: 0, round: 3) != WidgetSchedule.roundOrder(count: 10, kind: 0, round: 3)
          && WidgetSchedule.quizRoundOrder(count: 10, kind: 0, round: 3) != WidgetSchedule.quizRoundOrder(count: 10, kind: 1, round: 3)
          && WidgetSchedule.quizRoundOrder(count: 10, kind: 0, round: 3) != WidgetSchedule.quizRoundOrder(count: 10, kind: 0, round: 4)
          && Set(WidgetSchedule.quizRoundOrder(count: 10, kind: 0, round: 3)) == Set(0..<10),
          "the quiz's round orders are not their own permutations")
    // The "內容" setting: the same pools as the home screen (everything, not the lock screen pool)
    var excluded = words[1]
    excluded.lockScreen = false
    let withExcluded = WidgetData(words: [words[0], excluded], patterns: [patterns[0]])
    check(WidgetSchedule.quizPool(data: withExcluded, content: .mixed) == withExcluded
          && WidgetSchedule.quizPool(data: data, content: .wordsOnly).patterns.isEmpty
          && WidgetSchedule.quizPool(data: data, content: .patternsOnly).words.isEmpty
          && (0..<30).allSatisfy { WidgetSchedule.quizItem(position: $0, pool: WidgetSchedule.quizPool(data: data, content: .wordsOnly)).isWord }
          && (0..<30).allSatisfy { !WidgetSchedule.quizItem(position: $0, pool: WidgetSchedule.quizPool(data: data, content: .patternsOnly)).isWord },
          "the quiz pool does not follow the 內容 setting")
    check(WidgetSchedule.quizItem(position: 3, pool: WidgetData(words: [], patterns: [])).id == WidgetContent.builtIn.id, "an empty quiz pool does not show the built-in item")

    // Position = slot + offset; a timeline entry is the item of its own position; the answer shows at exactly the revealed position
    let pool = WidgetSchedule.quizPool(data: data, content: .mixed)
    let slot0 = WidgetSchedule.slot(at: start, timeZone: utc)
    check(WidgetSchedule.quizPosition(at: start, offset: 0, timeZone: utc) == slot0 && WidgetSchedule.quizPosition(at: start, offset: 4, timeZone: utc) == slot0 + 4,
          "the quiz position is not slot + offset")
    func slot(_ position: Int, in pool: WidgetData) -> QuizSlot { QuizSlot(position: position, itemId: WidgetSchedule.quizItem(position: position, pool: pool).id) }
    check(WidgetSchedule.quizShowsAnswer(slot: slot(7, in: pool), revealed: slot(7, in: pool)) && !WidgetSchedule.quizShowsAnswer(slot: slot(8, in: pool), revealed: slot(7, in: pool))
          && !WidgetSchedule.quizShowsAnswer(slot: slot(6, in: pool), revealed: slot(7, in: pool)) && !WidgetSchedule.quizShowsAnswer(slot: slot(7, in: pool), revealed: nil),
          "the answer shows for a question other than the revealed one")
    // The stored value: "<position>|<item id>", read back; anything else (nothing, an Int, a broken string) reads as nothing revealed
    let stored = QuizSlot(position: 123, itemId: "word:beginner:w1")
    check(stored.stored == "123|word:beginner:w1" && QuizSlot(stored: stored.stored) == stored, "a QuizSlot is not stored as <position>|<id> and read back")
    check(QuizSlot(stored: nil) == nil && QuizSlot(stored: 7) == nil && QuizSlot(stored: "7") == nil && QuizSlot(stored: "x|a") == nil && QuizSlot(stored: "7|") == nil
          && QuizSlot(stored: "7|a")?.position == 7, "a stored value that is not <position>|<id> is read as a question")
    let plain = WidgetSchedule.quizTimeline(pool: pool, start: start, offset: 0, revealed: nil, timeZone: utc)
    check(plain.count == 24 && plain[0].date == start && plain.allSatisfy { !$0.showsAnswer }, "the quiz timeline is not 24 entries from now with the question")
    for (i, e) in plain.enumerated() {
        check(e.item == WidgetSchedule.quizItem(position: slot0 + i, pool: pool), "quiz entry \(i) is not the item of its own position")
    }
    for i in 1..<plain.count {
        check(plain[i].date.timeIntervalSince(plain[i - 1].date) <= 20 * 60 && plain[i].date > plain[i - 1].date, "quiz entries \(i - 1) and \(i) are not a slot apart")
    }
    // "看答案" at the current position: the first entry is the answer, the next slot (20 minutes later) is a question again
    let revealed = WidgetSchedule.quizTimeline(pool: pool, start: start, offset: 2, revealed: slot(slot0 + 2, in: pool), timeZone: utc)
    check(revealed[0].showsAnswer && revealed.dropFirst().allSatisfy { !$0.showsAnswer }, "the answer does not turn back to the question when the time is up")
    check(revealed.map(\.item) == WidgetSchedule.quizTimeline(pool: pool, start: start, offset: 2, revealed: nil, timeZone: utc).map(\.item),
          "turning the answer over changes the item")
    check(revealed.enumerated().allSatisfy { $0.element.position == slot0 + 2 + $0.offset }, "a quiz entry does not carry its own position (what 看答案 carries)")
    // "下一題": the offset moves on by one, the item is the next one of the sequence, and the old revealed question no longer matches
    let next = WidgetSchedule.quizTimeline(pool: pool, start: start, offset: 3, revealed: slot(slot0 + 2, in: pool), timeZone: utc)
    check(!next[0].showsAnswer && next[0].item == revealed[1].item && next[0].item == WidgetSchedule.quizItem(position: slot0 + 3, pool: pool),
          "下一題 does not go to the next question with its question face")
    // The revealed position of another time of day does not show an answer here
    check(WidgetSchedule.quizTimeline(pool: pool, start: start, offset: 0, revealed: slot(slot0 + 500, in: pool), timeZone: utc).allSatisfy { !$0.showsAnswer },
          "a far revealed position shows an answer")
    // 看答案 pressed at a slot boundary: the screen showed slot S (position P, its item I); the intent runs just after the change, in slot S + 1, and stores what
    // the screen carried (P, I), not a position worked out then. The timeline made after it shows the question of S + 1, never the answer of the item that was
    // not on the screen, and the answer of P is not shown at all (that moment is gone)
    let pressedOn = slot(slot0 + 4, in: pool)
    let atBoundary = start.addingTimeInterval(WidgetSchedule.interval)
    let later = WidgetSchedule.quizTimeline(pool: pool, start: atBoundary, offset: 4, revealed: pressedOn, timeZone: utc)
    check(WidgetSchedule.quizPosition(at: atBoundary, offset: 4, timeZone: utc) == slot0 + 5 && later[0].position == slot0 + 5 && !later[0].showsAnswer
          && later.allSatisfy { !$0.showsAnswer }, "a press at a slot boundary shows the answer of the question after it")
    let justBefore = WidgetSchedule.quizTimeline(pool: pool, start: start, offset: 4, revealed: pressedOn, timeZone: utc)
    check(justBefore[0].position == slot0 + 4 && justBefore[0].showsAnswer && justBefore[0].item.id == pressedOn.itemId,
          "a press on the question on the screen does not show its answer")
    // The pool changed since the press (an app update with other items): the same position is another item, so the stored question no longer matches
    let smaller = WidgetData(words: Array(words.dropFirst(7)), patterns: patterns)
    let moved = WidgetSchedule.quizTimeline(pool: smaller, start: start, offset: 4, revealed: pressedOn, timeZone: utc)
    check(WidgetSchedule.quizItem(position: slot0 + 4, pool: smaller).id != pressedOn.itemId, "the test pool did not change the item at the position")
    check(moved.allSatisfy { !$0.showsAnswer }, "an answer shows after the pool changed under the revealed question")
    let reordered = WidgetData(words: Array(words.reversed()), patterns: patterns)
    check(WidgetSchedule.quizTimeline(pool: reordered, start: start, offset: 4, revealed: pressedOn, timeZone: utc).allSatisfy { !$0.showsAnswer },
          "an answer shows after the pool was reordered under the revealed question")

    // What each face shows. The question is the Chinese meaning (word and pattern alike; a pattern's `when` may go under it in small text), the answer
    // has none (title, phonetic, the example); iOS 16 shows both (the question, without the `when`, and the answer under it)
    let borrow = WidgetItem.word(WidgetContent.builtIn)
    for size in [WidgetSize.quizSmall, .quizMedium] {
        let text = WidgetText(borrow)
        check(text.quizStrings(face: .question, size: size) == [borrow.meaning] && text.value(.quizPrompt, in: size) == borrow.meaning, "\(size): the question is not the meaning")
        check(text.quizStrings(face: .answer, size: size).contains("borrow") && text.quizStrings(face: .answer, size: size).contains("/ˈbɑːroʊ/")
              && text.quizStrings(face: .answer, size: size).contains(borrow.example.en), "\(size): the answer lacks the title, phonetic or example")
        // iOS 16: the meaning, and the answer's title and example; no phonetic
        check(Set(text.quizStrings(face: .both, size: size)) == Set([borrow.meaning, "borrow", borrow.example.en]),
              "\(size): the iOS 16 face is not the meaning and the answer's title and example")
    }
    check(WidgetText(.pattern(PatternEntry(id: "p", pattern: "I'd like ...", meaning: "我想要……", when: "點餐時", example: WidgetExample(en: "I'd like tea.", zh: "我想要茶。"), mistake: nil)))
            .quizStrings(face: .question, size: .quizSmall) == ["我想要……", "點餐時"], "a pattern's question is not its meaning with its `when`")
    check(WidgetText(.pattern(PatternEntry(id: "p", pattern: "I'd like ...", meaning: "我想要……", when: "點餐時", example: WidgetExample(en: "I'd like tea.", zh: "我想要茶。"), mistake: nil)))
            .quizStrings(face: .both, size: .quizSmall).contains("點餐時") == false, "the iOS 16 face draws the `when`")
    var withCJK = 0, questionsWithout = 0, total = 0
    for item in realData.words.map(WidgetItem.word) + realData.patterns.map(WidgetItem.pattern) {
        for size in [WidgetSize.quizSmall, .quizMedium] {
            let text = WidgetText(item)
            total += 1
            let question = text.quizStrings(face: .question, size: size)
            if question.isEmpty || !question.contains(where: \.containsCJK) { questionsWithout += 1; check(false, "\(item.id) \(size): the question has no Chinese") }
            for string in text.quizStrings(face: .answer, size: size) where string.containsCJK {
                withCJK += 1
                check(false, "\(item.id) \(size): the answer shows Chinese: \"\(string)\"")
            }
            // The views read the quiz with Chinese whatever "解釋" says (HomeCardView.explanation), so WidgetText never has to hide it; asked for with Chinese
            // hidden it gives nothing: a question with no Chinese is never drawn
            check(WidgetText(item, explanation: .hidden).quizStrings(face: .question, size: size).isEmpty, "\(item.id): WidgetText gives a quiz question with Chinese hidden")
            // The question face has no Latin letter in its `when` (a `when` that has one is left out, WidgetText.quizWhen)
            // (the strings the question face draws except the prompt: the meaning may quote English)
            for string in questionStringsWithoutPrompt(text.quizStrings(face: .question, size: size), prompt: text.value(.quizPrompt, in: size)) {
                check(!string.containsLatinLetter, "\(item.id) \(size): the question draws a Latin letter: \"\(string)\"")
            }
            check(!(item.quizWhen.map { $0.containsLatinLetter } ?? false) || text.value(.quizWhen, in: size) == nil, "\(item.id) \(size): a `when` with Latin letters is on the question")
        }
    }
    check(total > 0 && withCJK == 0 && questionsWithout == 0, "real data: \(withCJK) answers with Chinese, \(questionsWithout) questions without")
    // A `when` with a Latin letter is left out of the question (the meaning stays); one without keeps it. There are patterns of both kinds in the real data.
    let withLatin = realData.patterns.filter { $0.when.containsLatinLetter }, withoutLatin = realData.patterns.filter { !$0.when.containsLatinLetter }
    check(!withLatin.isEmpty && !withoutLatin.isEmpty, "real data: expected patterns with and without a Latin letter in their `when`")
    check(withLatin.allSatisfy { WidgetText(.pattern($0)).quizStrings(face: .question, size: .quizSmall) == [$0.meaning] }, "a pattern whose `when` has a Latin letter shows more than its meaning")
    check(withoutLatin.allSatisfy { WidgetText(.pattern($0)).quizStrings(face: .question, size: .quizSmall) == [$0.meaning, $0.when] }, "a pattern whose `when` has no Latin letter lost its `when`")
    check(WidgetText(.pattern(PatternEntry(id: "p", pattern: "I'd like ...", meaning: "我想要……", when: "點餐時，比 I want 客氣。", example: WidgetExample(en: "I'd like tea.", zh: "我想要茶。"), mistake: nil)))
            .quizStrings(face: .question, size: .quizMedium) == ["我想要……"], "a `when` with English letters is on the question")
    // The Latin-letter check above can fail: given the `when` as the data has it (before WidgetText leaves it out) for a pattern whose `when` has English, it finds it
    let latinPattern = PatternEntry(id: "p", pattern: "I'd like ...", meaning: "我想要……", when: "點餐時，比 I want 客氣。", example: WidgetExample(en: "I'd like tea.", zh: "我想要茶。"), mistake: nil)
    let latinText = WidgetText(.pattern(latinPattern))
    check(questionStringsWithoutPrompt(latinText.quizStrings(face: .question, size: .quizSmall), prompt: latinText.value(.quizPrompt, in: .quizSmall)).isEmpty,
          "the real path draws more than the meaning for a `when` with English letters")
    check(questionStringsWithoutPrompt([latinPattern.meaning, latinPattern.when], prompt: latinPattern.meaning).contains(where: \.containsLatinLetter),
          "the Latin-letter check does not see a `when` with English letters when WidgetText does not filter it")
    // Not a check: the meanings that have a Latin letter themselves (the question shows the meaning whole)
    let meaningsWithLatin = (realData.words.map(WidgetItem.word) + realData.patterns.map(WidgetItem.pattern)).filter { $0.meaning.containsLatinLetter }.map(\.id)
    print("timeline-test: question meanings with a Latin letter (reported, not checked): \(meaningsWithLatin.joined(separator: ", "))")
}

/// The speaker button (WidgetText.spokenText): what it says is English text the speech synthesizer can read, for every item and every card.
func speakTests(realData: WidgetData) {
    let items = realData.words.map(WidgetItem.word) + realData.patterns.map(WidgetItem.pattern)
    check(items.count > 100, "real data: expected the whole pool, got \(items.count) items")
    var counted = 0
    for item in items {
        let text = WidgetText(item)
        for source in [WidgetText.SpokenSource.title, .fullExample, .ownExample] {
            let spoken = text.spokenText(for: source, drawnExample: nil)
            counted += 1
            check(!spoken.isEmpty, "\(item.id) \(source): nothing to say")
            check(!spoken.containsCJK, "\(item.id) \(source): the spoken text has Chinese: \"\(spoken)\"")
            for (scalar, name) in [("\u{2011}", "U+2011"), ("\u{2060}", "U+2060"), ("\u{00A0}", "U+00A0")] {
                check(!spoken.contains(scalar), "\(item.id) \(source): the spoken text has \(name): \"\(spoken)\"")
            }
            check(spoken == spoken.trimmingCharacters(in: .whitespacesAndNewlines), "\(item.id) \(source): the spoken text has spaces at its ends")
        }
        // The title: a word's own, a pattern's short title when it has one and it reads as a sentence (no "..." / "…"), else an example: the one the layer draws
        // (`drawnExample`), the item's own shorter one when the layer draws none
        let title = text.spokenText(for: .title, drawnExample: nil)
        if item.isWord {
            check(title == item.title.replacingOccurrences(of: "\u{2011}", with: "-"), "\(item.id): a word says its title")
        } else if item.lockTitle != item.title, !item.lockTitle.contains("..."), !item.lockTitle.contains("\u{2026}") {
            check(title == item.lockTitle, "\(item.id): a pattern with a short title says it")
            check(text.spokenText(for: .title, drawnExample: .fullExample) == title, "\(item.id): a short title is said whatever example the layer draws")
        } else {
            check(title == text.spokenText(for: .ownExample, drawnExample: nil), "\(item.id): a pattern without a short title says its own shorter example when no example is drawn")
            check(text.spokenText(for: .title, drawnExample: .ownExample) == text.spokenText(for: .ownExample, drawnExample: nil), "\(item.id): a pattern without a short title says the shorter example the layer draws")
            check(text.spokenText(for: .title, drawnExample: .fullExample) == text.spokenText(for: .fullExample, drawnExample: nil), "\(item.id): a pattern without a short title says the full example the layer draws")
        }
        // Nothing the speaker says has an ellipsis (the synthesizer reads it as a gap): every source, with and without a drawn example
        for spoken in [text.spokenText(for: .title, drawnExample: nil), text.spokenText(for: .title, drawnExample: .fullExample), text.spokenText(for: .title, drawnExample: .ownExample),
                       text.spokenText(for: .fullExample, drawnExample: nil), text.spokenText(for: .ownExample, drawnExample: nil)] {
            check(!spoken.contains("...") && !spoken.contains("\u{2026}"), "\(item.id): the spoken text has an ellipsis: \"\(spoken)\"")
        }
    }
    check(counted == items.count * 3, "speakTests did not look at every item")
    // A pattern whose short title has a "..." or "…" says its example, and one without says the short title
    func gappedPattern(_ lockTitle: String) -> PatternEntry {
        var p = PatternEntry(id: "p", pattern: "I'd like to ... more", meaning: "我想", when: "想", example: WidgetExample(en: "I'd like to try more.", zh: "我想多試。"), mistake: nil)
        p.lockTitle = lockTitle
        p.lockExample = WidgetExample(en: "I'd like to try.", zh: "我想試。")
        return p
    }
    let gapped = gappedPattern("I'd like to ...")
    check(WidgetText(.pattern(gapped)).spokenText(for: .title, drawnExample: nil) == "I'd like to try.", "a short title with \"...\" says the example instead")
    check(WidgetText(.pattern(gapped)).spokenText(for: .title, drawnExample: .fullExample) == "I'd like to try more.", "a short title with \"...\": the example the layer draws is said")
    let gappedEllipsis = gappedPattern("I'd like to \u{2026}")
    check(WidgetText(.pattern(gappedEllipsis)).spokenText(for: .title, drawnExample: nil) == "I'd like to try.", "a short title with \"…\" says the example instead")
    check(WidgetText(.pattern(gappedPattern("I'd like to try"))).spokenText(for: .title, drawnExample: nil) == "I'd like to try", "a short title without \"...\" is said")
    // The cleaning can fail: the three characters it takes out are put in, and they come out
    let dirty = WidgetItem.word(WordEntry(id: "w", word: "well\u{2011}known", phonetic: "/w/", meaning: "有名", example: WidgetExample(en: "A\u{00A0}well\u{2011}known\u{2060} cat.", zh: "貓"), note: nil, collocations: nil))
    check(WidgetText(dirty).spokenText(for: .title, drawnExample: nil) == "well-known", "spokenText does not turn U+2011 back into a hyphen")
    check(WidgetText(dirty).spokenText(for: .fullExample, drawnExample: nil) == "A well-known cat.", "spokenText does not clean U+00A0 / U+2011 / U+2060")
}
