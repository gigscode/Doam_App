import type { KeyboardEvent } from 'react'

/**
 * Enter confirms an IME composition in CJK input methods instead of submitting,
 * and Safari desktop can report the final composition keydown as keyCode 229.
 */
export function isImeEnter(event: KeyboardEvent) {
  return event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)
}
