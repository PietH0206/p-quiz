// ------------------------------------------------------------
// 3D-Brett für Sechsmalklug (three.js): sechseckige Felder, Steine, Figuren, Würfel
//
//   const b = await createBoard(host, { tap(feld) })      ohne WebGL kommt ein flaches Brett
//   b.sync({ pawns: [{ id, color, pos, path, cur }], targets: [Felder], die: { val, key }, need: [Kategorien, deren Stein noch fehlt] })
//   b.dispose()
// ------------------------------------------------------------
import { css } from './kit.js';
import { FELDER, KAT, NEU } from './klug-regeln.js';
import { PIP, dieSvg } from './wuerfel3d.js';

export const DIE_MS = 1250, STEP_MS = 230;
css('kb-css', `
.kb-taps { position: absolute; inset: 0; pointer-events: none; }
.kb-taps button { position: absolute; width: 48px; height: 48px; margin: -24px 0 0 -24px; padding: 0; border: 0; border-radius: 50%; background: none; pointer-events: auto; -webkit-tap-highlight-color: transparent; }
.kb-taps button:focus-visible { outline-offset: -4px; }
.kb-flat { position: absolute; inset: 0; width: 100%; height: 100%; } .kb-flat .t { cursor: pointer; } .kb-flat .t .rim { stroke: #fff; stroke-width: .16; animation: kb-p 1s infinite alternate; } @keyframes kb-p { to { stroke-opacity: .35; } }
.kb-die { position: absolute; left: 10px; bottom: 6px; width: 46px; height: 46px; } .kb-die svg { width: 100%; height: 100%; }
`);
const hex = (x, z, r) => [0, 1, 2, 3, 4, 5].map((k) => { const a = (k * 60 + 30) * Math.PI / 180; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });
const GOLD = '#F3C14B', PALE = '#F4ECDD', DARK = '#2A2140';
const farbe = (f) => (f.mitte ? GOLD : f.neu ? PALE : KAT[f.cat].c);
// mehrere Figuren auf einem Feld verteilen
function spots(pawns) {
  const by = {}; pawns.forEach((p) => (by[p.pos] ||= []).push(p.id));
  return Object.fromEntries(pawns.map((p) => { const l = by[p.pos], n = l.length, i = l.indexOf(p.id), f = FELDER[p.pos]; if (n === 1) return [p.id, [f.x, f.z]]; const a = i / n * 6.283 + .6, r = n > 4 ? .58 : .46; return [p.id, [f.x + Math.cos(a) * r, f.z + Math.sin(a) * r]]; }));
}

function createFlat(host, opts) {
  const svg = document.createElement('div'), die = document.createElement('div'); svg.style.cssText = 'position:absolute;inset:0'; die.className = 'kb-die'; host.append(svg, die);
  svg.addEventListener('click', (e) => { const t = e.target.closest('[data-f]'); if (t) opts.tap(+t.dataset.f); });
  return { flat: true, sync({ pawns, targets, die: d, need }) {
    const at = spots(pawns), poly = (f, r) => hex(f.x, f.z, r).map((p) => p.map((v) => v.toFixed(2)).join()).join(' ');
    svg.innerHTML = `<svg class="kb-flat" viewBox="-8.2 -7.4 16.4 14.8">${FELDER.map((f) => `<g ${targets.includes(f.i) ? `class="t" data-f="${f.i}" role="button" aria-label="Feld ${f.i}"` : ''}><polygon class="rim" points="${poly(f, .95)}" fill="${farbe(f)}" ${targets.length && !targets.includes(f.i) ? 'opacity=".45"' : ''}/>${f.mitte ? '' : `<g transform="translate(${(f.x - .5).toFixed(2)} ${(f.z - .5).toFixed(2)}) scale(.042)" fill="none" stroke="${f.neu ? DARK : '#fff'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${f.neu ? NEU : KAT[f.cat].d}"/></g>`}${f.stein && need.includes(f.cat) ? `<circle cx="${f.x + .55}" cy="${f.z - .5}" r=".26" fill="#fff"/>` : ''}</g>`).join('')}${pawns.map((p) => `<circle cx="${at[p.id][0].toFixed(2)}" cy="${at[p.id][1].toFixed(2)}" r="${p.cur ? .42 : .32}" fill="${p.color}" stroke="${p.cur ? '#fff' : '#1B1430'}" stroke-width=".1"/>`).join('')}</svg>`;
    die.innerHTML = d?.val ? dieSvg(d.val) : '';
  }, dispose() { svg.remove(); die.remove(); } };
}

export async function createBoard(host, opts) {
  let T, renderer;
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return createFlat(host, opts);
    T = await import('./lib/three.min.js');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { console.warn('3D nicht verfügbar', e); return createFlat(host, opts); }
  const { Mesh, Group } = T, V = (x, y, z) => new T.Vector3(x, y, z), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearAlpha(0);
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = 1;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const taps = document.createElement('div'); taps.className = 'kb-taps'; host.append(renderer.domElement, taps);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 160);
  scene.add(new T.HemisphereLight('#FFFFFF', '#3A2C66', 1.35));
  const sun = new T.DirectionalLight('#FFF1D6', 2.9); sun.position.set(-9, 13, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 44 }); sun.shadow.radius = 4; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);
  const tex = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

  // ---------- Felder: Prisma mit Kante, Bild als Scheibe obendrauf ----------
  const H = (f) => (f.mitte ? 1.7 : f.stein ? 1.15 : .5 + (Math.max(Math.abs(f.q), Math.abs(f.r), Math.abs(f.q + f.r)) < 4 ? (4 - Math.max(Math.abs(f.q), Math.abs(f.r), Math.abs(f.q + f.r))) * .22 : 0)), tiles = [];
  const prism = (r, h) => new T.CylinderGeometry(r * .955, r, h, 6, 1), side = {};
  const icon = (f) => tex(128, (x) => {
    if (f.mitte) { x.fillStyle = '#7A4E08'; x.translate(64, 66); x.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2, r = i % 2 ? 27 : 52; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); return; }
    const s = 4.1; x.translate(64 - 12 * s, 64 - 12 * s); x.scale(s, s); x.lineCap = x.lineJoin = 'round'; x.lineWidth = f.neu ? 2.3 : 2; x.strokeStyle = f.neu ? DARK : '#fff'; if (f.neu) x.lineWidth = 2; x.stroke(new Path2D(f.neu ? NEU : KAT[f.cat].d));
  });
  const icons = {}, disc = new T.PlaneGeometry(1.5, 1.5), geo = {};
  for (const f of FELDER) {
    const h = H(f), k = f.mitte ? 'm' : f.neu ? 'n' : f.cat + (f.stein ? 's' : ''), c = farbe(f);
    side[k] ||= new T.MeshStandardMaterial({ color: c, roughness: .42, metalness: f.mitte ? .4 : .02 }); icons[k] ||= new T.MeshBasicMaterial({ map: icon(f), transparent: true, depthWrite: false, toneMapped: false });
    const m = new Mesh(geo[h] ||= prism(.965, h), side[k].clone()); m.position.set(f.x, h / 2, f.z); m.castShadow = m.receiveShadow = true; m.userData.c = new T.Color(c); scene.add(m);
    const d = new Mesh(disc, icons[k]); d.rotation.x = -Math.PI / 2; d.position.set(f.x, h + .012, f.z); scene.add(d); tiles.push(m);
    if (f.stein || f.mitte) { const e = new Mesh(new T.CylinderGeometry(1.16, 1.24, f.mitte ? .62 : .4, 6, 1), new T.MeshStandardMaterial({ color: f.mitte ? '#C98F1F' : '#FFF4DF', roughness: .5 })); e.position.set(f.x, (f.mitte ? .62 : .4) / 2, f.z); e.castShadow = e.receiveShadow = true; scene.add(e); }
  }
  // Grundplatte
  const shape = new T.Shape(); hex(0, 0, 8.35).forEach(([x, z], i) => { const a = Math.atan2(z, x) + Math.PI / 6, r = Math.hypot(x, z); i ? shape.lineTo(r * Math.cos(a), r * Math.sin(a)) : shape.moveTo(r * Math.cos(a), r * Math.sin(a)); }); shape.closePath();
  const base = new Mesh(new T.ExtrudeGeometry(shape, { depth: .35, bevelEnabled: true, bevelSize: .16, bevelThickness: .14, bevelSegments: 3 }), new T.MeshStandardMaterial({ color: '#3B2F63', roughness: .7 })); base.rotation.x = Math.PI / 2; base.position.y = -.15; base.receiveShadow = true; scene.add(base);

  // Schwebende Steine über den Steinfeldern, die der Spieler am Zug noch braucht
  const gemGeo = new T.CylinderGeometry(.62, .001, .86, 6, 1), gemTop = new T.CylinderGeometry(.36, .62, .3, 6, 1), gems = FELDER.filter((f) => f.stein).map((f) => {
    const g = new Group(), m = new T.MeshStandardMaterial({ color: KAT[f.cat].c, roughness: .15, metalness: .1, emissive: KAT[f.cat].c, emissiveIntensity: .28, flatShading: true }), a = new Mesh(gemGeo, m), b = new Mesh(gemTop, m); a.position.y = .43; b.position.y = 1.01; a.castShadow = b.castShadow = true; g.add(a, b); g.position.set(f.x, 1.75, f.z); scene.add(g); return { g, cat: f.cat, s: 1 };
  });

  // Leuchtrahmen für mögliche Felder
  const rs = new T.Shape(), hole = new T.Shape(); hex(0, 0, .97).forEach(([x, y], i) => (i ? rs.lineTo(x, y) : rs.moveTo(x, y))); rs.closePath(); hex(0, 0, .78).forEach(([x, y], i) => (i ? hole.lineTo(x, y) : hole.moveTo(x, y))); hole.closePath(); rs.holes.push(hole);
  const rGeoF = new T.ExtrudeGeometry(rs, { depth: .12, bevelEnabled: false }), rMat = new T.MeshBasicMaterial({ color: '#FFFFFF' }), rings = FELDER.map(() => { const m = new Mesh(rGeoF, rMat); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
  // ---------- Figuren ----------
  const pGeo = new T.LatheGeometry([[0, 0], [.33, 0], [.34, .08], [.27, .15], [.17, .26], [.12, .55], [.16, .62], [.17, .66], [.1, .7]].map(([a, b]) => new T.Vector2(a, b)), 24), hGeo = new T.SphereGeometry(.21, 20, 14), rGeo = new T.TorusGeometry(.44, .055, 8, 28), pawns = new Map();
  function pawn(p) {
    const g = new Group(), m = new T.MeshStandardMaterial({ color: p.color, roughness: .3, side: T.DoubleSide }), b = new Mesh(pGeo, m), h = new Mesh(hGeo, m), r = new Mesh(rGeo, new T.MeshBasicMaterial({ color: '#FFFFFF' })); h.position.y = .84; r.rotation.x = Math.PI / 2; r.position.y = .05; b.castShadow = h.castShadow = true; g.add(b, h, r); scene.add(g);
    return { g, r, q: [], pos: null };
  }
  // ---------- Würfel ----------
  const pips = (n) => tex(128, (x) => { x.fillStyle = '#FFFBF2'; x.fillRect(0, 0, 128, 128); for (const [a, b] of PIP[n]) { x.fillStyle = n === 1 ? '#E0344A' : '#241A3C'; x.beginPath(); x.arc(64 + a * 31, 64 + b * 31, n === 1 ? 20 : 13, 0, 7); x.fill(); } });
  const AX = { 3: V(1, 0, 0), 4: V(-1, 0, 0), 1: V(0, 1, 0), 6: V(0, -1, 0), 2: V(0, 0, 1), 5: V(0, 0, -1) }, die = new Mesh(new T.RoundedBoxGeometry(1.25, 1.25, 1.25, 4, .2), [3, 4, 1, 6, 2, 5].map((n) => new T.MeshStandardMaterial({ map: pips(n), roughness: .3 }))); die.castShadow = true; die.visible = false; scene.add(die);
  const DIE = V(-6.05, .8, 6.7); let roll = null, dieKey = null, camA = null, camB = null, camK = 1, camT = 0;

  // ---------- Ablauf ----------
  let gone = false, raf = 0, S = null, first = true, pulse = []; const now = () => performance.now(), ease = (k) => k * k * (3 - 2 * k);
  const render = () => { if (!gone) renderer.render(scene, cam); };
  function loop(t) {
    raf = 0; if (gone) return; let busy = false; t = now();
    for (const p of pawns.values()) while (p.q.length) { const w = p.q[0]; if (t < w.at) { busy = true; break; } w.f ||= p.g.position.clone(); const k = Math.min(1, (t - w.at) / w.ms); p.g.position.lerpVectors(w.f, w.p, ease(k)); p.g.position.y += Math.sin(k * Math.PI) * w.hop; if (k < 1) { busy = true; break; } p.q.shift(); }
    if (roll) {
      const k = Math.min(1, (t - roll.at) / roll.ms), e = 1 - (1 - k) ** 2.2, spin = (1 - e) * roll.spin; die.position.set(roll.from.x + (DIE.x - roll.from.x) * e, DIE.y + Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 1.6 * 4, roll.from.z + (DIE.z - roll.from.z) * e);
      die.quaternion.copy(roll.end).premultiply(new T.Quaternion().setFromAxisAngle(roll.ax, spin)); if (k < 1) busy = true; else { roll = null; opts.landed?.(); }
    }
    for (const g of gems) { const want = g.want ? 1 : 0; g.s += (want - g.s) * (calm || first ? 1 : .16); if (Math.abs(want - g.s) > .01) busy = true; else g.s = want; g.g.scale.setScalar(Math.max(.001, g.s)); g.g.visible = g.s > .02; if (g.g.visible && !calm) { g.g.rotation.y = t / 1400; g.g.position.y = 1.75 + Math.sin(t / 500 + g.cat) * .12; } }
    if (pulse.length && !calm) { const a = Math.sin(t / 230); for (const i of pulse) tiles[i].material.emissiveIntensity = .3 + a * .16; rings.forEach((r) => { if (r.visible) r.scale.setScalar(1 + a * .035); }); }
    if (camK < 1 && camB) { camK = Math.min(1, (t - camT) / 650); setCam(camK); place(); busy = true; }
    render(); first = false;
    // Dauerbewegung (Steine, Zielfelder) reicht mit etwa 30 Bildern pro Sekunde und nur, solange das Brett zu sehen ist
    if (busy) raf = requestAnimationFrame(loop); else if (!calm && host.offsetParent && !S?.still) raf = -1, setTimeout(() => { if (!gone && raf === -1) raf = requestAnimationFrame(loop); }, 26);
  }
  const wake = () => { if (raf <= 0 && !gone) raf = requestAnimationFrame(loop); };
  function sync(st) {
    if (gone) return; S = st; const at = spots(st.pawns), ids = new Set(st.pawns.map((p) => p.id));
    for (const [id, p] of pawns) if (!ids.has(id)) { scene.remove(p.g); pawns.delete(id); }
    for (const s of st.pawns) {
      let p = pawns.get(s.id); if (!p) pawns.set(s.id, p = pawn(s)); p.r.visible = !!s.cur; p.g.scale.setScalar(s.cur ? 1.95 : 1.4);
      const [x, z] = at[s.id], end = V(x, H(FELDER[s.pos]) + .02, z), k = `${s.pos}|${x.toFixed(2)}|${z.toFixed(2)}`; if (p.k === k) continue;
      const hops = p.pos != null && p.pos !== s.pos && s.path?.length && s.path[s.path.length - 1] === s.pos ? s.path : null; p.k = k; p.q = [];
      if (p.pos == null || calm) p.g.position.copy(end);
      else if (hops) hops.forEach((i, n) => p.q.push({ at: now() + n * STEP_MS, ms: STEP_MS * .94, hop: .75, p: n === hops.length - 1 ? end : V(FELDER[i].x, H(FELDER[i]) + .02, FELDER[i].z) }));
      else p.q.push({ at: now(), ms: 300, hop: s.pos === p.pos ? .1 : 1.4, p: end });
      p.pos = s.pos;
    }
    for (const g of gems) g.want = st.need.includes(g.cat);
    const T0 = st.targets; pulse = T0; tiles.forEach((m, i) => { const on = T0.includes(i); m.material.color.copy(m.userData.c); m.material.emissive.copy(on ? m.userData.c : new T.Color('#000000')); m.material.emissiveIntensity = on ? .3 : 0; if (T0.length && !on) m.material.color.lerp(new T.Color('#3B2F63'), .72); });
    rings.forEach((r, n) => { const f = FELDER[T0[n]]; r.visible = !!f; if (f) r.position.set(f.x, H(f) + .05, f.z); });
    if (st.die?.val && st.die.key !== dieKey) {
      const was = dieKey; dieKey = st.die.key; const n = AX[st.die.val], endQ = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), .35).multiply(new T.Quaternion().setFromUnitVectors(n, V(0, 1, 0))); die.visible = true;
      if (was == null && first || calm) { die.position.copy(DIE); die.quaternion.copy(endQ); } else roll = { at: now(), ms: DIE_MS - 200, from: V(5, 0, 8.5), end: endQ, ax: V(.5, .3, .8).normalize(), spin: 17 };
    } else if (!st.die?.val) { die.visible = false; dieKey = ''; }
    look(); place(); wake();
  }
  const px = (v) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * host.clientWidth, (1 - q.y) / 2 * host.clientHeight]; };
  function place() {
    const h = !S || !host.clientWidth ? '' : S.targets.map((i) => { const f = FELDER[i], [x, y] = px(V(f.x, H(f), f.z)); return `<button data-f="${i}" aria-label="${f.mitte ? 'Mitte' : f.neu ? 'Nochmal würfeln' : KAT[f.cat].name + (f.stein ? ', Steinfeld' : '')}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px"></button>`; }).join('');
    if (taps._h !== h) { taps._h = h; taps.innerHTML = h; }
  }
  taps.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) opts.tap(+b.dataset.f); });
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || gone) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    all = frame([...hex(0, 0, 8.6).map(([x, z]) => { const a = Math.atan2(z, x) + Math.PI / 6, r = Math.hypot(x, z); return V(r * Math.cos(a), 0, r * Math.sin(a)); }), V(3.5, 3.1, -6), V(-3.5, 3.1, -6), V(-6.9, 0, 7.6)], .8, w / h);
    camB = null; look(true); render(); place(); wake();
  }
  // Kameraplatz, von dem aus alle Punkte ins Bild passen
  let all = null; const zoomKey = () => (S?.targets.length ? 'z' + S.targets.join() : 'a');
  function frame(pts, tilt, ratio) {
    const dir = V(0, 1, tilt).normalize(), c = new T.PerspectiveCamera(26, ratio, .1, 160), at = V(0, 0, 0); pts.forEach((p) => at.add(p)); at.multiplyScalar(1 / pts.length); let lo = 8, hi = 120;
    for (let n = 0; n < 3; n++) { lo = 8; hi = 120; for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; c.position.copy(at).addScaledVector(dir, d); c.lookAt(at); c.updateMatrixWorld(); pts.map((p) => p.clone().project(c)).every((p) => Math.abs(p.x) < .97 && Math.abs(p.y) < .97) ? hi = d : lo = d; }
      c.position.copy(at).addScaledVector(dir, hi); c.lookAt(at); c.updateMatrixWorld(); const y = pts.map((p) => p.clone().project(c).y), x = pts.map((p) => p.clone().project(c).x), k = hi * Math.tan(13 * Math.PI / 180); at.z -= (Math.max(...y) + Math.min(...y)) / 2 * k * 1.25; at.x += (Math.max(...x) + Math.min(...x)) / 2 * k * ratio; }
    return { pos: at.clone().addScaledVector(dir, hi), at };
  }
  let zk = '';
  function look(hard) {              // Zielbild wählen: ganzes Brett oder Ausschnitt um Figur und mögliche Felder
    if (!all) return; let want = all; const k = zoomKey();
    if (k !== 'a') { const c = S.pawns.find((p) => p.cur), pts = [...S.targets, c?.pos ?? 0].flatMap((i) => { const f = FELDER[i]; return [V(f.x - 1.1, H(f), f.z), V(f.x + 1.1, H(f), f.z), V(f.x, H(f) + (f.stein ? 2 : .4), f.z - 1.1), V(f.x, H(f), f.z + 1.1)]; }); const z = frame(pts, .8, host.clientWidth / host.clientHeight), full = all.pos.distanceTo(all.at), d = Math.max(full * .62, z.pos.distanceTo(z.at)); want = d < full * .97 ? { at: z.at, pos: z.at.clone().addScaledVector(z.pos.clone().sub(z.at).normalize(), d) } : all; }
    if (!hard && zk === k) return; zk = k; const cur = camB ? { pos: cam.position.clone(), at: camAt.clone() } : want; camA = cur; camB = want; camK = hard || calm || first ? 1 : 0; camT = now(); setCam(camK);
  }
  const camAt = V(0, 0, 0);
  function setCam(k) { const e = ease(k); cam.position.lerpVectors(camA.pos, camB.pos, e); camAt.lerpVectors(camA.at, camB.at, e); cam.lookAt(camAt); cam.updateMatrixWorld(); }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  return { sync, dispose() { gone = true; cancelAnimationFrame(raf); ro.disconnect(); scene.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } }); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); taps.remove(); } };
}
