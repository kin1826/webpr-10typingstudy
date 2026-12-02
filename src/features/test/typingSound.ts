import blueSwitch from '../../assets/sounds/mx-blue.wav'
import redSwitch from '../../assets/sounds/mx-red.wav'
import type { UserSettings } from '../../contracts'

type SoundProfile = UserSettings['soundProfile']

const sampleUrls: Record<SoundProfile, string> = {
  blue: blueSwitch,
  red: redSwitch,
}
const samples = new Map<SoundProfile, Promise<AudioBuffer>>()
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
    samples.clear()
  }
  return sharedAudioContext
}

function loadSample(context: AudioContext, profile: SoundProfile) {
  const cached = samples.get(profile)
  if (cached) return cached

  const sample = fetch(sampleUrls[profile])
    .then((response) => {
      if (!response.ok) throw new Error('Key sound sample could not be loaded')
      return response.arrayBuffer()
    })
    .then((data) => context.decodeAudioData(data))
    .catch((error: unknown) => {
      samples.delete(profile)
      throw error
    })
  samples.set(profile, sample)
  return sample
}

export async function playKeystrokeSound(profile: SoundProfile): Promise<void> {
  try {
    const context = getAudioContext()
    if (!context) return
    // Resume within the button or typing gesture, before loading the clip.
    const resume = context.state !== 'running' ? context.resume() : undefined
    const [buffer] = await Promise.all([loadSample(context, profile), resume])
    if (context.state !== 'running') return
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(context.destination)
    source.start()
  } catch {
    // Audio availability does not affect typing.
  }
}
