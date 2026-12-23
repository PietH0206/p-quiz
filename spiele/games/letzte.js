// ------------------------------------------------------------
// LETZTE KARTE (2–10 Spieler) – das bekannte Ablegespiel mit Rot, Grün, Blau, Gelb
// Regeln: letzte-regeln.js · Tisch: tisch.js
// Das Haupthandy führt den Spielstand. Spieler schicken ihren Zug nach act/<id> = { no, t, card, wish, say }
// (no = Nummer des Spielstands, veraltete Züge verfallen) und Rufe nach call/<id> = { t: 'say' | 'catch', who }.
// Ablauf: setup → play → reveal (Rundenende) → play … → final
// ------------------------------------------------------------
import { css, avatar, slider, hostTimer, morph, barHtml, ranking, winnersTitle, pick, CROWN } from './kit.js';
import { SEATS, proj, pileHtml, TABLE, fit as fitTable } from './tisch.js';
import { between } from '../js/bots.js';
import { COLORS, col, val, wild, sum, deal, fits, options, play, draw as drawCards, pass, sayIt, caught, leave, botMove } from './letzte-regeln.js';

const HEX = { r: ['#EE4540', '#B8201F', '#FF7A6E'], g: ['#25A85A', '#0F7238', '#5ED28A'], b: ['#2F7DEB', '#1650AE', '#74ACFF'], y: ['#FFC21F', '#CF8B00', '#FFE07A'], x: ['#2B2333', '#120C18', '#463A52'] };
const COLOR = { r: 'Rot', g: 'Grün', b: 'Blau', y: 'Gelb' }, ADJ = { r: 'Rote', g: 'Grüne', b: 'Blaue', y: 'Gelbe' };
const SIGN = { s: 'Aussetzen', t: 'Richtungswechsel' };
const nameOf = (c) => (val(c) === 'w' ? 'Farbwahl' : val(c) === 'w4' ? '+4' : SIGN[val(c)] ? `${SIGN[val(c)]} in ${COLOR[col(c)]}` : `${ADJ[col(c)]} ${val(c)}`);

// ---------- Karten: jede Farbe hat zusätzlich eine eigene Form (auch ohne Farbsehen lesbar) ----------
const FORM = { r: '<circle r="10"/>', g: '<path d="M0-11 11.500 9H-11.500Z" stroke-linejoin="round"/>', b: '<rect x="-9.500" y="-9.500" width="19" height="19" rx="2.500"/>', y: '<path d="M0-12.500 12.500 0 0 12.500-12.500 0Z"/>' };
const form = (f, x, y, k, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})" ${extra}>${FORM[f]}</g>`;
const STOP = (x, y, k, w) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${w}" stroke-width="6.500"><circle r="17"/><path d="M-12 12 12-12"/></g>`;
const TURN = (x, y, k, w) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(45)" fill="${w}"><path d="M-14-20H-5V6H1L-9.500 20-20 6H-14Z"/><path d="M14 20H5V-6H-1L9.500-20 20-6H14Z"/></g>`;
const faces = new Map();
function face(c) {
  const f = col(c), v = val(c), key = f + v; if (faces.has(key)) return faces.get(key);
  const [a, b, l] = HEX[f], id = 'lk' + key.replace('+', 'p');
  const txt = (t, x, y, s, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-weight="800" ${extra}>${t}</text>`;
  const corner = f === 'x' ? (v === 'w4' ? txt('+4', 20, 28, 22) : `<g transform="translate(18 20)">${['r', 'g', 'b', 'y'].map((q, i) => `<g fill="${HEX[q][0]}">${form(q, i % 2 ? 6 : -6, i < 2 ? -6 : 6, .5)}</g>`).join('')}</g>`)
    : v === 's' ? STOP(18, 20, .46, '#fff') : v === 't' ? TURN(18, 20, .5, '#fff') : txt(v, v === '+2' ? 19 : 16, 29, v === '+2' ? 22 : 26);
  const mark = f === 'x' ? '' : form(f, v === '+2' ? 18 : 16, 42, .52, 'fill="#fff" fill-opacity=".9"');
  const big = (t, s, y) => `<g transform="translate(50 ${y})">${txt(t, 3, 4, s, `fill="${b}" stroke="${b}" stroke-width="5" stroke-linejoin="round"`)}${txt(t, 0, 0, s, `stroke="${b}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"`)}</g>`;
  let mid;
  if (f === 'x') mid = `<g>${['r', 'g', 'b', 'y'].map((q, i) => `<g transform="translate(${i % 2 ? 69 : 31} ${i < 2 ? 51 : 89})"><rect x="-18" y="-18" width="36" height="36" rx="8" fill="${HEX[q][1]}" transform="translate(0 3)"/><rect x="-18" y="-18" width="36" height="36" rx="8" fill="${HEX[q][0]}"/><g fill="${HEX[q][2]}">${form(q, 0, 0, 1.05)}</g></g>`).join('')}</g>${v === 'w4' ? `<g transform="translate(50 88)">${txt('+4', 0, 0, 52, 'stroke="#120C18" stroke-width="11" paint-order="stroke" stroke-linejoin="round"')}</g>` : ''}`;
  else mid = `${form(f, 50, f === 'g' ? 76 : 70, 3.7, `fill="${l}" fill-opacity=".55"`)}${v === 's' ? STOP(52, 73, 1.35, b) + STOP(50, 70, 1.35, '#fff') : v === 't' ? TURN(52, 73, 1.35, b) + TURN(50, 70, 1.35, '#fff') : big(v, v === '+2' ? 52 : 70, v === '+2' ? 88 : 94)}${/^[69]$/.test(v) ? '<path d="M36 105H64" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' : ''}`;
  const out = `<svg viewBox="0 0 100 140" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="140" rx="12" fill="#FFFDF8"/><rect x="4.500" y="4.500" width="91" height="131" rx="8.500" fill="url(#${id})"/><path d="M13 4.500H87Q95.500 4.500 95.500 13V40Q50 26 4.500 62V13Q4.500 4.500 13 4.500Z" fill="#fff" opacity=".13"/><g fill="#fff" font-family="Gabarito, system-ui, sans-serif">${mid}${corner}${mark}<g transform="rotate(180 50 70)">${corner}${mark}</g></g></svg>`;
  faces.set(key, out); return out;
}
const BACK = `<svg viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" rx="12" fill="#FFFDF8"/><rect x="4.500" y="4.500" width="91" height="131" rx="8.500" fill="#3B2A5C"/><path d="M4.500 100 95.500 40V127Q95.500 135.500 87 135.500H13Q4.500 135.500 4.500 127Z" fill="#2A1C45"/>${[['r', 50, 38], ['g', 50, 103], ['b', 27, 70], ['y', 73, 70]].map(([f, x, y]) => `<g fill="${HEX[f][0]}">${form(f, x, y, 1.25)}</g>`).join('')}</svg>`;
const HAND = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11M12 20h.01"/></svg>';

const CSS = `
.lk { --felt-a: #6A55A3; --felt-b: #43337A; --felt-c: #21163F; display: flex; flex-direction: column; gap: 10px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.lk-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-family: var(--display); font-weight: 600; font-size: 16px; color: var(--muted); }
/* Farbring auf dem Filz: zeigt Farbe und Richtung */
.lk-ring { position: absolute; left: -106px; top: -72px; width: 212px; height: 212px; color: var(--c); transform: translateZ(1px); }
.lk-ring::before { content: ''; position: absolute; inset: 14px; border-radius: 50%; background: radial-gradient(closest-side, var(--c), transparent); opacity: .42; transition: background .3s; }
.lk-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; animation: lk-spin 16s linear infinite; } .lk-ring > span { position: absolute; inset: 0; transform: scaleX(var(--m)); animation: lk-flip .6s cubic-bezier(.4,0,.3,1.2); }   /* gespiegelt dreht sich der Ring von selbst andersherum */
@keyframes lk-flip { from { transform: scaleX(calc(var(--m) * -1)); } }
@keyframes lk-spin { to { transform: rotate(360deg); } }
.lk-on { position: absolute; inset: 0; border-radius: 12% / 8.500%; box-shadow: 0 3px 5px rgba(0,0,0,.4); }
.lk-c { transform: translate3d(var(--x), var(--y), var(--z)) rotateZ(var(--r)); } .lk-c svg, .lk-fly svg { width: 100%; height: 100%; display: block; }
.lk-c > .n { position: absolute; inset: 0; }
.lk-c.lay { animation: lk-lay .52s cubic-bezier(.25,.7,.35,1); } .lk-c.lay > .n { animation: lk-turn .52s cubic-bezier(.3,.5,.4,1); }
@keyframes lk-lay { from { transform: translate3d(var(--sx), var(--sy), 40px) rotateZ(calc(var(--r) - 80deg)) scale(.62); } 55% { transform: translate3d(calc((var(--sx) + var(--x)) / 2), calc((var(--sy) + var(--y)) / 2), 95px) rotateZ(calc(var(--r) - 25deg)) scale(1.05); } }
@keyframes lk-turn { from { transform: rotateY(var(--flip)); } }
.lk-c .bk { position: absolute; inset: 0; transform: rotateY(180deg) translateZ(.6px); backface-visibility: hidden; -webkit-backface-visibility: hidden; } .lk-c .fr { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.lk-fly { transform: translate3d(-52px, 34px, 40px) scale(1); animation: lk-fly .55s var(--d) cubic-bezier(.4,.1,.5,1) both; }
@keyframes lk-fly { 0% { visibility: visible; } 45% { transform: translate3d(calc((var(--sx) - 52px) / 2), calc((var(--sy) + 34px) / 2), 100px) rotateZ(60deg) scale(.9); } 99% { visibility: visible; } 100% { transform: translate3d(var(--sx), var(--sy), 20px) rotateZ(150deg) scale(.42); visibility: hidden; } }
.lk-deck { position: absolute; left: 84px; top: 140px; width: 82px; height: 92px; background: none; border: 0; padding: 0; border-radius: 14px; -webkit-tap-highlight-color: transparent; } .lk-deck.can { animation: lk-glow 1.1s ease-in-out infinite alternate; }
@keyframes lk-glow { to { box-shadow: 0 0 0 4px rgba(255,255,255,.55), 0 0 22px rgba(255,255,255,.5); } }
.lk-col { background: var(--c); color: var(--ct); box-shadow: 0 3px 0 rgba(0,0,0,.35); display: inline-flex; align-items: center; gap: 6px; } .lk-col svg { width: 14px; height: 14px; }
.lk-pend { position: absolute; left: var(--px); top: var(--py); min-width: 50px; margin: -21px 0 0 -25px; height: 42px; padding: 0 9px; border-radius: 21px; background: #fff; color: #B8201F; font-family: var(--display); font-weight: 800; font-size: 26px; line-height: 41px; text-align: center; box-shadow: 0 0 0 4px #EE4540, 0 6px 0 3px #8E1514; animation: kk-pop .35s cubic-bezier(.3,1.7,.5,1); }
/* Mitspieler */
.kk-seat.now .avatar { box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--accent), 0 0 18px 6px var(--accent); } .kk-seat.now .nm { background: var(--accent); color: var(--on-accent); }
.lk .kk-seat .cnt { right: 0; top: 19px; }
.lk-fan { position: absolute; right: 9px; top: 6px; width: 20px; height: 30px; } .lk-fan i { position: absolute; left: 3px; top: 0; width: 16px; height: 23px; border-radius: 3px; background: #4B3674; border: 1.500px solid #FFFDF8; transform-origin: 50% 130%; transform: rotate(var(--a)); }
.lk-one { position: absolute; left: 50%; top: -13px; transform: translateX(-50%); padding: 0 7px 1px; border-radius: 9px; background: #FFC21F; color: #3A2000; font-family: var(--display); font-weight: 800; font-size: 12px; line-height: 17px; white-space: nowrap; animation: kk-pop .3s cubic-bezier(.3,1.7,.5,1); }
.lk-fx { position: absolute; left: var(--px); top: var(--py); padding: 4px 13px 6px; border-radius: 15px; background: #fff; color: #22182E; font-family: var(--display); font-weight: 800; font-size: 19px; white-space: nowrap; box-shadow: 0 4px 0 rgba(0,0,0,.35); transform: translate(var(--tx, -50%), -50%); animation: lk-fx 1.9s both; pointer-events: none; z-index: 5; } .lk-fx.bad { background: #EE4540; color: #fff; }
@keyframes lk-fx { 0% { opacity: 0; scale: .3; } 12% { opacity: 1; scale: 1.15; } 20% { scale: 1; } 80% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 -18px; } }
/* unten: Ansage, Hand, Knöpfe */
.lk-say { display: flex; align-items: center; gap: 10px; min-height: 48px; } .lk-say > div { flex: 1; min-width: 0; } .lk-say b { display: block; font-family: var(--display); font-weight: 800; font-size: 21px; line-height: 1.12; } .lk-say.me b { color: var(--accent-2); } .lk-say small { display: block; font-size: 14px; line-height: 1.25; color: var(--muted); }
.lk-call { flex: none; min-height: 48px; padding: 0 17px 2px; border: 0; border-radius: 24px; background: linear-gradient(#FFD75E, #FFB90F); color: #3A2000; font-family: var(--display); font-weight: 800; font-size: 17px; box-shadow: inset 0 1.500px 0 rgba(255,255,255,.7), 0 4px 0 #B97A00; } .lk-call:active { transform: translateY(3px); box-shadow: 0 1px 0 #B97A00; }
.lk-call[aria-pressed="true"] { background: #46C98B; color: #06321F; box-shadow: 0 2px 0 #1C7A4E; } .lk-call.catch { background: linear-gradient(#FF6B62, #E53933); color: #fff; box-shadow: inset 0 1.500px 0 rgba(255,255,255,.4), 0 4px 0 #8E1514; animation: lk-shake .5s 2; }
@keyframes lk-shake { 25% { transform: rotate(-4deg) scale(1.05); } 75% { transform: rotate(4deg) scale(1.05); } }
.lk-hand { position: relative; z-index: 3; margin-top: 10px; perspective: 900px; } 
.lk-card { position: absolute; width: var(--cw); aspect-ratio: 100 / 140; padding: 0; border: 0; border-radius: 12% / 8.500%; background: none; touch-action: none; -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; transform: rotateX(14deg) rotateZ(var(--r)); transform-origin: 50% 100%; transition: transform .18s cubic-bezier(.3,1.4,.5,1), left .25s, top .25s; box-shadow: 0 1px 0 #D9CFC0, 0 2px 0 #B8AB97, 0 0 0 .5px rgba(0,0,0,.25), -3px 5px 9px rgba(0,0,0,.4); }
.lk-card * { pointer-events: none; } .lk-card svg { width: 100%; height: 100%; display: block; border-radius: inherit; }
.lk-hand.turn .lk-card:not(.can) svg { filter: brightness(.45) saturate(.75); } .lk-card.can { transform: translateY(-9px) rotateX(10deg) rotateZ(var(--r)); }
.lk-card[aria-pressed="true"] { transform: translate3d(0, -24px, 40px) rotateZ(0) !important; box-shadow: 0 0 0 4px var(--accent), 0 18px 20px rgba(0,0,0,.5); z-index: 40 !important; }
.lk-card.new { animation: lk-new .55s var(--d, 0ms) cubic-bezier(.3,.7,.35,1) backwards; } @keyframes lk-new { from { transform: translate3d(-40px, -260px, 0) rotateX(46deg) rotateY(160deg) scale(.6); opacity: 0; } 30% { opacity: 1; } }
.lk-card.drag { transition: none; z-index: 50 !important; }
.lk-acts { display: grid; grid-template-columns: 1fr 1.35fr; gap: 10px; min-height: 60px; align-items: start; } .lk-acts .btn { margin: 0; padding-left: 8px; padding-right: 8px; } .lk-acts .btn:disabled { transition: none; }
.lk-wish { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; } .lk-wish button { min-height: 56px; border: 0; border-radius: 16px; background: var(--c); color: var(--ct); font-family: var(--display); font-weight: 800; font-size: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; box-shadow: inset 0 1.500px 0 rgba(255,255,255,.4), 0 4px 0 var(--ce); } .lk-wish svg { width: 20px; height: 20px; } .lk-wish button:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--ce); }
.lk-rules { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.38; }
.lk-ex { display: flex; justify-content: center; padding: 6px 0 8px; } .lk-ex svg { width: 66px; margin: 0 -6px; filter: drop-shadow(0 4px 3px rgba(0,0,0,.35)); }
.lk-pills { display: grid; background: var(--bg-2); border-radius: 16px; padding: 4px; gap: 3px; box-shadow: inset 0 2px 0 rgba(0,0,0,.3); }
.lk-pills button { min-height: 46px; border: 0; border-radius: 12px; background: none; font-family: var(--display); font-size: 16px; font-weight: 600; line-height: 1.1; color: var(--muted); }
.lk-pills button[aria-pressed="true"] { background: var(--accent); color: var(--on-accent); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.4), 0 3px 0 var(--accent-edge); }
.lk-rest { display: flex; align-items: center; gap: 10px; } .lk-rest .nm { width: 84px; flex: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; font-size: 15px; } .lk-rest .cs { flex: 1; min-width: 0; display: flex; padding-right: 26px; } .lk-rest .cs span { flex: 0 1 25px; min-width: 0; } .lk-rest .cs svg { width: 34px; display: block; filter: drop-shadow(-1px 1px 1px rgba(0,0,0,.4)); } .lk-rest b { font-family: var(--display); font-size: 17px; }
@media (max-height: 700px) { .lk { gap: 7px; } .lk-say { min-height: 42px; } .lk-say b { font-size: 18px; } .lk-say small { font-size: 13px; } .lk-call { min-height: 42px; } .lk .kk-table { min-height: 226px; } .lk-acts { min-height: 54px; } .lk .btn { min-height: 50px; } }
@media (max-height: 600px) { .lk .kk-table { min-height: 200px; } }
@media (prefers-reduced-motion: reduce) { .lk-ring svg, .lk-c.lay, .lk-c.lay > .n, .lk-card.new, .lk-fly, .lk-call.catch { animation-duration: .01s; } }
`;
// Pfeile entlang des Rings (im Uhrzeigersinn), gespiegelt für die Gegenrichtung
const RING = (() => {
  const R = 94, at = (a, r = R) => [r * Math.sin(a), -r * Math.cos(a)].map((v) => v.toFixed(1)).join(' '), a0 = -.62, a1 = .42;      // Winkel ab oben, im Uhrzeigersinn
  const one = `<path d="M${at(a0)}A${R} ${R} 0 0 1 ${at(a1)}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M${at(a1 - .03, R - 13)}L${at(a1 + .27)}L${at(a1 - .03, R + 9)}Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>`;
  return `<svg viewBox="-106 -106 212 212" aria-hidden="true">${[0, 90, 180, 270].map((w) => `<g transform="rotate(${w})">${one}</g>`).join('')}</svg>`;
})();
const ink = (f) => (f === 'y' ? '#3A2000' : '#fff');
const cvars = (f) => `--c:${HEX[f][0]};--ce:${HEX[f][1]};--ct:${ink(f)}`;
const mini = (f) => `<svg viewBox="-13 -13 26 26" fill="${ink(f)}" aria-hidden="true">${FORM[f]}</svg>`;
const hash = (c) => { let h = 7; for (const x of c) h = (h * 31 + x.charCodeAt(0)) % 9973; return h; };
const sorted = (h) => [...h].sort((a, b) => 'rygbx'.indexOf(col(a)) - 'rygbx'.indexOf(col(b)) || val(a).localeCompare(val(b)) || (a < b ? -1 : 1));

export function mount(ctx) {
  css('lk-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false, wrote = 0;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-letzte')); } catch { return null; } })();
  const defaults = { cards: 7, secs: 25, until: false, rounds: 1, ...(saved || {}) };
  let sel = null, say = false, sent = -1, turnKey = '', drag = null, dragEnd = 0;
  let known = null, fresh = new Map();                  // Handkarten, die gerade dazugekommen sind
  let holdUntil = 0;                                    // Rundenende: Tisch noch kurz zeigen
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const nm = (id) => (id === ctx.me ? 'Du' : esc(byId(id).name));
  const here = (id) => players.some((p) => p.id === id);
  const hand = (id) => g?.hands?.[id] || [];
  const mine = () => ctx.isPlayer && (g?.order || []).includes(ctx.me);
  const myTurn = () => g?.phase === 'play' && g.turn === ctx.me && mine();
  const can = () => (myTurn() && sent !== g.no ? options(g, ctx.me) : []);

  // =========================================================
  // Haupthandy = Spielleitung
  // =========================================================
  function hostLogic() {
    if (busy || (g?.no || 0) < wrote) return;               // eigener Schreibvorgang noch nicht zurück
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase !== 'play') { timer.clear(); return; }
    const away = g.order.find((id) => !here(id));
    if (away) { const s = leave(g, away); if (s.order.length < 2) finish({ ...s, winner: s.order[0] }); else commit(s); return; }
    for (const [id, c] of Object.entries(g.call || {})) {         // „Letzte Karte!“ und „Erwischt!“
      const s = c.t === 'say' ? sayIt(g, id) : caught(g, id, c.who);
      if (s) { write({ order: s.order, deck: s.deck, pile: s.pile, hands: s.hands, said: s.said, open: s.open, last: s.last, no: g.no + 1, call: null, act: null }); return; }
    }
    if (g.call) { write({ call: null }); return; }
    const a = g.act?.[g.turn];
    if (a && a.no === g.no) {
      const s = a.t === 'play' ? play(g, g.turn, a.card, a.wish, a.say) : a.t === 'draw' ? drawCards(g, g.turn, g.settings.until) : pass(g, g.turn);
      if (s) { if (s.winner) finish(s); else commit(s); return; }
      write({ act: null }); return;
    }
    const off = players.find((p) => p.id === g.turn)?.online === false;         // Handy weg: nicht die ganze Bedenkzeit warten
    timer.arm(`z${g.since}${off}`, g.since + (off ? Math.min(4000, g.settings.secs * 1000) : g.settings.secs * 1000 + 700), () => {         // Zeit um: ziehen und weiter
      if (busy || g?.phase !== 'play') return;
      let s = g.drawn || g.took ? pass(g, g.turn) : drawCards(g, g.turn, g.settings.until);
      if (s?.drawn || s?.took) s = { ...pass(s, s.turn), last: s.last };
      if (s) commit(s);
    });
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); if (set) wrote = 0; if (u.no) wrote = u.no; } finally { busy = false; if (ctx.isHost && !gone) hostLogic(); }
  }
  const FIELDS = ['order', 'turn', 'dir', 'deck', 'pile', 'color', 'pend', 'drawn', 'took', 'hands', 'said', 'open', 'last'];
  const only = (s) => Object.fromEntries(FIELDS.map((k) => [k, s[k] ?? null]));
  const commit = (s) => write({ ...only(s), no: (g.no || 0) + 1, since: Date.now(), act: null, call: null });
  function startRound(round, extra = {}) {
    const ids = round === 1 ? players.map((p) => p.id).slice(0, 10) : [...(g.order || []).filter(here), ...players.map((p) => p.id).filter((id) => !(g.order || []).includes(id))].slice(0, 10);
    const s = deal(ids, g.settings.cards, round > 1 && ids.includes(g.winner) ? g.winner : pick(ids));
    write({ phase: 'play', ...only(s), round, no: (g.no || 0) + 1, since: Date.now() + 1200, act: null, call: null, winner: null, gains: null, ...extra });
  }
  function finish(s) {
    const pts = s.order.reduce((a, id) => a + (id === s.winner ? 0 : sum(s.hands[id])), 0), scores = { ...(g.scores || {}) };
    for (const id of s.order) scores[id] = (scores[id] || 0) + (id === s.winner ? pts : 0);
    const wins = { ...(g.wins || {}), [s.winner]: (g.wins?.[s.winner] || 0) + 1 };
    write({ ...only(s), phase: g.round >= g.settings.rounds || s.order.length < 2 ? 'final' : 'reveal', winner: s.winner, gains: { [s.winner]: pts }, scores, wins, no: g.no + 1, act: null, call: null });
  }

  // ---------- Computer ----------
  const watch = new Map();
  function bot(id, lvl) {
    if (g?.phase !== 'play' || !g.order.includes(id)) return null;
    if (g.open && g.open !== id) {                                 // passt jemand nicht auf?
      const k = `${g.no}${id}`; if (!watch.has(k)) { watch.clear(); watch.set(k, Math.random() < [.12, .35, .65][lvl]); }
      if (watch.get(k)) return { key: 'f' + g.no, wait: between(1800, 3400), run: () => db.set(`${ctx.path}/call/${id}`, { t: 'catch', who: g.open }) };
    }
    if (g.turn !== id) return null;
    return { key: `z${g.no}`, wait: g.drawn ? between(700, 1300) : g.took ? between(1500, 2300) : between(1300, 2700) + (g.open ? 1300 : 0) + Math.max(0, g.since - Date.now()), run: () => {
      const a = botMove(g, id, lvl);
      return db.set(`${ctx.path}/act/${id}`, { no: g.no, ...a, wish: a.wish || null, say: hand(id).length === 2 && Math.random() < [.75, .9, .98][lvl] });
    } };
  }

  // =========================================================
  // Eingaben
  // =========================================================
  function act(a) {
    if (!myTurn() || sent === g.no) return;
    sent = g.no; try { navigator.vibrate?.(12); } catch { /* egal */ }
    db.set(`${ctx.path}/act/${ctx.me}`, { no: g.no, say, ...a }); sel = null; draw();
    setTimeout(() => { if (!gone && sent === g?.no) { sent = -1; draw(); } }, 4000);      // kam nicht an: nochmal erlauben
  }
  function lay(c) { if (!can().includes(c)) return; if (wild(c)) { sel = c; draw(); } else act({ t: 'play', card: c }); }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-letzte', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a, c = el.dataset.c;
    if (a === 'card' && Date.now() - dragEnd > 300 && can().includes(c)) { if (sel === c && !wild(c)) lay(c); else { sel = sel === c ? null : c; draw(); } }
    if (a === 'lay' && sel) lay(sel);
    if (a === 'wish' && sel) act({ t: 'play', card: sel, wish: el.dataset.f });
    if (a === 'draw') act({ t: 'draw' });
    if (a === 'pass') act({ t: 'pass' });
    if (a === 'say') { if (g.open === ctx.me) db.set(`${ctx.path}/call/${ctx.me}`, { t: 'say' }); else { say = !say; draw(); } }
    if (a === 'catch' && g.open) db.set(`${ctx.path}/call/${ctx.me}`, { t: 'catch', who: g.open });
    if (a === 'start') { el.disabled = true; startRound(1, { scores: null, wins: null }); }
    if (a === 'next') { el.disabled = true; startRound(g.round + 1); }
    if (a === 'set' && ctx.isHost) setSetting(el.dataset.k, el.dataset.k === 'until' ? el.dataset.v === '1' : Number(el.dataset.v));
    if (a === 'again') write({ phase: 'setup', settings: g.settings }, true);
    if (a === 'end') ctx.endGame();
  }
  const fmt = { secs: (v) => v + ' s' };
  const onInput = (e) => { const k = e.target.dataset.range, o = k && ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = (fmt[k] || String)(e.target.value); };
  const onChange = (e) => { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); };
  function down(e) { const el = e.target.closest('.lk-card'); if (el && can().includes(el.dataset.c)) drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, c: el.dataset.c, on: false }; }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 9) return;
    if (!drag.on) { drag.on = true; drag.el.classList.add('drag'); }
    const up = Math.max(0, Math.min(1, -dy / 200));
    drag.el.style.setProperty('transform', `translate3d(${dx}px,${dy}px,${40 * (1 - up)}px) rotateX(${46 * up}deg) rotateY(${Math.max(-26, Math.min(26, dx / 5))}deg) scale(${1.1 - .3 * up})`, 'important');
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; if (!d.on) return;
    dragEnd = Date.now(); d.el.classList.remove('drag'); d.el.style.removeProperty('transform');
    if (e.type !== 'pointercancel' && e.clientY - d.y < -70) lay(d.c); else draw();
  }

  // =========================================================
  // Darstellung
  // =========================================================
  const plural = (n) => `${n} ${n === 1 ? 'Karte' : 'Karten'}`;
  function vSetup() {
    const s = g.settings, n = players.length;
    const rules = `<div class="card stack" style="gap:12px"><div class="lk-ex">${['r|7', 'g|t', 'b|+2', 'y|s', 'x|w4'].map((c) => face(c)).join('')}</div><ul class="lk-rules">
      <li>Lege reihum eine Karte mit <b>gleicher Farbe oder gleichem Zeichen</b>. Passt nichts, ziehst du eine. Passt die, darfst du sie gleich legen.</li>
      <li><b>+2 auf +2</b> und <b>+4 auf +2 oder +4</b> gehen, <b>+2 auf +4 nicht</b>. Wer nichts drauflegt, nimmt alles und darf danach noch eine passende Karte legen.</li>
      <li>Schwarze Karten passen immer, du wünschst dir die Farbe.</li>
      <li>Bevor du deine vorletzte Karte legst, drück <b>„Letzte Karte!“</b>. Wer es vergisst und erwischt wird, zieht 2.</li></ul></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    const pills = (k, list, cur) => `<div class="lk-pills" style="grid-template-columns:repeat(${list.length},1fr)">${list.map(([v, l]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
    return `${rules}<div class="card stack" style="gap:16px">${slider(esc, 'cards', 'Karten am Anfang', s.cards, 3, 10, 1)}${slider(esc, 'secs', 'Zeit pro Zug', s.secs, 10, 60, 5, fmt.secs)}</div>
      <div class="stack" style="gap:7px"><span class="label">Wenn nichts passt</span>${pills('until', [[0, 'Eine ziehen'], [1, 'Ziehen, bis es passt']], s.until ? 1 : 0)}</div>
      <div class="stack" style="gap:7px"><span class="label">Runden</span>${pills('rounds', [[1, '1'], [3, '3'], [5, '5'], [10, '10']], s.rounds)}
        ${s.rounds > 1 ? '<span class="muted small">Wer eine Runde gewinnt, bekommt die Punkte aller Karten, die die anderen noch haben.</span>' : ''}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 2 && n <= 10 ? '' : 'disabled'}>${n < 2 ? 'Mindestens 2 Spieler' : n > 10 ? 'Höchstens 10 Spieler' : 'Karten austeilen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  // Ich sitze vorne, die anderen in Zugrichtung (Uhrzeigersinn) im Kreis
  function around() {
    const ids = g.order, k = Math.max(0, ids.indexOf(ctx.me)), n = Math.max(2, ids.length);
    return [...ids.slice(k), ...ids.slice(0, k)].map((id, i) => ({ id, seat: i ? SEATS[n][i - 1] : [0, 182], front: i === 0 && mine() }));
  }
  function table() {
    const list = around(), live = g.phase === 'play', pile = g.pile || [], L = g.last || {}, at = (id) => { const p = list.find((q) => q.id === id); return !p ? [0, 0] : p.front ? [0, 290] : p.seat; };
    const shown = pile.slice(-5), topI = shown.length - 1;
    const cards = shown.map((c, i) => {
      const h = hash(c), lay = i === topI && L.t === 'play' && L.card === c, [sx, sy] = lay ? at(L.by) : [0, 0];
      return `<div class="kk-at lk-c ${lay ? 'lay' : ''}" data-key="${c}" style="--w:62px;--x:${50 + (h % 9) - 4}px;--y:${32 + (h % 7) - 3}px;--z:${2 + i * 1.6}px;--r:${(h % 37) - 18}deg${lay ? `;--sx:${sx}px;--sy:${sy}px;--flip:${L.by === ctx.me ? 0 : 180}deg` : ''}"><div class="n"><span class="lk-on fr">${face(c)}</span><span class="bk">${BACK}</span></div></div>`;
    }).join('');
    const drew = L.t === 'draw' || L.t === 'take' ? L.by : L.t === 'caught' ? L.who : null, [fx, fy] = at(drew);
    const fly = drew ? Array.from({ length: Math.min(8, L.n || 0) }, (_, i) => `<div class="kk-at lk-fly" style="--w:56px;--sx:${fx}px;--sy:${fy}px;--d:${i * 90}ms">${BACK}</div>`).join('') : '';
    const seats = list.filter((p) => !p.front).map((p) => {
      const [x, y] = proj(...p.seat), n = hand(p.id).length, k = Math.min(5, n);
      return `<div class="kk-seat ${live && g.turn === p.id ? 'now' : ''} ${!live && g.winner === p.id ? 'win' : ''}" style="--px:${x.toFixed(1)}px;--py:${y.toFixed(1)}px"><span class="lk-fan">${Array.from({ length: k }, (_, i) => `<i style="--a:${(i - (k - 1) / 2) * 13}deg"></i>`).join('')}</span>${A(byId(p.id), 30)}
        <span class="cnt" data-key="c${n}">${n}</span><span class="nm">${esc(byId(p.id).name)}</span>${n === 1 && g.said?.[p.id] ? '<span class="lk-one">Letzte!</span>' : ''}</div>`;
    }).join('');
    const bubble = (id, text, bad) => { const p = list.find((q) => q.id === id), [x, y] = !p ? [179, 172] : p.front ? [179, 300] : proj(p.seat[0], p.seat[1]); return `<span class="lk-fx ${bad ? 'bad' : ''}" data-key="x${g.no}" style="--px:${x.toFixed(0)}px;--py:${(y + (p?.front ? 0 : 34)).toFixed(0)}px;--tx:${x < 90 ? '-22%' : x > 268 ? '-78%' : '-50%'}">${text}</span>`; };
    const pop = L.t === 'draw' ? bubble(L.by, `+${L.n}`) : L.t === 'take' ? bubble(L.by, `+${L.n}`, 1) : L.t === 'caught' ? bubble(L.who, `Erwischt! +${L.n}`, 1) : L.t === 'say' ? bubble(L.by, 'Letzte Karte!')
      : L.skip ? bubble(L.skip, 'Setzt aus', 1) : L.turned ? bubble(null, 'Richtung wechselt') : `<span data-key="x${g.no}"></span>`;
    const [px, py] = proj(0, 116), [qx, qy] = proj(82, 76);
    return `<div class="kk-table"><div class="kk-scene"><div class="kk-view"><div class="kk-plane">${TABLE}
        <div class="lk-ring" style="--c:${HEX[g.color][0]}"><span data-key="r${g.dir}" style="--m:${g.dir < 0 ? -1 : 1}">${RING}</span></div>
        <div>${(g.deck || []).length ? pileHtml(BACK, g.deck.length * .3, 58, -52, 34, -5) : ''}</div><div>${cards}</div><div data-key="f${g.no}">${fly}</div></div></div>
      ${seats}<button class="lk-deck ${live && myTurn() && !g.drawn && !g.took && !can().length && sent !== g.no ? 'can' : ''}" data-a="draw" aria-label="Karte ziehen" ${myTurn() && !g.drawn && !g.took ? '' : 'disabled'}></button>
      <span class="kk-pot lk-col" data-key="${g.color}" style="--px:${px.toFixed(1)}px;--py:${py.toFixed(1)}px;${cvars(g.color)}">${mini(g.color)}${COLOR[g.color]}</span>
      ${g.pend ? `<span class="lk-pend" data-key="p${g.pend}" style="--px:${qx.toFixed(1)}px;--py:${qy.toFixed(1)}px">+${g.pend}</span>` : '<span data-key="p0"></span>'}${pop}</div></div>`;
  }
  // letzter Vorgang in Worten
  function news() {
    const L = g.last || {}, me = (id, a, b) => `${nm(id)} ${id === ctx.me ? a : b}`;
    if (L.t === 'play') return `${me(L.by, 'legst', 'legt')} ${nameOf(L.card)}${wild(L.card) ? `, gewünscht ist ${COLOR[g.color]}` : ''}${L.skip ? `, ${me(L.skip, 'setzt aus', 'setzt aus')}` : ''}`;
    if (L.t === 'draw') return `${me(L.by, 'ziehst', 'zieht')} ${plural(L.n)}`;
    if (L.t === 'take') return `${me(L.by, 'nimmst', 'nimmt')} ${plural(L.n)}`;
    if (L.t === 'pass') return `${me(L.by, 'legst', 'legt')} nichts mehr`;
    if (L.t === 'caught') return `${me(L.by, 'erwischst', 'erwischt')} ${L.who === ctx.me ? 'dich' : nm(L.who)}: Ansage vergessen`;
    return '';
  }
  function status() {
    const my = myTurn(), c = can(), h = hand(ctx.me), top = g.pile?.[g.pile.length - 1];
    let t, s = news(), call = '';
    if (g.phase !== 'play') { t = `${nm(g.winner)} ${g.winner === ctx.me ? 'bist' : 'ist'} fertig!`; s = 'Keine Karten mehr auf der Hand'; }
    else if (my && sent !== g.no) {
      t = 'Du bist dran';
      if (g.pend) s = c.length ? `${val(top) === 'w4' ? '+4' : '+2 oder +4'} drauflegen oder ${g.pend} nehmen` : `Du musst ${plural(g.pend)} nehmen`;
      else if (g.took) s = `${plural(g.last?.n || 0)} genommen. Du darfst noch eine legen`;
      else if (g.drawn) s = `${nameOf(g.drawn)} gezogen. Legen oder behalten?`;
      else if (!c.length) s = 'Nichts passt, zieh eine Karte';
    } else t = my ? 'Moment …' : g.turn === ctx.me ? 'Du bist dran' : `${nm(g.turn)} ist dran`;
    if (g.phase === 'play' && mine()) {
      if (g.open && g.open !== ctx.me) call = `<button class="lk-call catch" data-a="catch" data-key="e${g.open}">Erwischt!</button>`;
      else if (g.open === ctx.me) call = '<button class="lk-call" data-a="say" data-key="o">Letzte Karte!</button>';
      else if (my && h.length === 2 && c.length && sent !== g.no) call = `<button class="lk-call" data-a="say" data-key="s" aria-pressed="${say}">Letzte Karte!</button>`;
    }
    return `<div class="lk-say ${my ? 'me' : ''}"><div><b>${t}</b><small>${s}</small></div>${call}</div>`;
  }
  function myHand() {
    const h = sorted(hand(ctx.me)), n = h.length, small = innerHeight <= 700, W = Math.max(260, ctx.root.clientWidth - (parseFloat(getComputedStyle(ctx.root).paddingLeft) || 0) * 2);
    const rows = n <= 8 ? 1 : n <= 18 ? 2 : 3, per = Math.ceil(n / rows), cw = rows === 1 ? (small ? 72 : 84) : rows === 2 ? (small ? 60 : 68) : (small ? 50 : 58), peek = Math.round(cw * .66), c = can();
    const cards = h.map((x, i) => {
      const r = Math.floor(i / per), m = Math.min(per, n - r * per), k = i - r * per, step = m > 1 ? Math.min(cw * .92, (W - cw) / (m - 1)) : 0, left = (W - cw - step * (m - 1)) / 2 + k * step, mid = k - (m - 1) / 2;
      const f = fresh.get(x), isNew = f && Date.now() - f.at < 1400;
      return `<button class="lk-card ${c.includes(x) ? 'can' : ''} ${isNew ? 'new' : ''}" data-key="${x}" data-a="card" data-c="${x}" aria-pressed="${sel === x}" aria-label="${nameOf(x)}" style="--cw:${cw}px;--r:${(mid * Math.min(3, 14 / m)).toFixed(1)}deg;left:${left.toFixed(1)}px;top:${(r * peek + Math.abs(mid) ** 1.6 * (rows === 1 ? 1.1 : .35)).toFixed(1)}px;z-index:${i + 1}${isNew ? `;--d:${f.i * 80}ms` : ''}">${face(x)}</button>`;
    }).join('');
    return `<div class="lk-hand ${myTurn() && sent !== g.no ? 'turn' : ''}" style="height:${Math.round(cw * 1.4 + (rows - 1) * peek + 8)}px">${cards}</div>`;
  }
  function acts() {
    if (!myTurn() || sent === g.no) return '<div class="lk-acts"></div>';
    const c = can();
    if (sel && wild(sel) && c.includes(sel)) return `<div class="lk-acts"><div class="lk-wish">${COLORS.map((f) => `<button data-a="wish" data-f="${f}" style="${cvars(f)}">${mini(f)}${COLOR[f]}</button>`).join('')}</div></div>`;
    const left = g.took ? '<button class="btn secondary" data-a="pass">Nichts legen</button>' : g.drawn ? '<button class="btn secondary" data-a="pass">Behalten</button>' : `<button class="btn ${c.length ? 'secondary' : ''}" data-a="draw">${g.pend ? `${g.pend} nehmen` : 'Ziehen'}</button>`;
    return `<div class="lk-acts">${left}<button class="btn" data-a="lay" ${sel ? '' : 'disabled'}>${sel ? (SIGN[val(sel)] ? 'Karte legen' : `${nameOf(sel)} legen`) : c.length ? 'Karte wählen' : 'Nichts passt'}</button></div>`;
  }
  function vPlay() {
    const live = g.phase === 'play';
    return `<div class="lk-head"><span>${g.settings.rounds > 1 ? `Runde ${g.round} von ${g.settings.rounds}` : `Noch ${plural((g.deck || []).length)} im Stapel`}</span><span>${mine() ? `Du hast ${plural(hand(ctx.me).length)}` : ''}</span></div>
      <div data-key="bar${live ? g.since : 'x'}" data-keep>${live ? barHtml(g.since, g.settings.secs) : '<div class="k-time" style="opacity:0"></div>'}</div>
      ${table()}${status()}${mine() ? myHand() + acts() : '<div style="height:20px"></div>'}`;
  }
  function vEnd() {
    const fin = g.phase === 'final', many = g.settings.rounds > 1, list = players.filter((p) => g.scores?.[p.id] != null);
    const title = fin && many ? winnersTitle(esc, list, g.scores || {}) : g.winner === ctx.me ? 'Du gewinnst!' : `${esc(byId(g.winner).name)} gewinnt!`;
    const rest = g.order.filter((id) => id !== g.winner).sort((a, b) => sum(hand(a)) - sum(hand(b)));
    return `<div class="k-center" style="padding:10px 0">${CROWN}<h1>${title}</h1><p class="muted" style="margin:0">${many ? `Runde ${g.round} von ${g.settings.rounds}: ${sum(rest.flatMap(hand))} Punkte für ${g.winner === ctx.me ? 'dich' : esc(byId(g.winner).name)}` : 'Als Erster alle Karten los'}</p></div>
      ${many ? ranking(esc, list, g.scores || {}, { me: ctx.me, gains: g.gains, note: Object.fromEntries(list.map((p) => [p.id, g.wins?.[p.id] ? `${g.wins[p.id]}-mal gewonnen` : ''])) }) : ''}
      <div class="card stack" style="gap:11px"><span class="label">Das war noch auf der Hand</span>${rest.map((id) => `<div class="lk-rest">${A(byId(id), 28)}<span class="nm">${nm(id)}</span><span class="cs">${sorted(hand(id)).map((c) => `<span>${face(c)}</span>`).join('')}</span><b>${hand(id).length}</b></div>`).join('')}</div>
      <div class="grow"></div>
      ${ctx.isHost ? (fin ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<button class="btn" data-a="next">Nächste Runde</button>') : `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy ${fin ? 'entscheidet, wie es weitergeht' : 'startet die nächste Runde'}.</p>`}`;
  }

  function track() {                     // neue Handkarten merken (fliegen ein)
    const h = g?.phase === 'play' ? hand(ctx.me) : null;
    if (!h) { known = null; return; }
    const old = known || new Set(), add = h.filter((c) => !old.has(c));
    known = new Set(h); if (add.length) { fresh = new Map(add.map((c, i) => [c, { at: Date.now(), i }])); setTimeout(draw, 1450); }
    const k = `${g.no}`; if (k !== turnKey) { turnKey = k; sel = null; if (!myTurn()) say = false; if (myTurn() && g.drawn) sel = g.drawn; }
  }
  function draw() {
    if (gone || drag?.on) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const table = g.phase === 'play' || Date.now() < holdUntil;
    morph(ctx.root, `<div class="lk" data-key="${g.phase === 'setup' ? 's' : table ? 'p' : 'e'}">${g.phase === 'setup' ? vSetup() : table ? vPlay() : vEnd()}</div>`);
    fit();
  }
  const fit = () => fitTable(ctx.root), onSize = () => draw();

  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange); ctx.root.addEventListener('pointerdown', down);
  addEventListener('resize', onSize); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const stop = db.listen(ctx.path, (v) => {
    if (g?.phase === 'play' && (v?.phase === 'reveal' || v?.phase === 'final')) { holdUntil = Date.now() + 2300; setTimeout(draw, 2350); }      // letzte Karte noch zeigen
    if (g?.no !== v?.no && drag) { drag.el.classList.remove('drag'); drag.el.style.removeProperty('transform'); drag = null; }
    g = v; track(); if (ctx.isHost) hostLogic(); draw();
  });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      gone = true; stop(); timer.clear(); ctx.root.style.removeProperty('--kk-s');
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange); ctx.root.removeEventListener('pointerdown', down);
      removeEventListener('resize', onSize); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    }
  };
}
