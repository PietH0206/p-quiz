// ------------------------------------------------------------
// JULE (2–8 Spieler): Kneipenspiel mit drei Würfeln, Becher und 11 Deckeln, auch Schocken genannt
// Regeln und Computer: jule-regeln.js · 3D-Tisch: becher3d.js
// Das Haupthandy würfelt und führt die Deckel. Spieler schicken act/<id> = { at, t: 'roll', held, six } | { at, t: 'stay' }
// Ablauf: setup → first (ein Würfel: wer beginnt?) → roll → show → roll … → reveal (Hälfte vorbei) → … → final
// ------------------------------------------------------------
import { css, avatar, slider, hostTimer, morph, barHtml } from './kit.js';
import { between } from '../js/bots.js';
import { dieSvg } from './wuerfel3d.js';
import { createTable, ROLL_MS } from './becher3d.js';
import { DEFAULTS, rate, active, limit, dealing, settle, nextOrder, keepOf, throwDice, canSix, botMove } from './jule-regeln.js';

const NO = [false, false, false];
const CSS = `
.jl { display: flex; flex-direction: column; gap: 9px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.jl-head { display: flex; justify-content: space-between; gap: 10px; font-size: 14px; font-weight: 600; color: var(--muted); } .jl-head b { color: var(--text); }
.jl-stage { position: relative; flex: 1; min-height: 300px; max-height: 560px; margin: 0 -12px; } .jl-view { position: absolute; inset: 0; }
.jl-t { display: flex; flex-direction: column; align-items: center; gap: 2px; width: max-content; max-width: 108px; } .jl-t .r { display: flex; align-items: center; position: relative; } .jl-t .avatar { box-shadow: 0 0 0 2px rgba(0,0,0,.45); }
.jl-t .nm { max-width: 84px; padding: 0 7px 1px; border-radius: 8px; background: rgba(16,12,6,.72); color: #FFF8EE; font-size: 12.500px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jl-t .c { margin-left: -5px; min-width: 21px; height: 21px; padding: 0 5px; border-radius: 11px; background: #F3E3C0; color: #3A1E0C; font-family: var(--display); font-weight: 800; font-size: 14px; line-height: 21px; text-align: center; box-shadow: 0 2px 0 rgba(0,0,0,.4); } .jl-t .c.z { opacity: .55; }
.jl-t.now .avatar { box-shadow: 0 0 0 3px var(--accent), 0 0 16px 3px var(--accent); } .jl-t.now .nm { background: var(--accent); color: var(--on-accent); } .jl-t.out { opacity: .45; } .jl-t .w { display: flex; gap: 3px; height: 7px; } .jl-t .w i { width: 7px; height: 7px; border-radius: 50%; background: #FFF8EE; box-shadow: 0 1px 2px #000; }
.jl-res { padding: 1px 9px 2px; border-radius: 10px; background: #FFF8EE; color: #2A160A; font-family: var(--display); font-weight: 800; font-size: 14px; white-space: nowrap; box-shadow: 0 2px 0 rgba(0,0,0,.4); animation: jl-pop .35s cubic-bezier(.3,1.7,.5,1); } .jl-res.best { background: linear-gradient(#FFDE7A, #FFB92E); } .jl-res.worst { background: #E5484D; color: #fff; } @keyframes jl-pop { from { transform: scale(0); } }
.jl-fx { position: absolute; left: 50%; top: 41%; transform: translate(-50%, -50%); padding: 7px 20px 9px; border-radius: 19px; background: linear-gradient(#FFDE7A, #FFB92E); color: #3A2000; font-family: var(--display); font-weight: 800; font-size: 28px; line-height: 1.1; text-align: center; white-space: nowrap; box-shadow: 0 5px 0 rgba(0,0,0,.35); pointer-events: none; animation: jl-fx 1.9s both; } .jl-fx small { display: block; font-size: 14px; font-weight: 600; } @keyframes jl-fx { 0% { opacity: 0; scale: .3; } 13% { opacity: 1; scale: 1.14; } 20% { scale: 1; } 82% { opacity: 1; } 100% { opacity: 0; } }
.jl-say { min-height: 44px; } .jl-say b { display: block; font-family: var(--display); font-weight: 800; font-size: 20px; line-height: 1.15; } .jl-say.me b { color: var(--accent-2); } .jl-say small { display: block; font-size: 14px; line-height: 1.3; color: var(--muted); }
.jl-six { display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%; min-height: 44px; border: 0; border-radius: 14px; background: var(--surface-hi); color: var(--text); font-family: var(--body); font-weight: 600; font-size: 15px; box-shadow: 0 3px 0 var(--edge); } .jl-six svg { width: 24px; height: 24px; }
.jl-mid { display: grid; min-height: 51px; }
.jl-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; min-height: 58px; } .jl-acts .btn { margin: 0; padding: 0 6px; line-height: 1.1; } .jl-acts .one { grid-column: 1 / -1; }
.jl-val { display: grid; grid-template-columns: repeat(5, auto); justify-content: space-between; gap: 4px; padding: 7px 10px; border-radius: 14px; background: var(--bg-2); } .jl-val span { padding: 3px 6px; border-radius: 9px; font-size: 12.500px; line-height: 1.15; font-weight: 600; text-align: center; color: var(--muted); } .jl-val b { display: block; font-family: var(--display); font-weight: 800; font-size: 16px; color: var(--text); } .jl-val .on { background: var(--accent); color: var(--on-accent); } .jl-val .on b { color: inherit; }
.jl-rules { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.38; }
.jl-list { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 7px 12px; font-size: 15px; } .jl-list .d { display: flex; gap: 4px; } .jl-list svg { width: 26px; height: 26px; display: block; } .jl-list b { font-family: var(--display); font-weight: 800; font-size: 17px; text-align: right; }
.jl-pills { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; } .jl-pills button { min-height: 48px; border: 0; border-radius: 14px; background: var(--surface); color: var(--text); font-family: var(--display); font-weight: 600; font-size: 16px; box-shadow: 0 3px 0 var(--edge); } .jl-pills [aria-pressed="true"] { background: var(--accent); color: var(--on-accent); box-shadow: 0 3px 0 var(--accent-edge); }
.jl-row { display: flex; align-items: center; gap: 11px; min-height: 50px; } .jl-row .nm { flex: 1; min-width: 0; font-weight: 600; } .jl-row small { display: block; font-weight: 400; color: var(--muted); font-size: 13.500px; } .jl-row .d { display: flex; gap: 4px; } .jl-row .d svg { width: 26px; height: 26px; }
.jl-lose { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 14px 0; } .jl-lose h1 { margin: 0; } .jl-lose p { margin: 0; }
@media (max-width: 350px) { .jl-val { padding: 4px; } .jl-val span { padding: 3px 4px; font-size: 11.500px; } .jl-six { font-size: 13.500px; gap: 4px; } }
@media (max-height: 700px) { .jl { gap: 6px; } .jl-stage { min-height: 250px; } .jl-acts { min-height: 50px; } .jl .btn { min-height: 48px; } .jl-say { min-height: 38px; } .jl-say b { font-size: 18px; } .jl-val { padding: 4px 8px; } }
`;

export function mount(ctx) {
  css('jl-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false, wrote = 0, table = null, making = false;
  const timer = hostTimer(), late = new Set(), rollEnds = {}, seenN = {};
  const saved = (() => { try { const neu = JSON.parse(localStorage.getItem('ps-jule2')); if (neu) return neu; const { total, ...alt } = JSON.parse(localStorage.getItem('ps-jule')) || {}; return alt; } catch { return null; } })();
  const defaults = { ...DEFAULTS, halves: 2, ...(saved || {}) };
  let held = [...NO], sent = '', turnKey = '', rollEnd = 0, showAt = 0, showNo = null;
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: g?.names?.[id] || '?', color: '#5C5C64' };
  const nm = (id) => (id === ctx.me ? 'Du' : esc(byId(id).name));
  const here = (id) => players.some((p) => p.id === id);
  const row = (id) => g?.r?.[id] || {};
  const lidsTxt = (n) => `${n} Deckel`;
  const later = (ms, fn = draw) => { const t = setTimeout(() => { late.delete(t); if (!gone) fn(); }, ms); late.add(t); };
  const inRound = () => ctx.isPlayer && (g?.order || []).includes(ctx.me);
  const live = () => g?.phase === 'roll' || g?.phase === 'first', first = () => g?.phase === 'first';
  const still = () => Object.values(rollEnds).every((t) => Date.now() >= t);      // kein Becher mehr in Bewegung
  const myGo = () => live() && inRound() && active(g).includes(ctx.me);
  const stepOf = (id) => `${g.round}.${row(id).n || 0}`;
  const free = () => myGo() && sent !== stepOf(ctx.me) && Date.now() >= rollEnd && still();
  const showLen = () => 500;             // kurz schauen, dann wandern die Deckel

  // =========================================================
  // Haupthandy = Spielleitung
  // =========================================================
  function hostLogic() {
    if (busy || (g?.no || 0) < wrote) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'setup' || g.phase === 'final') { timer.clear(); return; }
    if (g.all.some((id) => !here(id))) { leave(); return; }
    if (g.phase === 'show') { timer.arm(`s${g.no}`, g.since + showLen() + 4000, next); return; }
    if (g.phase === 'reveal') { timer.clear(); return; }
    const on = active(g);
    if (!on.length) { timer.arm(`e${g.no}`, g.ready || 0, reveal); return; }
    const r = { ...(g.r || {}) }; let hit = false;
    for (const id of on) {
      const a = g.act?.[id], x = row(id); if (!a || a.at !== stepOf(id)) continue;
      if (a.t === 'roll' && (x.n || 0) < limit(g, id) && !(x.n && !a.six && [0, 1, 2].every((i) => a.held?.[i]))) { r[id] = thrown(id, a.held, a.six); hit = true; }
      if (a.t === 'stay' && x.n) { r[id] = { ...x, done: true }; hit = true; }
    }
    if (hit) { commit(r); return; }
    const off = on.every((id) => players.find((p) => p.id === id)?.online === false);
    timer.arm(`z${g.since}${off}${on.join()}`, g.since + (off ? 4000 : g.settings.secs * 1000 + 900), () => {        // Zeit um: wer noch nicht gewürfelt hat, bekommt einen Wurf
      if (busy || !live()) return;
      const q = { ...(g.r || {}) }; for (const id of active(g)) q[id] = { ...(row(id).n ? row(id) : thrown(id, NO, false)), done: true }; commit(q);
    });
  }
  function thrown(id, h, six) {
    const x = row(id), keep = x.n ? keepOf(x.d, h, six) : [0, 0, 0], n = (x.n || 0) + 1;
    if (first()) { const z = throwDice([0]); return { t: Date.now(), d: [z[0], z[0], z[0]], k: NO, n, done: true }; }
    return { t: Date.now(), d: throwDice(keep), k: keep.map(Boolean), n, done: n >= limit(g, id) };
  }
  function commit(r) {
    const before = active(g).join(), rolled = Object.keys(r).some((id) => r[id].n !== row(id).n), after = active({ ...g, r });
    const u = { r, no: g.no + 1 }, t = Date.now() + (rolled ? ROLL_MS : 0);
    if (rolled) u.ready = t + (first() ? 2700 : 1300); else if (!after.length) u.ready = Math.max(g.ready || 0, Date.now() + 500);
    if (after.length && !after.every((id) => before.includes(id))) u.since = t;       // die Nächsten sind dran
    write(u);
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); if (set) wrote = 0; if (u.no) wrote = u.no; } finally { busy = false; if (ctx.isHost && !gone) hostLogic(); }
  }
  const round = (all, caps, stack, lead) => ({ phase: 'roll', all, caps, stack, order: nextOrder(all, caps, stack, lead), r: null, act: null, hold: null, res: null, round: (g.round || 0) + 1, no: (g.no || 0) + 1, since: Date.now() + 700, ready: 0 });
  function start() {
    const all = players.map((p) => p.id).slice(0, 8);
    write({ settings: g.settings, names: Object.fromEntries(players.map((p) => [p.id, p.name])), everyone: all, half: 1, losers: null, stats: null, ...toss(all, all) }, true);
  }
  // Auslosen: jeder ein Würfel, die höchste Zahl beginnt, bei Gleichstand noch mal unter den Besten
  const toss = (all, who) => ({ ...round(all, {}, g.settings.total, all[0]), phase: 'first', order: who });
  const best = () => { const top = Math.max(...g.order.map((id) => row(id).d?.[0] || 0)); return g.order.filter((id) => row(id).d?.[0] === top); };
  const after = (id) => { const a = g.all, k = a.indexOf(id); return [...a.slice(k + 1), ...a.slice(0, k + 1)].find(here); };      // der Nächste in der Reihe
  function reveal() {
    if (busy || !live() || active(g).length) return;
    if (first()) { const b = best(); write(b.length > 1 ? toss(g.all, b) : round(g.all, {}, g.settings.total, b[0])); return; }
    const res = settle(g), stats = { ...(g.stats || {}) };
    for (const id of g.order) { const s = { lost: 0, ...(stats[id] || {}) }, d = row(id).d; if (id === res.worst) s.lost++; if (!s.best || rate(d, g.settings).v > rate(s.best, g.settings).v) s.best = d; stats[id] = s; }
    write({ phase: 'show', res, stats, no: g.no + 1, since: Date.now() });
  }
  function next() {
    if (busy || g?.phase !== 'show') return;
    const { caps, stack, worst, lost } = g.res;
    if (!lost) { write(round(g.all, caps, stack, worst)); return; }      // wer die Runde verloren hat, beginnt die nächste
    const losers = [...(g.losers || []).filter(here), worst], fin = g.half === 3 || g.settings.halves === 1 || (g.half === 2 && (losers.length < 2 || losers[0] === worst));
    write(fin ? { phase: 'final', loser: worst, losers, no: g.no + 1 } : { phase: 'reveal', losers, no: g.no + 1 });
  }
  function nextHalf() {
    if (busy || g?.phase !== 'reveal') return;
    const L = g.losers || [], half = g.half + 1, all = half === 3 ? L : g.everyone.filter(here);
    write({ half, ...round(all, {}, g.settings.total, L[L.length - 1]) });
  }
  function leave() {              // jemand ist gegangen: seine Deckel kommen zurück in die Mitte
    const gonners = g.all.filter((id) => !here(id)), all = g.all.filter(here), everyone = g.everyone.filter(here);
    if (g.half === 3 && all.length < 2) { write({ phase: 'final', loser: gonners[0], all, everyone, no: g.no + 1 }); return; }
    if (all.length < 2) { ctx.endGame(); return; }
    if (first()) { write({ everyone, ...toss(all, all) }); return; }
    if (g.phase === 'reveal') { const losers = (g.losers || []).filter(here); write(losers.length || g.half === 1 ? { all, everyone, losers, no: g.no + 1, ...(g.half === 2 && losers.length < 2 ? { phase: 'final', loser: losers[0] } : {}) } : { phase: 'final', loser: gonners[0], all, everyone, no: g.no + 1 }); return; }
    const from = g.phase === 'show' && !g.res.lost ? g.res : g, caps = { ...(from.caps || {}) }; let stack = from.stack || 0;
    for (const id of gonners) { stack += caps[id] || 0; delete caps[id]; }
    const lead = g.phase === 'show' ? g.res.worst : g.order[0], from2 = here(lead) ? lead : after(lead);
    write({ everyone, ...round(all, caps, stack, from2) });
  }

  // ---------- Computer ----------
  function bot(id, lvl) {
    if (!live() || !active(g).includes(id)) return null;
    const x = row(id), n = x.n || 0;
    return { key: stepOf(id), wait: n ? ROLL_MS + between(500, 1500) : Math.max(0, g.since - Date.now()) + between(200, 1300), run: async () => {
      const at = stepOf(id), known = g.order.filter((p) => p !== id && row(p).done).map((p) => rate(row(p).d, g.settings).v), a = botMove({ d: x.d, n, max: limit(g, id), lead: id === g.order[0], others: g.order.length - 1, empty: !g.stack, known }, lvl);
      if (n && a.t === 'roll' && !a.six && a.held.some(Boolean)) { await db.set(`${ctx.path}/hold/${id}`, { at, h: a.held }); await new Promise((ok) => setTimeout(ok, 1000)); }      // erst zeigen, was liegen bleibt
      if (!gone && live() && stepOf(id) === at) await db.set(`${ctx.path}/act/${id}`, { at, ...a });
    } };
  }

  // =========================================================
  // Eingaben
  // =========================================================
  function act(a) {
    if (!free()) return;
    const at = stepOf(ctx.me); sent = at; try { navigator.vibrate?.(a.t === 'roll' ? [20, 40, 20, 40, 30] : 15); } catch { /* egal */ }
    db.set(`${ctx.path}/act/${ctx.me}`, { at, ...a }); draw();
    later(4000, () => { if (g && sent === stepOf(ctx.me)) { sent = ''; draw(); } });
  }
  function tapDie(i) {
    if (!free() || !row(ctx.me).n) return;
    held = held.map((h, k) => (k === i ? !h : h)); db.set(`${ctx.path}/hold/${ctx.me}`, { at: stepOf(ctx.me), h: held }); try { navigator.vibrate?.(8); } catch { /* egal */ } draw();
  }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-jule2', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'roll') act({ t: 'roll', held, six: false });
    if (a === 'six') act({ t: 'roll', held, six: true });
    if (a === 'stay') act({ t: 'stay' });
    if (!ctx.isHost) return;
    if (a === 'set') setSetting(el.dataset.k, Number(el.dataset.v));
    if (a === 'start') { el.disabled = true; start(); }
    if (a === 'next') nextHalf();
    if (a === 'again') write({ phase: 'setup', settings: g.settings, no: g.no || 0, round: g.round || 0 }, true);
    if (a === 'end') ctx.endGame();
  }
  const fmt = { secs: (v) => v + ' s' };
  const onInput = (e) => { const k = e.target.dataset.range, o = k && ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = (fmt[k] || String)(e.target.value); };
  const onChange = (e) => { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); };

  // =========================================================
  // Darstellung
  // =========================================================
  function vSetup() {
    const s = g.settings, n = players.length;
    const list = [[[4, 2, 1], 'Jule', `${s.jule}, später alle`], [[1, 1, 1], '7 Ärsche', 7], [[6, 1, 1], '6 bis 2 Ärsche', '6 bis 2'], [[5, 5, 5], 'Pasch', s.general], [[4, 5, 6], 'Straße', s.strasse], [[6, 5, 3], 'Alles andere', 1]];
    const rules = `<div class="card stack" style="gap:12px"><ul class="jl-rules">
      <li><b>Start:</b> Jeder würfelt mit einem Würfel, die höchste Zahl fängt an. Danach geht es immer der Reihe nach, und alle sehen jeden Wurf.</li>
      <li><b>Verteilen:</b> Jeder würfelt <b>genau einmal</b>. Alle Straßen, Pasche, Ärsche und Julen werden <b>zusammengezählt</b>, und der schlechteste Wurf bekommt so viele Deckel aus der Mitte. Zahlen zählen nicht mit. Haben alle nur Zahlen, gibt es einen Deckel.</li>
      <li><b>Ausspielen:</b> Jetzt spielen nur noch die mit Deckeln. Der Beste gibt dem Schlechtesten so viele ab, wie sein Wurf wert ist. Mit einer <b>Jule</b> wird er <b>alle</b> los.</li>
      <li>Beim Ausspielen hat der Erste <b>bis zu drei Würfe</b>. Die anderen dürfen <b>höchstens so oft</b> würfeln wie er.</li>
      <li>Wer eine Runde <b>verliert</b>, fängt die nächste an.</li>
      <li>Gute Würfel darfst du dabei liegen lassen. <b>Zwei Sechsen</b> darfst du in <b>eine Eins</b> drehen und weiterwürfeln.</li>
      <li>Haben zwei das Gleiche, ist sicher, wer es <b>zuerst gewürfelt</b> hat.</li>
      <li>Wer <b>alle ${s.total} Deckel</b> hat, verliert die Hälfte. ${s.halves === 1 ? '' : 'Verlieren zwei verschiedene je eine Hälfte, gibt es ein Finale.'}</li></ul></div>
      <div class="card stack" style="gap:10px"><span class="label">Was ein Wurf wert ist</span><div class="jl-list">${list.map(([d, t, v]) => `<span class="d">${d.map(dieSvg).join('')}</span><span>${t}</span><b>${v}</b>`).join('')}</div></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="jl-lose"><h1>Gleich geht’s los</h1><p class="muted">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    const pills = (k, o) => `<div class="jl-pills">${o.map(([v, t]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${s[k] === v}">${t}</button>`).join('')}</div>`;
    return `${rules}
      <div class="stack" style="gap:7px"><span class="label">Spiellänge</span>${pills('halves', [[1, 'Eine Hälfte'], [2, 'Zwei und Finale']])}</div>
      <div class="card stack" style="gap:16px">${slider(esc, 'secs', 'Zeit pro Zug', s.secs, 15, 90, 5, fmt.secs)}${slider(esc, 'total', 'Deckel im Spiel', s.total, 7, 20, 1)}${slider(esc, 'jule', 'Deckel für eine Jule beim Verteilen', s.jule, 2, 10, 1)}${slider(esc, 'general', 'Deckel für einen Pasch', s.general, 1, 6, 1)}${slider(esc, 'strasse', 'Deckel für eine Straße', s.strasse, 1, 6, 1)}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 2 && n <= 8 ? '' : 'disabled'}>${n < 2 ? 'Mindestens 2 Spieler' : n > 8 ? 'Höchstens 8 Spieler' : 'Losspielen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }
  const since = () => (g.phase === 'show' ? Date.now() - showAt : 0);
  const allUp = () => g.phase === 'show' && since() >= showLen() - 60;
  const capsNow = () => (allUp() ? g.res : g);
  const isUp = (id) => g.order.includes(id) && row(id).n > 0 && (g.phase === 'show' || Date.now() >= (rollEnds[id] || 0));      // Wurf liegt offen
  // Sitzordnung: ich vorne, die anderen im Uhrzeigersinn
  const around = () => { const a = g.all, k = Math.max(0, a.indexOf(ctx.me)); return [...a.slice(k), ...a.slice(0, k)]; };
  function tag(id) {
    const c = capsNow().caps?.[id] || 0, out = !g.order.includes(id), x = row(id), me = id === ctx.me && ctx.isPlayer, up = isUp(id), now = live() && active(g).includes(id), R = g.res;
    const res = up ? `<span class="jl-res ${allUp() && id === R.best && R.from !== 'stack' ? 'best' : allUp() && id === R.worst ? 'worst' : ''}">${first() ? x.d[0] : rate(x.d, g.settings).name.replace(/^(Straße).*/, '$1')}</span>` : '';
    return `<div class="jl-t ${now ? 'now' : ''} ${out ? 'out' : ''}"><span class="r">${A(byId(id), 28)}<span class="c ${c ? '' : 'z'}">${c}</span></span>${res || `<span class="nm">${me ? 'Du' : esc(byId(id).name)}</span>`}${g.phase === 'roll' && !dealing(g) && x.n && !me ? `<span class="w" aria-label="${x.n} Würfe">${'<i></i>'.repeat(x.n)}</span>` : ''}</div>`;
  }
  async function stage() {
    const host = ctx.root.querySelector('.jl-view');
    if (table && table.host !== host) { table.dispose(); table = null; }
    if (!host) return;
    if (!table) {
      if (making) return; making = true;
      const t = await createTable(host, { tap: tapDie, slam() { try { navigator.vibrate?.(35); } catch { /* egal */ } } }); making = false;
      if (gone || !host.isConnected) { t.dispose(); return; }
      table = t; table.host = host; draw(); return;
    }
    const cur = capsNow(), show = g.phase === 'show';
    table.sync({ stack: cur.stack || 0, can: free() && row(ctx.me).n > 0, seats: around().map((id) => {
      const x = row(id), me = id === ctx.me && ctx.isPlayer, i = g.order.indexOf(id);
      return { id, me, color: byId(id).color, out: i < 0, n: x.n || 0, d: x.d || [1, 1, 1], k: x.k || NO, held: show || x.done ? null : me ? (free() ? held : x.k) : g.hold?.[id]?.at === stepOf(id) ? g.hold[id].h : x.k, show: show && i >= 0, up: isUp(id), one: first(), caps: cur.caps?.[id] || 0, tag: tag(id) };
    }) });
  }
  function status() {
    let t, s = ''; const x = row(ctx.me), my = myGo(), on = active(g), rolling = Date.now() < rollEnd, v = x.n ? rate(x.d, g.settings) : null;
    if (g.phase === 'show') {
      const R = g.res;
      if (!allUp()) { t = 'Alle haben gewürfelt'; s = 'Wer hat den schlechtesten Wurf?'; }
      else { t = `${nm(R.worst)} ${R.worst === ctx.me ? 'bekommst' : 'bekommt'} ${lidsTxt(R.n)}`; const W = R.rank.filter((id) => rate(row(id).d, g.settings).cat !== 'zahl'), lids = W.map((id) => rate(row(id).d, g.settings).lids);
        s = R.from === 'stack' ? (!W.length ? 'Alle hatten nur Zahlen' : W.length === 1 ? `Für ${rate(row(W[0]).d, g.settings).name.replace('Jule', 'die Jule')} von ${W[0] === ctx.me ? 'dir' : esc(byId(W[0]).name)}` : `Zusammen ${lids.join(' + ')}`) + (R.sum > R.n ? `, es ${R.n === 1 ? 'war nur noch 1' : `waren nur noch ${R.n}`} da` : '') : `${nm(R.best)} ${R.best === ctx.me ? 'gibst' : 'gibt'} sie mit ${rate(row(R.best).d, g.settings).name.replace('Ärsche', 'Ärschen').replace('Jule', 'einer Jule')} ab`;
        const w2 = R.rank[R.rank.length - 2]; if (w2 && rate(row(w2).d, g.settings).v === rate(row(R.worst).d, g.settings).v) s = `Gleicher Wurf, aber ${w2 === ctx.me ? 'du hattest' : `${esc(byId(w2).name)} hatte`} ihn zuerst`; }
    } else if (first()) {
      const b = on.length ? [] : best(), up = !on.length && still();
      if (up) { t = b.length > 1 ? 'Gleichstand!' : `${nm(b[0])} ${b[0] === ctx.me ? 'fängst' : 'fängt'} an`; s = b.length > 1 ? `${b.map(nm).join(' und ')} ${b.includes(ctx.me) ? 'würfelt' : 'würfeln'} noch mal` : `Mit einer ${row(b[0]).d[0]} die höchste Zahl`; }
      else { t = free() ? 'Würfel um den Start' : 'Wer fängt an?'; s = free() ? 'Ein Würfel, die höchste Zahl beginnt' : on.length ? `${nm(on[0])} ${on[0] === ctx.me ? 'bist' : 'ist'} dran` : 'Und …'; }
    } else if (my && !rolling && still()) {
      if (!x.n) { t = 'Du bist dran'; s = dealing(g) ? 'Beim Verteilen hat jeder genau einen Wurf' : g.order[0] === ctx.me ? 'Bis zu drei Würfe. Mehr als du haben die anderen dann nicht' : ['', `Nur ein Wurf, ${esc(byId(g.order[0]).name)} hatte auch nur einen`, `Höchstens zwei Würfe, wie ${esc(byId(g.order[0]).name)}`, 'Du hast bis zu drei Würfe'][limit(g, ctx.me)]; }
      else { t = `${v.name}, ${v.cat === 'jule' && !dealing(g) ? 'alle deine Deckel' : lidsTxt(v.lids)}`; s = held.some(Boolean) ? 'Angetippte Würfel bleiben liegen' : 'Tippe Würfel an, die liegen bleiben sollen'; }
    } else if (rolling) { t = 'Und …'; s = dealing(g) ? 'Dein einziger Wurf' : `Wurf ${x.n} von ${limit(g, ctx.me)}`; }
    else if (on.length === 1 && row(on[0]).n) { const o = row(on[0]), up = isUp(on[0]); t = up ? `${nm(on[0])} hat ${rate(o.d, g.settings).name.replace('Jule', 'eine Jule')}` : `${nm(on[0])} würfelt`; s = `Wurf ${o.n} von ${limit(g, on[0])}${up ? ', überlegt noch' : ''}`; }
    else if (inRound() && x.done) { t = v.name; s = on.length ? `Wir warten auf ${on.length > 2 ? `${on.length} Spieler` : on.map((id) => esc(byId(id).name)).join(' und ')}` : 'Alle haben gewürfelt'; }
    else if (inRound()) { const ich = on[0] === ctx.me; t = ich ? 'Gleich bist du dran' : `${nm(on[0])} ist dran`; s = ich ? '' : 'Du kommst noch dran'; }
    else { t = on.length ? (on.length > 1 ? 'Alle würfeln' : `${nm(on[0])} ist dran`) : 'Alle haben gewürfelt'; s = g.all.includes(ctx.me) ? 'Du hast keine Deckel und bist in dieser Hälfte raus' : ''; }
    return `<div class="jl-say ${my ? 'me' : ''}"><b>${t}</b><small>${s}</small></div>`;
  }
  function acts() {
    if (!ctx.isPlayer) return '';
    if (!free()) return '<div class="jl-acts"></div>';
    const x = row(ctx.me), left = limit(g, ctx.me) - (x.n || 0);
    if (!x.n) return '<div class="jl-acts"><button class="btn one" data-a="roll">Würfeln</button></div>';
    return `<div class="jl-acts"><button class="btn secondary" data-a="stay">Stehen lassen</button><button class="btn" data-a="roll" ${held.every(Boolean) ? 'disabled' : ''}>Noch mal (${left})</button></div>`;
  }
  function values() {
    const s = g.settings, x = row(ctx.me); if (free() && x.n && canSix(x.d)) return `<button class="jl-six" data-a="six">${dieSvg(6)}${dieSvg(6)} zu ${dieSvg(1)} drehen und weiterwürfeln</button>`;
    const c = x.n && !first() && Date.now() >= rollEnd ? rate(x.d, s).cat : '';
    return `<div class="jl-val">${[['zahl', 'Zahl', 1], ['strasse', 'Straße', s.strasse], ['general', 'Pasch', s.general], ['schock', 'Ärsche', '2–7'], ['jule', 'Jule', dealing(g) ? s.jule : 'alle']].map(([k, t, v]) => `<span class="${c === k ? 'on' : ''}">${t}<b>${v}</b></span>`).join('')}</div>`;
  }
  const HALF = () => (g.settings.halves === 1 ? 'Eine Hälfte' : g.half === 3 ? 'Finale' : `${g.half}. Hälfte`);
  function vPlay() {
    const go = live() && active(g).length > 0, st = capsNow().stack || 0, x = row(ctx.me), c = x.n && Date.now() >= rollEnd ? rate(x.d, g.settings) : null;
    const big = g.phase === 'roll' && c && c.v >= 5000 ? `<div class="jl-fx" data-key="m${g.round}.${x.n}">${c.name}!</div>` : allUp() && rate(row(g.res.best).d, g.settings).v >= 5000 ? `<div class="jl-fx" data-key="w${g.round}">${rate(row(g.res.best).d, g.settings).name}!<small>${nm(g.res.best)}</small></div>` : '<span data-key="0"></span>';
    return `<div class="jl-head"><b>${HALF()}</b><span>${first() ? 'Auslosen' : st ? `Verteilen, noch ${lidsTxt(st)}` : dealing(g) ? 'Die Mitte ist leer' : `Ausspielen, ${!row(g.order[0]).done ? 'bis zu 3 Würfe' : row(g.order[0]).n === 1 ? 'nur 1 Wurf' : `höchstens ${row(g.order[0]).n} Würfe`}`}</span></div>
      <div data-key="bar${go ? g.since : 'x'}" data-keep>${go ? barHtml(g.since, g.settings.secs) : '<div class="k-time" style="opacity:0"></div>'}</div>
      <div class="jl-stage" data-key="stage"><div class="jl-view" data-key="view" data-keep></div>${big}</div>
      ${status()}<div class="jl-mid">${values()}</div>${acts()}`;
  }
  const people = () => (g.everyone || []).map((id) => { const s = g.stats?.[id] || {}, k = (g.losers || []).filter((x) => x === id).length; return `<div class="jl-row">${A(byId(id), 32)}<span class="nm">${nm(id)}<small>${s.lost || 0}-mal schlechtester Wurf${k ? `, ${k === 1 ? 'eine Hälfte' : `${k} Hälften`} verloren` : ''}</small></span>${s.best ? `<span class="d" aria-label="Bester Wurf ${rate(s.best, g.settings).name}">${[...s.best].sort((a, b) => b - a).map(dieSvg).join('')}</span>` : ''}</div>`; }).join('');
  const statCard = () => `<div class="card stack" style="gap:6px"><span class="label">Jeweils der beste Wurf</span>${people()}</div>`;
  function vHalf() {
    const L = g.losers || [], w = L[L.length - 1], fin = g.half === 2;
    return `<div class="jl-lose">${A(byId(w), 72)}<h1>${nm(w)} ${w === ctx.me ? 'verlierst' : 'verliert'} die ${g.half}. Hälfte</h1><p class="muted">${fin ? `Jetzt kommt das Finale: ${nm(L[0])} gegen ${w === ctx.me ? 'dich' : esc(byId(w).name)}` : 'In der zweiten Hälfte sind wieder alle dabei'}</p></div>
      ${statCard()}<div class="grow"></div>
      ${ctx.isHost ? `<button class="btn" data-a="next">${fin ? 'Finale starten' : 'Zweite Hälfte starten'}</button>` : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy startet die nächste Hälfte.</p>'}`;
  }
  function vFinal() {
    const w = g.loser;
    return `<div class="jl-lose">${A(byId(w), 84)}<h1>${nm(w)} ${w === ctx.me ? 'zahlst' : 'zahlt'} die Runde!</h1><p class="muted">${!here(w) ? 'Wer mittendrin geht, verliert' : g.half === 3 ? 'Im Finale alle Deckel kassiert' : g.half === 2 ? 'Beide Hälften verloren' : `Alle ${g.settings.total} Deckel kassiert`}</p></div>
      ${statCard()}<div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }
  function track() {
    if (g?.phase === 'show' && showNo !== g.round) { showNo = g.round; showAt = Date.now(); later(showLen()); }
    if (!live()) return;
    for (const id of g.order) { const n = row(id).n || 0, k = `${g.round}.${n}`; if (seenN[id] && seenN[id] !== k && n) { rollEnds[id] = Date.now() + ROLL_MS - 150; later(ROLL_MS - 130); } seenN[id] = k; }
    const k = stepOf(ctx.me); if (k === turnKey) return;
    const fresh = turnKey !== '' && row(ctx.me).n > 0; turnKey = k; held = [0, 1, 2].map((i) => !!row(ctx.me).k?.[i]);
    if (fresh) { rollEnd = Date.now() + ROLL_MS; later(ROLL_MS + 20); } else rollEnd = 0;
  }
  function draw() {
    if (gone) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const v = { setup: vSetup, first: vPlay, roll: vPlay, show: vPlay, reveal: vHalf, final: vFinal }[g.phase];
    morph(ctx.root, `<div class="jl" data-key="${v.name}">${v()}</div>`); stage();
  }

  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => { g = v; track(); if (ctx.isHost) hostLogic(); draw(); });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      gone = true; stop(); timer.clear(); late.forEach(clearTimeout); table?.dispose();
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
