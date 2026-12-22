// ------------------------------------------------------------
// SCHÄTZDUELL (2–16 Spieler)
// Jede Runde eine Schätzfrage mit Zahl als Antwort. Alle schätzen geheim.
// Auflösung: Rangpunkte nach Abstand zur Lösung (1. Platz 100, dann je 20 weniger, mind. 10),
// exakte Treffer bekommen 50 Bonuspunkte. Fragen: schaetz-fragen.js
// Ablauf: setup → ask → reveal → ask … → final
// ------------------------------------------------------------
import { FRAGEN } from './schaetz-fragen.js';
import { css, pickFresh, markSeen, countFresh, avatar, secsLeft, BAR, barHtml, ranking, winnersTitle, CROWN, paint, hostTimer, slider } from './kit.js';
import { between, gauss, humansDone } from '../js/bots.js';

const BONUS = 50;
const rankPoints = (rank) => Math.max(10, 100 - 20 * (rank - 1));
const fmt = (v) => (v == null || Number.isNaN(v) ? '–' : Number(v).toLocaleString('de-DE', { maximumFractionDigits: 3 }));
// Jahreszahlen und Postleitzahlen ohne Tausenderpunkt
const show = (f, v) => (/^(In|Seit|Aus) welchem Jahr|Postleitzahl/.test(f.q) && v != null ? String(v) : fmt(v));
// „1.234,5“ oder „1234.5“ oder „1 234“ → Zahl
function parseNum(t) {
  let s = String(t || '').trim().replace(/\s/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

const CSS = `
.sd-unit { color: var(--muted); font-size: 14px; }
.sd-form { display: flex; gap: 8px; }
.sd-form .input { flex: 1; font-size: 22px; font-weight: 700; text-align: center; }
.sd-form .btn { width: auto; padding: 0 18px; }
.sd-res { display: flex; align-items: center; gap: 10px; min-height: 52px; border-bottom: 1px solid var(--line); }
.sd-res:last-child { border-bottom: 0; }
.sd-res .v { margin-left: auto; text-align: right; font-variant-numeric: tabular-nums; }
.sd-res .v b { display: block; }
.sd-res .v span { font-size: 12px; color: var(--muted); }
.sd-res .p { width: 52px; text-align: right; font-weight: 700; color: var(--accent-2); font-variant-numeric: tabular-nums; }
`;

export function mount(ctx) {
  css('sd-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '';
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-schaetz')); } catch { return null; } })();
  const defaults = { rounds: 10, secs: 20, ...(saved || {}) };
  const A = (p) => avatar(esc, p);
  const total = () => g.qs.length;
  const pool = () => { const n = countFresh('schaetz', FRAGEN.map((f) => f.q)); return n ? `${fmt(FRAGEN.length)} Fragen, davon ${fmt(n)} hier noch nie gestellt` : `${fmt(FRAGEN.length)} Fragen, die ältesten kommen zuerst wieder`; };
  const cur = () => FRAGEN[g.qs[g.q]];

  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'ask') {
      timer.arm(`a${g.q}`, g.qStart + g.settings.secs * 1000 + 600, reveal);
      const present = players.filter((p) => p.online !== false);
      if (present.length && present.every((p) => g.answers?.[p.id] != null)) reveal();
    } else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function start() {
    const qs = pickFresh('schaetz', FRAGEN.map((f) => f.q), Math.min(g.settings.rounds, FRAGEN.length));
    write({ phase: 'ask', qs, q: 0, qStart: Date.now(), answers: null, gained: null, scores: null, exact: null });
  }
  function reveal() {
    if (busy || g?.phase !== 'ask') return;
    const sol = cur().a;
    const ans = Object.entries(g.answers || {}).filter(([id, a]) => players.some((p) => p.id === id) && a?.v != null)
      .map(([id, a]) => ({ id, d: Math.abs(a.v - sol) })).sort((x, y) => x.d - y.d);
    const gained = {}, exact = {};
    let rank = 0, lastD = null;
    ans.forEach((x, i) => {
      if (x.d !== lastD) { rank = i + 1; lastD = x.d; }
      gained[x.id] = rankPoints(rank);
      if (x.d === 0) { gained[x.id] += BONUS; exact[x.id] = true; }
    });
    const scores = { ...(g.scores || {}) };
    for (const [id, v] of Object.entries(gained)) scores[id] = (scores[id] || 0) + v;
    markSeen('schaetz', cur().q);   // erst aufgelöste Fragen gelten als gestellt
    write({ phase: 'reveal', gained, exact, scores });
  }
  function next() {
    if (g.q + 1 >= total()) write({ phase: 'final' });
    else write({ phase: 'ask', q: g.q + 1, qStart: Date.now(), answers: null, gained: null, exact: null });
  }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-schaetz', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }

  // ---------- Computer: kennt die Lösung und verschätzt sich je nach Stufe ----------
  function guess(lvl) {
    const { a: sol, u } = cur();
    if (!u && Number.isInteger(sol) && sol >= 1000 && sol <= 2100) return Math.min(2026, Math.round(sol + gauss() * [45, 20, 7][lvl]));   // Jahreszahl
    let v = sol === 0 ? gauss() * 3 : sol * Math.exp(gauss() * [.5, .25, .09][lvl]);
    if (Math.abs(v) >= 1000) { const p = 10 ** (Math.floor(Math.log10(Math.abs(v))) - 1); v = Math.round(v / p) * p; }   // Menschen schätzen runde Zahlen
    return Number.isInteger(sol) ? Math.round(v) : Math.round(v * 10) / 10;
  }
  function bot(id, lvl) {
    if (g?.phase !== 'ask' || g.answers?.[id] != null) return null;
    return { key: `q${g.q}`, wait: between(.25, .65) * g.settings.secs * 1000, hurry: humansDone(players, (p) => g.answers?.[p.id] != null),
      run: () => db.set(`${ctx.path}/answers/${id}`, { v: guess(lvl), at: Date.now() }) };
  }

  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; start(); }
    if (a === 'reveal') reveal();
    if (a === 'next') next();
    if (a === 'again') write({ phase: 'setup', qs: null, q: null, answers: null, gained: null, scores: null, exact: null });
    if (a === 'end') ctx.endGame();
  }
  function onSubmit(e) {
    if (!e.target.closest('[data-form="guess"]')) return;
    e.preventDefault();
    const inp = e.target.querySelector('input');
    const v = parseNum(inp.value);
    if (v == null) { inp.setCustomValidity('Bitte eine Zahl eingeben'); inp.reportValidity(); return; }
    if (g?.phase !== 'ask' || g.answers?.[ctx.me] != null || secsLeft(g.qStart, g.settings.secs) <= 0) return;
    db.set(`${ctx.path}/answers/${ctx.me}`, { v, at: Date.now() });
  }
  function onInput(e) {
    if (e.target.dataset.range) { const o = ctx.root.querySelector(`[data-out="${e.target.dataset.range}"]`); if (o) o.textContent = e.target.dataset.range === 'secs' ? e.target.value + ' s' : e.target.value; }
    if (e.target.id === 'sd-in') e.target.setCustomValidity('');
  }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }

  // ---------- Ansichten ----------
  function head(r) { return `<div class="k-head"><span class="label">Frage ${g.q + 1} von ${total()}</span><span class="r">${r}</span></div>`; }

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Jede Runde eine Schätzfrage. Alle tippen geheim eine Zahl ein.
      Wer am nächsten dran ist, bekommt die meisten Punkte (100, 80, 60 …). <b>Genau richtig: +${BONUS} Bonus.</b></span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules}`;
    return `${rules}
      <div class="card stack" style="gap:16px">${slider(esc, 'rounds', 'Fragen', s.rounds, 3, Math.min(30, FRAGEN.length), 1)}${slider(esc, 'secs', 'Zeit zum Schätzen', s.secs, 10, 60, 5, (v) => v + ' s')}</div>
      <p class="muted small" style="margin:0;text-align:center">${pool()}</p>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 2 ? '' : 'disabled'}>${players.length >= 2 ? 'Spiel starten' : 'Mindestens 2 Spieler'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function vAsk() {
    const f = cur();
    const answers = g.answers || {};
    const done = players.filter((p) => answers[p.id] != null).length;
    let h = head(`<b data-secs>${secsLeft(g.qStart, g.settings.secs)}</b> s`) + BAR + `<p class="k-q">${esc(f.q)}</p>${f.u ? `<span class="sd-unit">Antwort in ${esc(f.u)}</span>` : ''}`;
    if (ctx.isPlayer) {
      const mine = answers[ctx.me];
      h += mine != null
        ? `<div class="card k-done"><span class="label">Deine Schätzung</span><span class="k-big">${show(f, mine.v)}</span><span class="muted small">Geheim bis zur Auflösung · ${done}/${players.length} fertig</span></div>`
        : `<form class="sd-form" data-form="guess" autocomplete="off"><input class="input" id="sd-in" inputmode="decimal" enterkeyhint="send" placeholder="Zahl" maxlength="20"><button class="btn" type="submit">OK</button></form>`;
    }
    h += `<div class="k-who">${players.map((p) => avatar(esc, p, 26).replace('class="avatar"', `class="avatar ${answers[p.id] != null ? 'on' : ''}"`)).join('')}</div><div class="grow"></div>`;
    if (ctx.isHost) h += `<button class="btn secondary" data-a="reveal">Jetzt auflösen (${done}/${players.length})</button>`;
    return h;
  }

  function vReveal() {
    const f = cur();
    const answers = g.answers || {};
    const rows = players.map((p) => ({ p, a: answers[p.id], d: answers[p.id] ? Math.abs(answers[p.id].v - f.a) : Infinity }))
      .sort((x, y) => x.d - y.d);
    const last = g.q + 1 >= total();
    let h = head('Auflösung') + `<p class="k-q" style="font-size:18px">${esc(f.q)}</p>
      <div class="card k-done"><span class="label">Lösung</span><span class="k-big" style="color:var(--accent-2)">${show(f, f.a)}${f.u ? ` <span style="font-size:20px">${esc(f.u)}</span>` : ''}</span>${f.info ? `<span class="muted small">${esc(f.info)}</span>` : ''}</div>
      <div class="card" style="padding:2px 14px">${rows.map(({ p, a, d }) => `<div class="sd-res">${A(p)}<span style="font-weight:600">${esc(p.name)}${p.id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}</span>
        ${g.exact?.[p.id] ? '<span class="k-tag gold">Genau!</span>' : ''}
        <span class="v"><b>${a ? show(f, a.v) : '–'}</b><span>${a ? (d === 0 ? 'exakt' : '± ' + fmt(d)) : 'keine Antwort'}</span></span>
        <span class="p">${g.gained?.[p.id] ? '+' + g.gained[p.id] : ''}</span></div>`).join('')}</div>`;
    h += `<span class="label">Gesamtstand</span>${ranking(esc, players, g.scores || {}, { me: ctx.me })}<div class="grow"></div>`;
    h += ctx.isHost ? `<button class="btn" data-a="next">${last ? 'Zum Endstand' : 'Nächste Frage'}</button>` : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy macht weiter.</p>';
    return h;
  }

  function vFinal() {
    return `<span class="label">Endstand</span><div class="k-center">${CROWN}<h1>${winnersTitle(esc, players, g.scores || {})}</h1></div>
      ${ranking(esc, players, g.scores || {}, { me: ctx.me })}<div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const html = { setup: vSetup, ask: vAsk, reveal: vReveal, final: vFinal }[g.phase]();
    if (html === lastHtml) return;
    lastHtml = html;
    paint(ctx.root, html.replace(BAR, g.phase === 'ask' ? barHtml(g.qStart, g.settings.secs) : ''));
    if (g.phase === 'ask' && ctx.isPlayer && !g.answers?.[ctx.me]) ctx.root.querySelector('#sd-in')?.focus({ preventScroll: true });
  }

  const tick = setInterval(() => {
    if (g?.phase !== 'ask') return;
    const el = ctx.root.querySelector('[data-secs]'); if (el) el.textContent = secsLeft(g.qStart, g.settings.secs);
  }, 500);
  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('submit', onSubmit);
  ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => { g = v; if (ctx.isHost) hostLogic(); draw(); });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); clearInterval(tick);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('submit', onSubmit);
      ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
