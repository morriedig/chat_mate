import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key, params) => (params ? `${key} ${JSON.stringify(params)}` : key) }) }))
const push = vi.fn()
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))
const addXP = vi.fn()
vi.mock('../../composables/useUserProgress', () => ({ useUserProgress: () => ({ addXP }) }))
vi.mock('../../composables/useDailyGoal', () => ({ useDailyGoal: () => ({ startTimer: vi.fn(), stopTimer: vi.fn() }) }))

let sttAvailable = false
const listenOnce = vi.fn()
vi.mock('../../utils/stt', async () => ({
  isInterrupted: (await import('../helpers/webSpeech')).isInterrupted,
  listenOnce: (...args) => listenOnce(...args),
  stopListening: vi.fn(),
  isSTTAvailable: () => sttAvailable,
}))

import RetellScreen from '../../components/RetellScreen.vue'

describe('RetellScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    addXP.mockClear()
    listenOnce.mockReset()
    sttAvailable = false
  })
  afterEach(() => {
    vi.useRealTimers()
    delete document.visibilityState
  })
  // Each screen listens on document: unmount it so it does not react to the next test's events
  enableAutoUnmount(afterEach)

  const say = async (wrapper, text) => {
    await wrapper.find('textarea').setValue(text)
    vi.advanceTimersByTime(30000)
    await wrapper.find('.finish-round').trigger('click')
  }

  it('runs plan and three typed rounds, then compares speed', async () => {
    const wrapper = mount(RetellScreen)
    await wrapper.find('.start-plan').trigger('click')
    expect(wrapper.text()).toContain('retell.planTitle')

    await wrapper.find('.skip-plan').trigger('click')
    await say(wrapper, 'I think working from home is better because I save time every day')
    expect(wrapper.text()).toContain('retell.roundDone')

    await wrapper.find('.next-round').trigger('click')
    await say(wrapper, 'Working from home is better because I save time and I focus more and sleep more')
    await wrapper.find('.next-round').trigger('click')
    await say(wrapper, 'Home is better because I save time focus more sleep more and eat better food at home every day')

    expect(wrapper.text()).toContain('retell.resultImproved')
    expect(addXP).toHaveBeenCalledWith(10, 'retell')
    const saved = JSON.parse(localStorage.getItem('chatmate_retell'))
    expect(saved.history[0].rounds).toHaveLength(3)
  })

  it('ends a round when its time runs out', async () => {
    const wrapper = mount(RetellScreen)
    await wrapper.find('.start-plan').trigger('click')
    vi.advanceTimersByTime(30000)
    await flushPromises()
    expect(wrapper.text()).toContain('retell.roundTitle')

    await wrapper.find('textarea').setValue('Short answer')
    vi.advanceTimersByTime(90000)
    await flushPromises()
    expect(wrapper.text()).toContain('retell.roundDone')
  })

  it('keeps listening through a round and joins what it heard', async () => {
    sttAvailable = true
    listenOnce
      .mockResolvedValueOnce('I think it is better')
      .mockResolvedValueOnce('because I save time')
      .mockImplementation(() => new Promise(() => {}))
    const wrapper = mount(RetellScreen)
    await wrapper.find('.start-plan').trigger('click')
    await wrapper.find('.skip-plan').trigger('click')
    await flushPromises()

    expect(listenOnce).toHaveBeenCalledTimes(3)
    expect(wrapper.text()).toContain('I think it is better because I save time')
  })

  describe('resume after the app went to the background', () => {
    const interrupt = heard => Object.assign(new Error('interrupted'), { heard })
    const startRound = async () => {
      const wrapper = mount(RetellScreen)
      await wrapper.find('.start-plan').trigger('click')
      await wrapper.find('.skip-plan').trigger('click')
      await flushPromises()
      return wrapper
    }

    it('offers "keep talking" after an interrupted listen, listens again and appends to what was kept', async () => {
      sttAvailable = true
      listenOnce
        .mockRejectedValueOnce(interrupt('I think it is'))
        .mockResolvedValueOnce('better because I save time')
        .mockImplementation(() => new Promise(() => {}))
      const wrapper = await startRound()
      expect(listenOnce).toHaveBeenCalledTimes(1)
      expect(wrapper.text()).toContain('I think it is')
      const resume = wrapper.find('.resume-listen')
      expect(resume.exists()).toBe(true)
      // 390px wide: the tap target is at least 44px tall (min-h-12 = 48px) and fills the row
      expect(resume.classes()).toContain('min-h-12')
      expect(resume.classes()).toContain('w-full')

      vi.advanceTimersByTime(30000)
      await resume.trigger('click')
      await flushPromises()
      expect(listenOnce).toHaveBeenCalledTimes(3)
      expect(wrapper.text()).toContain('I think it is better because I save time')
      expect(wrapper.find('.resume-listen').exists()).toBe(false)
      // The remaining time, not a full round, is what it listens for
      expect(listenOnce.mock.calls[1][0].maxMs).toBeLessThanOrEqual(60000)
    })

    it('does not offer it while listening, after a mic error, without a mic, or once the round is over', async () => {
      sttAvailable = true
      listenOnce.mockImplementation(() => new Promise(() => {}))
      let wrapper = await startRound()
      expect(wrapper.find('.resume-listen').exists()).toBe(false)

      listenOnce.mockReset()
      listenOnce.mockRejectedValueOnce(new Error('not-allowed'))
      wrapper = await startRound()
      expect(wrapper.find('.resume-listen').exists()).toBe(false)

      listenOnce.mockReset()
      listenOnce.mockRejectedValueOnce(interrupt(''))
      wrapper = await startRound()
      expect(wrapper.find('.resume-listen').exists()).toBe(true)
      await wrapper.find('.finish-round').trigger('click')
      expect(wrapper.find('.resume-listen').exists()).toBe(false)

      sttAvailable = false
      wrapper = await startRound()
      expect(wrapper.find('.resume-listen').exists()).toBe(false)
    })

    it('matches the countdown to the real time left on coming back, when timers stood still in the background', async () => {
      sttAvailable = true
      listenOnce.mockRejectedValueOnce(interrupt('')).mockImplementation(() => new Promise(() => {}))
      const wrapper = await startRound()
      // The clock runs on 60 s while the page's timers stood still
      vi.setSystemTime(Date.now() + 60000)
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
      await flushPromises()
      expect(wrapper.text()).toContain('0:30')
      expect(wrapper.find('.resume-listen').exists()).toBe(true)
      // Gone longer than the round: it ends on coming back
      vi.setSystemTime(Date.now() + 40000)
      document.dispatchEvent(new Event('visibilitychange'))
      await flushPromises()
      expect(wrapper.find('.resume-listen').exists()).toBe(false)
      expect(wrapper.find('.next-round').exists()).toBe(true)
    })

    it('leaves the countdown alone when coming back outside a round', async () => {
      // Three short rounds, then plan again: the last round's start is recent, so a check that ran
      // outside a round would cut the planning countdown
      const wrapper = mount(RetellScreen)
      await wrapper.find('.start-plan').trigger('click')
      await wrapper.find('.skip-plan').trigger('click')
      for (let round = 0; round < 3; round++) {
        if (round) await wrapper.find('.next-round').trigger('click')
        await wrapper.find('textarea').setValue('I think it is better')
        vi.advanceTimersByTime(round === 2 ? 25000 : 10000)
        await wrapper.find('.finish-round').trigger('click')
      }
      await wrapper.findAll('button').find(b => b.text() === 'retell.again').trigger('click')
      await wrapper.find('.start-plan').trigger('click')
      await flushPromises()
      const before = wrapper.find('[role="timer"]').text()
      // Away 40 s with timers stopped: 65 s since the last round began, which would read as 25 s left
      // of a 90 s round, under the 30 s plan countdown
      vi.setSystemTime(Date.now() + 40000)
      document.dispatchEvent(new Event('visibilitychange'))
      await flushPromises()
      expect(wrapper.find('[role="timer"]').text()).toBe(before)
      expect(wrapper.find('.skip-plan').exists()).toBe(true)
    })

    it('hides "keep talking" when one second or less of the round is left, so it never does nothing', async () => {
      sttAvailable = true
      listenOnce.mockRejectedValueOnce(interrupt('so'))
      const wrapper = await startRound()
      vi.advanceTimersByTime(88000)
      await flushPromises()
      expect(wrapper.find('.resume-listen').exists()).toBe(true)
      vi.advanceTimersByTime(1000)
      await flushPromises()
      expect(wrapper.find('.resume-listen').exists()).toBe(false)
      expect(listenOnce).toHaveBeenCalledTimes(1)
    })
  })
})
