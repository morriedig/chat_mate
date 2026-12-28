// With the real stt.js (Web Speech stand-in): the screens that listen in a loop or send what they hear
// must not start the mic in the background, and must not take a half sentence for an answer
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setVisibility, resetVisibility } from '../helpers/visibility'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key, params) => (params ? `${key} ${JSON.stringify(params)}` : key) }) }))
vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('../../composables/useUserProgress', () => ({ useUserProgress: () => ({ addXP: vi.fn() }) }))
vi.mock('../../composables/useDailyGoal', () => ({ useDailyGoal: () => ({ startTimer: vi.fn(), stopTimer: vi.fn() }) }))
vi.mock('../../utils/tts', () => ({ playTTS: vi.fn(), stopTTS: vi.fn(), isTTSAvailable: () => false }))
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => false } }))
vi.mock('@capgo/capacitor-speech-recognition', () => ({ SpeechRecognition: {} }))

class FakeRecognition {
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
  say(text) {
    this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: true })] })
  }
}

let RetellScreen
let CoreSpeakingCard
let loadedHandlers = []

beforeEach(async () => {
  vi.useFakeTimers()
  localStorage.clear()
  FakeRecognition.count = 0
  FakeRecognition.last = null
  window.webkitSpeechRecognition = FakeRecognition
  loadedHandlers.forEach(handler => document.removeEventListener('visibilitychange', handler))
  loadedHandlers = []
  vi.resetModules()
  // A fresh stt.js adds its own visibilitychange listener each load: remember it, so the next test can take it off
  const original = document.addEventListener
  const spy = vi.spyOn(document, 'addEventListener').mockImplementation(function (type, handler, options) {
    if (type === 'visibilitychange') loadedHandlers.push(handler)
    return original.call(this, type, handler, options)
  })
  try {
    RetellScreen = (await import('../../components/RetellScreen.vue')).default
    CoreSpeakingCard = (await import('../../components/practice/CoreSpeakingCard.vue')).default
  } finally {
    spy.mockRestore()
  }
})
afterEach(() => {
  vi.useRealTimers()
  resetVisibility()
  delete window.webkitSpeechRecognition
})

describe('RetellScreen in the background', () => {
  it('does not listen in a round that starts while the app is in the background', async () => {
    const wrapper = mount(RetellScreen)
    await wrapper.find('.start-plan').trigger('click')
    setVisibility('hidden')
    await wrapper.find('.skip-plan').trigger('click')
    await flushPromises()

    expect(FakeRecognition.count).toBe(0)
    expect(wrapper.text()).not.toContain('retell.micFailed')
  })

  it('keeps what was heard, stops the round loop and does not listen again when the app goes to the background mid-round', async () => {
    const wrapper = mount(RetellScreen)
    await wrapper.find('.start-plan').trigger('click')
    await wrapper.find('.skip-plan').trigger('click')
    await flushPromises()
    expect(FakeRecognition.count).toBe(1)
    FakeRecognition.last.say('half a sentence')

    setVisibility('hidden')
    await flushPromises()
    setVisibility('visible')
    await flushPromises()

    expect(FakeRecognition.count).toBe(1)
    expect(wrapper.text()).toContain('half a sentence')
    expect(wrapper.text()).not.toContain('retell.micFailed')
  })
})

describe('CoreSpeakingCard in the background', () => {
  it('does not send the half sentence when the app goes to the background while listening', async () => {
    const wrapper = mount(CoreSpeakingCard, {
      props: { prompt: { source: 'pattern', cue: 'cue', hint: '', pattern: 'I want ...', match: ['I want'] } },
    })
    await wrapper.find('.core-speak').trigger('click')
    await flushPromises()
    FakeRecognition.last.say('I want')

    setVisibility('hidden')
    await flushPromises()

    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.text()).not.toContain('dailyPractice.speak.micFailed')
  })
})
