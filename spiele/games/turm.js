// ------------------------------------------------------------
// TURMZAUBER (1–12 Spieler): alle räumen gleichzeitig dieselben drei Kartentürme ab
// Regeln und Computer: turm-regeln.js · Kulisse: tuerme3d.js
// Jedes Handy spielt für sich (keine Wartezeit) und schreibt nach p/<id> = { r, mv, score, left, tw, fin } (fin = Restzeit, wenn fertig).
// mv ist die Zugfolge; daraus wird der Stand nach einem Neuladen wiederhergestellt
// und am Rundenende vom Haupthandy abgerechnet (Karten, Zeit, Köpfchen).
// Ablauf: setup → play (mit Countdown) → reveal → play … → final
// ------------------------------------------------------------
import { css, avatar, slider, hostTimer, morph, barHtml, secsLeft, ranking, winnersTitle, CROWN } from './kit.js';
import { between, humansDone } from '../js/bots.js';
import { createTowers } from './tuerme3d.js';
import { SHAPE, FACE } from './karten.js';
import { POS, TOWER, STOCK, END, EXTRA, PTS, fresh, makeDeck, roundSecs, sees, stock, isOpen, isSeen, piles, tokens, read, ended, step, code, replay, settle, botMove } from './turm-regeln.js';

const COUNT = 3600, NEXT = 12000;                                          // Austeilen und Countdown
const num = (v) => Math.round(v).toLocaleString('de-DE'), mio = (v) => (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2).replace('.', ',') + ' Mio' : num(v));
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'K'], LONG = { 1: 'Ass', 11: 'Bube', 12: 'Dame', 13: 'König' }, SUITS = { C: 'Kreuz', S: 'Pik', H: 'Herz', D: 'Karo' };
// Karten: elfenbeinfarben mit Goldrand, Rang und Zeichen oben (bleibt auch überdeckt lesbar), darunter großes Zeichen oder Figur
const DEFS = '<svg id="tz-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="tzp" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#FFFEFA"/><stop offset="1" stop-color="#F3E6CF"/></linearGradient><linearGradient id="tzr" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#F0455A"/><stop offset="1" stop-color="#A50E2C"/></linearGradient><linearGradient id="tzk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4C3B73"/><stop offset="1" stop-color="#150C26"/></linearGradient><linearGradient id="tzg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#F6D98B"/><stop offset=".5" stop-color="#C08A2C"/><stop offset="1" stop-color="#F1CC74"/></linearGradient><linearGradient id="tzv" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6E35A8"/><stop offset="1" stop-color="#2F1257"/></linearGradient></defs></svg>';
const faces = new Map();
const sign = (s, x, y, k, fill) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${fill}">${SHAPE[s]}</g>`;
function face(c) {
  if (faces.has(c)) return faces.get(c);
  const [r, s] = c.split('|'), t = RANKS[r], red = s === 'H' || s === 'D', ink = `url(#${red ? 'tzr' : 'tzk'})`, solid = red ? '#C21A35' : '#231639';
  const panel = `<path d="M16 146V84Q16 64 50 64T84 84V146Z" fill="${red ? '#FBE3DA' : '#E4DEF0'}" stroke="url(#tzg)" stroke-width="2"/>`;
  const body = +r > 10 ? `${panel}<g transform="translate(8 41) scale(.84 .93)">${FACE(t, red ? '#D8404A' : '#5A4AA8', red ? '#A0203A' : '#33276E')}</g>`
    : +r === 1 ? `<g stroke="url(#tzg)" stroke-width="2.500" stroke-linecap="round">${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, q = i % 2 ? 37 : 42; return `<path d="M${(50 + Math.cos(a) * 32).toFixed(1)} ${(101 + Math.sin(a) * 32).toFixed(1)}L${(50 + Math.cos(a) * q).toFixed(1)} ${(101 + Math.sin(a) * q).toFixed(1)}"/>`; }).join('')}</g><circle cx="50" cy="101" r="29" fill="${red ? '#FBE3DA' : '#E4DEF0'}" stroke="url(#tzg)" stroke-width="2"/>${sign(s, 50, 101, 1.95, ink)}`
    : `${sign(s, 50, 104, 3.15, ink)}<g transform="translate(50 104) scale(3.150)" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="1.100" stroke-linecap="round">${s === 'H' ? '<path d="M-7.800-3.500C-7.600-5.600-6.500-6.700-4.800-6.700"/>' : s === 'D' ? '<path d="M-4.600-.8-.8-6.200"/>' : s === 'S' ? '<path d="M-6.600 2C-6.200-.4-3.800-2.400-2.200-4.600"/>' : '<path d="M-2.600-5.600C-2.300-7-1.300-7.700-.2-7.800"/>'}</g>`;
  const out = `<svg viewBox="0 0 100 150" aria-hidden="true"><rect width="100" height="150" rx="13" fill="url(#tzp)"/><rect x="1" y="1" width="98" height="148" rx="12" fill="none" stroke="#A98F68" stroke-width="2"/>${body}<rect x="6" y="6" width="88" height="138" rx="8.500" fill="none" stroke="url(#tzg)" stroke-width="1.800"/><text x="${t === '10' ? 35 : 32}" y="52" text-anchor="middle" font-family="Gabarito, system-ui, sans-serif" font-weight="800" font-size="53" fill="${solid}" ${t === '10' ? 'textLength="50" lengthAdjust="spacingAndGlyphs"' : ''}>${t}</text>${sign(s, 76, 34, 1.42, ink)}</svg>`;
  faces.set(c, out); return out;
}
const BACK = `<svg viewBox="0 0 100 150" aria-hidden="true"><rect width="100" height="150" rx="13" fill="url(#tzp)"/><rect x="1" y="1" width="98" height="148" rx="12" fill="none" stroke="#A98F68" stroke-width="2"/><rect x="6" y="6" width="88" height="138" rx="9" fill="url(#tzv)"/><rect x="10.500" y="10.500" width="79" height="129" rx="6" fill="none" stroke="url(#tzg)" stroke-width="1.800"/><g fill="none" stroke="#B98BE8" stroke-opacity=".5" stroke-width="1.500"><path d="M50 14 84 75 50 136 16 75Z"/><path d="M50 28 76 75 50 122 24 75Z"/><circle cx="50" cy="75" r="31"/></g><g fill="none" stroke="url(#tzg)" stroke-width="2.200" stroke-linecap="round">${[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => `<path transform="translate(50 75) scale(${x} ${y})" d="M-35-60C-35-46-28-42-20-44S-16-56-24-54-26-44-17-36"/>`).join('')}</g><circle cx="50" cy="75" r="23" fill="#2A0F4E" stroke="url(#tzg)" stroke-width="2.200"/><g fill="url(#tzg)"><path d="M41 92V68H44.500V72H48V68H52V72H55.500V68H59V92ZM39 66 50 50 61 66Z"/><circle cx="50" cy="48.500" r="2.800"/></g><path d="M47 92V84Q50 80 53 84V92Z" fill="#2A0F4E"/></svg>`;

const CSS = `
.tz { display: flex; flex-direction: column; gap: 8px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.tz-chips { display: flex; gap: 7px; overflow-x: auto; margin: 0 -16px; padding: 2px 16px 4px; scrollbar-width: none; } .tz-chips::-webkit-scrollbar { display: none; }
.tz-chip { flex: 1 0 86px; max-width: 160px; display: flex; align-items: center; gap: 6px; min-height: 42px; padding: 3px 8px 4px 5px; border-radius: 14px; background: var(--surface); box-shadow: inset 0 1.500px 0 rgba(255,255,255,.07), 0 3px 0 var(--edge); } .tz-chip.me { background: var(--surface-hi); }
.tz-chip .in { flex: 1; min-width: 0; } .tz-chip .nm { display: block; font-size: 12px; font-weight: 600; line-height: 1.15; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .tz-chip b { font-family: var(--display); font-weight: 800; font-size: 16px; line-height: 1.05; font-variant-numeric: tabular-nums; }
.tz-mini { display: flex; gap: 2.500px; align-items: flex-end; height: 20px; } .tz-mini i { width: 6px; height: 100%; border-radius: 3px 3px 1px 1px; background: linear-gradient(to top, var(--accent) var(--p), var(--bg-2) var(--p)); } .tz-chip.fin .tz-mini { opacity: .5; }
.tz-stage { position: relative; flex: 1; min-height: 330px; margin: 0 -10px; border-radius: 24px; overflow: hidden; background: linear-gradient(#24103F, #5E2160 34%, #B8476A 58%, #F08A5D 74%, #3A1238 76%); box-shadow: inset 0 0 0 3px rgba(0,0,0,.25), 0 5px 0 var(--edge); touch-action: manipulation; }
.tz-sky { position: absolute; inset: 0; }
.tz-stage::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 40%; background: linear-gradient(transparent, rgba(25,6,30,.72) 45%); pointer-events: none; }
.tz-board { position: absolute; inset: 0; perspective: 900px; z-index: 2; }
.tz-c { position: absolute; left: 0; top: 0; width: var(--cw); height: calc(var(--cw) * 1.5); margin: calc(var(--cw) * -.75) 0 0 calc(var(--cw) * -.5); padding: 0; border: 0; background: none; opacity: 1; transform-style: preserve-3d; transform: translate3d(var(--x), var(--y), 0) rotate(var(--r, 0deg)) scale(var(--k, 1)); transition: transform .36s cubic-bezier(.3,.75,.35,1) var(--d, 0ms), visibility 0s var(--vd, 0s); -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; }
.tz-c:disabled, .tz-hit:disabled { opacity: 1; } .tz-c * { pointer-events: none; } .tz-c .in { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .38s cubic-bezier(.35,.1,.3,1.2) var(--fd, 0ms); } .tz-c.dn .in { transform: rotateY(180deg); }
.tz-c .f, .tz-c .b { position: absolute; inset: 0; border-radius: 13% / 8.700%; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 1.500px 0 #B8A88F, 0 3px 6px rgba(20,0,25,.5); } .tz-c .b { transform: rotateY(180deg); } .tz-c svg { width: 100%; height: 100%; display: block; }
.tz-c.cov:not(.dn) .f svg { filter: brightness(.7) saturate(.85); } .tz-c.off { visibility: hidden; }
.tz-c.gone .in { animation: tz-hop .38s; } @keyframes tz-hop { 45% { transform: translateZ(90px) rotateX(24deg) rotateY(-14deg); } }
.tz-c.no { animation: tz-no .3s; } @keyframes tz-no { 25% { translate: -5px 0; } 60% { translate: 5px 0; } }
.tz-hit { position: absolute; border: 0; background: none; padding: 0; opacity: 1; z-index: 300; border-radius: 12px; -webkit-tap-highlight-color: transparent; }
.tz-hit.act { box-shadow: 0 0 0 3px var(--accent), 0 0 14px 2px var(--accent); }
.tz-slot { position: absolute; display: flex; align-items: center; justify-content: center; border-radius: 9px; border: 2px dashed rgba(255,217,199,.3); color: rgba(255,217,199,.55); font-family: var(--display); font-weight: 700; font-size: 14px; pointer-events: none; }
.tz-lab { position: absolute; z-index: 301; transform: translate(-50%, -50%); padding: 1px 9px 2px; border-radius: 10px; background: rgba(25,6,30,.85); color: #fff; font-family: var(--display); font-weight: 700; font-size: 14px; white-space: nowrap; pointer-events: none; }
.tz-top { position: absolute; left: 14px; right: 14px; top: 10px; z-index: 340; display: flex; justify-content: space-between; align-items: flex-start; pointer-events: none; } .tz-top b { font-family: var(--display); font-weight: 800; font-size: 28px; line-height: 1; color: #fff; text-shadow: 0 2px 0 rgba(30,0,40,.6), 0 0 14px rgba(30,0,40,.5); font-variant-numeric: tabular-nums; } .tz-top small { display: block; font-size: 13px; font-weight: 600; color: #FFD9C7; text-shadow: 0 1px 2px rgba(30,0,40,.8); }
.tz-clock { text-align: right; } .tz-clock.low b { color: #FFB3A6; }
.tz-run { position: absolute; z-index: 301; transform: translate(-50%, -50%); text-align: center; pointer-events: none; } .tz-run b { display: block; font-family: var(--display); font-weight: 800; font-size: 25px; line-height: 1; color: #FFE08A; text-shadow: 0 2px 0 rgba(30,0,40,.7); animation: tz-pop .3s cubic-bezier(.3,1.7,.5,1); } .tz-run small { font-size: 12px; font-weight: 600; color: #FFD9C7; }
.tz-fx { position: absolute; left: var(--fx); top: var(--fy); z-index: 310; transform: translate(-50%, -50%); font-family: var(--display); font-weight: 800; font-size: 21px; color: #fff; text-shadow: 0 2px 0 #5B1147, 0 0 9px #5B1147; animation: tz-fx .95s both; pointer-events: none; white-space: nowrap; } .tz-fx.bad { color: #FF9C8C; text-shadow: 0 2px 0 #4A0A14, 0 0 9px #4A0A14; } .tz-fx.big { font-size: 27px; color: #FFE08A; animation-duration: 1.7s; }
@keyframes tz-fx { 0% { opacity: 0; scale: .4; } 18% { opacity: 1; scale: 1.15; } 60% { opacity: 1; } 100% { opacity: 0; translate: 0 -48px; } }
.tz-count { position: absolute; left: 0; right: 0; top: 18%; z-index: 320; text-align: center; font-family: var(--display); font-weight: 800; font-size: 96px; line-height: 1; color: #fff; text-shadow: 0 6px 0 #5B1147, 0 0 30px #5B1147; pointer-events: none; animation: tz-cd .9s both; } .tz-count.go { font-size: 64px; } @keyframes tz-cd { 0% { opacity: 0; scale: 2; } 25% { opacity: 1; scale: 1; } 80% { opacity: 1; } 100% { opacity: 0; scale: .8; } }
.tz-end { position: absolute; left: 50%; bottom: 16px; z-index: 320; transform: translateX(-50%); width: max-content; max-width: 88%; padding: 13px 22px 15px; border-radius: 22px; background: #FFFBF2; color: #2B0F33; text-align: center; box-shadow: 0 6px 0 rgba(30,0,40,.55); animation: tz-in .45s cubic-bezier(.3,1.5,.5,1); } .tz-end b { display: block; font-family: var(--display); font-weight: 800; font-size: 25px; line-height: 1.1; } .tz-end span { font-size: 14px; line-height: 1.3; } @keyframes tz-in { from { scale: 0; } }
.tz-bill { width: 100%; border-collapse: collapse; font-size: 15px; } .tz-bill td { padding: 5px 0; } .tz-bill td:last-child { text-align: right; font-family: var(--display); font-weight: 700; font-size: 17px; font-variant-numeric: tabular-nums; } .tz-bill .sum td { border-top: 2px solid var(--bg-2); padding-top: 9px; font-family: var(--display); font-weight: 800; font-size: 19px; color: var(--accent-2); }
.tz-watch { position: absolute; inset: 0; z-index: 330; display: flex; flex-direction: column; gap: 7px; padding: 60px 8px 8px; background: rgba(25,6,30,.62); animation: tz-show .4s; } @keyframes tz-show { from { opacity: 0; } }
.tz-mine { flex: none; padding: 5px 12px 7px; border-radius: 13px; background: #FFFBF2; color: #2B0F33; text-align: center; font-size: 14px; font-weight: 600; line-height: 1.25; } .tz-mine b { font-family: var(--display); font-weight: 800; font-size: 16px; }
.tz-grid { flex: 1; min-height: 0; display: grid; gap: 7px; grid-template-columns: repeat(var(--c), minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); }
.tz-box { position: relative; min-height: 0; display: flex; flex-direction: column; gap: 3px; padding: 5px 6px 5px; border-radius: 14px; background: linear-gradient(rgba(74,29,90,.94), rgba(38,14,52,.96)); box-shadow: inset 0 0 0 1.500px rgba(255,217,199,.2); overflow: hidden; }
.tz-box header { flex: none; display: flex; align-items: center; gap: 5px; font-size: 12.500px; line-height: 20px; } .tz-box .nm { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #FFD9C7; } .tz-box header b { font-family: var(--display); font-weight: 800; font-size: 14px; color: #fff; font-variant-numeric: tabular-nums; }
.tz-box svg.fd { flex: 1; min-height: 0; width: 100%; display: block; } .tz-box .m { transition: transform .35s cubic-bezier(.3,.75,.35,1), opacity .25s .2s; } .tz-box .m.go { opacity: 0; }
.tz-box.fin svg.fd { opacity: .4; } .tz-box .st { position: absolute; left: 50%; top: 56%; transform: translate(-50%, -50%); padding: 3px 12px 5px; border-radius: 11px; background: var(--accent); color: var(--on-accent); font-family: var(--display); font-weight: 800; font-size: 15px; white-space: nowrap; }
.tz-box.oops { animation: tz-oops .5s; } @keyframes tz-oops { 30% { box-shadow: inset 0 0 0 3px #FF6B6B; transform: translateX(-4px); } 60% { transform: translateX(4px); } }
.tz-rules { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.38; } .tz-ex { display: flex; justify-content: center; align-items: center; gap: 8px; padding: 2px 0 6px; } .tz-ex svg { width: 50px; filter: drop-shadow(0 4px 3px rgba(0,0,0,.35)); } .tz-ex svg:nth-child(even) { transform: translateY(-6px); }
.tz-pills { display: grid; background: var(--bg-2); border-radius: 16px; padding: 4px; gap: 3px; box-shadow: inset 0 2px 0 rgba(0,0,0,.3); } .tz-pills button { min-height: 46px; border: 0; border-radius: 12px; background: none; font-family: var(--display); font-size: 16px; font-weight: 600; color: var(--muted); } .tz-pills button[aria-pressed="true"] { background: var(--accent); color: var(--on-accent); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.4), 0 3px 0 var(--accent-edge); }
@media (max-height: 600px) { .tz-stage { min-height: 300px; } .tz-top b { font-size: 24px; } }
@media (prefers-reduced-motion: reduce) { .tz-c, .tz-c .in { transition-duration: .01s; } .tz-c.gone .in { animation: none; } }
`;

export function mount(ctx) {
  css('tz-css', CSS); if (!document.getElementById('tz-defs')) document.body.insertAdjacentHTML('beforeend', DEFS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false, wrote = 0;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-turm5')); } catch { return null; } })();
  const defaults = { secs: 90, rounds: 10, ...(saved || {}) };
  let s = null, done = null, aim = null, movedAt = 0, doneAt = 0, roundKey = '', dealt = true, fx = [], fxN = 0, miss = null, ticks = [], view = null, making = false, layKey = '', sentAt = 0;
  const A = (p, n) => avatar(esc, p, n);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const here = (id) => players.some((p) => p.id === id);
  const mine = () => ctx.isPlayer && (g?.order || []).includes(ctx.me);
  const entry = (id) => (g?.p?.[id]?.r === g?.round ? g.p[id] : null);
  const secs = () => roundSecs(g.settings.secs, g.round, g.settings.rounds), see = () => sees(g.round, g.settings.rounds);
  const end = () => g.start + secs() * 1000;
  const over = () => !s || !s.left || done != null || Date.now() >= end();
  const live = () => g?.phase === 'play' && Date.now() >= g.start && Date.now() < end();

  // =========================================================
  // Haupthandy = Spielleitung (Karten geben, Zeit, Wertung)
  // =========================================================
  function hostLogic() {
    if (busy || (g?.no || 0) < wrote) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'reveal') { timer.arm(`n${g.round}`, g.revealAt + NEXT, () => { if (!busy && g?.phase === 'reveal') startRound(g.round + 1); }); return; }
    if (g.phase !== 'play') { timer.clear(); return; }
    const on = g.order.filter(here), all = on.length > 0 && on.every((id) => entry(id)?.fin != null || (byId(id).online === false && !byId(id).bot));
    if (all) timer.arm(`e${g.round}`, Math.max(g.start, Date.now()) + 2600, score); else timer.arm(`t${g.round}`, end() + 1500, score);
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); if (set) wrote = 0; if (u.no) wrote = u.no; } finally { busy = false; if (ctx.isHost && !gone) hostLogic(); }
  }
  function startRound(round, extra = {}) {
    const order = players.map((p) => p.id).slice(0, 12);
    write({ phase: 'play', round, order, deck: makeDeck(), start: Date.now() + COUNT, p: null, gains: null, no: (g.no || 0) + 1, ...extra });
  }
  function score() {
    if (busy || g?.phase !== 'play') return;
    const gains = {}, scores = { ...(g.scores || {}) }, info = {};
    for (const id of g.order) { const e = entry(id) || {}, r = settle(g.deck, e.mv || '', see(), e.fin || 0); gains[id] = r.total; scores[id] = (scores[id] || 0) + r.total; info[id] = { ...r, secs: e.fin || 0 }; }
    write({ phase: g.round >= g.settings.rounds ? 'final' : 'reveal', gains, scores, info, revealAt: Date.now(), no: (g.no || 0) + 1 });
  }

  // ---------- Computer ----------
  const memo = new Map();
  function stateOf(id) { const mv = entry(id)?.mv || '', m = memo.get(id); if (m && m.mv === mv && m.r === g.round && m.deck === g.deck[0] + g.deck[1]) return m.s; const st = replay(g.deck, mv); memo.set(id, { mv, r: g.round, deck: g.deck[0] + g.deck[1], s: st }); return st; }
  function bot(id, lvl) {
    if (!live() || !g.order.includes(id) || entry(id)?.fin != null) return null;
    const st = stateOf(id);
    const pace = secs() / roundSecs(g.settings.secs, 1, g.settings.rounds), [a, b] = [[1500, 2700], [1150, 2000], [850, 1500]][lvl];      // schneller mit jeder Runde
    return { key: `m${g.round}-${st.mv.length}`, wait: between(a, b) * pace + (st.mv ? 0 : 700), hurry: humansDone(players, (p) => !g.order.includes(p.id) || entry(p.id)?.fin != null),
      run: () => { const m = st.left ? (Math.random() < [.04, .015, .003][lvl] ? 'x' : botMove(st, lvl, see())) : null, n = m && step(st, m); return n ? save(id, n, ended(n) ? left() : null) : save(id, st, left()); } };
  }

  // =========================================================
  // Eigenes Spiel
  // =========================================================
  const left = () => Math.max(0, Math.round((end() - Date.now()) / 1000));
  const save = (id, st, fin) => db.set(`${ctx.path}/p/${id}`, { r: g.round, mv: st.mv, score: st.score, left: st.left, tw: progress(st).map((x) => Math.round(x * 100)), fin: fin ?? null });
  // wer nur zuschaut, sieht die Türme des Führenden wachsen
  const lead = () => { const e = (g.order || []).map(entry).filter(Boolean).sort((a, b) => b.score - a.score)[0]; return e?.tw ? e.tw.map((v) => v / 100) : [0, 0, 0]; };
  const shown = () => (s ? progress(s) : lead());
  const progress = (st) => TOWER.map((t, i) => (st.gone[i] ? 1 : t.filter((k) => st.gone[k]).length / t.length));
  // Kam mein Stand nicht an (Funkloch), nochmal senden
  const check = setInterval(() => { if (s && (s.mv || done != null) && g?.phase === 'play' && mine() && (entry(ctx.me)?.mv !== s.mv || (done != null && entry(ctx.me)?.fin == null)) && Date.now() - sentAt > 700) { sentAt = Date.now(); save(ctx.me, s, done); } }, 400);
  const at = (i) => pos().card[i];
  function play(m) {
    if (!live() || over()) return;
    if (m !== 'd') {               // passt die Karte auf mehrere Ablagen, gilt die angetippte, sonst die zuletzt benutzte
      const i = m, can = piles(s, i);
      if (!can.length) {           // falsche Karte: Minuspunkte (außer direkt nach einem Zug, das ist nur ein Doppeltipp)
        if (Date.now() - movedAt < 350) return;
        const [x, y] = at(i); miss = { i }; s = step(s, 'x'); movedAt = Date.now(); pop(`−${num(PTS.miss)}`, x, y, false, true); try { navigator.vibrate?.([30, 40, 30]); } catch { /* egal */ }
        sentAt = Date.now(); save(ctx.me, s, done); draw(); setTimeout(() => { miss = null; draw(); }, 320); return;
      }
      m = code(i, can.includes(aim) ? aim : can.includes(s.cur) ? s.cur : can[0]);
    }
    const n = step(s, m); if (!n) return;
    const i = m === 'd' ? null : read(m).i; s = n; aim = null; movedAt = Date.now();
    if (i != null) { const [x, y] = at(i); pop(`+${num(n.gain)}`, x, y); try { navigator.vibrate?.(Math.min(25, 6 + n.run * 2)); } catch { /* egal */ } }
    if (n.up != null) { view?.burst(n.up); pop(n.left ? `${n.towers.length}. Turm!` : 'Alle Türme!', stage().w / 2, stage().h * .3, true); }
    if (n.added) pop(`${n.added}. Karte!`, stage().w / 2, stage().h * .3, true);
    view?.set(progress(s)); if (ended(s)) { done = left(); doneAt = Date.now(); setTimeout(draw, 2250); } sentAt = Date.now(); save(ctx.me, s, done); draw();
  }
  function pop(text, x, y, big, bad) { fx = [...fx.filter((f) => Date.now() - f.t < 1700).slice(-5), { id: ++fxN, text, x, y, big, bad, t: Date.now() }]; setTimeout(draw, 1750); }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-turm5', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }
  const move = (a, el) => { if (a === 'card') play(+el.dataset.i); if (a === 'pile' && live() && !over()) { aim = +el.dataset.p; draw(); } if (a === 'stock') play('d'); };
  function onDown(e) { const el = e.target.closest('[data-a]'); if (el && !el.disabled && ['card', 'stock', 'pile'].includes(el.dataset.a)) { e.preventDefault(); move(el.dataset.a, el); } }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a;
    if (e.detail === 0) move(a, el);                         // Tastatur
    if (a === 'start') { el.disabled = true; startRound(1, { scores: null }); }
    if (a === 'next') { el.disabled = true; startRound(g.round + 1); }
    if (a === 'set' && ctx.isHost) setSetting(el.dataset.k, Number(el.dataset.v));
    if (a === 'again') write({ phase: 'setup', settings: g.settings }, true);
    if (a === 'end') ctx.endGame();
  }
  const fmt = (v) => v + ' s';
  const onInput = (e) => { const k = e.target.dataset.range, o = k && ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = fmt(e.target.value); };
  const onChange = (e) => { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); };

  // =========================================================
  // Darstellung
  // =========================================================
  const stage = () => { const el = ctx.root.querySelector('.tz-stage'); return { w: el?.clientWidth || 378, h: el?.clientHeight || 480 }; };
  function pos() {              // Plätze in Bildpunkten
    const { w, h } = stage(), W = Math.min(w - 10, 620), x0 = (w - W) / 2, cw = W / 9.1, dx = cw * .9, big = Math.min(1.62, Math.max(1.35, (h - 230) / 150)), bh = cw * 1.5 * big;
    const base = h - bh - 38 - Math.max(0, (h - 470) * .22), rs = Math.max(cw * .74, Math.min(cw * 1.18, (base - 105) / 4)), y3 = base - cw * .75;
    return { cw, big, y3, base, card: POS.map(([r, c]) => [x0 + cw / 2 + c * dx, y3 - (3 - r) * rs]), stock: [w * .14, h - 12 - bh / 2], open: [.37, .57, .77].map((x) => [w * x, h - 12 - bh / 2]), side: [w * .925, h - 12 - bh / 2], bh, top: y3 - 3 * rs - cw * .75 };
  }
  function board() {
    const P = pos(), px = (v) => v.toFixed(1) + 'px', order = new Map(), now = live() && !over(); let n = 0, nx = 29;
    let st = fresh(s.deck); const on = new Map([[28, 0]]), top = [[28], [], []]; order.set(28, n++);         // on: auf welcher Ablage liegt die Karte
    for (const m of tokens(s.mv)) {
      if (m === 'd') { st = step(st, m) || st; for (const k of on.keys()) on.set(k, 0); top[0] = [nx]; top[1] = []; top[2] = []; on.set(nx, 0); order.set(nx++, n++); continue; }
      const { i, p } = read(m); on.set(i, p); top[p].push(i); order.set(i, n++); st = step(st, m) || st;
      if (st.added) { const q = st.added - 1; on.set(nx, q); top[q].push(nx); order.set(nx++, n++); }
    }
    const card = (i) => {
      const o = order.get(i), out = dealt && o != null, tab = i < 28, c = s.deck[i]; let cls = '', x, y, k = 1, z, d = 0, r = 0, up = false, free = false, hide = false;
      if (out) { const p = on.get(i), old = !top[p].slice(-3).includes(i); [x, y] = P.open[p]; hide = old; z = 100 + o; r = ((i * 37) % 13) - 6; up = true; cls = 'gone'; if (old) cls += ' off'; }
      else if (tab && dealt) { [x, y] = P.card[i]; k = 1 / P.big; z = POS[i][0] * 10; free = isOpen(s, i); up = isSeen(s, i, see()); cls = `${up ? '' : 'dn'} ${free ? '' : 'cov'}`; if (!s.mv) d = i * 38; }
      else { [x, y] = P.stock; z = 80 - i; const deep = Math.max(0, Math.min(7, i - s.next)); y -= deep ? -deep * .9 + 6 : 0; x += deep * .7; cls = 'st dn'; if (dealt && i >= s.next + 8) cls += ' off'; }
      const name = up ? `${SUITS[c.split('|')[1]]} ${LONG[c.split('|')[0]] || c.split('|')[0]}` : 'verdeckte Karte';
      return `<button class="tz-c ${cls} ${miss?.i === i ? 'no' : ''}" tabindex="${free ? 0 : -1}" ${tab && dealt && !out ? `data-a="card" data-i="${i}"` : ''} ${free && now ? '' : 'disabled'} aria-label="${name}" style="--cw:${px(P.cw * P.big)};--x:${px(x)};--y:${px(y)};--k:${k.toFixed(3)};--r:${r}deg;z-index:${z}${d ? `;--d:${d}ms;--fd:${d + 260}ms` : ''}${hide ? ';--vd:.4s' : ''}"><span class="in"><span class="f">${up || i === s.next ? face(c) : ''}</span><span class="b">${BACK}</span></span></button>`;
    };
    const rest = stock(s), w = P.cw * P.big;
    const box = ([x, y], pad = 0) => `left:${px(x - w / 2 - pad)};top:${px(y - P.bh / 2 - pad)};width:${px(w + pad * 2)};height:${px(P.bh + pad * 2)}`, act = aim ?? s.cur, many = s.open.length > 1;
    const slots = [1, 2].map((q) => (q < s.open.length ? '<span></span>' : `<span class="tz-slot" style="${box(P.open[q])}">ab ${EXTRA[q - 1]}</span>`)).join('');
    const pick = [0, 1, 2].map((q) => (many && now && q < s.open.length ? `<button class="tz-hit ${act === q ? 'act' : ''}" data-a="pile" data-p="${q}" aria-label="Auf Ablage ${q + 1} anlegen" aria-pressed="${act === q}" style="${box(P.open[q], 4)}"></button>` : '<span></span>')).join('');
    return `<div class="tz-board">${slots}${Array.from({ length: END }, (_, i) => card(i)).join('')}
      <button class="tz-hit" data-a="stock" aria-label="Nächste Karte, noch ${rest}" ${now && rest ? '' : 'disabled'} style="${box(P.stock, 8)}"></button>
      ${pick}${rest ? `<span class="tz-lab" style="left:${px(P.stock[0])};top:${px(P.stock[1] - P.bh / 2 - 6)}">noch ${rest}</span>` : '<span></span>'}
      ${s.run > 1 && now ? `<div class="tz-run" data-key="r${s.run}" style="left:${px(P.side[0])};top:${px(P.side[1])}"><b>${s.run}er</b><small>Serie</small></div>` : '<div></div>'}</div>`;
  }
  // ---------- Zuschauen: kleine Spielfelder der anderen ----------
  const tiny = (c, up) => (up ? `<rect width="9.400" height="14" rx="1.300" fill="#FFFBF2"/><text x="4.700" y="7.700" text-anchor="middle" font-size="8" font-weight="800" fill="${/[HD]$/.test(c) ? '#C21A35' : '#231639'}" ${c.startsWith('10') ? 'textLength="7.600" lengthAdjust="spacingAndGlyphs"' : ''}>${RANKS[c.split('|')[0]]}</text><g transform="translate(4.700 11) scale(.2)" fill="${/[HD]$/.test(c) ? '#C21A35' : '#231639'}">${SHAPE[c.split('|')[1]]}</g>`
    : '<rect width="9.400" height="14" rx="1.300" fill="#F2E2C4"/><rect x=".800" y=".800" width="7.800" height="12.400" rx=".800" fill="#5E2C96"/><path d="M4.700 3 7 7 4.700 11 2.400 7Z" fill="#D9A94A"/>');
  function field(id) {
    const st = stateOf(id), e = entry(id), fin = e?.fin != null, x = [27, 47, 67];
    const tab = POS.map(([r, c], i) => { const g_ = st.gone[i], [px, py] = g_ ? [x[st.cur], 49] : [.3 + c * 10, r * 9.6]; return `<g class="m ${g_ ? 'go' : ''}" style="transform:translate(${px}px,${py}px)">${tiny(st.deck[i], g_ || isSeen(st, i, see()))}${g_ || isOpen(st, i) ? '' : '<rect width="9.400" height="14" rx="1.300" fill="#1B0A26" opacity=".34"/>'}</g>`; }).join('');
    const open = [0, 1, 2].map((q) => (st.open[q] ? `<g transform="translate(${x[q]} 49)">${tiny(st.open[q], true)}</g>` : `<rect x="${x[q] + .4}" y="49.400" width="8.600" height="13.200" rx="1.200" fill="none" stroke="#FFD9C7" stroke-opacity=".25" stroke-width=".5" stroke-dasharray="1.500 1.200"/>`)).join('');
    const rest = stock(st), last = st.mv.endsWith('x');
    return `<div class="tz-box ${fin ? 'fin' : ''} ${last ? 'oops' : ''}" data-key="w${id}${last ? st.mv.length : ''}"><header>${A(byId(id), 20)}<span class="nm">${esc(byId(id).name)}</span><b>${mio(st.score)}</b></header>
      <svg class="fd" viewBox="0 0 100 64" font-family="Gabarito, system-ui, sans-serif" role="img" aria-label="Spielfeld von ${esc(byId(id).name)}, noch ${st.left} Karten">${tab}${rest ? `<g transform="translate(3 49)">${tiny('', false)}</g><text x="15" y="58.500" font-size="6.500" font-weight="700" fill="#FFD9C7">${rest}</text>` : ''}${open}${st.run > 1 ? `<text x="98" y="58.500" text-anchor="end" font-size="8" font-weight="800" fill="#FFE08A">${st.run}er</text>` : ''}</svg>
      ${fin ? `<span class="st">${st.left ? 'Fertig' : 'Alles frei!'}</span>` : ''}</div>`;
  }
  function watch(R) {
    // höchstens sechs; wer noch spielt, geht vor
    const all = g.order.filter((id) => id !== ctx.me && here(id)), ids = [...all.filter((id) => entry(id)?.fin == null), ...all.filter((id) => entry(id)?.fin != null)].slice(0, 6), keep = all.filter((id) => ids.includes(id));
    return `<div class="tz-watch" data-key="watch"><div class="tz-mine"><b>${!s.left ? 'Alles abgeräumt!' : 'Fertig!'}</b> ${done ? `Noch ${done} s gespart. ` : ''}So spielen die anderen:</div><div class="tz-grid" style="--c:${keep.length > 3 ? 2 : 1}">${keep.map(field).join('')}</div></div>`;
  }
  function chips() {
    const others = g.order.filter((id) => id !== ctx.me || !mine()); if (!others.length) return '';
    return `<div class="tz-chips">${others.map((id) => { const e = entry(id), tw = e?.tw || [0, 0, 0]; return `<div class="tz-chip ${e?.fin != null ? 'fin' : ''}">${A(byId(id), 26)}<span class="in"><span class="nm">${esc(byId(id).name)}</span><b>${mio(e?.score || 0)}</b></span><span class="tz-mini">${tw.map((v) => `<i style="--p:${v}%"></i>`).join('')}</span></div>`; }).join('')}</div>`;
  }
  function vPlay() {
    const now = Date.now(), wait = g.start - now, on = mine() && s, end_ = on && over();
    const cd = wait > 0 ? (wait < 3000 ? `<div class="tz-count" data-key="c${Math.ceil(wait / 1000)}">${Math.ceil(wait / 1000)}</div>` : '<span data-key="c"></span>') : now - g.start < 800 ? '<div class="tz-count go" data-key="cgo">Los!</div>' : '<span data-key="c"></span>';
    const rest = g.order.filter((id) => here(id) && entry(id)?.fin == null).length;
    const R = end_ && wait <= 0 ? settle(g.deck, s.mv, see(), done || 0) : null;
    const box = R ? `<div class="tz-end" data-key="e"><b>${!s.left ? 'Alles abgeräumt!' : done != null ? `Fertig, noch ${done} s` : 'Zeit ist um'}</b><span>${num(R.total)} Punkte${R.stock ? `, ${R.stock} Karten im Stapel gespart` : ''}${rest && now < end() ? `<br>Warten auf ${rest} ${rest === 1 ? 'Spieler' : 'weitere'} …` : ''}</span></div>` : '<span data-key="e0"></span>';
    const look = !!R && now < end() && g.order.some((id) => id !== ctx.me && here(id)) && (rest > 0 || !!ctx.root.querySelector('.tz-watch')) && now - doneAt > 2200;
    const fxs = fx.filter((f) => now - f.t < 1700).map((f) => `<span class="tz-fx ${f.big ? 'big' : ''} ${f.bad ? 'bad' : ''}" data-key="f${f.id}" style="--fx:${f.x.toFixed(0)}px;--fy:${f.y.toFixed(0)}px">${f.text}</span>`).join('');
    return `${look && g.order.length <= 7 ? '' : chips()}<div data-key="bar${g.round}${wait > 0 ? 'w' : ''}" data-keep>${wait > 0 ? '<div class="k-time"><span style="animation:none"></span></div>' : barHtml(g.start, secs())}</div>
      <div class="tz-stage" data-key="stage"><div class="tz-sky" data-key="sky" data-keep></div>
        <div class="tz-top"><div>${on ? `<b>${num(R ? R.total : s.score)}</b>` : ''}<small>Runde ${g.round} von ${g.settings.rounds}</small></div><div class="tz-clock ${wait <= 0 && end() - now < 10500 ? 'low' : ''}"><b>${wait > 0 ? secs() : look ? secsLeft(g.start, secs()) : done ?? secsLeft(g.start, secs())}</b><small>Sekunden</small></div></div>
        ${look ? watch(R) : on ? board() : '<div class="tz-end"><b>Alle räumen ab</b><span>Hier wachsen die Türme von dem, der gerade führt.</span></div>'}<div>${cd}${look ? '<span data-key="e0"></span>' : box}</div><div>${look ? '' : fxs}</div></div>`;
  }
  function vSetup() {
    const st = g.settings, n = players.length;
    const rules = `<div class="card stack" style="gap:11px"><div class="tz-ex">${['11|H', '12|S', '13|D', '1|S', '2|H'].map(face).join('')}</div><ul class="tz-rules">
      <li>Alle bekommen <b>dieselben Karten</b> und räumen gleichzeitig drei Türme ab.</li>
      <li>Weg darf jede freie Karte, die <b>genau eins höher oder tiefer</b> ist als deine offene. Farben sind egal, das Ass passt an die 2 und an den König.</li>
      <li><b>Lange Serien zählen:</b> Die erste Karte bringt ${num(PTS.card(1))} Punkte, jede weitere in Folge ${num(PTS.card(2) - PTS.card(1))} mehr. Eine <b>falsche Karte</b> kostet ${num(PTS.miss)}.</li>
      <li>Ab <b>${EXTRA[0]} Karten in Folge</b> bekommst du eine zweite offene Karte aus dem Stapel dazu, <b>ab ${EXTRA[1]} eine dritte</b>, und darfst auf alle anlegen. Passt eine Karte auf mehrere, tippe vorher die Ablage an, die du willst. Musst du ziehen, ist die Serie vorbei und du hast wieder nur eine.</li>
      <li>Hast du alles abgeräumt, gibt es den größten Bonus: <b>${num(PTS.rest)} für jede Karte, die noch im Stapel liegt</b> (am Anfang ${STOCK}).</li>
      <li>Dazu kommen Punkte für <b>übrige Zeit</b> und für <b>Köpfchen</b>, also wie oft du den besten Zug gefunden hast. Beides zählt kaum, wenn viel liegen bleibt.</li>
      <li>Jede Runde ist etwas kürzer. Zum Schluss siehst du nur noch die freien Karten.</li></ul></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    return `${rules}<div class="card stack" style="gap:16px">${slider(esc, 'secs', 'Zeit in Runde 1', st.secs, 40, 120, 5, fmt)}<span class="muted small" style="margin-top:-8px">Letzte Runde: ${roundSecs(st.secs, st.rounds, st.rounds)} s</span></div>
      <div class="stack" style="gap:7px"><span class="label">Runden</span><div class="tz-pills" style="grid-template-columns:repeat(2,1fr)">${[5, 10].map((v) => `<button data-a="set" data-k="rounds" data-v="${v}" aria-pressed="${st.rounds === v}">${v}</button>`).join('')}</div></div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 1 && n <= 12 ? '' : 'disabled'}>${n < 1 ? 'Mindestens 1 Spieler' : 'Losspielen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }
  function vEnd() {
    const fin = g.phase === 'final', list = g.order.filter(here).map(byId), alone = list.length === 1, top = [...list].sort((a, b) => (g.gains?.[b.id] || 0) - (g.gains?.[a.id] || 0))[0];
    const note = Object.fromEntries(list.map((p) => { const i = g.info?.[p.id] || {}; return [p.id, `+${num(g.gains?.[p.id] || 0)}, ${i.left ? `${i.left}\u00a0übrig` : 'alles\u00a0frei'}`]; }));
    const m = g.info?.[ctx.me], bill = m ? `<div class="card"><table class="tz-bill"><tr><td>Karten und Serien (beste ${m.best}er)</td><td>${num(m.cards)}</td></tr>${m.misses ? `<tr><td>${m.misses} ${m.misses === 1 ? 'Fehlgriff' : 'Fehlgriffe'}</td><td>−${num(m.minus)}</td></tr>` : ''}<tr><td>${m.left ? 'Reststapel, nicht alles frei' : `Reststapel, ${m.stock} ${m.stock === 1 ? 'Karte' : 'Karten'}`}</td><td>+${num(m.rest)}</td></tr><tr><td>Zeit, ${m.secs} s übrig</td><td>+${num(m.time)}</td></tr><tr><td>Köpfchen, ${m.q} % beste Züge</td><td>+${num(m.wit)}</td></tr><tr class="sum"><td>Deine Runde ${g.round}</td><td>${num(m.total)}</td></tr></table></div>` : '';
    const nr = g.round + 1, warn = !fin && sees(g.round, g.settings.rounds) && !sees(nr, g.settings.rounds);
    return `<div class="k-center" style="padding:10px 0">${CROWN}<h1>${alone ? `${num(g.scores?.[list[0].id] || 0)} Punkte` : fin ? winnersTitle(esc, list, g.scores || {}) : `Runde ${g.round}: ${top ? esc(top.name) : ''}`}</h1>${fin ? '' : `<p class="muted" style="margin:0">Runde ${nr} hat ${roundSecs(g.settings.secs, nr, g.settings.rounds)} Sekunden${warn ? '. Ab jetzt siehst du nur noch die freien Karten!' : ''}</p>`}</div>
      ${ranking(esc, list, g.scores || {}, { me: ctx.me, note, fmt: num })}
      ${fin ? '' : `<div data-key="nx${g.round}" data-keep>${barHtml(g.revealAt, NEXT / 1000)}</div>`}${bill}
      <div class="grow"></div>
      ${ctx.isHost ? (fin ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<button class="btn" data-a="next">Nächste Runde</button>') : `<p class="muted small" style="text-align:center;margin:0">${fin ? 'Das Haupthandy entscheidet, wie es weitergeht.' : 'Gleich geht es weiter.'}</p>`}`;
  }

  function track() {            // neue Runde: Stand holen, Karten austeilen, Uhr stellen
    const k = g?.phase === 'play' ? `${g.round}-${g.start}` : '';
    if (k === roundKey) return;
    roundKey = k; ticks.forEach(clearTimeout); ticks = []; fx = []; miss = null; done = null; doneAt = 0; aim = null;
    if (!k) return;
    s = mine() ? replay(g.deck, entry(ctx.me)?.mv) : null; done = entry(ctx.me)?.fin ?? (s && ended(s) ? left() : null); const t = Date.now();
    dealt = t > g.start - 2600 || !!s?.mv; view?.set(shown(), !dealt);
    const later = (at, f = draw) => { if (at > t) ticks.push(setTimeout(f, at - t)); };
    if (!dealt) later(g.start - 3300, () => { dealt = true; draw(); });
    for (const x of [3000, 2000, 1000]) later(g.start - x + 5); for (let x = 0; x < secs(); x++) later(g.start + x * 1000 + 5); later(g.start + 820); later(end() + 10);
  }
  async function sky() {
    const host = ctx.root.querySelector('.tz-sky');
    if (!host) { if (view) { view.dispose(); view = null; layKey = ''; } return; }
    if (view && view.host !== host) { view.dispose(); view = null; layKey = ''; }
    if (!view) { if (making) return; making = true; const v = await createTowers(host); making = false; if (gone || !host.isConnected) { v?.dispose(); return; } if (!v) { making = true; return; } view = v; v.host = host; v.set(shown(), true); }
    if (!s) view.set(shown());
    const P = pos(), { w, h } = stage(), k = `${w}x${h}`; if (k !== layKey) { layKey = k; view.layout({ xs: [0, 1, 2].map((i) => P.card[i][0]), ground: P.base + 4, top: Math.max(h * .1, Math.min(70, P.top - 60)) }); }
  }
  function draw() {
    if (gone) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const v = g.phase === 'setup' ? 's' : g.phase === 'play' ? 'p' : 'e', first = v === 'p' && !ctx.root.querySelector('.tz-stage');
    const go = () => morph(ctx.root, `<div class="tz" data-key="${v}">${{ s: vSetup, p: vPlay, e: vEnd }[v]()}</div>`);
    go(); if (first) go();      // beim ersten Mal steht die Größe der Bühne erst nach dem Einsetzen fest
    sky();
  }
  const onSize = () => draw();

  ctx.root.addEventListener('pointerdown', onDown); ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange); addEventListener('resize', onSize);
  const stop = db.listen(ctx.path, (v) => { g = v; track(); if (ctx.isHost) hostLogic(); draw(); });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      gone = true; stop(); timer.clear(); ticks.forEach(clearTimeout); clearInterval(check); view?.dispose(); removeEventListener('resize', onSize);
      ctx.root.removeEventListener('pointerdown', onDown); ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
