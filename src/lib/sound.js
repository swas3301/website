// The site's few sounds all belong to the painting: charcoal while it is drawn,
// electricity between the fingers, and fire. They are synthesised with Web Audio.
//
// Browsers hold audio back until the visitor's first click or key press. Sound is
// on by default, so it starts by itself where that is allowed and otherwise joins
// at the first click, at whatever point the intro has reached.
import { SPARK_AT, BURNT_AT, sparkFlicker } from "@/lib/frescoScene";

const STORAGE_KEY = "sound-effects";
const LEVEL = 0.85;
const GESTURES = ["pointerdown", "pointerup", "keydown"];

let ctx;
let master;
let bus; // where effects currently connect: the master, or the intro's own channel
let noiseBuffer;
let ducked = false;
let intro = null; // { clock, gain, startedAt }
const listeners = new Set();
const last = {};

let on = true;
try { on = localStorage.getItem(STORAGE_KEY) !== "off"; } catch { /* storage blocked */ }

const applyLevel = () => {
  if (master) master.gain.setTargetAtTime(on ? LEVEL * (ducked ? 0.8 : 1) : 0, ctx.currentTime, 0.05);
};

const init = () => {
  if (ctx) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  ctx = new Audio();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14;
  master = ctx.createGain();
  master.gain.value = 0;
  bus = master;

  // A small stone room.
  const room = ctx.createConvolver();
  const length = ctx.sampleRate * 2.4;
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = impulse.getChannelData(c);
    for (let i = 0; i < length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3.2);
  }
  room.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  master.connect(limiter);
  master.connect(room).connect(wet).connect(limiter);
  limiter.connect(ctx.destination);

  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const n = noiseBuffer.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
};

const unlock = () => {
  if (!on) return;
  init();
  ctx?.resume().then(() => {
    if (ctx.state !== "running") return;
    GESTURES.forEach((g) => window.removeEventListener(g, unlock));
    applyLevel();
    scheduleIntro();
  }).catch(() => {});
};
GESTURES.forEach((g) => window.addEventListener(g, unlock));

export const isSoundOn = () => on;
export const onSoundChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const setSound = (value) => {
  on = value;
  try { localStorage.setItem(STORAGE_KEY, on ? "on" : "off"); } catch { /* storage blocked */ }
  if (on) unlock();
  applyLevel();
  listeners.forEach((fn) => fn(on));
};
/** Lower the effects while music is playing. */
export const duck = (value) => { ducked = value; applyLevel(); };

// ── Building blocks ──
const envelope = (at, points, out = bus) => {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  points.forEach(([t, v]) => g.gain.linearRampToValueAtTime(Math.max(0.0001, v), at + t));
  g.connect(out);
  return g;
};
const pan = (v, out = bus) => { const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(out); return p; };
const noise = (at, dur, { type = "bandpass", from, to = from, q = 1, points, out }) => {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + dur);
  src.connect(f).connect(envelope(at, points, out));
  src.start(at, Math.random() * 2);
  src.stop(at + dur + 0.05);
};
const tone = (at, dur, { type = "sine", from, to = from, points, out }) => {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + dur);
  o.connect(envelope(at, points, out));
  o.start(at);
  o.stop(at + dur + 0.05);
};
const rnd = (a, b) => a + Math.random() * (b - a);
const crackle = (at, dur, count, level, out = bus) => {
  for (let i = 0; i < count; i++) {
    const t = at + Math.pow(Math.random(), 1.3) * dur;
    noise(t, 0.03, { from: rnd(1800, 7500), q: 3, points: [[0.001, level * rnd(0.3, 1)], [rnd(0.008, 0.03), 0]], out: pan(rnd(-0.6, 0.6), out) });
  }
};

const EFFECTS = {
  // Charcoal strokes for as long as the lines are being drawn (0 to 2.1s).
  sketch: (t, { from = 0 } = {}) => {
    let s = 0;
    while (s < 2) {
      const d = rnd(0.07, 0.22);
      const f = rnd(1900, 4200);
      if (s >= from) noise(t + s - from, d, { from: f, to: f * rnd(0.7, 1.5), q: 1.4, points: [[d * 0.3, rnd(0.06, 0.15)], [d, 0]], out: pan(rnd(-0.6, 0.6)) });
      s += d * rnd(0.6, 1.25);
    }
  },
  // The arc of the intro, heard nowhere else: a faint sizzle that gathers with the very
  // flicker the shader draws, then at `strike` one dry snap and a few weaker re-strikes.
  // `level` maps seconds into the effect to brightness; `flickerAt` is the shader time at t.
  spark: (t, { dur, level, flickerAt, strike }) => {
    const gate = ctx.createGain();
    gate.gain.value = 0;
    gate.connect(bus);
    for (let s = 0; s < dur; s += 1 / 60) gate.gain.setValueAtTime(level(s) * sparkFlicker(flickerAt + s), t + s);
    gate.gain.setValueAtTime(0, t + dur);
    noise(t, dur, { from: 2400, to: 6800, q: 0.8, points: [[0.01, 0.1], [dur, 0.1]], out: gate });
    crackle(t, dur, Math.round(dur * 30), 0.4, gate);
    [[0, 1], [0.055, 0.4], [0.13, 0.55], [0.24, 0.25], [0.39, 0.14]].forEach(([after, force]) => {
      const at = strike + after;
      if (at < 0) return;
      const side = pan(after ? rnd(-0.5, 0.5) : 0);
      noise(t + at, 0.012, { type: "highpass", from: 2500, points: [[0.0008, 0.9 * force], [0.012, 0]], out: side });
      noise(t + at, 0.15, { from: 7000, to: 650, q: 0.9, points: [[0.002, 0.7 * force], [0.03, 0.22 * force], [0.15, 0]], out: side });
    });
  },
  // Ignition thump, a rush of air, then embers until the paint has finished burning in.
  burn: (t, { dur = 2.6 } = {}) => {
    tone(t, 1.1, { from: 120, to: 34, points: [[0.012, 0.7], [1.1, 0]] });
    noise(t, dur, { type: "lowpass", from: 260, to: 2400, q: 0.6, points: [[0.12, 0.2], [dur * 0.6, 0.34], [dur, 0]] });
    crackle(t + 0.05, dur, Math.round(dur * 28), 0.3);
  },
};

// Lay the rest of the intro's sounds on the audio clock in one go. From here the
// picture follows introTime(), so the two cannot drift apart.
const scheduleIntro = () => {
  if (!intro || intro.gain || !on || ctx?.state !== "running") return;
  const now = intro.clock();
  if (now >= BURNT_AT) return;
  const latency = (ctx.outputLatency || ctx.baseLatency || 0);
  const zero = ctx.currentTime - latency - now; // audio-clock time of intro second 0, as scheduled
  intro.zero = zero + latency; // and as heard
  intro.gain = ctx.createGain();
  intro.gain.connect(master);
  bus = intro.gain;
  const soon = ctx.currentTime + 0.005;
  if (now < 2) EFFECTS.sketch(soon, { from: now });
  const sparkFrom = Math.max(now, SPARK_AT - 0.6);
  const sparkTo = SPARK_AT + 0.7;
  if (sparkFrom < sparkTo) {
    EFFECTS.spark(Math.max(soon, zero + sparkFrom), {
      dur: sparkTo - sparkFrom,
      flickerAt: sparkFrom,
      strike: SPARK_AT - sparkFrom,
      level: (s) => { const at = sparkFrom + s; return at < SPARK_AT ? ((at - SPARK_AT + 0.6) / 0.6) ** 2 : 1 - (at - SPARK_AT) / 0.7; },
    });
  }
  if (now < SPARK_AT + 0.15) EFFECTS.burn(Math.max(soon, zero + SPARK_AT), { dur: BURNT_AT - SPARK_AT });
  bus = master;
};

/** Attach the soundtrack to the intro; `clock` returns its current second. */
export const startIntro = (clock) => {
  intro = { clock };
  unlock();
};
/** Second of the intro now being heard, or null when no soundtrack is running. */
export const introTime = () => (intro?.gain && ctx.state === "running" ? ctx.currentTime - intro.zero : null);
export const stopIntro = () => {
  const gain = intro?.gain;
  intro = null;
  if (!gain) return;
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
  setTimeout(() => gain.disconnect(), 400);
};

/** Play an effect now; `every` is the least time in ms between repeats. */
export const play = (name, options = {}) => {
  if (!on || ctx?.state !== "running" || document.hidden) return;
  const now = performance.now();
  if (now - (last[name] ?? -Infinity) < options.every) return;
  last[name] = now;
  EFFECTS[name](ctx.currentTime + 0.005, options);
};
