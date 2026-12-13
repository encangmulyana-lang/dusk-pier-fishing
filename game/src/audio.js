// Tiny synthesized sound: no audio files, everything from oscillators.
let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 800, delay = 0) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  cast()   { noise(0.35, 0.08, 1400); },
  splash() { noise(0.3, 0.14, 600); tone(320, 0.18, 'sine', 0.05, 120); },
  nibble() { tone(880, 0.07, 'triangle', 0.06); },
  bite()   { tone(1240, 0.12, 'square', 0.07); tone(1240, 0.12, 'square', 0.07, null, 0.14); },
  hook()   { tone(520, 0.15, 'triangle', 0.12, 980); noise(0.2, 0.1, 900); },
  reel()   { tone(1900, 0.03, 'square', 0.02); },
  snap()   { tone(1600, 0.25, 'sawtooth', 0.08, 200); },
  coin()   { tone(1320, 0.09, 'square', 0.05); tone(1760, 0.16, 'square', 0.05, null, 0.08); },
  caught(rare) {
    const base = rare ? [659, 880, 1108, 1318, 1760] : [523, 659, 784, 1046];
    base.forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, null, i * 0.11));
    noise(0.4, 0.08, 500, 0.05);
  },
  buy()    { tone(784, 0.1, 'triangle', 0.1); tone(1175, 0.18, 'triangle', 0.1, null, 0.09); },
  deny()   { tone(220, 0.18, 'square', 0.06, 160); },
  dayEnd() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.16)); },
};
