// ------------------------------------------------------------
// LÜGENLABOR (3–12 Spieler)
// Eine ungewöhnliche Wissensfrage mit Lücke. Jeder erfindet eine glaubwürdige
// falsche Antwort. Alle Lügen werden anonym mit der echten Lösung gemischt.
// Dann tippt jeder auf die Antwort, die er für richtig hält (die eigene ist gesperrt).
// Punkte: 100 für die richtige Lösung, 50 für jeden Mitspieler, den die eigene Lüge täuscht.
// Fragen: luegen-fragen.js
// Ablauf: setup → write → vote → reveal → write … → final
// ------------------------------------------------------------
import { FRAGEN } from './luegen-fragen.js';
import { css, shuffle, avatar, secsLeft, BAR, barHtml, ranking, winnersTitle, CROWN, paint, hostTimer, slider, norm, same } from './kit.js';

const TRUTH_PTS = 100;
const FOOL_PTS = 50;
const VOTE_SECS = 30;

const CSS = `
.ll-q { font-size: 21px; font-weight: 700; line-height: 1.35; letter-spacing: -.01em; }
.ll-q .gap { display: inline-block; min-width: 70px; border-bottom: 3px solid var(--accent); margin: 0 3px; }
.ll-opts { display: flex; flex-direction: column; gap: 8px; }
.ll-opt { min-height: 54px; padding: 10px 14px; border-radius: 14px; border: 1px solid var(--line-2); background: var(--surface); color: var(--text);
  font: inherit; font-size: 16px; font-weight: 600; text-align: left; display: flex; align-items: center; gap: 10px; }
.ll-opt[aria-pressed="true"] { border-color: var(--accent); background: #1A170F; }
.ll-opt:disabled { opacity: .45; }
.ll-opt .own { margin-left: auto; font-size: 11px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: .08em; }
.ll-res { padding: 10px 14px; border-radius: 14px; border: 1px solid var(--line); background: var(--surface); display: flex; flex-direction: column; gap: 6px; }
.ll-res.truth { border-color: rgba(74,222,128,.55); background: rgba(74,222,128,.08); }
.ll-res .t { font-weight: 700; font-size: 16px; display: flex; gap: 8px; align-items: center; }
.ll-res .by { font-size: 12px; color: var(--muted); }
.ll-res .v { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
.ll-err { color: var(--bad); font-size: 13px; min-height: 18px; margin: 0; }
`;

export function mount(ctx) {
  css('ll-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '', err = '';
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-luegen')); } catch { return null; } })();
  const defaults = { rounds: 8, secs: 60, ...(saved || {}) };
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const Q = () => FRAGEN[g.q];
  const tooClose = (t, f) => same(t, f.a) || (f.alt || []).some((x) => same(t, x)) || norm(t) === norm(f.a);
  const present = () => players.filter((p) => p.online !== false);

  // ---------- Haupthandy ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'write') {
      timer.arm(`w${g.round}`, g.start + g.settings.secs * 1000 + 900, toVote);
      if (present().length && present().every((p) => g.lies?.[p.id])) toVote();
    } else if (g.phase === 'vote') {
      timer.arm(`v${g.round}`, g.start + VOTE_SECS * 1000 + 900, reveal);
      const voters = present().filter((p) => canVoteAny(p.id));
      if (voters.every((p) => g.votes?.[p.id] != null)) reveal();
    } else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function newRound(r) {
    const used = r === 1 ? [] : (g.used || []);
    let free = FRAGEN.map((_, i) => i).filter((i) => !used.includes(i));
    if (!free.length) free = FRAGEN.map((_, i) => i);
    const q = shuffle(free)[0];
    write({ phase: 'write', round: r, q, start: Date.now(), lies: null, opts: null, votes: null, gained: null, used: [...used, q], ...(r === 1 ? { scores: null } : {}) });
  }
  function toVote() {
    if (busy || g?.phase !== 'write') return;
    // gleiche Lügen zusammenlegen
    const opts = [{ t: Q().a, truth: true, by: [] }];
    for (const [pid, l] of Object.entries(g.lies || {})) {
      const hit = opts.find((o) => !o.truth && norm(o.t) === norm(l.t));
      if (hit) hit.by.push(pid); else opts.push({ t: l.t, by: [pid] });
    }
    // alle gleich schreiben (großer Anfangsbuchstabe, ohne Schlusspunkt), damit die Lösung nicht auffällt
    const tidy = (t) => { t = String(t).trim().replace(/[.!]+$/, ''); return t.charAt(0).toUpperCase() + t.slice(1); };
    opts.forEach((o) => { o.t = tidy(o.t); });
    write({ phase: 'vote', opts: shuffle(opts), start: Date.now(), votes: null });
  }
  function canVoteAny(pid) { return (g.opts || []).some((o) => !(o.by || []).includes(pid)); }
  function reveal() {
    if (busy || g?.phase !== 'vote') return;
    const gained = {};
    const add = (id, n) => { gained[id] = (gained[id] || 0) + n; };
    for (const [pid, i] of Object.entries(g.votes || {})) {
      const o = g.opts[i]; if (!o) continue;
      if (o.truth) add(pid, TRUTH_PTS);
      else for (const a of o.by || []) if (a !== pid) add(a, FOOL_PTS);
    }
    const scores = { ...(g.scores || {}) };
    for (const [id, v] of Object.entries(gained)) scores[id] = (scores[id] || 0) + v;
    write({ phase: 'reveal', gained, scores });
  }
  function next() { if (g.round >= g.settings.rounds) write({ phase: 'final' }); else newRound(g.round + 1); }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-luegen', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }

  // ---------- Eingaben ----------
  function onSubmit(e) {
    if (!e.target.closest('[data-form="lie"]')) return;
    e.preventDefault();
    const inp = e.target.querySelector('input');
    const t = inp.value.trim().replace(/\s+/g, ' ').slice(0, 60);
    if (!t || g?.phase !== 'write') return;
    if (tooClose(t, Q())) { err = 'Zu nah an der Wahrheit – denk dir etwas anderes aus.'; lastHtml = ''; draw(); return; }
    err = '';
    db.set(`${ctx.path}/lies/${ctx.me}`, { t });
  }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; newRound(1); }
    if (a === 'edit') db.remove(`${ctx.path}/lies/${ctx.me}`);
    if (a === 'vote' && g.phase === 'vote') db.set(`${ctx.path}/votes/${ctx.me}`, Number(el.dataset.i));
    if (a === 'tovote') toVote();
    if (a === 'reveal') reveal();
    if (a === 'next') next();
    if (a === 'again') write({ phase: 'setup', round: null, q: null, lies: null, opts: null, votes: null, gained: null, scores: null, used: null });
    if (a === 'end') ctx.endGame();
  }
  function onInput(e) { if (e.target.dataset.range) { const o = ctx.root.querySelector(`[data-out="${e.target.dataset.range}"]`); if (o) o.textContent = e.target.dataset.range === 'secs' ? e.target.value + ' s' : e.target.value; } }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }

  // ---------- Ansichten ----------
  const head = (r) => `<div class="k-head"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span><span class="r">${r}</span></div>`;
  const qHtml = (fill) => `<div class="ll-q">${esc(Q().q).replace('___', fill ? `<span style="color:var(--ok)">${esc(Q().a)}</span>` : '<span class="gap"></span>')}</div>`;
  const who = (map) => `<div class="k-who">${players.map((p) => A(p, 26).replace('class="avatar"', `class="avatar ${map?.[p.id] != null ? 'on' : ''}"`)).join('')}</div>`;

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Zu jeder kuriosen Frage erfindet jeder eine glaubwürdige falsche Antwort.
      Alle Antworten erscheinen anonym zusammen mit der echten Lösung. Tippe auf die, die du für wahr hältst.
      <b>${TRUTH_PTS} Punkte</b> für die richtige Lösung, <b>${FOOL_PTS} Punkte</b> für jeden, der auf deine Lüge reinfällt.</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules}`;
    return `<h1>Lügenlabor</h1>${rules}
      <div class="card stack" style="gap:16px">${slider(esc, 'rounds', 'Runden', s.rounds, 3, 15, 1)}${slider(esc, 'secs', 'Zeit zum Ausdenken', s.secs, 30, 120, 10, (v) => v + ' s')}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 3 ? '' : 'disabled'}>${players.length >= 3 ? 'Spiel starten' : 'Mindestens 3 Spieler'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function vWrite() {
    const mine = g.lies?.[ctx.me];
    let h = head(`<b data-secs>${secsLeft(g.start, g.settings.secs)}</b> s`) + BAR + qHtml(false);
    if (ctx.isPlayer) {
      h += mine
        ? `<div class="card k-done"><span class="muted small">Deine Lüge</span><span style="font-size:18px;font-weight:700">${esc(mine.t)}</span><button class="btn secondary" data-a="edit" style="margin-top:6px">Ändern</button></div>`
        : `<form class="stack" style="gap:8px" data-form="lie" autocomplete="off">
             <input class="input" id="ll-in" maxlength="60" placeholder="Deine erfundene Antwort" enterkeyhint="done">
             <p class="ll-err">${esc(err)}</p>
             <button class="btn" type="submit">Lüge abgeben</button></form>`;
    } else h += '<div class="grow"></div><p class="muted" style="text-align:center;margin:0">Alle denken sich eine Lüge aus …</p>';
    h += `<div class="grow"></div>${who(g.lies)}`;
    if (ctx.isHost) h += `<button class="btn secondary" data-a="tovote">Weiter zur Abstimmung (${Object.keys(g.lies || {}).length}/${players.length})</button>`;
    return h;
  }

  function vVote() {
    const myVote = g.votes?.[ctx.me];
    let h = head(`<b data-secs>${secsLeft(g.start, VOTE_SECS)}</b> s`) + BAR + qHtml(false);
    h += `<p class="muted small" style="margin:0">${ctx.isPlayer ? 'Welche Antwort ist die echte?' : 'Alle stimmen ab …'}</p>`;
    h += `<div class="ll-opts">${g.opts.map((o, i) => {
      const own = (o.by || []).includes(ctx.me);
      return `<button class="ll-opt" data-a="vote" data-i="${i}" aria-pressed="${myVote === i}" ${!ctx.isPlayer || own ? 'disabled' : ''}>${esc(o.t)}${own ? '<span class="own">deine</span>' : ''}</button>`;
    }).join('')}</div><div class="grow"></div>${who(g.votes)}`;
    if (ctx.isHost) h += `<button class="btn secondary" data-a="reveal">Jetzt auflösen</button>`;
    return h;
  }

  function vReveal() {
    const last = g.round >= g.settings.rounds;
    const votersOf = (i) => Object.entries(g.votes || {}).filter(([, v]) => v === i).map(([pid]) => byId(pid));
    const order = g.opts.map((o, i) => ({ o, i, n: votersOf(i).length })).sort((a, b) => (b.o.truth - a.o.truth) || (b.n - a.n));
    let h = head('Auflösung') + qHtml(true) + order.map(({ o, i }) => {
      const vs = votersOf(i);
      return `<div class="ll-res ${o.truth ? 'truth' : ''}">
        <span class="t">${o.truth ? '<span class="k-tag ok">Wahr</span>' : ''}${esc(o.t)}</span>
        ${o.truth ? '' : `<span class="by">Lüge von ${o.by.map((id) => esc(byId(id).name)).join(' & ')}</span>`}
        <span class="v">${vs.length ? vs.map((p) => A(p, 22)).join('') + `<span class="small muted" style="margin-left:4px">${o.truth ? (vs.length === 1 ? 'lag richtig' : 'lagen richtig') : (vs.length === 1 ? 'fiel darauf rein' : 'fielen darauf rein')}</span>` : '<span class="small muted">keine Stimmen</span>'}</span>
      </div>`;
    }).join('');
    h += `<span class="label">Gesamtstand</span>${ranking(esc, players, g.scores || {}, { me: ctx.me, gains: g.gained })}<div class="grow"></div>`;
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
    const html = { setup: vSetup, write: vWrite, vote: vVote, reveal: vReveal, final: vFinal }[g.phase]();
    if (html === lastHtml) return;
    lastHtml = html;
    const bar = g.phase === 'write' ? barHtml(g.start, g.settings.secs) : g.phase === 'vote' ? barHtml(g.start, VOTE_SECS) : '';
    paint(ctx.root, html.replace(BAR, bar));
  }

  const tick = setInterval(() => {
    const secs = g?.phase === 'write' ? g.settings.secs : g?.phase === 'vote' ? VOTE_SECS : 0;
    if (!secs) return;
    const el = ctx.root.querySelector('[data-secs]'); if (el) el.textContent = secsLeft(g.start, secs);
  }, 500);
  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('submit', onSubmit);
  ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => { if (v?.round !== g?.round) err = ''; g = v; if (ctx.isHost) hostLogic(); draw(); });
  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); clearInterval(tick);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('submit', onSubmit);
      ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
