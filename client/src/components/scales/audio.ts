/** A small, dependency-free piano voice built on the Web Audio API.
 *
 *  There is no sample file: each note is a handful of sine partials shaped by a
 *  fast attack and a long exponential decay, which is enough to suggest a felt
 *  piano without downloading a megabyte of audio. The context is created on the
 *  first user gesture (browsers block audio before that), and every call is a
 *  no-op until it is unlocked, so nothing throws in tests or headless renders.
 */

const STORAGE_KEY = "scales-dots-sound-v1";

type Listener = (muted: boolean) => void;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let muted = readMuted();
const listeners = new Set<Listener>();

function readMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "muted";
  } catch {
    return false;
  }
}

export function isMuted() {
  return muted;
}

export function subscribeSound(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function emit() {
  listeners.forEach(listener => listener(muted));
}

export function setMuted(next: boolean) {
  muted = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "muted" : "on");
    } catch {
      /* storage can be blocked; the toggle still works for this page */
    }
  }
  if (master && context) {
    master.gain.setTargetAtTime(next ? 0 : 0.9, context.currentTime, 0.02);
  }
  emit();
}

export function toggleMuted() {
  setMuted(!muted);
  return muted;
}

/** Call from a real click/keypress so the browser allows playback. */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return;
  if (!context) {
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(context.destination);
  }
  if (context.state === "suspended") void context.resume();
}

/** MIDI note number → hertz (A4 = 69 = 440Hz). */
export function midiToFrequency(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const PARTIALS = [
  { ratio: 1, gain: 1.0 },
  { ratio: 2.001, gain: 0.42 },
  { ratio: 3.003, gain: 0.16 },
  { ratio: 4.006, gain: 0.07 },
];

/** Play one note. `when` shifts it in seconds for arpeggios. */
export function playNote(midi: number, when = 0, duration = 1.6) {
  if (!context || !master || muted) return;
  const start = context.currentTime + when;
  const frequency = midiToFrequency(midi);
  const voice = context.createGain();
  const tone = context.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = Math.min(6000, frequency * 6);
  tone.Q.value = 0.4;
  voice.connect(tone);
  tone.connect(master);

  const peak = 0.22;
  voice.gain.setValueAtTime(0.0001, start);
  voice.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  voice.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  for (const partial of PARTIALS) {
    const osc = context.createOscillator();
    const shape = context.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency * partial.ratio;
    shape.gain.value = partial.gain;
    osc.connect(shape);
    shape.connect(voice);
    osc.start(start);
    // higher partials die away sooner, which keeps the tone warm not glassy
    shape.gain.setValueAtTime(partial.gain, start);
    shape.gain.exponentialRampToValueAtTime(0.0001, start + duration * (1 - partial.gain * 0.55));
    osc.stop(start + duration + 0.05);
  }
}

/** The eight notes of a scale, one after another. */
export function playScale(midis: number[], gap = 0.16) {
  midis.forEach((midi, index) => playNote(midi, index * gap, 1.5));
}
