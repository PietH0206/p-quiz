// ------------------------------------------------------------
// GEOGRAFIE-QUIZ
// Drei Modi: Flaggen, Hauptstädte, Umrisse – jeweils mit
// Schwierigkeit (leicht, mittel, schwer, experte, gemischt)
// und einstellbarer Rundenzahl.
//
// Antworten: „Mit Auswahl“ (4 Möglichkeiten) oder „Selbst eintippen“.
//
// Ablauf (gameData.phase):
//   setup    → Haupthandy wählt Modus, Schwierigkeit, Runden, Antwortart
//   question → Frage auf allen Handys, jeder tippt eine Antwort
//   reveal   → Auflösung der Frage + Punkte
//   final    → Endstand
//
// Punkte: richtig 10 (eingetippt 15) + bis zu 5 Bonuspunkte fürs Tempo.
// ------------------------------------------------------------
import { COUNTRIES, NAME_ALIASES, CAPITAL_ALIASES } from './geo-data.js';
import { between, gauss, humansDone } from '../js/bots.js';

const TIME_CHOICE = 15000;                   // Zeit pro Frage mit Auswahl (ms)
const TIME_TEXT = 25000;                     // Zeit pro Frage zum Eintippen (ms)
const ANSWERS = {
  choice: { label: 'Mit Auswahl',      desc: '4 Antworten zur Auswahl', base: 10 },
  text:   { label: 'Selbst eintippen', desc: 'Ohne Vorgaben – kleine Tippfehler zählen trotzdem', base: 15 }
};
const ROUND_OPTIONS = [5, 10, 15, 20];

const MODES = {
  flags:    { label: 'Flaggen',     desc: 'Zu welchem Land gehört die Flagge?', icon: 'flag' },
  capitals: { label: 'Hauptstädte', desc: 'Wie heißt die Hauptstadt?',          icon: 'pin' },
  outlines: { label: 'Umrisse',     desc: 'Welches Land hat diese Form?',       icon: 'map' }
};

const LEVELS = {
  leicht:   { label: 'Leicht',   tiers: [1],          desc: 'Bekannte Länder wie Deutschland, Japan oder Brasilien' },
  mittel:   { label: 'Mittel',   tiers: [2],          desc: 'Etwas kniffliger: Tschechien, Thailand, Chile …' },
  schwer:   { label: 'Schwer',   tiers: [3],          desc: 'Für Fortgeschrittene: Georgien, Laos, Paraguay …' },
  experte:  { label: 'Experte',  tiers: [4],          desc: 'Kleinstaaten und Inseln: Bhutan, Togo, Vanuatu …' },
  gemischt: { label: 'Gemischt', tiers: [1, 2, 3, 4], desc: 'Alle Stufen bunt gemischt, von leicht bis Experte' }
};

// Flaggen, Kartenbibliotheken und Kartendaten liegen im Ordner lib/ direkt beim Spiel
// (externe Server werden in der Büroversion blockiert und sind so auch offline unabhängig)
const LIB = (f) => new URL(`./lib/${f}`, import.meta.url).href;
const FLAG_URL = (code) => LIB(`flags/${code}.svg`);
const MAP_LIBS = [LIB('d3-array.min.js'), LIB('d3-geo.min.js'), LIB('topojson-client.min.js')];
const MAP_DATA = LIB('countries-50m.json');
// Gebiete, die im Kartensatz getrennt geführt werden, aber zum Land gehören
const MAP_MERGE = { '706': ['Somaliland'], '196': ['N. Cyprus'] };
// Länder mit weit entfernten Inseln, die den Umriss winzig machen würden
// (Spanien: Kanaren, Portugal: Azoren/Madeira, Ecuador: Galápagos)
const MAP_MAX_DIST = { '724': 0.15, '620': 0.1, '218': 0.15 };

// Länderliste in Objekte umwandeln
const ALL = COUNTRIES.map(([code, name, cap, cont, tier, map, traps]) => ({ code, name, cap, cont, tier, map, traps: traps || [] }));
const byCode = Object.fromEntries(ALL.map((c) => [c.code, c]));

const fitsMode = (c, mode) =>
  mode === 'capitals' ? !!c.cap && c.cap !== c.name :
  mode === 'outlines' ? !!c.map : true;

// ------------------------------------------------------------
// Hilfen
// ------------------------------------------------------------
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function poolFor(mode, level) {
  const tiers = LEVELS[level].tiers;
  return ALL.filter((c) => tiers.includes(c.tier) && fitsMode(c, mode));
}

// Fragen für ein ganzes Quiz erzeugen (macht nur das Haupthandy)
function buildQuestions(mode, level, rounds) {
  let picked;
  if (level === 'gemischt') {
    // gleichmäßig aus allen Stufen ziehen, damit nicht nur Experten-Länder kommen
    const byTier = [1, 2, 3, 4].map((t) => shuffle(ALL.filter((c) => c.tier === t && fitsMode(c, mode))));
    picked = [];
    for (let i = 0; picked.length < rounds && byTier.some((l) => l.length); i++) {
      const list = byTier[i % 4];
      if (list.length) picked.push(list.pop());
    }
    picked = shuffle(picked);
  } else {
    picked = shuffle(poolFor(mode, level)).slice(0, rounds);
  }
  return picked.map((c) => makeQuestion(c, mode));
}

// 3 falsche Antworten: möglichst gleicher Kontinent und ähnliche Schwierigkeit
function makeQuestion(c, mode) {
  const others = ALL.filter((o) => o.code !== c.code && fitsMode(o, mode));
  const near = (o) => Math.abs(o.tier - c.tier) <= 1;
  const groups = [
    others.filter((o) => o.cont === c.cont && near(o)),
    others.filter((o) => o.cont === c.cont && !near(o)),
    others.filter((o) => o.cont !== c.cont && near(o)),
    others.filter((o) => o.cont !== c.cont && !near(o))
  ];
  const distractors = [];
  for (const g of groups) {
    for (const o of shuffle(g)) {
      if (distractors.length < 3) distractors.push(o);
    }
  }

  let wrong;
  if (mode === 'capitals') {
    wrong = distractors.map((o) => o.cap);
    // Mit 70 % Wahrscheinlichkeit eine "Falle" einbauen, z. B. Sydney statt Canberra
    if (c.traps.length && Math.random() < 0.7) wrong[0] = shuffle(c.traps)[0];
  } else {
    wrong = distractors.map((o) => o.name);
  }
  const right = mode === 'capitals' ? c.cap : c.name;
  const options = shuffle([right, ...wrong.filter((w) => w !== right)].slice(0, 4));
  return { code: c.code, options, answer: options.indexOf(right) };
}

// ---------- Eingetippte Antworten prüfen ----------
const normalize = (t) => String(t || '').toLowerCase()
  .replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\bst\.?\s/g, 'saint ').replace(/\bsankt\b/g, 'saint')
  .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
  .replace(/[^a-z0-9]/g, '');

function distance(a, b) {   // Levenshtein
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

function textMatches(input, question, mode) {
  const c = byCode[question.code];
  const t = normalize(input);
  if (!t) return false;
  const accepted = mode === 'capitals'
    ? [c.cap, ...(CAPITAL_ALIASES[c.code] || [])]
    : [c.name, ...(NAME_ALIASES[c.code] || [])];
  return accepted.some((a) => {
    const n = normalize(a);
    const tolerance = n.length <= 4 ? 0 : n.length <= 8 ? 1 : 2;
    return distance(t, n) <= tolerance;
  });
}

const isRight = (answer, question, mode, answerMode) =>
  !!answer && (answerMode === 'text' ? textMatches(answer.t, question, mode) : answer.i === question.answer);

function points(answer, question, mode, answerMode) {
  if (!isRight(answer, question, mode, answerMode)) return 0;
  const limit = answerMode === 'text' ? TIME_TEXT : TIME_CHOICE;
  const speed = Math.max(0, 1 - (answer.ms || limit) / limit);
  return ANSWERS[answerMode].base + Math.round(5 * speed);
}

// ------------------------------------------------------------
// Umrisse zeichnen (Kartendaten werden einmal geladen und gemerkt)
// ------------------------------------------------------------
let mapPromise = null;
const outlineCache = new Map();

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Laden fehlgeschlagen: ' + src));
    document.head.appendChild(s);
  });
}

function loadMap() {
  if (!mapPromise) {
    mapPromise = (async () => {
      if (!window.d3?.geoPath || !window.topojson) for (const src of MAP_LIBS) await loadScript(src);
      const res = await fetch(MAP_DATA);
      if (!res.ok) throw new Error('Kartendaten: HTTP ' + res.status);
      const topo = await res.json();
      const geoms = topo.objects.countries.geometries;
      const find = (key) => geoms.filter((g) => g.id === key || (!g.id && g.properties?.name === key));
      return { topo, find };
    })();
    mapPromise.catch(() => { mapPromise = null; });
  }
  return mapPromise;
}

function outlinePath({ topo, find }, key, w, h) {
  const { d3, topojson } = window;
  const parts = [...find(key), ...(MAP_MERGE[key] || []).flatMap(find)];
  if (!parts.length) return '';
  const merged = topojson.merge(topo, parts);
  const polys = merged.type === 'Polygon' ? [merged.coordinates] : merged.coordinates;

  // Weit entfernte Überseegebiete und Mini-Inseln weglassen (z. B. Französisch-Guayana bei Frankreich)
  const info = polys.map((coordinates) => {
    const f = { type: 'Polygon', coordinates };
    return { coordinates, area: d3.geoArea(f), center: d3.geoCentroid(f) };
  });
  const main = info.reduce((a, b) => (b.area > a.area ? b : a));
  const maxDist = MAP_MAX_DIST[key] ?? 0.45;   // in Bogenmaß, 0.45 ≈ 2900 km
  const kept = info.filter((p) => p.area >= main.area * 0.004 && d3.geoDistance(p.center, main.center) <= maxDist);
  const feature = { type: 'MultiPolygon', coordinates: kept.map((p) => p.coordinates) };

  const [lon, lat] = d3.geoCentroid(feature);
  const projection = d3.geoAzimuthalEqualArea().rotate([-lon, -lat]).fitExtent([[8, 8], [w - 8, h - 8]], feature);
  return d3.geoPath(projection)(feature);
}

// Füllt alle Platzhalter im Bereich mit dem passenden Umriss
async function fillOutlines(root) {
  const slots = root.querySelectorAll('[data-outline]:not([data-done])');
  if (!slots.length) return;
  try {
    const map = await loadMap();
    slots.forEach((el) => {
      const key = el.dataset.outline;
      if (!outlineCache.has(key)) outlineCache.set(key, outlinePath(map, key, 300, 220));
      el.innerHTML = outlineSvg(outlineCache.get(key));
      el.dataset.done = '1';
    });
  } catch (e) {
    console.error(e);
    slots.forEach((el) => { el.innerHTML = '<p class="muted small">Karte konnte nicht geladen werden.</p>'; });
  }
}

const outlineSvg = (d) =>
  `<svg viewBox="0 0 300 220" role="img" aria-label="Umriss eines Landes"><path d="${d}" fill="var(--accent)" stroke="var(--bg)" stroke-width="1" stroke-linejoin="round"/></svg>`;

// ------------------------------------------------------------
// Aussehen
// ------------------------------------------------------------
const CSS = `
.geo-pill { font-size: 12px; font-weight: 600; color: var(--muted); background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 6px 12px; }
.geo-title { font-size: 26px; font-weight: 800; line-height: 1.15; letter-spacing: -0.01em; margin: 0; }
.geo-modes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.geo-mode { min-height: 96px; border-radius: 16px; background: var(--surface); border: 2px solid var(--line); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-weight: 600; font-size: 14px; padding: 10px 4px; }
.geo-mode[aria-pressed="true"] { border-color: var(--accent); background: var(--surface-hi); }
.geo-mode svg { width: 28px; height: 28px; }
.geo-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.geo-opt { min-height: 44px; padding: 0 16px; border-radius: 22px; background: var(--surface); border: 2px solid var(--line); font-weight: 600; font-size: 15px; }
.geo-opt[aria-pressed="true"] { border-color: var(--accent); background: var(--accent); color: var(--bg); }
.geo-stage { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; min-height: 200px; display: flex; align-items: center; justify-content: center; padding: 16px; }
.geo-flag { width: 100%; max-width: 300px; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 10px; box-shadow: 0 0 0 1px rgba(255,255,255,.12); background: var(--surface-hi); display: block; }
.geo-shape { width: 100%; max-width: 320px; aspect-ratio: 300 / 220; display: flex; align-items: center; justify-content: center; }
.geo-shape svg { width: 100%; height: 100%; display: block; }
.geo-cap { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.geo-cap img { width: 72px; aspect-ratio: 4 / 3; border-radius: 6px; box-shadow: 0 0 0 1px rgba(255,255,255,.12); }
.geo-cap .country { font-size: 30px; font-weight: 800; line-height: 1.1; letter-spacing: -0.01em; }
.geo-answers { display: flex; flex-direction: column; gap: 8px; }
.geo-answer { min-height: 56px; width: 100%; border-radius: 16px; background: var(--surface); border: 2px solid var(--line); display: flex; align-items: center; gap: 12px; padding: 8px 12px; font-size: 16px; font-weight: 600; text-align: left; color: var(--text); }
.geo-answer .key { width: 30px; height: 30px; flex-shrink: 0; border-radius: 9px; background: var(--surface-hi); color: var(--muted); font-size: 13px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.geo-answer[aria-pressed="true"] { border-color: var(--accent); background: var(--surface-hi); }
.geo-answer.right { border-color: #7BE0C3; background: rgba(123,224,195,.14); }
.geo-answer.right .key { background: #7BE0C3; color: var(--bg); }
.geo-answer.wrong { border-color: var(--danger); background: rgba(255,159,133,.12); }
.geo-answer.wrong .key { background: var(--danger); color: var(--bg); }
.geo-answer .who { display: flex; gap: 2px; margin-left: auto; flex-wrap: wrap; justify-content: flex-end; }
.geo-answer .who .avatar { width: 22px; height: 22px; font-size: 10px; }
.geo-answer:disabled { opacity: 1; cursor: default; }
.geo-type { display: flex; flex-direction: column; gap: 8px; }
.geo-time { height: 8px; border-radius: 4px; background: var(--surface-hi); overflow: hidden; }
.geo-time span { display: block; height: 100%; background: var(--accent); border-radius: 4px; transform-origin: left; animation: geo-shrink linear forwards; }
@keyframes geo-shrink { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.geo-big { font-size: 64px; font-weight: 800; line-height: 1; }
.geo-center { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; }
.geo-rank { display: flex; flex-direction: column; gap: 8px; }
.geo-rank .row { min-height: 40px; }
.geo-rank .pos { width: 26px; font-weight: 800; color: var(--muted); text-align: right; }
.geo-rank .gain { width: 44px; text-align: right; font-size: 13px; color: #7BE0C3; font-weight: 600; }
.geo-rank .pts { width: 44px; text-align: right; font-weight: 800; }
.geo-rank .first .pos { color: var(--accent); }
@media (prefers-reduced-motion: reduce) { .geo-time span { animation: none; } }
`;

function injectCss() {
  if (document.getElementById('geo-css')) return;
  const s = document.createElement('style');
  s.id = 'geo-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

const ICONS = {
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>'
};

// ------------------------------------------------------------
// Spiel
// ------------------------------------------------------------
export function mount(ctx) {
  injectCss();
  const { esc } = ctx;
  let players = ctx.players;
  let g = null;               // Spielstand aus der Datenbank
  let busy = false;
  let timer = null;           // Haupthandy: Zeitlimit der aktuellen Frage
  let timerFor = null;
  let localQ = null;          // Spielerhandy: zuletzt gesehene Frage
  let receivedAt = 0;
  let preloaded = null;

  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-geo-settings')); } catch { return null; } })();
  const defaults = { mode: 'flags', level: 'leicht', rounds: 10, answer: 'choice', ...(saved || {}) };
  const answerMode = () => (g?.settings?.answer === 'text' ? 'text' : 'choice');
  const timeLimit = () => (answerMode() === 'text' ? TIME_TEXT : TIME_CHOICE);
  let lastHtml = '';
  let draft = '';             // eingetippte, noch nicht abgeschickte Antwort

  // ---------- Haupthandy: Ablauf steuern ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) {
      busy = true;
      ctx.db.set(ctx.path, { phase: 'setup', settings: defaults }).finally(() => { busy = false; });
      return;
    }
    if (g.phase === 'question') {
      const key = `${g.q}`;
      if (timerFor !== key) {
        clearTimeout(timer);
        timerFor = key;
        const left = Math.max(0, (g.qStart || Date.now()) + timeLimit() - Date.now());
        timer = setTimeout(reveal, left + 400);
      }
      const answers = g.answers || {};
      const active = players.filter((p) => p.online !== false);
      if (active.length && active.every((p) => answers[p.id])) reveal();
    } else {
      clearTimeout(timer);
      timerFor = null;
    }
  }

  async function write(update) {
    busy = true;
    try { await ctx.db.update(ctx.path, update); } finally {
      busy = false;
      if (ctx.isHost) hostLogic();   // Zustand nach dem Schreiben erneut prüfen (Timer setzen)
    }
  }

  function setSetting(key, value) {
    const settings = { ...g.settings, [key]: value };
    try { localStorage.setItem('ps-geo-settings', JSON.stringify(settings)); } catch { /* egal */ }
    ctx.db.update(ctx.path, { settings });
  }

  function startQuiz() {
    const { mode, level, rounds } = g.settings;
    const questions = buildQuestions(mode, level, rounds);
    write({ phase: 'question', questions, q: 0, qStart: Date.now(), answers: null, gained: null, scores: null });
  }

  function reveal() {
    if (busy || g?.phase !== 'question') return;
    const question = g.questions[g.q];
    const answers = g.answers || {};
    const scores = { ...(g.scores || {}) };
    const gained = {};
    for (const p of players) {
      gained[p.id] = points(answers[p.id], question, g.settings.mode, answerMode());
      scores[p.id] = (scores[p.id] || 0) + gained[p.id];
    }
    write({ phase: 'reveal', gained, scores });
  }

  function next() {
    if (g.q + 1 >= g.questions.length) write({ phase: 'final' });
    else write({ phase: 'question', q: g.q + 1, qStart: Date.now(), answers: null, gained: null });
  }

  // ---------- Computer: weiß je nach Stufe und Schwierigkeit mehr oder weniger ----------
  function bot(id, lvl) {
    if (g?.phase !== 'question' || g.answers?.[id]) return null;
    const q = g.questions[g.q], text = answerMode() === 'text', limit = timeLimit();
    return { key: `q${g.q}`, wait: between(.2, .6) * limit, hurry: humansDone(players, (p) => g.answers?.[p.id]),
      run: () => {
        const c = byCode[q.code], cap = g.settings.mode === 'capitals';
        const knows = Math.random() < [.5, .72, .92][lvl] - (c.tier - 1) * .08;
        // wartet er nicht mehr auf die Menschen, zählt trotzdem eine normale Bedenkzeit
        const ms = Math.round(Math.max(Date.now() - (g.qStart || Date.now()), between(.25, .55) * limit));
        let a;
        if (text) {
          const other = shuffle(ALL.filter((o) => o.code !== c.code && o.cont === c.cont && o.cap))[0];
          a = { t: knows ? (cap ? c.cap : c.name) : (cap ? other.cap : other.name) };
        } else a = { i: knows ? q.answer : shuffle(q.options.map((_, i) => i).filter((i) => i !== q.answer))[0] };
        return ctx.db.set(`${ctx.path}/answers/${id}`, { ...a, ms });
      } };
  }

  // ---------- Klicks ----------
  function onClick(e) {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'mode') setSetting('mode', el.dataset.v);
    if (a === 'level') setSetting('level', el.dataset.v);
    if (a === 'rounds') setSetting('rounds', Number(el.dataset.v));
    if (a === 'answermode') setSetting('answer', el.dataset.v);
    if (a === 'start') { el.disabled = true; startQuiz(); }
    if (a === 'answer') {
      if (g?.phase !== 'question' || g.answers?.[ctx.me]) return;
      ctx.db.set(`${ctx.path}/answers/${ctx.me}`, { i: Number(el.dataset.i), ms: Date.now() - receivedAt });
    }
    if (a === 'reveal') reveal();
    if (a === 'next') next();
    if (a === 'again') write({ phase: 'setup', questions: null, answers: null, gained: null, scores: null, q: null });
    if (a === 'end') ctx.endGame();
  }

  function onSubmit(e) {
    if (!e.target.closest('[data-form="text"]')) return;
    e.preventDefault();
    const input = e.target.querySelector('input');
    const t = input.value.trim();
    if (!t || g?.phase !== 'question' || g.answers?.[ctx.me]) return;
    draft = '';
    ctx.db.set(`${ctx.path}/answers/${ctx.me}`, { t: t.slice(0, 60), ms: Date.now() - receivedAt });
  }

  // ---------- Bausteine ----------
  const byId = (id) => players.find((p) => p.id === id) || { name: '?', color: '#6B6582' };
  const avatar = (p) => `<span class="avatar ${p.bot ? 'bot' : ''}" style="background:${esc(p.color)}">${esc(p.name[0])}</span>`;
  const pill = (t) => `<span class="geo-pill">${esc(t)}</span>`;
  const settingsText = (s) => `${MODES[s.mode].label} · ${LEVELS[s.level].label} · ${s.rounds} Runden${s.answer === 'text' ? ' · eingetippt' : ''}`;

  function preloadFlags() {
    if (!g?.questions || preloaded === g.questions) return;
    preloaded = g.questions;
    g.questions.forEach((q) => { const img = new Image(); img.src = FLAG_URL(q.code); });
    if (g.settings.mode === 'outlines') loadMap().catch(() => {});
  }

  function stage(question) {
    const c = byCode[question.code];
    const mode = g.settings.mode;
    if (mode === 'flags') {
      return `<div class="geo-stage"><img class="geo-flag" src="${FLAG_URL(c.code)}" alt="Flagge"></div>`;
    }
    if (mode === 'capitals') {
      return `<div class="geo-stage"><div class="geo-cap">
          <img src="${FLAG_URL(c.code)}" alt="">
          <span class="label">Hauptstadt von</span>
          <span class="country">${esc(c.name)}</span>
        </div></div>`;
    }
    const cached = outlineCache.get(c.map);
    return `<div class="geo-stage"><div class="geo-shape" data-outline="${esc(c.map)}" ${cached ? 'data-done="1"' : ''}>
        ${cached ? outlineSvg(cached) : '<div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>'}
      </div></div>`;
  }

  // Platzhalter: der Zeitbalken wird erst beim Einsetzen berechnet (sonst wäre jedes HTML anders)
  const timeBar = () => '%%TIMEBAR%%';
  function timeBarHtml() {
    const elapsed = ctx.isHost && !ctx.isPlayer ? Date.now() - (g.qStart || Date.now()) : Date.now() - receivedAt;
    return `<div class="geo-time" aria-hidden="true"><span style="animation-duration:${timeLimit()}ms;animation-delay:-${Math.max(0, elapsed)}ms"></span></div>`;
  }

  function ranking(withGain) {
    const scores = g.scores || {};
    const ranked = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
    let pos = 0, last = null;
    return `<div class="card geo-rank">
      ${ranked.map((p, i) => {
        const s = scores[p.id] || 0;
        if (s !== last) { pos = i + 1; last = s; }
        const gain = g.gained?.[p.id] || 0;
        return `<div class="row ${pos === 1 ? 'first' : ''}">
          <span class="pos">${pos}.</span>${avatar(p)}<span class="grow">${esc(p.name)}</span>
          ${withGain ? `<span class="gain">${gain ? '+' + gain : ''}</span>` : ''}
          <span class="pts">${s}</span></div>`;
      }).join('')}
    </div>`;
  }

  function myPlace() {
    const scores = g.scores || {};
    const mine = scores[ctx.me] || 0;
    return 1 + players.filter((p) => (scores[p.id] || 0) > mine).length;
  }

  // ---------- Ansichten ----------
  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    if (g.phase === 'question' && g.q !== localQ) { localQ = g.q; receivedAt = Date.now(); draft = ''; }
    preloadFlags();
    const html = { setup: viewSetup, question: viewQuestion, reveal: viewReveal, final: viewFinal }[g.phase]();
    if (html === lastHtml) return;            // nichts geändert → Eingabe nicht stören
    lastHtml = html;
    const input = ctx.root.querySelector('[data-form="text"] input');
    const hadFocus = input && document.activeElement === input;
    if (input) draft = input.value;
    ctx.root.innerHTML = html.replace('%%TIMEBAR%%', timeBarHtml());
    const again = ctx.root.querySelector('[data-form="text"] input');
    if (again) {
      again.value = draft;
      if (hadFocus || !draft) again.focus({ preventScroll: true });
    }
    fillOutlines(ctx.root);
  }

  function viewSetup() {
    const s = g.settings;
    if (!ctx.isHost) {
      return `
        <div class="grow"></div>
        <div class="geo-center">
          <h1 class="geo-title">Gleich geht’s los</h1>
          <p class="muted" style="margin:0">Das Haupthandy stellt das Quiz ein.</p>
          <div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
        </div>
        <div class="grow"></div>
        <div class="card stack" style="gap:6px">
          <span class="label">Eingestellt</span>
          <span style="font-size:20px;font-weight:800">${esc(MODES[s.mode].label)}</span>
          <span class="muted small">${esc(LEVELS[s.level].label)} · ${s.rounds} Runden · ${esc(ANSWERS[s.answer === 'text' ? 'text' : 'choice'].label)}</span>
        </div>`;
    }
    const pool = s.level === 'gemischt'
      ? ALL.filter((c) => fitsMode(c, s.mode)).length
      : poolFor(s.mode, s.level).length;
    const rounds = Math.min(s.rounds, pool);
    return `
      <h1 class="geo-title">Was wird gespielt?</h1>

      <div class="geo-modes">
        ${Object.entries(MODES).map(([id, m]) => `
          <button class="geo-mode" data-a="mode" data-v="${id}" aria-pressed="${s.mode === id}">${ICONS[m.icon]}${m.label}</button>`).join('')}
      </div>
      <p class="muted small" style="margin:-6px 0 0">${esc(MODES[s.mode].desc)}</p>

      <div class="stack">
        <span class="label">Schwierigkeit</span>
        <div class="geo-pills">
          ${Object.entries(LEVELS).map(([id, l]) => `
            <button class="geo-opt" data-a="level" data-v="${id}" aria-pressed="${s.level === id}">${l.label}</button>`).join('')}
        </div>
        <span class="muted small">${esc(LEVELS[s.level].desc)} · ${pool} Länder</span>
      </div>

      <div class="stack">
        <span class="label">Antworten</span>
        <div class="geo-pills">
          ${Object.entries(ANSWERS).map(([id, x]) => `
            <button class="geo-opt" data-a="answermode" data-v="${id}" aria-pressed="${(s.answer || 'choice') === id}">${x.label}</button>`).join('')}
        </div>
        <span class="muted small">${esc(ANSWERS[s.answer === 'text' ? 'text' : 'choice'].desc)}</span>
      </div>

      <div class="stack">
        <span class="label">Runden</span>
        <div class="geo-pills">
          ${ROUND_OPTIONS.map((r) => `
            <button class="geo-opt" data-a="rounds" data-v="${r}" aria-pressed="${s.rounds === r}" ${r > pool ? 'disabled' : ''}>${r}</button>`).join('')}
        </div>
      </div>

      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length ? '' : 'disabled'}>Quiz starten · ${rounds} Fragen</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function header() {
    return `<div class="row between">${pill(`${MODES[g.settings.mode].label} · Frage ${g.q + 1} von ${g.questions.length}`)}
      <span class="muted small">${esc(LEVELS[g.settings.level].label)}</span></div>`;
  }

  function viewQuestion() {
    const question = g.questions[g.q];
    const answers = g.answers || {};
    const done = players.filter((p) => answers[p.id]).length;
    const prompt = { flags: 'Welches Land ist das?', capitals: 'Wie heißt die Hauptstadt?', outlines: 'Welches Land ist das?' }[g.settings.mode];
    let html = header() + timeBar() + stage(question);

    const typed = answerMode() === 'text';
    if (ctx.isPlayer && typed) {
      const mine = answers[ctx.me];
      html += `<span class="label">${prompt}</span>
        ${mine
          ? `<div class="geo-answer" aria-pressed="true"><span class="key">✓</span>${esc(mine.t)}</div>`
          : `<form class="geo-type" data-form="text" autocomplete="off">
              <input class="input" type="text" maxlength="60" enterkeyhint="send" autocapitalize="words" autocorrect="off" spellcheck="false"
                placeholder="${g.settings.mode === 'capitals' ? 'Hauptstadt eintippen' : 'Land eintippen'}">
              <button class="btn" type="submit">Antworten</button>
            </form>`}
        <p class="muted small" style="margin:0;text-align:center">${mine ? 'Antwort gespeichert – warte auf die anderen.' : 'Kleine Tippfehler sind okay. Je schneller, desto mehr Punkte.'}</p>`;
    } else if (ctx.isPlayer) {
      const mine = answers[ctx.me];
      html += `<span class="label">${prompt}</span>
        <div class="geo-answers">
          ${question.options.map((o, i) => `
            <button class="geo-answer" data-a="answer" data-i="${i}" aria-pressed="${mine?.i === i}" ${mine ? 'disabled' : ''}>
              <span class="key">${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}
        </div>
        <p class="muted small" style="margin:0;text-align:center">${mine ? 'Antwort gespeichert – warte auf die anderen.' : 'Je schneller, desto mehr Punkte.'}</p>`;
    } else if (!typed) {
      html += `<div class="geo-answers">
          ${question.options.map((o, i) => `
            <div class="geo-answer"><span class="key">${'ABCD'[i]}</span>${esc(o)}</div>`).join('')}
        </div>`;
    } else {
      html += `<p class="muted" style="text-align:center;margin:0">Alle tippen ihre Antwort auf dem eigenen Handy ein.</p>`;
    }

    if (ctx.isHost) {
      html += `<div class="grow"></div>
        <div class="card row between">
          <span class="muted small">Geantwortet</span>
          <span class="row" style="gap:4px">${players.map((p) => `<span style="opacity:${answers[p.id] ? 1 : .25}">${avatar(p)}</span>`).join('')}</span>
          <b>${done} / ${players.length}</b>
        </div>
        <button class="btn secondary" data-a="reveal">Jetzt auflösen</button>`;
    }
    return html;
  }

  function viewReveal() {
    const question = g.questions[g.q];
    const c = byCode[question.code];
    const answers = g.answers || {};
    const last = g.q + 1 >= g.questions.length;
    let html = header() + stage(question);

    if (ctx.isPlayer) {
      const mine = answers[ctx.me];
      const right = isRight(mine, question, g.settings.mode, answerMode());
      const gain = g.gained?.[ctx.me] || 0;
      html += `<div class="geo-center" style="gap:4px">
          <span class="geo-big" style="color:${right ? '#7BE0C3' : 'var(--danger)'}">${right ? '+' + gain : mine ? '✘' : '–'}</span>
          <h1 class="geo-title">${right ? 'Richtig!' : mine ? 'Leider falsch' : 'Zu langsam'}</h1>
          <p class="muted" style="margin:0">${g.settings.mode === 'capitals' ? `Hauptstadt von ${esc(c.name)}: ` : ''}<b style="color:var(--text)">${esc(question.options[question.answer])}</b></p>
          ${answerMode() === 'text' && mine ? `<p class="muted small" style="margin:0">Deine Antwort: „${esc(mine.t)}“</p>` : ''}
          <p class="muted small" style="margin:0">Platz ${myPlace()} von ${players.length} · ${(g.scores || {})[ctx.me] || 0} Punkte</p>
        </div>`;
    }

    if (ctx.isHost && answerMode() === 'text') {
      const right = question.options[question.answer];
      html += `<div class="geo-answer right"><span class="key">✓</span><span>${esc(right)}</span></div>
        <div class="card geo-rank">
          ${players.map((p) => {
            const a = answers[p.id];
            const ok = isRight(a, question, g.settings.mode, 'text');
            return `<div class="row">${avatar(p)}<span class="grow">${esc(p.name)}<br><span class="muted small">${a ? '„' + esc(a.t) + '“' : 'keine Antwort'}</span></span>
              <span class="gain" style="color:${ok ? '#7BE0C3' : 'var(--danger)'}">${ok ? '+' + (g.gained?.[p.id] || 0) : '✘'}</span></div>`;
          }).join('')}
        </div>
        ${ctx.isPlayer ? '' : ranking(false)}
        <div class="grow"></div>
        <button class="btn" data-a="next">${last ? 'Zum Endstand' : 'Nächste Frage'}</button>`;
    } else if (ctx.isHost) {
      html += `<div class="geo-answers">
          ${question.options.map((o, i) => {
            const who = players.filter((p) => answers[p.id]?.i === i);
            const cls = i === question.answer ? 'right' : who.length ? 'wrong' : '';
            return `<div class="geo-answer ${cls}"><span class="key">${'ABCD'[i]}</span><span>${esc(o)}</span>
              <span class="who">${who.map(avatar).join('')}</span></div>`;
          }).join('')}
        </div>
        ${ctx.isPlayer ? '' : ranking(true)}
        <div class="grow"></div>
        <button class="btn" data-a="next">${last ? 'Zum Endstand' : 'Nächste Frage'}</button>`;
    } else {
      html += `<div class="grow"></div><p class="muted small" style="text-align:center;margin:0">Das Haupthandy startet die nächste Frage.</p>`;
    }
    return html;
  }

  function viewFinal() {
    const scores = g.scores || {};
    const best = Math.max(0, ...players.map((p) => scores[p.id] || 0));
    const winners = players.filter((p) => (scores[p.id] || 0) === best && best > 0);
    let html = `<div class="row between">${pill('Endstand')}</div>
      <div class="geo-center" style="margin-top:8px">
        <span class="label">${esc(settingsText(g.settings))}</span>
        <h1 class="geo-title">${winners.length ? `${winners.map((p) => esc(p.name)).join(' & ')} ${winners.length > 1 ? 'gewinnen' : 'gewinnt'}!` : 'Keine Punkte – nächstes Mal!'}</h1>
        ${ctx.isPlayer ? `<p class="muted" style="margin:0">Du bist auf Platz ${myPlace()} mit ${scores[ctx.me] || 0} Punkten.</p>` : ''}
      </div>
      ${ranking(false)}
      <div class="grow"></div>`;
    if (ctx.isHost) {
      html += `<button class="btn" data-a="again">Nochmal spielen</button>
        <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    } else {
      html += `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>`;
    }
    return html;
  }

  // ---------- Start ----------
  ctx.root.addEventListener('click', onClick);
  ctx.root.addEventListener('submit', onSubmit);
  const stop = ctx.db.listen(ctx.path, (v) => {
    g = v;
    if (ctx.isHost) hostLogic();
    draw();
  });

  return {
    bot,
    update(room) {
      players = room.playersList;
      if (ctx.isHost) hostLogic();
      draw();
    },
    unmount() {
      stop();
      clearTimeout(timer);
      ctx.root.removeEventListener('click', onClick);
      ctx.root.removeEventListener('submit', onSubmit);
    }
  };
}