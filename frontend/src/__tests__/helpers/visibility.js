// The page going to the background (the iOS app) and coming back: sets document.visibilityState and fires visibilitychange.
// Call resetVisibility() in afterEach.
export function setVisibility(state) {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
  document.dispatchEvent(new Event('visibilitychange'))
}

export function resetVisibility() {
  delete document.visibilityState
}
