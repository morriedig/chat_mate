import AppIntents
import AVFoundation

// The speaker button on the home screen cards (iOS 17+): "聽發音". An AudioPlaybackIntent runs in the app's process (not the widget
// extension's), which is why this file is in both targets: the widget builds the button with it, the system performs it in the app, so the
// speech keeps going after the widget's few seconds. The app (iOS 15) links AppIntents weakly (otool shows LC_LOAD_WEAK_DYLIB), so nothing here
// is touched before iOS 17. Any failure (no voice, the audio session refuses) returns quietly: a button that makes no sound is better than a crash.
// The session is always set to .playback (ducking others) and given back after the latest speech, whatever category the app's recognizer left behind: the
// app stops listening the moment it goes to the background (stt.js) and the recognizer sets its own category every time it starts, so the speaker never
// has to share the session with a running microphone, and other apps' music always comes back to its volume.

@available(iOS 17.0, *)
struct SpeakTextIntent: AudioPlaybackIntent {
    static let title: LocalizedStringResource = "聽發音"
    static let isDiscoverable = false

    @Parameter(title: "Text") var text: String

    init() {}

    init(text: String) {
        self.text = text
    }

    func perform() async throws -> some IntentResult {
        await SpeechPlayer.shared.speak(text)
        return .result()
    }
}

/// Says one text in US English and returns when it is over (finished, cancelled, or `timeout` seconds). The audio session is `.playback` with
/// `.duckOthers` while it speaks and handed back with `.notifyOthersOnDeactivation`, so other apps' music comes back afterwards.
@available(iOS 17.0, *)
@MainActor
private final class SpeechPlayer: NSObject, AVSpeechSynthesizerDelegate {
    static let shared = SpeechPlayer()

    /// Longest wait for one text, so a synthesizer that never reports back cannot keep the app awake.
    private static let timeout: UInt64 = 15 * 1_000_000_000

    private let synthesizer = AVSpeechSynthesizer()
    private var waiting: CheckedContinuation<Void, Never>?
    /// The text being said: a late didCancel of a replaced text must not end the new one.
    private var current: AVSpeechUtterance?
    /// Counts the texts, so a timeout of an earlier one never ends a later one.
    private var generation = 0

    override init() {
        super.init()
        synthesizer.delegate = self
    }

    func speak(_ text: String) async {
        let spoken = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !spoken.isEmpty else { return }
        // A press while something is still being said: the new text replaces it
        if synthesizer.isSpeaking { synthesizer.stopSpeaking(at: .immediate) }
        finish()

        // The US voice, else any English one; without one, say nothing (the system default voice would read English in another language's voice)
        guard let voice = AVSpeechSynthesisVoice(language: "en-US") ?? AVSpeechSynthesisVoice(language: "en") else { return }

        let session = AVAudioSession.sharedInstance()
        do {
            // Always .playback: the app stops listening the moment it goes to the background, and the recognizer sets its own category each time it starts
            try session.setCategory(.playback, options: [.duckOthers])
            try session.setActive(true)
        } catch {
            return
        }

        let utterance = AVSpeechUtterance(string: spoken)
        utterance.voice = voice
        current = utterance
        generation += 1
        let mine = generation
        await withCheckedContinuation { (continuation: CheckedContinuation<Void, Never>) in
            waiting = continuation
            synthesizer.speak(utterance)
            Task { @MainActor in
                try? await Task.sleep(nanoseconds: Self.timeout)
                if self.generation == mine, self.waiting != nil {
                    self.synthesizer.stopSpeaking(at: .immediate)
                    self.finish()
                }
            }
        }
        // Only the newest text hands the session back: an older one that was replaced must not cut the new one's audio
        if generation == mine {
            try? session.setActive(false, options: .notifyOthersOnDeactivation)
        }
    }

    private func finish() {
        let continuation = waiting
        waiting = nil
        continuation?.resume()
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        Task { @MainActor in if self.current === utterance { self.finish() } }
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        Task { @MainActor in if self.current === utterance { self.finish() } }
    }
}
