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
/* ---------- Kopf & Texte ---------- */
.bs-top { display: flex; align-items: center; gap: 10px; }
.bs-top .bs-turn { flex: 1; }
.bs-title { display: flex; flex-direction: column; gap: 2px; }
.bs-title b { font-size: 24px; letter-spacing: -.02em; }
.bs-title span { color: var(--muted); font-size: 14px; }
.bs-target { display: flex; align-items: center; gap: 10px; }
.bs-target b { font-size: 16px; }
.bs-switch { margin-left: auto; min-height: 36px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--line-2); background: transparent; color: var(--text); font-size: 13px; font-weight: 600; }
.bs-pips { display: inline-flex; gap: 3px; align-items: center; }
.bs-pips i { height: 6px; border-radius: 3px; background: linear-gradient(#DCE3EA, #9AA6B2); display: block; }
.bs-pips i.dead { background: #3A3E45; }
.bs-me { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); justify-content: center; }
.bs-me b { color: var(--text); }
.bs-last { display: flex; align-items: center; gap: 7px; font-size: 13px; padding: 8px 12px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); }
.bs-last .avatar { width: 20px; height: 20px; font-size: 9px; border-radius: 6px; }
.bs-last .res { margin-left: auto; font-weight: 700; }
.bs-turn { display: flex; gap: 4px; align-items: flex-start; overflow-x: auto; scrollbar-width: none; }
.bs-turn .t { display: flex; flex-direction: column; align-items: center; gap: 3px; opacity: .45; flex: none; width: 46px; }
.bs-turn .t.on { opacity: 1; }
.bs-turn .t.on .avatar { box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px #4FC3F7; }
.bs-turn .t.out { opacity: .18; filter: grayscale(1); }
.bs-turn small { font-size: 10px; font-weight: 600; color: var(--muted); max-width: 46px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bs-ring { position: relative; width: 56px; height: 56px; flex: none; }
.bs-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.bs-ring .tr { stroke: #173149; }
.bs-ring .pr { stroke: #4FC3F7; stroke-linecap: round; stroke-dasharray: 201; animation: bs-ring linear forwards; }
@keyframes bs-ring { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 201; } }
.bs-ring .n { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.bs-ring b { font-size: 18px; line-height: 1; font-variant-numeric: tabular-nums; }
.bs-ring small { font-size: 8px; letter-spacing: .14em; color: var(--muted); font-weight: 600; }
.bs-ring.low .pr { stroke: var(--danger); } .bs-ring.low b { color: var(--danger); }
.bs-banner { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 16px; background: linear-gradient(135deg, #0F2234, #0B1824); border: 1px solid rgba(79,195,247,.28); }
.bs-banner.red { background: linear-gradient(135deg, #34141A, #1E0D10); border-color: rgba(242,102,110,.55); animation: bs-alarm 1.4s ease-in-out infinite; }
@keyframes bs-alarm { 50% { box-shadow: 0 0 0 4px rgba(242,102,110,.18); } }
.bs-banner.red .t1 { color: #FF8A8F; }
.bs-banner .t1 { font-weight: 700; font-size: 16px; }
.bs-banner .t2 { font-size: 12px; color: var(--muted); }

/* ---------- Meer ---------- */
.bs-sea { position: relative; padding: 8px 8px 8px 4px; border-radius: 18px; overflow: hidden; isolation: isolate;
  background: radial-gradient(120% 90% at 30% 0%, #15507A 0%, #0D3657 45%, #082338 100%);
  box-shadow: inset 0 0 0 1px rgba(120,200,255,.18), inset 0 -30px 60px rgba(0,0,0,.35), 0 10px 30px rgba(0,0,0,.35); }
.bs-sea::before { content: ''; position: absolute; inset: -40%; pointer-events: none; opacity: .5;
  background: repeating-radial-gradient(ellipse at 50% 50%, transparent 0 14px, rgba(255,255,255,.035) 15px 16px, transparent 17px 30px);
  animation: bs-waves 14s linear infinite; }
@keyframes bs-waves { from { transform: translate(0, 0) rotate(0); } to { transform: translate(-6%, 4%) rotate(8deg); } }
.bs-grid { position: relative; display: grid; gap: 0; width: 100%; }
.bs-grid.big { grid-template-columns: 18px repeat(10, minmax(0, 1fr)); grid-template-rows: 16px; }
.bs-grid.mini { grid-template-columns: repeat(10, minmax(0, 1fr)); border-radius: 8px; overflow: hidden;
  background: linear-gradient(160deg, #11466C, #0A2A42); box-shadow: inset 0 0 0 1px rgba(120,200,255,.16); }
.bs-grid .lab { display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: rgba(160,210,240,.55); }
.bs-c { aspect-ratio: 1; background: transparent; position: relative; border: 0; padding: 0; display: block; z-index: 2;
  box-shadow: inset -1px -1px 0 rgba(170,220,255,.09); }
.bs-grid.mini .bs-c { box-shadow: inset -1px -1px 0 rgba(170,220,255,.06); }
button.bs-c { cursor: pointer; -webkit-tap-highlight-color: transparent; }
button.bs-c:active { background: rgba(79,195,247,.18); }

/* Schiffe als Grafik über dem Raster */
.bs-ship { position: relative; z-index: 1; pointer-events: none; display: block; padding: 7%; }
.bs-grid.mini .bs-ship { padding: 4%; }
.bs-ship svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 3px 4px rgba(0,0,0,.45)); }
.bs-ship.sel svg { filter: drop-shadow(0 0 6px color-mix(in srgb, var(--accent) 85%, transparent)); }
.bs-ship.sunk { opacity: .55; }
.bs-ship.sunk svg { filter: grayscale(1) drop-shadow(0 1px 2px rgba(0,0,0,.5)); }
.bs-ship.sunk { animation: bs-sink .9s ease-out; }
@keyframes bs-sink { from { transform: translateY(-6%) rotate(-2deg); opacity: .3; } }

/* Wasser (daneben) */
.bs-c.miss::after { content: ''; position: absolute; left: 50%; top: 50%; width: 34%; height: 34%; transform: translate(-50%, -50%); border-radius: 50%;
  border: 1.5px solid rgba(220,240,255,.55); background: radial-gradient(circle, rgba(220,240,255,.75) 0 22%, transparent 26%); }
.bs-grid.mini .bs-c.miss::after { width: 30%; height: 30%; border: 0; background: rgba(220,240,255,.45); }
/* Treffer: Feuer */
.bs-c.hit::after { content: ''; position: absolute; inset: 14%; border-radius: 50%;
  background: radial-gradient(circle at 50% 60%, #FFF3C4 0 14%, #FFC14D 26%, #FF6A2B 52%, rgba(214,40,40,.85) 66%, transparent 72%);
  box-shadow: 0 0 10px 2px rgba(255,110,40,.55); animation: bs-flicker .5s ease-in-out infinite alternate; }
.bs-grid.mini .bs-c.hit::after { inset: 18%; box-shadow: 0 0 5px rgba(255,110,40,.6); animation: none; }
@keyframes bs-flicker { from { transform: scale(.92); filter: brightness(1); } to { transform: scale(1.06); filter: brightness(1.2); } }
.bs-c.sunk::after { content: ''; position: absolute; inset: 32%; border-radius: 50%; background: rgba(20,24,30,.55); }
/* neuer Schuss: Granate fällt, schlägt ein, Wellen/Explosion, Schild */
.bs-c.new { z-index: 5; overflow: visible; }
.bs-c .fx-shell, .bs-c .fx-boom, .bs-c .fx-r, .bs-c .fx-tag { position: absolute; pointer-events: none; display: block; font-style: normal; }
.fx-shell { left: 30%; top: 30%; width: 40%; height: 40%; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #9AA3AD, #2B3138 70%);
  box-shadow: 0 0 6px rgba(0,0,0,.6); animation: fx-fall .45s cubic-bezier(.5,0,1,1) forwards; }
@keyframes fx-fall { from { transform: translateY(-420%) scale(1.8); opacity: 0; } 15% { opacity: 1; } 99% { transform: none; opacity: 1; } to { opacity: 0; transform: none; } }
.fx-boom { inset: -90%; border-radius: 50%; opacity: 0; animation: fx-boom 1.1s .42s ease-out forwards; }
.bs-c.new.miss .fx-boom { background: radial-gradient(circle, rgba(230,246,255,.95) 0 12%, rgba(143,211,245,.55) 30%, transparent 62%); }
.bs-c.new.hit .fx-boom, .bs-c.new.sunk .fx-boom { background: radial-gradient(circle, #FFF6D0 0 10%, #FFC14D 22%, rgba(255,106,43,.85) 40%, rgba(200,40,30,.4) 55%, transparent 68%); }
@keyframes fx-boom { 0% { transform: scale(.2); opacity: 1; } 40% { opacity: 1; } 100% { transform: scale(1.25); opacity: 0; } }
.fx-r { inset: -10%; border-radius: 50%; opacity: 0; border: 2px solid #CDEFFF; animation: fx-ring 1.1s ease-out 2 forwards; }
.fx-r.r1 { animation-delay: .45s; } .fx-r.r2 { animation-delay: .75s; } .fx-r.r3 { animation-delay: 1.05s; }
.bs-c.new.hit .fx-r, .bs-c.new.sunk .fx-r { border-color: #FF8A4A; }
@keyframes fx-ring { 0% { transform: scale(.3); opacity: 1; } 100% { transform: scale(3.2); opacity: 0; } }
.bs-c.new::after { animation: fx-mark .35s .45s cubic-bezier(.2,1.8,.4,1) both !important; }
@keyframes fx-mark { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
/* Daneben: großes blaues X statt kleinem Punkt */
.bs-c.new.miss::after { inset: 14%; width: auto; height: auto; left: auto; top: auto; border: 0; border-radius: 0;
  background: linear-gradient(45deg, transparent 42%, #CDEFFF 42% 58%, transparent 58%), linear-gradient(-45deg, transparent 42%, #CDEFFF 42% 58%, transparent 58%);
  filter: drop-shadow(0 0 4px rgba(143,211,245,.9)); }
.bs-c.new.hit::after { inset: 4%; }
.fx-tag { left: 50%; bottom: 125%; transform: translateX(-50%); white-space: nowrap; padding: 4px 9px; border-radius: 8px; font-size: 12px; font-weight: 800;
  letter-spacing: .02em; color: #08131C; background: #CDEFFF; box-shadow: 0 4px 12px rgba(0,0,0,.45); opacity: 0; animation: fx-tag .3s .55s ease-out forwards; z-index: 6; }
.fx-tag.hit { background: #FF8A4A; color: #1E0A04; } .fx-tag.sunk { background: var(--accent-2); color: #1A1406; }
.fx-tag.below { bottom: auto; top: 125%; }
.fx-tag.l { left: 0; transform: none; } .fx-tag.r { left: auto; right: 0; transform: none; }
@keyframes fx-tag { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
/* letzter Schuss bleibt markiert */
.bs-c.lastshot { z-index: 3; }
.bs-c.lastshot::before { content: ''; position: absolute; inset: 6%; border-radius: 50%; border: 2px dashed rgba(205,239,255,.7); }
.bs-c.lastshot.hit::before { border: 2px solid rgba(255,138,74,.8); }
.bs-c.lastshot.sunk::before { border: 2px solid rgba(190,196,204,.6); }
/* Ergebnis-Kopf während der Anzeige */
.bs-impact { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 18px; background: rgba(12,16,22,.9); border: 1px solid var(--line-2);
  transition: border-color .3s .45s; }
.bs-impact svg, .bs-impact b { animation: bs-imp .35s .45s cubic-bezier(.2,1.5,.4,1) both; }
.bs-impact svg { width: 58px; height: 58px; flex: none; }
.bs-impact b { font-size: 30px; font-weight: 800; letter-spacing: -.03em; line-height: 1; }
.bs-impact span { font-size: 13px; color: var(--muted); }
.bs-impact .nx { color: var(--text); font-weight: 600; }
.bs-impact.miss { border-color: rgba(143,211,245,.5); } .bs-impact.miss b { color: #8FD3F5; }
.bs-impact.hit { border-color: rgba(255,120,60,.6); box-shadow: 0 0 40px rgba(255,100,40,.25); } .bs-impact.hit b { color: #FF7A45; }
.bs-impact.sunk { border-color: color-mix(in srgb, var(--accent) 60%, transparent); box-shadow: 0 0 40px color-mix(in srgb, var(--accent) 22%, transparent); } .bs-impact.sunk b { color: var(--accent-2); }
@keyframes bs-imp { from { transform: scale(.85) translateY(-6px); opacity: 0; } to { transform: none; opacity: 1; } }
.bs-flash { opacity: 0; animation: bs-flash2 .9s .42s ease-out both !important; }
@keyframes bs-flash2 { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; } }
/* Zielkreuz */
.bs-c.aim, .bs-c.aimred { z-index: 4; }
.bs-c.aim::before, .bs-c.aimred::before { content: ''; position: absolute; inset: -18%; border-radius: 50%; pointer-events: none;
  border: 2px solid var(--accent-2); box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 70%, transparent), inset 0 0 6px color-mix(in srgb, var(--accent) 50%, transparent); animation: bs-lock 1.1s ease-in-out infinite; }
.bs-c.aim::after, .bs-c.aimred::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(var(--accent-2), var(--accent-2)) center / 2px 100% no-repeat, linear-gradient(var(--accent-2), var(--accent-2)) center / 100% 2px no-repeat; opacity: .9; }
.bs-c.aimred::before { border-color: #FF6A6F; box-shadow: 0 0 12px rgba(255,80,90,.8); }
.bs-c.aimred::after { background: linear-gradient(#FF6A6F, #FF6A6F) center / 2px 100% no-repeat, linear-gradient(#FF6A6F, #FF6A6F) center / 100% 2px no-repeat; }
@keyframes bs-lock { 0%,100% { transform: scale(1); } 50% { transform: scale(.82); } }

/* ---------- Gegnerwahl ---------- */
.bs-opps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.bs-opp { padding: 10px; display: flex; flex-direction: column; gap: 8px; border-radius: 16px; background: var(--surface); border: 1px solid var(--line); text-align: left; color: var(--text); font: inherit; }
button.bs-opp:active { transform: scale(.97); border-color: #4FC3F7; }
.bs-opp .nm { font-weight: 600; font-size: 15px; }
.bs-opp.out { opacity: .3; }
.bs-opp .left { font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; margin-left: auto; color: var(--muted); }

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
.bs-flash { position: fixed; inset: 0; z-index: 69; pointer-events: none; animation: bs-flash .6s ease-out forwards; }
.bs-flash.hit { background: radial-gradient(circle at 50% 45%, rgba(255,140,60,.35), transparent 65%); }
.bs-flash.sunk { background: radial-gradient(circle at 50% 45%, rgba(255,200,100,.35), transparent 65%); }
@keyframes bs-flash { from { opacity: 1; } to { opacity: 0; } }
.bs-shake { animation: bs-shake .5s; }
@keyframes bs-shake { 15% { transform: translate(-7px, 2px); } 30% { transform: translate(6px, -3px); } 45% { transform: translate(-5px, 1px); } 60% { transform: translate(4px, 2px); } 80% { transform: translate(-2px, -1px); } }

/* ---------- Feuer-Knopf ---------- */
.bs-fire { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 56px; border-radius: 16px; border: 0; width: 100%;
  font: inherit; font-size: 18px; font-weight: 800; letter-spacing: .02em; color: #fff;
  background: linear-gradient(180deg, #FF7A45, #E5452B); box-shadow: 0 8px 24px rgba(229,69,43,.35), inset 0 1px 0 rgba(255,255,255,.3); }
.bs-fire svg { width: 22px; height: 22px; }
.bs-fire:disabled { background: var(--surface-hi); color: var(--dim); box-shadow: none; }
.bs-fire:not(:disabled):active { transform: scale(.97); }

/* ---------- Aufstellen ---------- */
.bs-tray { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px; justify-content: center; }
.bs-tship { display: block; background: transparent; border: 1px solid transparent; padding: 6px 8px; border-radius: 12px; height: 38px; }
.bs-tship svg { height: 100%; width: auto; display: block; overflow: visible; filter: drop-shadow(0 2px 3px rgba(0,0,0,.4)); }
.bs-tship.done { opacity: .25; }
.bs-tship[aria-pressed="true"] { border-color: var(--accent); background: var(--sel); }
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
.bs-fl button { width: 40px; height: 40px; border-radius: 12px; border: 1px solid var(--line-2); background: var(--surface-hi); color: var(--text); font-size: 20px; font-weight: 700; }
.bs-fl button:disabled { opacity: .3; }
.bs-hero { display: block; width: 100%; height: auto; border-radius: 18px; }
@media (prefers-reduced-motion: reduce) { .bs-sea::before, .bs-c.hit::after, .bs-c.aim::before, .bs-c.aimred::before, .bs-banner.red { animation: none !important; } }
`;

// ---------- Grafiken ----------
// Schiff als SVG: Bug links bzw. oben, Aufbauten und Geschütztürme je nach Länge
function shipSvg(len, v, state = 'ok') {
  const W = len * 20, H = 20;
  const hull = state === 'sunk' ? ['#5E636B', '#3A3E45'] : state === 'sel' ? ['#F3DFA8', '#C9A85E'] : ['#E4EAF0', '#8C99A6'];
  const deck = state === 'sunk' ? '#2A2D32' : state === 'sel' ? '#8C7036' : '#56626E';
  const id = `g${len}${v}${state}`;
  let parts = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hull[0]}"/><stop offset="1" stop-color="${hull[1]}"/></linearGradient></defs>
    <path d="M1 10 L9 2.5 H${W - 5} Q${W - 1} 2.5 ${W - 1} 6.5 V13.5 Q${W - 1} 17.5 ${W - 5} 17.5 H9 Z" fill="url(#${id})" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>
    <path d="M9 6 H${W - 6} M9 14 H${W - 6}" stroke="rgba(0,0,0,.12)" stroke-width=".8"/>
    <rect x="${W * .42}" y="6.2" width="${Math.max(10, W * .2)}" height="7.6" rx="1.6" fill="${deck}"/>`;
  const towers = len >= 4 ? [0.22, 0.78] : len === 3 ? [0.25, 0.8] : [0.78];
  towers.forEach((t) => { parts += `<circle cx="${W * t}" cy="10" r="2.9" fill="${deck}"/><path d="M${W * t} 10 h${-6}" stroke="${deck}" stroke-width="1.6" stroke-linecap="round"/>`; });
  if (state === 'sunk') parts += `<path d="M${W * .3} 4 l3 5 -2 3 4 5 M${W * .7} 3 l-2 6 3 2 -2 6" stroke="#1E2024" stroke-width=".9" fill="none" opacity=".8"/>`;
  const vb = v ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`;
  const inner = v ? `<g transform="translate(${H} 0) rotate(90)">${parts}</g>` : parts;
  return `<svg viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
}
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

  function shapeClass(ship, x, y) {
    const [sx, sy, len, v] = ship;
    const k = v ? y - sy : x - sx;
    if (v) return k === 0 ? 'vs' : k === len - 1 ? 've' : '';
    return k === 0 ? 'hs' : k === len - 1 ? 'he' : '';
  }

  // Meer zeichnen. opts: { own, ships, aim:[x,y], aimRed, click:'aim'|'place', mini, sel }
  function grid(targetId, opts = {}) {
    const ships = opts.ships || (opts.own ? shipsOf(targetId) : []);
    const shots = targetId ? shotsOn(targetId) : {};
    const sunk = targetId ? sunkOf(targetId) : [];
    const sunkAt = {};
    sunk.forEach((s) => cellsOf(s).forEach(([x, y]) => { sunkAt[key(x, y)] = s; }));
    const fresh = flash && !flash.skip && flash.target === targetId ? key(flash.x, flash.y) : null;
    const lastK = !opts.mini && g?.last && !g.last.skip && g.last.target === targetId ? key(g.last.x, g.last.y) : null;
    const off = opts.mini ? 1 : 2;
    let h = `<div class="bs-grid ${opts.mini ? 'mini' : 'big'}">`;
    if (!opts.mini) { h += '<span></span>'; for (let x = 0; x < N; x++) h += `<span class="lab top">${COLS[x]}</span>`; }
    for (let y = 0; y < N; y++) {
      if (!opts.mini) h += `<span class="lab" style="grid-column:1;grid-row:${y + 2}">${y + 1}</span>`;
      for (let x = 0; x < N; x++) {
        const k = key(x, y);
        let c = 'bs-c';
        const s = shots[k];
        if (sunkAt[k]) c += ' sunk';
        else if (s) c += s.hit ? ' hit' : ' miss';
        let fx = '';
        if (k === fresh) {
          const kind = flash.sunk ? 'sunk' : flash.hit ? 'hit' : 'miss';
          c += ' new ' + kind;
          fx = `<i class="fx-shell"></i><i class="fx-boom"></i><i class="fx-r r1"></i><i class="fx-r r2"></i><i class="fx-r r3"></i>`
            + (opts.mini ? '' : `<i class="fx-tag ${kind} ${y < 2 ? 'below' : ''} ${x < 2 ? 'l' : x > 7 ? 'r' : ''}">${kind === 'miss' ? 'Daneben' : kind === 'sunk' ? 'Versenkt' : 'Treffer'}</i>`);
        } else if (k === lastK) c += ' lastshot';
        if (opts.aim && opts.aim[0] === x && opts.aim[1] === y) c += opts.aimRed ? ' aimred' : ' aim';
        const can = opts.click === 'place' || (opts.click === 'aim' && !shots[k]);
        const pos = `style="grid-column:${x + off};grid-row:${y + off}"`;
        h += can ? `<button class="${c}" ${pos} data-a="${opts.click}" data-x="${x}" data-y="${y}" aria-label="${fieldName(x, y)}">${fx}</button>` : `<span class="${c}" ${pos}>${fx}</span>`;
      }
    }
    // Schiffe (eigene bzw. versenkte) als Grafik darüberlegen
    const drawShip = (sh, state) => {
      const [x, y, len, v] = sh;
      const area = v ? `grid-column:${x + off};grid-row:${y + off} / span ${len}` : `grid-column:${x + off} / span ${len};grid-row:${y + off}`;
      return `<span class="bs-ship ${state}" style="${area}">${shipSvg(len, v, state)}</span>`;
    };
    const sunkKeys = new Set(sunk.map((s) => s.join(',')));
    ships.forEach((sh, i) => { if (sh && !sunkKeys.has(sh.join(','))) h += drawShip(sh, opts.sel === i ? 'sel' : 'ok'); });
    sunk.forEach((sh) => { h += drawShip(sh, 'sunk'); });
    return h + '</div>';
  }

  function ring() {
    const left = turnLeft();
    const el = Date.now() - (g.turn?.start || Date.now());   // negativ = Ring startet erst nach der Schuss-Anzeige
    return `<div class="bs-ring ${left <= 5 ? 'low' : ''}" data-ring><svg viewBox="0 0 74 74"><circle class="tr" cx="37" cy="37" r="32" fill="none" stroke-width="6"/>
      <circle class="pr" cx="37" cy="37" r="32" fill="none" stroke-width="6" style="animation-duration:${secs() * 1000}ms;animation-delay:-${el}ms"/></svg>
      <div class="n"><b data-secs>${left}</b><small>SEK</small></div></div>`;
  }

  function topBar() {
    const act = g.turn?.pid;
    return `<div class="bs-top"><div class="bs-turn">${(g.order || []).map((id) => {
      const p = byId(id);
      return `<div class="t ${id === act ? 'on' : ''} ${isOut(id) ? 'out' : ''}">${avatar(p, 26)}<small>${esc(p.name)}</small></div>`;
    }).join('')}</div>${ring()}</div>`;
  }
  // Schiffe übrig als kleine Balken
  const pips = (id) => {
    const sunkLens = sunkOf(id).map((sh) => sh[2]);
    return `<span class="bs-pips" title="${leftOf(id)} von ${FLEET.length} Schiffen">${FLEET.map((len) => {
      const k = sunkLens.indexOf(len);
      if (k >= 0) sunkLens.splice(k, 1);
      return `<i class="${k >= 0 ? 'dead' : ''}" style="width:${len * 4}px"></i>`;
    }).join('')}</span>`;
  };

  function oppCards(shooter, selected, clickable) {
    const opps = order().filter((id) => id !== shooter);
    const live = opps.filter((id) => !isOut(id));
    const dead = opps.filter((id) => isOut(id));
    return `<div class="bs-opps">${live.map((id) => {
      const p = byId(id);
      const tag = clickable ? 'button' : 'div';
      return `<${tag} class="bs-opp ${id === selected ? 'on' : ''}" ${clickable ? `data-a="pick" data-id="${esc(id)}"` : ''}>
        <span class="row" style="gap:7px">${avatar(p, 22)}<span style="font-weight:600;font-size:14px">${esc(p.name)}${id === ctx.me ? ' (du)' : ''}</span><span class="left">${leftOf(id)}/${FLEET.length}</span></span>
        ${grid(id, { mini: true, own: id === ctx.me && !clickable })}</${tag}>`;
    }).join('')}</div>
    ${dead.map((id) => `<div class="bs-opp out" style="flex-direction:row;align-items:center;padding:8px 12px">${avatar(byId(id), 22)}<span style="font-weight:600;font-size:14px">${esc(byId(id).name)}</span><span class="muted small" style="margin-left:auto">versenkt · raus</span></div>`).join('')}`;
  }

  function myFleetCard() {
    if (!inGame(ctx.me)) return '';
    const hitsTaken = Object.values(shotsOn(ctx.me)).filter((s) => s.hit).length;
    return `<div class="card stack" style="gap:8px;padding:10px">
      <div class="row between"><span class="label">Deine Flotte</span><span class="muted small">${isOut(ctx.me) ? 'versenkt' : `${leftOf(ctx.me)}/${FLEET.length} Schiffe · ${hitsTaken} Treffer kassiert`}</span></div>
      <div style="width:62%;align-self:center">${grid(ctx.me, { own: true, mini: true })}</div></div>`;
  }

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
      : `${flash.by === ctx.me ? 'Du' : esc(by.name)} → ${onMe ? 'dich' : esc(t.name)} · Feld ${fieldName(flash.x, flash.y)}`;
    const nx = g.turn?.pid;
    const next = kind === 'miss' ? (nx === ctx.me ? 'Gleich bist du dran' : `Gleich ist ${esc(byId(nx).name)} dran`) : `${flash.by === ctx.me ? 'Du darfst' : esc(by.name) + ' darf'} nochmal`;
    return `${kind !== 'miss' ? `<div class="bs-flash ${kind}"></div>` : ''}
      <div class="bs-impact ${kind}">${ICONS[kind]}<div class="stack" style="gap:2px"><b>${word}</b><span>${sub}</span><span class="nx">${next}</span></div></div>
      <div class="bs-target">${avatar(t, 26)}<span class="stack" style="gap:2px"><b>${onMe ? 'Deine Flotte' : esc(t.name)}</b>${pips(flash.target)}</span></div>
      ${bigSea(flash.target, { own: onMe })}`;
  }

  function resultCard() {
    if (!flash) return '';
    const by = byId(flash.by), t = byId(flash.target);
    const cls = flash.sunk ? 'sunk' : flash.hit ? 'hit' : 'miss';
    const word = flash.sunk ? `Versenkt!` : flash.hit ? 'Treffer!' : flash.skip ? 'Zeit um' : 'Wasser';
    return `<div class="bs-result"><span class="label">${flash.skip ? esc(by.name) + ' hat nicht geschossen' : `${esc(by.name)} → ${esc(t.name)} · ${fieldName(flash.x, flash.y)}`}</span>
      <div class="big ${cls}">${word}</div>
      <span class="muted small">${flash.sunk ? esc(SHIP_NAMES[flash.sunk]) + ' versenkt' + (flash.out ? ` – ${esc(t.name)} ist raus` : '') : flash.hit ? `${esc(by.name)} darf nochmal` : 'Der Nächste ist dran'}</span></div>`;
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
        if (fits(draft, turned, hitIdx)) { draft[hitIdx] = turned; }
        else { draft[hitIdx] = null; selShip = hitIdx; vertical = s[3]; }   // passt nicht → aufnehmen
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
      if (!ship) { flashMsg('Passt hier nicht – Schiffe dürfen sich nicht berühren.'); return; }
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
    ctx.root.innerHTML = { setup: viewSetup, place: viewPlace, play: viewPlay, final: viewFinal }[g.phase]();
  }

  const heroFleet = randomFleet();
  function hero() { return `<div class="bs-sea" style="padding:6px;width:56%;align-self:center;border-radius:14px">${grid(null, { ships: heroFleet, mini: true })}</div>`; }

  function rules() {
    return `<div class="card stack" style="gap:8px"><span class="label">So geht’s</span>
      <span class="small" style="line-height:1.45">Jeder hat eine Flotte: ${fleetText(FLEET)}.
      Reihum wählt der Spieler am Zug einen Gegner und ein Feld. <b>Solange du triffst, darfst du weiterschießen</b> – auf denselben oder einen anderen Gegner.
      Alle sehen live mit, auf wen gezielt wird. Wer keine Schiffe mehr hat, ist raus – die letzte Flotte gewinnt.</span></div>`;
  }

  function fleetText(f) {
    return [5, 4, 3, 2, 1].map((len) => [len, f.filter((x) => x === len).length]).filter(([, n]) => n).map(([len, n]) => `${n}× ${SHIP_NAMES[len]} (${len})`).join(', ');
  }
  function fleetEditor(f) {
    const cells = f.reduce((a, b) => a + b, 0);
    return `<div class="stack"><div class="row between"><span class="label">Flotte</span><span class="muted small">${f.length} Schiffe · ${cells} Felder</span></div>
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
        <div class="dots"><span></span><span></span><span></span></div></div>${hero()}<div class="grow"></div>${rules()}`;
    }
    const n = players.length;
    return `${hero()}${rules()}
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
      html += `<div class="row between"><span class="label">Flotte aufstellen</span><span class="bs-tag">${placed} / ${FLEET.length} gesetzt</span></div>
        <p class="muted small" style="margin:0">Schiff unten wählen, dann aufs Feld tippen. Tippen auf ein Schiff dreht es. Schiffe dürfen sich nicht berühren.</p>
        ${bigSea(null, { ships: draft, click: 'place' })}
        <div class="card bs-tray">${FLEET.map((len, i) => `<button class="bs-tship ${draft[i] ? 'done' : ''} ${i === selShip ? 'sel' : ''}" data-a="tray" data-i="${i}" aria-pressed="${i === selShip}" aria-label="${SHIP_NAMES[len]} (${len})">${shipSvg(len, 0, i === selShip ? 'sel' : 'ok')}</button>`).join('')}</div>
        <p class="small" style="margin:0;min-height:18px;color:var(--danger);text-align:center">${esc(msg)}</p>
        <div class="row" style="gap:8px"><button class="btn secondary" data-a="rotate">↻ ${vertical ? 'Senkrecht' : 'Waagerecht'}</button><button class="btn secondary" data-a="random">Zufällig</button></div>
        <button class="btn" data-a="ready" ${placed === FLEET.length ? '' : 'disabled'}>Bereit</button>`;
    } else if (ctx.isPlayer) {
      draft = null;
      html += `<div class="row between"><span class="label">Flotte aufstellen</span><span class="bs-tag gold">Bereit ✓</span></div>
        <p class="muted" style="margin:0">Deine Flotte steht. Warte auf die anderen …</p>
        ${bigSea(ctx.me, { own: true })}${readyList}
        <button class="btn secondary" data-a="unready">Neu aufstellen</button>`;
    } else {
      html += `<h1>Flotten werden aufgestellt</h1>${readyList}<div class="grow"></div>`;
    }
    if (ctx.isHost) html += `<button class="btn secondary" data-a="force">Rest automatisch aufstellen und los</button>`;
    return html;
  }

  function bigSea(id, opts = {}) {
    return `<div class="bs-sea">${grid(id, opts)}</div>`;
  }

  function lastLine() {
    const e = Object.values(g.log || {}).sort((a, b) => b.n - a.n)[0];
    if (!e) return '';
    const txt = e.skip ? 'Zeit abgelaufen' : e.sunk ? `Versenkt · ${esc(SHIP_NAMES[e.sunk])}` : e.hit ? 'Treffer' : 'Wasser';
    return `<div class="bs-last"><span class="label">Letzter Schuss</span>${avatar(byId(e.by), 20)}${e.skip ? '' : `<span style="color:var(--dim)">→</span>${avatar(byId(e.target), 20)}<span class="muted small">${fieldName(e.x, e.y)}</span>`}
      <span class="res" style="color:${e.sunk ? 'var(--accent-2)' : e.hit ? 'var(--danger)' : 'var(--muted)'}">${txt}</span></div>`;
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
      if (!target) {
        html += `<div class="bs-title"><b>Du bist dran</b><span>${again ? 'Treffer! Du darfst nochmal – auf wen?' : 'Tippe auf den Gegner, auf den du schießen willst'}</span></div>`;
        html += `<div class="bs-opps">${order().filter((id) => id !== ctx.me && !isOut(id)).map((id) => {
          const p = byId(id);
          return `<button class="bs-opp" data-a="pick" data-id="${esc(id)}">
            <span class="row" style="gap:7px">${avatar(p, 24)}<span class="nm">${esc(p.name)}</span></span>
            ${grid(id, { mini: true })}<span class="row between" style="width:100%">${pips(id)}<span class="left">${leftOf(id)}/${FLEET.length}</span></span></button>`;
        }).join('')}</div>`;
        return html;
      }
      const tp = byId(target);
      html += `<div class="bs-title"><b>${again ? 'Treffer! Nochmal' : 'Du bist dran'}</b><span>${field ? `Ziel: ${field} – jetzt Feuer` : 'Tippe auf ein Feld im Meer'}</span></div>
        <div class="bs-target">${avatar(tp, 26)}<span class="stack" style="gap:2px"><b>${esc(tp.name)}</b>${pips(target)}</span>
          <button class="bs-switch" data-a="switch">Gegner wechseln</button></div>
        ${bigSea(target, { click: 'aim', aim: aim.x != null ? [aim.x, aim.y] : null })}
        <button class="bs-fire" data-a="fire" ${field && !g.fire ? '' : 'disabled'}>${field ? FIRE_ICON + 'Feuer auf ' + field : 'Feld im Meer antippen'}</button>`;
      return html;
    }

    // ---------- Jemand anderes ist dran ----------
    const onMe = target === ctx.me;
    const amAlive = inGame(ctx.me) && !isOut(ctx.me);
    const t1 = target ? (onMe ? `${esc(shooter.name)} zielt auf dich!` : `${esc(shooter.name)} zielt auf ${esc(byId(target).name)}`) : `${esc(shooter.name)} ist dran`;
    const t2 = target ? (field ? `Feld ${field}` : 'sucht ein Feld aus …') : 'wählt gerade einen Gegner …';
    html += `<div class="bs-banner ${onMe ? 'red' : ''}">${avatar(shooter, 36)}<div class="stack" style="gap:2px"><span class="t1">${t1}</span><span class="t2">${t2}</span></div></div>`;
    if (target) {
      const tp = byId(target);
      html += `<div class="bs-target">${avatar(tp, 26)}<span class="stack" style="gap:2px"><b>${onMe ? 'Deine Flotte' : esc(tp.name)}</b>${pips(target)}</span></div>
        ${bigSea(target, { own: onMe, aim: aim.x != null ? [aim.x, aim.y] : null, aimRed: onMe })}`;
      if (amAlive && !onMe) html += `<div class="bs-me">Deine Flotte: <b>${leftOf(ctx.me)}/${FLEET.length}</b> Schiffe ${pips(ctx.me)}</div>`;
    } else if (amAlive) {
      html += `<div class="bs-target">${avatar(byId(ctx.me), 26)}<span class="stack" style="gap:2px"><b>Deine Flotte</b>${pips(ctx.me)}</span></div>${bigSea(ctx.me, { own: true })}`;
    } else {
      if (inGame(ctx.me)) html += `<p class="muted small" style="margin:0;text-align:center">Deine Flotte ist versenkt – du schaust weiter zu.</p>`;
      html += `<div class="card players">${order().map((id) => `<div class="player ${isOut(id) ? 'off' : ''}">${avatar(byId(id), 26)}<span class="nm">${esc(byId(id).name)}</span>${isOut(id) ? '<span class="muted small">raus</span>' : pips(id)}</div>`).join('')}</div>`;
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
    let html = `<span class="label">Endstand</span>
      <div class="stack" style="align-items:center;text-align:center;gap:8px">
        <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5l4.4 3.8L12 5.5l4.1 6.8 4.4-3.8-1.8 9H5.3z" fill="#D6B46A"/><rect x="5.3" y="18.8" width="13.4" height="2.2" rx="1.1" fill="#B08A43"/></svg>
        <h1>${w ? esc(w.name) + ' gewinnt!' : 'Spiel vorbei'}</h1>
        <p class="muted" style="margin:0">Letzte Flotte auf dem Wasser · ${Math.max(0, (g.turn?.n || 1) - 1)} Schüsse</p></div>
      <div class="card players">${ranked.map((id, i) => {
        const p = byId(id), s = st[id] || { shots: 0, hits: 0, sunk: 0 };
        const q = s.shots ? Math.round((s.hits / s.shots) * 100) : 0;
        return `<div class="player"><span style="width:18px;text-align:right;font-weight:600;color:${i === 0 ? 'var(--accent)' : 'var(--dim)'}">${i + 1}.</span>${avatar(p, 28)}
          <span class="nm">${esc(p.name)}${id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}<br><span class="muted small">${g.out?.[id] ? 'raus' : `${leftOf(id)} Schiffe übrig`} · ${s.sunk} versenkt</span></span>
          <span class="muted small" style="text-align:right">${s.hits} Treffer<br>${q} %</span></div>`;
      }).join('')}</div><div class="grow"></div>`;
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
  const stop = db.listen(ctx.path, (v) => {
    FLEET = validFleet(v?.settings?.fleet) ? v.settings.fleet : DEFAULT_FLEET;
    const prevTurn = g?.turn?.n;
    g = v;
    if (g?.turn?.n !== prevTurn) pickTarget = null;
    if (g?.phase !== 'place') draft = null;
    if (ctx.isHost) hostLogic();
    draw();
  });

  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); clearTimeout(timer); clearInterval(tick); clearTimeout(flashTimer); clearTimeout(msgTimer); clearTimeout(shakeTimer);
      ctx.root.classList.remove('bs-shake');
      ctx.root.removeEventListener('click', onClick);
    }
  };
}
