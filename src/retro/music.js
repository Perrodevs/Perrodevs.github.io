import { audio, hz } from './sound.js';

// Three songs written for RetroOS. In a melody, "E5:4" is a note and how many
// sixteenths it lasts, and "-" is a rest. Each chord lasts one bar.
const NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (n) => 12 * (Number(n.at(-1)) + 1) + NOTES[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0);
const chord = {
  Am: [57, 60, 64],
  F: [53, 57, 60],
  C: [52, 55, 60],
  G: [55, 59, 62],
  D: [54, 57, 62],
  Bm: [54, 59, 62],
  A: [57, 61, 64],
  Dm: [53, 57, 62],
  Bb: [53, 58, 62],
};
const root = { Am: 45, F: 41, C: 36, G: 43, D: 38, Bm: 35, A: 45, Dm: 38, Bb: 34 };

export const songs = [
  {
    title: 'Lighthouse',
    bpm: 84,
    arp: 'triangle',
    wave: 'sine',
    drums: 0,
    chords: 'Am F C G Am F C G',
    melody: 'E5:4 -:2 C5:2 D5:4 E5:4 A4:8 -:2 C5:2 D5:4 E5:6 G5:2 E5:4 D5:4 B4:12 -:4 A5:4 G5:2 E5:2 G5:4 E5:4 F5:6 E5:2 C5:8 D5:4 E5:4 G5:4 E5:4 D5:12 -:4',
  },
  {
    title: 'Floppy Run',
    bpm: 140,
    arp: 'square',
    wave: 'square',
    drums: 1,
    chords: 'D Bm G A D Bm G A',
    melody:
      'D5:2 F#5:2 A5:2 F#5:2 B5:4 A5:4 F#5:2 D5:2 B4:2 D5:2 F#5:4 E5:4 G5:2 A5:2 B5:2 D6:2 B5:4 G5:4 A5:2 G5:2 E5:2 C#5:2 E5:8 D5:2 F#5:2 A5:2 D6:2 C#6:4 B5:4 D6:3 C#6:3 B5:2 F#5:8 G5:4 B5:4 A5:4 G5:4 F#5:2 E5:2 C#5:4 E5:8',
  },
  {
    title: 'Midnight Modem',
    bpm: 96,
    arp: 'triangle',
    wave: 'triangle',
    drums: 0.6,
    chords: 'Dm Bb C Am Dm Bb C Am',
    melody:
      'F5:3 E5:3 D5:2 A4:8 D5:3 F5:3 A5:2 F5:8 E5:3 G5:3 C6:2 B5:4 G5:4 E5:8 C5:4 D5:4 F5:3 E5:3 D5:2 A5:8 Bb5:3 A5:3 F5:2 D5:8 C5:4 E5:4 G5:4 E5:4 A4:16',
  },
].map((song) => {
  const lead = [];
  let step = 0;
  for (const token of song.melody.split(' ')) {
    const [note, length] = token.split(':');
    if (note !== '-') lead.push({ step, midi: midi(note), length: Number(length) });
    step += Number(length);
  }
  return { ...song, lead, chords: song.chords.split(' '), steps: step, seconds: ((step * 15) / song.bpm) * 2 };
});

let bus,
  timer,
  song = null,
  begin = 0,
  at = 0,
  ended = null,
  hiss;

function voice(freq, t, length, type, level, cutoff) {
  const { ctx } = audio(),
    o = ctx.createOscillator(),
    g = ctx.createGain(),
    f = ctx.createBiquadFilter();
  o.type = type;
  o.frequency.value = freq;
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(level, t + 0.012);
  g.gain.setValueAtTime(level * 0.8, t + length * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(f).connect(g).connect(bus);
  o.start(t);
  o.stop(t + length + 0.02);
}
function drum(kind, t, level) {
  const { ctx } = audio(),
    g = ctx.createGain();
  if (kind === 'kick') {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 0.2);
    return;
  }
  if (!hiss) {
    hiss = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    length = kind === 'hat' ? 0.04 : 0.14;
  s.buffer = hiss;
  f.type = 'highpass';
  f.frequency.value = kind === 'hat' ? 7000 : 1500;
  g.gain.setValueAtTime(level * (kind === 'hat' ? 0.25 : 0.6), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  s.connect(f).connect(g).connect(bus);
  s.start(t);
  s.stop(t + length);
}

function schedule() {
  const { ctx } = audio(),
    sixteenth = 15 / song.bpm;
  // A little ahead of time, so the beat doesn't wobble when the page is busy.
  while (begin + at * sixteenth < ctx.currentTime + 0.25) {
    const total = song.steps * 2;
    if (at >= total) {
      const done = ended;
      stopMusic();
      done?.();
      return;
    }
    const t = begin + at * sixteenth,
      s = at % song.steps,
      bar = Math.floor(s / 16),
      beat = s % 16,
      name = song.chords[bar],
      second = at >= song.steps;
    if (beat % 2 === 0) voice(hz(chord[name][[0, 1, 2, 1][(beat / 2) % 4]] + (second ? 12 : 0)), t, sixteenth * 2.2, song.arp, 0.035, 2400);
    if (beat % 8 === 0 || (song.drums && beat % 8 === 6)) voice(hz(root[name]), t, sixteenth * (song.drums ? 3 : 7), 'triangle', 0.13, 700);
    for (const n of song.lead) if (n.step === s) voice(hz(n.midi), t, sixteenth * n.length * 0.95, song.wave, song.wave === 'square' ? 0.045 : 0.085, 3200);
    if (song.drums) {
      if (beat % 8 === 0) drum('kick', t, 0.32 * song.drums);
      if (beat % 8 === 4) drum('snare', t, 0.2 * song.drums);
      if (beat % 2 === 0) drum('hat', t, 0.16 * song.drums);
    }
    at++;
  }
}

export function playSong(index, onend, from = 0) {
  stopMusic();
  const a = audio();
  if (!a) return false;
  song = songs[index];
  ended = onend;
  bus = a.ctx.createGain();
  bus.connect(a.analyser);
  at = Math.floor((from * song.bpm) / 15);
  begin = a.ctx.currentTime + 0.06 - (at * 15) / song.bpm;
  timer = setInterval(schedule, 60);
  schedule();
  return true;
}
export function stopMusic() {
  clearInterval(timer);
  if (bus) {
    const { ctx } = audio();
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    const old = bus;
    setTimeout(() => old.disconnect(), 300);
    bus = null;
  }
  song = null;
}
export const songTime = () => (song ? Math.max(0, audio().ctx.currentTime - begin) : 0);
