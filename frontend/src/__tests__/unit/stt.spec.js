import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setVisibility, resetVisibility } from '../helpers/visibility'
import { FakeRecognition, installFakeRecognition, removeFakeRecognition, importFreshStt } from '../helpers/webSpeech'

const mocks = vi.hoisted(() => ({ native: false, plugin: {} }))
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => mocks.native } }))
vi.mock('@capgo/capacitor-speech-recognition', () => ({ SpeechRecognition: mocks.plugin }))

async function loadStt() {
  installFakeRecognition()
  return importFreshStt()
}

describe('stt (web)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
  })
  afterEach(() => {
    vi.useRealTimers()
    removeFakeRecognition()
  })

  it('ends the turn after the chosen pause following speech', async () => {
    const { listenOnce } = await loadStt()
    const result = listenOnce({ pauseMs: 2500 })
    FakeRecognition.last.say('I think so')

    vi.advanceTimersByTime(2400)
    expect(FakeRecognition.last.stopped).toBe(false)
    vi.advanceTimersByTime(200)
    expect(await result).toBe('I think so')
  })

  it('uses the saved pause setting by default', async () => {
    localStorage.setItem('chatmate_voice_pause_ms', '4000')
    const { listenOnce } = await loadStt()
    const result = listenOnce()
    FakeRecognition.last.say('Well')

    vi.advanceTimersByTime(3900)
    expect(FakeRecognition.last.stopped).toBe(false)
    vi.advanceTimersByTime(200)
    expect(await result).toBe('Well')
  })

  it('"still thinking" keeps the turn open longer', async () => {
    const { listenOnce, extendListening, THINKING_GRACE_MS } = await loadStt()
    const result = listenOnce({ pauseMs: 1500 })
    FakeRecognition.last.say('Hmm')

    vi.advanceTimersByTime(1000)
    expect(extendListening()).toBe(true)
    vi.advanceTimersByTime(1500 + THINKING_GRACE_MS - 100)
    expect(FakeRecognition.last.stopped).toBe(false)
    vi.advanceTimersByTime(200)
    expect(await result).toBe('Hmm')
  })

  it('reports nothing to extend when not listening', async () => {
    const { extendListening } = await loadStt()
    expect(extendListening()).toBe(false)
  })

  it('stops at the max listen time even while speaking', async () => {
    const { listenOnce } = await loadStt()
    const result = listenOnce({ pauseMs: 4000, maxMs: 5000 })
    for (let i = 0; i < 4; i++) {
      FakeRecognition.last.say('word ')
      vi.advanceTimersByTime(1000)
    }
    vi.advanceTimersByTime(1100)
    expect(FakeRecognition.last.stopped).toBe(true)
    await result
  })

  it('stops listening when the page goes to the background, and not while it stays visible', async () => {
    const { listenOnce } = await loadStt()
    const result = listenOnce({ pauseMs: 2500 })
    const outcome = result.then(() => 'resolved', error => error)
    FakeRecognition.last.say('Half a sentence')

    setVisibility('visible')
    expect(FakeRecognition.last.stopped).toBe(false)
    setVisibility('hidden')
    expect(FakeRecognition.last.stopped).toBe(true)
    // The caller can tell an interrupted listen from a finished one, and still gets the words so far
    const error = await outcome
    expect(error.message).toBe('interrupted')
    expect(error.heard).toBe('Half a sentence')
  })

  it('keeps the last unfinished words in what was heard when the page goes to the background', async () => {
    const { listenOnce } = await loadStt()
    const outcome = listenOnce({ pauseMs: 2500 }).then(() => 'resolved', error => error)
    FakeRecognition.last.say('I think ')
    FakeRecognition.last.sayInterim('it is better')

    setVisibility('hidden')
    const error = await outcome
    expect(error.message).toBe('interrupted')
    expect(error.heard).toBe('I think it is better')
  })

  it('keeps interim words when nothing was final yet', async () => {
    const { listenOnce } = await loadStt()
    const outcome = listenOnce({ pauseMs: 2500 }).then(() => 'resolved', error => error)
    FakeRecognition.last.sayInterim('  half a sentence ')

    setVisibility('hidden')
    expect((await outcome).heard).toBe('half a sentence')
  })

  it('does not add the unfinished words to a normal finish', async () => {
    const { listenOnce } = await loadStt()
    const result = listenOnce({ pauseMs: 100 })
    FakeRecognition.last.say('Done ')
    FakeRecognition.last.sayInterim('maybe')
    FakeRecognition.last.say('Done')
    vi.advanceTimersByTime(200)
    expect(await result).toBe('Done Done')
  })

  it('isInterrupted tells an interruption from other errors', async () => {
    const { isInterrupted } = await loadStt()
    expect(isInterrupted(new Error('interrupted'))).toBe(true)
    expect(isInterrupted(new Error('not-allowed'))).toBe(false)
    expect(isInterrupted(undefined)).toBe(false)
    expect(isInterrupted(null)).toBe(false)
  })

  it('does not start listening while the page is in the background', async () => {
    const { listenOnce } = await loadStt()
    FakeRecognition.last = null
    setVisibility('hidden')
    await expect(listenOnce()).rejects.toThrow('interrupted')
    expect(FakeRecognition.last).toBe(null)

    setVisibility('visible')
    const result = listenOnce({ pauseMs: 100 })
    FakeRecognition.last.say('Back')
    vi.advanceTimersByTime(200)
    expect(await result).toBe('Back')
  })
})

// Stand-in for the native plugin, like the iOS one: start() is refused while a session is
// active, and stop() keeps the session active until it resolves (after a delay, waiting for the
// final result); that session's "stopped" event comes after stop() resolves
const STOP_DELAY_MS = 20

function createNativePlugin() {
  const listeners = {}
  const emit = (name, event) => (listeners[name] || []).forEach(cb => cb(event))
  const plugin = {
    running: false,
    stopping: null,
    session: 0,
    permissionGate: null,
    checkPermissions: vi.fn(async () => {
      if (plugin.permissionGate) await plugin.permissionGate
      return { speechRecognition: 'granted' }
    }),
    requestPermissions: vi.fn(async () => ({ speechRecognition: 'granted' })),
    addListener: vi.fn(async (name, callback) => {
      (listeners[name] ||= []).push(callback)
      return { remove: () => { listeners[name] = listeners[name].filter(cb => cb !== callback) } }
    }),
    start: vi.fn(async () => {
      if (plugin.running) throw new Error('Speech recognition is already running.')
      plugin.running = true
      plugin.session++
      emit('listeningState', { state: 'started', sessionId: plugin.session, status: 'started' })
    }),
    stop: vi.fn(() => {
      if (!plugin.running) return Promise.resolve()
      if (plugin.stopping) return plugin.stopping
      const sessionId = plugin.session
      plugin.stopping = new Promise(resolve => setTimeout(() => {
        plugin.running = false
        plugin.stopping = null
        resolve()
        setTimeout(() => emit('listeningState', { state: 'stopped', sessionId, status: 'stopped' }), 0)
      }, STOP_DELAY_MS))
      return plugin.stopping
    }),
    say: (text) => emit('partialResults', { matches: [text] }),
    emit,
  }
  return plugin
}

const settle = () => new Promise(resolve => setTimeout(resolve, 0))

// The page going to the background (the iOS app does not keep the mic open there) and coming back
afterEach(resetVisibility)

describe('stt (native)', () => {
  let plugin
  beforeEach(() => {
    mocks.native = true
    plugin = createNativePlugin()
    for (const key of Object.keys(mocks.plugin)) delete mocks.plugin[key]
    Object.assign(mocks.plugin, plugin)
  })
  afterEach(() => {
    mocks.native = false
  })

  async function loadNativeStt() {
    return importFreshStt()
  }

  it('finishes the running listen before starting a new one', async () => {
    const { listenOnce, stopListening } = await loadNativeStt()
    const first = listenOnce()
    await settle()
    plugin.say('first words')

    const second = listenOnce()
    expect(await first).toBe('first words')
    await vi.waitFor(() => expect(plugin.start).toHaveBeenCalledTimes(2))
    expect(plugin.running).toBe(true)

    // The new listen still has its stop control
    plugin.say('second words')
    stopListening()
    expect(await second).toBe('second words')
    expect(plugin.running).toBe(false)
  })

  it('does not start when stopped during the permission check', async () => {
    const { listenOnce, stopListening } = await loadNativeStt()
    let grant
    plugin.permissionGate = new Promise(resolve => { grant = resolve })
    const result = listenOnce()
    stopListening()
    grant()
    expect(await result).toBe('')
    expect(plugin.start).not.toHaveBeenCalled()
  })

  it("an older listen's cleanup keeps the newer listen's stop control", async () => {
    const { listenOnce, stopListening } = await loadNativeStt()
    const first = listenOnce()
    await settle()

    // The newer listen waits on permissions while the older one is cleaned up
    let grant
    plugin.permissionGate = new Promise(resolve => { grant = resolve })
    const second = listenOnce()
    expect(await first).toBe('')
    stopListening()
    grant()
    expect(await second).toBe('')
    expect(plugin.start).toHaveBeenCalledTimes(1)
  })

  it("ignores a previous session's late \"stopped\" and ends on its own", async () => {
    const { listenOnce, stopListening } = await loadNativeStt()
    const first = listenOnce()
    await settle()
    stopListening()
    expect(await first).toBe('')

    // Session 1's "stopped" is still on its way when the next listen starts
    const second = listenOnce()
    await vi.waitFor(() => expect(plugin.start).toHaveBeenCalledTimes(2))
    plugin.say('still here')

    let settled = false
    second.then(() => { settled = true })
    plugin.emit('listeningState', { state: 'stopped', sessionId: 1, status: 'stopped' })
    await settle()
    expect(settled).toBe(false)

    // The recognizer ending session 2 by itself does end this listen
    plugin.emit('listeningState', { state: 'stopped', sessionId: 2, status: 'stopped' })
    expect(await second).toBe('still here')
  })

  it('a listen started right after stopListening waits for the stop to finish', async () => {
    const { listenOnce, stopListening } = await loadNativeStt()
    const first = listenOnce()
    await vi.waitFor(() => expect(plugin.start).toHaveBeenCalledTimes(1))
    plugin.say('first words')

    stopListening()
    const second = listenOnce()
    expect(await first).toBe('first words')
    await vi.waitFor(() => expect(plugin.start).toHaveBeenCalledTimes(2))
    expect(plugin.running).toBe(true)

    plugin.say('second words')
    stopListening()
    expect(await second).toBe('second words')
    expect(plugin.running).toBe(false)
  })

  it('does not wait forever when the plugin never resolves stop()', async () => {
    const { listenOnce, stopListening, NATIVE_STOP_TIMEOUT_MS } = await loadNativeStt()
    mocks.plugin.stop = vi.fn(() => {
      plugin.running = false // the session ends, but the call never answers
      return new Promise(() => {})
    })
    const first = listenOnce()
    await vi.waitFor(() => expect(plugin.start).toHaveBeenCalledTimes(1))
    plugin.say('first words')

    stopListening()
    const second = listenOnce()
    expect(await first).toBe('first words')
    await vi.waitFor(() => expect(plugin.start).toHaveBeenCalledTimes(2), { timeout: NATIVE_STOP_TIMEOUT_MS + 1000 })
  }, 10000)

  it('stops the plugin when the page goes to the background and does not start again on return', async () => {
    const { listenOnce } = await loadNativeStt()
    const result = listenOnce()
    await vi.waitFor(() => expect(plugin.start).toHaveBeenCalledTimes(1))
    plugin.say('half a sentence')

    setVisibility('visible')
    expect(plugin.stop).not.toHaveBeenCalled()
    setVisibility('hidden')
    const error = await result.catch(e => e)
    expect(error.message).toBe('interrupted')
    expect(error.heard).toBe('half a sentence')
    expect(plugin.stop).toHaveBeenCalledTimes(1)
    expect(plugin.running).toBe(false)

    setVisibility('visible')
    await settle()
    expect(plugin.start).toHaveBeenCalledTimes(1)
  })

  it('does not start the plugin while the page is in the background', async () => {
    const { listenOnce } = await loadNativeStt()
    setVisibility('hidden')
    await expect(listenOnce()).rejects.toThrow('interrupted')
    expect(plugin.start).not.toHaveBeenCalled()
    expect(plugin.checkPermissions).not.toHaveBeenCalled()
  })

  it('an interrupt during the permission check ends the listen as interrupted without starting', async () => {
    let allow
    plugin.permissionGate = new Promise(resolve => { allow = resolve })
    const { listenOnce } = await loadNativeStt()
    const outcome = listenOnce().then(() => 'resolved', e => e)
    await vi.waitFor(() => expect(plugin.checkPermissions).toHaveBeenCalled())
    setVisibility('hidden')
    allow()
    expect((await outcome).message).toBe('interrupted')
    expect(plugin.start).not.toHaveBeenCalled()
  })

  it('going to the background while the previous listen is closing asks for no permission', async () => {
    const { listenOnce } = await loadNativeStt()
    const first = listenOnce()
    await settle()
    expect(plugin.checkPermissions).toHaveBeenCalledTimes(1)

    // The second listen waits for the first one's session to close; the app goes to the background meanwhile
    const second = listenOnce().then(() => 'resolved', e => e)
    setVisibility('hidden')
    expect(await first).toBe('')
    expect((await second).message).toBe('interrupted')
    expect(plugin.checkPermissions).toHaveBeenCalledTimes(1)
    expect(plugin.requestPermissions).not.toHaveBeenCalled()
    expect(plugin.start).toHaveBeenCalledTimes(1)
  })
})
