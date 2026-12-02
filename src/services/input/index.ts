import type { BindTypingInput } from '../../contracts'

const blockedInput = /^(insertFrom(?:Paste|Drop)|insert(?:LineBreak|Paragraph))/
const compositionInput = /Composition/
// ViKey inserts one of these before its Backspace-and-replace sequence.
const rewriteMarkers = /[\u200c\u202f]/gu
const rewriteIdleMs = 80

export const bindTypingInput: BindTypingInput = (
  element,
  session,
  studyLanguage,
) => {
  const { config, id } = session.getSnapshot()
  // Vietnamese keyboards can rewrite a vowel through separate delete and
  // insert events. Both events must use the browser's selection.
  const language = config.mode === 'test' ? config.language : studyLanguage
  const nativeWordEditing = language === 'vi'
  let sessionId = id
  let composing = false
  // An OS composition can finish after the controller has reset or expired.
  let discardedComposition = false
  let discardedTail: string | null = null
  let editFromEnd: boolean | undefined
  let rewriteTimer: ReturnType<typeof setTimeout> | undefined

  function clearRewrite() {
    if (rewriteTimer !== undefined) clearTimeout(rewriteTimer)
    rewriteTimer = undefined
  }

  function waitForReplacement() {
    clearRewrite()
    rewriteTimer = setTimeout(commit, rewriteIdleMs)
  }

  function caretAtEnd() {
    const end = element.value.length
    return element.selectionStart === end && element.selectionEnd === end
  }

  function selectedInCurrentWord() {
    return (
      element.selectionStart !== element.selectionEnd &&
      element.selectionStart > element.value.lastIndexOf(' ')
    )
  }

  function moveCaretToEnd() {
    if (!caretAtEnd()) {
      const end = element.value.length
      element.setSelectionRange(end, end)
    }
  }

  function sync() {
    const snapshot = session.getSnapshot()
    if (snapshot.id !== sessionId || snapshot.phase === 'finished') {
      sessionId = snapshot.id
      discardedComposition ||= composing
      composing = false
      editFromEnd = undefined
      clearRewrite()
    }
    if (
      !composing &&
      rewriteTimer === undefined &&
      element.value.normalize('NFC') !== snapshot.committed
    ) {
      element.value = snapshot.committed
    }
  }

  function startComposition() {
    if (rewriteTimer !== undefined) commit()
    if (session.getSnapshot().phase === 'finished') return
    editFromEnd = undefined
    discardedTail = null
    composing = nativeWordEditing || caretAtEnd() || selectedInCurrentWord()
    discardedComposition = !composing
  }

  function updateComposition() {
    if (composing)
      session.dispatch({ type: 'composition', value: element.value })
  }

  function endComposition(event: CompositionEvent) {
    if (discardedComposition) {
      // Some browsers follow compositionend with a final, ordinary input.
      discardedComposition = false
      discardedTail = event.data
      sync()
      moveCaretToEnd()
      return
    }
    if (!composing) return
    composing = false
    commit()
  }

  function commit() {
    clearRewrite()
    const value = nativeWordEditing
      ? element.value.replace(rewriteMarkers, '')
      : element.value
    session.dispatch({ type: 'commit', value })
    sync()
    if (!nativeWordEditing) moveCaretToEnd()
  }

  function isDiscardedInput(event: InputEvent) {
    return (
      (discardedComposition &&
        (event.isComposing || compositionInput.test(event.inputType))) ||
      (discardedTail !== null &&
        (compositionInput.test(event.inputType) ||
          event.data === discardedTail))
    )
  }

  function onInput(event: Event) {
    const input = event as InputEvent
    const nativeReplacement =
      input.inputType === 'insertReplacementText' || input.isComposing
    const fromEnd = editFromEnd ?? (caretAtEnd() || nativeReplacement)
    editFromEnd = undefined
    if (blockedInput.test(input.inputType) || isDiscardedInput(input)) {
      discardedTail = null
      sync()
      return
    }
    discardedTail = null
    if (!nativeWordEditing && !composing && !fromEnd) {
      discardedComposition ||= input.isComposing
      sync()
      moveCaretToEnd()
      return
    }
    if (input.isComposing || composing) {
      composing = true
      updateComposition()
      return
    }
    if (nativeWordEditing) {
      const inserted = input.data ?? element.value.slice(-1)
      const insertedMarker =
        input.inputType === 'insertText' &&
        inserted !== '' &&
        inserted.replace(rewriteMarkers, '') === ''
      // Leave the native buffer intact until the replacement arrives. In
      // particular, ViKey's first Backspace is for the marker itself.
      if (
        insertedMarker ||
        (rewriteTimer !== undefined &&
          input.inputType === 'deleteContentBackward')
      ) {
        waitForReplacement()
        return
      }
    }
    commit()
  }

  function beforeInput(event: Event) {
    const input = event as InputEvent
    editFromEnd = undefined
    const discarded = isDiscardedInput(input)
    if (
      blockedInput.test(input.inputType) ||
      discarded ||
      session.getSnapshot().phase === 'finished'
    ) {
      event.preventDefault()
      if (discarded && event.defaultPrevented) discardedTail = null
      return
    }
    // Core validates the locked prefix when the browser provides the new text.
    if (nativeWordEditing || composing) return
    const replacesSelection =
      selectedInCurrentWord() &&
      (input.isComposing ||
        compositionInput.test(input.inputType) ||
        [
          'insertText',
          'insertReplacementText',
          'deleteContentBackward',
        ].includes(input.inputType))
    editFromEnd = caretAtEnd() || replacesSelection
    if (!editFromEnd && input.cancelable) {
      input.preventDefault()
      editFromEnd = undefined
      moveCaretToEnd()
    }
  }

  function preventInput(event: Event) {
    event.preventDefault()
  }

  function onFocus() {
    session.dispatch({ type: 'focus', focused: true })
  }

  function onBlur() {
    if (rewriteTimer !== undefined) commit()
    session.dispatch({ type: 'focus', focused: false })
  }

  function onKeyDown() {
    discardedTail = null
    editFromEnd = undefined
  }

  element.addEventListener('compositionstart', startComposition)
  element.addEventListener('compositionupdate', updateComposition)
  element.addEventListener('compositionend', endComposition)
  element.addEventListener('beforeinput', beforeInput)
  element.addEventListener('input', onInput)
  element.addEventListener('paste', preventInput)
  element.addEventListener('drop', preventInput)
  element.addEventListener('focus', onFocus)
  element.addEventListener('blur', onBlur)
  element.addEventListener('keydown', onKeyDown)
  const unsubscribe = session.subscribe(sync)

  sync()
  session.dispatch({
    type: 'focus',
    focused: element === element.ownerDocument.activeElement,
  })

  return () => {
    if (rewriteTimer !== undefined) commit()
    unsubscribe()
    element.removeEventListener('compositionstart', startComposition)
    element.removeEventListener('compositionupdate', updateComposition)
    element.removeEventListener('compositionend', endComposition)
    element.removeEventListener('beforeinput', beforeInput)
    element.removeEventListener('input', onInput)
    element.removeEventListener('paste', preventInput)
    element.removeEventListener('drop', preventInput)
    element.removeEventListener('focus', onFocus)
    element.removeEventListener('blur', onBlur)
    element.removeEventListener('keydown', onKeyDown)
    if (session.getSnapshot().preview !== null) {
      session.dispatch({
        type: 'commit',
        value: session.getSnapshot().committed,
      })
    }
    session.dispatch({ type: 'focus', focused: false })
  }
}
