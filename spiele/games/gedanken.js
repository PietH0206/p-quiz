// ------------------------------------------------------------
// GEDANKENGLEICH (3–16 Spieler)
// Offene Frage („Nenne eine Pizzasorte“). Jeder schreibt geheim eine Antwort.
// Gleiche Antworten (Schreibweise egal, kleine Tippfehler erlaubt) werden gruppiert.
// Punkte: 100 für jeden Mitspieler, der dasselbe geschrieben hat. 10 Runden.
// Ablauf: setup → ask → reveal → ask … → final
// ------------------------------------------------------------
import { css, shuffle, avatar, secsLeft, BAR, barHtml, ranking, winnersTitle, CROWN, paint, hostTimer, slider, norm, same } from './kit.js';

export const FRAGEN = [
  'Nenne eine Pizzasorte', 'Nenne ein Haustier', 'Nenne eine Farbe', 'Nenne ein Obst', 'Nenne ein Gemüse', 'Nenne eine Automarke',
  'Nenne ein Land in Europa', 'Nenne eine Hauptstadt', 'Nenne eine Sportart', 'Nenne ein Musikinstrument', 'Nenne ein Getränk an der Bar',
  'Nenne einen Wochentag', 'Nenne einen Monat', 'Nenne ein Körperteil', 'Nenne ein Werkzeug', 'Nenne ein Möbelstück', 'Nenne ein Küchengerät',
  'Nenne ein Tier im Zoo', 'Nenne einen Vogel', 'Nenne einen Fisch', 'Nenne eine Blume', 'Nenne einen Baum', 'Nenne ein Gewürz',
  'Nenne eine Eissorte', 'Nenne eine Süßigkeit', 'Nenne ein Frühstück', 'Nenne ein Fastfood', 'Nenne eine Nudelsorte', 'Nenne eine Käsesorte',
  'Nenne ein Kleidungsstück', 'Nenne einen Beruf', 'Nenne ein Hobby', 'Nenne ein Brettspiel', 'Nenne ein Urlaubsziel', 'Nenne etwas, das man am Strand macht',
  'Nenne etwas, das man in den Koffer packt', 'Nenne eine Superheldin oder einen Superhelden', 'Nenne eine Disney-Figur', 'Nenne einen Märchenhelden',
  'Nenne ein Weihnachtslied', 'Nenne etwas Rotes', 'Nenne etwas Rundes', 'Nenne etwas, das schnell ist', 'Nenne etwas, das man im Kühlschrank findet',
  'Nenne einen Planeten', 'Nenne ein Sternzeichen', 'Nenne eine Social-Media-App', 'Nenne eine Biermarke', 'Nenne einen Cocktail',
  'Nenne ein Fortbewegungsmittel', 'Nenne ein Wetter', 'Nenne etwas, das man im Winter macht', 'Nenne etwas, das man auf einer Hochzeit sieht',
  'Nenne einen Partysong', 'Nenne eine Stadt in Bayern', 'Nenne einen Fluss in Deutschland', 'Nenne ein Schulfach', 'Nenne ein Grillgut',
  'Nenne etwas, das man morgens als Erstes macht', 'Nenne eine Hunderasse', 'Nenne eine Frucht, die gelb ist', 'Nenne ein Spielzeug'
];

const CSS = `
.gg-group { padding: 10px 14px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 8px; }
.gg-group.hit { border-color: color-mix(in srgb, var(--accent) 55%, transparent); background: var(--sel); }
.gg-group.mine { box-shadow: inset 3px 0 0 var(--accent); }
.gg-group .t { display: flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 700; }
.gg-group .t .n { margin-left: auto; font-size: 12px; font-weight: 600; color: var(--muted); }
.gg-group .p { display: flex; gap: 6px; flex-wrap: wrap; }
.gg-group .p span.nm { font-size: 13px; display: inline-flex; align-items: center; gap: 5px; color: var(--muted); }
`;

// Gruppiert Antworten: gleich nach Vereinheitlichung, bei längeren Wörtern auch mit kleinen Tippfehlern
export function groupAnswers(answers) {
  const groups = [];
  for (const [pid, a] of Object.entries(answers || {})) {
    const t = (a?.t || '').trim(); if (!t) continue;
    const g = groups.find((x) => norm(x.t) === norm(t)) || groups.find((x) => same(x.t, t));
    if (g) { g.ids.push(pid); g.all.push(t); } else groups.push({ t, ids: [pid], all: [t] });
  }
  // Anzeigename: häufigste Schreibweise
  for (const g of groups) {
    const c = {}; g.all.forEach((x) => { c[x] = (c[x] || 0) + 1; });
    g.t = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
  }
  return groups.sort((a, b) => b.ids.length - a.ids.length);
}

export function mount(ctx) {
  css('gg-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '';
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-gedanken')); } catch { return null; } })();
  const defaults = { rounds: 10, secs: 15, ...(saved || {}) };
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };

  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'ask') {
      timer.arm(`a${g.round}`, g.start + g.settings.secs * 1000 + 900, reveal);
      const pr = players.filter((p) => p.online !== false);
      if (pr.length && pr.every((p) => g.answers?.[p.id])) reveal();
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
    write({ phase: 'ask', round: r, q, start: Date.now(), answers: null, groups: null, gained: null, used: [...used, q], ...(r === 1 ? { scores: null } : {}) });
  }
  function reveal() {
    if (busy || g?.phase !== 'ask') return;
    const groups = groupAnswers(g.answers).map((x) => ({ t: x.t, ids: x.ids }));
    const gained = {}, scores = { ...(g.scores || {}) };
    for (const gr of groups) for (const id of gr.ids) {
      gained[id] = (gr.ids.length - 1) * 100;
      scores[id] = (scores[id] || 0) + gained[id];
    }
    write({ phase: 'reveal', groups, gained, scores });
  }
  function next() { if (g.round >= g.settings.rounds) write({ phase: 'final' }); else newRound(g.round + 1); }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-gedanken', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }

  function onSubmit(e) {
    if (!e.target.closest('[data-form="ans"]')) return;
    e.preventDefault();
    const t = e.target.querySelector('input').value.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!t || g?.phase !== 'ask' || secsLeft(g.start, g.settings.secs) <= 0) return;
    db.set(`${ctx.path}/answers/${ctx.me}`, { t });
  }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; newRound(1); }
    if (a === 'edit' && g.phase === 'ask') db.remove(`${ctx.path}/answers/${ctx.me}`);
    if (a === 'reveal') reveal();
    if (a === 'next') next();
    if (a === 'again') write({ phase: 'setup', round: null, q: null, answers: null, groups: null, gained: null, scores: null, used: null });
    if (a === 'end') ctx.endGame();
  }
  function onInput(e) { if (e.target.dataset.range) { const o = ctx.root.querySelector(`[data-out="${e.target.dataset.range}"]`); if (o) o.textContent = e.target.dataset.range === 'secs' ? e.target.value + ' s' : e.target.value; } }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }

  const head = (r) => `<div class="k-head"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span><span class="r">${r}</span></div>`;

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Eine offene Frage – jeder schreibt geheim eine Antwort.
      Ziel: dasselbe denken wie die anderen. <b>100 Punkte für jeden Mitspieler</b> mit der gleichen Antwort. Groß-/Kleinschreibung und kleine Tippfehler sind egal.</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules}`;
    return `${rules}
      <div class="card stack" style="gap:16px">${slider(esc, 'rounds', 'Runden', s.rounds, 3, 20, 1)}${slider(esc, 'secs', 'Zeit pro Frage', s.secs, 10, 45, 5, (v) => v + ' s')}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 3 ? '' : 'disabled'}>${players.length >= 3 ? 'Spiel starten' : 'Mindestens 3 Spieler'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function vAsk() {
    const mine = g.answers?.[ctx.me];
    let h = head(`<b data-secs>${secsLeft(g.start, g.settings.secs)}</b> s`) + BAR + `<div class="k-q">${esc(FRAGEN[g.q])}</div>`;
    if (ctx.isPlayer) {
      h += mine
        ? `<div class="card k-done"><span class="muted small">Deine Antwort</span><span style="font-size:20px;font-weight:700">${esc(mine.t)}</span><button class="btn secondary" data-a="edit" style="margin-top:6px">Ändern</button></div>`
        : `<form class="stack" style="gap:8px" data-form="ans" autocomplete="off"><input class="input" id="gg-in" maxlength="40" placeholder="Was würden die anderen sagen?" enterkeyhint="done"><button class="btn" type="submit">Abgeben</button></form>`;
    } else h += '<div class="grow"></div><p class="muted" style="text-align:center;margin:0">Alle schreiben geheim …</p>';
    h += `<div class="grow"></div><div class="k-who">${players.map((p) => A(p, 26).replace('class="avatar"', `class="avatar ${g.answers?.[p.id] ? 'on' : ''}"`)).join('')}</div>`;
    if (ctx.isHost) h += `<button class="btn secondary" data-a="reveal">Jetzt auflösen (${Object.keys(g.answers || {}).length}/${players.length})</button>`;
    return h;
  }

  function vReveal() {
    const last = g.round >= g.settings.rounds;
    const missing = players.filter((p) => !(g.groups || []).some((gr) => gr.ids.includes(p.id)));
    let h = head('Auflösung') + `<div class="k-q" style="font-size:18px">${esc(FRAGEN[g.q])}</div>`;
    h += (g.groups || []).map((gr) => `<div class="gg-group ${gr.ids.length > 1 ? 'hit' : ''} ${gr.ids.includes(ctx.me) ? 'mine' : ''}">
        <span class="t">${esc(gr.t)}<span class="n">${gr.ids.length > 1 ? `${gr.ids.length}× · je +${(gr.ids.length - 1) * 100}` : 'allein'}</span></span>
        <span class="p">${gr.ids.map((id) => `<span class="nm">${A(byId(id), 20)}${esc(byId(id).name)}</span>`).join('')}</span></div>`).join('');
    if (missing.length) h += `<p class="muted small" style="margin:0">Keine Antwort: ${missing.map((p) => esc(p.name)).join(', ')}</p>`;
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
    const html = { setup: vSetup, ask: vAsk, reveal: vReveal, final: vFinal }[g.phase]();
    if (html === lastHtml) return;
    lastHtml = html;
    paint(ctx.root, html.replace(BAR, g.phase === 'ask' ? barHtml(g.start, g.settings.secs) : ''));
  }

  const tick = setInterval(() => {
    if (g?.phase !== 'ask') return;
    const el = ctx.root.querySelector('[data-secs]'); if (el) el.textContent = secsLeft(g.start, g.settings.secs);
  }, 500);
  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('submit', onSubmit);
  ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => { g = v; if (ctx.isHost) hostLogic(); draw(); });
  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); clearInterval(tick);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('submit', onSubmit);
      ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
