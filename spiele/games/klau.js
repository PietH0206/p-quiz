// ------------------------------------------------------------
// KARTENKLAU (2–8 Spieler)
// Jeder hat einen eigenen Stapel, zieht jede Runde zwei Karten, sieht beide und legt eine verdeckt.
// Die höchste Karte gewinnt alle gelegten Karten. Die andere geht zurück unter den eigenen Stapel.
// Gleichstand an der Spitze → Stechen: nur diese Spieler ziehen neu, der Pott bleibt liegen.
// Wer keine Karten mehr hat, ist raus. Ziel: alle Karten. Regeln: klau-regeln.js
// Damit es nicht ewig dauert, steigt der Einsatz alle 5 Runden um eine verdeckte Karte (abschaltbar).
// Ablauf: setup → pick → reveal → (Stechen: pick → reveal …) → pick … → final
// ------------------------------------------------------------
import { css, avatar, slider, hostTimer, morph, barHtml, CROWN } from './kit.js';
import { between, humansDone } from '../js/bots.js';
import { rank, deal, openRound, openDuel, resolve, collect, stakeOf, botPick, RAISE_EVERY } from './klau-regeln.js';

const FLIP0 = 450, FLIP = 430, READ = 1900, FLY = 620;           // Aufdecken: Pause, je Karte, Ergebnis lesen, einsammeln
const flipped = (n) => FLIP0 + n * FLIP + 250;
const revealMs = (n) => flipped(n) + READ + FLY;
const NAMES = { B: 'Bube', D: 'Dame', K: 'König', A: 'Ass' };
const SUIT_NAMES = { C: 'Kreuz', S: 'Pik', H: 'Herz', D: 'Karo' };
const cardName = (c) => { const [r, s] = c.split('|'); return `${SUIT_NAMES[s]} ${NAMES[r] || r}`; };

// ---------- Karten zeichnen ----------
const SHAPE = {
  H: '<path d="M0 9C-13 0-11-9-5.500-9-2.800-9-.900-7.500 0-5.400.9-7.500 2.800-9 5.500-9 11-9 13 0 0 9Z"/>',
  D: '<path d="M0-10.500 7.500 0 0 10.500-7.500 0Z"/>',
  S: '<path d="M0-10C3-5 9.500-2 9.500 3.200 9.500 7 4.800 8 1.700 5.200L3.400 10H-3.400L-1.700 5.200C-4.800 8-9.500 7-9.500 3.200-9.500-2-3-5 0-10Z"/>',
  C: '<circle cy="-5" r="4.700"/><circle cx="-5" cy="2.200" r="4.700"/><circle cx="5" cy="2.200" r="4.700"/><path d="M0-3 3.600 10H-3.600Z"/>'
};
const PIPS = { 2: [[50, 38], [50, 102]], 3: [[50, 34], [50, 70], [50, 106]], 4: [[37, 38], [63, 38], [37, 102], [63, 102]], 5: [[37, 38], [63, 38], [50, 70], [37, 102], [63, 102]],
  6: [[37, 36], [63, 36], [37, 70], [63, 70], [37, 104], [63, 104]], 7: [[37, 36], [63, 36], [50, 53], [37, 70], [63, 70], [37, 104], [63, 104]],
  8: [[37, 36], [63, 36], [50, 53], [37, 70], [63, 70], [50, 87], [37, 104], [63, 104]], 9: [[37, 34], [63, 34], [37, 58], [63, 58], [50, 70], [37, 82], [63, 82], [37, 106], [63, 106]],
  10: [[37, 34], [63, 34], [50, 46], [37, 58], [63, 58], [37, 82], [63, 82], [50, 94], [37, 106], [63, 106]] };
const FACE = (r, c, d) => {
  const body = `<path d="M22 112C23 90 34 84 50 84S77 90 78 112Z" fill="${c}"/><path d="M50 84C66 84 77 90 78 112H50Z" fill="${d}"/><path d="M41 84 50 98 59 84Z" fill="#FFF3DC"/><path d="M50 98V112" stroke="#FFC247" stroke-width="4"/>`;
  const head = '<path d="M36 54H64V68C64 80 57 86 50 86S36 80 36 68Z" fill="#F4C9A4"/><path d="M50 54H64V68C64 80 57 86 50 86Z" fill="#E3AF86"/><path d="M43 66h.1M57 66h.1" stroke="#23131C" stroke-width="4" stroke-linecap="round"/>';
  if (r === 'K') return `${body}${head}<path d="M35 68C36 88 43 94 50 94S64 88 65 68C60 75 56 73 50 73S40 75 35 68Z" fill="#7A4A2A"/><path d="M45 79Q50 82 55 79" stroke="#F4C9A4" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M31 56 29 32 40 42 50 27 60 42 71 32 69 56Z" fill="#FFC247"/><path d="M50 27 60 42 71 32 69 56H50Z" fill="#E69A1F"/><circle cx="50" cy="48" r="3.500" fill="${c}"/>`;
  if (r === 'D') return `<path d="M31 62C28 40 40 36 50 36S72 40 69 62C70 80 74 88 72 96H28C26 88 30 80 31 62Z" fill="#8A3B22"/>${body}${head}<path d="M36 62C36 50 44 48 50 48S64 50 64 62C58 60 54 56 50 52 46 56 42 60 36 62Z" fill="#8A3B22"/><path d="M46 78Q50 81 54 78" stroke="#B3343F" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 46 33 32 42 39 50 29 58 39 67 32 66 46Q50 39 34 46Z" fill="#FFC247"/><circle cx="50" cy="31" r="3" fill="#fff"/>`;
  return `${body}<path d="M33 60C32 48 40 46 50 46S68 48 67 60L68 78H61V60H39V78H32Z" fill="#D98A2B"/>${head}<path d="M45 78Q50 82 55 78" stroke="#8E4B3A" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M30 55C30 42 40 38 52 38 64 38 71 45 71 55Q50 48 30 55Z" fill="${c}"/><path d="M52 38C64 38 71 45 71 55Q61 51 50 51Z" fill="${d}"/><path d="M60 42C64 28 76 24 82 27 80 38 72 44 60 46Z" fill="#FFF3DC"/>`;
};
const shape = (s, x, y, k, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${SHAPE[s]}</g>`;
function faceSvg(c) {
  const [r, s] = c.split('|'), red = s === 'H' || s === 'D', ink = red ? '#D42F3E' : '#22182E';
  const idx = `<text x="13.500" y="25" text-anchor="middle" font-size="${r === '10' ? 20 : 24}" textLength="${r === '10' ? 19 : ''}" font-weight="800">${r}</text>${shape(s, 13, 36, .62)}`;
  const mid = PIPS[r] ? PIPS[r].map(([x, y]) => shape(s, x, y, .92, y > 71 ? 180 : 0)).join('') : r === 'A' ? shape(s, 50, 70, 3.1)
    : `<rect x="21" y="22" width="58" height="92" rx="7" fill="${red ? '#FFE9E1' : '#E6E3F2'}" stroke="${ink}" stroke-opacity=".25" stroke-width="1.500"/>${FACE(r, red ? '#D8404A' : '#4553A8', red ? '#AE2A38' : '#323D85')}`;
  return `<svg viewBox="0 0 100 140" aria-hidden="true"><rect x=".75" y=".75" width="98.500" height="138.500" rx="11" fill="#FFFDF8" stroke="#CFC6BC" stroke-width="1.500"/><g fill="${ink}" font-family="Gabarito, system-ui, sans-serif">${idx}<g transform="rotate(180 50 70)">${idx}</g>${mid}</g></svg>`.replace(' textLength=""', '');
}
const BACK = '<svg viewBox="0 0 100 140" aria-hidden="true"><rect x=".75" y=".75" width="98.500" height="138.500" rx="11" fill="#FFF3DC" stroke="#CDB99A" stroke-width="1.500"/><rect x="7" y="7" width="86" height="126" rx="7" fill="#E8623A"/><g fill="none" stroke="#FFB48F" stroke-opacity=".55" stroke-width="2.500"><path d="M7 42 50 7 93 42M7 77 50 42 93 77M7 112 50 77 93 112M25 133 50 112 75 133M7 28 24 7M93 28 76 7"/></g><circle cx="50" cy="70" r="21" fill="#FFF3DC"/><path d="M33 65Q50 57 67 65 66 78 58 78 52 78 50 73 48 78 42 78 34 78 33 65Z" fill="#22182E"/><circle cx="42" cy="69.500" r="3.600" fill="#fff"/><circle cx="58" cy="69.500" r="3.600" fill="#fff"/></svg>';

const CSS = `
.kk { display: flex; flex-direction: column; gap: 11px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.kk-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-family: var(--display); font-weight: 600; font-size: 16px; color: var(--muted); }
.kk-head b { color: var(--accent-2); font-weight: 700; }
/* Tisch in 3D: gekippte Platte, darauf Karten und Stapel; Namen liegen flach darüber (Punkte aus proj()) */
.kk-table { position: relative; flex: 1; min-height: 268px; max-height: 470px; }
.kk-scene { position: absolute; left: 50%; top: 50%; width: 358px; height: 350px; margin: -175px 0 0 -179px; transform: scale(var(--kk-s, 1)); }
.kk-view { position: absolute; inset: 0; perspective: 900px; perspective-origin: 50% 172px; }
.kk-plane { position: absolute; left: 50%; top: 172px; width: 0; height: 0; transform-style: preserve-3d; transform: rotateX(46deg); }
.kk-plane * { transform-style: preserve-3d; }
.kk-disc { position: absolute; left: -174px; top: -212px; width: 348px; height: 424px; border-radius: 48%; }
.kk-disc.sh { background: radial-gradient(closest-side, rgba(0,0,0,.75) 70%, transparent); transform: translateZ(-62px) scale(1.12); }
.kk-disc.w { background: #4A2912; } .kk-disc.w.t { background: linear-gradient(100deg, #A3683C, #C98A55 30%, #8F5830 62%, #B97A48); box-shadow: inset 0 0 0 1.5px rgba(255,225,180,.45); }
.kk-disc.f { left: -161px; top: -198px; width: 322px; height: 396px; background: radial-gradient(90% 75% at 50% 32%, #2592AC, #15667F 52%, #0B4256); box-shadow: inset 0 10px 22px rgba(0,0,0,.55), inset 0 0 0 2px rgba(0,0,0,.35); }
.kk-disc.f::after { content: ''; position: absolute; inset: 15px; border-radius: 48%; border: 2px solid rgba(255,220,150,.28); }
.kk-at { position: absolute; left: 0; top: 0; width: var(--w); height: calc(var(--w) * 1.4); margin: calc(var(--w) * -.7) 0 0 calc(var(--w) * -.5); }
.kk-spot { border-radius: 11% / 8%; border: 2px dashed rgba(255,255,255,.42); transform: translate3d(var(--x), var(--y), 1px); }
.kk-pile { transform: translate3d(var(--x), var(--y), 1px) rotateZ(var(--r, 0deg)); }
.kk-pile > i { position: absolute; display: block; transition: height .4s, transform .4s; }
.kk-pile .g { inset: -2px -5px -5px -2px; border-radius: 8px; background: rgba(0,0,0,.4); }
.kk-pile .s { background: repeating-linear-gradient(0deg, #FFF8EC 0 1.200px, #C9B89E 1.200px 2.200px); }
.kk-pile .s.v { left: 2%; right: 2%; bottom: 0; height: var(--h); transform-origin: 50% 100%; transform: rotateX(-90deg); }
.kk-pile .s.l { top: 2%; bottom: 2%; left: 0; width: var(--h); transform-origin: 0 50%; transform: rotateY(-90deg); background: repeating-linear-gradient(90deg, #E9DCC6 0 1.200px, #A8977E 1.200px 2.200px); }
.kk-pile .s.r { top: 2%; bottom: 2%; right: 0; width: var(--h); transform-origin: 100% 50%; transform: rotateY(90deg); background: repeating-linear-gradient(270deg, #E9DCC6 0 1.200px, #A8977E 1.200px 2.200px); }
.kk-pile .t { inset: 0; transform: translateZ(var(--h)); } .kk-pile svg, .kk-in svg { width: 100%; height: 100%; display: block; }
/* gelegte Karten */
.kk-card { transform: translate3d(var(--x), var(--y), 2px); animation: kk-lay .5s cubic-bezier(.3,.8,.4,1); transition: transform ${FLY}ms cubic-bezier(.45,.05,.55,1) var(--fd, 0ms); }
@keyframes kk-lay { from { transform: translate3d(var(--sx), var(--sy), 90px) rotateZ(-24deg) rotateX(-30deg); } 60% { transform: translate3d(var(--x), var(--y), 34px) rotateZ(4deg); } }
.kk-in { position: absolute; inset: 0; transform-origin: 50% 100%; }
.kk-in > span { position: absolute; inset: 0; border-radius: 11% / 8%; backface-visibility: hidden; -webkit-backface-visibility: hidden; } .kk-in > .f { transform: rotateY(180deg); }
.kk-sh { position: absolute; inset: 3px -4px -5px 2px; border-radius: 10px; background: rgba(0,0,0,.38); transform: translateZ(-1.200px); }
.kk-card.flip .kk-in { animation: kk-flip .62s var(--d) cubic-bezier(.35,.1,.3,1.15) both; }
@keyframes kk-flip { 0% { transform: none; } 45% { transform: translateZ(58px) rotateX(-30deg) rotateY(95deg) scale(1.12); } 100% { transform: translateZ(9px) rotateX(-34deg) rotateY(180deg); } }
.kk-card.win .f { box-shadow: 0 0 0 3.500px #FFC247, 0 0 16px 5px rgba(255,194,71,.6); }
.kk-card.low .f svg { filter: brightness(.55) saturate(.7); }
.kk-card.fly { transform: translate3d(var(--tx), var(--ty), var(--tz)) scale(var(--ts)); } .kk-card.fly .kk-in { animation: kk-back ${FLY}ms var(--fd, 0ms) ease-in-out both; } .kk-card.fly .f { box-shadow: none; } .kk-card.fly .kk-sh { visibility: hidden; }
@keyframes kk-back { from { transform: translateZ(9px) rotateX(-34deg) rotateY(180deg); } 50% { transform: translateZ(46px) rotateX(-20deg) rotateY(270deg); } to { transform: rotateY(360deg); } }
/* Mitspieler */
.kk-seat { position: absolute; left: var(--px); top: var(--py); width: 70px; height: 58px; margin: -31px 0 0 -35px; pointer-events: none; }
.kk-seat .avatar { position: absolute; left: 4px; top: 5px; box-shadow: 0 3px 0 rgba(0,0,0,.4); }
.kk-seat .nm { position: absolute; left: -2px; right: -2px; bottom: 0; text-align: center; font-size: 12px; font-weight: 600; line-height: 16px; border-radius: 8px; padding: 0 4px 1px; background: rgba(3,20,29,.78); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kk-seat .cnt { position: absolute; right: 5px; top: 17px; min-width: 25px; padding: 0 4px; border-radius: 9px; background: #fff; color: #22182E; font-family: var(--display); font-weight: 800; font-size: 16px; line-height: 21px; text-align: center; box-shadow: 0 2px 0 rgba(0,0,0,.4); font-variant-numeric: tabular-nums; animation: kk-pop .35s cubic-bezier(.3,1.6,.5,1); }
.kk-seat .held { position: absolute; left: 9px; top: -9px; width: 22px; height: 20px; } .kk-seat .held i { position: absolute; left: 4px; width: 13px; height: 19px; border-radius: 2.500px; background: #E8623A; border: 1.500px solid #FFF3DC; transform: rotate(-15deg); transform-origin: 50% 120%; } .kk-seat .held i + i { transform: rotate(15deg); }
.kk-seat.out { opacity: .5; filter: grayscale(1); } .kk-seat.out .cnt { font-size: 12px; } .kk-seat.sit { opacity: .55; }
.kk-seat.win .nm { background: #FFC247; color: #3A2000; }
.kk-seat .ok { position: absolute; left: 25px; top: 0; width: 18px; height: 18px; border-radius: 50%; background: #46C98B; color: #06321F; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 0 rgba(0,0,0,.35); animation: kk-pop .25s cubic-bezier(.3,1.6,.5,1); } .kk-seat .ok svg { width: 11px; height: 11px; }
@keyframes kk-pop { from { transform: scale(0); } }
.kk-pot { position: absolute; left: var(--px); top: var(--py); transform: translate(-50%, -50%); padding: 2px 11px 3px; border-radius: 12px; background: rgba(3,20,29,.82); font-family: var(--display); font-weight: 700; font-size: 14px; color: #fff; white-space: nowrap; }
.kk-pot.hot { background: #FFC247; color: #3A2000; box-shadow: 0 3px 0 #B9801C; }
/* Ansage */
.kk-say { min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2px; }
.kk-say b { font-family: var(--display); font-size: 23px; font-weight: 800; line-height: 1.1; } .kk-say span { font-size: 14px; color: var(--muted); text-wrap: balance; }
.kk-say.pop b { animation: kk-pop .35s cubic-bezier(.3,1.5,.5,1); color: var(--accent-2); }
/* Eigener Stapel und Hand */
.kk-bot { position: relative; z-index: 3; height: 222px; display: flex; flex-direction: column; gap: 14px; } .kk-bot.watch { height: 84px; }
.kk-row { flex: none; display: grid; grid-template-columns: 92px minmax(0, 1fr); align-items: center; gap: 6px; min-height: 146px; }
.kk-own { position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.kk-own .stand { position: relative; width: 80px; height: 78px; perspective: 520px; } .kk-own .stand > div { position: absolute; left: 50%; top: 60%; transform-style: preserve-3d; transform: rotateX(50deg) rotateZ(-14deg); } .kk-own .stand * { transform-style: preserve-3d; }
.kk-own b { font-family: var(--display); font-weight: 800; font-size: 34px; line-height: 1; font-variant-numeric: tabular-nums; animation: kk-pop .4s cubic-bezier(.3,1.6,.5,1); } .kk-own small { font-size: 13px; line-height: 1.15; text-align: center; color: var(--muted); }
.kk-own .plus { position: absolute; right: -8px; top: 4px; padding: 1px 9px 2px; border-radius: 12px; background: #FFC247; color: #3A2000; font-family: var(--display); font-weight: 800; font-size: 19px; animation: kk-pop .4s cubic-bezier(.3,1.6,.5,1); box-shadow: 0 3px 0 #B9801C; z-index: 4; }
.kk-hand { display: flex; justify-content: center; align-items: flex-end; gap: 15px; min-height: 146px; perspective: 700px; }
.kk-mine { position: relative; width: 101px; aspect-ratio: 100 / 140; padding: 0; border: 0; background: none; touch-action: none; -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; transform-style: preserve-3d; transition: transform .2s cubic-bezier(.3,1.4,.5,1); }
.kk-mine:nth-child(1) { transform: rotateX(20deg) rotateY(9deg) rotateZ(-3deg); } .kk-mine:nth-child(2) { transform: rotateX(20deg) rotateY(-9deg) rotateZ(3deg); }
.kk-mine * { pointer-events: none; } .kk-mine .kk-in { transform-style: preserve-3d; transform-origin: 50% 50%; animation: kk-draw .62s cubic-bezier(.3,.7,.35,1) backwards; } .kk-mine:nth-child(2) .kk-in { animation-delay: .16s; }
.kk-mine .f { transform: none; box-shadow: 0 1px 0 #E4DACB, 0 2px 0 #CFC3B1, 0 3px 0 #B8AB97, 0 14px 16px rgba(0,0,0,.45); } .kk-mine .b { transform: rotateY(180deg); }
@keyframes kk-draw { from { transform: translate3d(-190px, 26px, 0) rotateX(40deg) rotateY(180deg) scale(.6); } 55% { transform: translate3d(-60px, -34px, 70px) rotateX(10deg) rotateY(96deg) scale(.95); } }
.kk-mine[aria-pressed="true"] { transform: translate3d(0, -9px, 46px) rotateX(4deg); } .kk-mine[aria-pressed="true"] .f { box-shadow: 0 0 0 4px var(--accent), 0 22px 22px rgba(0,0,0,.5); }
.kk-mine.off .f svg { opacity: .38; } .kk-mine.off .f { background: #0B2530; box-shadow: none; } .kk-mine.drag { transition: none; z-index: 9; }
.kk .btn:disabled { transition: none; }
.kk-rules { margin: 0; padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.38; }
.kk-ex { display: flex; justify-content: center; gap: 14px; padding: 4px 0 2px; } .kk-ex svg { width: 74px; display: block; filter: drop-shadow(0 4px 3px rgba(0,0,0,.35)); } .kk-ex svg:first-child { transform: rotate(-6deg); } .kk-ex svg:last-child { transform: rotate(6deg); }
.kk-pills { display: grid; background: var(--bg-2); border-radius: 16px; padding: 4px; gap: 3px; box-shadow: inset 0 2px 0 rgba(0,0,0,.3); }
.kk-pills button { min-height: 46px; border: 0; border-radius: 12px; background: none; font-family: var(--display); font-size: 16px; font-weight: 600; line-height: 1.1; color: var(--muted); }
.kk-pills button[aria-pressed="true"] { background: var(--accent); color: var(--on-accent); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.4), 0 3px 0 var(--accent-edge); }
@media (max-height: 700px) { .kk { gap: 7px; } .kk-bot { height: 184px; gap: 10px; } .kk-row, .kk-hand { min-height: 120px; } .kk-mine { width: 84px; } .kk-own .stand { height: 62px; } .kk-own b { font-size: 28px; } .kk .btn { min-height: 50px; } }
@media (max-height: 600px) { .kk-table { min-height: 232px; } }
@media (prefers-reduced-motion: reduce) { .kk-card, .kk-mine .kk-in { animation: none; } .kk-card.flip .kk-in { animation-duration: .01s; } }
`;
// Platz am Tisch in Tischkoordinaten (Mitte 0/0, vorne = +y). Erster Platz ist immer vorne, dann im Uhrzeigersinn ab links
const mir = (l, mid = []) => [...l, ...mid, ...[...l].reverse().map(([x, y]) => [-x, y])];
const SEATS = { 2: [[0, -214]], 3: mir([[-112, -186]]), 4: mir([[-138, -108]], [[0, -217]]), 5: mir([[-139, 4], [-84, -206]]), 6: mir([[-139, 34], [-130, -150]], [[0, -216]]),
  7: mir([[-139, 74], [-142, -50], [-84, -212]]), 8: mir([[-138, 96], [-143, -22], [-120, -176]], [[0, -218]]) };
const SPOTS = { 2: [[0, -66]], 3: mir([[-86, -34]]), 4: mir([[-84, 36]], [[0, -70]]), 5: mir([[-76, 52], [-45, -72]]), 6: mir([[-76, 66], [-76, -36]], [[0, -86]]),
  7: mir([[-72, 88], [-76, -4], [-40, -90]]), 8: mir([[-66, 98], [-80, 14], [-60, -66]], [[0, -98]]) };
const WIDTH = { 2: 70, 3: 68, 4: 62, 5: 56, 6: 52, 7: 48, 8: 46 }, FRONT = { 2: 106, 3: 106, 4: 112, 5: 108, 6: 112, 7: 112, 8: 116 };
const TILT = 46 * Math.PI / 180;
const proj = (x, y, z = 0) => { const k = 900 / (900 - (y * Math.sin(TILT) + z * Math.cos(TILT))); return [179 + x * k, 172 + (y * Math.cos(TILT) - z * Math.sin(TILT)) * k]; };
const high = (n) => (n > 0 ? Math.min(46, 2 + n * 1.5) : 0);
const pileHtml = (n, w, x, y, r = 0) => `<div class="kk-at kk-pile" style="--w:${w}px;--x:${x}px;--y:${y}px;--r:${r}deg;--h:${high(n)}px"><i class="g"></i><i class="s l"></i><i class="s r"></i><i class="s v"></i><i class="t">${BACK}</i></div>`;
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.500 10 18.500 20 6.500"/></svg>';

export function mount(ctx) {
  css('kk-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-klau')); } catch { return null; } })();
  const defaults = { cards: 8, secs: 20, raise: true, limit: 0, ...(saved || {}) };
  let sel = null, selKey = '', drag = null, dragEnd = 0;              // gewählte Karte in der Hand
  let seen = null, seenAt = 0, stage = 0, stageT = [];   // Aufdecken: 0 dreht um, 1 Ergebnis, 2 wird eingesammelt
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const here = (id) => players.some((p) => p.id === id);
  const order = () => g?.order || [];
  const pile = (id) => g?.piles?.[id] || [], hand = (id) => g?.hand?.[id] || [];
  const count = (id) => pile(id).length + (g?.phase === 'pick' ? hand(id).length : 0);
  const duel = () => g?.duel || [];
  const keyNow = () => `${g?.round}-${g?.stage || 0}`;

  // =========================================================
  // Haupthandy = Spielleitung
  // =========================================================
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'pick') {
      timer.arm(`p${keyNow()}`, g.start + g.settings.secs * 1000 + 700, reveal);
      const need = duel().filter(here);
      if (need.every((id) => g.pick?.[id] != null)) reveal();
    } else if (g.phase === 'reveal') timer.arm(`r${keyNow()}`, g.revealAt + revealMs(Object.keys(g.table).length), afterReveal);
    else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function start() {
    const ids = players.map((p) => p.id).slice(0, 8);
    nextRound(deal(ids, g.settings.cards), 1, { order: ids, out: null, won: null, winner: null });
  }
  function nextRound(piles, round, extra = {}) {
    const left = [];                                    // Karten von Spielern, die gegangen sind, wandern in den Pott
    for (const id of Object.keys(piles)) if (!here(id)) { left.push(...piles[id]); delete piles[id]; }
    const r = openRound(piles, round, g.settings.raise);
    write({ phase: 'pick', round, stage: 0, start: Date.now(), piles: r.piles, hand: r.hand, duel: r.duel, pot: [...left, ...r.pot], pick: null, table: null, win: null, why: null, tie: null, revealAt: null, ...extra });
  }
  function reveal() {
    if (busy || g?.phase !== 'pick') return;
    const r = resolve({ piles: g.piles || {}, hand: g.hand || {}, pick: g.pick, pot: g.pot || [], duel: duel() });
    write({ phase: 'reveal', piles: r.piles, table: r.table, pot: r.pot, win: r.win, why: r.why || null, tie: r.tie || null, hand: null, revealAt: Date.now() });
  }
  function afterReveal() {
    if (busy || g?.phase !== 'reveal') return;
    if (!g.win) {                                       // Stechen
      const d = openDuel(g.piles || {}, g.tie);
      write({ phase: 'pick', stage: (g.stage || 0) + 1, start: Date.now(), piles: d.piles, hand: d.hand, duel: d.duel, pick: null, table: null, tie: null, revealAt: null });
      return;
    }
    const piles = collect(g.piles || {}, g.win, g.pot), out = { ...(g.out || {}) }, won = { ...(g.won || {}), [g.win]: (g.won?.[g.win] || 0) + 1 };
    const alive = order().filter((id) => here(id) && piles[id]?.length);
    for (const id of order()) if (!alive.includes(id) && !out[id]) out[id] = g.round;
    const over = alive.length <= 1 || (g.settings.limit && g.round >= g.settings.limit);
    if (over) {
      const best = [...alive].sort((a, b) => piles[b].length - piles[a].length)[0] || g.win;
      write({ phase: 'final', piles, out, won, winner: best, table: null, pot: null, hand: null, pick: null, revealAt: null });
    } else nextRound(piles, g.round + 1, { out, won });
  }

  // ---------- Computer ----------
  function bot(id, lvl) {
    if (g?.phase !== 'pick' || !duel().includes(id) || g.pick?.[id] != null) return null;
    return { key: `k${keyNow()}`, wait: between(1500, 5500), hurry: humansDone(players, (p) => !duel().includes(p.id) || g.pick?.[p.id] != null),
      run: () => db.set(`${ctx.path}/pick/${id}`, botPick(hand(id), duel().length - 1, (g.pot || []).length, lvl)) };
  }

  // =========================================================
  // Eingaben
  // =========================================================
  const canPick = () => g?.phase === 'pick' && duel().includes(ctx.me) && g.pick?.[ctx.me] == null;
  const lay = (i) => { if (canPick() && hand(ctx.me)[i]) { try { navigator.vibrate?.(15); } catch { /* egal */ } db.set(`${ctx.path}/pick/${ctx.me}`, i); } };
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-klau', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'card' && canPick() && Date.now() - dragEnd > 300) { const i = Number(el.dataset.i); sel = sel === i ? null : i; draw(); }
    if (a === 'lay' && sel != null) lay(sel);
    if (a === 'start') { el.disabled = true; start(); }
    if (a === 'set' && ctx.isHost) setSetting(el.dataset.k, el.dataset.k === 'raise' ? el.dataset.v === '1' : Number(el.dataset.v));
    if (a === 'again') write({ phase: 'setup', settings: g.settings }, true);
    if (a === 'end') ctx.endGame();
  }
  const onInput = (e) => { const k = e.target.dataset.range, o = k && ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = k === 'secs' ? e.target.value + ' s' : e.target.value; };
  const onChange = (e) => { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); };
  // Karte auf den Tisch ziehen
  function down(e) { const el = e.target.closest('.kk-mine'); if (el && canPick()) drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, i: Number(el.dataset.i), on: false }; }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 8) return;
    if (!drag.on) { drag.on = true; drag.el.classList.add('drag'); }
    const up = Math.max(0, Math.min(1, -dy / 170));               // kippt beim Hochziehen in die Tischebene
    drag.el.style.transform = `translate3d(${dx}px,${dy}px,${40 * (1 - up)}px) rotateX(${46 * up}deg) rotateY(${Math.max(-26, Math.min(26, dx / 5))}deg) scale(${1.05 - .3 * up})`;
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; if (!d.on) return;
    dragEnd = Date.now(); d.el.classList.remove('drag'); d.el.style.transform = '';
    if (e.type !== 'pointercancel' && e.clientY - d.y < -80) { sel = d.i; lay(d.i); }
  }

  // =========================================================
  // Darstellung
  // =========================================================
  const plural = (n) => `${n} ${n === 1 ? 'Karte' : 'Karten'}`;
  function vSetup() {
    const s = g.settings, n = players.length;
    const rules = `<div class="card stack" style="gap:13px"><div class="kk-ex">${faceSvg('A|S|x')}${faceSvg('4|H|x')}</div><ul class="kk-rules">
      <li>Du ziehst jede Runde <b>zwei Karten von deinem Stapel</b> und legst eine davon verdeckt.</li>
      <li>Die <b>höchste Karte gewinnt alle gelegten Karten</b>. Ass schlägt alles, die 2 schlägt nichts.</li>
      <li>Also pokern: hoch angreifen oder die schlechte Karte opfern? Die andere kommt zurück unter deinen Stapel.</li>
      <li><b>Neue Karten gibt es nicht.</b> Du spielst nur mit deinen und den geklauten. Ist der Stapel durch, geht es mit denselben Karten weiter.</li>
      <li>Bei Gleichstand gibt es ein Stechen. Wer am Ende <b>alle Karten</b> hat, gewinnt.</li></ul></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    const pills = (k, list, cur) => `<div class="kk-pills" style="grid-template-columns:repeat(${list.length},1fr)">${list.map(([v, l]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
    return `${rules}<div class="card stack" style="gap:16px">${slider(esc, 'cards', 'Karten pro Spieler', s.cards, 4, 26, 1)}${slider(esc, 'secs', 'Zeit zum Überlegen', s.secs, 10, 60, 5, (v) => v + ' s')}</div>
      <div class="stack" style="gap:7px"><span class="label">Einsatz</span>${pills('raise', [[1, 'Steigt mit der Zeit'], [0, 'Bleibt gleich']], s.raise ? 1 : 0)}
        <span class="muted small">${s.raise ? `Alle ${RAISE_EVERY} Runden legt jeder eine verdeckte Karte mehr in den Pott. So wird es zum Schluss spannend.` : 'Es liegt immer nur die gewählte Karte im Pott. Mit vielen Karten kann das sehr lange dauern.'}</span></div>
      <div class="stack" style="gap:7px"><span class="label">Spielende</span>${pills('limit', [[0, 'Einer hat alles'], [10, '10 Runden'], [20, '20 Runden']], s.limit)}
        ${s.limit ? '<span class="muted small">Danach gewinnt, wer die meisten Karten hat.</span>' : ''}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 2 && n <= 8 ? '' : 'disabled'}>${n < 2 ? 'Mindestens 2 Spieler' : n > 8 ? 'Höchstens 8 Spieler' : 'Karten austeilen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  // Reihenfolge am Tisch: ich sitze vorne, die anderen im Kreis
  function round() {
    const ids = order(), k = Math.max(0, ids.indexOf(ctx.me)), n = Math.max(2, ids.length), me = ids.includes(ctx.me) && ctx.isPlayer;
    return { n, me, list: [...ids.slice(k), ...ids.slice(0, k)].map((id, i) => ({ id, seat: i ? SEATS[n][i - 1] : [0, 190], spot: i ? SPOTS[n][i - 1] : [0, FRONT[n]], front: i === 0 && me })) };
  }
  function table() {
    const rev = g.phase === 'reveal', { n, list } = round(), w = WIDTH[n], done = rev && stage >= 1, fly = rev && stage >= 2;
    const inGame = (p) => duel().includes(p.id) && (!rev || g.table?.[p.id]);
    // schwächste Karte zuerst umdrehen, die beste zuletzt
    const asc = rev ? list.filter(inGame).map((p) => p.id).sort((a, b) => rank(g.table[a]) - rank(g.table[b])) : [];
    const best = done ? (g.win ? [g.win] : g.tie || []) : [], pot = (g.pot || []).length, blind = rev ? pot - asc.length : pot;
    const laidN = list.filter((p) => inGame(p) && g.pick?.[p.id] != null).length, total = rev ? pot : pot + laidN;
    const goal = !fly ? null : !g.win ? [0, 0, high(blind) + 4, 44 / w] : (() => { const p = list.find((q) => q.id === g.win); return !p ? [0, 0, 60, .5] : p.front ? [-138, 216, 70, .9] : [p.seat[0] + 17, p.seat[1] - 4, high(count(p.id)) + 4, 27 / w]; })();
    const out = (p) => !here(p.id) || g.out?.[p.id];
    const piles = list.filter((p) => !p.front && !out(p) && pile(p.id).length).map((p) => pileHtml(pile(p.id).length, 27, p.seat[0] + 17, p.seat[1] - 4, 4)).join('');
    const cards = list.filter(inGame).map((p) => {
      const laid = rev || g.pick?.[p.id] != null, k = Math.max(0, asc.indexOf(p.id)), from = p.front ? [30, 300] : p.seat;
      const pos = `--w:${w}px;--x:${p.spot[0]}px;--y:${p.spot[1]}px`;
      return `<div class="kk-hold" data-key="s${keyNow()}${p.id}"><div class="kk-at kk-spot" style="${pos}"></div>${laid ? `<div class="kk-at kk-card ${rev ? 'flip' : ''} ${done ? (best.includes(p.id) ? 'win' : 'low') : ''} ${goal ? 'fly' : ''}" style="${pos};--sx:${from[0]}px;--sy:${from[1]}px;--d:${FLIP0 + k * FLIP}ms${goal ? `;--tx:${goal[0]}px;--ty:${goal[1]}px;--tz:${goal[2] + k * 1.5}px;--ts:${goal[3]};--fd:${k * 25}ms` : ''}">
        <span class="kk-sh"></span><div class="kk-in"><span class="b">${BACK}</span><span class="f">${rev ? faceSvg(g.table[p.id]) : ''}</span></div></div>` : ''}</div>`;
    }).join('');
    const wood = [-30, -24, -18, -12, -7].map((z) => `<div class="kk-disc w" style="transform:translateZ(${z}px)"></div>`).join('');
    const seats = list.filter((p) => !p.front).map((p) => {
      const [x, y] = proj(...p.seat), o = out(p), sit = !o && !duel().includes(p.id), held = g.phase === 'pick' && !o && !sit ? hand(p.id).length - (g.pick?.[p.id] != null ? 1 : 0) : 0;
      return `<div class="kk-seat ${o ? 'out' : sit ? 'sit' : ''} ${done && g.win === p.id ? 'win' : ''}" style="--px:${x.toFixed(1)}px;--py:${y.toFixed(1)}px"><span class="held">${'<i></i>'.repeat(Math.max(0, held))}</span>${A(byId(p.id), 30)}
        <span class="cnt" data-key="c${o ? 'x' : count(p.id)}">${o ? 'raus' : count(p.id)}</span><span class="nm">${p.id === ctx.me ? 'Du' : esc(byId(p.id).name)}</span>${g.phase === 'pick' && g.pick?.[p.id] != null ? `<span class="ok">${CHECK}</span>` : ''}</div>`;
    }).join('');
    const [px, py] = proj(0, 0, high(blind));
    return `<div class="kk-table"><div class="kk-scene"><div class="kk-view"><div class="kk-plane"><div class="kk-disc sh"></div>${wood}<div class="kk-disc w t"></div><div class="kk-disc f" style="transform:translateZ(.6px)"></div>
      <div class="kk-hold">${piles}</div><div class="kk-hold">${blind ? pileHtml(blind, 44, 0, 0, -8) : ''}</div>${cards}</div></div>
      ${seats}<span class="kk-pot ${g.stage || blind ? 'hot' : ''}" style="--px:${px.toFixed(1)}px;--py:${py.toFixed(1)}px">${g.stage && !rev ? `Stechen um ${total}` : total ? `${total} im Pott` : 'Pott'}</span></div></div>`;
  }
  function say() {
    const box = (t, s = '', pop = '') => `<div class="kk-say ${pop ? 'pop' : ''}" data-key="${pop || 'ruhig'}"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div>`;
    if (g.phase === 'reveal') {
      if (stage < 1) return box('Karten umdrehen …');
      const me = g.win === ctx.me, c = g.win && g.table[g.win];
      if (!g.win) return box('Stechen!', `${g.tie.map((id) => (id === ctx.me ? 'Du' : esc(byId(id).name))).join(' gegen ')}, ${plural(g.pot.length)} liegen im Pott`, 'st' + keyNow());
      const sub = g.why === 'suit' ? 'Niemand hat mehr Karten fürs Stechen, die Farbe entscheidet: Kreuz, Pik, Herz, Karo' : g.why === 'last' ? 'Gleichstand, aber nur hier sind noch Karten fürs Stechen da' : `mit ${cardName(c)}`;
      return box(me ? `Du klaust ${plural(g.pot.length)}!` : `${esc(byId(g.win).name)} klaut ${plural(g.pot.length)}`, sub, 'w' + keyNow());
    }
    const wait = duel().filter((id) => here(id) && g.pick?.[id] == null);
    return box(wait.length ? `Warten auf ${wait.slice(0, 2).map((id) => esc(byId(id).name)).join(' und ')}${wait.length > 2 ? ` und noch ${wait.length - 2}` : ''}` : 'Alle haben gelegt');
  }
  // unten: links immer der eigene Stapel mit Anzahl, rechts Hand oder Ansage
  function own() {
    const n = count(ctx.me), h = g.phase === 'pick' ? hand(ctx.me).length : 0, won = g.phase === 'reveal' && stage >= 1 && g.win === ctx.me;
    return `<div class="kk-own"><div class="stand"><div>${n - h > 0 ? pileHtml(n - h, 58, 0, 0) : ''}</div></div>${won ? `<span class="plus">+${g.pot.length}</span>` : ''}<b data-key="n${n}">${n}</b><small>${n === 1 ? 'Karte' : 'Karten'} übrig</small></div>`;
  }
  function bottom() {
    const mineIn = ctx.isPlayer && order().includes(ctx.me), h = hand(ctx.me), mine = g.pick?.[ctx.me];
    if (!mineIn) return `<div class="kk-bot watch">${say()}</div>`;
    if (g.phase === 'reveal' || !h.length) {
      const note = g.out?.[ctx.me] ? 'Du hast keine Karten mehr und schaust zu.' : g.phase === 'pick' ? 'Dieses Stechen läuft ohne dich.' : '';
      return `<div class="kk-bot"><div class="kk-row">${own()}<div>${say()}${note ? `<p class="muted small" style="margin:8px 0 0;text-align:center">${note}</p>` : ''}</div></div></div>`;
    }
    const cards = h.map((c, i) => (mine === i ? '' : `<button class="kk-mine ${mine != null ? 'off' : ''}" data-key="h${keyNow()}${c}" data-a="card" data-i="${i}" aria-pressed="${mine == null && sel === i}" aria-label="${cardName(c)}" ${mine != null ? 'disabled' : ''}><span class="kk-in"><span class="b">${BACK}</span><span class="f">${faceSvg(c)}</span></span></button>`)).join('');
    return `<div class="kk-bot"><div class="kk-row">${own()}<div class="kk-hand">${cards}</div></div>
      ${mine == null ? `<button class="btn" data-a="lay" ${sel == null ? 'disabled' : ''}>${sel == null ? 'Antippen oder hochziehen' : `${cardName(h[sel])} legen`}</button>` : say()}</div>`;
  }
  function vPlay() {
    const stake = stakeOf(g.round, g.settings.raise);
    return `<div class="kk-head"><span>Runde ${g.round}${g.settings.limit ? ` von ${g.settings.limit}` : ''}</span><span>${stake ? `Einsatz: <b>${stake} verdeckt + 1</b>` : g.settings.raise ? `Einsatz steigt in Runde ${Math.ceil(g.round / RAISE_EVERY) * RAISE_EVERY + 1}` : ''}</span></div>
      <div data-key="bar${g.phase}${keyNow()}" data-keep>${g.phase === 'pick' ? barHtml(g.start, g.settings.secs) : '<div class="k-time" style="opacity:0"></div>'}</div>
      ${table()}${bottom()}`;
  }
  function vFinal() {
    const list = [...order()].sort((a, b) => (b === g.winner) - (a === g.winner) || pile(b).length - pile(a).length || (g.out?.[b] || 0) - (g.out?.[a] || 0));
    const all = pile(g.winner).length === order().reduce((a, id) => a + pile(id).length, 0);
    return `<div class="k-center" style="padding:12px 0">${CROWN}<h1>${g.winner === ctx.me ? 'Du gewinnst!' : `${esc(byId(g.winner).name)} gewinnt!`}</h1>
        <p class="muted" style="margin:0">${all ? `Alle ${pile(g.winner).length} Karten nach ${g.round} Runden` : `${plural(pile(g.winner).length)} nach ${g.round} Runden`}</p></div>
      <div class="card k-rank">${list.map((id, i) => `<div class="k-row ${i === 0 ? 'first' : ''}"><span class="pos">${i + 1}.</span>${A(byId(id))}<span class="nm">${esc(byId(id).name)}${id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}<br><span class="muted small">${g.won?.[id] || 0}-mal geklaut${g.out?.[id] ? `, raus in Runde ${g.out[id]}` : ''}</span></span><b class="pts">${pile(id).length}</b></div>`).join('')}</div>
      <div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  // Aufdecken läuft auf jedem Handy nach der eigenen Uhr
  function stages() {
    const k = g?.phase === 'reveal' ? `${keyNow()}-${g.revealAt}` : null;
    if (k === seen) return;
    seen = k; stage = 0; stageT.forEach(clearTimeout); stageT = [];
    if (!k) return;
    const n = Object.keys(g.table).length;
    stageT = [setTimeout(() => { stage = 1; draw(); }, flipped(n)), setTimeout(() => { stage = 2; draw(); }, flipped(n) + READ - 60)];
  }
  // Szene hat feste Maße und wird auf den freien Platz skaliert
  function fit() {
    const t = ctx.root.querySelector('.kk-table'); if (!t) return;
    ctx.root.style.setProperty('--kk-s', Math.min(1.5, t.clientWidth / 358, t.clientHeight / 340).toFixed(3));
  }

  function draw() {
    if (gone) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    if (selKey !== `${g.phase}${keyNow()}`) { selKey = `${g.phase}${keyNow()}`; sel = g.phase === 'pick' && hand(ctx.me).length === 1 ? 0 : null; drag = null; }
    stages();
    morph(ctx.root, `<div class="kk">${{ setup: vSetup, pick: vPlay, reveal: vPlay, final: vFinal }[g.phase]()}</div>`);
    fit();
  }

  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange); ctx.root.addEventListener('pointerdown', down);
  addEventListener('resize', fit); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const stop = db.listen(ctx.path, (v) => { g = v; if (ctx.isHost) hostLogic(); draw(); });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      gone = true; stop(); timer.clear(); stageT.forEach(clearTimeout);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange); ctx.root.removeEventListener('pointerdown', down);
      ctx.root.style.removeProperty('--kk-s'); removeEventListener('resize', fit); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    }
  };
}
