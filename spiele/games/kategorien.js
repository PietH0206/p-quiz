// ------------------------------------------------------------
// KATEGORIENBLITZ (2–16 Spieler)
// Zufällige Kategorie + Anfangsbuchstabe. In 30 s so viele passende Begriffe wie möglich.
// Doppelte eigene Begriffe fliegen raus. Danach prüfen alle gemeinsam (✓ / ✗).
// Falscher Anfangsbuchstabe wird automatisch markiert.
// Punkte: gültig & nur von dir genannt = 20, gültig & mehrfach genannt = 10. 8 Runden.
// Ablauf: setup → collect → review → reveal → collect … → final
// ------------------------------------------------------------
import { css, shuffle, pick, avatar, secsLeft, BAR, barHtml, ranking, winnersTitle, CROWN, paint, hostTimer, slider, norm, same } from './kit.js';

export const KATEGORIEN = [
  'Tiere', 'Städte', 'Länder', 'Vornamen', 'Berufe', 'Obst & Gemüse', 'Lebensmittel', 'Getränke', 'Marken', 'Automarken', 'Sportarten',
  'Musiker & Bands', 'Songs', 'Filme', 'Serien', 'Promis', 'Comicfiguren', 'Dinge im Haushalt', 'Dinge im Badezimmer', 'Dinge in der Küche',
  'Kleidung', 'Körperteile', 'Hobbys', 'Spiele', 'Pflanzen', 'Gewürze & Kräuter', 'Süßigkeiten', 'Werkzeuge', 'Musikinstrumente',
  'Fortbewegungsmittel', 'Dinge, die fliegen', 'Dinge, die man auf einer Party findet', 'Dinge im Supermarkt', 'Schimpfwörter (harmlos)',
  'Adjektive', 'Verben', 'Flüsse, Seen & Meere', 'Gerichte', 'Fußballvereine', 'Dinge, die man verschenkt', 'Dinge aus Holz', 'Farben'
];
export const BUCHSTABEN = 'ABDEFGHIKLMNOPRSTUW'.split('');

const CSS = `
.kb-task { display: flex; align-items: center; gap: 14px; }
.kb-letter { width: 64px; height: 64px; border-radius: 18px; background: var(--accent); color: #1A1406; display: flex; align-items: center; justify-content: center; font-size: 38px; font-weight: 800; flex: none; }
.kb-cat { font-size: 21px; font-weight: 700; line-height: 1.2; }
.kb-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.kb-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 6px 0 12px; border-radius: 17px; background: var(--surface-hi); font-size: 14px; font-weight: 600; }
.kb-chip button { width: 24px; height: 24px; border-radius: 50%; border: 0; background: transparent; color: var(--muted); font-size: 14px; padding: 0; }
.kb-form { display: flex; gap: 8px; }
.kb-form .input { flex: 1; }
.kb-form .btn { width: auto; padding: 0 18px; }
.kb-item { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 12px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); }
.kb-item.bad { opacity: .55; }
.kb-item .w { flex: 1; min-width: 0; }
.kb-item .w b { display: block; font-size: 15px; }
.kb-item .w span { font-size: 12px; color: var(--muted); }
.kb-vote { display: flex; gap: 6px; flex: none; }
.kb-vote button { min-width: 44px; height: 36px; border-radius: 10px; border: 1px solid var(--line-2); background: transparent; color: var(--muted); font-size: 13px; font-weight: 700; padding: 0 8px; }
.kb-vote button.ok[aria-pressed="true"] { border-color: var(--ok); color: var(--ok); background: rgba(74,222,128,.1); }
.kb-vote button.no[aria-pressed="true"] { border-color: var(--bad); color: var(--bad); background: rgba(248,113,113,.1); }
.kb-pts { font-weight: 800; font-variant-numeric: tabular-nums; flex: none; min-width: 34px; text-align: right; }
`;

export function mount(ctx) {
  css('kb-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '';
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-kategorien')); } catch { return null; } })();
  const defaults = { rounds: 8, secs: 30, ...(saved || {}), review: 60 };
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const startsRight = (w, L) => norm(w, { articles: false }).startsWith(norm(L));

  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'collect') {
      timer.arm(`c${g.round}`, g.start + g.settings.secs * 1000 + 1200, toReview);
      const pr = players.filter((p) => p.online !== false);
      if (pr.length && pr.every((p) => g.done?.[p.id])) toReview();
    } else if (g.phase === 'review') {
      timer.arm(`r${g.round}`, g.start + g.settings.review * 1000 + 900, score);
      const pr = players.filter((p) => p.online !== false);
      if (pr.length && pr.every((p) => g.rdone?.[p.id])) score();
    } else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function newRound(r) {
    const used = r === 1 ? [] : (g.used || []);
    let free = KATEGORIEN.map((_, i) => i).filter((i) => !used.includes(i));
    if (!free.length) free = KATEGORIEN.map((_, i) => i);
    const cat = shuffle(free)[0];
    const letter = pick(BUCHSTABEN.filter((l) => l !== g.letter));
    write({ phase: 'collect', round: r, cat, letter, start: Date.now(), words: null, done: null, items: null, votes: null, rdone: null, gained: null, used: [...used, cat], ...(r === 1 ? { scores: null } : {}) });
  }
  function toReview() {
    if (busy || g?.phase !== 'collect') return;
    const items = [];
    for (const [pid, list] of Object.entries(g.words || {})) {
      for (const w of Object.values(list || {})) {
        const hit = items.find((x) => norm(x.w) === norm(w)) || items.find((x) => same(x.w, w));
        if (hit) { if (!hit.by.includes(pid)) hit.by.push(pid); } else items.push({ w, by: [pid], wrong: !startsRight(w, g.letter) });
      }
    }
    items.sort((a, b) => a.w.localeCompare(b.w, 'de'));
    if (!items.length) { write({ phase: 'reveal', items: [], gained: {}, start: Date.now() }); return; }
    write({ phase: 'review', items, start: Date.now(), votes: null, rdone: null });
  }
  // gültig: richtiger Anfangsbuchstabe und nicht mehrheitlich abgelehnt
  const valid = (it, i) => {
    if (it.wrong) return false;
    const v = Object.values(g.votes?.[i] || {});
    return v.filter((x) => x === 0).length <= v.filter((x) => x === 1).length;
  };
  function score() {
    if (busy || g?.phase !== 'review') return;
    const gained = {}, scores = { ...(g.scores || {}) };
    players.forEach((p) => { gained[p.id] = 0; });
    const items = g.items.map((it, i) => ({ ...it, ok: valid(it, i), pts: valid(it, i) ? (it.by.length === 1 ? 20 : 10) : 0 }));
    for (const it of items) for (const id of it.by) gained[id] = (gained[id] || 0) + it.pts;
    for (const [id, v] of Object.entries(gained)) scores[id] = (scores[id] || 0) + v;
    write({ phase: 'reveal', items, gained, scores });
  }
  function next() { if (g.round >= g.settings.rounds) write({ phase: 'final' }); else newRound(g.round + 1); }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-kategorien', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }

  // ---------- Eingaben ----------
  function myWords() { return Object.values(g?.words?.[ctx.me] || {}); }
  function onSubmit(e) {
    if (!e.target.closest('[data-form="word"]')) return;
    e.preventDefault();
    const inp = e.target.querySelector('input');
    const w = inp.value.trim().replace(/\s+/g, ' ').slice(0, 40);
    inp.value = '';
    inp.focus();
    if (!w || g?.phase !== 'collect' || secsLeft(g.start, g.settings.secs) <= 0 || g.done?.[ctx.me]) return;
    const list = myWords();
    if (list.some((x) => norm(x) === norm(w))) { flash('Hast du schon'); return; }   // doppelte eigene raus
    db.set(`${ctx.path}/words/${ctx.me}`, [...list, w]);
    if (!startsRight(w, g.letter)) flash(`Beginnt nicht mit ${g.letter}`);
  }
  let flashT = null;
  function flash(t) { const el = ctx.root.querySelector('#kb-flash'); if (!el) return; el.textContent = t; clearTimeout(flashT); flashT = setTimeout(() => { el.textContent = ''; }, 1800); }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; newRound(1); }
    if (a === 'del' && g.phase === 'collect') { const l = myWords(); l.splice(Number(el.dataset.i), 1); db.set(`${ctx.path}/words/${ctx.me}`, l.length ? l : null); }
    if (a === 'fin') db.set(`${ctx.path}/done/${ctx.me}`, true);
    if (a === 'ok' || a === 'no') {
      const i = el.dataset.i, v = a === 'ok' ? 1 : 0;
      db.set(`${ctx.path}/votes/${i}/${ctx.me}`, g.votes?.[i]?.[ctx.me] === v ? null : v);
    }
    if (a === 'rdone') db.set(`${ctx.path}/rdone/${ctx.me}`, true);
    if (a === 'toreview') toReview();
    if (a === 'score') score();
    if (a === 'next') next();
    if (a === 'again') write({ phase: 'setup', round: null, cat: null, letter: null, words: null, done: null, items: null, votes: null, rdone: null, gained: null, scores: null, used: null });
    if (a === 'end') ctx.endGame();
  }
  function onInput(e) { if (e.target.dataset.range) { const o = ctx.root.querySelector(`[data-out="${e.target.dataset.range}"]`); if (o) o.textContent = e.target.dataset.range === 'secs' ? e.target.value + ' s' : e.target.value; } }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }

  // ---------- Ansichten ----------
  const head = (r) => `<div class="k-head"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span><span class="r">${r}</span></div>`;
  const task = () => `<div class="kb-task"><span class="kb-letter">${esc(g.letter)}</span><span class="kb-cat">${esc(KATEGORIEN[g.cat])}</span></div>`;
  const who = (map) => `<div class="k-who">${players.map((p) => A(p, 26).replace('class="avatar"', `class="avatar ${map?.[p.id] ? 'on' : ''}"`)).join('')}</div>`;

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Kategorie und Anfangsbuchstabe – schreib so viele passende Begriffe wie möglich.
      Danach prüft ihr gemeinsam. <b>20 Punkte</b> für gültige Begriffe, die nur du hast, <b>10 Punkte</b>, wenn andere denselben haben.</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules}`;
    return `<h1>Kategorienblitz</h1>${rules}
      <div class="card stack" style="gap:16px">${slider(esc, 'rounds', 'Runden', s.rounds, 3, 15, 1)}${slider(esc, 'secs', 'Zeit pro Runde', s.secs, 15, 90, 5, (v) => v + ' s')}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 2 ? '' : 'disabled'}>${players.length >= 2 ? 'Spiel starten' : 'Mindestens 2 Spieler'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function vCollect() {
    const list = myWords();
    const over = secsLeft(g.start, g.settings.secs) <= 0;
    const fin = !!g.done?.[ctx.me];
    let h = head(`<b data-secs>${secsLeft(g.start, g.settings.secs)}</b> s`) + BAR + task();
    if (ctx.isPlayer) {
      h += fin || over ? `<p class="muted small" style="margin:0">${fin ? 'Fertig – warte auf die anderen.' : 'Zeit ist um!'}</p>`
        : `<form class="kb-form" data-form="word" autocomplete="off"><input class="input" id="kb-in" maxlength="40" placeholder="Begriff mit ${esc(g.letter)} …" enterkeyhint="enter" autocapitalize="words"><button class="btn" type="submit">+</button></form>`;
      h += `<p class="small" id="kb-flash" style="margin:0;min-height:18px;color:var(--accent-2)"></p>
        <div class="kb-chips">${list.map((w, i) => `<span class="kb-chip" style="${startsRight(w, g.letter) ? '' : 'color:var(--bad)'}">${esc(w)}${fin || over ? '' : `<button data-a="del" data-i="${i}" aria-label="entfernen">✕</button>`}</span>`).join('') || '<span class="muted small">Noch nichts – leg los!</span>'}</div>
        <span class="muted small">${list.length} ${list.length === 1 ? 'Begriff' : 'Begriffe'}</span>`;
      if (!fin && !over) h += '<div class="grow"></div><button class="btn secondary" data-a="fin">Fertig</button>';
      else h += '<div class="grow"></div>';
    } else h += '<div class="grow"></div><p class="muted" style="text-align:center;margin:0">Alle sammeln Begriffe …</p><div class="grow"></div>';
    h += who(g.done);
    if (ctx.isHost) h += `<button class="btn secondary" data-a="toreview">Zur Prüfung</button>`;
    return h;
  }

  function vReview() {
    let h = head(`Prüfen · <b data-secs>${secsLeft(g.start, g.settings.review)}</b> s`) + BAR + task();
    h += '<p class="muted small" style="margin:0">Passt der Begriff? Abgelehnt ist er, wenn mehr ✗ als ✓ kommen.</p>';
    h += g.items.map((it, i) => {
      const v = g.votes?.[i] || {};
      const ok = Object.values(v).filter((x) => x === 1).length, no = Object.values(v).filter((x) => x === 0).length;
      return `<div class="kb-item ${it.wrong ? 'bad' : ''}"><span class="w"><b>${esc(it.w)}</b><span>${it.wrong ? `falscher Anfangsbuchstabe · ` : ''}${it.by.map((id) => esc(byId(id).name)).join(', ')}</span></span>
        ${it.wrong ? '<span class="k-tag bad">ungültig</span>' : ctx.isPlayer || ctx.isHost ? `<span class="kb-vote"><button class="ok" data-a="ok" data-i="${i}" aria-pressed="${v[ctx.me] === 1}">✓ ${ok || ''}</button><button class="no" data-a="no" data-i="${i}" aria-pressed="${v[ctx.me] === 0}">✗ ${no || ''}</button></span>` : ''}</div>`;
    }).join('');
    h += `<div class="grow"></div>${who(g.rdone)}`;
    if (ctx.isPlayer && !g.rdone?.[ctx.me]) h += '<button class="btn secondary" data-a="rdone">Fertig geprüft</button>';
    if (ctx.isHost) h += `<button class="btn" data-a="score">Auswerten</button>`;
    return h;
  }

  function vReveal() {
    const last = g.round >= g.settings.rounds;
    let h = head('Ergebnis') + task();
    const mine = (g.items || []).filter((it) => it.by.includes(ctx.me));
    if (ctx.isPlayer) {
      h += `<span class="label">Deine Begriffe</span>` + (mine.length ? mine.map((it) => `<div class="kb-item ${it.ok ? '' : 'bad'}"><span class="w"><b>${esc(it.w)}</b><span>${!it.ok ? (it.wrong ? 'falscher Buchstabe' : 'abgelehnt') : it.by.length > 1 ? 'auch: ' + it.by.filter((x) => x !== ctx.me).map((id) => esc(byId(id).name)).join(', ') : 'nur du'}</span></span><span class="kb-pts" style="color:${it.ok ? 'var(--accent-2)' : 'var(--dim)'}">${it.ok ? '+' + it.pts : '0'}</span></div>`).join('') : '<p class="muted small" style="margin:0">Keine Begriffe diese Runde.</p>');
    } else {
      h += `<span class="label">Alle Begriffe</span><div class="kb-chips">${(g.items || []).map((it) => `<span class="kb-chip" style="padding-right:12px;${it.ok ? '' : 'opacity:.45;text-decoration:line-through'}">${esc(it.w)}${it.ok ? ` <span class="muted small">+${it.pts}</span>` : ''}</span>`).join('') || '<span class="muted small">Keine Begriffe.</span>'}</div>`;
    }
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
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const html = { setup: vSetup, collect: vCollect, review: vReview, reveal: vReveal, final: vFinal }[g.phase]();
    if (html === lastHtml) return;
    const fl = ctx.root.querySelector('#kb-flash')?.textContent || '';
    lastHtml = html;
    const bar = g.phase === 'collect' ? barHtml(g.start, g.settings.secs) : g.phase === 'review' ? barHtml(g.start, g.settings.review) : '';
    paint(ctx.root, html.replace(BAR, bar), () => { const f = ctx.root.querySelector('#kb-flash'); if (f && fl) f.textContent = fl; });
  }

  let wasOver = false;
  const tick = setInterval(() => {
    if (g?.phase === 'collect') {
      const left = secsLeft(g.start, g.settings.secs);
      const el = ctx.root.querySelector('[data-secs]'); if (el) el.textContent = left;
      if (left <= 0 && !wasOver) { wasOver = true; lastHtml = ''; draw(); }
      if (left > 0) wasOver = false;
    } else if (g?.phase === 'review') {
      const el = ctx.root.querySelector('[data-secs]'); if (el) el.textContent = secsLeft(g.start, g.settings.review);
    }
  }, 500);
  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('submit', onSubmit);
  ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => { g = v; if (g?.settings && !g.settings.review) g.settings.review = 60; if (ctx.isHost) hostLogic(); draw(); });
  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); clearInterval(tick); clearTimeout(flashT);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('submit', onSubmit);
      ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
