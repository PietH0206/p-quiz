// ------------------------------------------------------------
// ZEITSTRAHL (2–16 Spieler)
// Pro Runde 5 historische Ereignisse ohne Jahreszahl. Jeder sortiert sie per
// Ziehen (oder mit den Pfeilen) von früh nach spät. Punkte: 10 je Ereignispaar,
// das in der richtigen Reihenfolge liegt (max. 100). Dann Auflösung mit Jahren.
// Ereignisse: zeitstrahl-ereignisse.js
// Ablauf: setup → sort → reveal → sort … → final
// ------------------------------------------------------------
import { EREIGNISSE } from './zeitstrahl-ereignisse.js';
import { css, shuffle, avatar, secsLeft, BAR, barHtml, ranking, winnersTitle, CROWN, paint, hostTimer, slider } from './kit.js';
import { between, gauss, humansDone } from '../js/bots.js';

const COUNT = 5;
const yearText = (y) => (y < 0 ? `${-y} v. Chr.` : String(y));
const PAIR_PTS = 10;

const CSS = `
.zs-list { display: flex; flex-direction: column; gap: 8px; position: relative; }
.zs-item { display: flex; align-items: center; gap: 10px; min-height: 60px; padding: 8px 8px 8px 12px; border-radius: 14px;
  background: var(--surface); border: 1px solid var(--line); touch-action: none; user-select: none; -webkit-user-select: none; position: relative; }
.zs-item .n { width: 24px; height: 24px; border-radius: 7px; background: var(--surface-hi); color: var(--muted); font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex: none; }
.zs-item .t { flex: 1; font-weight: 600; font-size: 15px; line-height: 1.3; }
.zs-item .grip { width: 26px; flex: none; color: var(--dim); display: flex; justify-content: center; cursor: grab; }
.zs-item .arr { display: flex; flex-direction: column; gap: 2px; flex: none; }
.zs-item .arr button { width: 32px; height: 24px; border-radius: 7px; border: 1px solid var(--line-2); background: transparent; color: var(--muted); font-size: 11px; padding: 0; }
.zs-item.drag { z-index: 5; border-color: var(--accent); background: var(--sel); box-shadow: 0 12px 30px rgba(0,0,0,.5); transition: none; }
.zs-item.anim { transition: transform .15s; }
.zs-end { display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; color: var(--muted); }
.zs-sol { display: flex; flex-direction: column; gap: 6px; }
.zs-sol .r { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); }
.zs-sol .y { min-width: 52px; font-weight: 800; color: var(--accent-2); font-variant-numeric: tabular-nums; flex: none; }
.zs-sol .t { flex: 1; font-size: 14px; font-weight: 600; }
.zs-sol .m { font-size: 12px; color: var(--muted); flex: none; }
.zs-sol .m.ok { color: var(--ok); }
`;

export function mount(ctx) {
  css('zs-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '';
  let local = null;              // { round, order }
  let saveT = null;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-zeitstrahl')); } catch { return null; } })();
  const defaults = { rounds: 5, secs: 30, ...(saved || {}) };
  const ev = (i) => EREIGNISSE[i];

  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'sort') {
      timer.arm(`s${g.round}`, g.start + g.settings.secs * 1000 + 900, score);
      const present = players.filter((p) => p.online !== false);
      if (present.length && present.every((p) => g.orders?.[p.id]?.done)) score();
    } else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function pickEvents(used) {
    const years = new Set();
    const out = [];
    for (const i of shuffle(EREIGNISSE.map((_, k) => k).filter((k) => !used.includes(k)))) {
      if (years.has(ev(i)[0])) continue;
      years.add(ev(i)[0]); out.push(i);
      if (out.length === COUNT) break;
    }
    return out.length === COUNT ? out : shuffle(EREIGNISSE.map((_, k) => k)).filter((k, n, arr) => arr.findIndex((z) => ev(z)[0] === ev(k)[0]) === n).slice(0, COUNT);
  }
  function newRound(r) {
    const used = r === 1 ? [] : (g.used || []);
    const set = pickEvents(used);
    write({ phase: 'sort', round: r, items: shuffle(set), start: Date.now(), orders: null, gained: null, used: [...used, ...set], ...(r === 1 ? { scores: null } : {}) });
  }
  const correctPairs = (order) => {
    let n = 0;
    for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) if (ev(order[i])[0] < ev(order[j])[0]) n++;
    return n;
  };
  function score() {
    if (busy || g?.phase !== 'sort') return;
    const gained = {}, scores = { ...(g.scores || {}) };
    for (const p of players) {
      const o = g.orders?.[p.id]?.order || g.items;
      gained[p.id] = correctPairs(o) * PAIR_PTS;
      scores[p.id] = (scores[p.id] || 0) + gained[p.id];
    }
    write({ phase: 'reveal', gained, scores });
  }
  function next() { if (g.round >= g.settings.rounds) write({ phase: 'final' }); else newRound(g.round + 1); }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-zeitstrahl', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }
  function saveOrder(done = false) {
    clearTimeout(saveT);
    if (!local || g?.phase !== 'sort') return;
    db.set(`${ctx.path}/orders/${ctx.me}`, { order: local.order, done });
  }

  // ---------- Computer: sortiert richtig, vertut sich je nach Stufe ----------
  function bot(id, lvl) {
    if (g?.phase !== 'sort' || g.orders?.[id]?.done) return null;
    return { key: `r${g.round}`, wait: between(.35, .75) * g.settings.secs * 1000, hurry: humansDone(players, (p) => g.orders?.[p.id]?.done),
      run: () => {
        const order = [...g.items].sort((a, b) => ev(a)[0] - ev(b)[0]).map((i, k) => [i, k + gauss() * [1.7, .95, .45][lvl]]).sort((a, b) => a[1] - b[1]).map(([i]) => i);
        return db.set(`${ctx.path}/orders/${id}`, { order, done: true });
      } };
  }

  // ---------- Ziehen ----------
  let drag = null;
  function onPointerDown(e) {
    const it = e.target.closest('.zs-item');
    if (!it || e.target.closest('button') || !local || g?.phase !== 'sort' || g.orders?.[ctx.me]?.done) return;
    const items = [...ctx.root.querySelectorAll('.zs-item')];
    drag = { el: it, from: items.indexOf(it), y0: e.clientY, items, rects: items.map((x) => x.getBoundingClientRect()), to: items.indexOf(it) };
    it.classList.add('drag');
    try { it.setPointerCapture(e.pointerId); } catch { /* egal */ }
    e.preventDefault();
  }
  function onPointerMove(e) {
    if (!drag) return;
    const dy = e.clientY - drag.y0;
    drag.el.style.transform = `translateY(${dy}px)`;
    const r = drag.rects[drag.from];
    const mid = r.top + r.height / 2 + dy;
    let to = drag.from;
    drag.rects.forEach((rc, i) => { if (i < drag.from && mid < rc.top + rc.height / 2) to = Math.min(to, i); if (i > drag.from && mid > rc.top + rc.height / 2) to = Math.max(to, i); });
    drag.to = to;
    const h = r.height + 8;
    drag.items.forEach((x, i) => {
      if (x === drag.el) return;
      x.classList.add('anim');
      x.style.transform = drag.from < to && i > drag.from && i <= to ? `translateY(${-h}px)` : drag.from > to && i < drag.from && i >= to ? `translateY(${h}px)` : '';
    });
  }
  function onPointerUp() {
    if (!drag) return;
    const { from, to } = drag; drag = null;
    if (from !== to) { const [x] = local.order.splice(from, 1); local.order.splice(to, 0, x); }
    lastHtml = ''; draw();
    clearTimeout(saveT); saveT = setTimeout(() => saveOrder(false), 300);
  }

  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; newRound(1); }
    if ((a === 'up' || a === 'down') && local && !g.orders?.[ctx.me]?.done) {
      const i = Number(el.dataset.i), j = a === 'up' ? i - 1 : i + 1;
      if (j < 0 || j >= local.order.length) return;
      [local.order[i], local.order[j]] = [local.order[j], local.order[i]];
      lastHtml = ''; draw(); clearTimeout(saveT); saveT = setTimeout(() => saveOrder(false), 300);
    }
    if (a === 'done') saveOrder(true);
    if (a === 'undone') saveOrder(false);
    if (a === 'score') score();
    if (a === 'next') next();
    if (a === 'again') write({ phase: 'setup', round: null, items: null, orders: null, gained: null, scores: null, used: null });
    if (a === 'end') ctx.endGame();
  }
  function onInput(e) { if (e.target.dataset.range) { const o = ctx.root.querySelector(`[data-out="${e.target.dataset.range}"]`); if (o) o.textContent = e.target.dataset.range === 'secs' ? e.target.value + ' s' : e.target.value; } }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }

  // ---------- Ansichten ----------
  const head = (r) => `<div class="k-head"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span><span class="r">${r}</span></div>`;

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Jede Runde kommen ${COUNT} Ereignisse ohne Jahreszahl.
      Zieh sie in die richtige Reihenfolge – oben das früheste. <b>${PAIR_PTS} Punkte für jedes richtig sortierte Paar</b> (max. ${PAIR_PTS * 10}).</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules}`;
    return `${rules}
      <div class="card stack" style="gap:16px">${slider(esc, 'rounds', 'Runden', s.rounds, 1, 12, 1)}${slider(esc, 'secs', 'Zeit zum Sortieren', s.secs, 15, 90, 5, (v) => v + ' s')}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 2 ? '' : 'disabled'}>${players.length >= 2 ? 'Spiel starten' : 'Mindestens 2 Spieler'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function vSort() {
    const mine = g.orders?.[ctx.me];
    const done = players.filter((p) => g.orders?.[p.id]?.done).length;
    let h = head(`<b data-secs>${secsLeft(g.start, g.settings.secs)}</b> s`) + BAR;
    if (ctx.isPlayer) {
      if (!local || local.round !== g.round) local = { round: g.round, order: [...(mine?.order || g.items)] };
      const locked = !!mine?.done;
      h += `<p class="muted small" style="margin:0">${locked ? 'Abgegeben – warte auf die anderen.' : 'Zieh die Ereignisse in die richtige Reihenfolge.'}</p>
        <div class="zs-end"><span>Früher</span></div>
        <div class="zs-list">${local.order.map((i, k) => `<div class="zs-item" data-i="${k}" style="${locked ? 'opacity:.6' : ''}">
          <span class="n">${k + 1}</span><span class="t">${esc(ev(i)[1])}</span>
          ${locked ? '' : `<span class="arr"><button data-a="up" data-i="${k}" ${k === 0 ? 'disabled' : ''} aria-label="nach oben">▲</button><button data-a="down" data-i="${k}" ${k === local.order.length - 1 ? 'disabled' : ''} aria-label="nach unten">▼</button></span>
          <span class="grip" aria-hidden="true"><svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor"><circle cx="4" cy="4" r="1.6"/><circle cx="10" cy="4" r="1.6"/><circle cx="4" cy="9" r="1.6"/><circle cx="10" cy="9" r="1.6"/><circle cx="4" cy="14" r="1.6"/><circle cx="10" cy="14" r="1.6"/></svg></span>`}
        </div>`).join('')}</div>
        <div class="zs-end"><span>Später</span></div>
        ${locked ? '<button class="btn secondary" data-a="undone">Nochmal ändern</button>' : '<button class="btn" data-a="done">Fertig</button>'}`;
    } else {
      h += `<div class="grow"></div><div class="k-center"><h1>Alle sortieren</h1><p class="muted" style="margin:0">${done}/${players.length} fertig</p></div><div class="grow"></div>`;
    }
    h += `<div class="k-who">${players.map((p) => avatar(esc, p, 26).replace('class="avatar"', `class="avatar ${g.orders?.[p.id]?.done ? 'on' : ''}"`)).join('')}</div>`;
    if (ctx.isHost) h += `<button class="btn secondary" data-a="score">Jetzt auflösen (${done}/${players.length})</button>`;
    return h;
  }

  function vReveal() {
    const sol = [...g.items].sort((a, b) => ev(a)[0] - ev(b)[0]);
    const mine = g.orders?.[ctx.me]?.order || g.items;
    const last = g.round >= g.settings.rounds;
    let h = head('Auflösung') + `<div class="zs-sol">${sol.map((i, k) => {
      const myPos = mine.indexOf(i);
      return `<div class="r"><span class="y">${yearText(ev(i)[0])}</span><span class="t">${esc(ev(i)[1])}</span>
        ${ctx.isPlayer ? `<span class="m ${myPos === k ? 'ok' : ''}">${myPos === k ? '✓' : 'du: ' + (myPos + 1)}</span>` : ''}</div>`;
    }).join('')}</div>`;
    if (ctx.isPlayer) h += `<div class="card k-done" style="padding:12px"><span class="k-big" style="font-size:34px;color:var(--accent-2)">+${g.gained?.[ctx.me] || 0}</span><span class="muted small">${(g.gained?.[ctx.me] || 0) / PAIR_PTS} von 10 Paaren richtig</span></div>`;
    h += `<span class="label">Gesamtstand</span>${ranking(esc, players, g.scores || {}, { me: ctx.me, gains: g.gained })}<div class="grow"></div>`;
    h += ctx.isHost ? `<button class="btn" data-a="next">${last ? 'Zum Endstand' : 'Nächste Runde'}</button>` : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy macht weiter.</p>';
    return h;
  }

  function vFinal() {
    return `<span class="label">Endstand</span><div class="k-center">${CROWN}<h1>${winnersTitle(esc, players, g.scores || {})}</h1></div>
      ${ranking(esc, players, g.scores || {}, { me: ctx.me })}<div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  function draw() {
    if (drag) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const html = { setup: vSetup, sort: vSort, reveal: vReveal, final: vFinal }[g.phase]();
    if (html === lastHtml) return;
    lastHtml = html;
    paint(ctx.root, html.replace(BAR, g.phase === 'sort' ? barHtml(g.start, g.settings.secs) : ''));
  }

  const tick = setInterval(() => {
    if (g?.phase !== 'sort') return;
    const left = secsLeft(g.start, g.settings.secs);
    const el = ctx.root.querySelector('[data-secs]'); if (el) el.textContent = left;
    if (left <= 0 && ctx.isPlayer && local && !g.orders?.[ctx.me]?.done && !local.sent) { local.sent = true; saveOrder(false); }
  }, 500);
  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  ctx.root.addEventListener('pointerdown', onPointerDown);
  addEventListener('pointermove', onPointerMove); addEventListener('pointerup', onPointerUp); addEventListener('pointercancel', onPointerUp);
  const stop = db.listen(ctx.path, (v) => { g = v; if (ctx.isHost) hostLogic(); draw(); });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); clearInterval(tick); clearTimeout(saveT);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
      ctx.root.removeEventListener('pointerdown', onPointerDown);
      removeEventListener('pointermove', onPointerMove); removeEventListener('pointerup', onPointerUp); removeEventListener('pointercancel', onPointerUp);
    }
  };
}
