// ------------------------------------------------------------
// Gemeinsame Bausteine für die Rundenspiele
// (Timer, Ranglisten, Textvergleich, Eingaben beim Neuzeichnen behalten)
// ------------------------------------------------------------
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function css(id, text) {
  if (document.getElementById(id)) return;
  const s = document.createElement('style'); s.id = id; s.textContent = KIT_CSS + text; document.head.appendChild(s);
}

// Fragen-Gedächtnis: Dieses Handy merkt sich gestellte Fragen über Spiele hinweg.
// Erst wenn alle dran waren, kommen die ältesten wieder.
const memKey = (name) => 'ps-gestellt-' + name;
const idOf = (text) => { let h = 5381; for (const c of text) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const readMem = (name) => { try { const v = JSON.parse(localStorage.getItem(memKey(name))); return Array.isArray(v) ? v : []; } catch { return []; } };
// n Positionen aus texts, bevorzugt noch nie gestellte
export function pickFresh(name, texts, n) {
  const seen = new Map(readMem(name).map((id, i) => [id, i]));
  const all = shuffle(texts.map((t, i) => ({ i, at: seen.get(idOf(t)) })));
  const fresh = all.filter((x) => x.at === undefined);
  const old = all.filter((x) => x.at !== undefined).sort((a, b) => a.at - b.at);
  return shuffle([...fresh, ...old].slice(0, n)).map((x) => x.i);
}
export const countFresh = (name, texts) => { const seen = new Set(readMem(name)); return texts.filter((x) => !seen.has(idOf(x))).length; };
export function markSeen(name, text) {
  const id = idOf(text);
  try { localStorage.setItem(memKey(name), JSON.stringify([...readMem(name).filter((x) => x !== id), id])); } catch { /* egal */ }
}

// Schreibweise vereinheitlichen: Groß/klein, Umlaute, Akzente, Satzzeichen, Artikel
export function norm(t, { articles = true } = {}) {
  let s = String(t || '').toLowerCase().trim().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (articles) s = s.replace(/^(der|die|das|ein|eine|einen|the|a|an)\s+/, '');
  return s.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').replace(/[^a-z0-9]/g, '');
}
export function lev(a, b) {
  if (a === b) return 0;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}
// Gilt als „gleich“, wenn nach Vereinheitlichung höchstens kleine Tippfehler bleiben
export function same(a, b) {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const n = Math.max(x.length, y.length);
  const tol = n <= 4 ? 0 : n <= 8 ? 1 : 2;
  return lev(x, y) <= tol;
}

export const avatar = (esc, p, s = 28) =>
  `<span class="avatar ${p.bot ? 'bot' : ''}" style="background:${esc(p.color)};width:${s}px;height:${s}px;font-size:${Math.round(s * .46)}px">${esc((p.name || '?')[0])}</span>`;

export const secsLeft = (start, secs) => Math.max(0, Math.ceil(((start || 0) + secs * 1000 - Date.now()) / 1000));
// Zeitbalken: Platzhalter im HTML, wird beim Einsetzen berechnet (damit gleiches HTML gleich bleibt)
export const BAR = '%%BAR%%';
export const barHtml = (start, secs) =>
  `<div class="k-time"><span style="animation-duration:${secs * 1000}ms;animation-delay:-${Math.max(0, Date.now() - (start || Date.now()))}ms"></span></div>`;

// Rangliste
export function ranking(esc, players, scores, { me, gains, note, fmt = (v) => v } = {}) {
  const list = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  let pos = 0, last = null;
  return `<div class="card k-rank">${list.map((p, i) => {
    const s = scores[p.id] || 0;
    if (s !== last) { pos = i + 1; last = s; }
    const gain = gains?.[p.id];
    return `<div class="k-row ${pos === 1 ? 'first' : ''}"><span class="pos">${pos}.</span>${avatar(esc, p)}
      <span class="nm">${esc(p.name)}${p.id === me ? ' <span class="muted small">(du)</span>' : ''}${note?.[p.id] ? `<br><span class="muted small">${note[p.id]}</span>` : ''}</span>
      ${gain != null ? `<span class="gain">${gain > 0 ? '+' + fmt(gain) : ''}</span>` : ''}<b class="pts">${fmt(s)}</b></div>`;
  }).join('')}</div>`;
}

export function winnersTitle(esc, players, scores) {
  const best = Math.max(0, ...players.map((p) => scores[p.id] || 0));
  const w = players.filter((p) => (scores[p.id] || 0) === best && best > 0);
  return w.length ? `${w.map((p) => esc(p.name)).join(' & ')} ${w.length > 1 ? 'gewinnen' : 'gewinnt'}!` : 'Keine Punkte – nächstes Mal!';
}

export const CROWN = '<svg width="42" height="42" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5l4.4 3.8L12 5.5l4.1 6.8 4.4-3.8-1.8 9H5.3z" fill="#D6B46A"/><rect x="5.3" y="18.8" width="13.4" height="2.2" rx="1.1" fill="#B08A43"/></svg>';

// Neu zeichnen, ohne Eingaben, Fokus und Cursor zu verlieren
export function paint(root, html, extra = () => {}) {
  const keep = {};
  let focus = null, sel = null;
  root.querySelectorAll('input[id], textarea[id]').forEach((el) => {
    if (el.type === 'range' || el.type === 'checkbox') return;
    keep[el.id] = el.value;
    if (document.activeElement === el) { focus = el.id; try { sel = [el.selectionStart, el.selectionEnd]; } catch { /* egal */ } }
  });
  root.innerHTML = html;
  for (const [id, v] of Object.entries(keep)) {
    const el = root.querySelector('#' + CSS.escape(id));
    if (el && !el.hasAttribute('data-fresh')) el.value = v;
  }
  if (focus) {
    const el = root.querySelector('#' + CSS.escape(focus));
    if (el) { el.focus({ preventScroll: true }); if (sel) try { el.setSelectionRange(sel[0], sel[1]); } catch { /* egal */ } }
  }
  extra();
}

// Neu zeichnen, ohne neu aufzubauen: nur Unterschiede werden übernommen, laufende Animationen bleiben.
//   data-key:  andere Kennung → Element wird komplett ersetzt (Animation startet neu)
//   data-keep: gleiche Kennung → Element bleibt unangetastet (z. B. laufender Zeitring)
export function morph(root, html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  sync(root, t.content);
}
function sync(a, b) {
  const want = [...b.childNodes];
  want.forEach((n, i) => {
    const o = a.childNodes[i];
    if (!o) a.appendChild(n);
    else if (o.nodeName !== n.nodeName || o.dataset?.key !== n.dataset?.key) a.replaceChild(n, o);
    else if (n.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; }
    else if (!('keep' in n.dataset) && !o.isEqualNode(n)) {
      for (const at of [...o.attributes]) if (!n.hasAttribute(at.name)) o.removeAttribute(at.name);
      for (const at of n.attributes) if (o.getAttribute(at.name) !== at.value) o.setAttribute(at.name, at.value);
      sync(o, n);
    }
  });
  while (a.childNodes.length > want.length) a.lastChild.remove();
}

// Zeitgeber fürs Haupthandy: pro Schlüssel nur einmal stellen
export function hostTimer() {
  let t = null, key = null;
  return {
    arm(k, at, fn) { if (key === k) return; clearTimeout(t); key = k; t = setTimeout(fn, Math.max(0, at - Date.now())); },
    clear() { clearTimeout(t); key = null; }
  };
}

// Schieberegler
export function slider(esc, key, label, value, min, max, step, fmt = (v) => v) {
  return `<div class="k-range"><div class="top"><label class="label" for="k-r-${key}">${esc(label)}</label><output data-out="${key}">${fmt(value)}</output></div>
    <input type="range" id="k-r-${key}" data-range="${key}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
}

const KIT_CSS = `
.k-time { height: 12px; border-radius: 6px; background: var(--bg-2); box-shadow: inset 0 2px 0 rgba(0,0,0,.3); overflow: hidden; }
.k-time span { display: block; height: 100%; border-radius: 6px; background: linear-gradient(var(--accent-2), var(--accent)); transform-origin: left; animation: k-shrink linear forwards; }
@keyframes k-shrink { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.k-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
.k-head .r { font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
.k-head .r b { color: var(--text); }
.k-q { font-size: 23px; font-weight: 700; line-height: 1.25; letter-spacing: -.02em; margin: 0; }
.k-center { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; }
.k-big { font-size: 44px; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; font-variant-numeric: tabular-nums; }
.k-rank { padding: 6px 10px; }
.k-row { display: flex; align-items: center; gap: 11px; min-height: 50px; padding: 0 8px; border-radius: 12px; }
.k-row + .k-row { margin-top: 2px; }
.k-row.first { background: var(--sel); }
.k-row .pos { width: 22px; text-align: right; font-weight: 600; color: var(--dim); font-variant-numeric: tabular-nums; }
.k-row.first .pos { color: var(--accent); }
.k-row .nm { flex: 1; font-weight: 600; min-width: 0; }
.k-row .gain { font-size: 13px; font-weight: 600; color: var(--accent-2); font-variant-numeric: tabular-nums; }
.k-row .pts { font-family: var(--display); font-size: 21px; font-weight: 800; min-width: 40px; text-align: right; font-variant-numeric: tabular-nums; }
.k-tag { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 6px; border: 1px solid var(--line-2); color: var(--muted); white-space: nowrap; }
.k-tag.gold { border-color: color-mix(in srgb, var(--accent) 45%, transparent); color: var(--accent-2); }
.k-tag.ok { border-color: rgba(91,214,154,.45); color: var(--ok); }
.k-tag.bad { border-color: rgba(242,102,110,.45); color: var(--danger); }
.k-range { display: flex; flex-direction: column; gap: 6px; }
.k-range .top { display: flex; justify-content: space-between; align-items: baseline; }
.k-range output { font-weight: 700; font-size: 16px; font-variant-numeric: tabular-nums; }
.k-range input { -webkit-appearance: none; appearance: none; width: 100%; height: 34px; margin: 0; background: transparent; }
.k-range input::-webkit-slider-runnable-track { height: 12px; border-radius: 6px; background: var(--bg-2); box-shadow: inset 0 2px 0 rgba(0,0,0,.3); }
.k-range input::-webkit-slider-thumb { -webkit-appearance: none; width: 32px; height: 32px; margin-top: -11px; border-radius: 50%; background: var(--accent); box-shadow: inset 0 0 0 3px rgba(255,255,255,.45), inset 0 -4px 0 rgba(0,0,0,.16), 0 3px 0 var(--accent-edge); }
.k-range input::-moz-range-track { height: 12px; border-radius: 6px; background: var(--bg-2); }
.k-range input::-moz-range-thumb { width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--accent); box-shadow: inset 0 0 0 3px rgba(255,255,255,.45), 0 3px 0 var(--accent-edge); }
.k-done { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding: 18px; }
.k-who { display: flex; gap: 4px; flex-wrap: wrap; justify-content: center; }
.k-who .avatar { opacity: .25; } .k-who .avatar.on { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .k-time span { animation: none; } }
`;
