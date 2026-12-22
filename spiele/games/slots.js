// ------------------------------------------------------------
// WALZENDUELL
// Jeder spielt auf seinem eigenen Handy mit 5 Walzen. Ein Spiel hat 5 Runden.
//
// In einer Runde dreht man so oft man kann, bis die Zeit um ist oder alle 12 Bilder gefüllt sind:
//   1. Die Walzen drehen automatisch.
//   2. Walzen antippen = festhalten, bis zu zweimal nachziehen (zwei Ziehen-Knöpfe nacheinander).
//   3. Ein Bild wählen und sichern – dann geht es sofort mit dem nächsten Dreh weiter.
//      Je früher man sichert, desto mehr gibt es (intern: sofort ×1,7, nach 1× Ziehen ×1,35, nach 2× Ziehen ×1).
//      Die Multiplikatoren sieht der Spieler nicht – die Kacheln zeigen nur die Punkte für den aktuellen Zug.
//      Jedes Bild einmal pro Runde. Passt keins, wird eins gestrichen (0 Punkte).
// Sind alle 12 Bilder gefüllt (oder die Zeit ist um), kommt man in den Warteraum mit Live-Punktestand.
// Das Spiel ist auch alleine spielbar.
// Rundenziel: Wer in einer Runde das Ziel erreicht, bekommt einen Bonus. Das Ziel steigt jede Runde.
// Zeitbonus: Wer alle 12 Bilder vor Ablauf der Zeit füllt, bekommt etwas für die Restzeit.
// Nach jeder Runde: kurze Pause mit Zwischenstand, dann geht es automatisch weiter.
// Auf den Walzen gibt es 6 Symbole, jede Walze kann jedes davon zeigen (alle gleich wahrscheinlich).
// Die Joker-Kachel passt immer – egal was auf den Walzen steht.
//
// Ablauf (gameData.phase): setup → round → pause → round → … → final
// ------------------------------------------------------------
import { ADMIN_PIN, DEMO } from '../js/config.js';
import { between, humansDone } from '../js/bots.js';
const ask = (m) => { if (DEMO) return true; try { return confirm(m); } catch { return true; } };

const ROUNDS = 5;
const REDRAWS = 2;                           // Ziehen I + Ziehen II
const MULTIPLIER = [1.7, 1.35, 1];           // sofort / nach 1× Ziehen / nach 2× Ziehen (nur intern)
const PAUSE_MS = 5000;                       // Pause zwischen den Runden
const ROUND_BONUS = 25;                      // Bonus fürs Erreichen des Rundenziels
const TIME_BONUS_PER = 2;                    // 1 Punkt je 2 Restsekunden (nur wenn alle Bilder gefüllt)
const HIGHSCORE_PATH = 'highscores/walzen';

// Zeit pro Runde (Sekunden) und Rundenziel (Punkte), beides je Tempo.
// Die Ziele sind Schätzwerte – nach den ersten Spielen gern anpassen.
const TEMPOS = {
  entspannt: { label: 'Entspannt', times: [120, 105, 90, 80, 70], targets: [150, 165, 180, 195, 210] },
  normal:    { label: 'Normal',    times: [90, 80, 70, 60, 50],   targets: [135, 150, 165, 180, 195] },
  schnell:   { label: 'Schnell',   times: [60, 55, 50, 45, 40],   targets: [110, 120, 130, 140, 150] }
};

// Symbole (j = Joker gibt es nur als Bild-Kachel, nicht auf den Walzen)
const SYMBOLS = {
  h: { name: 'Herz' },
  c: { name: 'Klee' },
  m: { name: 'Mond' },
  u: { name: 'Hufeisen' },
  s: { name: 'Stern' },
  k: { name: 'Krone' },
  j: { name: 'Joker' }
};
const REEL_SYMBOLS = ['h', 'c', 'm', 'u', 's', 'k'];   // das kann auf jeder Walze erscheinen

// Bilder. Punkte = Grundwert, wird mit dem Multiplikator verrechnet.
const COMBOS = [
  { id: 'c3', label: '3× Klee',     kind: 'three', sym: 'c', pts: 10 },
  { id: 'm3', label: '3× Mond',     kind: 'three', sym: 'm', pts: 15 },
  { id: 'h3', label: '3× Herz',     kind: 'three', sym: 'h', pts: 10 },
  { id: 's3', label: '3× Stern',    kind: 'three', sym: 's', pts: 20 },
  { id: 'k3', label: '3× Krone',    kind: 'three', sym: 'k', pts: 25 },
  { id: 'u3', label: '3× Hufeisen', kind: 'three', sym: 'u', pts: 20 },
  { id: 'p2', label: 'Paar',        kind: 'pair',             pts: 5 },
  { id: 'j1', label: 'Joker',       kind: 'joker',            pts: 8 },
  { id: 'fh', label: 'Full House',  kind: 'fullhouse',        pts: 30 },
  { id: 'st', label: 'Straße',      kind: 'street',           pts: 35 },
  { id: 'q4', label: '4 gleiche',   kind: 'four',             pts: 40 },
  { id: 'q5', label: '5 gleiche',   kind: 'five',             pts: 60 }
];
const comboById = Object.fromEntries(COMBOS.map((c) => [c.id, c]));

// ------------------------------------------------------------
// Logik
// ------------------------------------------------------------
// Jede Walze: zufällig eines der 6 Symbole, alle gleich wahrscheinlich
const randomSymbol = () => REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)];

function fits(combo, reels) {
  const count = {};
  for (const s of reels) count[s] = (count[s] || 0) + 1;
  const sorted = REEL_SYMBOLS.map((s) => count[s] || 0).sort((a, b) => b - a);   // häufigstes zuerst
  switch (combo.kind) {
    case 'three': return (count[combo.sym] || 0) >= 3;
    case 'pair': return sorted[0] >= 2;
    case 'joker': return true;                                  // passt immer
    case 'four': return sorted[0] >= 4;
    case 'five': return sorted[0] >= 5;
    case 'fullhouse': return sorted[0] >= 3 && sorted[1] >= 2;
    case 'street': return sorted.filter((n) => n > 0).length >= 5;
    default: return false;
  }
}

const stageOf = (draws) => REDRAWS - draws;                // 0 = Start, 1 = nach 1× Ziehen, 2 = nach 2× Ziehen
const scoreFor = (combo, stage) => Math.round(combo.pts * MULTIPLIER[stage]);

// ------------------------------------------------------------
// Grafik
// ------------------------------------------------------------
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="slg-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F06B70"/><stop offset="1" stop-color="#D9363E"/></linearGradient>
  <linearGradient id="slg-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FD18B"/><stop offset="1" stop-color="#239A5B"/></linearGradient>
  <linearGradient id="slg-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7CB6B"/><stop offset="1" stop-color="#E0A23A"/></linearGradient>
  <linearGradient id="slg-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CBCFA"/><stop offset="1" stop-color="#4C8EEB"/></linearGradient>
  <linearGradient id="slg-k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9D29B"/><stop offset="1" stop-color="#C29A4E"/></linearGradient>
  <linearGradient id="slg-u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4E4E7"/><stop offset="1" stop-color="#9A9AA3"/></linearGradient>
</defs></svg>`;

const ICON = {
  h: '<path d="M12 20.5s-7.8-4.7-9.3-9.6C1.6 7.4 3.9 4.3 7.2 4.3c2 0 3.7 1.1 4.8 2.8 1.1-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.5 6.6-1.5 4.9-9.3 9.6-9.3 9.6z" fill="url(#slg-h)"/>',
  c: '<g fill="url(#slg-c)"><circle cx="12" cy="7.4" r="3.6"/><circle cx="7.4" cy="12" r="3.6"/><circle cx="16.6" cy="12" r="3.6"/><circle cx="12" cy="16.4" r="3.6"/></g><path d="M12.6 17.5c.7 1.8 1.9 3 3.4 3.7" stroke="#239A5B" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  m: '<path d="M15.2 3.3A8.8 8.8 0 1 0 20.7 15.8 7 7 0 0 1 15.2 3.3z" fill="url(#slg-m)"/>',
  s: '<path d="M12 2.8l2.75 5.75 6.3.8-4.6 4.35 1.2 6.25L12 16.9l-5.65 3.05 1.2-6.25-4.6-4.35 6.3-.8z" fill="url(#slg-s)"/>',
  k: '<path d="M3.5 8.5l4.4 3.8L12 5.5l4.1 6.8 4.4-3.8-1.8 9H5.3z" fill="url(#slg-k)"/><rect x="5.3" y="18.8" width="13.4" height="2.2" rx="1.1" fill="#B08A43"/>',
  u: '<path d="M6.2 3.8v7.6a5.8 5.8 0 0 0 11.6 0V3.8" stroke="url(#slg-u)" stroke-width="3.6" fill="none" stroke-linecap="round"/>',
  j: '<circle cx="12" cy="12" r="9" fill="none" stroke="#E4E4E7" stroke-width="1.6"/><path d="M12 6.8v10.4M7.5 9.4l9 5.2M16.5 9.4l-9 5.2" stroke="#E4E4E7" stroke-width="1.8" stroke-linecap="round"/>'
};
const icon = (id, size = 24) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${SYMBOLS[id].name}">${ICON[id]}</svg>`;

// Platzhalter für "egal welches Symbol": gefüllt = Gruppe A, Umriss = Gruppe B
const sq = (cls) => `<span class="sl-sq ${cls}"></span>`;
const tiles = (groups) => groups.map((n, gi) => sq(gi === 0 ? 'a' : 'b').repeat(n)).join('<span class="sl-gap"></span>');
const street = () => ['o1', 'o2', 'o3', 'o4', 'o5'].map(sq).join('');

function comboArt(c) {
  switch (c.kind) {
    case 'three': return icon(c.sym, 18).repeat(3);
    case 'pair': return tiles([2]);
    case 'joker': return icon('j', 20);
    case 'fullhouse': return tiles([3, 2]);
    case 'street': return street();
    case 'four': return tiles([4]);
    case 'five': return tiles([5]);
    default: return '';
  }
}

// ------------------------------------------------------------
// Aussehen
// ------------------------------------------------------------
const CSS = `
#game-root.sl-theme {
  --panel: var(--surface); --panel-2: var(--surface-hi); --gold: var(--accent); --gold-2: var(--accent-2); --bad: var(--danger);
}
.sl-theme .sl-glass { background: var(--panel); border-radius: 18px; box-shadow: inset 0 1.5px 0 rgba(255,255,255,.07), 0 4px 0 var(--edge); }
.sl-theme .label, .sl-theme small { font-family: inherit; }

/* Kopfzeile */
.sl-hud { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; }
.sl-stat { display: flex; flex-direction: column; gap: 4px; padding: 10px 14px; }
.sl-stat.r { align-items: flex-end; }
.sl-stat small { font-size: 10px; font-weight: 600; color: var(--muted); }
.sl-stat b { font-size: 22px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
.sl-ring { position: relative; width: 68px; height: 68px; }
.sl-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.sl-ring .track { stroke: var(--line); }
.sl-ring .prog { stroke: var(--text); stroke-linecap: round; stroke-dasharray: 201; animation: sl-ring linear forwards; }
@keyframes sl-ring { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 201; } }
.sl-ring .num { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.sl-ring .num b { font-size: 21px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.sl-ring .num small { font-size: 9px; font-weight: 600; letter-spacing: .14em; color: var(--muted); margin-top: 2px; }
.sl-ring.low .prog { stroke: var(--bad); }
.sl-ring.low .num b { color: var(--bad); }

/* Walzen */
.sl-machine { padding: 13px; border-radius: 24px; background: linear-gradient(#D63A4E, #A31D35); box-shadow: inset 0 2px 0 rgba(255,255,255,.35), inset 0 0 0 4px #FFC24766, 0 6px 0 #64101F, 0 16px 26px rgba(0,0,0,.35); }
.sl-reels { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; position: relative; }
.sl-reels::before, .sl-reels::after { content: ''; position: absolute; left: -8px; right: -8px; height: 1px; background: var(--gold); opacity: .55; pointer-events: none; z-index: 2; }
.sl-reels::before { top: calc(50% - 26px); }
.sl-reels::after { top: calc(50% + 26px); }
.sl-reel { position: relative; height: 156px; border-radius: 10px; overflow: hidden; padding: 0; border: 1px solid transparent;
  background: linear-gradient(180deg, #17100E, #2E211C 50%, #17100E); transition: border-color .15s, background .15s; }
.sl-reel::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(180deg, rgba(14,8,6,.9), rgba(14,8,6,0) 32%, rgba(14,8,6,0) 68%, rgba(14,8,6,.9)); }
.sl-reel[aria-pressed="true"] { border-color: var(--gold); background: linear-gradient(180deg, #2B1C08, #6A4711 50%, #2B1C08); }
.sl-strip { display: flex; flex-direction: column; align-items: center; }
.sl-cell { height: 52px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.sl-cell.dim { opacity: .5; }
.sl-strip.spin { animation: sl-spin cubic-bezier(.2,.75,.25,1) forwards; }
@keyframes sl-spin { from { transform: translateY(var(--from)); } to { transform: translateY(0); } }
.sl-lock { position: absolute; left: 0; right: 0; bottom: 6px; z-index: 3; text-align: center;
  font-size: 9px; font-weight: 700; letter-spacing: .16em; color: var(--gold); }

/* Ziehen + Stufen */
.sl-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.sl-draw { min-height: 58px; border-radius: 17px; border: 0; background: linear-gradient(var(--gold-2), var(--gold)); color: var(--on-accent); margin-bottom: 4px;
  font-family: var(--display); font-weight: 700; font-size: 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; box-shadow: inset 0 1.5px 0 rgba(255,255,255,.45), 0 5px 0 var(--accent-edge); }
.sl-draw:not(:disabled):active { transform: translateY(4px); box-shadow: 0 1px 0 var(--accent-edge); }
.sl-draw:disabled { color: var(--dim); background: var(--panel); box-shadow: 0 4px 0 var(--edge); opacity: 1; }
.sl-draw.used { text-decoration: line-through; text-decoration-color: var(--dim); }
.sl-msg { text-align: center; font-size: 13px; font-weight: 500; color: var(--muted); margin: -2px 0; min-height: 18px; }

/* Bilder */
.sl-combos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.sl-combo { min-height: 54px; border-radius: 12px; padding: 8px 12px; color: var(--text); text-align: left;
  background: var(--panel); border: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 8px; transition: border-color .12s, background .12s; }
.sl-combo .art { display: flex; align-items: center; gap: 2px; min-height: 20px; }
.sl-combo .txt { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sl-combo .lbl { font-size: 11px; font-weight: 500; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sl-combo .pt { font-size: 16px; font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; flex-shrink: 0; }
.sl-combo.fit { border-color: color-mix(in srgb, var(--accent) 60%, transparent); background: color-mix(in oklab, var(--accent) 9%, var(--surface)); }
.sl-combo.fit .pt { color: var(--gold-2); }
.sl-combo[aria-pressed="true"] { border-color: var(--gold); background: var(--sel); box-shadow: inset 0 0 0 1px var(--gold); }
.sl-combo[aria-pressed="true"] .pt { color: var(--gold-2); }
.sl-combo.used { opacity: .35; }
.sl-combo.used .pt { color: var(--text); font-weight: 600; }
.sl-combo:disabled { cursor: default; }
.sl-sq { width: 10px; height: 10px; border-radius: 2.5px; display: inline-block; }
.sl-sq.a { background: #D4D4D8; }
.sl-sq.b { border: 1.5px solid #D4D4D8; }
.sl-sq.o1 { background: #F06B70; } .sl-sq.o2 { background: #4FD18B; } .sl-sq.o3 { background: #F7CB6B; } .sl-sq.o4 { background: #8CBCFA; } .sl-sq.o5 { background: #D4D4D8; }
.sl-gap { width: 6px; display: inline-block; }
.sl-secure { min-height: 54px; border-radius: 12px; border: 0; font-weight: 700; font-size: 16px; color: var(--on-accent); background: var(--gold); }
.sl-secure:active { background: var(--gold-2); }
.sl-secure.strike { background: transparent; color: var(--bad); border: 1px solid rgba(242,102,110,.5); }

/* Listen */
.sl-list { padding: 4px 14px; display: flex; flex-direction: column; }
.sl-row { display: flex; align-items: center; gap: 12px; min-height: 52px; border-bottom: 1px solid var(--line); }
.sl-row:last-child { border-bottom: 0; }
.sl-row .name { font-weight: 600; font-size: 15px; }
.sl-row .what { font-size: 12px; color: var(--muted); }
.sl-row .pts { min-width: 48px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
.sl-row .gain { min-width: 44px; text-align: right; font-size: 13px; font-weight: 600; color: var(--gold-2); font-variant-numeric: tabular-nums; }
.sl-row .pos { width: 20px; text-align: right; font-weight: 600; color: var(--dim); font-variant-numeric: tabular-nums; }
.sl-row.first .pos { color: var(--gold); }
.sl-mini { display: inline-flex; gap: 1px; }
.sl-title { font-size: 26px; font-weight: 700; line-height: 1.15; letter-spacing: -0.03em; margin: 0; }
.sl-sub { color: var(--muted); margin: 0; font-size: 14px; }
.sl-center { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; }
.sl-chip { font-size: 11px; font-weight: 600; color: var(--muted); }
.sl-pills { display: grid; grid-template-columns: repeat(3, 1fr); background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
.sl-opt { min-height: 42px; border-radius: 9px; background: transparent; border: 0; font-weight: 600; font-size: 14px; color: var(--muted); }
.sl-opt[aria-pressed="true"] { background: var(--panel-2); color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
.sl-times { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.sl-times span { font-size: 11px; font-weight: 500; color: var(--muted); text-align: center; padding: 6px 2px; border-radius: 8px; border: 1px solid var(--line); line-height: 1.35; font-variant-numeric: tabular-nums; }
.sl-times span b { display: block; color: var(--text); font-weight: 600; font-size: 12px; }
.sl-big { font-size: 56px; font-weight: 700; line-height: 1; letter-spacing: -0.04em; color: var(--text); font-variant-numeric: tabular-nums; }
.sl-big.zero { color: var(--dim); }
.sl-badge { display: inline-block; font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 6px; border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent); color: var(--gold-2); }
@media (prefers-reduced-motion: reduce) { .sl-strip.spin { animation-duration: 1ms !important; } .sl-ring .prog { animation: none; } }
`;
const CSS_EXTRA = `
.sl-goal { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
.sl-goal .top { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; font-weight: 500; color: var(--muted); }
.sl-goal .top b { color: var(--text); font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
.sl-goal .bar { height: 4px; border-radius: 2px; background: var(--line); overflow: hidden; }
.sl-goal .bar span { display: block; height: 100%; border-radius: 2px; background: var(--text); transition: width .4s; }
.sl-goal.reached .bar span { background: var(--gold); }
.sl-goal.reached .top { color: var(--gold-2); }
.sl-toast { text-align: center; font-size: 14px; font-weight: 600; color: var(--gold-2); min-height: 18px; margin: -2px 0; }
.sl-load { height: 3px; border-radius: 2px; background: var(--line); overflow: hidden; }
.sl-load span { display: block; height: 100%; background: var(--gold); transform-origin: left; animation: sl-load linear forwards; }
@keyframes sl-load { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.sl-tag { font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 5px; font-variant-numeric: tabular-nums; }
.sl-tag.goal { border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent); color: var(--gold-2); }
.sl-tag.time { border: 1px solid var(--line-2); color: var(--muted); }
.sl-row .bar { flex: 1; height: 4px; border-radius: 2px; background: var(--line); overflow: hidden; min-width: 40px; }
.sl-row .bar span { display: block; height: 100%; background: var(--text); }
.sl-hs-del { width: 34px; height: 34px; border-radius: 9px; border: 1px solid var(--line-2); background: transparent; color: var(--bad); font-weight: 600; }
.sl-link { background: none; border: 0; color: var(--muted); font-size: 13px; font-weight: 500; text-decoration: underline; min-height: 44px; font-family: inherit; }
.sl-input { height: 54px; border-radius: 12px; border: 1px solid var(--line-2); background: var(--panel); color: var(--text); font-size: 22px; letter-spacing: .3em; text-align: center; width: 100%; font-family: inherit; }
.sl-input:focus { outline: 1px solid var(--gold); }
.sl-done { padding: 20px 16px; text-align: center; display: flex; flex-direction: column; gap: 8px; align-items: center; }
.sl-live { display: inline-flex; align-items: center; gap: 6px; }
.sl-live::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--ok); animation: sl-blink 1.4s ease-in-out infinite; }
@keyframes sl-blink { 50% { opacity: .25; } }
.sl-row.me .name { color: var(--gold-2); }
`;

function injectCss() {
  if (document.getElementById('sl-css')) return;
  const s = document.createElement('style');
  s.id = 'sl-css';
  s.textContent = CSS + CSS_EXTRA;
  document.head.appendChild(s);
}

const LOCK = 'HALTEN';

// ------------------------------------------------------------
// Spiel
// ------------------------------------------------------------
export function mount(ctx) {
  injectCss();
  ctx.root.classList.add('sl-theme');
  const { esc, db } = ctx;
  let players = ctx.players;
  let g = null;
  let busy = false;
  let timer = null, timerFor = null;      // Haupthandy: Runden-/Pausenende
  let tick = null;

  let local = null;                        // eigene Walzen: { round, reels, above, below, locked, draws, spinning }
  let selected = null;                     // gewähltes Bild vor dem Sichern
  let toast = '';                          // kurze Rückmeldung nach dem Sichern
  let lastHtml = '';
  let view = 'game';                       // 'game' | 'scores' | 'admin'
  let scores = {};                         // Highscores
  let isAdmin = (() => { try { return localStorage.getItem('ps-admin') === '1'; } catch { return false; } })();

  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-slots-settings')); } catch { return null; } })();
  const defaults = { tempo: TEMPOS[saved?.tempo] ? saved.tempo : 'normal' };

  // ---------- Werte ----------
  const tempo = () => TEMPOS[g?.settings?.tempo || 'normal'];
  const roundSecs = (r = g?.round) => tempo().times[Math.max(0, (r || 1) - 1)];
  const targetOf = (r = g?.round) => tempo().targets[Math.max(0, (r || 1) - 1)];
  const roundLimit = () => roundSecs() * 1000;
  const secsLeft = () => Math.max(0, Math.ceil((g.roundStart + roundLimit() - Date.now()) / 1000));
  const resOf = (r, pid) => g?.res?.[`r${r}`]?.[pid] || null;
  const myRes = () => resOf(g.round, ctx.me);
  const filledOf = (res) => res?.filled || {};
  const isDone = (res) => Object.keys(filledOf(res)).length >= COMBOS.length;

  // Punkte einer Runde: Bilder + Rundenbonus (Ziel erreicht) + Zeitbonus
  function roundScore(r, pid) {
    const res = resOf(r, pid);
    const sum = res?.sum || 0;
    const goal = sum >= targetOf(r) ? ROUND_BONUS : 0;
    const time = res?.timeBonus || 0;
    return { sum, goal, time, total: sum + goal + time };
  }
  const totalOf = (pid) => {
    let t = 0;
    for (let r = 1; r <= (g?.round || 0); r++) t += roundScore(r, pid).total;
    return t;
  };
  const ranked = () => [...players].map((p) => ({ ...p, total: totalOf(p.id) })).sort((a, b) => b.total - a.total);

  // ---------- Haupthandy ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) {
      busy = true;
      db.set(ctx.path, { phase: 'setup', settings: defaults }).finally(() => { busy = false; });
      return;
    }
    const key = `${g.phase}-${g.round}`;
    if (g.phase === 'round') {
      if (timerFor !== key) {
        clearTimeout(timer);
        timerFor = key;
        timer = setTimeout(endRound, Math.max(0, g.roundStart + roundLimit() - Date.now()) + 800);
      }
      const active = players.filter((p) => p.online !== false);
      if (active.length && active.every((p) => isDone(resOf(g.round, p.id)))) endRound();
    } else if (g.phase === 'pause') {
      if (timerFor !== key) {
        clearTimeout(timer);
        timerFor = key;
        timer = setTimeout(afterPause, Math.max(0, g.pauseStart + PAUSE_MS - Date.now()));
      }
    } else {
      clearTimeout(timer);
      timerFor = null;
    }
  }

  async function write(update, path = ctx.path) {
    busy = true;
    try { await db.update(path, update); } finally {
      busy = false;
      if (ctx.isHost) hostLogic();   // Zustand nach dem Schreiben erneut prüfen (Timer setzen)
    }
  }

  function setTempo(t) {
    try { localStorage.setItem('ps-slots-settings', JSON.stringify({ tempo: t })); } catch { /* egal */ }
    db.update(ctx.path, { settings: { ...g.settings, tempo: t } });
  }

  function endRound() {
    if (busy || g?.phase !== 'round') return;
    write({ phase: 'pause', pauseStart: Date.now() });
  }

  async function afterPause() {
    if (busy || g?.phase !== 'pause') return;
    if (g.round < ROUNDS) {
      write({ phase: 'round', round: g.round + 1, roundStart: Date.now() });
      return;
    }
    // Spielende: Ergebnisse in die Highscore-Liste eintragen
    const now = Date.now();
    const entries = {};
    for (const p of players.filter((x) => !x.bot)) {   // Computer kommen nicht in die Highscores
      entries[`${now}-${p.id.slice(0, 6)}`] = { name: p.name, color: p.color, score: totalOf(p.id), tempo: g.settings.tempo || 'normal', at: now };
    }
    busy = true;
    try {
      await db.update(HIGHSCORE_PATH, entries);
      await db.update(ctx.path, { phase: 'final' });
    } finally {
      busy = false;
      hostLogic();
    }
  }

  // ---------- Computer: dreht mit denselben Walzen und Regeln ----------
  // Wert eines Wurfs = bestes offenes Bild, abzüglich dessen, was das Bild sonst noch bringen könnte
  function bestCombo(open, reels, stage) {
    let best = null;
    for (const c of open) {
      const ok = fits(c, reels), v = (ok ? scoreFor(c, stage) : 0) - c.pts * .55;
      if (!best || v > best.v) best = { c, v, ok };
    }
    return best;
  }
  function botTurn(open, lvl) {
    const tries = [3, 12, 40][lvl];
    let reels = Array.from({ length: 5 }, randomSymbol), stage = 0;
    for (; stage < REDRAWS; stage++) {
      let hold = null, top = bestCombo(open, reels, stage).v;
      for (let mask = 0; mask < 31; mask++) {   // jede Auswahl festgehaltener Walzen durchprobieren
        let sum = 0;
        for (let k = 0; k < tries; k++) sum += bestCombo(open, reels.map((s, i) => (mask >> i & 1 ? s : randomSymbol())), stage + 1).v;
        if (sum / tries > top) { top = sum / tries; hold = mask; }
      }
      if (hold === null) break;
      reels = reels.map((s, i) => (hold >> i & 1 ? s : randomSymbol()));
    }
    const { c, ok } = bestCombo(open, reels, stage);
    return { id: c.id, pts: ok ? scoreFor(c, stage) : 0, stage, reels: reels.join('') };
  }
  function bot(id, lvl) {
    if (g?.phase !== 'round' || secsLeft() < 2) return null;
    const res = resOf(g.round, id), n = Object.keys(filledOf(res)).length;
    if (n >= COMBOS.length) return null;
    const humans = humansDone(players, (p) => isDone(resOf(g.round, p.id)));
    return { key: `r${g.round}-${n}`, wait: Math.max(3500, roundLimit() / 12 * [1.2, .95, .8][lvl] * between(.8, 1.2)), hurry: humans,
      run: () => {
        const { id: cid, ...hit } = botTurn(COMBOS.filter((c) => !filledOf(res)[c.id]), lvl);
        const up = { [`filled/${cid}`]: hit, sum: (res?.sum || 0) + hit.pts };
        // Zeitbonus nur, wenn er im normalen Tempo fertig wurde
        if (n + 1 >= COMBOS.length) up.timeBonus = humans ? 0 : Math.floor(secsLeft() / TIME_BONUS_PER);
        return db.update(`${ctx.path}/res/r${g.round}/${id}`, up);
      } };
  }

  // ---------- Eigene Walzen ----------
  function ensureLocal() {
    if (g?.phase !== 'round' || !ctx.isPlayer) return;
    if (local?.round === g.round) return;
    local = { round: g.round, reels: Array(5).fill('h'), above: [], below: [], locked: Array(5).fill(false), draws: REDRAWS, spinning: false };
    selected = null;
    toast = '';
    if (!isDone(myRes()) && secsLeft() > 0) spin(true);
  }

  function spin(first) {
    if (!local || local.spinning || (local.blocked && !first)) return;
    if (first) {
      local.draws = REDRAWS;
      local.locked = Array(5).fill(false);
    } else {
      if (local.draws <= 0) return;
      local.draws--;
    }
    for (let i = 0; i < 5; i++) {
      if (local.locked[i]) continue;
      local.reels[i] = randomSymbol();
      local.above[i] = randomSymbol();
      local.below[i] = randomSymbol();
    }
    local.spinning = true;
    local.spinId = (local.spinId || 0) + 1;
    selected = null;
    render(true);
    const id = local.spinId;
    setTimeout(() => {
      if (local?.spinId !== id) return;
      local.spinning = false;
      render(true);
    }, 700 + 4 * 150 + 60);
  }

  async function secure(comboId) {
    const res = myRes();
    if (!local || local.spinning || local.blocked || g?.phase !== 'round' || secsLeft() <= 0) return;
    if (filledOf(res)[comboId]) return;
    const combo = comboById[comboId];
    const stage = stageOf(local.draws);
    const pts = fits(combo, local.reels) ? scoreFor(combo, stage) : 0;
    const filledCount = Object.keys(filledOf(res)).length + 1;
    const update = {
      [`filled/${comboId}`]: { pts, stage, reels: local.reels.join('') },
      sum: (res?.sum || 0) + pts
    };
    if (filledCount >= COMBOS.length) update.timeBonus = Math.floor(secsLeft() / TIME_BONUS_PER);
    selected = null;
    toast = pts ? `${combo.label} +${pts}` : `${combo.label} gestrichen`;
    local.blocked = true;                     // kurz sperren, bis der nächste Dreh startet
    await db.update(`${ctx.path}/res/r${g.round}/${ctx.me}`, update);
    setTimeout(() => {
      if (!local || g?.phase !== 'round') return;
      local.blocked = false;
      if (filledCount < COMBOS.length && secsLeft() > 0) spin(true);
      else render(true);
    }, 450);
  }

  // ---------- Klicks ----------
  function onClick(e) {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'tempo') setTempo(el.dataset.v);
    if (a === 'start') { el.disabled = true; write({ phase: 'round', round: 1, roundStart: Date.now(), res: null, pauseStart: null }); }
    if (a === 'lock' && local && !local.spinning && !local.blocked && local.draws > 0 && secsLeft() > 0) {
      const i = Number(el.dataset.i);
      local.locked[i] = !local.locked[i];
      render(true);
    }
    if (a === 'draw' && secsLeft() > 0) { toast = ''; spin(false); }
    if (a === 'combo' && local && !local.spinning && !local.blocked) {
      selected = selected === el.dataset.id ? null : el.dataset.id;
      render(true);
    }
    if (a === 'secure' && selected) secure(selected);
    if (a === 'end-round') endRound();
    if (a === 'again') write({ phase: 'setup', round: null, res: null, pauseStart: null });
    if (a === 'end') ctx.endGame();
    // Highscores
    if (a === 'scores') { view = 'scores'; render(true); }
    if (a === 'back') { view = 'game'; render(true); }
    if (a === 'admin') { view = 'admin'; render(true); }
    if (a === 'admin-off') { isAdmin = false; try { localStorage.removeItem('ps-admin'); } catch { /* egal */ } render(true); }
    if (a === 'del' && isAdmin && ask('Diesen Eintrag löschen?')) db.remove(`${HIGHSCORE_PATH}/${el.dataset.k}`);
    if (a === 'del-all' && isAdmin && ask('Wirklich ALLE Highscores löschen?')) db.remove(HIGHSCORE_PATH);
  }

  function onSubmit(e) {
    if (!e.target.closest('[data-form="pin"]')) return;
    e.preventDefault();
    const pin = e.target.querySelector('input').value.trim();
    if (pin && pin === String(ADMIN_PIN)) {
      isAdmin = true;
      try { localStorage.setItem('ps-admin', '1'); } catch { /* egal */ }
      view = 'scores';
    } else {
      e.target.querySelector('[data-err]').textContent = 'Falsche PIN.';
      return;
    }
    render(true);
  }

  // ---------- Bausteine ----------
  const avatar = (p) => `<span class="avatar ${p.bot ? 'bot' : ''}" style="background:${esc(p.color)}">${esc(p.name[0])}</span>`;
  const chip = (t) => `<span class="sl-chip">${esc(t)}</span>`;
  const listCard = (rows) => `<div class="sl-glass sl-list">${rows}</div>`;
  const pct = (a, b) => Math.min(100, Math.round((a / b) * 100));

  function ring() {
    const limit = roundLimit();
    const elapsed = Math.max(0, Date.now() - g.roundStart);
    const left = secsLeft();
    return `<div class="sl-ring ${left <= 10 ? 'low' : ''}" data-ring>
        <svg viewBox="0 0 74 74" aria-hidden="true">
          <circle class="track" cx="37" cy="37" r="32" fill="none" stroke-width="6"/>
          <circle class="prog" cx="37" cy="37" r="32" fill="none" stroke-width="6" style="animation-duration:${limit}ms;animation-delay:-${elapsed}ms"/>
        </svg>
        <div class="num"><b data-secs>${left}</b><small>SEK</small></div>
      </div>`;
  }

  function hud() {
    const res = myRes();
    return `<div class="sl-hud">
        <div class="sl-glass sl-stat"><small>Runde</small><b>${g.round}<span style="opacity:.4">/${ROUNDS}</span></b></div>
        ${ring()}
        <div class="sl-glass sl-stat r"><small>${ctx.isPlayer ? 'Gesamt' : 'Fertig'}</small>
          <b>${ctx.isPlayer ? (isDone(res) || secsLeft() <= 0 ? totalOf(ctx.me) : totalOf(ctx.me) - roundScore(g.round, ctx.me).total + (res?.sum || 0))
            : `${players.filter((p) => isDone(resOf(g.round, p.id))).length}<span style="opacity:.4">/${players.length}</span>`}</b></div>
      </div>`;
  }

  function goalBar(sum, target) {
    const reached = sum >= target;
    return `<div class="sl-glass sl-goal ${reached ? 'reached' : ''}">
        <div class="top"><span>${reached ? `Rundenziel erreicht · +${ROUND_BONUS} Bonus` : `Rundenziel ${target} · Bonus +${ROUND_BONUS}`}</span><b>${sum} / ${target}</b></div>
        <div class="bar"><span style="width:${pct(sum, target)}%"></span></div>
      </div>`;
  }

  function reelsHtml() {
    const L = local;
    return `<div class="sl-machine"><div class="sl-reels">
      ${L.reels.map((sym, i) => {
        const spinning = L.spinning && !L.locked[i];
        let strip;
        if (spinning) {
          const filler = Array.from({ length: 10 + i * 2 }, () => randomSymbol());
          const cells = [L.above[i], sym, L.below[i], ...filler];
          const offset = -(cells.length - 3) * 52;
          strip = `<div class="sl-strip spin" style="--from:${offset}px;animation-duration:${700 + i * 150}ms">
              ${cells.map((s, k) => `<div class="sl-cell ${k === 1 ? 'main' : 'dim'}">${icon(s, k === 1 ? 40 : 30)}</div>`).join('')}
            </div>`;
        } else {
          strip = `<div class="sl-strip">
              <div class="sl-cell dim">${icon(L.above[i] || 'm', 30)}</div>
              <div class="sl-cell main">${icon(sym, 40)}</div>
              <div class="sl-cell dim">${icon(L.below[i] || 'u', 30)}</div>
            </div>`;
        }
        return `<button class="sl-reel" data-a="lock" data-i="${i}" aria-pressed="${L.locked[i]}"
            aria-label="Walze ${i + 1}: ${SYMBOLS[sym].name}${L.locked[i] ? ', gehalten' : ''}">
            ${strip}${L.locked[i] ? `<span class="sl-lock">${LOCK}</span>` : ''}
          </button>`;
      }).join('')}
    </div></div>`;
  }

  function combosHtml(interactive) {
    const filled = filledOf(myRes());
    const stage = local ? stageOf(local.draws) : 2;
    return `<div class="sl-combos">
      ${COMBOS.map((c) => {
        const done = filled[c.id];
        const fit = interactive && !done && local && !local.spinning && !local.blocked && fits(c, local.reels);
        const value = done ? done.pts : scoreFor(c, stage);           // Wert für den aktuellen Zug
        const lbl = c.label;
        return `<button class="sl-combo ${done ? 'used' : ''} ${fit ? 'fit' : ''}" data-a="combo" data-id="${c.id}"
            aria-pressed="${selected === c.id}" aria-label="${c.label}${done ? ', schon gefüllt' : `, jetzt ${value} Punkte`}"
            ${!interactive || done ? 'disabled' : ''}>
            <span class="txt"><span class="art">${comboArt(c)}</span><span class="lbl">${esc(lbl)}</span></span>
            <span class="pt">${done ? '✓ ' : fit ? '+' : ''}${value}</span>
          </button>`;
      }).join('')}
    </div>`;
  }

  // ---------- Ansichten ----------
  function render(force) {
    if (!g?.phase) return;
    ensureLocal();
    let body;
    if (view === 'scores') body = viewScores();
    else if (view === 'admin') body = viewAdmin();
    else body = { setup: viewSetup, round: viewRound, pause: viewPause, final: viewFinal }[g.phase]();
    const html = DEFS + body;
    if (!force && html === lastHtml) return;
    if (local?.spinning && !force) return;          // laufende Animation nicht unterbrechen
    lastHtml = html;
    ctx.root.innerHTML = html;
  }

  function rulesCard() {
    return `<div class="sl-glass" style="padding:16px;display:flex;flex-direction:column;gap:10px">
        <span class="label">So geht’s</span>
        <span class="small" style="line-height:1.45">5 Runden. In jeder Runde drehst du so oft du kannst und füllst die 12 Bilder.
          Walzen antippen zum Festhalten, bis zu zweimal nachziehen, dann ein Bild sichern – sofort geht es weiter.
          Je früher du sicherst, desto mehr Punkte gibt es.
          Rundenziel erreicht: <b>+${ROUND_BONUS}</b>. Alle Bilder vor Ablauf gefüllt: <b>Zeitbonus</b>.
          Der Joker passt immer – das Bild für den Notfall.</span>
      </div>`;
  }

  function viewSetup() {
    const t = tempo();
    const hero = `<div class="row" style="gap:10px;justify-content:center">${['k', 's', 'm', 'u', 'h'].map((x) => icon(x, 26)).join('')}</div>`;
    const scoresBtn = `<button class="btn secondary" data-a="scores">Highscores</button>`;
    if (!ctx.isHost) {
      return `<div class="row between">${chip('Walzenduell')}</div>
        <div class="sl-center" style="margin-top:10px">${hero}
          <h1 class="sl-title">Gleich geht’s los</h1>
          <p class="sl-sub">5 Runden · Tempo ${esc(t.label)}</p>
        </div>
        ${rulesCard()}<div class="grow"></div>${scoresBtn}`;
    }
    return `
      ${rulesCard()}
      <div class="stack"><span class="label">Tempo</span>
        <div class="sl-pills">${Object.entries(TEMPOS).map(([id, x]) =>
          `<button class="sl-opt" data-a="tempo" data-v="${id}" aria-pressed="${(g.settings.tempo || 'normal') === id}">${x.label}</button>`).join('')}</div>
        <div class="sl-times">${t.times.map((s, i) => `<span>R${i + 1}<b>${s} s</b>Ziel ${t.targets[i]}</span>`).join('')}</div>
      </div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length ? '' : 'disabled'}>Spiel starten</button>
      ${scoresBtn}
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  // Live-Stand der laufenden Runde (Warteraum + Haupthandy)
  function liveList() {
    const target = targetOf();
    const before = (pid) => totalOf(pid) - roundScore(g.round, pid).total;     // Punkte aus den Vorrunden
    const rows = [...players].map((p) => {
      const res2 = resOf(g.round, p.id);
      const sum = res2?.sum || 0;
      return { p, res2, sum, n: Object.keys(filledOf(res2)).length, total: before(p.id) + roundScore(g.round, p.id).total };
    }).sort((a, b) => b.total - a.total);
    return listCard(rows.map(({ p, res2, sum, n, total }) => `<div class="sl-row ${p.id === ctx.me ? 'me' : ''}">${avatar(p)}
        <span class="stack" style="gap:0;min-width:72px"><span class="name">${esc(p.name)}${p.id === ctx.me ? ' (du)' : ''}</span>
          <span class="what">${isDone(res2) ? 'fertig ✓' : `${n}/12 Bilder`}</span></span>
        <span class="bar"><span style="width:${pct(sum, target)}%;${sum >= target ? 'background:var(--gold)' : ''}"></span></span>
        <span class="pts">${total}</span></div>`).join(''));
  }

  function viewRound() {
    const res = myRes();
    const over = secsLeft() <= 0;
    const waiting = ctx.isPlayer && local && (isDone(res) || over);

    // Warteraum: eigene Runde vorbei, die anderen spielen noch
    if (waiting) {
      const rs = roundScore(g.round, ctx.me);
      const last = g.round >= ROUNDS;
      let html = hud() + `<div class="sl-glass sl-done">
          <span class="label">${isDone(res) ? `Runde ${g.round} geschafft` : 'Zeit abgelaufen'}</span>
          <span class="sl-big">+${rs.total}</span>
          <div class="row" style="gap:6px;justify-content:center;flex-wrap:wrap">
            ${rs.goal ? `<span class="sl-tag goal">Rundenziel +${rs.goal}</span>` : ''}
            ${rs.time ? `<span class="sl-tag time">Zeitbonus +${rs.time}</span>` : ''}
          </div></div>`;
      if (players.length > 1) {
        html += `<div class="row between"><span class="label">Warteraum</span><span class="sl-chip sl-live">Live</span></div>${liveList()}
          <p class="sl-msg">${last ? 'Der Endstand kommt, sobald alle fertig sind.' : `Runde ${g.round + 1} startet, sobald alle fertig sind.`}</p>`;
      }
      if (ctx.isHost) html += `<div class="grow"></div><button class="btn secondary" data-a="end-round">Runde jetzt beenden</button>`;
      return html;
    }

    let html = hud();
    if (ctx.isPlayer && local) {
      html += goalBar(res?.sum || 0, targetOf());
      html += reelsHtml();
      const sel = selected ? comboById[selected] : null;
      const selFits = sel && fits(sel, local.reels);
      const stage = stageOf(local.draws);
      const lockedOut = local.spinning || local.blocked;
      html += sel
        ? `<button class="sl-secure ${selFits ? '' : 'strike'}" data-a="secure">${selFits ? `Sichern · +${scoreFor(sel, stage)}` : `${esc(sel.label)} streichen · 0`}</button>`
        : `<div class="sl-actions">
            <button class="sl-draw ${local.draws < 2 ? 'used' : ''}" data-a="draw" ${lockedOut || local.draws !== 2 ? 'disabled' : ''}>Ziehen</button>
            <button class="sl-draw ${local.draws < 1 ? 'used' : ''}" data-a="draw" ${lockedOut || local.draws !== 1 ? 'disabled' : ''}>Ziehen</button>
          </div>`;
      html += toast ? `<p class="sl-toast">${esc(toast)}</p>`
        : `<p class="sl-msg">${local.spinning ? 'Die Walzen drehen …'
          : sel ? 'Nochmal antippen zum Abwählen'
          : local.draws === 0 ? 'Wähle ein Bild'
          : 'Walzen festhalten, ziehen oder Bild wählen'}</p>`;
      html += combosHtml(true);
    }

    if (ctx.isHost) {
      if (!ctx.isPlayer) {
        html += `<div class="sl-center" style="margin-top:4px"><h1 class="sl-title">Runde ${g.round}</h1>
            <p class="sl-sub">${roundSecs()} Sekunden · Rundenziel ${targetOf()}</p></div>
          <div class="row between"><span class="label">Spielstand</span><span class="sl-chip sl-live">Live</span></div>
          ${liveList()}
          <div class="grow"></div>`;
      }
      html += `<button class="btn secondary" data-a="end-round">Runde jetzt beenden</button>`;
    }
    return html;
  }

  function standings(r) {
    let pos = 0, lastT = null;
    return listCard(ranked().map((p, i) => {
      if (p.total !== lastT) { pos = i + 1; lastT = p.total; }
      const rs = roundScore(r, p.id);
      return `<div class="sl-row ${pos === 1 ? 'first' : ''}"><span class="pos">${pos}.</span>${avatar(p)}
        <span class="grow stack" style="gap:2px"><span class="name">${esc(p.name)}${p.id === ctx.me ? ' (du)' : ''}</span>
          <span class="row" style="gap:4px;flex-wrap:wrap"><span class="what">Runde: +${rs.total}</span>
          ${rs.goal ? `<span class="sl-tag goal">Ziel +${rs.goal}</span>` : ''}${rs.time ? `<span class="sl-tag time">Zeit +${rs.time}</span>` : ''}</span></span>
        <span class="pts">${p.total}</span></div>`;
    }).join(''));
  }

  function viewPause() {
    const last = g.round >= ROUNDS;
    const elapsed = Math.max(0, Date.now() - g.pauseStart);
    return `<div class="row between">${chip(`Runde ${g.round} von ${ROUNDS} vorbei`)}</div>
      <h1 class="sl-title">Zwischenstand</h1>
      ${standings(g.round)}
      <div class="grow"></div>
      <div class="stack" style="gap:8px">
        <p class="sl-msg">${last ? 'Endstand wird berechnet …' : `Runde ${g.round + 1} startet gleich · ${roundSecs(g.round + 1)} s · Ziel ${targetOf(g.round + 1)}`}</p>
        <div class="sl-load"><span style="animation-duration:${PAUSE_MS}ms;animation-delay:-${elapsed}ms"></span></div>
      </div>`;
  }

  function topScores(limit = 10) {
    return Object.entries(scores || {}).map(([k, v]) => ({ k, ...v }))
      .sort((a, b) => b.score - a.score || a.at - b.at).slice(0, limit);
  }

  function viewFinal() {
    const list = ranked();
    const best = list[0]?.total || 0;
    const winners = list.filter((p) => p.total === best && best > 0);
    const top = topScores();
    const myTotal = totalOf(ctx.me);
    const newHigh = ctx.isPlayer && top.some((e) => e.score === myTotal && e.name === players.find((p) => p.id === ctx.me)?.name);
    let html = `<div class="row between">${chip('Endstand')}</div>
      <div class="sl-center" style="margin-top:8px">
        ${icon('k', 40)}
        <h1 class="sl-title">${winners.length ? `${winners.map((p) => esc(p.name)).join(' & ')} ${winners.length > 1 ? 'gewinnen' : 'gewinnt'}!` : 'Keine Punkte – nächstes Mal!'}</h1>
        ${ctx.isPlayer ? `<p class="sl-sub">Du hast ${myTotal} Punkte.</p>` : ''}
        ${newHigh ? '<span class="sl-tag goal" style="font-size:13px">In den Top 10 der Highscores!</span>' : ''}
      </div>
      ${standings(ROUNDS)}
      <div class="grow"></div>
      <button class="btn secondary" data-a="scores">Highscores</button>`;
    if (ctx.isHost) {
      html += `<button class="btn" data-a="again">Nochmal spielen</button>
        <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    } else {
      html += `<p class="sl-msg">Das Haupthandy entscheidet, wie es weitergeht.</p>`;
    }
    return html;
  }

  function viewScores() {
    const top = topScores();
    return `<div class="row between">${chip('Walzenduell')}${isAdmin ? '<span class="sl-tag goal">Admin</span>' : ''}</div>
      <div class="sl-center">${icon('k', 36)}<h1 class="sl-title">Highscores</h1><p class="sl-sub">Die besten 10 Ergebnisse</p></div>
      ${top.length ? listCard(top.map((e, i) => `<div class="sl-row ${i === 0 ? 'first' : ''}">
          <span class="pos">${i + 1}.</span>${avatar(e)}
          <span class="grow stack" style="gap:0"><span class="name">${esc(e.name)}</span>
            <span class="what">${new Date(e.at).toLocaleDateString('de-DE')} · ${esc(TEMPOS[e.tempo]?.label || '')}</span></span>
          <span class="pts">${e.score}</span>
          ${isAdmin ? `<button class="sl-hs-del" data-a="del" data-k="${esc(e.k)}" aria-label="Eintrag von ${esc(e.name)} löschen">✕</button>` : ''}
        </div>`).join(''))
        : '<div class="sl-glass" style="padding:20px;text-align:center"><span class="sl-sub">Noch keine Einträge. Spielt eine Runde!</span></div>'}
      <div class="grow"></div>
      ${isAdmin && top.length ? '<button class="btn secondary" data-a="del-all" style="color:var(--bad)">Alle Highscores löschen</button>' : ''}
      <button class="btn" data-a="back">Zurück</button>
      ${isAdmin ? '<button class="sl-link" data-a="admin-off">Admin abmelden</button>' : '<button class="sl-link" data-a="admin">Admin</button>'}`;
  }

  function viewAdmin() {
    return `<div class="row between">${chip('Admin')}</div>
      <form class="stack" data-form="pin" style="gap:14px;margin-top:20px" autocomplete="off">
        <h1 class="sl-title">Admin-Zugang</h1>
        <p class="sl-sub">Mit der Admin-PIN kannst du Highscores löschen.</p>
        <label class="label" for="sl-pin">PIN</label>
        <input class="sl-input" id="sl-pin" type="password" inputmode="numeric" maxlength="12" autocomplete="off">
        <p class="sl-msg" data-err style="color:var(--bad)"></p>
        <button class="btn" type="submit">Anmelden</button>
        <button class="btn secondary" type="button" data-a="scores">Abbrechen</button>
      </form>`;
  }

  // Sekundenanzeige
  tick = setInterval(() => {
    if (g?.phase !== 'round' || view !== 'game') return;
    const left = secsLeft();
    const el = ctx.root.querySelector('[data-secs]');
    if (el) el.textContent = left;
    ctx.root.querySelector('[data-ring]')?.classList.toggle('low', left <= 10);
    if (left <= 0 && local && !local.over) { local.over = true; render(true); }
  }, 500);

  // ---------- Start ----------
  ctx.root.addEventListener('click', onClick);
  ctx.root.addEventListener('submit', onSubmit);
  const stop = db.listen(ctx.path, (v) => {
    g = v;
    if (ctx.isHost) hostLogic();
    render(false);
  });
  const stopScores = db.listen(HIGHSCORE_PATH, (v) => {
    scores = v || {};
    if (view === 'scores' || g?.phase === 'final') render(true);
  });

  return {
    bot,
    update(room) {
      players = room.playersList;
      if (ctx.isHost) hostLogic();
      render(false);
    },
    unmount() {
      stop();
      stopScores();
      clearTimeout(timer);
      clearInterval(tick);
      ctx.root.removeEventListener('click', onClick);
      ctx.root.removeEventListener('submit', onSubmit);
      ctx.root.classList.remove('sl-theme');
    }
  };
}