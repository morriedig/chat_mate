<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { playTTS, stopTTS, isTTSAvailable } from '../../utils/tts'
import { listenOnce, stopListening, extendListening, isSTTAvailable, isInterrupted } from '../../utils/stt'
import { useVoiceSettings } from '../../composables/useVoiceSettings'
import SpeechRescue from './SpeechRescue.vue'
import { TARGET_LANG_TAG } from '../../edition'

const { t } = useI18n()
const { pauseMs, setPauseMs, PAUSE_CHOICES } = useVoiceSettings()

const props = defineProps({
  // Latest assistant reply; a change means the friend just answered
  lastReply: {
    type: String,
    default: ''
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  language: {
    type: String,
    default: 'en'
  },
  showText: {
    type: Boolean,
    default: false
  },
  // Friend's name for "Emma is speaking / replying"
  friendName: {
    type: String,
    default: ''
  },
  // { messages, task, patterns, level, language, nativeLanguage, sessionType }; null hides "I'm stuck"
  rescueContext: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['send', 'exit', 'update:showText'])

// 'ready' (waiting for the first tap) → 'speaking' → 'listening' → 'thinking' → 'speaking' …
const status = ref('ready')
const heard = ref('')
const notice = ref('')
const relaxed = ref(false)
const canListen = isSTTAvailable()
const canSpeak = isTTSAvailable()
let stopped = false
const extended = ref(false)
const rescueRef = ref(null)
// While the rescue sheet is open, nothing heard is sent; the user answers with the mic afterwards
let pausedForRescue = false
// The app went to the background (the page turned hidden): the loop is over until the user taps again. Coming back does not resume it, and a
// reply that arrives meanwhile is not spoken
let interrupted = false
// A reply arrived while interrupted (background since the user last spoke): never read out, announced instead (onVisible)
let replyMissed = false

// "I'm still thinking": hold the turn open a little longer
function stillThinking() {
  if (status.value === 'listening' && extendListening()) extended.value = true
}

// Cycle through the pause lengths that end your turn
function cyclePause() {
  const next = PAUSE_CHOICES[(PAUSE_CHOICES.indexOf(pauseMs.value) + 1) % PAUSE_CHOICES.length]
  setPauseMs(next)
}

async function speak(text) {
  if (!text || !canSpeak) return
  status.value = 'speaking'
  try {
    await playTTS(text, props.language, relaxed.value ? 'relaxed' : 'normal')
  } catch {
    // Speech failed or was interrupted; carry on to listening
  }
}

async function listen() {
  if (stopped) return
  if (!canListen) {
    status.value = 'idle'
    notice.value = t('voiceChat.noMic')
    return
  }
  notice.value = ''
  heard.value = ''
  extended.value = false
  status.value = 'listening'
  try {
    const text = await listenOnce({ language: props.language, onInterim: s => { heard.value = s } })
    if (stopped) return
    if (interrupted || pausedForRescue) {
      heard.value = ''
      status.value = 'idle'
      return
    }
    if (text) {
      heard.value = text
      status.value = 'thinking'
      emit('send', text)
    } else {
      status.value = 'idle'
      notice.value = t('voiceChat.didntHear')
    }
  } catch (e) {
    status.value = 'idle'
    // The app went to the background (stt.js stopped the listen): not a mic failure, and the half sentence is not an answer
    if (isInterrupted(e)) {
      heard.value = ''
      return
    }
    notice.value = e.message === 'not-allowed' ? t('voiceChat.micBlocked') : t('voiceChat.tapToTalk')
  }
}

// One turn: the friend speaks, then it's the user's turn to answer
async function friendTurn() {
  replyMissed = false
  notice.value = ''
  await speak(props.lastReply)
  if (!stopped && !pausedForRescue && !interrupted) await listen()
}

// First tap also unlocks audio playback on iOS
function start() {
  stopped = false
  interrupted = false
  friendTurn()
}

function handleMic() {
  if (status.value === 'listening') {
    stopListening()
  } else if (status.value === 'speaking') {
    stopTTS()
  } else if (status.value !== 'thinking') {
    interrupted = false
    replyMissed = false
    listen()
  }
}

// "I'm stuck": stop talking and listening, then open the hint sheet
function openRescue() {
  pausedForRescue = true
  replyMissed = false
  stopTTS()
  stopListening()
  if (status.value !== 'thinking') status.value = 'idle'
  notice.value = ''
  rescueRef.value?.open()
}

function onRescueClose() {
  pausedForRescue = false
}

function replay() {
  interrupted = false
  stopListening()
  friendTurn()
}

function exit() {
  stopped = true
  stopTTS()
  stopListening()
  emit('exit')
}

// Back to the foreground: announce a reply missed while away. To the background: stop talking now and start no turn there
function onVisibilityChange() {
  if (document.visibilityState === 'visible') {
    onVisible()
    return
  }
  if (document.visibilityState !== 'hidden') return
  // stt.js stops the listening itself; this only settles the bar's own state
  interrupted = true
  stopTTS()
  // Still waiting for the reply: stay thinking, so the mic stays off until it arrives (then it is not read out)
  if (status.value !== 'ready' && status.value !== 'thinking') status.value = 'idle'
  notice.value = ''
}
// If a reply arrived since the app went away (replyMissed), say so instead of reading it out.
// Called on the way back to the foreground, and when such a reply lands with the app already back
function onVisible() {
  if (!replyMissed) return
  if (status.value === 'thinking') status.value = 'idle'
  notice.value = t('voiceChat.friendReplied', { name: props.friendName, replay: t('voiceChat.replay') })
}
document.addEventListener('visibilitychange', onVisibilityChange)

// A new reply: read it out and listen, unless the app was in the background since the user last spoke.
// Then it is never read out (replyMissed); if the app is already back in the foreground, say so now.
watch(() => props.lastReply, (reply, previous) => {
  if (!reply || reply === previous || status.value === 'ready' || stopped) return
  if (!interrupted) {
    friendTurn()
    return
  }
  replyMissed = true
  if (document.visibilityState === 'visible') onVisible()
})

watch(() => props.isLoading, (loading) => {
  if (loading && status.value !== 'ready') status.value = 'thinking'
  // The reply came while the app was away: it is not read out; the bar waits for a tap (with the friend-replied notice)
  if (!loading && interrupted && status.value === 'thinking') status.value = 'idle'
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
  stopped = true
  stopTTS()
  stopListening()
})
</script>

<template>
  <div class="voice-bar z-10 shrink-0 border-t border-hairline bg-surface px-4 pt-4 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6">
    <div class="mx-auto flex max-w-md flex-col items-center gap-3">
      <SpeechRescue
        v-if="rescueContext"
        ref="rescueRef"
        class="w-full"
        :context="rescueContext"
        @close="onRescueClose"
      />
      <!-- Status sentence is the hero; the live transcript replaces it while you talk -->
      <p
        class="voice-status flex min-h-7 max-w-full items-center justify-center gap-2 break-words text-center"
        :class="heard && status !== 'speaking' ? 'text-body text-ink' : 'text-title font-medium text-ink'"
        role="status"
        aria-live="polite"
      >
        <span v-if="status === 'listening'" class="size-2 shrink-0 rounded-full bg-error" aria-hidden="true"></span>
        <span v-if="status === 'ready'" class="text-body font-normal text-ink-secondary">{{ t('voiceChat.readyHint') }}</span>
        <template v-else-if="status === 'speaking'">{{ t('voiceChat.speaking', { name: friendName }) }}</template>
        <span v-else-if="(status === 'listening' || status === 'thinking') && heard" class="voice-heard" :lang="TARGET_LANG_TAG">{{ heard }}</span>
        <template v-else-if="status === 'listening'">{{ t('voiceChat.listening') }}</template>
        <template v-else-if="status === 'thinking'">{{ t('voiceChat.thinking', { name: friendName }) }}</template>
        <span v-else class="text-body font-normal text-ink-secondary">{{ notice || t('voiceChat.tapToTalk') }}</span>
      </p>

      <div class="flex w-full items-center justify-center gap-6">
        <button
          type="button"
          @click="replay"
          :disabled="status === 'ready' || isLoading"
          class="voice-replay flex min-h-11 min-w-11 flex-col items-center justify-center rounded-[10px] px-1 text-meta text-ink-secondary disabled:opacity-40"
        >
          <span class="material-symbols-outlined" aria-hidden="true">replay</span>
          {{ t('voiceChat.replay') }}
        </button>

        <button
          v-if="status === 'ready'"
          type="button"
          @click="start"
          class="voice-start flex h-16 items-center gap-2 rounded-[14px] bg-accent px-5 text-body font-semibold text-on-accent active:bg-accent-pressed"
        >
          <span class="material-symbols-outlined" aria-hidden="true">headphones</span>
          {{ t('voiceChat.start') }}
        </button>
        <button
          v-else
          type="button"
          @click="handleMic"
          :disabled="status === 'thinking'"
          class="voice-mic flex size-16 items-center justify-center rounded-[14px] disabled:opacity-55"
          :class="status === 'listening' ? 'is-listening border border-error/30 bg-error-soft text-error' : 'bg-accent text-on-accent active:bg-accent-pressed'"
          :aria-label="t('voiceChat.mic')"
        >
          <span class="material-symbols-outlined !text-[28px]" aria-hidden="true">{{ status === 'speaking' ? 'volume_up' : status === 'listening' ? 'stop' : 'mic' }}</span>
        </button>

        <button
          type="button"
          @click="emit('update:showText', !showText)"
          :aria-pressed="showText"
          class="voice-text flex min-h-11 min-w-11 flex-col items-center justify-center rounded-[10px] px-1 text-meta"
          :class="showText ? 'text-accent' : 'text-ink-secondary'"
        >
          <span class="material-symbols-outlined" aria-hidden="true">{{ showText ? 'visibility' : 'visibility_off' }}</span>
          {{ t('voiceChat.text') }}
        </button>
      </div>

      <div
        v-if="status === 'listening' || (rescueContext && status !== 'ready' && status !== 'thinking')"
        class="flex w-full flex-wrap items-center justify-center gap-2"
      >
        <button
          v-if="status === 'listening'"
          type="button"
          @click="stillThinking"
          class="still-thinking min-h-11 rounded-[10px] border px-4 text-body font-medium"
          :class="extended ? 'border-accent/30 bg-accent-soft text-accent' : 'border-hairline bg-surface-raised text-ink'"
        >{{ extended ? t('voiceChat.takeYourTime') : t('voiceChat.stillThinking') }}</button>
        <button
          v-if="rescueContext && status !== 'ready' && status !== 'thinking'"
          type="button"
          @click="openRescue"
          :disabled="isLoading"
          class="rescue-trigger inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-hairline bg-surface-raised px-4 text-body font-medium text-ink disabled:opacity-55"
        >
          <span class="material-symbols-outlined !text-[18px] text-ink-secondary" aria-hidden="true">support</span>
          {{ t('rescue.button') }}
        </button>
      </div>

      <!-- One metadata row: pause length · slower · back to typing -->
      <div class="flex w-full flex-wrap items-center justify-center text-meta text-ink-muted">
        <button type="button" @click="cyclePause" class="pause-length min-h-11 rounded-[10px] px-2 tabular-nums" :aria-label="t('voiceChat.pauseHint')">
          {{ t('voiceChat.pauseLength', { sec: pauseMs / 1000 }) }}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" @click="relaxed = !relaxed" :aria-pressed="relaxed" class="voice-slower min-h-11 rounded-[10px] px-2" :class="relaxed ? 'font-medium text-accent' : ''">
          {{ t('voiceChat.slower') }}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" @click="exit" class="voice-exit min-h-11 rounded-[10px] px-2">{{ t('voiceChat.exit') }}</button>
      </div>
    </div>
  </div>
</template>
