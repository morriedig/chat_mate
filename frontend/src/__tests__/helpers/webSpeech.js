// Web Speech API stand-in and a fresh-load helper for specs that run the real stt.js
import { vi } from 'vitest'

// Minimal SpeechRecognition: tests drive results and the end event by hand
export class FakeRecognition {
  static count = 0
  static last = null
  constructor() {
    FakeRecognition.count++
    FakeRecognition.last = this
    this.stopped = false
  }
  start() {}
  stop() {
    if (this.stopped) return
    this.stopped = true
    this.onend?.()
  }
  // A finished (isFinal) result
  say(text) {
    this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: true })] })
  }
  // A result the recognizer has not settled yet
  sayInterim(text) {
    this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: false })] })
  }
}

// Make FakeRecognition the browser's recognizer, and forget earlier instances. Undo with removeFakeRecognition().
export function installFakeRecognition() {
  FakeRecognition.count = 0
  FakeRecognition.last = null
  window.webkitSpeechRecognition = FakeRecognition
}

export function removeFakeRecognition() {
  delete window.webkitSpeechRecognition
}

// Each load of stt.js adds its own visibilitychange listener: take the earlier ones off, so a listen an
// earlier test left running is not stopped by this test's event. Call load() to import what needs the fresh stt.js.
let loadedHandlers = []
export async function importFreshStt(load = () => import('../../utils/stt')) {
  loadedHandlers.forEach(handler => document.removeEventListener('visibilitychange', handler))
  loadedHandlers = []
  vi.resetModules()
  const original = document.addEventListener
  const spy = vi.spyOn(document, 'addEventListener').mockImplementation(function (type, handler, options) {
    if (type === 'visibilitychange') loadedHandlers.push(handler)
    return original.call(this, type, handler, options)
  })
  try {
    return await load()
  } finally {
    spy.mockRestore()
  }
}

// Same check as utils/stt isInterrupted (keep in step with INTERRUPTED there), for vi.mock('../../utils/stt') factories
export const isInterrupted = e => e?.message === 'interrupted'
