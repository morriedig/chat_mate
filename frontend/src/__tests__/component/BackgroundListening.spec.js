// With the real stt.js (Web Speech stand-in): the screens that listen in a loop or send what they hear
// must not start the mic in the background, and must not take a half sentence for an answer
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setVisibility, resetVisibility } from '../helpers/visibility'
import { FakeRecognition, installFakeRecognition, removeFakeRecognition, importFreshStt } from '../helpers/webSpeech'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key, params) => (params ? `${key} ${JSON.stringify(params)}` : key) }) }))
vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('../../composables/useUserProgress', () => ({ useUserProgress: () => ({ addXP: vi.fn() }) }))
vi.mock('../../composables/useDailyGoal', () => ({ useDailyGoal: () => ({ startTimer: vi.fn(), stopTimer: vi.fn() }) }))
vi.mock('../../utils/tts', () => ({ playTTS: vi.fn(), stopTTS: vi.fn(), isTTSAvailable: () => false }))
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => false } }))
vi.mock('@capgo/capacitor-speech-recognition', () => ({ SpeechRecognition: {} }))

let RetellScreen
let CoreSpeakingCard

beforeEach(async () => {
  vi.useFakeTimers()
  localStorage.clear()
  installFakeRecognition()
  await importFreshStt(async () => {
    RetellScreen = (await import('../../components/RetellScreen.vue')).default
    CoreSpeakingCard = (await import('../../components/practice/CoreSpeakingCard.vue')).default
  })
})
afterEach(() => {
  vi.useRealTimers()
  resetVisibility()
  removeFakeRecognition()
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
