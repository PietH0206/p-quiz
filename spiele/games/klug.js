// ------------------------------------------------------------
// SECHSMALKLUG (1–8 Spieler): Wissensspiel auf dem Brett
// Würfeln, ziehen, Frage beantworten. Auf den sechs Steinfeldern gibt es Steine, wer genug hat, holt sich in der Mitte
// die Schlussfrage. Die anderen raten bei jeder Frage mit: drei richtige geben einen 50:50-Joker.
// Brett und Regeln: klug-regeln.js · Fragen: klug-fragen.js · 3D: brett3d.js
// Spieler schicken act/<id> = { no, t: 'roll' | 'go' | 'pick' | 'answer' | 'joker', v } und guess/<id> = { qn, i }
// Ablauf: setup → roll → move → (pick) → ask → reveal → roll … → final
// ------------------------------------------------------------
import { css, avatar, slider, hostTimer, morph, barHtml, shuffle, pick, pickFresh, markSeen, countFresh, CROWN } from './kit.js';
import { between, humansDone } from '../js/bots.js';
import { FRAGEN } from './klug-fragen.js';
import { createBoard, DIE_MS, STEP_MS } from './brett3d.js';
import { KAT, NEU, FELDER, DEFAULTS, REIHE, WISSEN, ziele, hat, zahl, botZiel } from './klug-regeln.js';

const SHOW = 4800, GRACE = 3500, T_ROLL = 25, T_MOVE = 35, T_PICK = 20;
const ico = (d, s = 20, w = 2) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const gem = (k, on) => `<svg class="g ${on ? 'on' : ''}" viewBox="0 0 20 22" style="--g:${KAT[k].c}" aria-hidden="true"><path d="M10 1.500l8 4.700v9.600l-8 4.700l-8-4.700V6.200z"/>${on ? '<path class="l" d="M10 5l4.800 2.800L10 10.600 5.200 7.800z"/>' : ''}</svg>`;
const CSS = `
.kl { display: flex; flex-direction: column; gap: 8px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.kl-ps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .kl-ps.few { grid-template-columns: repeat(var(--n), 1fr); }
.kl-p { display: flex; flex-direction: column; gap: 3px; padding: 5px 6px 6px; border-radius: 12px; background: var(--surface); min-width: 0; } .kl-p .t { display: flex; align-items: center; gap: 5px; min-width: 0; font-weight: 600; font-size: 13px; line-height: 1.2; } .kl-p .t span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kl-p.now { background: var(--accent); color: var(--on-accent); } .kl-p .avatar { box-shadow: 0 0 0 1.500px rgba(0,0,0,.35); }
.kl-g { display: flex; gap: 2px; padding: 2px 3px; border-radius: 8px; background: rgba(10,6,24,.5); } .g { width: 100%; max-width: 15px; min-width: 0; flex: 1; } .g path { fill: rgba(255,255,255,.13); } .g.on path { fill: var(--g); stroke: rgba(255,255,255,.85); stroke-width: 1.6; } .g .l, .g.on .l { fill: rgba(255,255,255,.5); stroke: none; }
.kl-main { position: relative; flex: 1; display: flex; flex-direction: column; gap: 8px; min-height: 420px; }
.kl-stage { position: relative; flex: 1; min-height: 260px; max-height: 520px; margin: 0 -14px; } .kl-view { position: absolute; inset: 0; }
.kl-leg { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; } .kl-leg div { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 11.500px; font-weight: 600; color: var(--muted); white-space: nowrap; } .kl-leg i { display: grid; place-items: center; width: 30px; height: 26px; border-radius: 8px; color: #fff; }
.kl-say { min-height: 44px; } .kl-say b { display: block; font-family: var(--display); font-weight: 800; font-size: 21px; line-height: 1.15; } .kl-say.me b { color: var(--accent-2); } .kl-say small { display: block; font-size: 14px; line-height: 1.3; color: var(--muted); }
.kl-foot { min-height: 56px; display: grid; align-items: end; } .kl-foot .btn { margin: 0; }
.kl-cats { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; } .kl-cats button { display: flex; align-items: center; gap: 9px; min-height: 54px; padding: 0 12px; border: 0; border-radius: 15px; color: #fff; font-family: var(--display); font-weight: 700; font-size: 16px; text-align: left; line-height: 1.1; box-shadow: inset 0 -4px 0 rgba(0,0,0,.22), 0 3px 0 rgba(0,0,0,.3); } .kl-cats svg { flex: none; }
.kl-sheet { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; gap: 10px; overflow: auto; border-radius: 22px; background: var(--bg-2); box-shadow: 0 0 0 1px var(--line), 0 -10px 40px rgba(0,0,0,.4); animation: kl-up .38s cubic-bezier(.2,.9,.3,1.1); } @keyframes kl-up { from { transform: translateY(60px); opacity: 0; } }
.kl-kat { display: flex; align-items: center; gap: 10px; padding: 12px 15px 13px; color: #fff; background: var(--k); box-shadow: inset 0 -4px 0 rgba(0,0,0,.18); font-family: var(--display); font-weight: 800; font-size: 19px; line-height: 1.1; } .kl-kat span { flex: 1; } .kl-kat em { padding: 4px 10px 5px; border-radius: 11px; background: #fff; color: #2A2140; font-style: normal; font-size: 14px; }
.kl-in { display: flex; flex-direction: column; gap: 10px; flex: 1; padding: 0 14px 14px; } .kl-q { margin: 2px 0 4px; font-family: var(--display); font-weight: 700; font-size: 23px; line-height: 1.2; text-wrap: balance; flex: 1; display: grid; align-items: center; min-height: 84px; }
.kl-as { display: grid; gap: 9px; } .kl-a { display: flex; align-items: center; gap: 10px; min-height: 54px; padding: 6px 14px 9px; border: 0; border-radius: 15px; background: var(--surface-hi); color: var(--text); font-weight: 600; font-size: 17px; line-height: 1.2; text-align: left; box-shadow: 0 4px 0 var(--edge); } .kl-a span:first-child { flex: 1; } .kl-a:disabled { opacity: 1; } .kl-a:not(:disabled):active { transform: translateY(3px); box-shadow: 0 1px 0 var(--edge); }
.kl-a.sel { background: var(--accent); color: var(--on-accent); box-shadow: 0 4px 0 var(--accent-edge); } .kl-a.ok { background: #2F9E64; color: #fff; box-shadow: 0 4px 0 #1C6B42; } .kl-a.no { background: #C93B46; color: #fff; box-shadow: 0 4px 0 #84212A; } .kl-a.weg { opacity: .25; } .kl-a .w { display: flex; } .kl-a .w .avatar { margin-left: -6px; box-shadow: 0 0 0 2px rgba(0,0,0,.35); }
.kl-b { min-height: 48px; display: flex; align-items: center; gap: 10px; font-size: 14.500px; line-height: 1.3; color: var(--muted); } .kl-b b { display: block; color: var(--text); font-family: var(--display); font-weight: 800; font-size: 19px; line-height: 1.15; } .kl-b > div { flex: 1; } .kl-b.gut b { color: var(--ok); } .kl-b.schlecht b { color: var(--danger); }
.kl-jk { flex: none; min-height: 46px; padding: 0 15px; border: 0; border-radius: 14px; background: var(--accent); color: var(--on-accent); font-family: var(--display); font-weight: 800; font-size: 16px; box-shadow: 0 4px 0 var(--accent-edge); }
.kl-pop { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%); padding: 8px 20px 10px; border-radius: 19px; background: #FFF8EE; color: #2A2140; font-family: var(--display); font-weight: 800; font-size: 25px; white-space: nowrap; box-shadow: 0 5px 0 rgba(0,0,0,.3); pointer-events: none; animation: kl-pop 1.700s both; } @keyframes kl-pop { 0% { opacity: 0; scale: .3; } 14% { opacity: 1; scale: 1.12; } 22% { scale: 1; } 80% { opacity: 1; } 100% { opacity: 0; } }
.kl-rules { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.38; }
.kl-pills { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; } .kl-pills button { min-height: 48px; border: 0; border-radius: 14px; background: var(--surface); color: var(--text); font-family: var(--display); font-weight: 600; font-size: 16px; box-shadow: 0 3px 0 var(--edge); } .kl-pills [aria-pressed="true"] { background: var(--accent); color: var(--on-accent); box-shadow: 0 3px 0 var(--accent-edge); }
.kl-win { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 10px 0; text-align: center; } .kl-win h1, .kl-win p { margin: 0; } .kl-row .kl-g { padding: 4px 6px; }
.kl-row { display: flex; align-items: center; gap: 11px; min-height: 54px; } .kl-row .nm { flex: 1; min-width: 0; font-weight: 600; } .kl-row small { display: block; font-weight: 400; font-size: 13.500px; color: var(--muted); } .kl-row .kl-g { width: 108px; }
@media (max-height: 700px) { .kl { gap: 6px; } .kl:has(.kl-sheet) .kl-ps .kl-g { display: none; } .kl:has(.kl-sheet) .kl-q { min-height: 48px; } .kl-main { min-height: 350px; gap: 5px; } .kl-stage { min-height: 200px; } .kl-q { font-size: 20px; min-height: 60px; } .kl-a { min-height: 46px; font-size: 16px; } .kl-as { gap: 7px; } .kl-kat { padding: 8px 13px 10px; font-size: 17px; } .kl-foot { min-height: 50px; } .kl-foot .btn { min-height: 48px; } .kl-say { min-height: 38px; } .kl-say b { font-size: 18px; } }
`;

export function mount(ctx) {
  css('kl-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false, wrote = 0, board = null, making = false;
  const timer = hostTimer(), late = new Set();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-klug')); } catch { return null; } })();
  const defaults = { ...DEFAULTS, ...(saved || {}) };
  let sent = 0, guessed = {}, walkEnd = 0, walkNo = 0, dieEnd = 0, dieKey = '';
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: g?.names?.[id] || '?', color: '#5C5C64' };
  const name = (id) => esc(byId(id).name), here = (id) => players.some((p) => p.id === id);
  const later = (ms, fn = draw) => { const t = setTimeout(() => { late.delete(t); if (!gone) fn(); }, Math.max(0, ms)); late.add(t); };
  const cur = () => g.order[g.turn], mine = () => ctx.isPlayer && cur() === ctx.me;
  const fertig = (id = cur()) => zahl(g.stones?.[id]) >= g.settings.need;
  const jokers = (id) => g.jokers?.[id] || 0;
  const walking = () => Date.now() < walkEnd, rolling = () => Date.now() < dieEnd;
  const actor = () => (g.phase === 'pick' ? g.chooser : cur());
  const free = () => ctx.isPlayer && actor() === ctx.me && sent !== g.no && !walking() && !rolling();
  const wege = () => ziele(g.pos[cur()], g.die, g.stones?.[cur()] || 0, g.settings.need);
  const rightAt = () => g.mix.indexOf(0);

  // =========================================================
  // Haupthandy = Spielleitung
  // =========================================================
  function hostLogic() {
    if (busy || (g?.no || 0) < wrote) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'setup' || g.phase === 'final') { timer.clear(); return; }
    if (g.order.some((id) => !here(id))) { leave(); return; }
    if (g.phase === 'reveal') { timer.arm(`v${g.no}`, g.since + SHOW, next); return; }
    const who = actor(), a = g.act?.[who], ok = a && a.no === g.no, off = players.find((p) => p.id === who)?.online === false;
    const end = (secs) => g.since + (off ? 4000 : secs * 1000 + 900);
    if (g.phase === 'roll') { if (ok && a.t === 'roll') roll(); else timer.arm(`r${g.no}${off}`, end(T_ROLL), roll); return; }
    if (g.phase === 'move') { const z = wege(); if (ok && a.t === 'go' && z[a.v]) go(a.v, z); else timer.arm(`m${g.no}${off}`, end(T_MOVE), () => { const w = wege(); go(botZiel(w, g.stones?.[cur()], g.settings.need, 1), w); }); return; }
    if (g.phase === 'pick') { if (ok && a.t === 'pick' && KAT[a.v]) ask(a.v, g.kind); else timer.arm(`p${g.no}${off}`, end(T_PICK), () => ask(Math.floor(Math.random() * 6), g.kind)); return; }
    // Frage läuft
    if (g.given == null) {
      if (ok && a.t === 'joker' && jokers(who) && !g.hide) { const wrong = shuffle([0, 1, 2, 3].filter((i) => g.mix[i] !== 0)).slice(0, 2); write({ hide: wrong, jokers: { ...g.jokers, [who]: jokers(who) - 1 }, no: g.no + 1 }); return; }
      if (ok && a.t === 'answer' && g.mix[a.v] != null) { write({ given: a.v, givenAt: Date.now(), no: g.no + 1 }); return; }
      timer.arm(`q${g.qn}${off}`, end(g.settings.secs), reveal);
    } else {
      const done = humansDone(players.filter((p) => p.id !== who && g.order.includes(p.id)), (p) => g.guess?.[p.id]?.qn === g.qn) || !players.some((p) => !p.bot && p.online !== false && p.id !== who && g.order.includes(p.id));
      timer.arm(`g${g.qn}${done}`, done ? g.givenAt + 700 : g.givenAt + GRACE, reveal);
    }
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); if (set) wrote = 0; if (u.no) wrote = u.no; } finally { busy = false; if (ctx.isHost && !gone) hostLogic(); }
  }
  function start() {
    const order = shuffle(players.map((p) => p.id)).slice(0, 8), all = (v) => Object.fromEntries(order.map((id) => [id, v]));
    write({ phase: 'roll', settings: g.settings, names: Object.fromEntries(players.map((p) => [p.id, p.name])), order, turn: 0, run: 0, pos: all(0), stones: all(0), jokers: all(1), stars: all(0), right: all(0), asked: all(0), tips: all(0), qn: 0, no: (g.no || 0) + 1, since: Date.now() + 500 }, true);
  }
  const base = (o = {}) => ({ no: g.no + 1, act: null, since: Date.now(), ...o });
  function begin(turn, run, u = {}) {            // Zug beginnen; wer schon mit genug Steinen in der Mitte steht, bekommt gleich eine neue Schlussfrage
    const id = g.order[turn], st = u.stones || g.stones;
    if (g.pos[id] === 0 && zahl(st?.[id]) >= g.settings.need) return write(base({ ...u, phase: 'pick', kind: 'ende', turn, run, die: null, path: null, chooser: waehler(turn) }));
    write(base({ ...u, phase: 'roll', turn, run, die: null, path: null }));
  }
  const waehler = (turn) => g.order[(turn + 1) % g.order.length];
  function roll() { if (busy || g?.phase !== 'roll') return; write(base({ phase: 'move', die: 1 + Math.floor(Math.random() * 6), path: null, since: Date.now() + DIE_MS })); }
  function go(to, z) {
    if (busy || g?.phase !== 'move') return;
    const id = cur(), f = FELDER[to], u = { pos: { ...g.pos, [id]: to }, path: z[to] }, at = Date.now() + z[to].length * STEP_MS + 450;
    if (f.neu) return write(base({ ...u, phase: 'roll', since: at }));
    if (f.mitte) return write(base({ ...u, phase: 'pick', kind: fertig() ? 'ende' : 'frei', chooser: fertig() ? waehler(g.turn) : id, since: at }));
    ask(f.cat, f.stein && !hat(g.stones?.[id], f.cat) ? 'stein' : 'normal', u, at);
  }
  const passt = (f) => (g.settings.level === 0 ? f.l < 3 : g.settings.level === 2 ? f.l > 1 : true);
  function ask(cat, kind, u = {}, at = Date.now()) {
    if (busy) return;
    const pool = FRAGEN.map((f, i) => i).filter((i) => FRAGEN[i].k === cat && passt(FRAGEN[i])), q = pool[pickFresh('klug', pool.map((i) => FRAGEN[i].q), 1)[0]];
    markSeen('klug', FRAGEN[q].q);
    write(base({ ...u, phase: 'ask', cat, kind, q, mix: shuffle([0, 1, 2, 3]), qn: (g.qn || 0) + 1, given: null, givenAt: null, guess: null, hide: null, since: at }));
  }
  function reveal() {
    if (busy || g?.phase !== 'ask') return;
    const id = cur(), ok = g.given != null && g.mix[g.given] === 0, plus = (o, k, n = 1) => ({ ...(o || {}), [k]: (o?.[k] || 0) + n });
    let stones = g.stones, stars = { ...(g.stars || {}) }, jk = { ...(g.jokers || {}) }, tips = { ...(g.tips || {}) }; const won = [];
    if (ok && g.kind === 'stein') stones = { ...stones, [id]: (stones?.[id] || 0) | 1 << g.cat };
    for (const p of g.order) if (p !== id && g.guess?.[p]?.qn === g.qn && g.mix[g.guess[p].i] === 0) { tips[p] = (tips[p] || 0) + 1; stars[p] = (stars[p] || 0) + 1; if (stars[p] >= 3) { stars[p] = 0; if ((jk[p] || 0) < 3) { jk[p] = (jk[p] || 0) + 1; won.push(p); } } }
    write(base({ phase: 'reveal', ok, stones, stars, jokers: jk, tips, won: won.length ? won : null, run: g.run + 1, asked: plus(g.asked, id), right: ok ? plus(g.right, id) : g.right || {} }));
  }
  function next() {
    if (busy || g?.phase !== 'reveal') return;
    if (g.ok && g.kind === 'ende') { write(base({ phase: 'final', winner: cur() })); return; }
    if (g.ok && g.run < REIHE) begin(g.turn, g.run); else begin((g.turn + 1) % g.order.length, 0);
  }
  function leave() {
    const id = cur(), order = g.order.filter(here); if (!order.length) { ctx.endGame(); return; }
    if (here(id) && here(actor())) { write({ order, turn: order.indexOf(id), no: g.no + 1 }); return; }
    if (here(id)) { write(base({ order, turn: order.indexOf(id), chooser: order[(order.indexOf(id) + 1) % order.length] })); return; }
    const rest = [...g.order.slice(g.turn), ...g.order.slice(0, g.turn)].find(here), t = order.indexOf(rest); g = { ...g, order }; begin(t, 0, { order });
  }

  // ---------- Computer ----------
  function bot(id, lvl) {
    if (!g?.order?.includes(id) || g.phase === 'reveal' || g.phase === 'final' || g.phase === 'setup') return null;
    const act = (t, v = null) => () => db.set(`${ctx.path}/act/${id}`, { no: g.no, t, v }), lag = Math.max(0, g.since - Date.now());
    if (g.phase === 'ask' && id !== cur()) {
      if (g.guess?.[id]?.qn === g.qn) return null; const qn = g.qn;
      return { key: 'g' + qn, wait: lag + between(2500, 9000), hurry: g.given != null, run: () => db.set(`${ctx.path}/guess/${id}`, { qn, i: weiss(lvl) }) };
    }
    if (actor() !== id) return null;
    if (g.phase === 'roll') return { key: 'r' + g.no, wait: lag + between(700, 1400), run: act('roll') };
    if (g.phase === 'move') return { key: 'm' + g.no, wait: lag + between(700, 1700), run: () => act('go', botZiel(wege(), g.stones?.[id], g.settings.need, lvl))() };
    if (g.phase === 'pick') return { key: 'p' + g.no, wait: lag + between(1200, 2200), run: act('pick', Math.floor(Math.random() * 6)) };
    if (g.given != null) return null;
    return { key: 'a' + g.no, wait: lag + between(3000, 7500), run: () => act('answer', weiss(lvl))() };
  }
  const weiss = (lvl) => (Math.random() < WISSEN[lvl][FRAGEN[g.q].l - 1] ? rightAt() : pick([0, 1, 2, 3].filter((i) => g.mix[i] !== 0 && !g.hide?.includes(i))));

  // =========================================================
  // Eingaben
  // =========================================================
  const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* egal */ } };
  function act(t, v = null) {
    if (!free()) return; const no = g.no; sent = no; buzz(t === 'roll' ? [20, 40, 20, 40, 30] : 12);
    db.set(`${ctx.path}/act/${ctx.me}`, { no, t, v }); draw(); later(4000, () => { if (g?.no === no && sent === no) { sent = 0; draw(); } });
  }
  function answer(i) {
    if (g?.phase !== 'ask' || !ctx.isPlayer || g.hide?.includes(i)) return;
    if (mine()) { if (g.given == null) act('answer', i); return; }
    if (!g.order.includes(ctx.me) || guessed.qn === g.qn) return;
    guessed = { qn: g.qn, i }; buzz(12); db.set(`${ctx.path}/guess/${ctx.me}`, guessed); draw();
  }
  function setSetting(k, v) { const settings = { ...g.settings, [k]: v }; try { localStorage.setItem('ps-klug', JSON.stringify(settings)); } catch { /* egal */ } db.update(ctx.path, { settings }); }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a, v = Number(el.dataset.v);
    if (a === 'roll') act('roll'); if (a === 'pick') act('pick', v); if (a === 'joker') act('joker'); if (a === 'answer') answer(v);
    if (!ctx.isHost) return;
    if (a === 'set') setSetting(el.dataset.k, v);
    if (a === 'start') { el.disabled = true; start(); }
    if (a === 'again') write({ phase: 'setup', settings: g.settings, no: g.no || 0 }, true);
    if (a === 'end') ctx.endGame();
  }
  const fmt = { secs: (v) => v + ' s' };
  const onInput = (e) => { const k = e.target.dataset.range, o = k && ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = (fmt[k] || String)(e.target.value); };
  const onChange = (e) => { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); };

  // =========================================================
  // Darstellung
  // =========================================================
  function vSetup() {
    const s = g.settings, n = Math.min(8, players.length), min = Math.max(5, Math.round((.6 + .44 * n) * s.need ** 1.25 / 5) * 5), list = FRAGEN.filter(passt).map((f) => f.q);
    const rules = `<div class="card stack" style="gap:12px"><ul class="kl-rules">
      <li>Würfeln und auf ein leuchtendes Feld ziehen. Dort kommt eine <b>Frage aus der Kategorie des Feldes</b>.</li>
      <li>Wer richtig antwortet, darf weitermachen, höchstens <b>${REIHE} Fragen</b> hintereinander.</li>
      <li>Auf den <b>sechs Ecken</b> geht es um die Steine, einen pro Kategorie. Fehlt dir der Stein noch, darfst du dort auch mit übrigen Schritten anhalten. Das helle Würfelfeld heißt: gleich noch mal würfeln.</li>
      <li>Mit <b>${s.need} Steinen</b> geht es in die Mitte zur <b>Schlussfrage</b>. Der nächste Spieler sucht dafür die Kategorie aus. Richtig beantwortet, gewonnen.</li>
      <li><b>Mitraten lohnt sich:</b> Alle tippen bei jeder Frage geheim mit. Drei richtige Tipps geben einen <b>50:50-Joker</b>.</li></ul>
      <div class="kl-leg">${legend()}</div></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="kl-win"><h1>Gleich geht’s los</h1><p class="muted">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    const pills = (k, o) => `<div class="kl-pills">${o.map(([v, t]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${s[k] === v}">${t}</button>`).join('')}</div>`;
    return `${rules}
      <div class="stack" style="gap:7px"><span class="label">Steine bis zur Schlussfrage</span>${pills('need', [[3, '3'], [4, '4'], [5, '5'], [6, 'Alle 6']])}<span class="muted small">Dauert mit ${n === 1 ? 'einem Spieler' : `${n} Spielern`} ungefähr ${min} Minuten</span></div>
      <div class="stack" style="gap:7px"><span class="label">Fragen</span>${pills('level', [[0, 'Leicht'], [1, 'Gemischt'], [2, 'Schwer']])}<span class="muted small">${list.length} Fragen, davon ${countFresh('klug', list)} hier noch nie gestellt</span></div>
      <div class="card stack" style="gap:16px">${slider(esc, 'secs', 'Zeit pro Frage', s.secs, 15, 60, 5, fmt.secs)}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 1 && players.length <= 8 ? '' : 'disabled'}>${players.length < 1 ? 'Mindestens 1 Spieler' : players.length > 8 ? 'Höchstens 8 Spieler' : 'Losspielen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }
  const legend = () => KAT.map((k) => `<div><i style="background:${k.c}">${ico(k.d, 18, 2.2)}</i>${k.kurz === 'Film & Musik' ? 'Film' : k.kurz}</div>`).join('');
  const gems = (id) => `<div class="kl-g" aria-label="${zahl(g.stones?.[id])} von 6 Steinen">${KAT.map((_, k) => gem(k, hat(g.stones?.[id], k))).join('')}</div>`;
  const strip = () => `<div class="kl-ps ${g.order.length < 4 ? 'few' : ''}" style="--n:${g.order.length}">${g.order.map((id, i) => `<div class="kl-p ${i === g.turn ? 'now' : ''}"><div class="t">${A(byId(id), 20)}<span>${id === ctx.me ? 'Du' : name(id)}</span></div>${gems(id)}</div>`).join('')}</div>`;
  const sheetOpen = () => (g.phase === 'ask' || g.phase === 'reveal') && !walking();
  function say() {
    const id = actor(), me = ctx.isPlayer && id === ctx.me, f = FELDER[g.pos[cur()]]; let t, s = '';
    if (walking()) { t = `${mine() ? 'Du ziehst' : `${name(cur())} zieht`} …`; s = f.mitte ? 'Ab in die Mitte' : f.neu ? 'Auf ein Würfelfeld' : f.stein ? `Zum Steinfeld ${KAT[f.cat].name}` : KAT[f.cat].name; }
    else if (g.phase === 'roll') { t = me ? 'Du bist dran' : `${name(id)} ist dran`; s = f.neu ? (me ? 'Würfelfeld: gleich noch mal würfeln' : 'Würfelfeld: noch ein Wurf') : fertig() ? (me ? 'Du hast genug Steine, ab in die Mitte!' : 'Hat genug Steine und muss in die Mitte') : g.run ? (me ? 'Richtig, du darfst weitermachen' : 'Darf weitermachen') : me ? 'Würfeln, dann ziehen' : 'Würfelt gleich'; }
    else if (g.phase === 'move') { t = rolling() ? 'Der Würfel rollt …' : me ? `Eine ${g.die}! Wohin?` : `${name(id)} hat eine ${g.die}`; s = rolling() ? '' : me ? 'Tippe auf ein leuchtendes Feld' : 'Sucht sich ein Feld aus'; }
    else if (g.phase === 'pick') { const e = g.kind === 'ende'; t = e ? (mine() ? 'Deine Schlussfrage!' : `Schlussfrage für ${name(cur())}`) : me ? 'Freie Wahl in der Mitte' : `${name(id)} ist in der Mitte`; s = me ? (e ? 'Such die Kategorie aus, die am schwersten fällt' : 'Welche Kategorie möchtest du?') : `${name(id)} sucht die Kategorie aus`; }
    else { t = ''; }
    return `<div class="kl-say ${me && !walking() ? 'me' : ''}"><b>${t}</b><small>${s}</small></div>`;
  }
  function foot() {
    if (g.phase === 'pick' && !walking() && actor() === ctx.me && ctx.isPlayer) return `<div class="kl-cats">${KAT.map((k, i) => `<button data-a="pick" data-v="${i}" style="background:${k.c}" ${free() ? '' : 'disabled'}>${ico(k.d, 24)}${k.name}</button>`).join('')}</div>`;
    return `<div class="kl-leg">${legend()}</div><div class="kl-foot">${g.phase === 'roll' && free() ? '<button class="btn" data-a="roll">Würfeln</button>' : ''}</div>`;
  }
  function sheet() {
    if (!sheetOpen()) return '<span data-key="0"></span>';
    const f = FRAGEN[g.q], k = KAT[g.cat], id = cur(), rev = g.phase === 'reveal', me = mine(), play = ctx.isPlayer && g.order.includes(ctx.me), my = me ? (g.given ?? null) : guessed.qn === g.qn ? guessed.i : null;
    const wait = me && sent === g.no && !rev;
    const who = (i) => (rev ? g.order.filter((p) => (p === id ? g.given === i : g.guess?.[p]?.qn === g.qn && g.guess[p].i === i)) : []);
    const btn = (m, i) => { const w = who(i), off = g.hide?.includes(i), c = rev ? (m === 0 ? 'ok' : g.given === i ? 'no' : '') : my === i ? 'sel' : ''; return `<button class="kl-a ${c} ${off ? 'weg' : ''}" data-a="answer" data-v="${i}" ${rev || off || !play || my != null || wait ? 'disabled' : ''}><span>${esc(f.a[m])}</span>${w.length ? `<span class="w">${w.map((p) => A(byId(p), 24)).join('')}</span>` : ''}</button>`; };
    let b, cls = '';
    if (rev) {
      cls = g.ok ? 'gut' : 'schlecht'; const st = g.kind === 'stein', du = me;
      const t = g.ok ? (st ? `${du ? 'Du holst' : `${name(id)} holt`} den Stein!` : g.kind === 'ende' ? `${du ? 'Du gewinnst' : `${name(id)} gewinnt`}!` : 'Richtig!') : g.given == null ? 'Die Zeit ist um' : 'Leider falsch';
      const tip = !me && play ? (my == null ? '' : g.mix[my] === 0 ? (g.won?.includes(ctx.me) ? 'Dein Tipp stimmt, du bekommst einen Joker!' : `Dein Tipp stimmt, noch ${3 - (g.stars?.[ctx.me] || 0)} bis zum Joker`) : 'Dein Tipp war falsch') : '';
      const n = g.ok ? (g.kind === 'ende' ? '' : g.run < REIHE ? (du ? 'Du darfst weitermachen' : `${name(id)} macht weiter`) : `${REIHE} Fragen geschafft, der Nächste ist dran`) : g.order.length > 1 ? `Weiter mit ${g.order[(g.turn + 1) % g.order.length] === ctx.me ? 'dir' : name(g.order[(g.turn + 1) % g.order.length])}` : 'Gleich noch ein Versuch';
      b = `<div><b>${t}</b>${tip || n}</div>`;
    } else if (me) b = g.given != null || wait && sent ? `<div><b>${g.given != null ? 'Eingeloggt' : 'Moment …'}</b>Die anderen dürfen noch kurz mitraten</div>` : `<div><b>Deine Frage</b>Tippe auf die richtige Antwort</div>${jokers(id) && !g.hide ? `<button class="kl-jk" data-a="joker">50:50${jokers(id) > 1 ? ` (${jokers(id)})` : ''}</button>` : ''}`;
    else b = `<div><b>${name(id)} ${g.given != null ? 'hat geantwortet' : 'ist gefragt'}</b>${!play ? (g.given != null ? 'Gleich kommt die Lösung' : 'Die anderen raten mit') : my != null ? 'Dein Tipp ist drin' : g.given != null ? 'Schnell noch mitraten!' : 'Rate mit für deinen Joker'}</div>`;
    return `<div class="kl-sheet" data-key="q${g.qn}"><div class="kl-kat" style="--k:${k.c}">${ico(k.d, 26, 2.2)}<span>${k.name}</span>${g.kind === 'stein' ? '<em>Um den Stein</em>' : g.kind === 'ende' ? '<em>Schlussfrage</em>' : ''}</div>
      <div class="kl-in"><div data-key="b${rev ? 'x' : g.since}" data-keep>${rev ? '<div class="k-time" style="opacity:0"></div>' : barHtml(g.since, g.settings.secs)}</div><div class="kl-q"><span>${esc(f.q)}</span></div><div class="kl-as">${g.mix.map(btn).join('')}</div><div class="kl-b ${cls}">${b}</div></div></div>`;
  }
  function vPlay() {
    const f = FELDER[g.pos[cur()]], pop = g.phase === 'roll' && f.neu && !walking() ? `<div class="kl-pop" data-key="n${g.no}">Nochmal würfeln!</div>` : '<span data-key="0"></span>';
    return `${strip()}<div class="kl-main" data-key="main"><div class="kl-stage" data-key="stage"><div class="kl-view" data-key="view" data-keep></div>${pop}</div>${say()}${foot()}${sheet()}</div>`;
  }
  function vFinal() {
    const w = g.winner, list = [...g.order].sort((a, b) => (b === w) - (a === w) || zahl(g.stones?.[b]) - zahl(g.stones?.[a]) || (g.right?.[b] || 0) - (g.right?.[a] || 0));
    return `<div class="kl-win">${CROWN}${A(byId(w), 76)}<h1>${w === ctx.me ? 'Du bist' : `${name(w)} ist`} sechsmalklug!</h1><p class="muted">Schlussfrage richtig beantwortet</p></div>
      <div class="card stack" style="gap:4px">${list.map((id) => `<div class="kl-row">${A(byId(id), 34)}<span class="nm">${id === ctx.me ? 'Du' : name(id)}<small>${g.right?.[id] || 0} von ${g.asked?.[id] || 0} richtig${g.tips?.[id] ? `, ${g.tips[id]}-mal gut mitgeraten` : ''}</small></span>${gems(id)}</div>`).join('')}</div>
      <div class="grow"></div>${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }
  async function stage() {
    const host = ctx.root.querySelector('.kl-view');
    if (board && board.host !== host) { board.dispose(); board = null; }
    if (!host) return;
    if (!board) {
      if (making) return; making = true;
      const b = await createBoard(host, { tap(i) { if (g?.phase === 'move') act('go', i); }, landed() { if (mine()) buzz(25); } }); making = false;
      if (gone || !host.isConnected) { b.dispose(); return; } board = b; board.host = host; draw(); return;
    }
    const id = cur();
    board.sync({ still: sheetOpen(), targets: g.phase === 'move' && !rolling() ? Object.keys(wege()).map(Number).filter(() => sent !== g.no) : [], die: { val: g.die || 0, key: dieKey }, need: fertig() ? [] : [0, 1, 2, 3, 4, 5].filter((k) => !hat(g.stones?.[id], k)),
      pawns: g.order.map((p) => ({ id: p, color: byId(p).color, pos: g.pos[p], cur: p === id, path: p === id ? g.path : null })) });
  }
  function track(old) {
    if (!g?.order) { return; }
    if (g.phase === 'move' && old?.phase !== undefined && dieKey !== `d${g.no}` && g.die) { const neu = old?.phase === 'roll'; dieKey = `d${g.no}`; if (neu) { dieEnd = Date.now() + DIE_MS; later(DIE_MS + 20); } }
    if (g.path?.length && walkNo !== `${g.qn}|${g.path.join()}|${g.turn}` && old?.phase === 'move' && g.phase !== 'move') { walkNo = `${g.qn}|${g.path.join()}|${g.turn}`; const ms = g.path.length * STEP_MS + 450; walkEnd = Date.now() + ms; later(ms + 20); }
  }
  function draw() {
    if (gone) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const v = g.phase === 'setup' ? vSetup : g.phase === 'final' ? vFinal : vPlay;
    morph(ctx.root, `<div class="kl" data-key="${v.name}">${v()}</div>`); stage();
  }

  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => { const old = g; g = v; track(old); if (ctx.isHost) hostLogic(); draw(); });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() { gone = true; stop(); timer.clear(); late.forEach(clearTimeout); board?.dispose(); ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange); }
  };
}
