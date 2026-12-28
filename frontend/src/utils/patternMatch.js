// Offline check of whether a sentence uses a daily pattern (its `match` substrings).
// Plain module (no vue, no import.meta.env) so node scripts can import it too:
// useSentenceCheck.js re-exports usesPattern, scripts/check-daily.mjs checks every example with it.

const CONTRACTIONS = [
  [/\bi would\b/g, "i'd"],
  [/\bi am\b/g, "i'm"],
  [/\bi have\b/g, "i've"],
  [/\bdo not\b/g, "don't"],
  [/\bdoes not\b/g, "doesn't"],
  [/\blet us\b/g, "let's"],
  [/\bthank you\b/g, 'thanks'],
]

// Lowercase, straighten curly apostrophes (iOS keyboards) and contract common forms
// ("I would" → "I'd", "do not" → "don't" ...), so either way of writing counts
function normalize(text) {
  let out = text.toLowerCase().replace(/[’‘]/g, "'")
  for (const [pattern, contracted] of CONTRACTIONS) out = out.replace(pattern, contracted)
  return out
}

/**
 * Whether a sentence contains every `match` substring of a pattern.
 * Used offline and as a fallback when the AI check is unavailable.
 */
export function usesPattern(sentence, match = []) {
  const text = normalize(sentence)
  return match.length > 0 && match.every(part => text.includes(normalize(part)))
}
