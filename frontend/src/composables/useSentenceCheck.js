import { ref } from 'vue'
import { getAuthToken, requestAuthToken, clearAuthToken } from './useChatApi'
import { IS_ZH, TARGET_LANG } from '../edition'

const API_URL = import.meta.env.VITE_API_URL || ''

// The Chinese edition asks for Chinese feedback; the English request stays as it was (no field, server default 'en')
const DEFAULT_LANGUAGE = IS_ZH ? TARGET_LANG : undefined

function getClientId() {
  let clientId = localStorage.getItem('chatmate_clientId')
  if (!clientId) {
    clientId = 'client_' + Math.random().toString(36).substring(2) + Date.now().toString(36)
    localStorage.setItem('chatmate_clientId', clientId)
  }
  return clientId
}

function getCheckUrl() {
  if (API_URL.includes('script.google.com')) return API_URL
  return API_URL.replace(/\/chat$/, '') + '/sentence-check'
}

// The offline pattern check lives in a plain module (node scripts use it too); re-exported for the app
export { usesPattern } from '../utils/patternMatch.js'

export function useSentenceCheck() {
  const isChecking = ref(false)

  /**
   * Ask the AI friend to check one practice sentence.
   * Returns { usedPattern, isNatural, corrected, comment, better } or null when unavailable.
   */
  async function checkSentence({ sentence, pattern, meaning, task, level, nativeLanguage, language = DEFAULT_LANGUAGE }) {
    if (!API_URL) return null
    isChecking.value = true
    try {
      const requestBody = {
        action: 'sentence-check',
        sentence,
        pattern,
        meaning,
        task,
        level,
        nativeLanguage,
        language,
        clientId: getClientId(),
        origin: window.location.origin,
        authToken: await getAuthToken(),
      }
      const post = () => fetch(getCheckUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(requestBody),
        redirect: 'follow',
      }).then(r => r.json())

      let data = await post()
      if (!data.success && data.isTokenError) {
        clearAuthToken()
        const newToken = await requestAuthToken()
        if (newToken) {
          requestBody.authToken = newToken
          data = await post()
        }
      }
      return data.success ? data.check : null
    } catch {
      return null
    } finally {
      isChecking.value = false
    }
  }

  return { isChecking, checkSentence }
}
