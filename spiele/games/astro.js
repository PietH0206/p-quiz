// ------------------------------------------------------------
// ASTRO-ÄRGER (2–6 Spieler) – „Mensch ärgere dich nicht“ im Weltall
// Klassisch: Kreuz mit 40 Feldern (bis 4 Spieler) bzw. Stern mit 60 Feldern (5–6), je 4 Figuren, mit einer 6 raus, Schlagen schickt zurück
// in die Basis, ins Ziel nur mit passender Augenzahl (Ziel-Figuren nicht überspringen).
// Würfeln: Ist keine Figur auf der Bahn und stehen alle Ziel-Figuren schon ganz hinten,
// darf man bis zu 3× würfeln, sonst 1×. Eine 6 = nochmal würfeln.
// Extra: Auf der Bahn tauchen nach und nach ?-Felder auf (nie zu viele). Wer genau
// darauf landet, bekommt per Zufall: Teleport · Tausch mit einem Gegner · Falle setzen ·
// Niete · Nochmal würfeln. Wer auf eine Falle kommt, setzt eine Runde aus
// (bleibt aber stehen und kann geschlagen werden).
// Das Haupthandy würfelt und prüft alle Züge (Spieler schicken nur Wünsche).
// Ablauf: setup → play → final
// ------------------------------------------------------------
import { css, shuffle, avatar, paint, hostTimer } from './kit.js';
import { DEMO } from '../js/config.js';

// ---------- Spielbrett ----------
// 2–4 Spieler: klassisches Kreuz (11×11, 40 Felder, 10 pro Spieler).
// 5–6 Spieler: Stern mit 6 Armen (60 Felder, 10 pro Spieler wie beim Kreuz) – Arme 3 Felder breit,
// in der Mitte jedes Arms die Ziellinie, die Basis liegt in der Lücke neben dem Startfeld.
const SEAT_COLORS = ['#3FD0FF', '#FF4FA3', '#7CF56A', '#FFB23F', '#B48CFF', '#FF5E5E'];
const SEAT_NAMES = ['Blau', 'Pink', 'Grün', 'Orange', 'Lila', 'Rot'];
const CROSS_TRACK = [[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],
  [10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]];
const CROSS_BASE = [[[0,0],[1,0],[0,1],[1,1]], [[9,0],[10,0],[9,1],[10,1]], [[9,9],[10,9],[9,10],[10,10]], [[0,9],[1,9],[0,10],[1,10]]];
const CROSS_GOAL = [[[1,5],[2,5],[3,5],[4,5]], [[5,1],[5,2],[5,3],[5,4]], [[9,5],[8,5],[7,5],[6,5]], [[5,9],[5,8],[5,7],[5,6]]];
const CROSS_SEATS = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
const STAR_SEATS = { 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] };
function makeBoard(n) {
  n = Math.max(2, Math.min(6, n));
  if (n <= 4) {
    const g11 = ([x, y]) => [(x + 0.5) * 100 / 11, (y + 0.5) * 100 / 11];
    const secs = CROSS_SEATS[n];
    return { shape: 'cross', L: 40, track: CROSS_TRACK.map(g11), start: secs.map((k) => k * 10), goal: secs.map((k) => CROSS_GOAL[k].map(g11)),
      pad: secs.map((k) => CROSS_BASE[k].map(g11)), fs: 5.6 };
  }
  // Stern mit 6 Armen, Einheit = Feldabstand
  const ARMS = 6, SIDE = 4, rad = (deg) => deg * Math.PI / 180;
  const pts = [], goals = [], pads = [], starts = [];
  for (let j = 0; j < ARMS; j++) {
    const th = rad(-90 + j * 60);
    const u = [Math.cos(th), Math.sin(th)];
    const v1 = [2 * Math.cos(th - rad(30)), 2 * Math.sin(th - rad(30))];   // Innenecke links
    const v2 = [2 * Math.cos(th + rad(30)), 2 * Math.sin(th + rad(30))];   // Innenecke rechts
    const add = (p, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
    for (let k = 0; k <= SIDE; k++) pts.push(add(v1, k));                    // außen hoch (6 Felder)
    const tl = add(v1, SIDE), tr = add(v2, SIDE);
    const tm = [(tl[0] + tr[0]) / 2, (tl[1] + tr[1]) / 2];
    pts.push(tm, tr);                                                        // Spitze Mitte, Spitze rechts (= Start)
    for (let k = SIDE - 1; k >= 1; k--) pts.push(add(v2, k));                // wieder rein (4 Felder)
    starts.push(j * 10 + 6);
    goals.push([1, 2, 3, 4].map((m) => [tm[0] - u[0] * m, tm[1] - u[1] * m]));
    const bth = th + rad(30), bc = [5.25 * Math.cos(bth), 5.25 * Math.sin(bth)];
    const bu = [Math.cos(bth), Math.sin(bth)], bv = [-bu[1], bu[0]];
    pads.push([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b2]) => [bc[0] + (a * bu[0] + b2 * bv[0]) * 0.58, bc[1] + (a * bu[1] + b2 * bv[1]) * 0.58]));
  }
  const all = [...pts, ...pads.flat()];
  const ext = Math.max(...all.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y)))) + 0.6;
  const sc = 50 / ext;
  const T = ([x, y]) => [50 + x * sc, 50 + y * sc];
  const secs = STAR_SEATS[n];
  return { shape: 'star', L: 60, track: pts.map(T), start: secs.map((k) => starts[k]), goal: secs.map((k) => goals[k].map(T)), pad: secs.map((k) => pads[k].map(T)), fs: 0.74 * sc };
}
let B = makeBoard(4);
const EVENTS = [
  { id: 'teleport', name: 'Teleport', desc: 'Deine Figur springt auf ein zufälliges Feld', icon: '🌀' },
  { id: 'swap', name: 'Tausch', desc: 'Tausche den Platz mit einer gegnerischen Figur', icon: '🔄' },
  { id: 'trap', name: 'Falle', desc: 'Setz eine Falle – wer draufkommt, setzt aus', icon: '🕳️' },
  { id: 'niete', name: 'Niete', desc: 'Leider nichts passiert', icon: '💨' },
  { id: 'again', name: 'Nochmal würfeln', desc: 'Du darfst gleich nochmal', icon: '🎲' }
];
const DENSITY = { wenig: 2, normal: 4, viel: 6 };   // höchstens so viele ? gleichzeitig
const EVENT_MS = 2600;
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

const absOf = (seat, s) => (B.start[seat] + s) % B.L;
const relOf = (seat, abs) => (abs - B.start[seat] + B.L) % B.L;

const CSS = `
.ma { display: flex; flex-direction: column; gap: 12px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.ma-space { position: relative; margin: 0 -16px; padding: 34px 10px 4px; overflow: hidden; border-radius: 0;
  background: radial-gradient(ellipse at 20% 10%, rgba(120,60,200,.45), transparent 55%), radial-gradient(ellipse at 85% 80%, rgba(20,120,200,.4), transparent 55%), #05060F; }
.ma-space::before, .ma-space::after { content: ''; position: absolute; inset: -50%; pointer-events: none;
  background-image: radial-gradient(1px 1px at 20px 30px, #fff, transparent), radial-gradient(1px 1px at 80px 120px, #cfe, transparent), radial-gradient(1.5px 1.5px at 150px 60px, #fff, transparent),
    radial-gradient(1px 1px at 200px 180px, #fdf, transparent), radial-gradient(1px 1px at 260px 20px, #fff, transparent), radial-gradient(1.5px 1.5px at 320px 140px, #eff, transparent);
  background-size: 340px 220px; opacity: .7; animation: ma-drift 90s linear infinite; }
.ma-space::after { background-size: 210px 170px; opacity: .45; animation-duration: 140s; }
@keyframes ma-drift { to { transform: translate(-340px, 220px); } }
.ma-stage { position: relative; z-index: 1; perspective: 900px; perspective-origin: 50% 20%; }
.ma-board { position: relative; width: min(92vw, 440px); aspect-ratio: 1; margin: -2% auto 0; transform: rotateX(28deg); transform-style: preserve-3d; transform-origin: 50% 55%; }
.ma-board svg.ma-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.ma-f { position: absolute; width: var(--fs); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #2B2F55, #11132A 70%); box-shadow: inset 0 0 0 1.5px rgba(150,170,255,.35), 0 0 6px rgba(120,140,255,.25); }
.ma-f.start { box-shadow: inset 0 0 0 2.5px var(--c), 0 0 12px var(--c); background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--c) 45%, #111), #0B0C1C 75%); }
.ma-f.goal { background: radial-gradient(circle, color-mix(in srgb, var(--c) 55%, #000), #0B0C1C 80%); box-shadow: inset 0 0 0 1.5px var(--c); }
.ma-pad { position: absolute; width: calc(var(--fs) * 3.1); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, color-mix(in srgb, var(--c) 22%, transparent), transparent 70%); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 55%, transparent); }
.ma-f.base { background: radial-gradient(circle, color-mix(in srgb, var(--c) 30%, #000), #090A16 80%); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c) 70%, transparent); }
.ma-f.pick { cursor: pointer; animation: ma-pick 1s ease-in-out infinite; box-shadow: inset 0 0 0 2px #fff, 0 0 14px #fff; }
@keyframes ma-pick { 50% { transform: translate(-50%, -50%) scale(1.18); } }
.ma-planet { position: absolute; width: 23%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--c) 70%, #fff), var(--c) 35%, color-mix(in srgb, var(--c) 30%, #000) 75%); opacity: .2; filter: blur(.5px); }
.ma-q { position: absolute; width: var(--fs); aspect-ratio: 1; transform: translate(-50%, -50%); pointer-events: none; transform-style: preserve-3d; }
.ma-q span { position: absolute; left: 50%; bottom: 30%; transform: translateX(-50%) rotateX(-28deg); transform-origin: 50% 100%;
  font-size: clamp(13px, 4.2vw, 20px); font-weight: 900; color: #FFE45C; text-shadow: 0 0 6px #FFB800, 0 0 16px #FF8A00; animation: ma-bob 1.8s ease-in-out infinite; }
.ma-q::before { content: ''; position: absolute; inset: 8%; border-radius: 50%; background: radial-gradient(circle, rgba(255,220,80,.6), transparent 70%); animation: ma-glow 1.8s ease-in-out infinite; }
@keyframes ma-bob { 50% { bottom: 55%; } }
@keyframes ma-glow { 50% { opacity: .5; } }
.ma-q.new span { animation: ma-appear .8s cubic-bezier(.2,1.6,.4,1), ma-bob 1.8s .8s ease-in-out infinite; }
@keyframes ma-appear { from { opacity: 0; bottom: 140%; } }
.ma-trap { position: absolute; width: var(--fs); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, #000 0 35%, rgba(255,60,90,.7) 45%, transparent 70%); box-shadow: 0 0 14px rgba(255,60,90,.8); animation: ma-spin 3s linear infinite; }
.ma-trap::after { content: ''; position: absolute; inset: -12%; border-radius: 50%; border: 2px dashed rgba(255,90,120,.85); }
@keyframes ma-spin { to { rotate: 360deg; } }
.ma-p { position: absolute; width: calc(var(--fs) * 1.05); aspect-ratio: 1; transform: translate(-50%, -50%); transform-style: preserve-3d; transition: left .5s cubic-bezier(.4,1.4,.5,1), top .5s cubic-bezier(.4,1.4,.5,1); z-index: 3; }
.ma-p .pawn { position: absolute; left: 50%; bottom: 40%; width: 80%; height: 170%; transform: translateX(-50%) rotateX(-28deg); transform-origin: 50% 100%; pointer-events: none; }
.ma-p .pawn svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 4px 4px rgba(0,0,0,.6)) drop-shadow(0 0 6px var(--c)); }
.ma-p::before { content: ''; position: absolute; inset: 15%; border-radius: 50%; background: rgba(0,0,0,.55); filter: blur(2px); }
.ma-p.home .pawn { width: 72%; height: 150%; }
.ma-p.can { cursor: pointer; z-index: 5; }
.ma-p.can::before { inset: -60%; background: transparent; filter: none; }
.ma-p.can::after { content: ''; position: absolute; inset: -25%; border-radius: 50%; border: 2.5px solid #fff; box-shadow: 0 0 12px #fff, inset 0 0 8px #fff; animation: ma-pick 1s ease-in-out infinite; transform: none; }
.ma-p.can .pawn { animation: ma-hop .9s ease-in-out infinite; }
@keyframes ma-hop { 50% { bottom: 70%; } }
.ma-p.trapped .pawn svg { filter: grayscale(.6) drop-shadow(0 0 6px rgba(255,60,90,.9)); }
.ma-p.hit { animation: ma-zap .6s ease-out; }
@keyframes ma-zap { 30% { filter: brightness(3); } }
.ma-bar { display: flex; align-items: center; gap: 12px; }
.ma-who { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.ma-who b { font-size: 18px; } .ma-who span { font-size: 13px; color: var(--muted); }
.ma-dice { width: 64px; height: 64px; perspective: 400px; flex: none; }
.ma-cube { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform .9s cubic-bezier(.2,1.2,.3,1); }
.ma-cube.roll { animation: ma-roll .9s cubic-bezier(.3,.6,.3,1); }
@keyframes ma-roll { 0% { transform: rotateX(0) rotateY(0) translateY(0); } 40% { transform: rotateX(540deg) rotateY(320deg) translateY(-26px); } 100% { transform: var(--end); } }
.ma-face { position: absolute; inset: 0; border-radius: 12px; background: linear-gradient(145deg, #F7F8FF, #C9CCE8); box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.1), inset 0 -6px 10px rgba(0,0,0,.12);
  display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); padding: 9px; backface-visibility: hidden; }
.ma-face i { width: 10px; height: 10px; border-radius: 50%; background: #1A1A3A; place-self: center; box-shadow: inset 0 1px 1px rgba(255,255,255,.3); }
.ma-face.f1 { transform: translateZ(32px); } .ma-face.f6 { transform: rotateY(180deg) translateZ(32px); }
.ma-face.f2 { transform: rotateY(90deg) translateZ(32px); } .ma-face.f5 { transform: rotateY(-90deg) translateZ(32px); }
.ma-face.f3 { transform: rotateX(90deg) translateZ(32px); } .ma-face.f4 { transform: rotateX(-90deg) translateZ(32px); }
.ma-roll-btn { min-height: 64px; border-radius: 18px; border: 0; width: 100%; font: inherit; font-size: 20px; font-weight: 800; color: #fff; letter-spacing: .02em;
  background: linear-gradient(135deg, #7B5CFF, #3FA8FF); box-shadow: 0 10px 30px rgba(90,100,255,.45), inset 0 1px 0 rgba(255,255,255,.3); -webkit-tap-highlight-color: transparent; }
.ma-roll-btn:active { transform: scale(.97); }
.ma-roll-btn small { display: block; font-size: 12px; font-weight: 600; opacity: .85; }
.ma-msg { text-align: center; font-size: 15px; font-weight: 700; min-height: 22px; }
.ma-msg small { display: block; font-size: 12px; font-weight: 500; color: var(--muted); }
.ma-seats { display: grid; grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr)); gap: 5px; }
.ma-seat { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 6px 2px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); opacity: .6; }
.ma-seat.on { opacity: 1; border-color: var(--c); box-shadow: 0 0 14px color-mix(in srgb, var(--c) 50%, transparent); }
.ma-seat .nm { font-size: 11px; font-weight: 700; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ma-seat .dots { display: flex; gap: 3px; } .ma-seat .dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--line-2); } .ma-seat .dots i.in { background: var(--c); box-shadow: 0 0 5px var(--c); }
.ma-seat .skip { font-size: 9px; color: #FF6B8A; font-weight: 700; }
.ma-ev { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(3,4,12,.72); backdrop-filter: blur(3px); animation: ma-fade .25s; }
@keyframes ma-fade { from { opacity: 0; } }
.ma-ev-card { width: min(88vw, 360px); padding: 20px 18px; border-radius: 24px; background: linear-gradient(160deg, #1B1640, #0B0B22); border: 1px solid rgba(160,140,255,.5); box-shadow: 0 0 50px rgba(120,90,255,.45); display: flex; flex-direction: column; gap: 8px; text-align: center; }
.ma-ev-card h2 { margin: 0 0 4px; font-size: 22px; color: #FFE45C; text-shadow: 0 0 10px #FFB800; }
.ma-ev-row { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 14px; background: rgba(255,255,255,.04); border: 1px solid transparent; text-align: left; font-weight: 700; font-size: 15px; }
.ma-ev-row .ic { font-size: 22px; width: 30px; text-align: center; }
.ma-ev-row.lit { background: rgba(255,228,92,.16); border-color: #FFE45C; box-shadow: 0 0 16px rgba(255,200,60,.4); }
.ma-ev-row.won { animation: ma-won .6s ease-out 2; }
@keyframes ma-won { 50% { transform: scale(1.05); } }
.ma-ev-res { font-size: 14px; color: var(--muted); min-height: 20px; }
.ma-pills { display: grid; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
.ma-pills button { min-height: 42px; border-radius: 9px; background: transparent; border: 0; font: inherit; font-weight: 600; font-size: 14px; color: var(--muted); }
.ma-pills button[aria-pressed="true"] { background: var(--surface-hi); color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
.ma-hero { display: block; width: 100%; border-radius: 20px; }
@media (prefers-reduced-motion: reduce) { .ma-space::before, .ma-space::after, .ma-q span, .ma-p.can .pawn, .ma-trap { animation: none !important; } }
`;

const pawnSvg = (c) => `<svg viewBox="0 0 40 68" aria-hidden="true"><defs>
  <radialGradient id="pg${c.slice(1)}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="#05060F"/></radialGradient></defs>
  <ellipse cx="20" cy="62" rx="16" ry="5" fill="url(#pg${c.slice(1)})"/>
  <path d="M8 61 C 10 46, 15 40, 15 30 L25 30 C 25 40, 30 46, 32 61 Z" fill="url(#pg${c.slice(1)})"/>
  <ellipse cx="20" cy="30" rx="9" ry="3" fill="${c}"/>
  <circle cx="20" cy="17" r="11" fill="url(#pg${c.slice(1)})"/>
  <ellipse cx="20" cy="17" rx="17" ry="4" fill="none" stroke="${c}" stroke-width="1.6" opacity=".9" transform="rotate(-14 20 17)"/></svg>`;

const diceFaces = () => [1, 2, 3, 4, 5, 6].map((n) => `<div class="ma-face f${n}">${Array.from({ length: 9 }, (_, i) => (PIPS[n].includes(i + 1) ? '<i></i>' : '<span></span>')).join('')}</div>`).join('');
const FACE_ROT = { 1: 'rotateX(0) rotateY(0)', 6: 'rotateY(180deg)', 2: 'rotateY(-90deg)', 5: 'rotateY(90deg)', 3: 'rotateX(-90deg)', 4: 'rotateX(90deg)' };

export function mount(ctx) {
  css('ma-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '';
  const timer = hostTimer();
  let evTimer = null, autoTimer = null, lastRollN = null, seenQ = new Set(), lastEvKey = null;
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-astro')); } catch { return null; } })();
  const defaults = { density: 'normal', secs: 30, ...(saved || {}) };
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const seatOf = (id) => (g?.seats || []).indexOf(id);
  const colorOf = (id) => SEAT_COLORS[seatOf(id)] || '#888';

  // ---------- Regeln ----------
  const pieces = (id) => g?.pieces?.[id] || [-1, -1, -1, -1];
  function occupant(abs) {   // wer steht auf Bahnfeld abs?
    for (const id of g.seats || []) {
      const st = seatOf(id);
      const i = pieces(id).findIndex((s) => s >= 0 && s < B.L && absOf(st, s) === abs);
      if (i >= 0) return { id, i };
    }
    return null;
  }
  function settled(id) {   // nichts auf der Bahn, Ziel-Figuren ganz hinten
    const ps = pieces(id);
    if (ps.some((s) => s >= 0 && s < B.L)) return false;
    const goals = ps.filter((s) => s >= B.L).sort((a, b) => b - a);
    return goals.every((s, k) => s === B.L + 3 - k);
  }
  function target(id, i, d) {
    const st = seatOf(id), ps = pieces(id), s = ps[i];
    if (s === -1) {
      if (d !== 6) return null;
      const occ = occupant(B.start[st]);
      if (occ && occ.id === id) return null;
      return 0;
    }
    const ns = s + d;
    if (ns > B.L + 3) return null;
    if (ns >= B.L) {
      for (let k = Math.max(B.L, s + 1); k <= ns; k++) if (ps.includes(k)) return null;
      return ns;
    }
    const occ = occupant(absOf(st, ns));
    if (occ && occ.id === id) return null;
    return ns;
  }
  const legal = (id, d) => [0, 1, 2, 3].filter((i) => target(id, i, d) !== null);

  // =========================================================
  // Haupthandy = Spielleitung
  // =========================================================
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase !== 'play') { timer.clear(); return; }
    if (g.act) { handle(g.act); return; }
    const t = g.turn; if (!t) return;
    if (!players.some((p) => p.id === t.pid)) { nextTurn(); return; }
    if (t.step === 'event') {
      if (!evTimer) evTimer = setTimeout(() => { evTimer = null; resolveEvent(); }, Math.max(0, t.evAt + EVENT_MS - Date.now()));
      return;
    }
    // nur eine Möglichkeit? dann nach kurzer Pause selbst ziehen
    if (t.step === 'move' && t.moves?.length === 1 && !autoTimer) {
      autoTimer = setTimeout(() => { autoTimer = null; if (g.turn?.n === t.n && g.turn.step === 'move') doMove(t.moves[0]); }, 1100);
    }
    timer.arm(`t${t.n}-${t.step}`, t.start + g.settings.secs * 1000 + 600, () => { if (g.turn?.n === t.n) autoAct(); });
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function autoAct() {
    const t = g.turn;
    if (t.step === 'roll') roll();
    else if (t.step === 'move') doMove(t.moves[0]);
    else if (t.step === 'trap') placeTrap(randomFree());
    else if (t.step === 'swap') { const c = swapChoices(); doSwap(c[Math.floor(Math.random() * c.length)]); }
  }
  function startGame() {
    const seats = shuffle(players.map((p) => p.id)).slice(0, 6);
    B = makeBoard(seats.length);
    const pcs = Object.fromEntries(seats.map((id) => [id, [-1, -1, -1, -1]]));
    write({ phase: 'play', seats, pieces: pcs, qs: [pickQ([])], traps: null, skip: null, act: null, rounds: 0, log: null, winner: null,
      turn: { pid: seats[0], step: 'roll', tries: 0, start: Date.now(), n: 1, rollN: 0 } });
  }
  function freeFields(extraBlocked = []) {
    const blocked = new Set([...B.start, ...(g?.qs || []), ...Object.keys(g?.traps || {}).map(Number), ...extraBlocked]);
    return Array.from({ length: B.L }, (_, k) => k).filter((k) => !blocked.has(k) && !occupant(k));
  }
  function pickQ(existing) {
    const blocked = new Set([...B.start, ...existing]);
    const free = Array.from({ length: B.L }, (_, k) => k).filter((k) => !blocked.has(k) && (!g?.pieces || !occupant(k)));
    return free[Math.floor(Math.random() * free.length)];
  }
  const randomFree = () => { const f = freeFields(); return f[Math.floor(Math.random() * f.length)]; };

  function handle(a) {
    const t = g.turn;
    if (!t || a.pid !== t.pid || a.n !== t.n) { write({ act: null }); return; }
    if (a.a === 'roll' && t.step === 'roll') roll();
    else if (a.a === 'move' && t.step === 'move' && t.moves.includes(a.i)) doMove(a.i);
    else if (a.a === 'trap' && t.step === 'trap' && freeFields().includes(a.f)) placeTrap(a.f);
    else if (a.a === 'swap' && t.step === 'swap' && swapChoices().some((c) => c.id === a.id && c.i === a.i)) doSwap({ id: a.id, i: a.i });
    else write({ act: null });
  }
  function roll() {
    const t = g.turn, d = 1 + Math.floor(Math.random() * 6);
    const moves = legal(t.pid, d);
    const base = { act: null };
    const log = `${byId(t.pid).name} würfelt eine ${d}`;
    if (moves.length) { write({ ...base, turn: { ...t, step: 'move', die: d, moves, rollN: t.rollN + 1, start: Date.now() }, msg: log }); return; }
    // kein Zug möglich
    const maxTries = settled(t.pid) ? 3 : 1;
    if (d === 6 || t.tries + 1 < maxTries) {
      write({ ...base, turn: { ...t, step: 'roll', die: d, moves: null, tries: d === 6 ? t.tries : t.tries + 1, rollN: t.rollN + 1, start: Date.now() },
        msg: `${log} – ${d === 6 ? 'nochmal' : `noch ${maxTries - t.tries - 1}× würfeln`}` });
      return;
    }
    write({ ...base, turn: { ...t, step: 'done', die: d, moves: null, rollN: t.rollN + 1 }, msg: `${log} – kein Zug möglich` });
    setTimeout(() => nextTurn(), 1300);
  }
  function doMove(i) {
    const t = g.turn; if (t.step !== 'move') return;
    clearTimeout(autoTimer); autoTimer = null;
    const id = t.pid, st = seatOf(id), d = t.die;
    const ns = target(id, i, d); if (ns === null) return;
    const up = { act: null, [`pieces/${id}/${i}`]: ns };
    let msg = `${byId(id).name} zieht`;
    let ev = null;
    if (ns < B.L) {
      const abs = absOf(st, ns);
      const occ = occupant(abs);
      if (occ && occ.id !== id) { up[`pieces/${occ.id}/${occ.i}`] = -1; msg = `${byId(id).name} schlägt ${byId(occ.id).name}! 💥`; up.hitAt = { id: occ.id, i: occ.i, t: Date.now() }; }
      if (g.traps?.[abs] != null) { up[`traps/${abs}`] = null; up[`skip/${id}`] = (g.skip?.[id] || 0) + 1; msg += ' – in die Falle! Einmal aussetzen'; }
      if ((g.qs || []).includes(abs)) {
        up.qs = g.qs.filter((q) => q !== abs);
        ev = (DEMO && window.__astroForce) || EVENTS[Math.floor(Math.random() * EVENTS.length)].id;   // __astroForce nur zum Testen in der Demo
        if (ev === 'swap' && !swapChoices(id).length) ev = 'niete';
      }
    }
    // gewonnen?
    const after = pieces(id).map((s, k) => (k === i ? ns : s));
    if (after.every((s) => s >= B.L)) { write({ ...up, phase: 'final', winner: id, msg: `${byId(id).name} hat alle Figuren im Ziel! 🚀` }); return; }
    if (ev) { write({ ...up, msg: `${byId(id).name} landet auf einem ?`, turn: { ...t, step: 'event', ev, piece: i, evAt: Date.now() } }); return; }
    write({ ...up, msg });
    setTimeout(() => (d === 6 ? againTurn() : nextTurn()), 650);
  }
  function againTurn() { const t = g.turn; write({ turn: { pid: t.pid, step: 'roll', tries: 0, start: Date.now(), n: t.n + 1, rollN: t.rollN, die: t.die } }); }
  function nextTurn() {
    const seats = (g.seats || []).filter((id) => players.some((p) => p.id === id));
    if (!seats.length) return;
    let idx = seats.indexOf(g.turn?.pid);
    const skip = { ...(g.skip || {}) };
    const notes = [];
    let pid;
    for (let k = 0; k < seats.length * 2; k++) {
      idx = (idx + 1) % seats.length;
      pid = seats[idx];
      if (skip[pid] > 0) { skip[pid]--; notes.push(`${byId(pid).name} setzt aus`); continue; }
      break;
    }
    // neue Runde → evtl. neues Fragezeichen
    const newRound = seats.indexOf(pid) <= seats.indexOf(g.turn?.pid);
    let qs = g.qs || [];
    const cap = DENSITY[g.settings.density] || 4;
    if (newRound && qs.length < cap && Math.random() < 0.75) { const q = pickQ(qs); if (q != null) qs = [...qs, q]; }
    write({ skip, qs, rounds: (g.rounds || 0) + (newRound ? 1 : 0), turn: { pid, step: 'roll', tries: 0, start: Date.now(), n: (g.turn?.n || 0) + 1, rollN: g.turn?.rollN || 0, die: g.turn?.die },
      ...(notes.length ? { msg: notes.join(' · ') } : {}) });
  }
  // ---------- ?-Ereignisse ----------
  function swapChoices(id = g.turn?.pid) {
    const out = [];
    for (const o of g.seats || []) if (o !== id) pieces(o).forEach((s, i) => { if (s >= 0 && s < B.L) out.push({ id: o, i }); });
    return out;
  }
  function resolveEvent() {
    const t = g.turn; if (!t || t.step !== 'event') return;
    const id = t.pid, st = seatOf(id);
    if (t.ev === 'teleport') {
      const f = randomFree();
      if (f != null) { write({ [`pieces/${id}/${t.piece}`]: relOf(st, f), msg: `🌀 ${byId(id).name} teleportiert!` }); }
      setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), 900);
    } else if (t.ev === 'again') {
      write({ msg: `🎲 ${byId(id).name} darf nochmal würfeln` }); setTimeout(againTurn, 600);
    } else if (t.ev === 'niete') {
      write({ msg: `💨 Niete für ${byId(id).name}` }); setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), 700);
    } else if (t.ev === 'trap') {
      write({ turn: { ...t, step: 'trap', start: Date.now() }, msg: `🕳️ ${byId(id).name} setzt eine Falle` });
    } else if (t.ev === 'swap') {
      write({ turn: { ...t, step: 'swap', start: Date.now() }, msg: `🔄 ${byId(id).name} wählt eine Figur zum Tauschen` });
    }
  }
  function placeTrap(f) {
    const t = g.turn;
    write({ act: null, [`traps/${f}`]: t.pid, turn: { ...t, step: 'done' }, msg: `🕳️ Falle gesetzt` });
    setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), 700);
  }
  function doSwap(c) {
    const t = g.turn, id = t.pid;
    if (!c) { nextTurn(); return; }
    const mySt = seatOf(id), oSt = seatOf(c.id);
    const myAbs = absOf(mySt, pieces(id)[t.piece]);
    const oAbs = absOf(oSt, pieces(c.id)[c.i]);
    write({ act: null, [`pieces/${id}/${t.piece}`]: relOf(mySt, oAbs), [`pieces/${c.id}/${c.i}`]: relOf(oSt, myAbs), turn: { ...t, step: 'done' },
      msg: `🔄 ${byId(id).name} tauscht mit ${byId(c.id).name}` });
    setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), 900);
  }

  // =========================================================
  // Eingaben
  // =========================================================
  const myTurn = () => g?.phase === 'play' && g.turn?.pid === ctx.me;
  const send = (a) => db.set(`${ctx.path}/act`, { pid: ctx.me, n: g.turn.n, ...a });
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; startGame(); }
    if ((a === 'density' || a === 'secs') && ctx.isHost) {
      const settings = { ...g.settings, [a]: a === 'secs' ? Number(el.dataset.v) : el.dataset.v };
      try { localStorage.setItem('ps-astro', JSON.stringify(settings)); } catch { /* egal */ }
      db.update(ctx.path, { settings });
    }
    if (a === 'roll' && myTurn() && g.turn.step === 'roll') { el.disabled = true; send({ a: 'roll' }); }
    if (a === 'move' && myTurn() && g.turn.step === 'move') send({ a: 'move', i: Number(el.dataset.i) });
    if (a === 'trap' && myTurn() && g.turn.step === 'trap') send({ a: 'trap', f: Number(el.dataset.f) });
    if (a === 'swap' && myTurn() && g.turn.step === 'swap') send({ a: 'swap', id: el.dataset.id, i: Number(el.dataset.i) });
    if (a === 'again') write({ phase: 'setup', seats: null, pieces: null, qs: null, traps: null, skip: null, turn: null, act: null, winner: null, msg: null });
    if (a === 'end') ctx.endGame();
  }

  // =========================================================
  // Darstellung
  // =========================================================
  const pct = ([x, y]) => `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`;
  function boardHtml() {
    const t = g.turn;
    const seats = g.seats || [];
    const pickTrap = myTurn() && t.step === 'trap' ? new Set(freeFields()) : null;
    let h = `<div class="ma-board" style="--fs:${B.fs}%">`;
    // Bahnform leicht ausgeleuchtet, Sonne in der Mitte, Ziellinien
    const poly = B.track.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
    h += `<svg class="ma-lines" viewBox="0 0 100 100"><defs><radialGradient id="ma-sun"><stop offset="0" stop-color="#FFF4C8"/><stop offset=".35" stop-color="#FFB547"/><stop offset=".7" stop-color="rgba(255,120,40,.3)"/><stop offset="1" stop-color="rgba(255,120,40,0)"/></radialGradient>
      <filter id="ma-blur"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <polygon points="${poly}" fill="rgba(70,50,170,.14)" stroke="rgba(150,170,255,.28)" stroke-width=".45" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="${B.shape === 'star' ? 9 : 7}" fill="url(#ma-sun)"/>
      ${seats.map((_, k) => { const e = B.track[(B.start[k] - 1 + B.L) % B.L]; return `<polyline points="${[e, ...B.goal[k]].map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')}" fill="none" stroke="${SEAT_COLORS[k]}" stroke-opacity=".45" stroke-width=".6" stroke-linecap="round"/>`; }).join('')}</svg>`;
    B.track.forEach((c, k) => {
      const si = B.start.indexOf(k);
      const isStart = si >= 0 && si < seats.length;
      const pick = pickTrap?.has(k);
      h += `<span class="ma-f ${isStart ? 'start' : ''} ${pick ? 'pick' : ''}" style="${pct(c)};${isStart ? `--c:${SEAT_COLORS[si]}` : ''}" ${pick ? `data-a="trap" data-f="${k}"` : ''}></span>`;
    });
    seats.forEach((_, k) => {
      B.goal[k].forEach((c) => { h += `<span class="ma-f goal" style="${pct(c)};--c:${SEAT_COLORS[k]}"></span>`; });
      B.pad[k].forEach((c) => { h += `<span class="ma-f base" style="${pct(c)};--c:${SEAT_COLORS[k]}"></span>`; });
    });
    // Fallen und Fragezeichen
    Object.keys(g.traps || {}).forEach((k) => { if (B.track[k]) h += `<span class="ma-trap" style="${pct(B.track[k])}"></span>`; });
    (g.qs || []).forEach((k) => { if (!B.track[k]) return; const isNew = !seenQ.has(k); seenNow.add(k); h += `<span class="ma-q ${isNew ? 'new' : ''}" style="${pct(B.track[k])}"><span>?</span></span>`; });
    // Figuren
    const movable = myTurn() && t.step === 'move' ? new Set(t.moves) : new Set();
    const swappable = myTurn() && t.step === 'swap' ? swapChoices() : [];
    seats.forEach((id, st) => {
      pieces(id).forEach((s, i) => {
        const c = s === -1 ? B.pad[st][i] : s >= B.L ? B.goal[st][s - B.L] : B.track[absOf(st, s)];
        const can = id === ctx.me && movable.has(i);
        const sw = swappable.some((x) => x.id === id && x.i === i);
        const trapped = (g.skip?.[id] || 0) > 0 && s >= 0 && s < B.L;
        const hit = g.hitAt && g.hitAt.id === id && g.hitAt.i === i && Date.now() - g.hitAt.t < 1500;
        h += `<span class="ma-p ${s === -1 ? 'home' : ''} ${can || sw ? 'can' : ''} ${trapped ? 'trapped' : ''} ${hit ? 'hit' : ''}" data-pc="${id}-${i}" style="${pct(c)};--c:${SEAT_COLORS[st]}"
          ${can ? `data-a="move" data-i="${i}"` : sw ? `data-a="swap" data-id="${esc(id)}" data-i="${i}"` : ''}><span class="pawn">${pawnSvg(SEAT_COLORS[st])}</span></span>`;
      });
    });
    return h + '</div>';
  }
  let seenNow = new Set();
  function seatsHtml() {
    return `<div class="ma-seats" style="--n:${Math.max(3, (g.seats || []).length)}">${(g.seats || []).map((id, st) => {
      const home = pieces(id).filter((s) => s >= B.L).length;
      return `<div class="ma-seat ${g.turn?.pid === id ? 'on' : ''}" style="--c:${SEAT_COLORS[st]}">${A(byId(id), 26)}<span class="nm" style="color:${SEAT_COLORS[st]}">${esc(byId(id).name)}</span>
        <span class="dots">${[0, 1, 2, 3].map((k) => `<i class="${k < home ? 'in' : ''}"></i>`).join('')}</span>${g.skip?.[id] ? '<span class="skip">setzt aus</span>' : ''}</div>`;
    }).join('')}</div>`;
  }
  function diceHtml() {
    const d = g.turn?.die || 1;
    const rolling = g.turn?.rollN !== lastRollN && lastRollN !== null;
    return `<div class="ma-dice"><div class="ma-cube ${rolling ? 'roll' : ''}" style="--end:${FACE_ROT[d]};transform:${FACE_ROT[d]}">${diceFaces()}</div></div>`;
  }
  function eventOverlay() {
    const t = g.turn;
    if (!t || t.step !== 'event') return '';
    const el = Date.now() - t.evAt;
    const winIdx = EVENTS.findIndex((x) => x.id === t.ev);
    const done = el >= EVENT_MS - 500;
    return `<div class="ma-ev"><div class="ma-ev-card"><h2>? Überraschung!</h2><span class="muted small">${esc(byId(t.pid).name)} ist auf einem Fragezeichen gelandet</span>
      ${EVENTS.map((x, k) => `<div class="ma-ev-row ${done && k === winIdx ? 'lit won' : ''}" data-ev="${k}"><span class="ic">${x.icon}</span><span>${x.name}<br><span class="muted small" style="font-weight:500">${x.desc}</span></span></div>`).join('')}
      <div class="ma-ev-res">${done ? `<b style="color:#FFE45C">${EVENTS[winIdx].name}!</b>` : 'Das Glücksrad dreht sich …'}</div></div></div>`;
  }
  function actionHtml() {
    const t = g.turn; if (!t) return '';
    const me = myTurn();
    const p = byId(t.pid);
    let who = me ? 'Du bist dran' : `${esc(p.name)} ist dran`;
    let sub = '';
    if (t.step === 'roll') sub = settled(t.pid) && t.tries < 3 ? `Versuch ${t.tries + 1} von 3 – du brauchst eine 6` : 'Würfeln';
    if (t.step === 'move') sub = me ? `${t.die} gewürfelt – tippe eine leuchtende Figur an` : `${t.die} gewürfelt – zieht`;
    if (t.step === 'trap') sub = me ? 'Tippe auf ein freies Feld für deine Falle' : 'setzt eine Falle';
    if (t.step === 'swap') sub = me ? 'Tippe eine gegnerische Figur zum Tauschen an' : 'sucht sich eine Figur zum Tauschen aus';
    let h = `<div class="ma-bar">${diceHtml()}<div class="ma-who"><b style="color:${colorOf(t.pid)}">${who}</b><span>${sub}</span></div></div>`;
    h += `<div class="ma-msg">${esc(g.msg || '')}</div>`;
    if (me && t.step === 'roll') h += `<button class="ma-roll-btn" data-a="roll">Würfeln<small>${settled(ctx.me) ? `bis zu 3 Versuche für eine 6` : '1 Wurf'}</small></button>`;
    return h;
  }

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Wie „Mensch ärgere dich nicht“: Mit einer 6 raus, wer überholt wird, kann geschlagen werden – zurück in die Basis.
      Bringe alle 4 Figuren ins Ziel. Ohne Figur auf dem Feld darfst du bis zu 3× würfeln, sonst einmal. Eine 6 heißt nochmal würfeln.
      <b>Auf der Bahn tauchen nach und nach ?-Felder auf.</b> Wer genau draufkommt, bekommt per Zufall: 🌀 Teleport · 🔄 Tausch · 🕳️ Falle · 💨 Niete · 🎲 Nochmal würfeln.
      Wer in eine Falle tritt, setzt eine Runde aus.</span></div>`;
    const preview = `<div class="ma-space" style="margin:0 -16px"><div class="ma-stage">${demoBoard()}</div></div>`;
    if (!ctx.isHost) return `${preview}<div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div>${rules}`;
    const n = players.length;
    return `<h1>Astro-Ärger</h1>${preview}${rules}
      <div class="stack"><span class="label">Fragezeichen</span><div class="ma-pills" style="grid-template-columns:repeat(3,1fr)">
        ${[['wenig', 'Wenige'], ['normal', 'Normal'], ['viel', 'Viele']].map(([v, l]) => `<button data-a="density" data-v="${v}" aria-pressed="${s.density === v}">${l}</button>`).join('')}</div></div>
      <div class="stack"><span class="label">Zeit pro Zug</span><div class="ma-pills" style="grid-template-columns:repeat(4,1fr)">
        ${[15, 30, 45, 60].map((v) => `<button data-a="secs" data-v="${v}" aria-pressed="${s.secs === v}">${v} s</button>`).join('')}</div></div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 2 && n <= 6 ? '' : 'disabled'}>${n < 2 ? 'Mindestens 2 Spieler' : n > 6 ? 'Höchstens 6 Spieler' : 'Abheben!'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }
  // Vorschau-Brett für den Startbildschirm
  function demoBoard() {
    const real = g, realB = B;
    const n = Math.max(2, Math.min(6, players.length || 4));
    const ids = players.slice(0, 6).map((p) => p.id);
    while (ids.length < n) ids.push('demo' + ids.length);
    B = makeBoard(n);
    const pcs = {}; ids.forEach((id, k) => { pcs[id] = [[3, -1, -1, B.L + 3], [-1, 8, -1, -1], [12, -1, -1, -1], [-1, -1, 5, -1], [-1, 2, -1, -1], [-1, -1, -1, 9]][k % 6]; });
    g = { ...real, seats: ids, pieces: pcs, qs: [5, 19, 33].map((q) => Math.round(q * B.L / 40) % B.L), traps: { [Math.round(25 * B.L / 40) % B.L]: 'x' }, turn: null, skip: null };
    const h = boardHtml();
    g = real; B = realB;
    return h;
  }

  function vPlay() {
    const t = g.turn;
    const timerSecs = t && ['roll', 'move', 'trap', 'swap'].includes(t.step) ? Math.max(0, Math.ceil((t.start + g.settings.secs * 1000 - Date.now()) / 1000)) : null;
    return `<div class="k-head"><span class="label">Runde ${(g.rounds || 0) + 1}</span><span class="r">${timerSecs != null ? `<b data-secs>${timerSecs}</b> s` : ''}</span></div>
      ${seatsHtml()}<div class="ma-space"><div class="ma-stage">${boardHtml()}</div></div>${actionHtml()}${eventOverlay()}`;
  }
  function vFinal() {
    const w = byId(g.winner);
    const order = [...(g.seats || [])].sort((a, b) => pieces(b).reduce((s, x) => s + (x < 0 ? 0 : x + 1), 0) - pieces(a).reduce((s, x) => s + (x < 0 ? 0 : x + 1), 0));
    return `<div class="ma-space" style="margin:0 -16px"><div class="ma-stage">${boardHtml()}</div></div>
      <div class="k-center"><span style="font-size:44px">🚀</span><h1 style="color:${colorOf(g.winner)}">${esc(w.name)} gewinnt!</h1><p class="muted" style="margin:0">Alle vier Figuren sind im Ziel gelandet.</p></div>
      <div class="card players">${order.map((id, k) => `<div class="player"><span style="width:18px;font-weight:700;color:${k === 0 ? 'var(--accent)' : 'var(--dim)'}">${k + 1}.</span>${A(byId(id), 26)}<span class="nm">${esc(byId(id).name)}</span><span class="muted small">${pieces(id).filter((s) => s >= B.L).length}/4 im Ziel</span></div>`).join('')}</div>
      <div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  // Figuren gleiten zum neuen Feld: alte Positionen merken und nach dem Zeichnen wieder setzen
  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    seenNow = new Set();
    const before = {};
    ctx.root.querySelectorAll('.ma-p[data-pc]').forEach((el) => { before[el.dataset.pc] = [el.style.left, el.style.top]; });
    const html = { setup: vSetup, play: vPlay, final: vFinal }[g.phase]();
    const full = `<div class="ma">${html}</div>`;
    if (full === lastHtml) return;
    lastHtml = full;
    paint(ctx.root, full);
    seenNow.forEach((k) => seenQ.add(k));
    ctx.root.querySelectorAll('.ma-p[data-pc]').forEach((el) => {
      const b = before[el.dataset.pc];
      if (!b || (b[0] === el.style.left && b[1] === el.style.top)) return;
      const [l, t] = [el.style.left, el.style.top];
      el.style.transition = 'none'; el.style.left = b[0]; el.style.top = b[1];
      void el.offsetWidth; el.style.transition = ''; el.style.left = l; el.style.top = t;
    });
    if (g.turn) lastRollN = g.turn.rollN;
    // Glücksrad animieren
    const ev = ctx.root.querySelector('.ma-ev');
    if (ev && g.turn?.step === 'event') spinWheel(ev);
  }
  function spinWheel(ev) {
    const key = `${g.turn.n}-${g.turn.evAt}`;
    if (lastEvKey === key) return;
    lastEvKey = key;
    const rows = [...ev.querySelectorAll('.ma-ev-row')];
    const win = EVENTS.findIndex((x) => x.id === g.turn.ev);
    const steps = 14 + ((win - 14 % 5) + 5) % 5;
    let k = 0, delay = 40;
    const step = () => {
      if (!ev.isConnected) return;
      rows.forEach((r, j) => r.classList.toggle('lit', j === k % 5));
      if (k >= steps) { rows[win].classList.add('won'); const res = ev.querySelector('.ma-ev-res'); if (res) res.innerHTML = `<b style="color:#FFE45C">${EVENTS[win].name}!</b>`; return; }
      k++; delay *= 1.1;
      setTimeout(step, delay);
    };
    step();
  }

  const tick = setInterval(() => {
    const el = ctx.root.querySelector('[data-secs]');
    if (el && g?.turn) el.textContent = Math.max(0, Math.ceil((g.turn.start + g.settings.secs * 1000 - Date.now()) / 1000));
  }, 500);
  ctx.root.addEventListener('click', onClick);
  const stop = db.listen(ctx.path, (v) => { g = v; B = makeBoard(g?.seats?.length || Math.min(6, Math.max(2, players.length))); if (ctx.isHost) hostLogic(); draw(); });
  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() { stop(); timer.clear(); clearTimeout(evTimer); clearTimeout(autoTimer); clearInterval(tick); ctx.root.removeEventListener('click', onClick); }
  };
}
