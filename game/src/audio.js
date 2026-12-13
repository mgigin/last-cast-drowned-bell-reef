// Small harbour sounds from oscillators: cast whoosh, bite plink, the bell.
// No audio files, no network — the reef hums on its own.

let ctx = null, muted = false;

function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur);
}

export const sfx = {
  cast: () => tone(620, 0.32, 'sine', 0.05, -420),
  splash: () => tone(240, 0.18, 'triangle', 0.07, -120),
  bite: () => { tone(1180, 0.12, 'sine', 0.09); setTimeout(() => tone(1560, 0.14, 'sine', 0.09), 90); },
  hook: () => tone(880, 0.16, 'square', 0.045, 240),
  surge: () => tone(150, 0.4, 'sawtooth', 0.05, 90),
  snap: () => tone(1400, 0.22, 'square', 0.07, -1100),
  landed: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 95)),
  bell: () => { tone(392, 1.6, 'sine', 0.12); tone(587, 1.2, 'sine', 0.05); tone(784, 0.8, 'sine', 0.03); },
  coin: () => tone(1568, 0.14, 'square', 0.04),
  toggleMute: () => { muted = !muted; return muted; },
};
