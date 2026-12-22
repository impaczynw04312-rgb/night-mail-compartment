// audio.js — every sound is synthesised with WebAudio: the train's rail clatter,
// keypad beeps, dial ticks, padlock clicks, telegraph clacks and the dawn jingle.
// No audio files, no network. Audio only starts after a user gesture.
let ctx = null, master = null, clatterTimer = null, muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startTrainClatter();
  } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq; filter.Q.value = 0.8;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master); src.start(t0);
}
// The sleeper's heartbeat: ka-tunk, ka-tunk over the rail joints.
function startTrainClatter() {
  const beat = () => { noiseBurst(0.07, 0.10, 180); noiseBurst(0.07, 0.08, 150, 0.16); };
  beat(); clatterTimer = setInterval(beat, 1150);
}
export const sfxClick = () => tone(660, 0.06, 'triangle', 0.12);
export const sfxPickup = () => { tone(880, 0.09, 'triangle', 0.16); tone(1320, 0.12, 'triangle', 0.14, null, 0.07); };
export const sfxKeypadBeep = (n) => tone(620 + n * 55, 0.09, 'square', 0.07);
export const sfxDialTick = () => noiseBurst(0.03, 0.16, 2400);
export const sfxDenied = () => { tone(196, 0.16, 'square', 0.10); tone(165, 0.22, 'square', 0.10, null, 0.15); };
export const sfxUnlock = () => { noiseBurst(0.05, 0.2, 900); tone(523, 0.12, 'triangle', 0.16, null, 0.05); tone(784, 0.18, 'triangle', 0.16, null, 0.16); };
export const sfxPadlock = () => { noiseBurst(0.09, 0.28, 700); tone(340, 0.14, 'triangle', 0.14, 180, 0.04); };
export const sfxChain = () => { for (let i = 0; i < 6; i++) noiseBurst(0.04, 0.14, 3200, i * 0.07); };
export const sfxScrew = () => { for (let i = 0; i < 4; i++) noiseBurst(0.03, 0.10, 1800, i * 0.09); };
export const sfxTelegraph = (long) => { noiseBurst(0.04, 0.22, 1200); tone(long ? 520 : 740, long ? 0.22 : 0.09, 'square', 0.06); };
export const sfxSort = () => noiseBurst(0.08, 0.12, 500);
export const sfxPaper = () => noiseBurst(0.14, 0.08, 900);
export const sfxWhistle = () => { tone(988, 0.5, 'sine', 0.10, 1175); tone(1319, 0.5, 'sine', 0.07, 1568); };
export const sfxWin = () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.34, 'triangle', 0.18, null, i * 0.14)); sfxWhistle(); };

export const sfxStamp = () => { noiseBurst(0.09, 0.30, 320); tone(140, 0.14, 'triangle', 0.22, 70, 0.01); };
export const sfxSignal = (long) => tone(long ? 880 : 1175, long ? 0.30 : 0.12, 'sine', 0.10);
export const sfxMeow = () => { tone(720, 0.16, 'sawtooth', 0.045, 980); tone(980, 0.20, 'sawtooth', 0.04, 620, 0.15); };
export const sfxKnock = () => { noiseBurst(0.05, 0.22, 500); noiseBurst(0.05, 0.22, 500, 0.18); };
export const sfxScaleDing = () => { tone(1568, 0.22, 'sine', 0.14); tone(2093, 0.3, 'sine', 0.08, null, 0.05); };
export const sfxLever = () => { noiseBurst(0.07, 0.26, 420); tone(180, 0.16, 'triangle', 0.16, 90, 0.03); };
export const sfxCipherTick = () => noiseBurst(0.025, 0.13, 2800);
export const sfxSeal = () => { noiseBurst(0.1, 0.3, 260); tone(392, 0.2, 'triangle', 0.16, null, 0.06); tone(587, 0.26, 'triangle', 0.14, null, 0.16); };
export const sfxSparkle = () => { tone(1568, 0.10, 'triangle', 0.12); tone(2093, 0.14, 'triangle', 0.10, null, 0.07); };
