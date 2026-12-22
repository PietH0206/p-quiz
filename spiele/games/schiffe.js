// ------------------------------------------------------------
// SCHIFFE VERSENKEN (2–6 Spieler, jeder gegen jeden)
//
// Flotte: 1× Schlachtschiff (5), 1× Kreuzer (4), 2× Zerstörer (3), 2× U-Boot (2) auf 10×10.
// Schiffe senkrecht oder waagerecht, sie dürfen sich nicht berühren (auch nicht über Eck).
//
// Ablauf (gameData.phase): setup → place → play → final
//   setup: Haupthandy wählt „Selbst platzieren“ oder „Automatisch“ und die Zeit pro Zug
//   place: jeder stellt seine Flotte auf (entfällt bei „Automatisch“)
//   play:  reihum: Gegner wählen, Feld wählen, Feuer. Treffer = nochmal schießen.
//          Alle anderen sehen live, auf wen und wohin gezielt wird.
//   final: Letzte Flotte auf dem Wasser gewinnt.
//
// Das Haupthandy entscheidet (wertet Schüsse aus, Zugwechsel, Zeitlimit).
// Der Spieler am Zug schreibt nur sein Ziel (aim) und seinen Schuss (fire).
// ------------------------------------------------------------
import { between, humansDone } from '../js/bots.js';
import { morph } from './kit.js';
const N = 10;
// Flotte: Standard 1×5, 1×4, 2×3, 1×1 – das Haupthandy kann Anzahl und Größen vor dem Spiel ändern
const DEFAULT_FLEET = [5, 4, 3, 3, 1];
const MAX_PER_SIZE = 4, MAX_CELLS = 30;
let FLEET = DEFAULT_FLEET;   // wird aus den Einstellungen des laufenden Spiels übernommen
const SHIP_NAMES = { 5: 'Schlachtschiff', 4: 'Kreuzer', 3: 'Zerstörer', 2: 'U-Boot', 1: 'Schnellboot' };
const validFleet = (f) => Array.isArray(f) && f.length >= 1 && f.every((n) => n >= 1 && n <= 5) && f.reduce((a, b) => a + b, 0) <= MAX_CELLS;
const SECS = [10, 20, 30, 40, 50, 60];
const COLS = 'ABCDEFGHIJ';
// So lange wird ein Schuss allen gezeigt, bevor der nächste Zug beginnt (Daneben / Treffer / Versenkt)
const SHOW_MS = { miss: 2800, hit: 2600, sunk: 3400, skip: 1400 };
const showMs = (e) => SHOW_MS[!e || e.skip ? 'skip' : e.sunk ? 'sunk' : e.hit ? 'hit' : 'miss'];

const key = (x, y) => `c${x}${y}`;
const fieldName = (x, y) => `${COLS[x]}${y + 1}`;
const cellsOf = ([x, y, len, v]) => Array.from({ length: len }, (_, k) => (v ? [x, y + k] : [x + k, y]));

// ---------- Flotten-Logik ----------
function fits(ships, ship, ignore = -1) {
  const cells = cellsOf(ship);
  if (cells.some(([x, y]) => x < 0 || y < 0 || x >= N || y >= N)) return false;
  const taken = new Set();
  ships.forEach((s, i) => {
    if (!s || i === ignore) return;
    for (const [x, y] of cellsOf(s)) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) taken.add(key(x + dx, y + dy));
  });
  return cells.every(([x, y]) => !taken.has(key(x, y)));
}

function randomFleet() {
  for (let tries = 0; tries < 200; tries++) {
    const ships = [];
    let ok = true;
    for (const len of FLEET) {
      let placed = false;
      for (let a = 0; a < 300 && !placed; a++) {
        const v = Math.random() < 0.5 ? 1 : 0;
        const s = [Math.floor(Math.random() * (v ? N : N - len + 1)), Math.floor(Math.random() * (v ? N - len + 1 : N)), len, v];
        if (fits(ships, s)) { ships.push(s); placed = true; }
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return ships;
  }
  return null;
}

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Aussehen ----------
const CSS = `
/* ---------- Kopf ---------- */
.bs-top { display: flex; align-items: center; gap: 10px; }
.bs-turn { display: flex; gap: 6px; flex: 1; min-width: 0; align-items: flex-start; overflow-x: auto; scrollbar-width: none; padding: 12px 4px 2px; margin: -8px 0 0 -4px; }
.bs-turn::-webkit-scrollbar { display: none; }
.bs-turn .t { display: flex; flex-direction: column; align-items: center; gap: 5px; flex: none; width: 54px; opacity: .6; transition: opacity .2s; }
.bs-turn .t.on { opacity: 1; }
.bs-turn .t.on .avatar { outline: 3px solid var(--accent); outline-offset: 2px; }
.bs-turn .t.out { opacity: .3; filter: grayscale(1); }
.bs-turn small { font-size: 12px; font-weight: 600; max-width: 54px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bs-turn .t.on small { color: var(--accent-2); }
.bs-ring { position: relative; width: 56px; height: 56px; flex: none; }
.bs-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); display: block; }
.bs-ring .tr { stroke: var(--bg-2); }
.bs-ring .pr { stroke: var(--accent); stroke-linecap: round; stroke-dasharray: 201; animation: bs-ring linear forwards; }
@keyframes bs-ring { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 201; } }
.bs-ring .n { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.bs-ring b { font-family: var(--display); font-size: 21px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
.bs-ring.low .pr { stroke: var(--danger); } .bs-ring.low b { color: var(--danger); }

/* ---------- Ansage: sitzt in jeder Phase an derselben Stelle ---------- */
.bs-say { display: flex; align-items: center; gap: 14px; min-height: 92px; padding: 10px 16px; border-radius: 18px; background: var(--surface); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.08), 0 4px 0 var(--edge); }
.bs-say .pic { width: 54px; height: 54px; flex: none; display: flex; align-items: center; justify-content: center; }
.bs-say .pic svg { width: 100%; height: 100%; display: block; }
.bs-say .tx { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.bs-say b { font-family: var(--display); font-size: 24px; font-weight: 800; letter-spacing: -.01em; line-height: 1.08; }
.bs-say .tx span { font-size: 14px; line-height: 1.3; color: var(--muted); }
.bs-say .tx .nx { color: var(--text); font-weight: 600; }
.bs-say.me { background: linear-gradient(#FFD06A, #FDBB38); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.5), 0 4px 0 #9A6A0C; }
.bs-say.me b, .bs-say.me .pic, .bs-say.me .tx span { color: #2B1B02; }
.bs-say.alarm { background: linear-gradient(#A3303B, #86222E); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.18), 0 4px 0 #4A0F17; }
.bs-say.alarm .tx span { color: #FFD9DB; }
.bs-say.miss { background: linear-gradient(#2A78B2, #1C5F94); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.2), 0 4px 0 #0B3558; }
.bs-say.miss .tx span { color: #D6EDFC; }
.bs-say.hit { background: linear-gradient(#F0662F, #D24A1B); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.28), 0 4px 0 #7A2508; }
.bs-say.hit .tx span { color: #FFE9DD; }
.bs-say.sunk { background: linear-gradient(#59636E, #434C56); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.16), 0 4px 0 #20262C; }
.bs-say.sunk .tx span { color: #DCE3EA; }
.bs-say.miss .tx .nx, .bs-say.hit .tx .nx, .bs-say.sunk .tx .nx { color: #fff; }
/* die Ansage kommt erst mit dem Einschlag, vorher fliegt die Granate */
.bs-say.fresh > * { animation: bs-imp .35s .45s cubic-bezier(.2,1.5,.4,1) both; }
@keyframes bs-imp { from { transform: scale(.85) translateY(-6px); opacity: 0; } to { transform: none; opacity: 1; } }

.bs-target { display: flex; align-items: center; gap: 10px; min-height: 42px; }
.bs-target .tx { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.bs-target b { font-family: var(--display); font-size: 18px; font-weight: 700; line-height: 1; }
.bs-switch { margin-left: auto; }
.bs-pips { display: inline-flex; gap: 4px; align-items: center; flex-wrap: wrap; }
.bs-pips i { height: 8px; border-radius: 5px 3px 3px 5px; background: #E3EAF1; box-shadow: inset 0 -2px 0 rgba(0,0,0,.18); display: block; }
.bs-pips i.dead { background: rgba(255,255,255,.13); box-shadow: none; }
.bs-me { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--muted); justify-content: center; flex-wrap: wrap; }
.bs-last { display: flex; align-items: center; gap: 8px; font-size: 14px; padding: 2px 4px; color: var(--muted); }
.bs-last .res { margin-left: auto; font-weight: 700; }

/* ---------- Spielbrett ----------
   Das Wasser ist immer ein festes Quadrat; Schiffe liegen frei darüber (absolute, in %).
   So kann nichts das Raster verschieben. */
.bs-board { display: grid; grid-template-columns: 20px minmax(0, 1fr); grid-template-rows: 20px auto; padding: 5px 11px 11px 5px; border-radius: 20px;
  background: linear-gradient(#34699A, #224F7C); box-shadow: inset 0 2px 0 rgba(255,255,255,.22), inset 0 -2px 0 rgba(0,0,0,.2), 0 6px 0 #0D2A47, 0 14px 24px rgba(0,0,0,.35); }
.bs-lab { display: grid; font-family: var(--display); font-size: 13px; font-weight: 700; color: #BBD9F1; }
.bs-lab.x { grid-column: 2; grid-row: 1; grid-template-columns: repeat(10, minmax(0, 1fr)); }
.bs-lab.y { grid-column: 1; grid-row: 2; grid-template-rows: repeat(10, minmax(0, 1fr)); }
.bs-lab span { display: flex; align-items: center; justify-content: center; min-width: 0; min-height: 0; line-height: 1; border-radius: 6px; transition: color .15s, background .15s; }
.bs-lab span.on { color: #2B1B02; background: var(--accent-2); }
.bs-field { position: relative; width: 100%; aspect-ratio: 1; }
.bs-board .bs-field { grid-column: 2; grid-row: 2; }
.bs-field > div { position: absolute; inset: 0; }
.bs-water { border-radius: 9px; overflow: hidden; background: linear-gradient(155deg, #46A7DF 0%, #2A89C7 48%, #1B6CA6 100%); box-shadow: inset 0 0 0 1.5px rgba(8,40,70,.55); }
.bs-water::before { content: ''; position: absolute; inset: 0; background: repeating-conic-gradient(rgba(255,255,255,.075) 0 25%, transparent 0 50%) 0 0 / 20% 20%; }
.bs-water::after { content: ''; position: absolute; inset: -12% -30%; opacity: .5; animation: bs-swell 9s ease-in-out infinite alternate;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='64' fill='none' stroke='white' stroke-opacity='.34' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M8 14q6-6 12 0t12 0M70 30q6-6 12 0t12 0M26 50q6-6 12 0t12 0'/%3E%3C/svg%3E"); }
@keyframes bs-swell { from { transform: translateX(-3%); } to { transform: translateX(4%); } }
.bs-field.mini .bs-water::after { display: none; }
.bs-cells { display: grid; grid-template: repeat(10, minmax(0, 1fr)) / repeat(10, minmax(0, 1fr)); }
.bs-c { position: relative; min-width: 0; min-height: 0; width: 100%; height: 100%; display: block; padding: 0; margin: 0; border: 0; border-radius: 0; background: none; box-shadow: inset 1px 1px 0 rgba(255,255,255,.13); }
.bs-board .bs-c::before { content: ''; position: absolute; inset: 39%; border-radius: 50%; background: rgba(6,38,68,.5); box-shadow: 0 1px 0 rgba(255,255,255,.25); }
button.bs-c { cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
button.bs-c:active { background: rgba(255,255,255,.28); }
.bs-c.no { background: rgba(6,34,62,.3); }

/* Schiffe */
.bs-ship { position: absolute; pointer-events: none; display: block; }
.bs-ship svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
.bs-ship.sunk { opacity: .9; animation: bs-sink .9s ease-out; }
@keyframes bs-sink { from { transform: translateY(-6%) rotate(-3deg) scale(1.06); } }
.bs-ship.put { animation: bs-put .22s cubic-bezier(.3,1.5,.5,1); }
@keyframes bs-put { from { transform: scale(1.14); opacity: .5; } }

/* Stecker: weiß = Wasser, brennend = Treffer, grau = versenkt */
.bs-c::after { position: absolute; border-radius: 50%; }
.bs-c.miss::after { content: ''; inset: 27%; background: radial-gradient(circle at 38% 30%, #fff 0 24%, #E4EEF6 46%, #B5CBDC 100%); box-shadow: 0 2px 2px rgba(4,30,56,.5); }
.bs-c.hit::after { content: ''; inset: 4% 8% 10%; border-radius: 0; transform-origin: 50% 90%; animation: bs-flicker .55s ease-in-out infinite alternate; filter: drop-shadow(0 0 4px rgba(255,120,40,.9));
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M20 2c2 7 13 11 13 22a13 13 0 0 1-26 0c0-6 4-8 5-13 3 2 4 4 4 7 3-3 5-9 4-16z' fill='%23E8371C'/%3E%3Cpath d='M20 12c2 5 8 7 8 14a8 8 0 0 1-16 0c0-4 3-5 3-8 2 1 3 2 3 4 2-2 3-5 2-10z' fill='%23FF9A2E'/%3E%3Cpath d='M20 21c1 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7z' fill='%23FFF0A8'/%3E%3C/svg%3E") center / contain no-repeat; }
@keyframes bs-flicker { from { transform: scale(.94, .9) rotate(-2deg); } to { transform: scale(1.04, 1.08) rotate(2deg); } }
.bs-board .bs-c.hit::before { inset: 14%; background: rgba(70,14,4,.45); box-shadow: none; }
.bs-c.sunk::after { content: ''; inset: 31%; background: radial-gradient(circle at 38% 30%, #7D8791, #353C44 75%); box-shadow: 0 1px 1px rgba(0,0,0,.5); }
.bs-field.mini .bs-c.miss::after { inset: 27%; background: #F2F8FC; box-shadow: none; }
.bs-field.mini .bs-c.hit::after { inset: 14%; border-radius: 50%; background: #FF6B2C; box-shadow: inset 0 0 0 1.5px #FFD08A; animation: none; filter: none; }
.bs-field.mini .bs-c.sunk::after { background: #30373E; box-shadow: none; }

/* neuer Schuss: Granate fällt, schlägt ein, Wellen/Explosion, Schild */
.bs-c.new { z-index: 5; }
.bs-c .fx-shell, .bs-c .fx-boom, .bs-c .fx-r, .bs-c .fx-tag { position: absolute; pointer-events: none; display: block; font-style: normal; }
.fx-shell { left: 28%; top: 28%; width: 44%; height: 44%; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #8D96A0, #1F252B 70%);
  box-shadow: 0 0 6px rgba(0,0,0,.6); animation: fx-fall .45s cubic-bezier(.5,0,1,1) forwards; }
@keyframes fx-fall { from { transform: translateY(-420%) scale(1.8); opacity: 0; } 15% { opacity: 1; } 99% { transform: none; opacity: 1; } to { opacity: 0; transform: none; } }
.fx-boom { inset: -90%; border-radius: 50%; opacity: 0; animation: fx-boom 1.1s .42s ease-out forwards; }
.bs-c.new.miss .fx-boom { background: radial-gradient(circle, #fff 0 14%, rgba(226,244,255,.8) 32%, transparent 64%); }
.bs-c.new.hit .fx-boom, .bs-c.new.sunk .fx-boom { background: radial-gradient(circle, #FFF6D0 0 10%, #FFC14D 22%, rgba(255,106,43,.9) 40%, rgba(200,40,30,.45) 55%, transparent 68%); }
@keyframes fx-boom { 0% { transform: scale(.2); opacity: 1; } 40% { opacity: 1; } 100% { transform: scale(1.25); opacity: 0; } }
.fx-r { inset: -10%; border-radius: 50%; opacity: 0; border: 2.5px solid #fff; animation: fx-ring 1.1s ease-out 2 forwards; }
.fx-r.r1 { animation-delay: .45s; } .fx-r.r2 { animation-delay: .75s; } .fx-r.r3 { animation-delay: 1.05s; }
.bs-c.new.hit .fx-r, .bs-c.new.sunk .fx-r { border-color: #FFB070; }
@keyframes fx-ring { 0% { transform: scale(.3); opacity: 1; } 100% { transform: scale(3); opacity: 0; } }
.bs-field:not(.mini) .bs-c.new::after { animation: fx-mark .4s .45s cubic-bezier(.2,1.8,.4,1) both; }
.bs-board .bs-c.new.miss::after { inset: 14%; }
@keyframes fx-mark { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.fx-tag { left: 50%; bottom: 125%; transform: translateX(-50%); white-space: nowrap; padding: 5px 11px; border-radius: 9px; font-family: var(--display); font-size: 14px; font-weight: 800;
  color: #0E3D63; background: #fff; box-shadow: 0 3px 0 rgba(4,30,56,.45); opacity: 0; animation: fx-tag .3s .55s ease-out forwards; z-index: 6; }
.fx-tag.hit { background: #FFD08A; color: #5A1B02; } .fx-tag.sunk { background: #DCE3EA; color: #20262C; }
.fx-tag.below { bottom: auto; top: 125%; }
.fx-tag.l { left: 0; transform: none; } .fx-tag.r { left: auto; right: 0; transform: none; }
@keyframes fx-tag { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
/* letzter Schuss bleibt markiert */
.bs-board .bs-c.lastshot { box-shadow: inset 0 0 0 2px rgba(255,255,255,.8); border-radius: 5px; }
.bs-flash { opacity: 0; animation: bs-flash2 .9s .42s ease-out both; }
@keyframes bs-flash2 { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; } }

/* Ziel: Zeile und Spalte leuchten, Fadenkreuz gleitet mit */
.bs-aim { pointer-events: none; }
.bs-aim i { position: absolute; display: block; transition: left .16s ease-out, top .16s ease-out; }
.bs-aim .h { left: 0; right: 0; height: 10%; background: rgba(255,255,255,.27); }
.bs-aim .v { top: 0; bottom: 0; width: 10%; background: rgba(255,255,255,.27); }
.bs-aim .x { width: 10%; height: 10%; }
.bs-aim .x svg { position: absolute; inset: -28%; width: 156%; height: 156%; display: block; overflow: visible; color: #FFE08A; animation: bs-lock 1.1s ease-in-out infinite; }
.bs-aim.red .h, .bs-aim.red .v { background: rgba(255,70,80,.27); }
.bs-aim.red .x svg { color: #FF5A62; }
@keyframes bs-lock { 50% { transform: scale(.88); } }

/* ---------- Gegnerwahl ---------- */
.bs-opps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 12px; }
.bs-opps.one { grid-template-columns: minmax(0, 260px); justify-content: center; }
.bs-opp { padding: 12px 10px 11px; display: flex; flex-direction: column; gap: 10px; border: 0; border-radius: 18px; background: var(--surface-hi); text-align: left; color: var(--text); font: inherit;
  box-shadow: inset 0 1.5px 0 rgba(255,255,255,.13), 0 5px 0 var(--edge); transition: transform .08s, box-shadow .08s; -webkit-tap-highlight-color: transparent; }
.bs-opp:active { transform: translateY(4px); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.13), 0 1px 0 var(--edge); }
.bs-opp .nm { font-family: var(--display); font-weight: 700; font-size: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bs-opp .left { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--muted); white-space: nowrap; }

/* ---------- Ergebnis-Einblendung ---------- */
.bs-toast { position: fixed; left: 50%; top: 40%; transform: translate(-50%, -50%); z-index: 70; min-width: 250px; max-width: 86%;
  display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding: 18px 24px 20px; border-radius: 22px;
  background: rgba(12,16,22,.94); border: 1px solid var(--line-2); box-shadow: 0 24px 70px rgba(0,0,0,.65); pointer-events: none; animation: bs-pop .32s cubic-bezier(.2,1.5,.4,1); }
.bs-toast svg { width: 74px; height: 74px; }
.bs-toast b { font-size: 38px; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; }
.bs-toast span { font-size: 13px; color: var(--muted); }
.bs-toast .again { color: var(--accent-2); font-weight: 700; font-size: 14px; }
.bs-toast.hit { border-color: rgba(255,120,60,.6); box-shadow: 0 0 60px rgba(255,100,40,.35), 0 24px 70px rgba(0,0,0,.65); }
.bs-toast.sunk { border-color: color-mix(in srgb, var(--accent) 60%, transparent); box-shadow: 0 0 60px color-mix(in srgb, var(--accent) 30%, transparent), 0 24px 70px rgba(0,0,0,.65); }
.bs-toast.miss { border-color: rgba(79,195,247,.45); }
.bs-toast.hit b { color: #FF7A45; } .bs-toast.sunk b { color: var(--accent-2); } .bs-toast.miss b { color: #8FD3F5; }
@keyframes bs-pop { from { transform: translate(-50%, -50%) scale(.6); opacity: 0; } to { transform: translate(-50%, -50%) scale(1); opacity: 1; } }
.bs-flash { position: fixed; inset: 0; z-index: 69; pointer-events: none; }
.bs-flash.hit { background: radial-gradient(circle at 50% 45%, rgba(255,140,60,.35), transparent 65%); }
.bs-flash.sunk { background: radial-gradient(circle at 50% 45%, rgba(255,200,100,.35), transparent 65%); }
.bs-shake { animation: bs-shake .5s; }
@keyframes bs-shake { 15% { transform: translate(-7px, 2px); } 30% { transform: translate(6px, -3px); } 45% { transform: translate(-5px, 1px); } 60% { transform: translate(4px, 2px); } 80% { transform: translate(-2px, -1px); } }

/* ---------- Feuer-Knopf ---------- */
.bs-fire { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 60px; border-radius: 18px; border: 0; width: 100%;
  font-family: var(--display); font-size: 21px; font-weight: 800; color: #fff; background: linear-gradient(#FF7440, #E2431F); -webkit-tap-highlight-color: transparent;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.35), 0 6px 0 #8A2408; transition: transform .08s, box-shadow .08s; }
.bs-fire svg { width: 24px; height: 24px; }
.bs-fire:disabled { background: var(--surface); color: var(--muted); box-shadow: 0 4px 0 var(--edge); font-weight: 600; font-size: 18px; }
.bs-fire:not(:disabled):active { transform: translateY(5px); box-shadow: inset 0 2px 0 rgba(255,255,255,.35), 0 1px 0 #8A2408; }

/* ---------- Aufstellen ---------- */
.bs-tray { display: flex; flex-wrap: wrap; gap: 2px 3px; padding: 6px 4px; justify-content: center; }
.bs-tship { display: flex; align-items: center; background: none; border: 0; padding: 0 4px; border-radius: 12px; height: 46px; -webkit-tap-highlight-color: transparent; }
.bs-board:has([data-a="place"]), .bs-tship { touch-action: none; } .bs-board [data-a="place"] { touch-action: none; }
.bs-ghost { position: fixed; left: 0; top: 0; z-index: 80; pointer-events: none; filter: drop-shadow(0 10px 8px rgba(2,16,32,.5)); }
.bs-ghost svg { width: 100%; height: 100%; display: block; overflow: visible; }
.bs-drop { position: absolute; display: block; border-radius: 9px; box-shadow: inset 0 0 0 2.5px #fff; background: rgba(255,255,255,.38); }
.bs-drop.bad { box-shadow: inset 0 0 0 2.5px #FF5A62; background: rgba(255,60,70,.42); }
.bs-tship svg { pointer-events: none; width: 100%; height: auto; display: block; overflow: visible; }
.bs-tship.done { opacity: .22; }
.bs-tship[aria-pressed="true"] { background: var(--sel); box-shadow: inset 0 0 0 2.5px var(--accent); }
.bs-err { color: #FFB3B6 !important; font-weight: 600; }
.bs-pills { display: grid; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
.bs-pills button { min-height: 42px; border-radius: 9px; background: transparent; border: 0; font-weight: 600; font-size: 14px; color: var(--muted); }
.bs-pills button[aria-pressed="true"] { background: var(--surface-hi); color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
.bs-tag { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 6px; border: 1px solid var(--line-2); color: var(--muted); }
.bs-tag.gold { border-color: color-mix(in srgb, var(--accent) 45%, transparent); color: var(--accent-2); }
.bs-fl { display: grid; grid-template-columns: 64px 1fr 40px 26px 40px; align-items: center; gap: 6px; }
.bs-fl-ship { height: 22px; display: flex; align-items: center; }
.bs-fl-ship svg { height: 100%; width: auto; max-width: 64px; overflow: visible; }
.bs-fl-nm { font-size: 14px; font-weight: 600; display: flex; flex-direction: column; } .bs-fl-nm small { font-size: 11px; color: var(--muted); font-weight: 500; }
.bs-fl b { text-align: center; font-size: 18px; font-variant-numeric: tabular-nums; }
.bs-fl button { width: 40px; height: 38px; border-radius: 12px; border: 0; background: var(--surface-hi); color: var(--text); font-family: var(--display); font-size: 22px; font-weight: 700; line-height: 1; box-shadow: inset 0 1.5px 0 rgba(255,255,255,.14), 0 3px 0 var(--edge); }
.bs-fl button:disabled { opacity: .3; }
.bs-steps { margin: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.35; }
.bs-steps li { display: flex; gap: 11px; align-items: center; } .bs-steps svg { width: 30px; height: 30px; flex: none; }
.bs-ends { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
.bs-ends > div { display: flex; flex-direction: column; gap: 7px; } .bs-ends .row { gap: 7px; font-weight: 600; font-size: 14px; }
@media (prefers-reduced-motion: reduce) { .bs-water::after, .bs-c.hit::after, .bs-aim .x svg { animation: none !important; } }
`;

// ---------- Grafiken ----------
// Schiffe von oben als kleine Modelle, Bug links bzw. oben. Ein Feld = 40 Einheiten, jede Größe hat ihre eigene Form.
const PAINT = {
  ok:   { hull: '#8797A7', rim: '#DDE6EE', deck: '#C3CFDA', wood: '#D8B384', dark: '#4A5A6A', top: '#F4F8FB', red: '#D9483B' },
  sel:  { hull: '#C08A1E', rim: '#FFE7A6', deck: '#FFD470', wood: '#F2B94A', dark: '#7A5510', top: '#FFF6DC', red: '#A8690A' },
  sunk: { hull: '#56606A', rim: '#8A949E', deck: '#717C87', wood: '#68727C', dark: '#3A424A', top: '#8E98A2', red: '#68727C' }
};
const hullPath = (a, b, t, bow) => `M${a} 20C${a + bow * .25} ${20 - t * .75} ${a + bow * .6} ${20 - t} ${a + bow} ${20 - t}H${b - 6}Q${b} ${20 - t} ${b} ${26 - t}V${14 + t}Q${b} ${20 + t} ${b - 6} ${20 + t}H${a + bow}C${a + bow * .6} ${20 + t} ${a + bow * .25} ${20 + t * .75} ${a} 20Z`;
function shipSvg(len, v, state = 'ok') {
  const c = PAINT[state] || PAINT.ok, W = len * 40;
  const turret = (x, d) => `<path d="M${x} 17.4h${13 * d}M${x} 22.600h${13 * d}" stroke="${c.dark}" stroke-width="2.600" stroke-linecap="round"/><rect x="${x - 6}" y="13.500" width="12" height="13" rx="5" fill="${c.dark}"/><rect x="${x - 3}" y="16" width="6" height="5" rx="2.500" fill="${c.hull}"/>`;
  const bridge = (x, w) => `<rect x="${x}" y="11.500" width="${w}" height="17" rx="4" fill="${c.hull}"/><rect x="${x + 2.5}" y="13.500" width="${w - 7}" height="13" rx="3" fill="${c.top}"/><path d="M${x + 5} 16v8" stroke="${c.dark}" stroke-width="2.400" stroke-linecap="round"/>`;
  const funnel = (x) => `<ellipse cx="${x}" cy="20" rx="6" ry="5" fill="${c.dark}"/><ellipse cx="${x}" cy="20" rx="3.400" ry="2.600" fill="${c.red}"/>`;
  const bow = len === 1 ? 20 : 34;
  const outer = len === 2 ? 'M4 20C5 12 14 10 24 10H58C68 10 75 15 76 20C75 25 68 30 58 30H24C14 30 5 28 4 20Z' : hullPath(3, W - 3, len === 1 ? 11 : 13.5, bow);
  let p = '';
  if (len === 1) p = `<path d="${hullPath(8, 33, 7.5, 14)}" fill="${c.deck}"/><path d="M17 14.500Q13.500 20 17 25.500" stroke="${c.dark}" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="20" y="15.500" width="8" height="9" rx="2.500" fill="${c.top}"/><path d="M35 16.500v7" stroke="${c.red}" stroke-width="3.500" stroke-linecap="round"/>`;
  else if (len === 2) p = `<path d="M10 20C12 15 18 13.500 26 13.500H56C64 13.500 70 17 71 20C70 21 64 20 56 20H26C18 20 14 21 10 20Z" fill="${c.deck}"/><rect x="33" y="14" width="19" height="12" rx="6" fill="${c.dark}"/><rect x="37" y="16.500" width="9" height="7" rx="3.500" fill="${c.top}"/><path d="M71 12v16" stroke="${c.red}" stroke-width="4" stroke-linecap="round"/>`;
  else {
    p = `<path d="${hullPath(9, W - 8, 9.5, bow - 5)}" fill="${c.deck}"/><path d="${hullPath(9, 9 + bow + 8, 9.5, bow - 5)}" fill="${c.wood}"/>`;
    if (len === 3) p += turret(42, -1) + bridge(56, 24) + funnel(90) + `<path d="M102 15.500h6M102 20h6M102 24.500h6" stroke="${c.dark}" stroke-width="2" stroke-linecap="round"/>`;
    if (len === 4) p += turret(42, -1) + bridge(60, 28) + funnel(98) + `<circle cx="130" cy="20" r="8" fill="${c.hull}"/><circle cx="130" cy="20" r="5.500" fill="none" stroke="${c.top}" stroke-width="1.600"/><path d="M128 17.500v5M132 17.500v5M128 20h4" stroke="${c.top}" stroke-width="1.400"/>`;
    if (len === 5) p += turret(40, -1) + turret(62, -1) + bridge(78, 30) + funnel(118) + funnel(134) + `<path d="M150 11h38v18h-38z" fill="${c.wood}"/>` + turret(162, 1);
  }
  if (state === 'sunk') p += `<path d="M${W * .34} 7l5 7-4 5 6 6-3 8M${W * .7} 7l-4 8 5 4-4 8 3 6" stroke="#15191D" stroke-width="2" fill="none" stroke-linejoin="round"/>`;
  const shadow = v ? 'translate(3 1)' : 'translate(1 3)';
  const parts = `<path d="${outer}" fill="none" stroke="#fff" stroke-opacity="${state === 'sunk' ? .12 : .3}" stroke-width="5"/><path d="${outer}" transform="${shadow}" fill="#052038" fill-opacity=".4"/>
    <path d="${outer}" fill="${c.hull}" stroke="${c.rim}" stroke-width="1.800"/>${p}`;
  return v ? `<svg viewBox="0 0 40 ${W}" aria-hidden="true"><g transform="translate(40 0) rotate(90)">${parts}</g></svg>` : `<svg viewBox="0 0 ${W} 40" aria-hidden="true">${parts}</svg>`;
}
const CROSS = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><g stroke="#06263F" stroke-opacity=".55" stroke-width="5.500"><circle cx="20" cy="20" r="13"/><path d="M20 1.500v10M20 28.500v10M1.500 20h10M28.500 20h10"/></g><g stroke-width="3"><circle cx="20" cy="20" r="13"/><path d="M20 1.500v10M20 28.500v10M1.500 20h10M28.500 20h10"/></g><circle cx="20" cy="20" r="1.500" stroke-width="3"/></svg>';
const ICONS = {
  miss: `<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="56" rx="30" ry="8" fill="none" stroke="#8FD3F5" stroke-width="2.5" opacity=".6"/><ellipse cx="40" cy="56" rx="18" ry="5" fill="none" stroke="#8FD3F5" stroke-width="2.5"/>
    <path d="M40 54 C 34 40, 30 34, 32 22 M40 54 C 40 38, 40 30, 40 14 M40 54 C 46 40, 50 34, 48 22" stroke="#CDEFFF" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="31" cy="18" r="3" fill="#CDEFFF"/><circle cx="40" cy="10" r="3.5" fill="#CDEFFF"/><circle cx="49" cy="18" r="3" fill="#CDEFFF"/></svg>`,
  hit: `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 4l7 17 16-9-5 18 18 2-15 11 12 14-18-3 2 18-14-12-9 16-4-18-17 8 9-16-18-5 17-8-11-15 18 4z" fill="#FF6A2B"/>
    <path d="M40 18l4 11 10-6-3 11 11 1-9 7 7 9-11-2 1 11-8-7-6 10-2-11-10 5 5-10-11-3 10-5-6-9 11 3z" fill="#FFC14D"/><circle cx="40" cy="40" r="8" fill="#FFF3C4"/></svg>`,
  sunk: `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M14 40 L26 30 H62 Q68 30 68 36 L60 52 H22 Z" fill="#C9A85E" transform="rotate(-18 40 40)"/><rect x="34" y="22" width="12" height="9" rx="2" fill="#8C7036" transform="rotate(-18 40 40)"/>
    <path d="M6 56 q8 -6 16 0 t16 0 t16 0 t16 0" stroke="#4FC3F7" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M10 66 q8 -6 16 0 t16 0 t16 0 t16 0" stroke="#2A86B8" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="54" cy="16" r="5" fill="#6B6F78" opacity=".7"/><circle cx="62" cy="9" r="4" fill="#6B6F78" opacity=".5"/></svg>`,
  skip: `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="28" fill="none" stroke="#8B8B93" stroke-width="5"/><path d="M40 24 V40 L52 48" stroke="#8B8B93" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`
};
const FIRE_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>`;

function injectCss() {
  if (document.getElementById('bs-css')) return;
  const s = document.createElement('style'); s.id = 'bs-css'; s.textContent = CSS; document.head.appendChild(s);
}

// ------------------------------------------------------------
export function mount(ctx) {
  injectCss();
  const { esc, db } = ctx;
  let players = ctx.players;
  let g = null;
  let busy = false;
  let timer = null, timerFor = null;
  let tick = null;

  // lokal: Aufstellen
  let draft = null;          // [ship|null × 6]
  let selShip = 0;           // gewähltes Schiff in der Leiste
  let vertical = 0;
  // lokal: Ziel wählen
  let pickTarget = null;     // Gegner, der in der Auswahl markiert ist
  let flash = null, flashSeen = null, flashTimer = null, shakeTimer = null;

  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-schiffe-settings')); } catch { return null; } })();
  const defaults = { placement: 'manual', secs: 30, fleet: DEFAULT_FLEET, ...(saved || {}) };
  if (!validFleet(defaults.fleet)) defaults.fleet = DEFAULT_FLEET;
  if (!SECS.includes(defaults.secs)) defaults.secs = 30;

  // ---------- Hilfen ----------
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const avatar = (p, s = 30) => `<span class="avatar ${p.bot ? 'bot' : ''}" style="background:${esc(p.color)};width:${s}px;height:${s}px;font-size:${Math.round(s * .45)}px">${esc((p.name || '?')[0])}</span>`;
  const order = () => (g?.order || []).filter((id) => players.some((p) => p.id === id));
  const isOut = (id) => !!g?.out?.[id] || !players.some((p) => p.id === id);
  const alive = () => order().filter((id) => !isOut(id));
  const inGame = (id) => (g?.order || []).includes(id);
  const shipsOf = (id) => g?.fleets?.[id]?.ships || [];
  const shotsOn = (id) => g?.shots?.[id] || {};
  const sunkOf = (id) => g?.sunk?.[id] || [];
  const leftOf = (id) => FLEET.length - sunkOf(id).length;
  const secs = () => g?.settings?.secs || 30;
  const turnLeft = () => Math.min(secs(), Math.max(0, Math.ceil(((g?.turn?.start || 0) + secs() * 1000 - Date.now()) / 1000)));
  const showing = () => !!flash && Date.now() < (g?.turn?.start || 0);

  // Spielfeld zeichnen. opts: { own, ships, aim: [x, y], aimRed, click: 'aim' | 'place', mini, sel }
  function grid(targetId, opts = {}) {
    const ships = opts.ships || (opts.own ? shipsOf(targetId) : []);
    const shots = targetId ? shotsOn(targetId) : {};
    const sunk = targetId ? sunkOf(targetId) : [];
    const sunkAt = new Set(sunk.flatMap((s) => cellsOf(s).map(([x, y]) => key(x, y))));
    const fresh = flash && !flash.skip && flash.target === targetId ? key(flash.x, flash.y) : null;
    const lastK = !opts.mini && g?.last && !g.last.skip && g.last.target === targetId ? key(g.last.x, g.last.y) : null;
    // beim Aufstellen: Felder neben gesetzten Schiffen abdunkeln, dort passt nichts mehr hin
    const no = new Set();
    if (opts.click === 'place' && ships.some((x) => !x)) {
      for (const sh of ships) if (sh) for (const [x, y] of cellsOf(sh)) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) no.add(key(x + a, y + b));
      for (const sh of ships) if (sh) for (const [x, y] of cellsOf(sh)) no.delete(key(x, y));
    }
    let cells = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = key(x, y), s = shots[k];
      let c = 'bs-c', fx = '';
      if (sunkAt.has(k)) c += ' sunk';
      else if (s) c += s.hit ? ' hit' : ' miss';
      if (no.has(k)) c += ' no';
      if (k === fresh) {
        const kind = flash.sunk ? 'sunk' : flash.hit ? 'hit' : 'miss';
        c += ' new';
        if (!opts.mini) fx = `<i class="fx-shell"></i><i class="fx-boom"></i><i class="fx-r r1"></i><i class="fx-r r2"></i><i class="fx-r r3"></i>
          <i class="fx-tag ${kind} ${y < 2 ? 'below' : ''} ${x < 2 ? 'l' : x > 7 ? 'r' : ''}">${kind === 'miss' ? 'Daneben' : kind === 'sunk' ? 'Versenkt' : 'Treffer'}</i>`;
      } else if (k === lastK) c += ' lastshot';
      const can = opts.click === 'place' || (opts.click === 'aim' && !s);
      cells += can ? `<button class="${c}" data-a="${opts.click}" data-x="${x}" data-y="${y}" aria-label="${fieldName(x, y)}">${fx}</button>` : `<span class="${c}">${fx}</span>`;
    }
    // Schiffe liegen frei über dem Wasser, Positionen in Prozent: sie können das Raster nicht verschieben
    const drawShip = (sh, state) => {
      const [x, y, len, v] = sh;
      return `<span class="bs-ship ${state} ${opts.click === 'place' ? 'put' : ''}" data-key="${sh.join('-')}-${state}" style="left:${x * 10}%;top:${y * 10}%;width:${(v ? 1 : len) * 10}%;height:${(v ? len : 1) * 10}%">${shipSvg(len, v, state)}</span>`;
    };
    const sunkKeys = new Set(sunk.map((s) => s.join(',')));
    const own = new Set(ships.filter(Boolean).map((s) => s.join(',')));
    const fleet = ships.map((sh) => (sh ? drawShip(sh, sunkKeys.has(sh.join(',')) ? 'sunk' : 'ok') : '')).join('') + sunk.filter((s) => !own.has(s.join(','))).map((sh) => drawShip(sh, 'sunk')).join('');
    const D = opts.drop, drop = D ? `<i class="bs-drop ${D.ok ? 'ok' : 'bad'}" style="left:${D.ship[0] * 10}%;top:${D.ship[1] * 10}%;width:${(D.ship[3] ? 1 : D.ship[2]) * 10}%;height:${(D.ship[3] ? D.ship[2] : 1) * 10}%"></i>` : '';
    const A = opts.aim, red = opts.aimRed ? 'red' : '';
    return `<div class="bs-field ${opts.mini ? 'mini' : ''}"><div class="bs-water"></div>
      <div class="bs-aim ${red}">${A ? `<i class="h" style="top:${A[1] * 10}%"></i><i class="v" style="left:${A[0] * 10}%"></i>` : ''}</div>
      <div class="bs-fleet">${drop}${fleet}</div><div class="bs-cells">${cells}</div>
      <div class="bs-aim ${red}">${A ? `<i class="x" style="left:${A[0] * 10}%;top:${A[1] * 10}%">${CROSS}</i>` : ''}</div></div>`;
  }
  // großes Brett mit Rahmen und Beschriftung
  function bigSea(id, opts = {}) {
    const lab = (list, i) => list.map((t, k) => `<span class="${opts.aim && opts.aim[i] === k ? 'on' : ''}">${t}</span>`).join('');
    return `<div class="bs-board" data-key="b-${id || 'leer'}"><div class="bs-lab x">${lab([...COLS], 0)}</div><div class="bs-lab y">${lab(Array.from({ length: N }, (_, k) => k + 1), 1)}</div>${grid(id, opts)}</div>`;
  }

  function ring() {
    const left = turnLeft();
    const el = Date.now() - (g.turn?.start || Date.now());   // negativ = Ring startet erst nach der Schuss-Anzeige
    return `<div class="bs-ring ${left <= 5 ? 'low' : ''}" data-ring data-key="r${g.turn?.n}" data-keep><svg viewBox="0 0 74 74"><circle class="tr" cx="37" cy="37" r="32" fill="none" stroke-width="6"/>
      <circle class="pr" cx="37" cy="37" r="32" fill="none" stroke-width="6" style="animation-duration:${secs() * 1000}ms;animation-delay:-${el}ms"/></svg>
      <div class="n"><b data-secs>${left}</b></div></div>`;
  }

  function topBar() {
    const act = g.turn?.pid;
    return `<div class="bs-top"><div class="bs-turn">${(g.order || []).map((id) => {
      const p = byId(id);
      return `<div class="t ${id === act ? 'on' : ''} ${isOut(id) ? 'out' : ''}">${avatar(p, 34)}<small>${esc(p.name)}</small></div>`;
    }).join('')}</div>${ring()}</div>`;
  }
  // Schiffe übrig als kleine Balken
  const pips = (id) => {
    const sunkLens = sunkOf(id).map((sh) => sh[2]);
    return `<span class="bs-pips" title="${leftOf(id)} von ${FLEET.length} Schiffen">${FLEET.map((len) => {
      const k = sunkLens.indexOf(len);
      if (k >= 0) sunkLens.splice(k, 1);
      return `<i class="${k >= 0 ? 'dead' : ''}" style="width:${len * 6 + 3}px"></i>`;
    }).join('')}</span>`;
  };

  // Ansage über dem Brett, immer gleich hoch und an derselben Stelle
  const say = (kind, pic, title, sub, next = '', k = '') => `<div class="bs-say ${kind}" ${k ? `data-key="${k}"` : ''}><span class="pic">${pic}</span><div class="tx"><b>${title}</b><span>${sub}</span>${next ? `<span class="nx">${next}</span>` : ''}</div></div>`;
  const targetLine = (id, extra = '') => `<div class="bs-target">${avatar(byId(id), 34)}<div class="tx"><b>${id === ctx.me ? 'Deine Flotte' : `Flotte von ${esc(byId(id).name)}`}</b>${pips(id)}</div>${extra}</div>`;

  function resultToast() {
    if (!flash) return '';
    const by = byId(flash.by), t = byId(flash.target);
    const cls = flash.skip ? 'miss' : flash.sunk ? 'sunk' : flash.hit ? 'hit' : 'miss';
    const word = flash.skip ? 'Zeit um' : flash.sunk ? 'Versenkt!' : flash.hit ? 'Treffer!' : 'Wasser';
    const icon = ICONS[flash.skip ? 'skip' : cls];
    const sub = flash.skip ? `${esc(by.name)} hat nicht geschossen`
      : flash.sunk ? `${esc(SHIP_NAMES[flash.sunk])} von ${esc(t.name)}${flash.out ? ` – ${esc(t.name)} ist raus` : ''}`
      : `${esc(by.name)} → ${esc(t.name)} · ${fieldName(flash.x, flash.y)}`;
    return `${flash.hit && !flash.skip ? `<div class="bs-flash ${cls}"></div>` : ''}<div class="bs-toast ${cls}">${icon}<b>${word}</b><span>${sub}</span>${flash.hit && !flash.skip ? `<span class="again">${esc(by.name)} darf nochmal</span>` : ''}</div>`;
  }
  // Während ein Schuss gezeigt wird: Ergebnis oben, darunter das beschossene Meer mit Einschlag
  function impactView() {
    const by = byId(flash.by), t = byId(flash.target);
    const kind = flash.sunk ? 'sunk' : flash.hit ? 'hit' : 'miss';
    const word = kind === 'sunk' ? 'Versenkt!' : kind === 'hit' ? 'Treffer!' : 'Daneben!';
    const onMe = flash.target === ctx.me;
    const sub = kind === 'sunk' ? `${esc(SHIP_NAMES[flash.sunk])} von ${onMe ? 'dir' : esc(t.name)} geht unter${flash.out ? ` – ${onMe ? 'du bist' : esc(t.name) + ' ist'} raus` : ''}`
      : `${flash.by === ctx.me ? 'Du' : esc(by.name)} auf ${onMe ? 'dich' : esc(t.name)}, Feld ${fieldName(flash.x, flash.y)}`;
    const nx = g.turn?.pid;
    const next = kind === 'miss' ? (nx === ctx.me ? 'Gleich bist du dran' : `Gleich ist ${esc(byId(nx).name)} dran`) : `${flash.by === ctx.me ? 'Du darfst' : esc(by.name) + ' darf'} nochmal`;
    return `${say(kind + ' fresh', ICONS[kind], word, sub, next, 'i' + flash.n)}${targetLine(flash.target)}${bigSea(flash.target, { own: onMe })}
      ${kind !== 'miss' ? `<div class="bs-flash ${kind}" data-key="f${flash.n}"></div>` : ''}`;
  }

  function logCard(limit = 4) {
    const entries = Object.values(g.log || {}).sort((a, b) => b.n - a.n).slice(0, limit);
    if (!entries.length) return '';
    return `<div class="card bs-log" style="padding:4px 12px">${entries.map((e) => `<div class="row">${avatar(byId(e.by), 22)}<span style="color:var(--dim)">→</span>${e.skip ? '<span class="muted small">Zeit abgelaufen</span>' : `${avatar(byId(e.target), 22)}<span class="muted small">${fieldName(e.x, e.y)}</span>`}
      <span class="res" style="color:${e.sunk ? 'var(--accent-2)' : e.hit ? 'var(--danger)' : 'var(--muted)'}">${e.skip ? '–' : e.sunk ? 'Versenkt · ' + esc(SHIP_NAMES[e.sunk]) : e.hit ? 'Treffer' : 'Wasser'}</span></div>`).join('')}</div>`;
  }

  // ---------- Haupthandy: Ablauf ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) {
      busy = true;
      db.set(ctx.path, { phase: 'setup', settings: defaults }).finally(() => { busy = false; if (ctx.isHost) hostLogic(); });
      return;
    }
    if (g.phase === 'place') {
      const ps = players.filter((p) => p.online !== false);
      if (ps.length >= 2 && ps.every((p) => g.fleets?.[p.id]?.ready)) startPlay();
      return;
    }
    if (g.phase !== 'play') { clearTimeout(timer); timerFor = null; return; }
    const t = g.turn;
    if (!t) return;
    if (alive().length <= 1) { finish(); return; }
    // Schuss auswerten
    if (g.fire && g.fire.n === t.n && g.fire.by === t.pid) { resolve(g.fire); return; }
    // Spieler am Zug weg oder raus → weiter
    if (isOut(t.pid)) { nextTurn(false, { skip: true, by: t.pid }); return; }
    if (timerFor !== t.n) {
      clearTimeout(timer); timerFor = t.n;
      timer = setTimeout(() => { if (g?.turn?.n === t.n && g.phase === 'play') nextTurn(false, { skip: true, by: t.pid }); },
        Math.max(0, t.start + secs() * 1000 - Date.now()) + 600);
    }
  }

  async function write(update) {
    busy = true;
    try { await db.update(ctx.path, update); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }

  function startGame() {
    const ids = players.map((p) => p.id);
    if (g.settings.placement === 'auto') {
      const fleets = Object.fromEntries(ids.map((id) => [id, { ships: randomFleet(), ready: true }]));
      write({ phase: 'play', fleets, ...firstTurn(ids), shots: null, sunk: null, out: null, log: null, last: null, aim: null, fire: null, winner: null });
    } else {
      write({ phase: 'place', fleets: null, shots: null, sunk: null, out: null, log: null, last: null, aim: null, fire: null, winner: null, order: null, turn: null });
    }
  }
  function firstTurn(ids) {
    const ord = shuffle(ids);
    return { order: ord, turn: { pid: ord[0], start: Date.now(), n: 1 } };
  }
  function startPlay() {
    // Wer noch nicht fertig ist, bekommt eine zufällige Flotte
    const fleets = { ...(g.fleets || {}) };
    for (const p of players) if (!fleets[p.id]?.ready) fleets[p.id] = { ships: randomFleet(), ready: true };
    write({ phase: 'play', fleets, ...firstTurn(players.map((p) => p.id)) });
  }

  function nextTurn(again, logEntry, extra = {}) {
    const t = g.turn;
    const ord = order();
    let pid = t.pid;
    if (!again || isOut(pid)) {
      const live = ord.filter((id) => !isOut(id) && !extra[`out/${id}`]);
      const idx = ord.indexOf(t.pid);
      pid = null;
      for (let i = 1; i <= ord.length; i++) {
        const cand = ord[(idx + i + ord.length) % ord.length];
        if (live.includes(cand)) { pid = cand; break; }
      }
      pid = pid || live[0];
    }
    const n = t.n + 1;
    // Nach einem Treffer bleibt das Ziel beim selben Gegner (man kann aber wechseln)
    const keep = again && pid === t.pid && logEntry?.target && !extra[`out/${logEntry.target}`] && !isOut(logEntry.target);
    const upd = { ...extra, turn: { pid, start: Date.now() + (logEntry ? showMs(logEntry) : 0), n }, aim: keep ? { target: logEntry.target, n } : null, fire: null };
    if (logEntry) { upd[`log/n${t.n}`] = { ...logEntry, n: t.n }; upd.last = { ...logEntry, n: t.n, t: Date.now() }; }
    write(upd);
  }

  function resolve(f) {
    const { target, x, y } = f;
    const k = key(x, y);
    if (isOut(target) || target === f.by || shotsOn(target)[k]) { write({ fire: null }); return; }
    const ships = shipsOf(target);
    const hitShip = ships.find((s) => cellsOf(s).some(([sx, sy]) => sx === x && sy === y));
    const extra = { [`shots/${target}/${k}`]: { by: f.by, hit: !!hitShip } };
    const entry = { by: f.by, target, x, y, hit: !!hitShip };
    if (hitShip) {
      const shots = { ...shotsOn(target), [k]: { hit: true } };
      if (cellsOf(hitShip).every(([sx, sy]) => shots[key(sx, sy)])) {
        const sunk = [...sunkOf(target), hitShip];
        extra[`sunk/${target}`] = sunk;
        entry.sunk = hitShip[2];
        if (sunk.length >= FLEET.length) { extra[`out/${target}`] = (g.turn.n); entry.out = true; }
      }
    }
    const remaining = alive().filter((id) => !extra[`out/${id}`]);
    if (remaining.length <= 1) {
      write({ ...extra, [`log/n${g.turn.n}`]: { ...entry, n: g.turn.n }, last: { ...entry, n: g.turn.n, t: Date.now() },
        phase: 'final', winner: remaining[0] || f.by, aim: null, fire: null });
      return;
    }
    nextTurn(!!hitShip, entry, extra);
  }

  function finish() { write({ phase: 'final', winner: alive()[0] || null, aim: null, fire: null }); }

  // ---------- Computer: kennt nur Schüsse und versenkte Schiffe, nie die fremden Flotten ----------
  function botShot(id, lvl) {
    const enemies = alive().filter((e) => e !== id);
    const info = enemies.map((e) => {
      const shots = shotsOn(e), sunk = sunkOf(e);
      const dead = new Set(), left = [...FLEET];
      for (const s of sunk) {
        left.splice(left.indexOf(s[2]), 1);
        for (const [x, y] of cellsOf(s)) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) dead.add(key(x + a, y + b));   // Schiffe berühren sich nie
      }
      const hits = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const s = shots[key(x, y)];
        if (s && !s.hit) dead.add(key(x, y));
        if (s?.hit && !dead.has(key(x, y))) hits.push([x, y]);
      }
      for (const [x, y] of hits) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dead.add(key(x + a, y + b));
      return { e, shots, dead, left, hits };
    });
    // Ziel: lieber dort weiter, wo schon etwas getroffen ist
    const open = info.filter((x) => x.hits.length);
    const list = open.length && (lvl > 0 || Math.random() < .7) ? open : info;
    const T = lvl === 2 ? [...list].sort((a, b) => a.left.length - b.left.length)[0] : shuffle(list)[0];
    const free = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!T.shots[key(x, y)]) free.push([x, y]);
    const good = free.filter(([x, y]) => !T.dead.has(key(x, y)));
    const any = () => shuffle(good.length && (lvl > 0 || Math.random() < .4) ? good : free)[0];   // Leicht übersieht oft, wo nichts mehr sein kann
    const hunting = T.hits.length > 0;
    let cell = null;
    if (hunting ? lvl > 0 || Math.random() < .55 : lvl > 0) {
      // Wie viele der übrigen Schiffe könnten auf jedem Feld liegen?
      const isHit = new Set(T.hits.map(([x, y]) => key(x, y))), score = {};
      for (const len of T.left) for (const v of [0, 1]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if ((v ? y : x) + len > N) continue;
        const cs = cellsOf([x, y, len, v]);
        if (cs.some(([a, b]) => T.dead.has(key(a, b)))) continue;
        const n = cs.filter(([a, b]) => isHit.has(key(a, b))).length;
        if (hunting && !n) continue;
        for (const [a, b] of cs) if (!isHit.has(key(a, b))) score[key(a, b)] = (score[key(a, b)] || 0) + 12 ** n;
      }
      const ranked = free.map((c) => [c, score[key(...c)] || 0]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
      if (ranked.length) {
        const take = lvl === 2 ? ranked.filter(([, s]) => s === ranked[0][1]) : hunting ? ranked.slice(0, lvl === 1 ? 3 : 4) : ranked.slice(0, Math.ceil(ranked.length * .6));
        cell = shuffle(take)[0][0];
      }
    }
    const [x, y] = cell || any();
    return { target: T.e, x, y };
  }
  function bot(id, lvl) {
    if (g?.phase === 'place') {
      if (g.fleets?.[id]?.ready) return null;
      return { key: 'place', wait: between(1500, 5000), hurry: humansDone(players, (p) => g.fleets?.[p.id]?.ready),
        run: () => db.set(`${ctx.path}/fleets/${id}`, { ships: randomFleet(), ready: true }) };
    }
    const t = g?.turn;
    if (g?.phase !== 'play' || t?.pid !== id || g.fire || alive().length < 2) return null;
    const aimed = g.aim?.n === t.n && g.aim.x != null;   // erst zielen (sehen alle live), dann feuern
    if (!aimed) return { key: `a${t.n}`, wait: Math.max(0, t.start - Date.now()) + between(700, 1500), run: () => db.set(`${ctx.path}/aim`, { ...botShot(id, lvl), n: g.turn.n }) };
    return { key: `f${t.n}`, wait: between(700, 1100), run: () => db.set(`${ctx.path}/fire`, { by: id, target: g.aim.target, x: g.aim.x, y: g.aim.y, n: g.turn.n }) };
  }

  // ---------- Klicks ----------
  async function onClick(e) {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    if (Date.now() - dragEnd < 350 && ['tray', 'place'].includes(el.dataset.a)) return;   // Loslassen nach dem Ziehen ist kein Tippen
    const a = el.dataset.a;
    const myTurn = g?.phase === 'play' && g.turn?.pid === ctx.me && Date.now() >= (g.turn?.start || 0);
    if ((a === 'fleet' || a === 'fleet-reset') && ctx.isHost && g.phase === 'setup') {
      let f = [...FLEET];
      if (a === 'fleet-reset') f = [...DEFAULT_FLEET];
      else if (Number(el.dataset.d) > 0) f.push(Number(el.dataset.len));
      else { const i = f.indexOf(Number(el.dataset.len)); if (i >= 0) f.splice(i, 1); }
      f.sort((x, y) => y - x);
      if (validFleet(f)) {
        const settings = { ...g.settings, fleet: f };
        try { localStorage.setItem('ps-schiffe-settings', JSON.stringify(settings)); } catch { /* egal */ }
        db.update(ctx.path, { settings });
      }
    }
    if (a === 'placement' || a === 'secs') {
      const settings = { ...g.settings, [a]: a === 'secs' ? Number(el.dataset.v) : el.dataset.v };
      try { localStorage.setItem('ps-schiffe-settings', JSON.stringify(settings)); } catch { /* egal */ }
      db.update(ctx.path, { settings });
    }
    if (a === 'start') { el.disabled = true; startGame(); }
    if (a === 'force') { el.disabled = true; startPlay(); }
    // Aufstellen
    if (a === 'tray') {
      const i = Number(el.dataset.i);
      if (draft[i]) { vertical = draft[i][3]; draft[i] = null; }   // gesetztes Schiff wieder aufnehmen
      selShip = i; draw();
    }
    if (a === 'rotate') { vertical = vertical ? 0 : 1; draw(); }
    if (a === 'random') { draft = randomFleet(); selShip = -1; draw(); }
    if (a === 'place') {
      const x = Number(el.dataset.x), y = Number(el.dataset.y);
      const hitIdx = draft.findIndex((s) => s && cellsOf(s).some(([sx, sy]) => sx === x && sy === y));
      if (hitIdx >= 0) {                              // auf ein Schiff getippt → drehen
        const s = draft[hitIdx];
        const turned = [s[0], s[1], s[2], s[3] ? 0 : 1];
        // passt es an der Stelle nicht, den nächsten freien Platz in der Nähe nehmen
        const spots = [];
        for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) { const t = [xx, yy, turned[2], turned[3]]; if (fits(draft, t, hitIdx)) spots.push([Math.hypot(xx - turned[0], yy - turned[1]), t]); }
        spots.sort((p, q) => p[0] - q[0]);
        if (spots.length && spots[0][0] <= 5) draft[hitIdx] = spots[0][1];
        else { flashMsg('Zum Drehen ist hier kein Platz.'); return; }
        draw(); return;
      }
      if (selShip < 0 || draft[selShip]) selShip = draft.findIndex((s) => !s);
      if (selShip < 0) return;
      const len = FLEET[selShip];
      // Schiff so setzen, dass es möglichst passt (angetipptes Feld = Anfang, sonst nach links/oben schieben)
      let ship = null;
      for (let back = 0; back < len && !ship; back++) {
        const s = vertical ? [x, y - back, len, 1] : [x - back, y, len, 0];
        if (fits(draft, s)) ship = s;
      }
      if (!ship) { flashMsg('Passt hier nicht: Schiffe dürfen sich nicht berühren.'); return; }
      draft[selShip] = ship;
      selShip = draft.findIndex((s) => !s);
      draw();
    }
    if (a === 'ready' && draft.every(Boolean)) db.set(`${ctx.path}/fleets/${ctx.me}`, { ships: draft, ready: true });
    if (a === 'unready') db.update(`${ctx.path}/fleets/${ctx.me}`, { ready: false });
    // Spielen
    if (a === 'pick' && myTurn) db.set(`${ctx.path}/aim`, { target: el.dataset.id, n: g.turn.n });
    if (a === 'switch' && myTurn) db.set(`${ctx.path}/aim`, { n: g.turn.n, choosing: true });
    if (a === 'aim' && myTurn && g.aim?.target) {
      db.set(`${ctx.path}/aim`, { target: g.aim.target, x: Number(el.dataset.x), y: Number(el.dataset.y), n: g.turn.n });
    }
    if (a === 'fire' && myTurn && g.aim?.target && g.aim.x != null && !g.fire) {
      el.disabled = true;
      db.set(`${ctx.path}/fire`, { by: ctx.me, target: g.aim.target, x: g.aim.x, y: g.aim.y, n: g.turn.n });
    }
    if (a === 'again') write({ phase: 'setup', fleets: null, shots: null, sunk: null, out: null, log: null, last: null, aim: null, fire: null, order: null, turn: null, winner: null });
    if (a === 'end') ctx.endGame();
  }

  // ---------- Aufstellen per Ziehen ----------
  // Aus der Ablage aufs Wasser, auf dem Wasser verschieben, zurück in die Ablage. Kurzes Antippen dreht bzw. wählt wie bisher.
  let drag = null, dragEnd = 0;   // { i, len, v, from, grab, x0, y0, on, ghost, drop, px, py, touch }
  const placing = () => g?.phase === 'place' && draft && !g.fleets?.[ctx.me]?.ready;
  function dragStart(e) {
    if (!placing() || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const tray = e.target.closest('.bs-tship'), cell = e.target.closest('[data-a="place"]');
    let i = -1, grab = 0;
    if (tray) i = Number(tray.dataset.i);
    else if (cell) {
      const x = Number(cell.dataset.x), y = Number(cell.dataset.y);
      i = draft.findIndex((s) => s && cellsOf(s).some(([a, b]) => a === x && b === y));
      if (i >= 0) grab = draft[i][3] ? y - draft[i][1] : x - draft[i][0];
    }
    if (i < 0) return;
    const s = draft[i], len = FLEET[i], v = s ? s[3] : vertical;
    drag = { i, len, v, from: s, grab: cell ? grab : (len - 1) / 2, x0: e.clientX, y0: e.clientY, id: e.pointerId, on: false, drop: null, touch: e.pointerType !== 'mouse' };
  }
  function dragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!placing()) { dragStop(); return; }
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
      drag.on = true; draft[drag.i] = null; selShip = drag.i; msg = '';
      drag.ghost = document.createElement('div'); drag.ghost.className = 'bs-ghost'; drag.ghost.innerHTML = shipSvg(drag.len, drag.v, 'sel');
      document.body.appendChild(drag.ghost);
      try { navigator.vibrate?.(12); } catch { /* egal */ }
      draw();
    }
    const field = ctx.root.querySelector('.bs-board .bs-field'); if (!field) return;
    const F = field.getBoundingClientRect(), u = F.width / N, { len, v, grab } = drag;
    // linke obere Ecke des Schiffs; am Finger etwas höher, damit man es sieht
    const left = e.clientX - (v ? .5 : grab + .5) * u, top = e.clientY - (v ? grab + .5 : .5) * u - (drag.touch ? u * 1.5 : 0);
    drag.ghost.style.cssText = `width:${(v ? 1 : len) * u}px;height:${(v ? len : 1) * u}px;transform:translate(${left}px,${top}px)`;
    let x = Math.round((left - F.left) / u), y = Math.round((top - F.top) / u);
    const inside = x > -1.5 && y > -1.5 && x + (v ? 1 : len) < N + 1.5 && y + (v ? len : 1) < N + 1.5;   // knapp daneben zählt noch
    x = Math.max(0, Math.min(N - (v ? 1 : len), x)); y = Math.max(0, Math.min(N - (v ? len : 1), y));
    const drop = inside ? { ship: [x, y, len, v], ok: fits(draft, [x, y, len, v]) } : null;
    if (JSON.stringify(drop) !== JSON.stringify(drag.drop)) { drag.drop = drop; draw(); }
  }
  function dragStop(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    if (!d.on) return;
    d.ghost.remove(); dragEnd = Date.now();
    if (!draft) return;
    const cancel = e?.type === 'pointercancel';
    if (d.drop?.ok && !cancel) draft[d.i] = d.drop.ship;
    else if (d.drop || cancel) { draft[d.i] = d.from; if (!cancel) { flashMsg('Passt hier nicht: Schiffe dürfen sich nicht berühren.'); return; } }   // zurück an den alten Platz
    selShip = draft.findIndex((s) => !s);
    draw();
  }

  let msgTimer = null, msg = '';
  function flashMsg(t) { msg = t; draw(); clearTimeout(msgTimer); msgTimer = setTimeout(() => { msg = ''; draw(); }, 2200); }

  // ---------- Ansichten ----------
  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    // Ergebnis eines neuen Schusses kurz groß zeigen
    if (g.last && g.last.n !== flashSeen) {
      flashSeen = g.last.n;
      const ms = showMs(g.last);
      const age = Date.now() - (g.last.t || 0);
      if (age < ms) {
        flash = g.last; clearTimeout(flashTimer); clearTimeout(shakeTimer);
        if (flash.hit && flash.target === ctx.me) {
          shakeTimer = setTimeout(() => {   // erst wackeln, wenn die Granate einschlägt
            ctx.root.classList.remove('bs-shake'); void ctx.root.offsetWidth; ctx.root.classList.add('bs-shake');
            try { navigator.vibrate?.(flash?.sunk ? [120, 60, 220] : 120); } catch { /* egal */ }
          }, Math.max(0, 520 - age));
        }
        flashTimer = setTimeout(() => { flash = null; draw(); }, ms - age);
      }
    }
    // nur Geändertes anfassen: Animationen laufen weiter, nichts zuckt, Tipps gehen nicht verloren
    morph(ctx.root, { setup: viewSetup, place: viewPlace, play: viewPlay, final: viewFinal }[g.phase]());
  }

  function rules() {
    return `<ul class="card bs-steps">
      <li>${FIRE_ICON}<span>Wer dran ist, wählt einen Gegner und ein Feld. Alle sehen live zu.</span></li>
      <li>${ICONS.hit}<span><b>Solange du triffst, darfst du weiterschießen</b>, auch auf andere.</span></li>
      <li>${ICONS.sunk}<span>Ohne Schiffe bist du raus. Die letzte Flotte gewinnt.</span></li></ul>`;
  }

  function fleetEditor(f) {
    const cells = f.reduce((a, b) => a + b, 0);
    return `<div class="stack"><div class="row between"><span class="label">Flotte</span><span class="muted small">${f.length} Schiffe, ${cells} Felder</span></div>
      <div class="card stack" style="gap:6px;padding:10px 12px">${[5, 4, 3, 2, 1].map((len) => {
        const n = f.filter((x) => x === len).length;
        const canAdd = n < MAX_PER_SIZE && cells + len <= MAX_CELLS;
        return `<div class="bs-fl"><span class="bs-fl-ship">${shipSvg(len, 0, n ? 'ok' : 'sunk')}</span><span class="bs-fl-nm">${SHIP_NAMES[len]}<small>${len} ${len === 1 ? 'Feld' : 'Felder'}</small></span>
          <button data-a="fleet" data-len="${len}" data-d="-1" ${n === 0 || f.length <= 1 ? 'disabled' : ''} aria-label="weniger">–</button><b>${n}</b><button data-a="fleet" data-len="${len}" data-d="1" ${canAdd ? '' : 'disabled'} aria-label="mehr">+</button></div>`;
      }).join('')}
      <button class="link" data-a="fleet-reset" style="align-self:flex-start;font-size:13px">Standard (1×5, 1×4, 2×3, 1×1)</button></div></div>`;
  }

  function viewSetup() {
    const s = g.settings;
    if (!ctx.isHost) {
      return `<div class="grow"></div><div class="stack" style="align-items:center;text-align:center;gap:10px">
        <h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p>
        <div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules()}`;
    }
    const n = players.length;
    return `${rules()}
      <div class="stack"><span class="label">Schiffe aufstellen</span>
        <div class="bs-pills" style="grid-template-columns:1fr 1fr">
          <button data-a="placement" data-v="manual" aria-pressed="${s.placement !== 'auto'}">Selbst platzieren</button>
          <button data-a="placement" data-v="auto" aria-pressed="${s.placement === 'auto'}">Automatisch</button></div></div>
      ${fleetEditor(FLEET)}
      <div class="stack"><span class="label">Zeit pro Zug</span>
        <div class="bs-pills" style="grid-template-columns:repeat(6,1fr)">${SECS.map((v) => `<button data-a="secs" data-v="${v}" aria-pressed="${s.secs === v}">${v} s</button>`).join('')}</div></div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 2 && n <= 6 ? '' : 'disabled'}>${n < 2 ? 'Mindestens 2 Spieler' : n > 6 ? 'Höchstens 6 Spieler' : 'Spiel starten'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function viewPlace() {
    const mine = g.fleets?.[ctx.me];
    const readyList = `<div class="card players">${players.map((p) => `<div class="player">${avatar(p, 24)}<span class="nm">${esc(p.name)}${p.id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}</span>
      ${g.fleets?.[p.id]?.ready ? '<span class="bs-tag gold">Bereit</span>' : '<span class="muted small">stellt auf …</span>'}</div>`).join('')}</div>`;
    let html = '';
    if (ctx.isPlayer && !mine?.ready) {
      if (!draft) { draft = mine?.ships ? [...mine.ships] : FLEET.map(() => null); selShip = draft.findIndex((s) => !s); }
      const placed = draft.filter(Boolean).length;
      html += `<div class="row between"><h2>Flotte aufstellen</h2><span class="muted small">${placed} von ${FLEET.length} gesetzt</span></div>
        <p class="muted small ${msg ? 'bs-err' : ''}" style="margin:0;min-height:38px">${msg ? esc(msg) : placed === FLEET.length ? 'Alles steht. Antippen dreht ein Schiff, Ziehen verschiebt es.' : 'Zieh die Schiffe aufs Wasser. Antippen dreht sie. Sie dürfen sich nicht berühren.'}</p>
        ${bigSea(null, { ships: draft, click: 'place', drop: drag?.on ? drag.drop : null })}
        <div class="card bs-tray">${FLEET.map((len, i) => `<button class="bs-tship ${draft[i] ? 'done' : ''} ${i === selShip ? 'sel' : ''}" data-a="tray" data-i="${i}" aria-pressed="${i === selShip}" style="width:${len * 17 + 9}px" aria-label="${SHIP_NAMES[len]} (${len})">${shipSvg(len, 0, i === selShip ? 'sel' : 'ok')}</button>`).join('')}</div>
        <div class="row" style="gap:8px"><button class="btn secondary" data-a="rotate">${vertical ? '↕ Senkrecht' : '↔ Waagerecht'}</button><button class="btn secondary" data-a="random">Zufällig</button></div>
        <button class="btn" data-a="ready" ${placed === FLEET.length ? '' : 'disabled'}>Bereit</button>`;
    } else if (ctx.isPlayer) {
      draft = null;
      html += `<div><h2>Deine Flotte steht</h2><p class="muted small" style="margin:4px 0 0">Gleich geht es los, die anderen stellen noch auf.</p></div>
        ${bigSea(ctx.me, { own: true })}${readyList}
        <button class="btn secondary" data-a="unready">Neu aufstellen</button>`;
    } else {
      html += `<h1>Flotten werden aufgestellt</h1>${readyList}<div class="grow"></div>`;
    }
    if (ctx.isHost && players.some((p) => !p.bot && p.id !== ctx.me)) html += `<button class="btn secondary" data-a="force">Rest automatisch aufstellen und los</button>`;
    return html;
  }

  function lastLine() {
    const e = Object.values(g.log || {}).sort((a, b) => b.n - a.n)[0];
    if (!e) return '';
    const txt = e.skip ? 'Zeit abgelaufen' : e.sunk ? `${esc(SHIP_NAMES[e.sunk])} versenkt` : e.hit ? 'Treffer' : 'Wasser';
    return `<div class="bs-last"><span>Letzter Schuss: ${e.by === ctx.me ? 'du' : esc(byId(e.by).name)}${e.skip ? '' : ` auf ${e.target === ctx.me ? 'dich' : esc(byId(e.target).name)}, ${fieldName(e.x, e.y)}`}</span>
      <span class="res" style="color:${e.sunk ? 'var(--accent-2)' : e.hit ? '#FF8A4A' : 'var(--text)'}">${txt}</span></div>`;
  }

  function viewPlay() {
    const t = g.turn;
    const shooter = byId(t.pid);
    const myTurn = t.pid === ctx.me;
    const aim = g.aim && g.aim.n === t.n ? g.aim : null;
    const target = aim && !aim.choosing && aim.target && !isOut(aim.target) ? aim.target : null;
    const field = target && aim.x != null ? fieldName(aim.x, aim.y) : null;
    let html = topBar();
    if (showing() && !flash.skip) return html + impactView();
    html += resultToast();

    // ---------- Ich bin dran ----------
    if (myTurn) {
      const again = g.last && g.last.by === ctx.me && g.last.hit && g.last.n === t.n - 1;
      const title = again ? 'Du darfst nochmal' : 'Du bist dran';
      const foes = order().filter((id) => id !== ctx.me && !isOut(id));
      if (!target) {
        return html + say('me', CROSS, title, 'Auf wen willst du schießen?') + `<div class="bs-opps ${foes.length === 1 ? 'one' : ''}">${foes.map((id) => {
          const p = byId(id);
          return `<button class="bs-opp" data-a="pick" data-id="${esc(id)}"><span class="row" style="gap:8px">${avatar(p, 30)}<span class="nm">${esc(p.name)}</span></span>
            ${grid(id, { mini: true })}<span class="row between" style="width:100%">${pips(id)}<span class="left">${leftOf(id)} von ${FLEET.length}</span></span></button>`;
        }).join('')}</div>`;
      }
      return html + say('me', CROSS, title, field ? `Ziel ist ${field}. Feuer frei!` : 'Tippe auf ein Feld im Wasser')
        + targetLine(target, foes.length > 1 ? '<button class="tool bs-switch" data-a="switch">Wechseln</button>' : '')
        + bigSea(target, { click: 'aim', aim: aim.x != null ? [aim.x, aim.y] : null })
        + `<button class="bs-fire" data-a="fire" ${field && !g.fire ? '' : 'disabled'}>${field ? FIRE_ICON + 'Feuer auf ' + field : 'Erst ein Feld antippen'}</button>`;
    }

    // ---------- Jemand anderes ist dran ----------
    const onMe = target === ctx.me;
    const amAlive = inGame(ctx.me) && !isOut(ctx.me);
    const t1 = target ? (onMe ? `${esc(shooter.name)} zielt auf dich!` : `${esc(shooter.name)} zielt auf ${esc(byId(target).name)}`) : `${esc(shooter.name)} ist dran`;
    const t2 = target ? (field ? `Feld ${field}` : 'sucht ein Feld aus …') : 'wählt gerade einen Gegner …';
    html += say(onMe ? 'alarm' : 'watch', avatar(shooter, 50), t1, t2);
    if (target) {
      html += targetLine(target) + bigSea(target, { own: onMe, aim: aim.x != null ? [aim.x, aim.y] : null, aimRed: onMe });
      if (amAlive && !onMe) html += `<div class="bs-me">Deine Flotte ${pips(ctx.me)}</div>`;
    } else if (amAlive) {
      html += targetLine(ctx.me) + bigSea(ctx.me, { own: true });
    } else {
      if (inGame(ctx.me)) html += `<p class="muted small" style="margin:0;text-align:center">Deine Flotte ist versenkt, du schaust weiter zu.</p>`;
      html += `<div class="card players">${order().map((id) => `<div class="player ${isOut(id) ? 'off' : ''}">${avatar(byId(id), 30)}<span class="nm">${esc(byId(id).name)}</span>${isOut(id) ? '<span class="muted small">raus</span>' : pips(id)}</div>`).join('')}</div>`;
    }
    html += lastLine();
    return html;
  }

  function stats() {
    const st = {};
    for (const id of g.order || []) st[id] = { shots: 0, hits: 0, sunk: 0 };
    for (const [tid, cells] of Object.entries(g.shots || {})) {
      for (const s of Object.values(cells)) { if (!st[s.by]) continue; st[s.by].shots++; if (s.hit) st[s.by].hits++; }
      void tid;
    }
    for (const e of Object.values(g.log || {})) if (e.sunk && st[e.by]) st[e.by].sunk++;
    return st;
  }

  function viewFinal() {
    const st = stats();
    const ids = g.order || [];
    const ranked = [...ids].sort((a, b) => {
      const oa = g.out?.[a] || Infinity, ob = g.out?.[b] || Infinity;
      return ob - oa;
    });
    const w = g.winner ? byId(g.winner) : null;
    let html = `<div class="stack" style="align-items:center;text-align:center;gap:8px">
        <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5l4.4 3.8L12 5.5l4.1 6.8 4.4-3.8-1.8 9H5.3z" fill="#D6B46A"/><rect x="5.3" y="18.8" width="13.4" height="2.2" rx="1.1" fill="#B08A43"/></svg>
        <h1>${w ? esc(w.name) + ' gewinnt!' : 'Spiel vorbei'}</h1>
        <p class="muted" style="margin:0">Letzte Flotte auf dem Wasser nach ${Math.max(0, (g.turn?.n || 1) - 1)} Schüssen</p></div>
      <div class="card players">${ranked.map((id, i) => {
        const p = byId(id), s = st[id] || { shots: 0, hits: 0, sunk: 0 };
        const q = s.shots ? Math.round((s.hits / s.shots) * 100) : 0;
        return `<div class="player"><span style="width:18px;text-align:right;font-weight:600;color:${i === 0 ? 'var(--accent)' : 'var(--dim)'}">${i + 1}.</span>${avatar(p, 28)}
          <span class="nm">${esc(p.name)}${id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}<br><span class="muted small">${g.out?.[id] ? 'raus' : `${leftOf(id)} ${leftOf(id) === 1 ? 'Schiff' : 'Schiffe'} übrig`}, ${s.sunk} versenkt</span></span>
          <span class="muted small" style="text-align:right">${s.hits} Treffer<br>${q} %</span></div>`;
      }).join('')}</div>
      <h2 style="margin-top:6px">So standen die Flotten</h2>
      <div class="bs-ends">${ranked.map((id) => `<div><span class="row">${avatar(byId(id), 26)}${esc(byId(id).name)}</span>${grid(id, { own: true, mini: true })}</div>`).join('')}</div><div class="grow"></div>`;
    if (ctx.isHost) html += `<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    else html += `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>`;
    return html;
  }

  // Sekunden
  tick = setInterval(() => {
    if (g?.phase !== 'play') return;
    const left = turnLeft();
    ctx.root.querySelectorAll('[data-secs]').forEach((el) => { el.textContent = left; });
    ctx.root.querySelectorAll('[data-ring]').forEach((el) => el.classList.toggle('low', left <= 5));
  }, 500);

  // ---------- Start ----------
  ctx.root.addEventListener('click', onClick);
  ctx.root.addEventListener('pointerdown', dragStart);
  addEventListener('pointermove', dragMove); addEventListener('pointerup', dragStop); addEventListener('pointercancel', dragStop);
  const stop = db.listen(ctx.path, (v) => {
    FLEET = validFleet(v?.settings?.fleet) ? v.settings.fleet : DEFAULT_FLEET;
    const prevTurn = g?.turn?.n;
    g = v;
    if (g?.turn?.n !== prevTurn) pickTarget = null;
    if (g?.phase !== 'place') { draft = null; if (drag) dragStop(); }
    if (ctx.isHost) hostLogic();
    draw();
  });

  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); clearTimeout(timer); clearInterval(tick); clearTimeout(flashTimer); clearTimeout(msgTimer); clearTimeout(shakeTimer);
      ctx.root.classList.remove('bs-shake');
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('pointerdown', dragStart);
      removeEventListener('pointermove', dragMove); removeEventListener('pointerup', dragStop); removeEventListener('pointercancel', dragStop);
      drag?.ghost?.remove(); drag = null;
    }
  };
}
