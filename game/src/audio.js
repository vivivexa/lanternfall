// audio.js — tiny WebAudio chimes, generated at runtime (no audio files).
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = "sine", gain = 0.12) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur);
}
export const sfx = {
  pick() { tone(660, 0, 0.07, "triangle", 0.06); },
  unpick() { tone(440, 0, 0.06, "triangle", 0.05); },
  invalid() { tone(160, 0, 0.16, "sawtooth", 0.05); },
  candle() { tone(320, 0, 0.2, "sine", 0.1); tone(210, 0.12, 0.3, "sine", 0.1); },
  launch(golden) {
    const base = golden ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
    base.forEach((f, i) => tone(f, i * 0.07, 0.35, "sine", 0.1));
  },
  win() { [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.11, 0.4, "triangle", 0.1)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "sine", 0.09)); },
  hint() { tone(880, 0, 0.12, "sine", 0.07); tone(1174, 0.09, 0.18, "sine", 0.07); },
};
