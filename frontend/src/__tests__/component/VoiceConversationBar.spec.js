import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import VoiceConversationBar from '../../components/chat/VoiceConversationBar.vue'
import ChatMessage from '../../components/chat/ChatMessage.vue'
import { setVisibility, resetVisibility } from '../helpers/visibility'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key, params) => (params ? `${key} ${JSON.stringify(params)}` : key) })
}))

const playTTS = vi.fn(() => Promise.resolve())
vi.mock('../../utils/tts', () => ({
  playTTS: (...args) => playTTS(...args),
  stopTTS: (...args) => stopTTS(...args),
  isTTSAvailable: () => true,
}))

let nextHeard = 'I think working from home is better.'
const listenOnce = vi.fn(() => Promise.resolve(nextHeard))
const extendListening = vi.fn(() => true)
const stopListening = vi.fn()
const stopTTS = vi.fn()
vi.mock('../../utils/stt', async () => ({
  isInterrupted: (await import('../helpers/webSpeech')).isInterrupted,
  listenOnce: (...args) => listenOnce(...args),
  stopListening: (...args) => stopListening(...args),
  extendListening: (...args) => extendListening(...args),
  isSTTAvailable: () => true,
}))

describe('VoiceConversationBar', () => {
  beforeEach(() => {
    playTTS.mockClear()
    listenOnce.mockClear()
    nextHeard = 'I think working from home is better.'
  })

  const mountBar = (props = {}) => mount(VoiceConversationBar, {
    props: { lastReply: 'What do you think about working from home?', ...props },
  })

  it('waits for a tap before speaking', () => {
    mountBar()
    expect(playTTS).not.toHaveBeenCalled()
  })

  it('speaks the reply, listens, and sends what it heard', async () => {
    const wrapper = mountBar()

    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()

    expect(playTTS).toHaveBeenCalledWith('What do you think about working from home?', 'en', 'normal')
    expect(listenOnce).toHaveBeenCalled()
    expect(wrapper.emitted('send')).toEqual([['I think working from home is better.']])
  })

  it('speaks each new reply and listens again', async () => {
    const wrapper = mountBar()
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()

    await wrapper.setProps({ lastReply: 'Why is that?' })
    await flushPromises()

    expect(playTTS).toHaveBeenLastCalledWith('Why is that?', 'en', 'normal')
    expect(listenOnce).toHaveBeenCalledTimes(2)
  })

  it('does not send when nothing was heard', async () => {
    nextHeard = ''
    const wrapper = mountBar()

    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()

    expect(wrapper.emitted('send')).toBeUndefined()
    expect(wrapper.text()).toContain('voiceChat.didntHear')
  })
})

describe('VoiceConversationBar in the background', () => {
  beforeEach(() => {
    nextHeard = ''
    playTTS.mockClear()
    listenOnce.mockClear()
    stopListening.mockClear()
    stopTTS.mockClear()
  })
  afterEach(resetVisibility)

  it('sends nothing when the listen is interrupted by the app going to the background, and does not listen again on return', async () => {
    let interrupt
    listenOnce.mockImplementationOnce(() => new Promise((resolve, reject) => { interrupt = reject }))
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    expect(wrapper.find('.voice-mic.is-listening').exists()).toBe(true)

    setVisibility('hidden')
    // stt.js is the one place that stops the listening; the bar only settles its own state
    expect(stopListening).not.toHaveBeenCalled()
    // The listen ends with 'interrupted' and what was heard so far: it is not sent, and it is not a mic failure
    interrupt(Object.assign(new Error('interrupted'), { heard: 'half a sentence' }))
    await flushPromises()
    expect(wrapper.emitted('send')).toBeUndefined()
    expect(wrapper.find('.voice-mic.is-listening').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('voiceChat.micBlocked')

    setVisibility('visible')
    await flushPromises()
    expect(listenOnce).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.voice-mic.is-listening').exists()).toBe(false)
  })

  it('stays thinking when the app goes to the background while waiting for the reply, and does not read the reply out', async () => {
    nextHeard = 'I like it.'
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    expect(wrapper.emitted('send')).toHaveLength(1)
    await wrapper.setProps({ isLoading: true })
    expect(wrapper.find('button.voice-mic').attributes('disabled')).toBeDefined()

    setVisibility('hidden')
    await flushPromises()
    setVisibility('visible')
    await flushPromises()
    // Back in the foreground, the reply is still on its way: nothing to tap yet
    expect(wrapper.find('button.voice-mic').attributes('disabled')).toBeDefined()

    await wrapper.setProps({ isLoading: false, lastReply: 'Why is that?' })
    await flushPromises()
    expect(playTTS).toHaveBeenCalledTimes(1)
    expect(listenOnce).toHaveBeenCalledTimes(1)
    expect(wrapper.find('button.voice-mic').attributes('disabled')).toBeUndefined()
  })

  it('does not speak or listen for a reply that arrives in the background, and the mic works again after a tap', async () => {
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    expect(listenOnce).toHaveBeenCalledTimes(1)

    setVisibility('hidden')
    await wrapper.setProps({ lastReply: 'Why is that?' })
    await flushPromises()
    expect(playTTS).toHaveBeenCalledTimes(1)
    expect(listenOnce).toHaveBeenCalledTimes(1)

    setVisibility('visible')
    await wrapper.find('button.voice-mic').trigger('click')
    await flushPromises()
    expect(listenOnce).toHaveBeenCalledTimes(2)
  })

  it('tells the user the friend replied when they come back, and replay reads that reply out', async () => {
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!', friendName: 'Emma' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()

    setVisibility('hidden')
    await wrapper.setProps({ lastReply: 'Why is that?' })
    await flushPromises()
    // Nothing is said in the background, and no notice is shown there yet
    expect(playTTS).toHaveBeenCalledTimes(1)

    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).toContain('voiceChat.friendReplied')
    expect(wrapper.find('.voice-status').text()).toContain('Emma')
    expect(wrapper.find('.voice-status').text()).toContain('"replay":"voiceChat.replay"')

    await wrapper.find('button.voice-replay').trigger('click')
    await flushPromises()
    expect(playTTS).toHaveBeenLastCalledWith('Why is that?', 'en', 'normal')
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.friendReplied')
  })

  it('shows the friend-replied notice when the reply arrives after the user left while it was thinking, and clears it on the mic', async () => {
    nextHeard = 'I like it.'
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!', friendName: 'Emma' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    await wrapper.setProps({ isLoading: true })

    setVisibility('hidden')
    await wrapper.setProps({ isLoading: false, lastReply: 'Why is that?' })
    await flushPromises()
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).toContain('voiceChat.friendReplied')

    await wrapper.find('button.voice-mic').trigger('click')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.friendReplied')
    expect(listenOnce).toHaveBeenCalledTimes(2)
  })

  it('shows the friend-replied notice at once when the reply arrives in the foreground after a background trip while thinking, without reading it out', async () => {
    nextHeard = 'I like it.'
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!', friendName: 'Emma' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    await wrapper.setProps({ isLoading: true })

    setVisibility('hidden')
    await flushPromises()
    setVisibility('visible')
    await flushPromises()
    expect(playTTS).toHaveBeenCalledTimes(1)

    await wrapper.setProps({ isLoading: false, lastReply: 'Why is that?' })
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).toContain('voiceChat.friendReplied')
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.tapToTalk')
    expect(wrapper.find('button.voice-replay').attributes('disabled')).toBeUndefined()
    expect(playTTS).toHaveBeenCalledTimes(1)
    expect(listenOnce).toHaveBeenCalledTimes(1)
  })

  it('clears the friend-replied notice when the rescue panel opens', async () => {
    const wrapper = mount(VoiceConversationBar, {
      props: { lastReply: 'Hi!', friendName: 'Emma', rescueContext: { title: 'x', goal: 'y' } },
    })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    setVisibility('hidden')
    await wrapper.setProps({ lastReply: 'Why is that?' })
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).toContain('voiceChat.friendReplied')

    await wrapper.find('button.rescue-trigger').trigger('click')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.friendReplied')
    setVisibility('hidden')
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.friendReplied')
  })

  it('does not bring the friend-replied notice back after the mic starts a new turn and the user leaves and returns', async () => {
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!', friendName: 'Emma' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    setVisibility('hidden')
    await wrapper.setProps({ lastReply: 'Why is that?' })
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).toContain('voiceChat.friendReplied')

    listenOnce.mockImplementationOnce(() => new Promise(() => {}))
    await wrapper.find('button.voice-mic').trigger('click')
    await flushPromises()
    setVisibility('hidden')
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.friendReplied')
  })

  it('keeps the plain prompt when no reply came while in the background', async () => {
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!', friendName: 'Emma' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()

    setVisibility('hidden')
    await flushPromises()
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.friendReplied')
    expect(wrapper.find('.voice-status').text()).toContain('voiceChat.tapToTalk')
  })

  it('does not bring the friend-replied notice back after a replay when the user leaves and returns again', async () => {
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!', friendName: 'Emma' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    setVisibility('hidden')
    await wrapper.setProps({ lastReply: 'Why is that?' })
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).toContain('voiceChat.friendReplied')

    // Already seen: going away and back again with nothing new does not bring it back after a replay
    await wrapper.find('button.voice-replay').trigger('click')
    await flushPromises()
    setVisibility('hidden')
    setVisibility('visible')
    await flushPromises()
    expect(wrapper.find('.voice-status').text()).not.toContain('voiceChat.friendReplied')
  })

  it('stops speaking when the app goes to the background and does not go on to listen', async () => {
    let endSpeech
    playTTS.mockImplementationOnce(() => new Promise(resolve => { endSpeech = resolve }))
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!' } })
    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()

    setVisibility('hidden')
    expect(stopTTS).toHaveBeenCalled()
    endSpeech()
    await flushPromises()
    expect(listenOnce).not.toHaveBeenCalled()
  })
})

describe('VoiceConversationBar pauses', () => {
  beforeEach(() => {
    localStorage.clear()
    extendListening.mockClear()
  })

  it('offers "still thinking" while listening and keeps the turn open', async () => {
    let finish
    listenOnce.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!' } })
    expect(wrapper.find('.still-thinking').exists()).toBe(false)

    await wrapper.find('button.voice-start').trigger('click')
    await flushPromises()
    // Listening: static dot + "your turn", no pulse
    expect(wrapper.find('.voice-mic.is-listening').exists()).toBe(true)
    expect(wrapper.find('.animate-pulse').exists()).toBe(false)
    await wrapper.find('.still-thinking').trigger('click')

    expect(extendListening).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.still-thinking').text()).toBe('voiceChat.takeYourTime')
    finish('')
    await flushPromises()
    expect(wrapper.find('.still-thinking').exists()).toBe(false)
  })

  it('cycles the pause length and remembers it', async () => {
    const wrapper = mount(VoiceConversationBar, { props: { lastReply: 'Hi!' } })
    await wrapper.find('.pause-length').trigger('click')
    expect(localStorage.getItem('chatmate_voice_pause_ms')).toBe('4000')
    await wrapper.find('.pause-length').trigger('click')
    expect(localStorage.getItem('chatmate_voice_pause_ms')).toBe('1500')
  })
})

describe('ChatMessage hideText', () => {
  const character = { name: 'Emma', avatar: '👩‍🎨' }

  it('hides the reply behind text bars until tapped', async () => {
    const wrapper = mount(ChatMessage, {
      props: { message: { role: 'assistant', content: 'Hello there' }, character, hideText: true },
    })

    // Never blurred readable text: the words are not in the DOM at all
    expect(wrapper.text()).not.toContain('Hello there')
    expect(wrapper.find('[class*="blur"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('voiceChat.listenFirst')
    await wrapper.find('button.hidden-reply').trigger('click')
    expect(wrapper.emitted('reveal')).toHaveLength(1)
  })

  it('shows the reply normally by default', () => {
    const wrapper = mount(ChatMessage, {
      props: { message: { role: 'assistant', content: 'Hello there' }, character },
    })

    expect(wrapper.find('.hidden-reply').exists()).toBe(false)
    expect(wrapper.text()).toContain('Hello there')
  })
})
