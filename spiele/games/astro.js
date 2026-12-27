// ------------------------------------------------------------
// COSMIC CLASH (2–6 Spieler) – „Mensch ärgere dich nicht“ im Weltall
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
// Darstellung: 3D-Weltraum aus astro3d.js; ohne WebGL gibt es das gezeichnete Brett (boardHtml) als Ersatz.
// ------------------------------------------------------------
import { css, shuffle, avatar, morph, hostTimer } from './kit.js';
import { DEMO } from '../js/config.js';
import { between, gauss } from '../js/bots.js';
import { createSpace, moveMs, WARP_MS, SWAP_MS, DICE_MS } from './astro3d.js';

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
      pad: secs.map((k) => CROSS_BASE[k].map(g11)), fs: 6.6 };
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
    pads.push([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b2]) => [bc[0] + (a * bu[0] + b2 * bv[0]) * 0.54, bc[1] + (a * bu[1] + b2 * bv[1]) * 0.54]));
  }
  const all = [...pts, ...pads.flat()];
  const ext = Math.max(...all.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y)))) + 0.95;
  const sc = 50 / ext;
  const T = ([x, y]) => [50 + x * sc, 50 + y * sc];
  const secs = STAR_SEATS[n];
  return { shape: 'star', L: 60, track: pts.map(T), start: secs.map((k) => starts[k]), goal: secs.map((k) => goals[k].map(T)), pad: secs.map((k) => pads[k].map(T)), fs: 0.8 * sc };
}
let B = makeBoard(4);
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const EVENTS = [
  { id: 'teleport', name: 'Teleport', desc: 'Deine Rakete springt auf ein zufälliges Feld', icon: ic('<path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1 4-4 6.500 6.500 0 1 1-6.500-6.500A9 9 0 1 1 3 12"/>') },
  { id: 'swap', name: 'Tausch', desc: 'Tausche den Platz mit einer gegnerischen Rakete', icon: ic('<path d="M4 9h14l-4-4M20 15H6l4 4"/>') },
  { id: 'trap', name: 'Schwarzes Loch', desc: 'Setz ein schwarzes Loch. Wer draufkommt, setzt aus', icon: ic('<ellipse cx="12" cy="13" rx="9" ry="5"/><ellipse cx="12" cy="13" rx="4.500" ry="2.200" fill="currentColor"/><path d="M12 2v5M10 5l2 2 2-2"/>') },
  { id: 'niete', name: 'Niete', desc: 'Leider nichts passiert', icon: ic('<path d="M3 9h10a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>') },
  { id: 'again', name: 'Nochmal würfeln', desc: 'Du darfst gleich nochmal', icon: ic('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01" stroke-width="3"/>') }
];
const DENSITY = { wenig: 2, normal: 4, viel: 6 };   // höchstens so viele ? gleichzeitig
const EVENT_MS = 2600;
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

const absOf = (seat, s) => (B.start[seat] + s) % B.L;
const relOf = (seat, abs) => (abs - B.start[seat] + B.L) % B.L;

const CSS = `
.ma { display: flex; flex-direction: column; gap: 12px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.ma-space { -webkit-mask-image: linear-gradient(transparent, #000 9%, #000 93%, transparent); mask-image: linear-gradient(transparent, #000 9%, #000 93%, transparent); position: relative; margin: 0 -16px; padding: 34px 10px 4px; overflow: hidden; border-radius: 0;
  background: radial-gradient(ellipse at 20% 10%, rgba(120,60,200,.45), transparent 55%), radial-gradient(ellipse at 85% 80%, rgba(20,120,200,.4), transparent 55%), #05060F; }
.ma-space::before, .ma-space::after { content: ''; position: absolute; inset: -50%; pointer-events: none;
  background-image: radial-gradient(1px 1px at 20px 30px, #fff, transparent), radial-gradient(1px 1px at 80px 120px, #cfe, transparent), radial-gradient(1.5px 1.5px at 150px 60px, #fff, transparent),
    radial-gradient(1px 1px at 200px 180px, #fdf, transparent), radial-gradient(1px 1px at 260px 20px, #fff, transparent), radial-gradient(1.5px 1.5px at 320px 140px, #eff, transparent);
  background-size: 340px 220px; opacity: .7; animation: ma-drift 90s linear infinite; }
.ma-space::after { background-size: 210px 170px; opacity: .45; animation-duration: 140s; }
@keyframes ma-drift { to { transform: translate(-340px, 220px); } }
.ma-stage { position: relative; z-index: 1; perspective: 1100px; perspective-origin: 50% 30%; }
.ma-board { position: relative; width: min(94vw, 450px); aspect-ratio: 1; margin: -3% auto -2%; transform: rotateX(30deg); transform-origin: 50% 58%; transform-style: preserve-3d; }
.ma-board svg.ma-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.ma-f { position: absolute; width: var(--fs); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%;
  background: radial-gradient(circle at 35% 28%, #56619C, #2A3262 55%, #1C2247); box-shadow: 0 3px 0 #0A0D22, 0 5px 7px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.2); }
.ma-f.start { background: radial-gradient(circle at 35% 28%, color-mix(in srgb, var(--c) 55%, #fff), var(--c) 55%, color-mix(in srgb, var(--c) 60%, #000)); box-shadow: 0 3px 0 color-mix(in srgb, var(--c) 35%, #000), 0 5px 9px rgba(0,0,0,.5), 0 0 12px color-mix(in srgb, var(--c) 60%, transparent); }
.ma-f.start::after { content: ''; position: absolute; inset: 30%; border-radius: 50%; background: rgba(255,255,255,.75); }
.ma-f.goal { background: radial-gradient(circle at 35% 28%, color-mix(in srgb, var(--c) 65%, #fff 10%), color-mix(in srgb, var(--c) 45%, #1B2142) 60%); box-shadow: 0 3px 0 color-mix(in srgb, var(--c) 25%, #000), 0 5px 7px rgba(0,0,0,.5), inset 0 0 0 1.5px var(--c); }
.ma-f.base { background: radial-gradient(circle, #05060F 30%, color-mix(in srgb, var(--c) 30%, #10142A) 70%); box-shadow: inset 0 2px 4px rgba(0,0,0,.8), 0 0 0 1.5px color-mix(in srgb, var(--c) 65%, transparent), 0 0 10px color-mix(in srgb, var(--c) 35%, transparent); }
.ma-f.pick { cursor: pointer; background: #3D4A85; box-shadow: 0 0 0 2px #fff; animation: ma-pick 1s ease-in-out infinite; }
@keyframes ma-pick { 50% { box-shadow: 0 0 0 4px rgba(255,255,255,.4); } }
.ma-q { position: absolute; width: var(--fs); aspect-ratio: 1; transform: translate(-50%, -50%); pointer-events: none; transform-style: preserve-3d; z-index: 2; }
.ma-q::before { content: ''; position: absolute; inset: 10%; border-radius: 50%; background: radial-gradient(circle, rgba(255,200,60,.55), transparent 70%); }
.ma-q .coin { position: absolute; left: 50%; bottom: 35%; width: 92%; aspect-ratio: 1; transform-origin: 50% 100%; transform: translateX(-50%) rotateX(-30deg); transform-style: preserve-3d; }
.ma-q .coin i { position: absolute; inset: 0; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-style: normal;
  background: radial-gradient(circle at 38% 32%, #FFF6BF, #FFCB3D 55%, #D98A06); box-shadow: inset 0 0 0 2px #B87308, 0 0 10px rgba(255,190,40,.7);
  font-size: calc(var(--fpx) * .6); font-weight: 900; color: #5A3600; animation: ma-coin 2.6s linear infinite; }
@keyframes ma-coin { to { transform: rotateY(360deg); } }
.ma-q.new .coin { animation: ma-appear .8s cubic-bezier(.2,1.6,.4,1); }
@keyframes ma-appear { from { bottom: 160%; opacity: 0; } }
.ma-planet3d { position: absolute; left: 50%; top: 50%; width: calc(var(--fs) * 1.8); aspect-ratio: 1; transform: translate(-50%, -50%); pointer-events: none; transform-style: preserve-3d; z-index: 1; }
.ma-planet3d svg { position: absolute; left: 0; bottom: 20%; width: 100%; height: 100%; transform-origin: 50% 100%; transform: rotateX(-30deg); overflow: visible; filter: drop-shadow(0 0 10px rgba(255,170,80,.5)); }
.ma-planet3d::before { content: ''; position: absolute; inset: 15%; border-radius: 50%; background: rgba(0,0,0,.5); filter: blur(4px); }
.ma-trap { position: absolute; width: var(--fs); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, #000 0 42%, #5A0E1E 60%, #FF3D6A 64%, transparent 68%); box-shadow: 0 0 8px rgba(255,61,106,.6); }
/* Figuren: flache 3D-Spielsteine */
.ma-p { position: absolute; width: calc(var(--fs) * .9); aspect-ratio: 1; transform: translate(-50%, -70%); z-index: 3; transition: left .45s cubic-bezier(.4,1.3,.5,1), top .45s cubic-bezier(.4,1.3,.5,1); }
.ma-p .pawn { position: absolute; inset: 0; pointer-events: none; }
.ma-p .pawn svg { width: 100%; height: 100%; display: block; overflow: visible; }
.ma-p.home { width: calc(var(--fs) * .76); }
.ma-p.can { cursor: pointer; z-index: 5; }
.ma-p.can::after { content: ''; position: absolute; inset: -22%; border-radius: 50%; border: 2.5px solid #fff; animation: ma-ring 1s ease-in-out infinite; }
@keyframes ma-ring { 50% { transform: scale(1.15); opacity: .55; } }
.ma-p.can .pawn { animation: ma-hop .9s ease-in-out infinite; }
@keyframes ma-hop { 50% { transform: translateY(-18%); } }
.ma-p.trapped .pawn svg { filter: grayscale(.7) brightness(.8); }
.ma-p.hit { animation: ma-zap .6s ease-out; }
@keyframes ma-zap { 30% { filter: brightness(2.5); } }
/* 3D-Ansicht: im Spiel bildschirmfüllend, sonst als Fenster über dem Text */
.ma-view { position: relative; height: 290px; margin: 0 -16px; overflow: hidden; touch-action: pan-y; -webkit-mask-image: linear-gradient(transparent, #000 14%, #000 84%, transparent); mask-image: linear-gradient(transparent, #000 14%, #000 84%, transparent); }
.ma-view canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ma.flat .ma-view { display: none; }
.ma.play .ma-view { position: fixed; inset: 0; height: auto; margin: 0; z-index: 0; touch-action: none; -webkit-mask-image: none; mask-image: none; background: #04030D; }
.ma.final .ma-view { height: 330px; }
.ma.play > :not(.ma-view):not(.ma-hits):not(.ma-ev) { position: relative; z-index: 2; pointer-events: none; }
.ma.play button { pointer-events: auto; }
.ma.play.flat > * { pointer-events: auto !important; }
.ma-hits { position: fixed; inset: 0; z-index: 1; pointer-events: none; }
.ma-hit { position: absolute; left: 0; top: 0; padding: 0; border: 0; background: none; border-radius: 50%; -webkit-tap-highlight-color: transparent; }
.ma-hit.dot::after { content: ''; position: absolute; inset: 26%; border-radius: 50%; border: 2.5px solid #fff; background: rgba(255,61,106,.45); animation: ma-pick2 1s ease-in-out infinite; }
@keyframes ma-pick2 { 50% { transform: scale(.72); } }
.ma-top { display: flex; flex-direction: column; gap: 8px; }
.ma-info { display: flex; justify-content: space-between; padding: 0 6px; font-family: var(--display); font-weight: 600; font-size: 15px; color: #D9D2FF; text-shadow: 0 1px 6px #04030D, 0 0 2px #04030D; min-height: 21px; }
.ma-info b { font-size: 19px; font-weight: 800; color: #fff; font-variant-numeric: tabular-nums; }
.ma-bot { display: flex; flex-direction: column; gap: 12px; }
.ma-bar { display: flex; align-items: center; gap: 16px; min-height: 84px; padding: 10px 16px 10px 14px; border-radius: 20px; background: rgba(24,15,62,.84); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--c) 62%, transparent), inset 0 2.5px 0 rgba(255,255,255,.12), 0 5px 0 rgba(6,3,22,.9); }
.ma-who { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.ma-who b { font-family: var(--display); font-size: 22px; font-weight: 800; line-height: 1.1; color: var(--c); } .ma-who span { font-size: 14px; line-height: 1.3; color: #E4DEFF; }
.ma-dice { width: 64px; height: 64px; perspective: 400px; flex: none; }
.ma-dice.wait { border-radius: 14px; box-shadow: inset 0 0 0 2.5px rgba(255,255,255,.28); } .ma-dice.wait .ma-cube { opacity: 0; transition: none; }
.ma:not(.flat) .ma-cube { transition: none; }
.ma-cube { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform .9s cubic-bezier(.2,1.2,.3,1); }
.ma-cube.roll { animation: ma-roll 1.4s cubic-bezier(.25,.6,.25,1); }
@keyframes ma-roll { 0% { transform: rotateX(0) rotateY(0) translateY(0); } 40% { transform: rotateX(300deg) rotateY(200deg) translateY(-16px); } 100% { transform: var(--end); } }
.ma-face { position: absolute; inset: 0; border-radius: 12px; background: linear-gradient(145deg, #F7F8FF, #C9CCE8); box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.1), inset 0 -6px 10px rgba(0,0,0,.12);
  display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); padding: 9px; backface-visibility: hidden; }
.ma-face i { width: 10px; height: 10px; border-radius: 50%; background: #1A1A3A; place-self: center; box-shadow: inset 0 1px 1px rgba(255,255,255,.3); }
.ma-face.f1 { transform: translateZ(32px); } .ma-face.f6 { transform: rotateY(180deg) translateZ(32px); }
.ma-face.f2 { transform: rotateY(90deg) translateZ(32px); } .ma-face.f5 { transform: rotateY(-90deg) translateZ(32px); }
.ma-face.f3 { transform: rotateX(90deg) translateZ(32px); } .ma-face.f4 { transform: rotateX(-90deg) translateZ(32px); }
.ma-roll-btn { min-height: 62px; border-radius: 18px; border: 0; width: 100%; font-family: var(--display); font-size: 23px; font-weight: 800; color: #1C0B45; background: linear-gradient(#D3B8FF, #A273F5); -webkit-tap-highlight-color: transparent;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.6), 0 6px 0 #4B2797; transition: transform .08s, box-shadow .08s, opacity .2s; }
.ma-roll-btn:active { transform: translateY(5px); box-shadow: inset 0 2px 0 rgba(255,255,255,.6), 0 1px 0 #4B2797; }
.ma-roll-btn.off { opacity: 0; pointer-events: none !important; }
.ma-seats { display: grid; grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr)); gap: 5px; }
.ma-seat { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 2px 7px; border-radius: 15px; background: rgba(24,15,62,.78); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.1), 0 3px 0 rgba(6,3,22,.85); }
.ma-seat.on { background: color-mix(in srgb, var(--c) 34%, rgba(24,15,62,.9)); box-shadow: inset 0 0 0 2.5px var(--c), 0 3px 0 rgba(6,3,22,.85); }
.ma-seat .nm { font-size: 13px; font-weight: 600; color: #fff; max-width: 100%; padding: 0 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ma-seat .dots { display: flex; gap: 3px; } .ma-seat .dots i { width: 9px; height: 13px; display: block; } .ma-seat .dots svg { width: 100%; height: 100%; display: block; fill: rgba(255,255,255,.22); } .ma-seat .dots i.in svg { fill: var(--c); }
.ma-seat .skip { font-size: 12px; line-height: 1; color: #FF9DB2; font-weight: 700; }
.ma-ev { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(3,4,12,.72); animation: ma-fade .25s; }
@keyframes ma-fade { from { opacity: 0; } }
.ma-ev-card { width: min(90vw, 370px); padding: 20px 16px 18px; border-radius: 24px; background: linear-gradient(#35217E, #1E1250); box-shadow: inset 0 2px 0 rgba(255,255,255,.2), 0 8px 0 #0D0628, 0 24px 60px rgba(0,0,0,.6); display: flex; flex-direction: column; gap: 8px; text-align: center; }
.ma-ev-card h2 { margin: 0; font-size: 25px; color: #FFD76A; } .ma-ev-card > .small { margin-bottom: 6px; }
.ma-ev-row { display: flex; align-items: center; gap: 12px; padding: 9px 12px; border-radius: 14px; background: rgba(10,4,36,.5); text-align: left; font-family: var(--display); font-weight: 700; font-size: 17px; line-height: 1.2; }
.ma-ev-row .small { font-family: var(--body); font-size: 13px; }
.ma-ev-row .ic { width: 30px; height: 30px; flex: none; color: #C7B4FF; } .ma-ev-row .ic svg { width: 100%; height: 100%; display: block; }
.ma-ev-row.lit { background: #6C47D8; } .ma-ev-row.lit .ic, .ma-ev-row.lit .small { color: #fff; }
.ma-ev-row.won { background: linear-gradient(#FFD76A, #FFB52E); color: #3A2000; box-shadow: 0 4px 0 #9A6508; animation: ma-won .5s ease-out 2; } .ma-ev-row.won .ic, .ma-ev-row.won .small { color: #3A2000; }
@keyframes ma-won { 50% { transform: scale(1.04); } }
.ma-pills { display: grid; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
.ma-pills button { min-height: 42px; border-radius: 9px; background: transparent; border: 0; font: inherit; font-weight: 600; font-size: 14px; color: var(--muted); }
.ma-pills button[aria-pressed="true"] { background: var(--surface-hi); color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
@media (prefers-reduced-motion: reduce) { .ma-space::before, .ma-space::after, .ma-q span, .ma-p.can .pawn, .ma-planet3d { position: absolute; left: 50%; top: 50%; width: calc(var(--fs) * 1.8); aspect-ratio: 1; transform: translate(-50%, -50%); pointer-events: none; transform-style: preserve-3d; z-index: 1; }
.ma-planet3d svg { position: absolute; left: 0; bottom: 20%; width: 100%; height: 100%; transform-origin: 50% 100%; transform: rotateX(-30deg); overflow: visible; filter: drop-shadow(0 0 10px rgba(255,170,80,.5)); }
.ma-planet3d::before { content: ''; position: absolute; inset: 15%; border-radius: 50%; background: rgba(0,0,0,.5); filter: blur(4px); }
.ma-trap { animation: none !important; } }
`;

const pawnSvg = (c) => `<svg viewBox="0 0 40 48" aria-hidden="true">
  <ellipse cx="20" cy="37" rx="19" ry="10" fill="rgba(0,0,0,.5)"/>
  <path d="M2 20 v13 a18 11 0 0 0 36 0 v-13 Z" fill="${c}"/><path d="M2 20 v13 a18 11 0 0 0 36 0 v-13 Z" fill="url(#ma-side)"/>
  <ellipse cx="20" cy="20" rx="18" ry="11" fill="${c}"/>
  <ellipse cx="20" cy="20" rx="18" ry="11" fill="url(#ma-top)"/>
  <ellipse cx="20" cy="20" rx="18" ry="11" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/>
  <ellipse cx="20" cy="20" rx="10" ry="6" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>
  <ellipse cx="14" cy="16" rx="5.5" ry="2.4" fill="rgba(255,255,255,.6)"/></svg>`;
// gemeinsame Verläufe für alle Spielsteine (einmal im Brett)
const PAWN_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="ma-side" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".15"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset=".7" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
  <radialGradient id="ma-top" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs></svg>`;
const PLANET = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="ma-pl" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFE3A8"/><stop offset=".45" stop-color="#F08A3C"/><stop offset="1" stop-color="#5A1E3A"/></radialGradient></defs>
  <path d="M8 60 A42 13 -12 0 1 92 42" fill="none" stroke="#C9B8FF" stroke-opacity=".55" stroke-width="5"/>
  <circle cx="50" cy="52" r="27" fill="url(#ma-pl)"/>
  <path d="M28 46 q22 -6 44 -2 M25 56 q25 -4 50 1" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>
  <path d="M8 60 A42 13 -12 0 0 92 42" fill="none" stroke="#E4DAFF" stroke-opacity=".85" stroke-width="5"/></svg>`;

const diceFaces = () => [1, 2, 3, 4, 5, 6].map((n) => `<div class="ma-face f${n}">${Array.from({ length: 9 }, (_, i) => (PIPS[n].includes(i + 1) ? '<i></i>' : '<span></span>')).join('')}</div>`).join('');
const FACE_ROT = { 1: 'rotateX(0) rotateY(0)', 6: 'rotateY(180deg)', 2: 'rotateY(-90deg)', 5: 'rotateY(90deg)', 3: 'rotateX(-90deg)', 4: 'rotateX(90deg)' };

export function mount(ctx) {
  css('ma-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false;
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
      autoTimer = setTimeout(() => { autoTimer = null; if (g.turn?.n === t.n && g.turn.step === 'move') doMove(t.moves[0]); }, DICE_MS + 350);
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
    else if (t.step === 'done') (t.die === 6 ? againTurn : nextTurn)();   // Haupthandy wurde mitten im Zug neu geladen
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
    if (moves.length) { write({ ...base, turn: { ...t, step: 'move', die: d, moves, rollN: t.rollN + 1, start: Date.now() + DICE_MS }, msg: log }); return; }
    // kein Zug möglich
    const maxTries = settled(t.pid) ? 3 : 1;
    if (d === 6 || t.tries + 1 < maxTries) {
      write({ ...base, turn: { ...t, step: 'roll', die: d, moves: null, tries: d === 6 ? t.tries : t.tries + 1, rollN: t.rollN + 1, start: Date.now() + DICE_MS },
        msg: `${log} – ${d === 6 ? 'nochmal' : `noch ${maxTries - t.tries - 1}× würfeln`}` });
      return;
    }
    write({ ...base, turn: { ...t, step: 'done', die: d, moves: null, rollN: t.rollN + 1 }, msg: `${log} – kein Zug möglich` });
    setTimeout(() => nextTurn(), DICE_MS + 450);
  }
  function doMove(i) {
    const t = g.turn; if (t.step !== 'move') return;
    clearTimeout(autoTimer); autoTimer = null;
    const id = t.pid, st = seatOf(id), d = t.die;
    const ns = target(id, i, d); if (ns === null) return;
    const from = pieces(id)[i], up = { act: null, [`pieces/${id}/${i}`]: ns };
    let hit = false;
    let msg = `${byId(id).name} zieht`;
    let ev = null;
    if (ns < B.L) {
      const abs = absOf(st, ns);
      const occ = occupant(abs);
      if (occ && occ.id !== id) { hit = true; up[`pieces/${occ.id}/${occ.i}`] = -1; msg = `${byId(id).name} schießt ${byId(occ.id).name} ab!`; up.hitAt = { id: occ.id, i: occ.i, t: Date.now() }; }
      if (g.traps?.[abs] != null) { up[`traps/${abs}`] = null; up[`skip/${id}`] = (g.skip?.[id] || 0) + 1; msg += ' ins schwarze Loch! Einmal aussetzen'; }
      if ((g.qs || []).includes(abs)) {
        up.qs = g.qs.filter((q) => q !== abs);
        ev = (DEMO && window.__astroForce) || EVENTS[Math.floor(Math.random() * EVENTS.length)].id;   // __astroForce nur zum Testen in der Demo
        if (ev === 'swap' && !swapChoices(id).length) ev = 'niete';
      }
    }
    // gewonnen?
    const after = pieces(id).map((s, k) => (k === i ? ns : s));
    if (after.every((s) => s >= B.L)) { write({ ...up, phase: 'final', winner: id, msg: `${byId(id).name} hat alle Raketen im Ziel!` }); return; }
    const ms = moveMs(from, ns, hit);
    if (ev) { write({ ...up, msg: `${byId(id).name} landet auf einem ?`, turn: { ...t, step: 'event', ev, piece: i, evAt: Date.now() + ms } }); return; }
    write({ ...up, msg, turn: { ...t, step: 'done' } });
    setTimeout(() => (d === 6 ? againTurn() : nextTurn()), ms);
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
      write({ ...(f != null ? { [`pieces/${id}/${t.piece}`]: relOf(st, f) } : {}), msg: `${byId(id).name} teleportiert!`, turn: { ...t, step: 'done', warp: true } });
      setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), WARP_MS);
    } else if (t.ev === 'again') {
      write({ msg: `${byId(id).name} darf nochmal würfeln`, turn: { ...t, step: 'done', die: 6 } }); setTimeout(againTurn, 600);
    } else if (t.ev === 'niete') {
      write({ msg: `Niete für ${byId(id).name}`, turn: { ...t, step: 'done' } }); setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), 700);
    } else if (t.ev === 'trap') {
      write({ turn: { ...t, step: 'trap', start: Date.now() }, msg: `${byId(id).name} setzt eine Falle` });
    } else if (t.ev === 'swap') {
      write({ turn: { ...t, step: 'swap', start: Date.now() }, msg: `${byId(id).name} wählt eine Rakete zum Tauschen` });
    }
  }
  function placeTrap(f) {
    const t = g.turn;
    write({ act: null, [`traps/${f}`]: t.pid, turn: { ...t, step: 'done' }, msg: 'Schwarzes Loch gesetzt' });
    setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), 1100);
  }
  function doSwap(c) {
    const t = g.turn, id = t.pid;
    if (!c) { nextTurn(); return; }
    const mySt = seatOf(id), oSt = seatOf(c.id);
    const myAbs = absOf(mySt, pieces(id)[t.piece]);
    const oAbs = absOf(oSt, pieces(c.id)[c.i]);
    write({ act: null, [`pieces/${id}/${t.piece}`]: relOf(mySt, oAbs), [`pieces/${c.id}/${c.i}`]: relOf(oSt, myAbs), turn: { ...t, step: 'done' },
      msg: `${byId(id).name} tauscht mit ${byId(c.id).name}` });
    setTimeout(() => (t.die === 6 ? againTurn() : nextTurn()), SWAP_MS);
  }

  // ---------- Computer: bewertet jeden Zug und nimmt den besten ----------
  const threats = (id, abs, skipId) => {   // Gegner, die das Feld mit einem Wurf erreichen
    let n = 0;
    for (const o of g.seats || []) if (o !== id) pieces(o).forEach((s, i) => {
      if (s < 0 || s >= B.L || `${o}${i}` === skipId) return;
      const d = (abs - absOf(seatOf(o), s) + B.L) % B.L;
      if (d >= 1 && d <= 6 && s + d < B.L) n++;
    });
    return n;
  };
  function moveScore(id, i, d) {
    const st = seatOf(id), s = pieces(id)[i], ns = target(id, i, d);
    let v = ns * .15;
    if (s >= 0 && s < B.L) v += threats(id, absOf(st, s)) * (6 + s * .5);      // aus der Gefahr heraus
    if (s === -1) v += 28;
    if (ns >= B.L) return v + (s < B.L ? 45 : 4);
    const abs = absOf(st, ns), occ = occupant(abs);
    if (occ) v += 38 + pieces(occ.id)[occ.i] * .6;                             // schlagen
    v -= threats(id, abs, occ ? `${occ.id}${occ.i}` : '') * (6 + ns * .5);     // dort bedroht?
    if (g.traps?.[abs] != null) v -= 30;
    if ((g.qs || []).includes(abs)) v += 6;
    return v;
  }
  function bot(id, lvl) {
    const t = g?.turn;
    if (g?.phase !== 'play' || g.act || t?.pid !== id || !['roll', 'move', 'trap', 'swap'].includes(t.step)) return null;
    if (t.step === 'move' && t.moves.length === 1) return null;                // zieht das Haupthandy von selbst
    const act = (a) => db.set(`${ctx.path}/act`, { pid: id, n: g.turn.n, ...a });
    const best = (list, score, noise) => list.map((x) => [x, score(x) + gauss() * noise]).sort((a, b) => b[1] - a[1])[0][0];
    const noise = [40, 10, 0][lvl];
    return { key: `${t.n}-${t.rollN}-${t.step}`, wait: t.step === 'roll' ? between(600, 1000) : DICE_MS + between(250, 800),
      run: () => {
        if (t.step === 'roll') return act({ a: 'roll' });
        if (t.step === 'move') return act({ a: 'move', i: best(t.moves, (i) => moveScore(id, i, t.die), noise) });
        const st = seatOf(id);
        if (t.step === 'trap') {   // vor die Nase der Gegner, nicht vor die eigenen Figuren
          const own = (f) => pieces(id).filter((s) => s >= 0 && s < B.L && (f - absOf(st, s) + B.L) % B.L <= 6).length;
          return act({ a: 'trap', f: best(freeFields(), (f) => threats(id, f) * 10 - own(f) * 15, 1 + noise / 4) });
        }
        const c = best(swapChoices(id), (x) => relOf(st, absOf(seatOf(x.id), pieces(x.id)[x.i])) + pieces(x.id)[x.i], noise);
        return act({ a: 'swap', id: c.id, i: c.i });
      } };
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
    if (space?.dragged) return;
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
    let h = `<div class="ma-board" style="--fs:${B.fs}%;--fpx:calc(min(94vw, 450px) * ${B.fs / 100})">`;
    // Bahn als schwebende Plattform mit sichtbarer Kante (3D), Ziellinien als Streifen
    const poly = B.track.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
    const band = (B.fs * 1.6).toFixed(2);
    h += PAWN_DEFS + `<svg class="ma-lines" viewBox="0 0 100 100"><defs>
        <linearGradient id="ma-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2F63"/><stop offset="1" stop-color="#151938"/></linearGradient></defs>
      <polygon points="${poly}" transform="translate(0 3.2)" fill="rgba(0,0,0,.45)" stroke="rgba(0,0,0,.45)" stroke-width="${band}" stroke-linejoin="round" style="filter:blur(1.2px)"/>
      <polygon points="${poly}" transform="translate(0 1.6)" fill="#0B0D22" stroke="#0B0D22" stroke-width="${band}" stroke-linejoin="round"/>
      <polygon points="${poly}" fill="rgba(25,30,70,.7)" stroke="url(#ma-road)" stroke-width="${band}" stroke-linejoin="round"/>
      <polygon points="${poly}" fill="none" stroke="rgba(160,170,255,.22)" stroke-width=".35" stroke-linejoin="round" transform="translate(0 -.05)"/>
      ${seats.map((_, k) => { const e = B.track[(B.start[k] - 1 + B.L) % B.L]; return `<polyline points="${[e, ...B.goal[k]].map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')}" fill="none" stroke="${SEAT_COLORS[k]}" stroke-opacity=".28" stroke-width="${(B.fs * 1.3).toFixed(2)}" stroke-linecap="round"/>`; }).join('')}
      ${seats.map((_, k) => { const ps = B.pad[k]; const cx = ps.reduce((a, p) => a + p[0], 0) / 4, cy = ps.reduce((a, p) => a + p[1], 0) / 4; const r = Math.max(...ps.map((p) => Math.hypot(p[0] - cx, p[1] - cy))) + B.fs * .68;
        return `<circle cx="${cx.toFixed(2)}" cy="${(cy + 1.4).toFixed(2)}" r="${r.toFixed(2)}" fill="#07081A"/><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="${SEAT_COLORS[k]}" fill-opacity=".14" stroke="${SEAT_COLORS[k]}" stroke-opacity=".55" stroke-width=".45"/>`; }).join('')}</svg>
      <span class="ma-planet3d">${PLANET}</span>`;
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
    (g.qs || []).forEach((k) => { if (!B.track[k]) return; const isNew = !seenQ.has(k); seenNow.add(k); h += `<span class="ma-q ${isNew ? 'new' : ''}" style="${pct(B.track[k])}"><span class="coin"><i>?</i></span></span>`; });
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
  // ---------- 3D ----------
  let space, loading = false, idleWait = false, seenPhase = null, shownDie = 1, shownRoll = null, demo = null, demoT = 0;   // space: undefined = noch nicht geladen, null = geht nicht
  const flat = () => space === null;
  const busy3d = () => !!space?.busy;
  async function loadSpace() {
    if (loading || space !== undefined) return;
    loading = true;
    const made = await createSpace(ctx.root.querySelector('.ma-view'));
    if (gone) { made?.dispose(); return; }
    space = made; space?.frame(placeHits);
    space?.dice(() => { const r = ctx.root.querySelector('.ma-dice')?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width }; },
      (n, rollN) => { shownDie = n; shownRoll = rollN; draw(); });   // gelandet: jetzt darf auch der Text das Ergebnis nennen
    draw();
  }
  // Spielstand so aufbereiten, wie ihn die 3D-Szene braucht
  function feed() {
    const st = g.phase === 'setup' ? demo : g, seats = st.seats || [];
    const b = g.phase === 'setup' ? demo.B : B, t = g.phase === 'play' ? g.turn : null;
    space.board(b, SEAT_COLORS.slice(0, seats.length), g.phase === 'setup' ? -1 : seats.indexOf(ctx.me));
    const mine = seats.indexOf(ctx.me), can = [], aims = [];
    if (t && myTurn() && t.step === 'move') t.moves.forEach((i) => { can.push(`${mine}-${i}`); aims[i] = { spot: space.spot(mine, target(ctx.me, i, t.die), i), color: SEAT_COLORS[mine] }; });
    if (t && myTurn() && t.step === 'swap') swapChoices().forEach((c) => can.push(`${seatOf(c.id)}-${c.i}`));
    space.show({ pieces: seats.map((id) => st.pieces?.[id] || [-1, -1, -1, -1]), qs: st.qs, traps: st.traps, can, aims, warp: !!g.turn?.warp, turnSeat: g.phase === 'setup' ? -1 : seats.indexOf(g.turn?.pid), die: g.turn?.die, rollN: g.turn?.rollN,
      stuck: seats.map((id, k) => ((g.skip?.[id] || 0) > 0 ? k : -1)).filter((k) => k >= 0), winSeat: seats.indexOf(g.winner) });
  }
  // unsichtbare Tippflächen, die den Figuren und Feldern auf dem Bildschirm folgen
  function hitsHtml() {
    const t = g.turn;
    if (g.phase !== 'play' || !myTurn() || busy3d() || !space) return '';
    const st = seatOf(ctx.me);
    if (t.step === 'move') return t.moves.map((i) => `<button class="ma-hit" data-a="move" data-i="${i}" data-k="${space.spot(st, pieces(ctx.me)[i], i)}" data-lift=".6" aria-label="Rakete ${i + 1} ziehen"></button><button class="ma-hit" data-a="move" data-i="${i}" data-k="${space.spot(st, target(ctx.me, i, t.die), i)}" data-lift="0" aria-label="Zielfeld für Rakete ${i + 1}"></button>`).join('');
    if (t.step === 'swap') return swapChoices().map((c) => `<button class="ma-hit" data-a="swap" data-id="${esc(c.id)}" data-i="${c.i}" data-k="${space.spot(seatOf(c.id), pieces(c.id)[c.i], c.i)}" data-lift=".6" aria-label="Mit ${esc(byId(c.id).name)} tauschen"></button>`).join('');
    if (t.step === 'trap') return freeFields().map((k) => `<button class="ma-hit dot" data-a="trap" data-f="${k}" data-k="${k}" data-lift="0" aria-label="Feld ${k + 1}"></button>`).join('');
    return '';
  }
  function placeHits() {
    const list = ctx.root.querySelectorAll('.ma-hit'); if (!list.length) return;
    const size = Math.max(30, Math.min(56, space.gap() * 1.05));
    list.forEach((b) => { const [x, y] = space.project(+b.dataset.k, +b.dataset.lift), z = b.classList.contains('dot') ? Math.min(size, 40) : Math.max(44, size); b.style.cssText = `width:${z}px;height:${z}px;transform:translate(${(x - z / 2).toFixed(1)}px,${(y - z / 2).toFixed(1)}px)`; });
  }

  // ---------- Anzeigen ----------
  const PIP = '<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M5 0c2 1.600 2.800 3.700 2.800 6v3.500H2.200V6C2.200 3.700 3 1.600 5 0z"/><path d="M2.200 7.500L0 10.500V13l2.600-1.500zM7.800 7.500L10 10.500V13l-2.600-1.500z"/></svg>';
  function seatsHtml() {
    return `<div class="ma-seats" style="--n:${Math.max(3, (g.seats || []).length)}">${(g.seats || []).map((id, st) => {
      const home = pieces(id).filter((s) => s >= B.L).length;
      return `<div class="ma-seat ${g.turn?.pid === id ? 'on' : ''}" style="--c:${SEAT_COLORS[st]}">${A(byId(id), 28)}<span class="nm">${esc(byId(id).name)}</span>
        <span class="dots">${[0, 1, 2, 3].map((k) => `<i class="${k < home ? 'in' : ''}">${PIP}</i>`).join('')}</span>${g.skip?.[id] ? '<span class="skip">setzt aus</span>' : ''}</div>`;
    }).join('')}</div>`;
  }
  function diceHtml() {
    const d = shownDie, rolling = flat() && g.turn?.rollN !== lastRollN && lastRollN !== null;
    const hide = !flat() && busy3d() && g.turn?.rollN !== shownRoll;   // während der große Würfel rollt, steht unten keine alte Zahl
    return `<div class="ma-dice ${hide ? 'wait' : ''}"><div class="ma-cube ${rolling ? 'roll' : ''}" style="--end:${FACE_ROT[d]};transform:${FACE_ROT[d]}">${diceFaces()}</div></div>`;
  }
  function eventOverlay() {
    const t = g.turn;
    if (g.phase !== 'play' || !t || t.step !== 'event' || busy3d()) return '';
    const el = Date.now() - t.evAt;
    const winIdx = EVENTS.findIndex((x) => x.id === t.ev);
    const done = el >= EVENT_MS - 500;
    return `<div class="ma-ev" data-key="ev${t.n}-${t.evAt}" data-keep><div class="ma-ev-card"><h2>Was steckt in der Kiste?</h2><span class="muted small">${t.pid === ctx.me ? 'Du bist' : `${esc(byId(t.pid).name)} ist`} auf einem Fragezeichen gelandet</span>
      ${EVENTS.map((x, k) => `<div class="ma-ev-row ${done && k === winIdx ? 'lit won' : ''}" data-ev="${k}"><span class="ic">${x.icon}</span><span>${x.name}<br><span class="muted small" style="font-weight:500">${x.desc}</span></span></div>`).join('')}</div></div>`;
  }
  function actionHtml() {
    const t = g.turn; if (!t) return '';
    const me = myTurn(), p = byId(t.pid), b = busy3d();
    const who = g.phase === 'final' ? `${esc(p.name)} ist am Ziel!` : me ? 'Du bist dran' : `${esc(p.name)} ist dran`;
    let sub = esc(g.msg || '');
    if (b && t.rollN !== shownRoll && (['roll', 'move'].includes(t.step) || !t.moves)) sub = 'Der Würfel rollt …';   // Ergebnis nicht vorher verraten
    if (!b && t.step === 'roll') sub = settled(t.pid) && t.tries < 3 ? `Versuch ${t.tries + 1} von 3, ${me ? 'du brauchst' : 'gebraucht wird'} eine 6` : me ? 'Wirf den Würfel' : 'würfelt gleich …';
    if (!b && t.step === 'move') sub = me ? `${t.die} gewürfelt. Tippe eine Rakete an` : `${t.die} gewürfelt, sucht eine Rakete aus …`;
    if (!b && t.step === 'trap') sub = me ? 'Tippe auf ein freies Feld für dein schwarzes Loch' : 'setzt ein schwarzes Loch …';
    if (!b && t.step === 'swap') sub = me ? 'Tippe die Rakete an, mit der du tauschen willst' : 'sucht sich eine Rakete zum Tauschen aus …';
    const roll = me && t.step === 'roll' && !b && g.phase === 'play';
    return `<div class="ma-bar" style="--c:${colorOf(t.pid)}">${diceHtml()}<div class="ma-who"><b>${who}</b><span>${sub}</span></div></div>
      <button class="ma-roll-btn ${roll ? '' : 'off'}" data-a="roll" ${roll ? '' : 'disabled'}>Würfeln</button>`;
  }

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:8px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Wie „Mensch ärgere dich nicht“: Mit einer 6 startet eine Rakete. Triffst du genau auf einen Gegner, fliegt er zurück in seine Basis.
      Steht keine Rakete auf der Bahn, hast du bis zu 3 Würfe. Wer zuerst alle 4 ins Ziel bringt, gewinnt.
      <b>Auf der Bahn tauchen Fragezeichen auf.</b> Dahinter steckt per Zufall: ${EVENTS.map((e) => e.name).join(', ')}.</span></div>`;
    const preview = flat() ? `<div class="ma-space" style="margin:0 -16px"><div class="ma-stage">${demoBoard()}</div></div>` : '';
    if (!ctx.isHost) return `${preview}<div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div>${rules}`;
    const n = players.length;
    return `${preview}${rules}
      <div class="stack"><span class="label">Fragezeichen</span><div class="ma-pills" style="grid-template-columns:repeat(3,1fr)">
        ${[['wenig', 'Wenige'], ['normal', 'Normal'], ['viel', 'Viele']].map(([v, l]) => `<button data-a="density" data-v="${v}" aria-pressed="${s.density === v}">${l}</button>`).join('')}</div></div>
      <div class="stack"><span class="label">Zeit pro Zug</span><div class="ma-pills" style="grid-template-columns:repeat(4,1fr)">
        ${[15, 30, 45, 60].map((v) => `<button data-a="secs" data-v="${v}" aria-pressed="${s.secs === v}">${v} s</button>`).join('')}</div></div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 2 && n <= 6 ? '' : 'disabled'}>${n < 2 ? 'Mindestens 2 Spieler' : n > 6 ? 'Höchstens 6 Spieler' : 'Abheben!'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }
  // Vorschau in den Einstellungen: ein paar Raketen, die von selbst ihre Runden drehen
  function makeDemo() {
    const n = Math.max(2, Math.min(6, players.length || 4)), ids = players.slice(0, 6).map((p) => p.id);
    while (ids.length < n) ids.push('demo' + ids.length);
    if (demo && demo.seats.join() === ids.join()) return;
    const b = makeBoard(n), pcs = {};
    ids.forEach((id, k) => { pcs[id] = [[3, -1, -1, b.L + 3], [6, -1, -1, -1], [2, -1, -1, -1], [5, -1, -1, -1], [2, -1, -1, -1], [4, -1, -1, b.L + 3]][k % 6]; });
    demo = { B: b, seats: ids, pieces: pcs, qs: [9, 19, 33].map((q) => Math.round(q * b.L / 40) % b.L), traps: { [Math.round(25 * b.L / 40) % b.L]: 'x' } };
  }
  function demoStep() {
    if (g?.phase !== 'setup' || !space || space.busy || !demo) return;
    const { B: b, seats, pieces: pc } = demo, k = Math.floor(Math.random() * seats.length), s = pc[seats[k]][0], ns = (s + 2 + Math.floor(Math.random() * 4)) % b.L, abs = (b.start[k] + ns) % b.L;
    if (ns < s || demo.qs.includes(abs) || demo.traps[abs] || seats.some((id, j) => j !== k && (b.start[j] + pc[id][0]) % b.L === abs)) return;
    pc[seats[k]] = [ns, ...pc[seats[k]].slice(1)]; draw();
  }
  function demoBoard() {
    const real = g, realB = B; makeDemo(); B = demo.B;
    g = { ...real, seats: demo.seats, pieces: demo.pieces, qs: demo.qs, traps: demo.traps, turn: null, skip: null };
    const h = boardHtml(); g = real; B = realB; return h;
  }

  function vPlay() {
    const t = g.turn;
    const timed = g.phase === 'play' && t && ['roll', 'move', 'trap', 'swap'].includes(t.step);
    return `<div class="ma-hits">${hitsHtml()}</div>
      <div class="ma-top">${seatsHtml()}<div class="ma-info"><span>Runde ${(g.rounds || 0) + 1}</span><span>${timed ? `<b data-secs>${secsNow()}</b> s` : ''}</span></div></div>
      ${flat() ? `<div class="ma-space"><div class="ma-stage">${boardHtml()}</div></div>` : ''}<div class="grow"></div>
      <div class="ma-bot">${actionHtml()}</div>${eventOverlay()}`;
  }
  const secsNow = () => Math.max(0, Math.min(g.settings.secs, Math.ceil((g.turn.start + g.settings.secs * 1000 - Date.now()) / 1000)));
  function vFinal() {
    const w = byId(g.winner);
    const order = [...(g.seats || [])].sort((a, b) => pieces(b).reduce((s, x) => s + (x < 0 ? 0 : x + 1), 0) - pieces(a).reduce((s, x) => s + (x < 0 ? 0 : x + 1), 0));
    return `${flat() ? `<div class="ma-space" style="margin:0 -16px"><div class="ma-stage">${boardHtml()}</div></div>` : ''}
      <div class="k-center"><h1 style="color:${colorOf(g.winner)}">${esc(w.name)} gewinnt!</h1><p class="muted" style="margin:0">Alle vier Raketen sind im Ziel gelandet.</p></div>
      <div class="card players">${order.map((id, k) => `<div class="player"><span style="width:18px;font-weight:700;color:${k === 0 ? 'var(--accent)' : 'var(--dim)'}">${k + 1}.</span>${A(byId(id), 28)}<span class="nm">${esc(byId(id).name)}</span><span class="muted small">${pieces(id).filter((s) => s >= B.L).length} von 4 im Ziel</span></div>`).join('')}</div>
      <div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  function draw() {
    if (gone) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    if (g.phase === 'setup') makeDemo(); else demo = null;
    if (space) {
      feed();
      if (space.busy && !idleWait) { idleWait = true; space.idle().then(() => { idleWait = false; draw(); }); }
    }
    if (!busy3d()) { shownDie = g.turn?.die || 1; shownRoll = g.turn?.rollN; }
    // der letzte Zug fliegt noch zu Ende, erst dann kommt der Endstand
    const view = g.phase === 'final' && seenPhase === 'play' && busy3d() ? 'play' : g.phase;
    if (!busy3d()) seenPhase = g.phase;
    seenNow = new Set();
    morph(ctx.root, `<div class="ma ${view} ${flat() ? 'flat' : ''}"><div class="ma-view" data-key="view" data-keep></div>${{ setup: vSetup, play: vPlay, final: vFinal }[view]()}</div>`);
    seenNow.forEach((k) => seenQ.add(k));
    if (g.turn) lastRollN = g.turn.rollN;
    if (space === undefined) loadSpace();
    if (space) {
      const box = (q) => ctx.root.querySelector(q)?.getBoundingClientRect();
      space.mode(view === 'play' ? 'play' : view === 'final' ? 'final' : 'orbit', view === 'play' ? { top: Math.round(box('.ma-top').bottom), bottom: Math.round(innerHeight - box('.ma-bot').top) } : { top: 0, bottom: 0 });
      placeHits();
    }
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
      if (k >= steps) { rows[win].classList.add('won'); return; }
      k++; delay *= 1.1;
      setTimeout(step, delay);
    };
    step();
  }

  const tick = setInterval(() => {
    const el = ctx.root.querySelector('[data-secs]');
    if (el && g?.turn) el.textContent = secsNow();
    if (++demoT % 7 === 0) demoStep();
  }, 500);
  ctx.root.addEventListener('click', onClick);
  const stop = db.listen(ctx.path, (v) => { g = v; B = makeBoard(g?.seats?.length || Math.min(6, Math.max(2, players.length))); if (ctx.isHost) hostLogic(); draw(); });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() { gone = true; space?.dispose(); stop(); timer.clear(); clearTimeout(evTimer); clearTimeout(autoTimer); clearInterval(tick); ctx.root.removeEventListener('click', onClick); }
  };
}
