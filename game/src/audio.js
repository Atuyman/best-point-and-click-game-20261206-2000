// Sound, all synthesized with WebAudio: soft waves, click blips, a chime when the
// lamp lights, and a quiet music-box melody. Nothing is loaded from a file and
// nothing starts before the player's first gesture.

const MELODY = [
  // A short music-box phrase in C major (note, beats).
  ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1],
  ['E5', 1], ['D5', 1], ['C5', 2],
  ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 1],
  ['D5', 1], ['C5', 1], ['D5', 2],
];

const FREQS = {
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5, G6: 1567.98,
};

export function createAudio() {
  let ctx = null;
  let master = null;
  let melodyTimer = null;
  let melodyStep = 0;
  let started = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, when, dur, type, gainValue) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(gainValue, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  /** Looping surf: brown noise through a low-pass filter, gently swelling. */
  function startAmbient() {
    if (!ctx || started) return;
    started = true;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
    lfo.start();
  }

  function blip(freq = 660) {
    if (!ctx) return;
    tone(freq, ctx.currentTime, 0.12, 'sine', 0.18);
  }

  function pickup() {
    if (!ctx) return;
    const now = ctx.currentTime;
    tone(523.25, now, 0.15, 'triangle', 0.2);
    tone(783.99, now + 0.08, 0.2, 'triangle', 0.2);
  }

  function chime() {
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => tone(f, now + i * 0.12, 1.4, 'sine', 0.16));
  }

  function startMelody() {
    if (!ctx || melodyTimer) return;
    const beat = 0.42;
    const playStep = () => {
      if (!ctx) return;
      const [note, beats] = MELODY[melodyStep % MELODY.length];
      melodyStep += 1;
      tone(FREQS[note], ctx.currentTime, beat * beats * 1.8, 'sine', 0.07);
      tone(FREQS[note] * 2, ctx.currentTime, beat * beats * 1.2, 'sine', 0.025);
      melodyTimer = window.setTimeout(playStep, beat * beats * 1000);
    };
    playStep();
  }

  function stopMelody() {
    if (melodyTimer) {
      window.clearTimeout(melodyTimer);
      melodyTimer = null;
    }
  }

  return { ensure, startAmbient, startMelody, stopMelody, blip, pickup, chime };
}
