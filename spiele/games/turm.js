// ------------------------------------------------------------
// TURMZAUBER (1–12 Spieler): alle räumen gleichzeitig dieselben drei Kartentürme ab
// Regeln und Computer: turm-regeln.js · Kulisse: tuerme3d.js
// Jedes Handy spielt für sich (keine Wartezeit) und schreibt nach p/<id> = { r, mv, score, left, best, tw, fin }.
// mv ist die Zugfolge; daraus wird der Stand nach einem Neuladen wiederhergestellt.
// Ablauf: setup → play (mit Countdown) → reveal → play … → final
// ------------------------------------------------------------
import { css, avatar, slider, hostTimer, morph, barHtml, ranking, winnersTitle, CROWN } from './kit.js';
import { between, humansDone } from '../js/bots.js';
import { createTowers } from './tuerme3d.js';
import { POS, TOWER, makeDeck, fresh, stock, isOpen, fits, moves, stuck, step, code, replay, bonus, botMove } from './turm-regeln.js';

const COUNT = 3600;                                          // Austeilen und Countdown
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'K'], LONG = { 1: 'Ass', 11: 'Bube', 12: 'Dame', 13: 'König' }, SUITS = { C: 'Kreuz', S: 'Pik', H: 'Herz', D: 'Karo' };
const SHAPE = {
  H: '<path d="M0 9C-13 0-11-9-5.500-9-2.800-9-.900-7.500 0-5.400.9-7.500 2.800-9 5.500-9 11-9 13 0 0 9Z"/>', D: '<path d="M0-10.500 7.500 0 0 10.500-7.500 0Z"/>',
  S: '<path d="M0-10C3-5 9.500-2 9.500 3.200 9.500 7 4.800 8 1.700 5.200L3.400 10H-3.400L-1.700 5.200C-4.800 8-9.500 7-9.500 3.200-9.500-2-3-5 0-10Z"/>',
  C: '<circle cy="-5" r="4.700"/><circle cx="-5" cy="2.200" r="4.700"/><circle cx="5" cy="2.200" r="4.700"/><path d="M0-3 3.600 10H-3.600Z"/>' };
const faces = new Map();
function face(c) {
  if (faces.has(c)) return faces.get(c);
  const [r, s] = c.split('|'), t = RANKS[r], red = s === 'H' || s === 'D';
  const out = `<svg viewBox="0 0 100 150" aria-hidden="true"><rect width="100" height="150" rx="13" fill="#FFFBF2"/><path d="M0 110V137A13 13 0 0 0 13 150H87A13 13 0 0 0 100 137V110Q50 130 0 110Z" fill="${red ? '#FFE3DA' : '#E7E3F1'}"/><rect x="1.500" y="1.500" width="97" height="147" rx="11.500" fill="none" stroke="#BFB09C" stroke-width="3"/><g fill="${red ? '#D42338' : '#231733'}"><text x="50" y="66" text-anchor="middle" font-family="Gabarito, system-ui, sans-serif" font-weight="800" font-size="${t === '10' ? 66 : 74}" ${t === '10' ? 'textLength="76" lengthAdjust="spacingAndGlyphs"' : ''}>${t}</text><g transform="translate(50 110) scale(2.700)">${SHAPE[s]}</g></g></svg>`;
  faces.set(c, out); return out;
}
const BACK = '<svg viewBox="0 0 100 150" aria-hidden="true"><rect width="100" height="150" rx="13" fill="#FFF1D8"/><rect x="7" y="7" width="86" height="136" rx="8" fill="#5B2A86"/><path d="M50 7 93 50V7ZM50 7 7 50V7ZM50 143 93 100V143ZM50 143 7 100V143Z" fill="#7C3FB0"/><g fill="#F2BE55"><path d="M37 100V62H41V68H46V62H54V68H59V62H63V100ZM33 60 50 34 67 60Z"/><circle cx="50" cy="31" r="4"/></g><path d="M46 100V88Q50 81 54 88V100Z" fill="#5B2A86"/></svg>';
const JOKER = '<svg viewBox="0 0 100 150" aria-hidden="true"><defs><linearGradient id="tzj" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFD66E"/><stop offset=".5" stop-color="#FF7FA8"/><stop offset="1" stop-color="#6EE7E0"/></linearGradient></defs><rect width="100" height="150" rx="13" fill="#FFFBF2"/><rect x="7" y="7" width="86" height="136" rx="8" fill="url(#tzj)"/><path d="M50 30 60 60 91 61 66 80 75 110 50 92 25 110 34 80 9 61 40 60Z" fill="#fff"/><path d="M50 45 57 65 77 66 61 79 67 99 50 87Z" fill="#FFE9B0"/></svg>';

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
.tz-c.cov .f svg { filter: brightness(.72); } .tz-c.off { visibility: hidden; }
.tz-c.gone .in { animation: tz-hop .38s; } @keyframes tz-hop { 45% { transform: translateZ(90px) rotateX(24deg) rotateY(-14deg); } }
.tz-c.no { animation: tz-no .3s; } @keyframes tz-no { 25% { translate: -5px 0; } 60% { translate: 5px 0; } }
.tz-c.wildon:not(.gone):not(.st):not(.cov) .f { box-shadow: 0 0 0 2.500px #FFE08A, 0 0 12px 3px rgba(255,214,110,.8); }
.tz-hit { position: absolute; border: 0; background: none; padding: 0; opacity: 1; z-index: 300; border-radius: 12px; -webkit-tap-highlight-color: transparent; } .tz-hit.call { animation: tz-call 1s ease-in-out infinite alternate; } @keyframes tz-call { to { box-shadow: 0 0 0 4px var(--accent), 0 0 20px 4px var(--accent); } }
.tz-lab { position: absolute; z-index: 301; transform: translate(-50%, -50%); padding: 1px 9px 2px; border-radius: 10px; background: rgba(25,6,30,.85); color: #fff; font-family: var(--display); font-weight: 700; font-size: 14px; white-space: nowrap; pointer-events: none; }
.tz-top { position: absolute; left: 14px; right: 14px; top: 10px; z-index: 4; display: flex; justify-content: space-between; align-items: flex-start; pointer-events: none; } .tz-top b { font-family: var(--display); font-weight: 800; font-size: 30px; line-height: 1; color: #fff; text-shadow: 0 2px 0 rgba(30,0,40,.6), 0 0 14px rgba(30,0,40,.5); font-variant-numeric: tabular-nums; } .tz-top small { display: block; font-size: 13px; font-weight: 600; color: #FFD9C7; text-shadow: 0 1px 2px rgba(30,0,40,.8); }
.tz-run { text-align: right; } .tz-run b { display: inline-block; color: #FFE08A; animation: tz-pop .3s cubic-bezier(.3,1.7,.5,1); } @keyframes tz-pop { from { transform: scale(1.7); } }
.tz-fx { position: absolute; left: var(--fx); top: var(--fy); z-index: 310; transform: translate(-50%, -50%); font-family: var(--display); font-weight: 800; font-size: 21px; color: #fff; text-shadow: 0 2px 0 #5B1147, 0 0 9px #5B1147; animation: tz-fx .95s both; pointer-events: none; white-space: nowrap; } .tz-fx.big { font-size: 27px; color: #FFE08A; animation-duration: 1.7s; }
@keyframes tz-fx { 0% { opacity: 0; scale: .4; } 18% { opacity: 1; scale: 1.15; } 60% { opacity: 1; } 100% { opacity: 0; translate: 0 -48px; } }
.tz-count { position: absolute; left: 0; right: 0; top: 18%; z-index: 320; text-align: center; font-family: var(--display); font-weight: 800; font-size: 96px; line-height: 1; color: #fff; text-shadow: 0 6px 0 #5B1147, 0 0 30px #5B1147; pointer-events: none; animation: tz-cd .9s both; } .tz-count.go { font-size: 64px; } @keyframes tz-cd { 0% { opacity: 0; scale: 2; } 25% { opacity: 1; scale: 1; } 80% { opacity: 1; } 100% { opacity: 0; scale: .8; } }
.tz-end { position: absolute; left: 50%; bottom: 16px; z-index: 320; transform: translateX(-50%); width: max-content; max-width: 88%; padding: 13px 22px 15px; border-radius: 22px; background: #FFFBF2; color: #2B0F33; text-align: center; box-shadow: 0 6px 0 rgba(30,0,40,.55); animation: tz-in .45s cubic-bezier(.3,1.5,.5,1); } .tz-end b { display: block; font-family: var(--display); font-weight: 800; font-size: 25px; line-height: 1.1; } .tz-end span { font-size: 14px; line-height: 1.3; } @keyframes tz-in { from { scale: 0; } }
.tz-rules { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.38; } .tz-ex { display: flex; justify-content: center; align-items: center; gap: 8px; padding: 2px 0 6px; } .tz-ex svg { width: 50px; filter: drop-shadow(0 4px 3px rgba(0,0,0,.35)); } .tz-ex svg:nth-child(even) { transform: translateY(-6px); }
.tz-pills { display: grid; background: var(--bg-2); border-radius: 16px; padding: 4px; gap: 3px; box-shadow: inset 0 2px 0 rgba(0,0,0,.3); } .tz-pills button { min-height: 46px; border: 0; border-radius: 12px; background: none; font-family: var(--display); font-size: 16px; font-weight: 600; color: var(--muted); } .tz-pills button[aria-pressed="true"] { background: var(--accent); color: var(--on-accent); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.4), 0 3px 0 var(--accent-edge); }
@media (max-height: 600px) { .tz-stage { min-height: 300px; } .tz-top b { font-size: 24px; } }
@media (prefers-reduced-motion: reduce) { .tz-c, .tz-c .in { transition-duration: .01s; } .tz-c.gone .in, .tz-hit.call { animation: none; } }
`;

export function mount(ctx) {
  css('tz-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false, wrote = 0;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-turm')); } catch { return null; } })();
  const defaults = { secs: 90, rounds: 3, ...(saved || {}) };
  let s = null, roundKey = '', dealt = true, fx = [], fxN = 0, miss = null, ticks = [], view = null, making = false, layKey = '', sentAt = 0;
  const A = (p, n) => avatar(esc, p, n);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const here = (id) => players.some((p) => p.id === id);
  const mine = () => ctx.isPlayer && (g?.order || []).includes(ctx.me);
  const entry = (id) => (g?.p?.[id]?.r === g?.round ? g.p[id] : null);
  const end = () => g.start + g.settings.secs * 1000;
  const live = () => g?.phase === 'play' && Date.now() >= g.start && Date.now() < end();

  // =========================================================
  // Haupthandy = Spielleitung (Karten geben, Zeit, Wertung)
  // =========================================================
  function hostLogic() {
    if (busy || (g?.no || 0) < wrote) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase !== 'play') { timer.clear(); return; }
    const on = g.order.filter(here), all = on.length > 0 && on.every((id) => entry(id)?.fin != null || (byId(id).online === false && !byId(id).bot));
    if (all) timer.arm(`e${g.round}`, Math.max(g.start, Date.now()) + 2200, score); else timer.arm(`t${g.round}`, end() + 1500, score);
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
    for (const id of g.order) { const e = entry(id) || {}; gains[id] = e.score || 0; scores[id] = (scores[id] || 0) + gains[id]; info[id] = { left: e.left ?? 28, best: e.best || 0 }; }
    write({ phase: g.round >= g.settings.rounds ? 'final' : 'reveal', gains, scores, info, no: (g.no || 0) + 1 });
  }

  // ---------- Computer ----------
  const memo = new Map();
  function stateOf(id) { const mv = entry(id)?.mv || '', m = memo.get(id); if (m && m.mv === mv && m.r === g.round && m.deck === g.deck[0] + g.deck[1]) return m.s; const st = replay(g.deck, mv); memo.set(id, { mv, r: g.round, deck: g.deck[0] + g.deck[1], s: st }); return st; }
  function bot(id, lvl) {
    if (!live() || !g.order.includes(id) || entry(id)?.fin != null) return null;
    const st = stateOf(id);
    return { key: `m${g.round}-${st.mv.length}`, wait: between(...[[2300, 4200], [1500, 2900], [900, 1900]][lvl]) + (st.mv ? 0 : 700), hurry: humansDone(players, (p) => !g.order.includes(p.id) || entry(p.id)?.fin != null),
      run: () => { const m = botMove(st, lvl), n = m && step(st, m); if (n) return save(id, n); return null; } };
  }

  // =========================================================
  // Eigenes Spiel
  // =========================================================
  function save(id, st) {
    const over = stuck(st), left = (end() - Date.now()) / 1000, b = over ? bonus(st, left) : 0;
    return db.set(`${ctx.path}/p/${id}`, { r: g.round, mv: st.mv, score: st.score + b, left: st.left, best: st.best, tw: progress(st).map((x) => Math.round(x * 100)), fin: over ? Math.max(0, Math.round(left)) : null });
  }
  // wer nur zuschaut, sieht die Türme des Führenden wachsen
  const lead = () => { const e = (g.order || []).map(entry).filter(Boolean).sort((a, b) => b.score - a.score)[0]; return e?.tw ? e.tw.map((v) => v / 100) : [0, 0, 0]; };
  const shown = () => (s ? progress(s) : lead());
  const progress = (st) => TOWER.map((t, i) => (st.gone[i] ? 1 : t.filter((k) => st.gone[k]).length / t.length));
  // Kam mein Stand nicht an (Funkloch), nochmal senden
  const check = setInterval(() => { if (s && s.mv && g?.phase === 'play' && mine() && entry(ctx.me)?.mv !== s.mv && Date.now() - sentAt > 700) { sentAt = Date.now(); save(ctx.me, s); } }, 400);
  const at = (i) => pos().card[i];
  function play(m) {
    if (!s || !live() || stuck(s)) return;
    const n = step(s, m);
    if (!n) { if (m !== 'd' && m !== 'j') { miss = { i: m.charCodeAt(0) - 65, t: Date.now() }; draw(); setTimeout(() => { miss = null; draw(); }, 320); } return; }
    const i = m === 'd' || m === 'j' ? null : m.charCodeAt(0) - 65; s = n;
    if (i != null) { const [x, y] = at(i); pop(`+${n.gain}`, x, y); try { navigator.vibrate?.(Math.min(25, 6 + n.run * 2)); } catch { /* egal */ } }
    if (n.up != null) { view?.burst(n.up); pop(n.left ? `${n.towers.length}. Turm!` : 'Alle Türme!', stage().w / 2, stage().h * .3, true); }
    view?.set(progress(s)); sentAt = Date.now(); save(ctx.me, s); draw();
  }
  function pop(text, x, y, big) { fx = [...fx.filter((f) => Date.now() - f.t < 1700).slice(-5), { id: ++fxN, text, x, y, big, t: Date.now() }]; setTimeout(draw, 1750); }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-turm', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }
  const move = (a, el) => { if (a === 'card') play(code(+el.dataset.i)); if (a === 'stock') play('d'); if (a === 'joker') play('j'); };
  function onDown(e) { const el = e.target.closest('[data-a]'); if (el && !el.disabled && ['card', 'stock', 'joker'].includes(el.dataset.a)) { e.preventDefault(); move(el.dataset.a, el); } }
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
    return { cw, big, y3, base, card: POS.map(([r, c]) => [x0 + cw / 2 + c * dx, y3 - (3 - r) * rs]), stock: [w * .19, h - 12 - bh / 2], open: [w * .5, h - 12 - bh / 2], joker: [w * .81, h - 12 - bh / 2], bh, top: y3 - 3 * rs - cw * .75 };
  }
  function board() {
    const P = pos(), px = (v) => v.toFixed(1) + 'px', order = new Map(), now = live() && s && !stuck(s); let n = 0, nx = 29;
    order.set(28, n++);
    for (const m of s.mv) { if (m === 'd') order.set(nx++, n++); else if (m === 'j') order.set(52, n++); else order.set(m.charCodeAt(0) - 65, n++); }
    const card = (i) => {
      const o = order.get(i), out = dealt && o != null, tab = i < 28, c = s.deck[i]; let cls = '', x, y, k = 1, z, d = 0, r = 0, up = false;
      if (out) { [x, y] = P.open; z = 100 + o; r = ((i * 37) % 13) - 6; up = true; cls = 'gone'; if (o < n - 3) cls += ' off'; }
      else if (tab && dealt) { [x, y] = P.card[i]; k = 1 / P.big; z = POS[i][0] * 10; up = isOpen(s, i); cls = up ? '' : 'dn cov'; if (!s.mv) d = i * 38; }
      else { [x, y] = i === 52 ? P.joker : P.stock; z = i === 52 ? 60 : 80 - i; const deep = i === 52 ? 0 : Math.max(0, Math.min(7, i - s.next)); y -= deep ? -deep * .9 + 6 : 0; x += deep * .7; cls = i === 52 ? 'st jk' : 'st dn'; if (dealt && i !== 52 && i >= s.next + 8) cls += ' off'; }
      const show = up || i === 52 || (tab && dealt) || i < s.next + 2;
      return `<button class="tz-c ${cls} ${s.wild ? 'wildon' : ''} ${miss?.i === i ? 'no' : ''}" tabindex="${up && !out ? 0 : -1}" ${tab && dealt && !out ? `data-a="card" data-i="${i}"` : ''} ${tab && up && !out && now ? '' : 'disabled'} aria-label="${i === 52 ? 'Joker' : up ? `${SUITS[c.split('|')[1]]} ${LONG[c.split('|')[0]] || c.split('|')[0]}` : 'verdeckte Karte'}" style="--cw:${px(P.cw * P.big)};--x:${px(x)};--y:${px(y)};--k:${k.toFixed(3)};--r:${r}deg;z-index:${z}${d ? `;--d:${d}ms;--fd:${d + 260}ms` : ''}${out && o < n - 3 ? ';--vd:.4s' : ''}"><span class="in"><span class="f">${show ? (i === 52 ? JOKER : face(c)) : ''}</span><span class="b">${i === 52 ? '' : BACK}</span></span></button>`;
    };
    const area = ([x, y], a, label, on, call) => `<button class="tz-hit ${call ? 'call' : ''}" data-a="${a}" aria-label="${label}" ${on ? '' : 'disabled'} style="left:${px(x - P.cw * P.big / 2 - 6)};top:${px(y - P.bh / 2 - 6)};width:${px(P.cw * P.big + 12)};height:${px(P.bh + 12)}"></button>`;
    const none = now && !moves(s).length, left = stock(s);
    return `<div class="tz-board">${Array.from({ length: 53 }, (_, i) => card(i)).join('')}
      ${area(P.stock, 'stock', `Nächste Karte, noch ${left}`, now && left > 0, none && left > 0)}${area(P.joker, 'joker', 'Joker einsetzen', now && s.joker, none && !left && s.joker)}
      ${stuck(s) ? '' : `<span class="tz-lab" style="left:${px(P.stock[0])};top:${px(P.stock[1] - P.bh / 2 - 6)}">${left ? `noch ${left}` : 'leer'}</span><span class="tz-lab" style="left:${px(P.joker[0])};top:${px(P.joker[1] - P.bh / 2 - 6)}">${s.joker ? 'Joker' : s.wild ? 'Joker aktiv' : 'Joker weg'}</span>`}</div>`;
  }
  function chips() {
    const others = g.order.filter((id) => id !== ctx.me || !mine()); if (!others.length) return '';
    return `<div class="tz-chips">${others.map((id) => { const e = entry(id), tw = e?.tw || [0, 0, 0]; return `<div class="tz-chip ${e?.fin != null ? 'fin' : ''}">${A(byId(id), 26)}<span class="in"><span class="nm">${esc(byId(id).name)}</span><b>${e?.score || 0}</b></span><span class="tz-mini">${tw.map((v) => `<i style="--p:${v}%"></i>`).join('')}</span></div>`; }).join('')}</div>`;
  }
  function vPlay() {
    const now = Date.now(), wait = g.start - now, on = mine() && s, over = on && (stuck(s) || now >= end()), b = on && stuck(s) ? entry(ctx.me)?.score || s.score : s?.score;
    const cd = wait > 0 ? (wait < 3000 ? `<div class="tz-count" data-key="c${Math.ceil(wait / 1000)}">${Math.ceil(wait / 1000)}</div>` : '<span data-key="c"></span>') : now - g.start < 800 ? '<div class="tz-count go" data-key="cgo">Los!</div>' : '<span data-key="c"></span>';
    const rest = g.order.filter((id) => here(id) && entry(id)?.fin == null).length;
    const box = over && wait <= 0 ? `<div class="tz-end" data-key="e"><b>${!s.left ? 'Alles abgeräumt!' : stuck(s) ? 'Kein Zug mehr' : 'Zeit ist um'}</b><span>${!s.left ? `Bonus +${(entry(ctx.me)?.score || s.score) - s.score}` : `Noch ${s.left} ${s.left === 1 ? 'Karte' : 'Karten'} übrig`}${rest && now < end() ? `<br>Warten auf ${rest} ${rest === 1 ? 'Spieler' : 'weitere'} …` : ''}</span></div>` : '<span data-key="e0"></span>';
    const fxs = fx.filter((f) => now - f.t < 1700).map((f) => `<span class="tz-fx ${f.big ? 'big' : ''}" data-key="f${f.id}" style="--fx:${f.x.toFixed(0)}px;--fy:${f.y.toFixed(0)}px">${f.text}</span>`).join('');
    return `${chips()}<div data-key="bar${g.round}${wait > 0 ? 'w' : ''}" data-keep>${wait > 0 ? '<div class="k-time"><span style="animation:none"></span></div>' : barHtml(g.start, g.settings.secs)}</div>
      <div class="tz-stage" data-key="stage"><div class="tz-sky" data-key="sky" data-keep></div>
        <div class="tz-top"><div>${on ? `<b>${b}</b>` : ''}<small>${g.settings.rounds > 1 ? `Runde ${g.round} von ${g.settings.rounds}` : 'Punkte'}</small></div><div class="tz-run">${on && s.run > 1 ? `<b data-key="r${s.run}">${s.run}er</b><small>Serie</small>` : ''}</div></div>
        ${on ? board() : '<div class="tz-end"><b>Alle räumen ab</b><span>Hier wachsen die Türme von dem, der gerade führt.</span></div>'}<div>${cd}${box}</div><div>${fxs}</div></div>`;
  }
  function vSetup() {
    const st = g.settings, n = players.length;
    const rules = `<div class="card stack" style="gap:11px"><div class="tz-ex">${['7|H', '8|S', '9|D', '8|C', '7|S'].map(face).join('')}</div><ul class="tz-rules">
      <li>Alle bekommen <b>dieselben Karten</b> und räumen gleichzeitig drei Türme ab.</li>
      <li>Weg darf jede freie Karte, die <b>genau eins höher oder tiefer</b> ist als deine offene. Farben sind egal, das Ass passt an die 2 und an den König.</li>
      <li><b>Lange Serien zählen:</b> Die erste Karte bringt 10, die zweite 20, die dritte 30 und so weiter. Eine neue Karte vom Stapel beendet die Serie.</li>
      <li>Der <b>Joker</b> passt einmal pro Runde auf alles. Für jeden Turm gibt es Extrapunkte, für alle drei einen dicken Bonus plus Restzeit.</li></ul></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    return `${rules}<div class="card stack" style="gap:16px">${slider(esc, 'secs', 'Zeit pro Runde', st.secs, 45, 180, 15, fmt)}</div>
      <div class="stack" style="gap:7px"><span class="label">Runden</span><div class="tz-pills" style="grid-template-columns:repeat(4,1fr)">${[1, 3, 5, 7].map((v) => `<button data-a="set" data-k="rounds" data-v="${v}" aria-pressed="${st.rounds === v}">${v}</button>`).join('')}</div></div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 1 && n <= 12 ? '' : 'disabled'}>${n < 1 ? 'Mindestens 1 Spieler' : 'Losspielen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }
  function vEnd() {
    const fin = g.phase === 'final', list = g.order.filter(here).map(byId), alone = list.length === 1, top = [...list].sort((a, b) => (g.gains?.[b.id] || 0) - (g.gains?.[a.id] || 0))[0];
    const note = Object.fromEntries(list.map((p) => { const i = g.info?.[p.id] || {}; return [p.id, `${i.left ? `${i.left} ${i.left === 1 ? 'Karte' : 'Karten'} übrig` : 'alles abgeräumt'}, beste Serie ${i.best || 0}`]; }));
    return `<div class="k-center" style="padding:10px 0">${CROWN}<h1>${alone ? `${g.scores?.[list[0].id] || 0} Punkte` : fin ? winnersTitle(esc, list, g.scores || {}) : `Runde ${g.round}: ${top ? esc(top.name) : ''}`}</h1>${fin ? '' : `<p class="muted" style="margin:0">Noch ${g.settings.rounds - g.round} ${g.settings.rounds - g.round === 1 ? 'Runde' : 'Runden'}</p>`}</div>
      ${ranking(esc, list, g.scores || {}, { me: ctx.me, gains: g.settings.rounds > 1 ? g.gains : null, note })}
      <div class="grow"></div>
      ${ctx.isHost ? (fin ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<button class="btn" data-a="next">Nächste Runde</button>') : `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy ${fin ? 'entscheidet, wie es weitergeht' : 'startet die nächste Runde'}.</p>`}`;
  }

  function track() {            // neue Runde: Stand holen, Karten austeilen, Uhr stellen
    const k = g?.phase === 'play' ? `${g.round}-${g.start}` : '';
    if (k === roundKey) return;
    roundKey = k; ticks.forEach(clearTimeout); ticks = []; fx = []; miss = null;
    if (!k) return;
    s = mine() ? replay(g.deck, entry(ctx.me)?.mv) : null; const t = Date.now();
    dealt = t > g.start - 2600 || !!s?.mv; view?.set(shown(), !dealt);
    const later = (at, f = draw) => { if (at > t) ticks.push(setTimeout(f, at - t)); };
    if (!dealt) later(g.start - 3300, () => { dealt = true; draw(); });
    for (const x of [3000, 2000, 1000]) later(g.start - x + 5); later(g.start + 5); later(g.start + 820); later(end() + 10);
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
