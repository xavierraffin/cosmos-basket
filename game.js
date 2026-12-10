'use strict';

// =====================================================================
//  COSMOS BASKET - local 2 player pixel basketball
//  Change the keys and the feel of the game here.
// =====================================================================

// Keys are the letters printed on the keyboard (lowercase).
const CONTROLS = {
  p1: { jump: 'w', left: 'a', right: 'd', cancel: 's' }, // left team (blue)
  p2: { jump: 'i', left: 'j', right: 'l', cancel: 'k' }, // right team (pink)
  start: ' ',  // space
  pause: 'p',
  mute: 'm',
  customize: 'c', // on the end screen: back to the customize screen
  menu: 'escape', // during a match: pause menu (score, time and teams are kept)
};

// Background music: put your own song in the game folder with this file name.
// If the file is missing, an original chiptune loop plays instead. M turns all sound on/off.
const MUSIC = {
  file: 'music.mp3',
  volume: 0.4, // 0 = silent, 1 = full
};

const TUNING = {
  matchSeconds: 300,   // length of a match (5 minutes)
  gravity: 520,        // players, pixels per second²
  ballGravity: 420,    // ball, pixels per second²
  jumpSpeed: 265,      // how hard players jump
  maxLean: 0.9,        // furthest lean in radians (0.9 = about 50°)
  tiltSpeed: 3.5,      // how fast the lean changes while a tilt key is held
  returnSpeed: 2.5,    // how fast players stand back up when no tilt key is held
  balanceGain: 8,      // how strongly players hold the lean they want
  balanceStrength: 0.4,// balance on the ground (0..1)
  airControl: 0.12,    // body turning in the air (0..1)
  throwSpeedMin: 120,  // quick tap shot
  throwSpeedMax: 330,  // full power shot
  fullPowerTime: 0.8,  // seconds of holding jump to reach full power
  catchRange: 5,       // how far (pixels) from the hand a ball can still be caught
  slowMotionTime: 2,   // seconds of slow motion after a basket
  slowMotion: 0.25,    // game speed during that slow motion (1 = normal)
  shotAngle: 0.65,     // shot leaves this far forward from straight up (radians)
  leanAim: 0.5,        // how much the lean bends the shot (0 = not at all, 1 = fully)
  aimAssist: 0.07,     // slight aim help: can fix shot power by up to 7% (0 = off, 0.1 = strong)
  armSwingSpeed: 7,    // arm speed while jump is held (radians per second)
  ballBounce: 0.72,    // 0 = no bounce, 1 = bounces forever
  feetFriction: 0.7,   // how much sliding speed the feet keep on the floor each frame
};

// =====================================================================
//  Fixed sizes
// =====================================================================
const W = 320, H = 180, FLOOR = 162;
const BODY_LEN = 25, HEAD_R = 5, BODY_R = 3, ARM_LEN = 10, BALL_R = 4;
const M_HEAD = 1, M_FEET = 2;
const ARM_REST = 0.9, ARM_MAX = 2.9;
const DT = 1 / 60;
const RIM_Y = 95; // hoop height (bigger = lower); a jumping player can just reach above it to block

// =====================================================================
//  Looks players can pick on the customize screen
// =====================================================================
const JERSEYS = [
  { main: '#35c4f0', dark: '#1a6f99' }, // blue
  { main: '#ff5fa2', dark: '#a3306a' }, // pink
  { main: '#5ee35a', dark: '#2a8a2a' }, // green
  { main: '#ff9a2e', dark: '#a85a10' }, // orange
  { main: '#a66bff', dark: '#5a33a3' }, // purple
  { main: '#ffe14a', dark: '#a38f1a' }, // yellow
  { main: '#ff4747', dark: '#992222' }, // red
  { main: '#f0f0f0', dark: '#9a9aa8' }, // white
];
const SKIN_COLORS = ['#ffe0bd', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5a3825', '#8be36b', '#7fb8ff'];
const HAIR_COLORS = ['#111111', '#3b2414', '#8a5a2b', '#e6c35c', '#d14b2b', '#f2f2f2', '#4fd1ff', '#ff5fd2', '#7cff6b'];
const HAIR_STYLES = ['SHORT', 'LONG', 'AFRO', 'MOHAWK', 'SPIKY', 'BALD'];
const BALLS = [
  { name: 'CLASSIC', main: '#ff8a1f', line: '#8a3d00', shine: '#ffc27a' },
  { name: 'COMET', main: '#7fd8ff', line: '#2a6f99', shine: '#ffffff' },
  { name: 'PLANET', main: '#a66bff', line: '#e0c8ff', shine: '#d8c0ff', ring: true },
  { name: 'GOLD', main: '#ffd84a', line: '#a37a10', shine: '#fff5c0' },
  { name: 'BEACH', main: '#ff4747', line: '#3f7bff', shine: '#ffffff', beach: true },
  { name: 'MOON', main: '#cfd3e6', line: '#a9aec7', shine: '#ffffff', moon: true },
];
// Fire behind a shot: 4 colors from just-born flame to dying ember.
const FIRE_STYLES = [
  { name: 'CLASSIC', pal: ['#fff3a0', '#ffb020', '#ff5a10', '#a02010'] },
  { name: 'BLUE', pal: ['#ffffff', '#7fe0ff', '#2a8cff', '#1a2a8a'] },
  { name: 'GREEN', pal: ['#f0ffb0', '#8cff3a', '#2aa82a', '#145a14'] },
  { name: 'PURPLE', pal: ['#ffe0ff', '#ff7af0', '#a64bff', '#4a1a8a'] },
  { name: 'RAINBOW', rainbow: true },
  { name: 'SPARKS', pal: ['#ffffff', '#fff3a0', '#ffd84a', '#a37a10'], sparks: true },
  { name: 'NONE', none: true },
];
// Explosion when a team scores.
const BOOM_STYLES = [
  { name: 'BOOM', pal: ['#ffffff', '#ffd84a', '#ff7a1a', '#8a2a10'], ring: '#ffd84a' },
  { name: 'STARS', pal: ['#ffffff', '#fff3a0', '#ffd84a', '#a37a10'], star: true },
  { name: 'CONFETTI', confetti: true },
  { name: 'PLASMA', pal: ['#ffffff', '#9fe8ff', '#a64bff', '#3a1a7a'], ring: '#9fe8ff' },
  { name: 'TEAM', team: true },
  { name: 'NONE', none: true },
];
const RAINBOW = ['#ff4747', '#ff9a2e', '#ffe14a', '#5ee35a', '#35c4f0', '#a66bff', '#ff5fd2'];
const DEFAULT_NAMES = ['P1', 'P2'];

// Current choices (not saved: every new page load starts with these).
const LOOKS = {
  ball: 0,
  teams: [
    { name: 'P1', jersey: 0, fire: 0, boom: 0, chars: [{ skin: 1, hairStyle: 0, hairColor: 1 }, { skin: 4, hairStyle: 0, hairColor: 0 }] },
    { name: 'P2', jersey: 1, fire: 0, boom: 0, chars: [{ skin: 1, hairStyle: 0, hairColor: 1 }, { skin: 4, hairStyle: 0, hairColor: 0 }] },
  ],
};
const teamColor = (t) => JERSEYS[LOOKS.teams[t].jersey].main;
const teamName = (t) => LOOKS.teams[t].name;

// Left hoop: P2 (team 1) scores there. Right hoop: P1 (team 0) scores there.
const HOOPS = [
  { board: { x: 6, y: RIM_Y - 26, w: 3, h: 34 }, front: { x: 30, y: RIM_Y }, minX: 9, maxX: 30, scorer: 1, dir: 1 },
  { board: { x: 311, y: RIM_Y - 26, w: 3, h: 34 }, front: { x: 290, y: RIM_Y }, minX: 290, maxX: 311, scorer: 0, dir: -1 },
];

// =====================================================================
//  Small helpers
// =====================================================================
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const approach = (v, target, step) => (v < target ? Math.min(target, v + step) : Math.max(target, v - step));
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

function closestOnSeg(px, py, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1e-6;
  const t = clamp(((px - a.x) * dx + (py - a.y) * dy) / len2, 0, 1);
  return { x: a.x + dx * t, y: a.y + dy * t, t };
}

// =====================================================================
//  Game state (window.cosmos is exposed for testing in the console)
// =====================================================================
const G = {
  state: 'title', // title | play | scored | paused | over
  score: [0, 0],
  timeLeft: TUNING.matchSeconds,
  golden: false,
  stateTimer: 0,
  banner: '', bannerColor: '#fff', bannerTimer: 0,
  lastScorer: -1,
  chars: [],
  ball: null,
  muted: false,
};
window.cosmos = { G, TUNING, CONTROLS, LOOKS };

// slot = which of the team's 2 characters (0 = A, 1 = B), used for its look.
function makeChar(team, x, slot, y = FLOOR) {
  return {
    team, slot,
    facing: team === 0 ? 1 : -1,
    f: { x, y, px: x, py: y },
    h: { x, y: y - BODY_LEN, px: x, py: y - BODY_LEN },
    target: 0,
    arm: ARM_REST,
    swinging: false,
    jumpCd: 0, noPickup: 0, holdTime: 0,
    grounded: true,
  };
}

function resetPositions() {
  G.chars = [
    makeChar(0, 70, 0), makeChar(0, 125, 1),
    makeChar(1, 250, 0), makeChar(1, 195, 1),
  ];
  G.ball = { x: W / 2, y: 40, vx: 0, vy: 0, holder: null, fire: 0 };
  G.particles = [];
}

function startMatch() {
  G.score = [0, 0];
  G.timeLeft = TUNING.matchSeconds;
  G.golden = false;
  G.banner = ''; G.bannerTimer = 0;
  resetPositions();
  G.state = 'play';
  sfx.whistle();
}

// =====================================================================
//  Customize screen: each player changes their own team with their keys.
//  P1: W/S = row up/down, A/D = change.  P2: I/K and J/L.  Space = play.
// =====================================================================
const MENU_ROWS = [
  { label: 'NAME', key: 'name' },
  { label: 'JERSEY', key: 'jersey' },
  { label: 'A SKIN', key: 'skin', slot: 0 },
  { label: 'A HAIR', key: 'hairStyle', slot: 0 },
  { label: 'A HAIR COLOR', key: 'hairColor', slot: 0 },
  { label: 'B SKIN', key: 'skin', slot: 1 },
  { label: 'B HAIR', key: 'hairStyle', slot: 1 },
  { label: 'B HAIR COLOR', key: 'hairColor', slot: 1 },
  { label: 'FIRE', key: 'fire' },
  { label: 'EXPLOSION', key: 'boom' },
  { label: 'BALL', key: 'ball' },
];
const TEAM_LISTS = { fire: FIRE_STYLES, boom: BOOM_STYLES };
const LIST_SIZE = { skin: SKIN_COLORS.length, hairStyle: HAIR_STYLES.length, hairColor: HAIR_COLORS.length };

// fromMenu = opened from the pause menu: Space/Escape go back to it and the match continues.
function openCustomize(fromMenu = false) {
  G.state = 'custom';
  G.customReturn = fromMenu;
  G.menuRow = [0, 0];
  G.typing = -1;
  G.preview = [makeChar(0, 50, 0, 58), makeChar(0, 110, 1, 58), makeChar(1, 270, 0, 58), makeChar(1, 210, 1, 58)];
  G.demoFire = null;
  G.particles = [];
}

function changeLook(t, row, dir) {
  const team = LOOKS.teams[t];
  if (row.key === 'name') { G.typing = t; G.oldName = team.name; team.name = ''; return; } // start typing a new name
  if (row.key === 'jersey') {
    const other = LOOKS.teams[1 - t].jersey; // both teams can't wear the same color
    do team.jersey = (team.jersey + dir + JERSEYS.length) % JERSEYS.length; while (team.jersey === other);
  } else if (row.key === 'ball') {
    LOOKS.ball = (LOOKS.ball + dir + BALLS.length) % BALLS.length;
  } else if (TEAM_LISTS[row.key]) {
    const n = TEAM_LISTS[row.key].length;
    team[row.key] = (team[row.key] + dir + n) % n;
    // show a little preview on this team's side of the screen
    if (row.key === 'boom') explode(t * 160 + 80, 38, t);
    else G.demoFire = { x: t * 160 + 20, y: 46, vx: 200, vy: -60, fire: 1, team: t, time: 0.55 };
  } else {
    const ch = team.chars[row.slot], n = LIST_SIZE[row.key];
    ch[row.key] = (ch[row.key] + dir + n) % n;
  }
  audio.beep(dir > 0 ? 700 : 500, 0.04, 'square', 0.04);
}

function updateCustomize() {
  // previews of fire and explosions
  updateParticles(DT);
  const d = G.demoFire;
  if (d) {
    d.x += d.vx * DT; d.y += d.vy * DT; d.vy += TUNING.ballGravity * DT; d.time -= DT;
    spawnFire(d, d.team);
    if (d.time <= 0) G.demoFire = null;
  }
  if (G.typing >= 0) return;
  if (G.customReturn) {
    if (pressed[CONTROLS.start] || pressed[CONTROLS.menu]) { G.state = 'menu'; return; }
  } else if (pressed[CONTROLS.start]) { startMatch(); return; }
  for (const t of [0, 1]) {
    const k = t === 0 ? CONTROLS.p1 : CONTROLS.p2;
    const n = MENU_ROWS.length;
    if (pressed[k.jump]) G.menuRow[t] = (G.menuRow[t] + n - 1) % n;
    if (pressed[k.cancel]) G.menuRow[t] = (G.menuRow[t] + 1) % n;
    const row = MENU_ROWS[G.menuRow[t]];
    if (pressed[k.left]) changeLook(t, row, -1);
    else if (pressed[k.right]) changeLook(t, row, 1);
    if (G.typing >= 0) return;
  }
}

// While a name is being typed, every key goes into the name. Enter finishes.
function handleTyping(e) {
  e.preventDefault();
  const team = LOOKS.teams[G.typing];
  const k = e.key;
  if (k === 'Enter' || k === 'Escape') {
    // Escape or an empty name keeps the old name
    if (k === 'Escape' || !team.name.trim()) team.name = G.oldName || DEFAULT_NAMES[G.typing];
    else team.name = team.name.trim();
    G.typing = -1;
    audio.beep(800, 0.06, 'square', 0.04);
  } else if (k === 'Backspace') {
    team.name = team.name.slice(0, -1);
  } else if (k.length === 1 && /[a-z0-9 ]/i.test(k) && team.name.length < 6) {
    team.name += k.toUpperCase();
  }
}

// =====================================================================
//  Input
// =====================================================================
const keys = {};
let pressed = {};
const GAME_KEYS = new Set([
  ...Object.values(CONTROLS.p1), ...Object.values(CONTROLS.p2),
  CONTROLS.start, CONTROLS.pause, CONTROLS.mute, CONTROLS.customize, CONTROLS.menu,
  'enter', 'arrowup', 'arrowdown',
]);

addEventListener('keydown', (e) => {
  if (G.state === 'custom' && G.typing >= 0) { handleTyping(e); return; }
  const k = e.key.toLowerCase();
  if (GAME_KEYS.has(k)) e.preventDefault();
  if (!keys[k]) pressed[k] = true;
  keys[k] = true;
  audio.unlock();
  music.start();
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

// During a match, closing or reloading the tab by accident (e.g. Ctrl+W) asks "Leave site?" first.
const MATCH_STATES = new Set(['play', 'scored', 'paused', 'menu']);
addEventListener('beforeunload', (e) => {
  if (MATCH_STATES.has(G.state) || (G.state === 'custom' && G.customReturn)) {
    e.preventDefault();
    e.returnValue = '';
  }
});

function teamInput(team) {
  const c = team === 0 ? CONTROLS.p1 : CONTROLS.p2;
  return {
    jump: !!keys[c.jump], jumpPressed: !!pressed[c.jump],
    left: !!keys[c.left], right: !!keys[c.right],
    cancelPressed: !!pressed[c.cancel],
  };
}

// =====================================================================
//  Sound (tiny beeps, no files)
// =====================================================================
const audio = {
  ctx: null,
  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    } else if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  beep(freq, dur = 0.08, type = 'square', vol = 0.06, slideTo = 0, delay = 0) {
    if (G.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  },
};
let lastBounceSound = 0;
const sfx = {
  jump() { audio.beep(260, 0.07, 'square', 0.04, 420); },
  throw() { audio.beep(500, 0.06, 'triangle', 0.06, 800); },
  bounce() {
    const now = performance.now();
    if (now - lastBounceSound < 60) return;
    lastBounceSound = now;
    audio.beep(110, 0.06, 'triangle', 0.12);
  },
  rim() { audio.beep(880, 0.06, 'square', 0.04); },
  board() { audio.beep(180, 0.05, 'square', 0.04); },
  steal() { audio.beep(330, 0.05, 'sawtooth', 0.04, 200); },
  basket() { [523, 659, 784, 1046].forEach((f, i) => audio.beep(f, 0.12, 'square', 0.05, 0, i * 0.08)); },
  whistle() { audio.beep(1500, 0.35, 'square', 0.04, 1400); },
  boom() { audio.beep(220, 0.35, 'sawtooth', 0.06, 40); },
};

// =====================================================================
//  Background music: MUSIC.file if it exists, otherwise an original loop
// =====================================================================
const music = {
  started: false, el: null, synth: false, gain: null, noise: null, timer: null, nextTime: 0, step: 0,

  // Called on the first key press (browsers only allow sound after the player does something).
  start() {
    if (this.started) return;
    this.started = true;
    const el = new Audio(MUSIC.file);
    el.loop = true;
    el.volume = MUSIC.volume;
    el.addEventListener('error', () => this.startSynth());
    el.play().then(() => { this.el = el; this.applyMute(); }).catch(() => this.startSynth());
  },

  applyMute() {
    if (this.el) this.el.muted = G.muted;
    if (this.gain) this.gain.gain.value = G.muted ? 0 : MUSIC.volume * 0.6;
  },

  // ----- original chiptune loop (118 BPM, 4 bars: Dm - Gm - Bb - A) -----
  startSynth() {
    if (this.synth || !audio.ctx) return;
    this.synth = true;
    const ctx = audio.ctx;
    this.gain = ctx.createGain();
    this.gain.connect(ctx.destination);
    this.applyMute();
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.nextTime = ctx.currentTime + 0.1;
    this.step = 0;
    this.timer = setInterval(() => this.schedule(), 25);
  },

  schedule() {
    const ctx = audio.ctx, stepLen = 60 / 118 / 4;
    if (this.nextTime < ctx.currentTime - 0.5) this.nextTime = ctx.currentTime + 0.05; // tab was asleep
    while (this.nextTime < ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += stepLen;
      this.step = (this.step + 1) % 64;
    }
  },

  playStep(s, t) {
    const bar = Math.floor(s / 16), i = s % 16;
    const ROOTS = [38, 43, 46, 45];                                        // D2 G2 Bb2 A2
    const CHORDS = [[62, 65, 69], [62, 67, 70], [62, 65, 70], [61, 64, 69]]; // Dm Gm Bb A
    const BASS = { 0: 0, 3: 12, 6: 0, 8: 7, 10: 12, 11: 10, 14: 7 };        // funky octave pattern
    const r = ROOTS[bar];
    if (i % 4 === 0) this.kick(t);
    if (i === 4 || i === 12) this.noiseHit(t, 'bandpass', 1500, 0.18, 0.1);  // clap
    if (i % 4 === 2) this.noiseHit(t, 'highpass', 7000, 0.07, 0.04);       // hi-hat
    if (BASS[i] !== undefined) this.tone(r + BASS[i], t, 0.12, 'sawtooth', 0.13, 700);
    if (i === 6 || i === 14 || (bar === 3 && i === 15)) for (const n of CHORDS[bar]) this.tone(n, t, 0.09, 'square', 0.025, 2500);
  },

  tone(midi, t, dur, type, vol, cutoff) {
    const ctx = audio.ctx;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type;
    o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    f.type = 'lowpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.gain);
    o.start(t); o.stop(t + dur + 0.02);
  },

  kick(t) {
    const ctx = audio.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    o.connect(g).connect(this.gain);
    o.start(t); o.stop(t + 0.17);
  },

  noiseHit(t, type, freq, vol, dur) {
    const ctx = audio.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise;
    f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.gain);
    src.start(t); src.stop(t + dur + 0.02);
  },
};
window.cosmos.music = music;

// =====================================================================
//  Physics: players (2 points + a stick) and ball
// =====================================================================
function angleOf(c) { return Math.atan2(c.h.x - c.f.x, c.f.y - c.h.y); }

function shoulder(c) { return { x: lerp(c.f.x, c.h.x, 0.8), y: lerp(c.f.y, c.h.y, 0.8) }; }

function armDir(c) {
  const bodyDown = Math.atan2(c.f.x - c.h.x, c.f.y - c.h.y);
  const th = bodyDown + c.facing * c.arm;
  return { x: Math.sin(th), y: Math.cos(th) };
}

function handPos(c) {
  const s = shoulder(c), d = armDir(c);
  return { x: s.x + d.x * ARM_LEN, y: s.y + d.y * ARM_LEN };
}

function heldBallPos(c) {
  const s = shoulder(c), d = armDir(c);
  const r = ARM_LEN + BALL_R - 1;
  return { x: s.x + d.x * r, y: s.y + d.y * r };
}

function setVel(p, vx, vy) { p.px = p.x - vx * DT; p.py = p.y - vy * DT; }

function integrate(p, g) {
  const vx = (p.x - p.px) * 0.998, vy = (p.y - p.py) * 0.998;
  p.px = p.x; p.py = p.y;
  p.x += vx; p.y += vy + g;
}

function updateCharControls(c, inp, dt) {
  c.jumpCd = Math.max(0, c.jumpCd - dt);
  c.noPickup = Math.max(0, c.noPickup - dt);

  // Lean: only moves while a tilt key is held, otherwise goes smoothly back upright.
  if (inp.left && !inp.right) c.target = Math.max(-TUNING.maxLean, c.target - TUNING.tiltSpeed * dt);
  else if (inp.right && !inp.left) c.target = Math.min(TUNING.maxLean, c.target + TUNING.tiltSpeed * dt);
  else c.target = approach(c.target, 0, TUNING.returnSpeed * dt);

  // Jump (on key press) and start the arm swing.
  if (inp.jumpPressed) {
    c.swinging = true;
    c.holdTime = 0;
    if (c.grounded && c.jumpCd <= 0) {
      const a = angleOf(c);
      const vx = TUNING.jumpSpeed * Math.sin(a) * 0.9;
      const vy = -TUNING.jumpSpeed * Math.max(0.55, Math.cos(a));
      c.f.y -= 1; c.h.y -= 1;
      setVel(c.f, vx, vy); setVel(c.h, vx, vy);
      c.jumpCd = 0.3;
      c.grounded = false;
      sfx.jump();
    }
  }

  // Cancel key (S / K): stop charging, so letting go of jump keeps the ball.
  if (inp.cancelPressed && c.swinging) {
    c.swinging = false;
    c.holdTime = 0;
  }

  // Arm: goes up while jump is held and stays up; the ball is thrown only when the key is let go.
  // The longer the key is held, the harder the shot (see TUNING.fullPowerTime).
  let release = false;
  if (c.swinging && inp.jump) {
    c.arm = Math.min(ARM_MAX, c.arm + TUNING.armSwingSpeed * dt);
    c.holdTime += dt;
  } else {
    if (c.swinging) release = true;
    c.swinging = false;
    c.arm = approach(c.arm, ARM_REST, 6 * dt);
  }
  if (release && G.ball.holder === c) throwBall(c);
}

function balance(c, dt) {
  const dx = c.h.x - c.f.x, dy = c.h.y - c.f.y;
  const L = Math.hypot(dx, dy) || 1;
  const a = Math.atan2(dx, -dy);
  const tx = -dy / L, ty = dx / L; // direction the head moves when the lean grows
  const rvx = (c.h.x - c.h.px) - (c.f.x - c.f.px);
  const rvy = (c.h.y - c.h.py) - (c.f.y - c.f.py);
  const w = (rvx * tx + rvy * ty) / L; // radians per step
  const wWanted = clamp(wrapAngle(c.target - a) * TUNING.balanceGain, -7, 7) * dt;
  const k = c.grounded ? TUNING.balanceStrength : TUNING.airControl;
  const dv = (wWanted - w) * k * L;
  if (c.grounded) {
    c.h.px -= tx * dv; c.h.py -= ty * dv;
  } else {
    const s = M_HEAD + M_FEET;
    c.h.px -= tx * dv * M_FEET / s; c.h.py -= ty * dv * M_FEET / s;
    c.f.px += tx * dv * M_HEAD / s; c.f.py += ty * dv * M_HEAD / s;
  }
}

function stick(c) {
  const dx = c.h.x - c.f.x, dy = c.h.y - c.f.y;
  const d = Math.hypot(dx, dy) || 0.001;
  const diff = (d - BODY_LEN) / d;
  // Feet planted on the floor act much heavier, so leaning does not make them slide.
  const mf = c.grounded ? M_FEET * 8 : M_FEET;
  const s = M_HEAD + mf;
  c.h.x -= dx * diff * mf / s; c.h.y -= dy * diff * mf / s;
  c.f.x += dx * diff * M_HEAD / s; c.f.y += dy * diff * M_HEAD / s;
}

function boundsPoint(p, r, floorY) {
  if (p.y > floorY) p.y = floorY;
  if (p.y < r) p.y = r;
  if (p.x < r) p.x = r;
  if (p.x > W - r) p.x = W - r;
}

function afterBounds(p, r, floorY) {
  if (p.y >= floorY - 0.01 && p.y - p.py > 0) p.py = p.y;            // stop falling
  if ((p.x <= r + 0.01 && p.x - p.px < 0) || (p.x >= W - r - 0.01 && p.x - p.px > 0)) p.px = p.x; // stop at walls
}

// Push two players apart (bodies are thick sticks).
function pushSamples(a, b) {
  const samples = [[1, 0, HEAD_R], [0.5, 0.5, BODY_R], [0, 1, BODY_R]];
  for (const [wh, wf, ra] of samples) {
    const px = a.h.x * wh + a.f.x * wf, py = a.h.y * wh + a.f.y * wf;
    const q = closestOnSeg(px, py, b.f, b.h);
    const minD = ra + BODY_R + 0.5;
    let dx = px - q.x, dy = py - q.y;
    let d = Math.hypot(dx, dy);
    if (d >= minD) continue;
    if (d < 1e-3) { dx = a.f.x < b.f.x ? -1 : 1; dy = 0; d = 1; }
    const nx = dx / d, ny = dy / d;
    const pen = (minD - Math.min(d, minD)) * 0.5;
    const wa = wh * wh + wf * wf;
    a.h.x += nx * pen * wh / wa; a.h.y += ny * pen * wh / wa;
    a.f.x += nx * pen * wf / wa; a.f.y += ny * pen * wf / wa;
    const bh = q.t, bf = 1 - q.t, wb = bh * bh + bf * bf;
    b.h.x -= nx * pen * bh / wb; b.h.y -= ny * pen * bh / wb;
    b.f.x -= nx * pen * bf / wb; b.f.y -= ny * pen * bf / wb;
  }
}

const NO_INPUT = { jump: false, jumpPressed: false, left: false, right: false, cancelPressed: false };

function updatePlayers(dt, frozen = false) {
  const inputs = frozen ? [NO_INPUT, NO_INPUT] : [teamInput(0), teamInput(1)];
  const g = TUNING.gravity * dt * dt;
  for (const c of G.chars) updateCharControls(c, inputs[c.team], dt);
  for (const c of G.chars) {
    integrate(c.f, g); integrate(c.h, g);
    balance(c, dt);
  }
  for (let it = 0; it < 4; it++) {
    for (let i = 0; i < G.chars.length; i++)
      for (let j = i + 1; j < G.chars.length; j++) {
        pushSamples(G.chars[i], G.chars[j]);
        pushSamples(G.chars[j], G.chars[i]);
      }
    for (const c of G.chars) {
      stick(c);
      boundsPoint(c.f, 2, FLOOR);
      boundsPoint(c.h, HEAD_R, FLOOR - HEAD_R);
    }
  }
  for (const c of G.chars) {
    afterBounds(c.f, 2, FLOOR);
    afterBounds(c.h, HEAD_R, FLOOR - HEAD_R);
    c.grounded = c.f.y >= FLOOR - 0.5;
    if (c.grounded) c.f.px = c.f.x - (c.f.x - c.f.px) * TUNING.feetFriction;
    if (c.h.y >= FLOOR - HEAD_R - 0.5) c.h.px = c.h.x - (c.h.x - c.h.px) * 0.6;
  }
}

function throwBall(c) {
  const b = G.ball;
  const charge = clamp(c.holdTime / TUNING.fullPowerTime, 0, 1);
  const speed = lerp(TUNING.throwSpeedMin, TUNING.throwSpeedMax, charge);
  // Shot direction: forward-up, bent by the lean (lean back = high lob, lean forward = flat shot).
  const a = angleOf(c) * TUNING.leanAim + c.facing * TUNING.shotAngle;
  const cvx = ((c.f.x - c.f.px) + (c.h.x - c.h.px)) / 2 / DT;
  b.vx = Math.sin(a) * speed + cvx * 0.6;
  b.vy = -Math.cos(a) * speed; // jump's up/down speed is ignored so power depends only on hold time
  aimAssist(b, c.team);
  b.holder = null;
  b.fire = 0.4 + charge * 0.6; // fire trail: bigger for harder shots
  b.fireTeam = c.team;         // the shooter's team picks the fire style
  c.swinging = false;
  for (const o of G.chars) if (o.team === c.team) o.noPickup = Math.max(o.noPickup, o === c ? 0.35 : 0.25);
  sfx.throw();
}

// Slight aim help: keeps the shot's angle, but nudges its power (by at most TUNING.aimAssist)
// toward the power that would drop the ball into the team's hoop.
function aimAssist(b, team) {
  if (TUNING.aimAssist <= 0) return;
  const hp = HOOPS.find((h) => h.scorer === team);
  const tx = (hp.minX + hp.maxX) / 2, ty = RIM_Y - 1;
  const dx = tx - b.x;
  if (Math.sign(dx) !== Math.sign(b.vx) || Math.abs(dx) < 8) return; // not shooting toward the hoop
  const v = Math.hypot(b.vx, b.vy);
  const cos = Math.abs(b.vx) / v, tan = -b.vy / Math.abs(b.vx);
  const ax = Math.abs(dx), up = b.y - ty;
  const k = ax * tan - up;
  if (k <= 0) return; // this angle can never reach the hoop
  const g = TUNING.ballGravity;
  const vNeed = Math.sqrt((g * ax * ax) / (2 * cos * cos * k));
  // only help shots that come down into the hoop, not ones hitting it from below
  const t = ax / (vNeed * cos);
  if (-vNeed * cos * tan + g * t <= 0) return;
  const maxChange = v * TUNING.aimAssist;
  const newV = v + clamp(vNeed - v, -maxChange, maxChange);
  b.vx *= newV / v; b.vy *= newV / v;
}

function bounceBall(b, nx, ny, e) {
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; return -vn; }
  return 0;
}

function collideBallRect(b, r) {
  const cx = clamp(b.x, r.x, r.x + r.w), cy = clamp(b.y, r.y, r.y + r.h);
  let dx = b.x - cx, dy = b.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 >= BALL_R * BALL_R) return;
  let nx, ny;
  if (d2 < 1e-6) { // centre inside the board: push out sideways
    nx = b.x < r.x + r.w / 2 ? -1 : 1; ny = 0;
    b.x = nx < 0 ? r.x - BALL_R : r.x + r.w + BALL_R;
  } else {
    const d = Math.sqrt(d2);
    nx = dx / d; ny = dy / d;
    b.x = cx + nx * BALL_R; b.y = cy + ny * BALL_R;
  }
  if (bounceBall(b, nx, ny, 0.6) > 40) sfx.board();
}

function collideBallPoint(b, p, r) {
  const dx = b.x - p.x, dy = b.y - p.y;
  const d = Math.hypot(dx, dy);
  const minD = BALL_R + r;
  if (d >= minD || d < 1e-6) return;
  const nx = dx / d, ny = dy / d;
  b.x = p.x + nx * minD; b.y = p.y + ny * minD;
  if (bounceBall(b, nx, ny, 0.55) > 30) sfx.rim();
}

function updateBall(dt) {
  const b = G.ball;
  if (b.holder) {
    const prevY = b.y;
    const p = heldBallPos(b.holder);
    b.x = p.x; b.y = p.y; b.vx = 0; b.vy = 0;
    checkScore(prevY); // dunks in the opponent's hoop count
    return;
  }
  const SUB = 4, sdt = dt / SUB;
  for (let s = 0; s < SUB; s++) {
    const prevY = b.y;
    b.vy += TUNING.ballGravity * sdt;
    b.x += b.vx * sdt; b.y += b.vy * sdt;
    // floor
    if (b.y > FLOOR - BALL_R) {
      b.y = FLOOR - BALL_R;
      if (b.vy > 0) {
        b.fire = 0; // fire goes out when the ball hits the floor
        if (b.vy > 60) sfx.bounce();
        b.vy = -b.vy * TUNING.ballBounce;
        if (Math.abs(b.vy) < 20) b.vy = 0;
        b.vx *= 0.92;
      }
    }
    if (b.y >= FLOOR - BALL_R - 0.01) b.vx *= 0.997; // rolling
    // walls and ceiling
    if (b.x < BALL_R) { b.x = BALL_R; b.vx = Math.abs(b.vx) * 0.7; }
    if (b.x > W - BALL_R) { b.x = W - BALL_R; b.vx = -Math.abs(b.vx) * 0.7; }
    if (b.y < -150) { b.y = -150; b.vy = Math.abs(b.vy) * 0.7; } // ball may fly above the screen
    // hoops
    for (const hp of HOOPS) {
      collideBallRect(b, hp.board);
      collideBallPoint(b, hp.front, 1.5);
    }
    checkScore(prevY);
  }
  if (b.fire > 0 && !b.hidden) spawnFire(b);
}

// ---- particles: fire trail and score explosion ----
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rainbowPal = () => { const c = pick(RAINBOW); return [c, c, c, '#333355']; };

// b = anything with x, y, vx, vy, fire (strength 0..1); team = whose fire style to use
function spawnFire(b, team = b.fireTeam) {
  const st = FIRE_STYLES[LOOKS.teams[team].fire];
  if (st.none) return;
  const n = st.sparks ? 1 + Math.round(b.fire) : Math.round(1 + 2 * b.fire);
  const spread = st.sparks ? 60 : 30;
  for (let i = 0; i < n; i++) {
    const life = 0.2 + Math.random() * 0.25 * (0.5 + b.fire);
    G.particles.push({
      x: b.x + rnd(-2, 2), y: b.y + rnd(-2, 2),
      vx: -b.vx * 0.1 + rnd(-spread, spread) / 2, vy: -b.vy * 0.1 + rnd(-spread, spread) / 2 - 20,
      life, max: life, g: st.sparks ? 40 : -30, drag: 0,
      pal: st.rainbow ? rainbowPal() : st.pal, small: !!st.sparks,
    });
  }
}

// Small explosion at (x, y) in the scoring team's style.
function explode(x, y, team) {
  const st = BOOM_STYLES[LOOKS.teams[team].boom];
  if (st.none) return;
  const j = JERSEYS[LOOKS.teams[team].jersey];
  for (let i = 0; i < 34; i++) {
    const a = rnd(0, Math.PI * 2), sp = st.confetti ? rnd(40, 120) : rnd(50, 170);
    const life = st.confetti ? rnd(0.45, 0.7) : rnd(0.2, 0.45);
    G.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (st.confetti ? 90 : 0),
      life, max: life, g: st.confetti ? 220 : 60, drag: st.confetti ? 1.5 : 3,
      pal: st.confetti ? rainbowPal() : st.team ? ['#ffffff', j.main, j.dark, '#222233'] : st.pal,
      star: !!st.star, confetti: !!st.confetti,
    });
  }
  if (st.ring) G.particles.push({ ring: true, x, y, r: 2, vr: 90, life: 0.3, max: 0.3, col: st.ring });
  sfx.boom();
}

function updateParticles(dt) {
  for (const p of G.particles) {
    p.life -= dt;
    if (p.ring) { p.r += p.vr * dt; continue; }
    const k = Math.max(0, 1 - p.drag * dt);
    p.vx *= k; p.vy *= k;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += p.g * dt; // negative g = flames rise
  }
  G.particles = G.particles.filter((p) => p.life > 0);
}

function checkScore(prevY) {
  if (G.state !== 'play') return;
  const b = G.ball;
  if (!(prevY < RIM_Y && b.y >= RIM_Y)) return;
  for (const hp of HOOPS) {
    if (b.x > hp.minX && b.x < hp.maxX) {
      // Ball in someone's hand: only a dunk in the opponent's hoop counts,
      // carrying it through your own hoop (e.g. after a block) does not.
      if (b.holder && b.holder.team !== hp.scorer) return;
      G.score[hp.scorer]++;
      G.lastScorer = hp.scorer;
      G.state = 'scored';
      G.stateTimer = TUNING.slowMotionTime;
      // ball still in a hand = dunk, otherwise it was a shot
      showBanner(b.holder ? 'SLAM DUNK!' : 'SWISH!!!', teamColor(hp.scorer), TUNING.slowMotionTime);
      sfx.basket();
      explode((hp.minX + hp.maxX) / 2, RIM_Y + 2, hp.scorer);
      // ball disappears
      b.hidden = true;
      b.holder = null;
      // slow motion: players keep moving, but slower
      for (const c of G.chars)
        for (const p of [c.f, c.h]) {
          p.px = p.x - (p.x - p.px) * TUNING.slowMotion;
          p.py = p.y - (p.y - p.py) * TUNING.slowMotion;
        }
      return;
    }
  }
}

function touchesBall(c, b, extra) {
  const hand = handPos(c);
  if (dist(hand.x, hand.y, b.x, b.y) < BALL_R + TUNING.catchRange + extra) return true;
  if (dist(c.h.x, c.h.y, b.x, b.y) < BALL_R + HEAD_R + extra) return true;
  const q = closestOnSeg(b.x, b.y, c.f, c.h);
  return dist(q.x, q.y, b.x, b.y) < BALL_R + BODY_R + extra;
}

function ballContacts() {
  const b = G.ball;
  if (b.holder) {
    const holder = b.holder;
    for (const c of G.chars) {
      if (c.team === holder.team || c.noPickup > 0) continue;
      const hand = handPos(c);
      const hit = dist(hand.x, hand.y, b.x, b.y) < BALL_R + 3 || dist(c.h.x, c.h.y, b.x, b.y) < BALL_R + HEAD_R;
      if (hit) {
        // knocked loose
        let nx = b.x - c.h.x, ny = b.y - c.h.y;
        const d = Math.hypot(nx, ny) || 1;
        nx /= d; ny /= d;
        b.vx = nx * 120 + ((c.h.x - c.h.px) / DT) * 0.5;
        b.vy = Math.min(-80, ny * 120);
        b.holder = null;
        holder.noPickup = 0.5;
        c.noPickup = 0.12;
        sfx.steal();
        return;
      }
    }
  } else {
    let best = null, bestD = Infinity;
    for (const c of G.chars) {
      if (c.noPickup > 0 || !touchesBall(c, b, 1)) continue;
      const hand = handPos(c);
      const d = dist(hand.x, hand.y, b.x, b.y);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (best) { b.holder = best; b.fire = 0; }
  }
}

// =====================================================================
//  Game flow
// =====================================================================
function showBanner(text, color, time) { G.banner = text; G.bannerColor = color; G.bannerTimer = time; }

function step(dt) {
  if (pressed[CONTROLS.mute]) { G.muted = !G.muted; music.applyMute(); }

  if (G.state === 'title') {
    if (pressed[CONTROLS.start]) openCustomize();
    return;
  }
  if (G.state === 'custom') { updateCustomize(); return; }
  if (G.state === 'over') {
    if (pressed[CONTROLS.start]) startMatch();
    else if (pressed[CONTROLS.customize]) openCustomize();
    return;
  }
  if (G.state === 'menu') { updateMenu(); return; }
  if (pressed[CONTROLS.menu]) { // Escape: open the pause menu, everything is kept
    if (G.state !== 'paused') G.pausedFrom = G.state;
    G.state = 'menu';
    G.menuSel = 0;
    return;
  }
  if (pressed[CONTROLS.pause]) {
    if (G.state === 'paused') G.state = G.pausedFrom;
    else { G.pausedFrom = G.state; G.state = 'paused'; }
  }
  if (G.state === 'paused') return;

  if (G.state === 'scored') {
    // After a basket: slow motion, ball gone, keys ignored.
    updatePlayers(dt * TUNING.slowMotion, true);
    updateParticles(dt * TUNING.slowMotion);
  } else {
    updatePlayers(dt);
    updateBall(dt);
    if (G.state === 'play') ballContacts();
    updateParticles(dt);
  }
  G.bannerTimer = Math.max(0, G.bannerTimer - dt);

  if (G.state === 'play') {
    G.timeLeft = Math.max(0, G.timeLeft - dt);
    if (G.timeLeft <= 0) {
      if (G.score[0] !== G.score[1]) endMatch();
      else if (!G.golden) {
        G.golden = true;
        showBanner('GOLDEN POINT', '#ffd84a', 2);
        sfx.whistle();
      }
    }
  } else if (G.state === 'scored') {
    G.stateTimer -= dt;
    if (G.stateTimer <= 0) {
      if (G.golden || G.timeLeft <= 0) endMatch();
      else { resetPositions(); G.state = 'play'; }
    }
  }
}

// Pause menu (Escape). Move with W/S, I/K or arrows; choose with Space or Enter; Escape = resume.
const PAUSE_ITEMS = ['RESUME', 'CHANGE TEAMS', 'NEW MATCH'];

function updateMenu() {
  const n = PAUSE_ITEMS.length;
  const up = pressed[CONTROLS.p1.jump] || pressed[CONTROLS.p2.jump] || pressed.arrowup;
  const down = pressed[CONTROLS.p1.cancel] || pressed[CONTROLS.p2.cancel] || pressed.arrowdown;
  if (up) G.menuSel = (G.menuSel + n - 1) % n;
  if (down) G.menuSel = (G.menuSel + 1) % n;
  if (up || down) audio.beep(600, 0.03, 'square', 0.03);
  if (pressed[CONTROLS.menu]) { G.state = G.pausedFrom; return; }
  if (pressed[CONTROLS.start] || pressed.enter) {
    const item = PAUSE_ITEMS[G.menuSel];
    if (item === 'RESUME') G.state = G.pausedFrom;
    else if (item === 'CHANGE TEAMS') openCustomize(true);
    else startMatch();
  }
}

function endMatch() {
  G.state = 'over';
  sfx.whistle();
}

// =====================================================================
//  Drawing (everything is drawn pixel by pixel on a 320x180 canvas)
// =====================================================================
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

function resize() {
  const s = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H)));
  canvas.style.width = W * s + 'px';
  canvas.style.height = H * s + 'px';
}
addEventListener('resize', resize);
resize();

function rect(x, y, w, h, color, c = ctx) { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); }

function pxCircle(cx, cy, r, color, c = ctx) {
  c.fillStyle = color;
  const x0 = Math.round(cx), y0 = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt((r + 0.5) * (r + 0.5) - dy * dy));
    c.fillRect(x0 - w, y0 + dy, w * 2 + 1, 1);
  }
}

function pxLine(x0, y0, x1, y1, t, color) {
  ctx.fillStyle = color;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  const o = Math.floor(t / 2);
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    ctx.fillRect(Math.round(x) - o, Math.round(y) - o, t, t);
  }
}

// 3x5 pixel font
const FONT = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '##.'],
  ':': ['...', '.#.', '...', '.#.', '...'], '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  '-': ['...', '...', '###', '...', '...'], '.': ['...', '...', '...', '...', '.#.'],
  '/': ['..#', '..#', '.#.', '#..', '#..'], '=': ['...', '###', '...', '###', '...'],
  '_': ['...', '...', '...', '...', '###'], '<': ['..#', '.#.', '#..', '.#.', '..#'],
  '>': ['#..', '.#.', '..#', '.#.', '#..'],
  ' ': ['...', '...', '...', '...', '...'],
};

function textWidth(str, s = 1) { return str.length * 4 * s - s; }

function drawText(str, x, y, s = 1, color = '#fff', align = 'left', shadow = '#000') {
  str = String(str).toUpperCase();
  let sx = Math.round(align === 'center' ? x - textWidth(str, s) / 2 : align === 'right' ? x - textWidth(str, s) : x);
  const passes = shadow ? [[s, s, shadow], [0, 0, color]] : [[0, 0, color]];
  for (const [ox, oy, col] of passes) {
    ctx.fillStyle = col;
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT[' '];
      for (let r = 0; r < 5; r++)
        for (let k = 0; k < 3; k++)
          if (g[r][k] === '#') ctx.fillRect(sx + i * 4 * s + k * s + ox, y + r * s + oy, s, s);
    }
  }
}

// Background drawn once: dithered space sky, stars, moon, floor.
const bg = document.createElement('canvas');
bg.width = W; bg.height = H;
(function drawBackground() {
  const b = bg.getContext('2d');
  const sky = ['#07041a', '#0e0830', '#170d45', '#22115a', '#2e1670'];
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bandH = FLOOR / (sky.length - 1);
  for (let y = 0; y < FLOOR; y++) {
    const band = Math.min(sky.length - 2, Math.floor(y / bandH));
    const t = (y - band * bandH) / bandH;
    for (let x = 0; x < W; x++) {
      b.fillStyle = bayer[y & 3][x & 3] / 16 < t ? sky[band + 1] : sky[band];
      b.fillRect(x, y, 1, 1);
    }
  }
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * (FLOOR - 20));
    const c = rnd() < 0.3 ? '#9fd8ff' : rnd() < 0.5 ? '#ffe9a8' : '#ffffff';
    b.fillStyle = c; b.fillRect(x, y, 1, 1);
    if (rnd() < 0.12) { b.fillRect(x - 1, y, 3, 1); b.fillRect(x, y - 1, 1, 3); }
  }
  // ringed planet
  pxCircle(236, 30, 12, '#7b4fc9', b);
  pxCircle(239, 27, 9, '#9466e0', b);
  b.fillStyle = '#c7a6ff';
  for (let x = -20; x <= 20; x++) {
    const y = Math.round(30 + x * 0.25);
    if (Math.abs(x) > 11 || y > 31) b.fillRect(236 + x, y, 1, 1);
  }
  // small moon
  pxCircle(70, 24, 5, '#cfd3e6', b);
  b.fillStyle = '#a9aec7'; b.fillRect(68, 22, 2, 2); b.fillRect(72, 26, 1, 1);
  // floor
  b.fillStyle = '#3c2a66'; b.fillRect(0, FLOOR + 1, W, H - FLOOR - 1);
  b.fillStyle = '#7f63c4'; b.fillRect(0, FLOOR + 1, W, 1);
  b.fillStyle = '#5b4596'; b.fillRect(0, FLOOR + 2, W, 1);
  b.fillStyle = '#33235a';
  for (let x = 8; x < W; x += 16) b.fillRect(x, FLOOR + 3, 1, H - FLOOR - 3);
  b.fillStyle = '#c9b8ff'; b.fillRect(W / 2, FLOOR + 1, 1, H - FLOOR - 1);
  b.fillStyle = '#20163a'; b.fillRect(0, H - 4, W, 4);
})();

function drawHoopBack(hp) {
  const bd = hp.board;
  // bracket to the wall
  const wallX = hp.dir === 1 ? 0 : W - 6;
  rect(wallX, bd.y + 14, 6, 2, '#6b6f86');
  rect(bd.x, bd.y, bd.w, bd.h, '#e8e8ff');
  rect(hp.dir === 1 ? bd.x + bd.w - 1 : bd.x, bd.y + 18, 1, 8, '#ff3b30');
}

function drawHoopFront(hp) {
  const x0 = Math.min(hp.minX, hp.maxX), x1 = Math.max(hp.minX, hp.maxX);
  // net
  ctx.fillStyle = '#e6e6f5';
  for (let r = 1; r <= 11; r++) {
    const shrink = r * 0.35;
    const a = Math.round(x0 + 1 + shrink), b = Math.round(x1 - 1 - shrink);
    for (let x = a; x <= b; x++) if ((x + r) % 3 === 0 || x === a || x === b) ctx.fillRect(x, RIM_Y + r, 1, 1);
  }
  // rim
  rect(x0, RIM_Y - 1, x1 - x0 + 1, 2, '#ff6a1a');
  rect(hp.front.x - 1, RIM_Y - 1, 2, 2, '#ffb36b');
}

function drawChar(c) {
  const a = angleOf(c);
  const up = { x: Math.sin(a), y: -Math.cos(a) };
  const side = { x: Math.cos(a), y: Math.sin(a) };
  const P = (t) => ({ x: lerp(c.f.x, c.h.x, t), y: lerp(c.f.y, c.h.y, t) });
  const hip = P(0.38), neck = P(0.78);
  const look = LOOKS.teams[c.team].chars[c.slot];
  const jersey = JERSEYS[LOOKS.teams[c.team].jersey];
  const skin = SKIN_COLORS[look.skin], hair = HAIR_COLORS[look.hairColor];
  // legs + shoes
  for (const sgn of [-1, 1]) {
    const fx = c.f.x + side.x * 2 * sgn, fy = c.f.y + side.y * 2 * sgn;
    pxLine(hip.x, hip.y, fx, fy, 2, '#262640');
    rect(fx - 1, fy - 1, 2, 1, '#f4f4f4');
  }
  // shorts + jersey
  pxLine(hip.x, hip.y, P(0.48).x, P(0.48).y, 5, jersey.dark);
  pxLine(P(0.5).x, P(0.5).y, neck.x, neck.y, 5, jersey.main);
  drawHead(c, up, side, skin, hair, HAIR_STYLES[look.hairStyle]);
  const ex = c.h.x + side.x * c.facing * 2 + up.x * 0.5, ey = c.h.y + side.y * c.facing * 2 + up.y * 0.5;
  rect(ex, ey, 1, 1, '#000');
  // arm
  const s = shoulder(c), hnd = handPos(c);
  pxLine(s.x, s.y, hnd.x, hnd.y, 2, skin);
  // shot power bar above the ball holder while charging
  if (G.ball.holder === c && c.swinging) {
    const p = clamp(c.holdTime / TUNING.fullPowerTime, 0, 1);
    const bx = Math.round(c.h.x) - 5, by = Math.round(Math.min(c.h.y, c.f.y)) - 10;
    rect(bx - 1, by - 1, 12, 4, '#000');
    rect(bx, by, Math.round(10 * p), 2, p >= 1 ? '#ff4040' : '#ffd84a');
  }
}

// Head + hair, turned with the body. up/side are the body's directions.
function drawHead(c, up, side, skin, hair, style) {
  const back = -c.facing;
  const at = (u, s) => [c.h.x + up.x * u + side.x * s, c.h.y + up.y * u + side.y * s];
  if (style === 'LONG') { const [x0, y0] = at(2, back * 3), [x1, y1] = at(-7, back * 4); pxLine(x0, y0, x1, y1, 3, hair); }
  if (style === 'AFRO') { const [x, y] = at(1, 0); pxCircle(x, y, HEAD_R + 2, hair); }
  if (style === 'BALD' || style === 'MOHAWK') {
    pxCircle(c.h.x, c.h.y, HEAD_R, skin);
  } else {
    if (style !== 'AFRO') pxCircle(c.h.x, c.h.y, HEAD_R, hair);
    pxCircle(c.h.x - up.x, c.h.y - up.y + 1, HEAD_R - 1, skin);
  }
  if (style === 'MOHAWK') for (const k of [-3, -1.5, 0, 1.5, 3]) { const [x, y] = at(HEAD_R + 1 - Math.abs(k) * 0.3, k); rect(x - 1, y - 1, 2, 2, hair); }
  if (style === 'SPIKY') for (const k of [-3, 0, 3]) { const [x, y] = at(HEAD_R + 1.5 - (k ? 0.7 : 0), k); rect(x - 1, y - 1, 2, 2, hair); }
}

function drawBallAt(x, y, style) {
  const bs = BALLS[style];
  if (bs.beach) {
    pxCircle(x, y, BALL_R, '#ffffff');
    ctx.fillStyle = bs.main; ctx.fillRect(Math.round(x) - 2, Math.round(y) - BALL_R, 5, 2); ctx.fillRect(Math.round(x) - 3, Math.round(y) - 2, 7, 1);
    ctx.fillStyle = bs.line; ctx.fillRect(Math.round(x) - 3, Math.round(y) + 2, 7, 1); ctx.fillRect(Math.round(x) - 2, Math.round(y) + 3, 5, 2);
    return;
  }
  pxCircle(x, y, BALL_R, bs.main);
  if (bs.ring) rect(x - BALL_R - 2, y, BALL_R * 2 + 5, 1, bs.line);
  else if (bs.moon) { rect(x - 2, y, 2, 2, bs.line); rect(x + 2, y - 2, 1, 1, bs.line); rect(x + 1, y + 2, 1, 1, bs.line); }
  else {
    rect(x - BALL_R, y, BALL_R * 2 + 1, 1, bs.line);
    rect(x, y - BALL_R, 1, BALL_R * 2 + 1, bs.line);
  }
  rect(x - 2, y - 3, 1, 1, bs.shine);
}

function drawFire() {
  for (const p of G.particles) {
    const t = p.life / p.max; // 1 = just born, 0 = gone
    if (p.ring) { // expanding shockwave circle
      if (t < 0.3) continue;
      ctx.fillStyle = p.col;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        ctx.fillRect(Math.round(p.x + Math.cos(a) * p.r), Math.round(p.y + Math.sin(a) * p.r), 1, 1);
      }
      continue;
    }
    const col = p.pal[t > 0.7 ? 0 : t > 0.45 ? 1 : t > 0.2 ? 2 : 3];
    if (p.star && t > 0.35) { // little plus-shaped star
      rect(p.x, p.y, 1, 1, col); rect(p.x - 1, p.y, 1, 1, col); rect(p.x + 1, p.y, 1, 1, col);
      rect(p.x, p.y - 1, 1, 1, col); rect(p.x, p.y + 1, 1, 1, col);
      continue;
    }
    const s = p.small ? 1 : p.confetti ? 2 : t > 0.6 ? 3 : t > 0.3 ? 2 : 1;
    rect(p.x - s / 2, p.y - s / 2, s, s, col);
  }
}

function drawBall() {
  const b = G.ball;
  if (b.hidden) return;
  if (b.y < -BALL_R) { // above the screen: show a little arrow where it is
    const x = Math.round(clamp(b.x, 3, W - 4)), col = BALLS[LOOKS.ball].main;
    rect(x - 2, 2, 5, 1, col); rect(x - 1, 1, 3, 1, col); rect(x, 0, 1, 1, col);
    return;
  }
  drawBallAt(b.x, b.y, LOOKS.ball);
}

function formatTime(t) {
  const s = Math.ceil(t);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function drawHUD() {
  const n0 = teamName(0), n1 = teamName(1);
  drawText(n0, 8, 5, 1, teamColor(0));
  drawText(G.score[0], 8 + textWidth(n0) + 4, 3, 2, '#fff');
  drawText(n1, W - 8, 5, 1, teamColor(1), 'right');
  drawText(G.score[1], W - 8 - textWidth(n1) - 4, 3, 2, '#fff', 'right');
  if (G.golden) drawText('GOLDEN', W / 2, 4, 2, '#ffd84a', 'center');
  else drawText(formatTime(G.timeLeft), W / 2, 4, 2, G.timeLeft <= 10 ? '#ff6a6a' : '#fff', 'center');
  if (G.muted) drawText('MUTE', W / 2, 16, 1, '#888', 'center');
}

function overlay(alpha) { ctx.fillStyle = `rgba(0,0,0,${alpha})`; ctx.fillRect(0, 0, W, H); }

const blinkOn = () => Math.floor(performance.now() / 400) % 2 === 0;

function drawSwatch(cx, y, color) {
  rect(cx - 9, y - 1, 18, 7, '#000');
  rect(cx - 8, y, 16, 5, color);
}

function drawCustomize() {
  overlay(0.6);
  rect(W / 2, 22, 1, 130, '#5b4596');
  drawBallAt(W / 2, 10, LOOKS.ball);
  for (const c of G.preview) {
    drawChar(c);
    drawText(c.slot === 0 ? 'A' : 'B', c.h.x, 20, 1, '#c9b8ff', 'center');
  }
  drawFire();
  if (G.demoFire) drawBallAt(G.demoFire.x, G.demoFire.y, LOOKS.ball);
  for (const t of [0, 1]) {
    const ox = t * 160, team = LOOKS.teams[t], typing = G.typing === t;
    drawText(team.name + (typing && blinkOn() ? '_' : ''), ox + 80, 4, 2, teamColor(t), 'center');
    MENU_ROWS.forEach((row, i) => {
      const y = 66 + i * 8, sel = G.menuRow[t] === i, cx = ox + 118;
      drawText(row.label, ox + 8, y, 1, sel ? '#ffd84a' : '#c9b8ff');
      if (sel) { drawText('<', ox + 86, y, 1, '#ffd84a'); drawText('>', ox + 148, y, 1, '#ffd84a'); }
      if (row.key === 'name') drawText(typing ? 'TYPING' : team.name, cx, y, 1, '#fff', 'center');
      else if (row.key === 'jersey') drawSwatch(cx, y, JERSEYS[team.jersey].main);
      else if (row.key === 'ball') drawText(BALLS[LOOKS.ball].name, cx, y, 1, '#fff', 'center');
      else if (TEAM_LISTS[row.key]) drawText(TEAM_LISTS[row.key][team[row.key]].name, cx, y, 1, '#fff', 'center');
      else if (row.key === 'hairStyle') drawText(HAIR_STYLES[team.chars[row.slot].hairStyle], cx, y, 1, '#fff', 'center');
      else if (row.key === 'skin') drawSwatch(cx, y, SKIN_COLORS[team.chars[row.slot].skin]);
      else drawSwatch(cx, y, HAIR_COLORS[team.chars[row.slot].hairColor]);
    });
    const hint = typing ? 'TYPE NAME  ENTER = OK' : t === 0 ? 'W/S MOVE  A/D CHANGE' : 'I/K MOVE  J/L CHANGE';
    drawText(hint, ox + 80, 156, 1, typing ? '#ffd84a' : '#8877aa', 'center');
  }
  if (G.typing < 0 && blinkOn()) drawText(G.customReturn ? 'PRESS SPACE TO GO BACK' : 'PRESS SPACE TO PLAY', W / 2, 170, 1, '#ffd84a', 'center');
}

function render() {
  ctx.drawImage(bg, 0, 0);
  if (G.state === 'custom') { drawCustomize(); return; }
  for (const hp of HOOPS) drawHoopBack(hp);
  for (const c of G.chars) drawChar(c);
  drawFire();
  drawBall();
  for (const hp of HOOPS) drawHoopFront(hp);

  if (G.state === 'title') {
    overlay(0.6);
    drawText('COSMOS', W / 2, 18, 4, '#ffd84a', 'center');
    drawText('BASKET', W / 2, 42, 4, '#ff8a1f', 'center');
    drawText('2 PLAYERS - 1 KEYBOARD', W / 2, 68, 1, '#c9b8ff', 'center');
    drawText('P1', 60, 84, 2, teamColor(0), 'center');
    drawText('W  JUMP/SHOOT', 30, 100, 1, '#fff');
    drawText('A  TILT LEFT', 30, 108, 1, '#fff');
    drawText('D  TILT RIGHT', 30, 116, 1, '#fff');
    drawText('S  CANCEL SHOT', 30, 124, 1, '#fff');
    drawText('P2', 260, 84, 2, teamColor(1), 'center');
    drawText('I  JUMP/SHOOT', 230, 100, 1, '#fff');
    drawText('J  TILT LEFT', 230, 108, 1, '#fff');
    drawText('L  TILT RIGHT', 230, 116, 1, '#fff');
    drawText('K  CANCEL SHOT', 230, 124, 1, '#fff');
    drawText('HOLD JUMP = JUMP   LET GO = SHOOT', W / 2, 136, 1, '#c9b8ff', 'center');
    if (Math.floor(performance.now() / 500) % 2 === 0) drawText('PRESS SPACE TO START', W / 2, 146, 1, '#ffd84a', 'center');
    drawText('ESC MENU   P PAUSE   M SOUND', W / 2, 168, 1, '#8877aa', 'center');
    return;
  }

  drawHUD();
  if (G.bannerTimer > 0) drawText(G.banner, W / 2, 40, 3, G.bannerColor, 'center');

  if (G.state === 'menu') {
    overlay(0.6);
    drawText('PAUSED', W / 2, 40, 3, '#fff', 'center');
    PAUSE_ITEMS.forEach((item, i) => {
      const sel = G.menuSel === i, y = 72 + i * 18;
      drawText(sel ? '> ' + item + ' <' : item, W / 2, y, 2, sel ? '#ffd84a' : '#c9b8ff', 'center');
    });
    drawText('W/S OR I/K = MOVE   SPACE = OK   ESC = BACK', W / 2, 140, 1, '#8877aa', 'center');
  } else if (G.state === 'paused') {
    overlay(0.5);
    drawText('PAUSED', W / 2, 70, 3, '#fff', 'center');
    drawText('PRESS P TO PLAY', W / 2, 96, 1, '#c9b8ff', 'center');
  } else if (G.state === 'over') {
    overlay(0.6);
    const win = G.score[0] > G.score[1] ? 0 : 1;
    drawText(teamName(win) + ' WINS!', W / 2, 50, 4, teamColor(win), 'center');
    drawText(G.score[0] + ' - ' + G.score[1], W / 2, 84, 3, '#fff', 'center');
    if (Math.floor(performance.now() / 500) % 2 === 0) drawText('PRESS SPACE FOR REMATCH', W / 2, 120, 1, '#ffd84a', 'center');
    drawText('C = CHANGE TEAMS', W / 2, 134, 1, '#c9b8ff', 'center');
  }
}

// =====================================================================
//  Main loop (fixed 60 steps per second)
// =====================================================================
// Testing helper for the browser console: runs N frames instantly while holding some keys.
// Example: cosmos.run(30, ['w', 'd'])
window.cosmos.run = (frames, hold = []) => {
  for (const k of hold) { if (!keys[k]) pressed[k] = true; keys[k] = true; }
  for (let i = 0; i < frames; i++) { step(DT); pressed = {}; }
  for (const k of hold) keys[k] = false;
};

resetPositions();
let last = performance.now(), acc = 0;
function frame(t) {
  acc += Math.min(0.1, (t - last) / 1000);
  last = t;
  let n = 0;
  while (acc >= DT && n < 6) {
    step(DT);
    pressed = {};
    acc -= DT;
    n++;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
