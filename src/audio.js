export const sound = { music: true, sfx: true };

let ctx = null;
let master = null;
let musicBus = null;
let sfxBus = null;
let delayNode = null;
let noiseBuffer = null;
let timer = null;
let step = 0;

// Elegant Japanese Yo-pentatonic / festival progression (D E G A B)
const LEAD = [
  587.33, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 0,
  987.77, 880.00, 783.99, 659.25, 587.33, 0,      659.25, 783.99,
  1174.66, 987.77, 880.00, 783.99, 880.00, 659.25, 783.99, 0,
  659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 587.33, 0,
];
const BASS = [
  146.83, 0, 220.00, 0, 196.00, 0, 220.00, 0,
  146.83, 0, 220.00, 0, 164.81, 0, 196.00, 0,
  196.00, 0, 293.66, 0, 220.00, 0, 164.81, 0,
  146.83, 0, 220.00, 0, 196.00, 0, 146.83, 0,
];
const ARP = [
  0, 0, 587.33, 880.00, 0, 0, 659.25, 987.77,
  0, 0, 587.33, 783.99, 0, 0, 659.25, 880.00,
  0, 0, 783.99, 1174.66, 0, 0, 659.25, 987.77,
  0, 0, 587.33, 783.99, 0, 0, 440.00, 587.33,
];

function ensureAudio() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();

    // Warm master lowpass filter removes any harsh digital edges
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 3400;
    warm.Q.value = 0.7;

    master = ctx.createGain();
    master.gain.value = 0.92;
    master.connect(warm);
    warm.connect(ctx.destination);

    // Subtle courtyard echo tail (makes koto, chimes & fireworks feel dreamy!)
    delayNode = ctx.createDelay(0.6);
    delayNode.delayTime.value = 0.28;
    const fb = ctx.createGain();
    fb.gain.value = 0.26;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2100;
    delayNode.connect(delayFilter);
    delayFilter.connect(fb);
    fb.connect(delayNode);
    delayFilter.connect(wet);
    wet.connect(master);

    musicBus = ctx.createGain();
    musicBus.gain.value = sound.music ? 1 : 0;
    musicBus.connect(master);
    musicBus.connect(delayNode);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = sound.sfx ? 1 : 0;
    sfxBus.connect(master);
    sfxBus.connect(delayNode);

    // Reusable soft white-noise buffer for fireworks & wind whooshes
    noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.4), ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (musicBus) musicBus.gain.setTargetAtTime(sound.music ? 1 : 0, ctx.currentTime, 0.05);
  if (sfxBus) sfxBus.gain.setTargetAtTime(sound.sfx ? 1 : 0, ctx.currentTime, 0.05);
  return true;
}

export function syncAudioState() {
  if (!ctx) return;
  const t = ctx.currentTime;
  if (musicBus) musicBus.gain.setTargetAtTime(sound.music ? 1 : 0, t, 0.04);
  if (sfxBus) sfxBus.gain.setTargetAtTime(sound.sfx ? 1 : 0, t, 0.04);
}

// Plucked koto / music-box voice with warm harmonic shimmer
function pluck(freq, dur = 0.45, vol = 0.09, delay = 0, targetBus = sfxBus, bright = 1) {
  if (!ctx || !targetBus || freq <= 0) return;
  const t = ctx.currentTime + delay;

  const o1 = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  o1.type = 'sine';
  o2.type = 'triangle';
  o1.frequency.setValueAtTime(freq, t);
  o2.frequency.setValueAtTime(freq * 2, t); // gentle octave harmonic

  const g1 = ctx.createGain();
  const g2 = ctx.createGain();
  g1.gain.setValueAtTime(0.0001, t);
  g1.gain.linearRampToValueAtTime(vol, t + 0.012);
  g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  g2.gain.setValueAtTime(0.0001, t);
  g2.gain.linearRampToValueAtTime(vol * 0.24 * bright, t + 0.008);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);

  o1.connect(g1).connect(targetBus);
  o2.connect(g2).connect(targetBus);
  o1.start(t);
  o2.start(t);
  o1.stop(t + dur + 0.04);
  o2.stop(t + dur + 0.04);
}

// Filtered noise burst for soft air whooshes & firework crackles
function noiseBurst(dur, vol, filterFreq, type = 'bandpass', delay = 0, freqEnd = null) {
  if (!ctx || !noiseBuffer || !sfxBus) return;
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(filterFreq, t);
  if (freqEnd !== null) filter.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
  filter.Q.value = type === 'bandpass' ? 1.8 : 0.7;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.15));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  src.connect(filter).connect(g).connect(sfxBus);
  src.start(t);
  src.stop(t + dur + 0.03);
}

export const sfx = (f = 660) => {
  if (!sound.sfx || !ensureAudio()) return;
  pluck(f, 0.28, 0.10, 0, sfxBus, 1.0);
};

export const boop = () => {
  if (!sound.sfx || !ensureAudio()) return;
  pluck(587.33, 0.22, 0.09, 0, sfxBus, 0.9);
  pluck(880.00, 0.30, 0.085, 0.07, sfxBus, 1.1);
};

export const perfectSfx = () => {
  if (!sound.sfx || !ensureAudio()) return;
  [587.33, 880.00, 1174.66, 1318.5].forEach((f, i) => {
    pluck(f, 0.48, 0.085, i * 0.055, sfxBus, 1.2);
  });
};

export const oopsSfx = () => {
  if (!sound.sfx || !ensureAudio()) return;
  pluck(230, 0.22, 0.09, 0, sfxBus, 0.4);
  pluck(174.61, 0.30, 0.08, 0.09, sfxBus, 0.3);
};

export const winFanfare = () => {
  if (!sound.sfx || !ensureAudio()) return;
  [587.33, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => {
    pluck(f, 0.72, 0.095, i * 0.09, sfxBus, 1.15);
  });
  pluck(293.66, 1.2, 0.08, 0, sfxBus, 0.5);
};

export const shrineBell = () => {
  if (!sound.sfx || !ensureAudio()) return;
  pluck(523.25, 1.4, 0.11, 0, sfxBus, 0.6);
  pluck(526.0, 1.35, 0.06, 0, sfxBus, 0.4);
  pluck(1046.5, 0.9, 0.05, 0.02, sfxBus, 0.8);
};

export const fireworkLaunch = () => {
  if (!sound.sfx || !ensureAudio()) return;
  const t = ctx.currentTime;
  // Punchy mortar tube "THUMP" + ascending whistling whoosh
  const thump = ctx.createOscillator();
  const tg = ctx.createGain();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(160, t);
  thump.frequency.exponentialRampToValueAtTime(48, t + 0.14);
  tg.gain.setValueAtTime(0.0001, t);
  tg.gain.linearRampToValueAtTime(0.18, t + 0.008);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  thump.connect(tg).connect(sfxBus);
  thump.start(t);
  thump.stop(t + 0.2);

  noiseBurst(0.46, 0.065, 580, 'bandpass', 0.02, 2200);
};

export const fireworkBoom = (scale = 1) => {
  if (!sound.sfx || !ensureAudio()) return;
  const t = ctx.currentTime;
  const vol = Math.min(1.5, scale);

  // 1. Chest-thumping sub-bass cannon / bomb boom
  const sub = ctx.createOscillator();
  const sg = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(112 * (0.94 + Math.random() * 0.12), t);
  sub.frequency.exponentialRampToValueAtTime(26, t + 0.68);
  sg.gain.setValueAtTime(0.0001, t);
  sg.gain.linearRampToValueAtTime(0.42 * vol, t + 0.009);
  sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
  sub.connect(sg).connect(sfxBus);
  sub.start(t);
  sub.stop(t + 0.82);

  // 2. Crisp explosive mortar crack transient
  noiseBurst(0.11, 0.26 * vol, 1650, 'bandpass', 0, 420);

  // 3. Rolling low-frequency stadium thunder rumble tail
  noiseBurst(0.95, 0.22 * vol, 480, 'lowpass', 0.02, 110);
  noiseBurst(0.65, 0.12 * vol, 260, 'lowpass', 0.22, 85);

  // 4. Sizzling golden crackle pops echoing across the sky
  const pops = vol > 1.15 ? 7 : 5;
  for (let i = 0; i < pops; i++) {
    const delay = 0.16 + i * 0.065 + Math.random() * 0.08;
    noiseBurst(0.055, (0.05 + Math.random() * 0.03) * vol, 2400 + Math.random() * 2200, 'highpass', delay);
  }
};

export function startAudio() {
  if (!ensureAudio()) return;
  ctx.resume?.();
  syncAudioState();
  if (!timer) {
    timer = setInterval(() => {
      if (!sound.music || !ctx || ctx.state !== 'running') return;
      const idx = step % LEAD.length;
      if (LEAD[idx]) pluck(LEAD[idx], 0.72, 0.036, 0, musicBus, 0.85);
      if (BASS[idx]) pluck(BASS[idx], 1.25, 0.032, 0, musicBus, 0.35);
      if (ARP[idx]) pluck(ARP[idx], 0.52, 0.019, 0.02, musicBus, 1.15);
      step++;
    }, 340);
  }
}
