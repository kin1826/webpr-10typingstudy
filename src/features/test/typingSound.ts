let sharedAudioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    sharedAudioContext = new Ctor()
  }
  return sharedAudioContext
}

export function playKeystrokeSound(isError = false): boolean {
  try {
    const ctx = getAudioContext()
    if (!ctx) return false
    if (ctx.state === 'suspended') {
      void ctx.resume()
    }
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = isError ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(isError ? 260 : 540, now)
    osc.frequency.exponentialRampToValueAtTime(isError ? 150 : 240, now + 0.018)

    gain.gain.setValueAtTime(isError ? 0.055 : 0.045, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.024)
    return true
  } catch {
    return false
  }
}

