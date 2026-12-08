// Radio: a short generative synthwave loop made with the Web Audio API. No audio files.
// Off by default; it only starts from a click or the R key.

const BPM = 96;
const STEP = 60 / BPM / 4;                              // a sixteenth note
// A minor, F, C, G: two bars each
const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const ARP = [0, 1, 2, 1, 2, 0, 1, 2];
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function radio() {
  let ac = null, master = null, delay = null, noise = null, timer = 0, next = 0, step = 0, playing = false;

  function setup() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0;
    const comp = ac.createDynamicsCompressor();
    master.connect(comp).connect(ac.destination);
    // a feedback delay for that wide, wet sound
    delay = ac.createDelay(1); delay.delayTime.value = STEP * 3;
    const fb = ac.createGain(); fb.gain.value = 0.35;
    const wet = ac.createGain(); wet.gain.value = 0.28;
    const tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400;
    delay.connect(tone).connect(fb).connect(delay);
    tone.connect(wet).connect(master);
    // one second of white noise, reused for drums
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  const voice = (type, f, t, dur, gain, cutoff, send = 0) => {
    const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
    o.type = type; o.frequency.value = f;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(cutoff * 2.2, t); lp.frequency.exponentialRampToValueAtTime(cutoff, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp).connect(g).connect(master);
    if (send) { const s = ac.createGain(); s.gain.value = send; g.connect(s).connect(delay); }
    o.start(t); o.stop(t + dur + 0.05);
  };

  const pad = (notes, t, dur) => {
    for (const m of notes) for (const det of [-7, 7]) {
      const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det;
      lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.022, t + 0.6);
      g.gain.setValueAtTime(0.022, t + dur - 0.4);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(lp).connect(g).connect(master);
      const s = ac.createGain(); s.gain.value = 0.4; g.connect(s).connect(delay);
      o.start(t); o.stop(t + dur + 0.05);
    }
  };

  const kick = (t) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.35);
  };
  const hiss = (t, dur, gain, type, f, send = 0) => {
    const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter();
    s.buffer = noise; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(master);
    if (send) { const d = ac.createGain(); d.gain.value = send; g.connect(d).connect(delay); }
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  };

  function schedule() {
    while (next < ac.currentTime + 0.15) {
      const bar = Math.floor(step / 16), s16 = step % 16;
      const chord = CHORDS[Math.floor(bar / 2) % 4];
      if (s16 === 0 && bar % 2 === 0) pad(chord, next, STEP * 32);
      if (s16 % 2 === 0) voice('sawtooth', hz(chord[0] - 24), next, STEP * 1.6, 0.16, 420);        // eighth-note bass
      voice('square', hz(chord[ARP[s16 % 8]] + 12), next, STEP * 0.9, s16 % 4 === 0 ? 0.035 : 0.022, 2600, 0.5); // arpeggio
      if (s16 === 0 || s16 === 8) kick(next);
      if (s16 === 4 || s16 === 12) { hiss(next, 0.22, 0.32, 'bandpass', 1800, 0.25); voice('triangle', 190, next, 0.12, 0.12, 900); }
      if (s16 % 2 === 0) hiss(next, 0.04, s16 % 4 === 2 ? 0.09 : 0.05, 'highpass', 7500);
      next += STEP; step++;
    }
  }

  return {
    get playing() { return playing; },
    async toggle() {
      if (!ac) setup();
      if (ac.state === 'suspended') await ac.resume();
      playing = !playing;
      const t = ac.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      if (playing) {
        next = t + 0.05; step = 0;
        clearInterval(timer); timer = setInterval(schedule, 25); schedule();
        master.gain.linearRampToValueAtTime(0.42, t + 1.2);
      } else {
        master.gain.linearRampToValueAtTime(0, t + 0.6);
        setTimeout(() => { if (!playing) clearInterval(timer); }, 700);
      }
      return playing;
    },
    // a very quiet tick for hovers while the radio is on
    tick() {
      if (!playing) return;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 2400; g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.04);
    },
  };
}
