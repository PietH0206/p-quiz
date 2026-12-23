// ------------------------------------------------------------
// 3D-Kneipentisch (three.js): Lederbecher, je drei Würfel und Deckel für bis zu 8 Leute
//
//   const tisch = await createTable(host, { tap(i) })      ohne WebGL kommt ein einfacher Ersatz
//   tisch.sync({ seats, stack, can })   gewünschten Zustand übergeben, die Wege dorthin animiert der Tisch selbst
//     seat = { id, color, me, out, n: Würfe, d: Augen, k: [liegt offen], held: [behalten], show, delay, caps, tag: HTML, win, lose }
//   Fremde verdeckte Würfel werden nie gezeichnet. tisch.dispose()
// ------------------------------------------------------------
import { css } from './kit.js';
import { PIP, dieSvg } from './wuerfel3d.js';

export const ROLL_MS = 1750;
css('jt-css', `
.jt-tags, .jt-taps { position: absolute; inset: 0; pointer-events: none; }
.jt-taps button { position: absolute; width: 56px; height: 56px; margin: -28px 0 0 -28px; padding: 0; border: 0; border-radius: 14px; background: none; pointer-events: auto; -webkit-tap-highlight-color: transparent; } .jt-taps button:disabled { pointer-events: none; }
.jt-tag { position: absolute; transform: translate(-50%, -50%); }
.jt-flat { position: absolute; inset: 0; overflow: auto; display: flex; flex-direction: column; gap: 10px; justify-content: space-between; } .jt-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(104px, 1fr)); gap: 8px; }
.jt-box { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 4px; border-radius: 14px; background: var(--surface); } .jt-box .jt-tag { position: static; transform: none; } .jt-box > div { display: flex; gap: 4px; min-height: 26px; } .jt-box svg { width: 26px; height: 26px; }
.jt-mine { display: flex; justify-content: center; gap: 12px; padding: 22px 10px 14px; border-radius: 20px; background: #5B3520; } .jt-mine button { width: 56px; height: 56px; padding: 0; border: 0; background: none; transition: transform .2s; } .jt-mine button[aria-pressed="true"] { transform: translateY(12px); } .jt-mine button:disabled { opacity: 1; } .jt-mine svg { width: 100%; height: 100%; }
.jt-pile { text-align: center; font-weight: 600; }
`);
const rnd = (a, b) => a + Math.random() * (b - a);

function createFlat(host, opts) {
  const el = document.createElement('div'); el.className = 'jt-flat'; host.append(el);
  const cup = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 6H29L34 35H6Z" fill="#7B452C"/><rect x="5" y="32" width="30" height="5" rx="2.5" fill="#E9B44C"/></svg>';
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-die]'); if (b && !b.disabled) opts.tap(+b.dataset.die); });
  return { flat: true, sync({ seats, stack, can }) {
    const me = seats.find((s) => s.me && !s.out);
    el.innerHTML = `<div class="jt-grid">${seats.map((s) => `<div class="jt-box">${s.tag}<div>${s.out || !s.n ? '' : s.show ? s.d.map(dieSvg).join('') : cup + s.d.map((x, i) => (s.k?.[i] ? dieSvg(x) : '')).join('')}</div></div>`).join('')}</div><div class="jt-pile">${stack} Deckel in der Mitte</div>
      ${me?.n ? `<div class="jt-mine">${me.d.map((x, i) => `<button data-die="${i}" aria-label="Würfel ${x}" aria-pressed="${!!me.held?.[i]}" ${can ? '' : 'disabled'}>${dieSvg(x)}</button>`).join('')}</div>` : ''}`;
  }, dispose() { el.remove(); } };
}

export async function createTable(host, opts) {
  let T, renderer;
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return createFlat(host, opts);
    T = await import('./lib/three.min.js');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { console.warn('3D nicht verfügbar', e); return createFlat(host, opts); }
  const { Mesh, Group } = T, V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), UP = V(0, 1, 0);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearAlpha(0);
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = 1;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const tags = document.createElement('div'), taps = document.createElement('div'); tags.className = 'jt-tags'; taps.className = 'jt-taps';
  host.append(renderer.domElement, tags, taps);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 120);
  scene.add(new T.HemisphereLight('#FFF0DA', '#4A2A16', 1.5));
  const sun = new T.DirectionalLight('#FFE9C8', 2.9); sun.position.set(-5, 13, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 34 }); sun.shadow.radius = 4; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);

  // ---------- Tisch: runde Holzplatte aus Dielen ----------
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  const RX = 5.5, RZ = 6.1, CZ = .55;
  const planks = tex(1024, 1024, (x) => {
    for (let k = 0; k < 7; k++) {
      const x0 = k * 1024 / 7, w = 1024 / 7; x.save(); x.beginPath(); x.rect(x0, 0, w, 1024); x.clip();
      x.fillStyle = ['#8A5429', '#7C4822', '#935C2F', '#80501F', '#8D562C', '#774420', '#895228'][k]; x.fillRect(x0, 0, w, 1024);
      for (let i = 0; i < 90; i++) { const px = x0 + rnd(0, w), p = rnd(0, 6), a = rnd(1, 6); x.globalAlpha = rnd(.05, .28); x.strokeStyle = Math.random() < .6 ? '#3E1F0C' : '#C78C50'; x.lineWidth = rnd(.7, 3); x.beginPath(); for (let y = 0; y <= 1024; y += 24) x.lineTo(px + Math.sin(y * .008 + p) * a, y); x.stroke(); }
      x.globalAlpha = 1; x.restore(); x.fillStyle = 'rgba(25,10,3,.75)'; x.fillRect(x0 - 2, 0, 4, 1024);
    }
    for (const [cx, cy, r] of [[330, 420, 58], [690, 250, 52], [600, 640, 60]]) { x.globalAlpha = .13; x.strokeStyle = '#1F0C02'; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, r, .4, 5.9); x.stroke(); }     // Ränder von Gläsern
    x.globalAlpha = 1; const g = x.createRadialGradient(512, 470, 150, 512, 512, 520); g.addColorStop(0, 'rgba(255,214,140,.16)'); g.addColorStop(1, 'rgba(20,6,0,.45)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  });
  const top = new Mesh(new T.CircleGeometry(1, 72), new T.MeshStandardMaterial({ map: planks, roughness: .55, metalness: .02 })); top.rotation.x = -Math.PI / 2; top.scale.set(RX, RZ, 1); top.position.set(0, 0, CZ); top.receiveShadow = true; scene.add(top);
  const rimMat = new T.MeshStandardMaterial({ color: '#5A3015', roughness: .5 }), rim = new Mesh(new T.LatheGeometry([[.975, .0], [.985, .13], [1.015, .16], [1.045, .1], [1.05, -.5], [.9, -.62]].map(([a, b]) => new T.Vector2(a, b)), 80), rimMat); rim.scale.set(RX, 1, RZ); rim.position.z = CZ; rim.castShadow = rim.receiveShadow = true; rimMat.side = T.DoubleSide; scene.add(rim);
  const under = new Mesh(new T.PlaneGeometry(17, 18), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 24, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) })); under.rotation.x = -Math.PI / 2; under.position.set(0, -.7, CZ + .5); scene.add(under);

  // ---------- Würfel, Becher, Deckel ----------
  const pips = (n) => tex(128, 128, (x) => {
    const g = x.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, '#FFFCF4'); g.addColorStop(1, '#F6EBD6'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    for (const [a, b] of PIP[n]) { x.fillStyle = n === 1 ? '#D8283C' : '#1E1016'; x.beginPath(); x.arc(64 + a * 31, 64 + b * 31, n === 1 ? 20 : 13, 0, 7); x.fill(); }
  });
  const AX = { 3: V(1, 0, 0), 4: V(-1, 0, 0), 1: V(0, 1, 0), 6: V(0, -1, 0), 2: V(0, 0, 1), 5: V(0, 0, -1) };
  const dieMats = [3, 4, 1, 6, 2, 5].map((n) => new T.MeshStandardMaterial({ map: pips(n), roughness: .26 })), dieGeo = new T.RoundedBoxGeometry(1, 1, 1, 4, .15);
  const upright = (val, yaw = 0) => Q().setFromAxisAngle(UP, yaw).multiply(Q().setFromUnitVectors(AX[val] || AX[1], UP));
  const leather = tex(256, 128, (x) => { x.fillStyle = '#5A2D1B'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 1500; i++) { x.globalAlpha = rnd(.05, .25); x.fillStyle = Math.random() < .5 ? '#8E5236' : '#241009'; x.beginPath(); x.arc(rnd(0, 256), rnd(0, 128), rnd(.6, 2.6), 0, 7); x.fill(); } x.globalAlpha = .8; x.strokeStyle = '#E2B878'; x.lineWidth = 2; x.setLineDash([7, 6]); for (const y of [16, 112]) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); } }); leather.repeat.set(3, 1);
  const cupGeo = new T.LatheGeometry([[.92, .08], [1, 0], [1.03, .12], [.86, 1.72], [.78, 1.82], [0, 1.84]].map(([a, b]) => new T.Vector2(a, b)), 40), cupMat = new T.MeshStandardMaterial({ map: leather, roughness: .6, side: T.DoubleSide });
  const bandGeo = new T.CylinderGeometry(1.008, 1.035, .3, 40, 1, true);     // Band in der Spielerfarbe
  const lidFace = tex(256, 256, (x) => { x.fillStyle = '#F3E3C0'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.strokeStyle = '#2F6B45'; x.lineWidth = 13; x.beginPath(); x.arc(0, 0, 106, 0, 7); x.stroke(); x.fillStyle = '#C9382E'; x.beginPath(); x.arc(0, 0, 74, 0, 7); x.fill(); x.fillStyle = '#FFF6E0'; x.beginPath(); x.roundRect(-34, -30, 52, 66, 8); x.fill(); x.lineWidth = 11; x.strokeStyle = '#FFF6E0'; x.beginPath(); x.arc(18, 4, 19, -1.4, 1.4); x.stroke(); for (const [a, b, r] of [[-26, -34, 14], [-6, -40, 16], [13, -33, 13]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.fillStyle = '#E8A32B'; x.fillRect(-26, -12, 36, 40); });
  const lidGeo = new T.CylinderGeometry(.56, .56, .11, 30), lidSide = new T.MeshStandardMaterial({ color: '#D9BE8C', roughness: .8 }), lidTop = new T.MeshStandardMaterial({ map: lidFace, roughness: .75 });

  // ---------- Bewegung: jedes Teil hat eine Warteschlange aus Wegen ----------
  let gone = false, raf = 0, S = null, first = true, thump = 0; const parts = new Set(), base = V(0, 0, 0);
  const ease = (k) => k * k * (3 - 2 * k), now = () => performance.now();
  const part = (m) => { const p = { m, q: [] }; parts.add(p); scene.add(m); return p; };
  function go(p, delay, ms, to) { if (first || calm) { delay = calm && !first ? delay * .3 : 0; ms = 0; } p.q.push({ at: now() + delay, ms, ...to }); wake(); }
  const clear = (p) => { p.q = []; };
  function step(p, t) {
    while (p.q.length && t >= p.q[0].at) {
      const w = p.q[0], m = p.m; if (!w.f) w.f = { p: m.position.clone(), q: m.quaternion.clone(), s: m.scale.x };
      const k = w.ms ? Math.min(1, (t - w.at) / w.ms) : 1, e = w.lin ? k : ease(k);
      if (w.p) { m.position.lerpVectors(w.f.p, w.p, e); if (w.hop) m.position.y += Math.sin(k * Math.PI) * w.hop; }
      if (w.r) m.quaternion.slerpQuaternions(w.f.q, w.r, e); if (w.s != null) m.scale.setScalar(Math.max(.0001, w.f.s + (w.s - w.f.s) * e)); if (w.fn) w.fn(k, m);
      m.visible = m.scale.x > .02; if (k < 1) return; p.q.shift(); w.end?.();
    }
  }
  const render = () => { if (gone) return; const t = now() - thump, a = t < 190 ? Math.sin(t / 15) * (1 - t / 190) * .07 : 0; cam.position.set(base.x, base.y + a, base.z); renderer.render(scene, cam); };
  function loop() { raf = 0; if (gone) return; const t = now(); let busy = t - thump < 190; for (const p of parts) { step(p, t); if (p.q.length) busy = true; } render(); if (busy) raf = requestAnimationFrame(loop); else place(); }
  const wake = () => { if (!raf && !gone) raf = requestAnimationFrame(loop); };

  // ---------- Plätze ----------
  let seats = new Map(), key = '', lids = [];
  function layout(list) {
    for (const s of seats.values()) for (const p of [s.cup, ...s.dice]) { scene.remove(p.m); parts.delete(p); }
    seats = new Map(); const me = list.find((s) => s.me), others = list.filter((s) => !s.me), n = others.length;
    const mk = (s, o) => {
      const g = new Group(), wall = new Mesh(cupGeo, cupMat), band = new Mesh(bandGeo, new T.MeshStandardMaterial({ color: s.color || '#E9B44C', roughness: .4 })); band.position.y = .36; wall.castShadow = band.castShadow = true; g.add(wall, band); g.position.copy(o.home); g.scale.setScalar(o.cs);
      const dice = [0, 1, 2].map(() => { const m = new Mesh(dieGeo, dieMats); m.castShadow = m.receiveShadow = true; m.scale.setScalar(.0001); m.visible = false; m.position.copy(o.home); return part(m); });
      seats.set(s.id, { ...o, id: s.id, me: !!s.me, cup: part(g), dice, was: { n: 0, show: false, out: false, held: '' } });
    };
    if (me) mk(me, { home: V(0, 0, 3.75), cs: 1.42, ds: 1.2, aside: V(-3.62, 0, 3.75), as: .8, lid: V(3.4, 0, 3.75), tag: V(3.4, 0, 5.05), at: (i, h) => V((i - 1) * 1.62, .6, h ? 4.95 : 3.3), show: (i) => V((i - 1) * 1.62, .6, 3.75) });
    const cs = n > 5 ? .74 : n > 3 ? .84 : .95, ds = n > 5 ? .5 : .58;
    others.forEach((s, i) => {
      const a = me ? Math.PI * (n === 1 ? .5 : -.1 + 1.2 * i / (n - 1)) : Math.PI * (1.5 + 2 * i / Math.max(1, n)) * -1, c = me ? V(0, 0, -1.05) : V(0, 0, .5), rx = 4.05, rz = me ? 3.55 : 4.3;      // Bogen von links über hinten nach rechts
      const dx = me ? -Math.cos(a) : Math.cos(a), dz = me ? -Math.sin(a) : Math.sin(a), home = V(c.x + dx * rx, 0, c.z + dz * rz), side = V(-dz, 0, dx), inn = V(-dx, 0, -dz), big = ds * (n > 5 ? 1.25 : 1.42);
      const lid = home.clone().addScaledVector(inn, .1).addScaledVector(side, (dx > .25 ? -1 : 1) * (cs + .52)); if (n > 5) lid.copy(home).addScaledVector(inn, cs + .75).addScaledVector(side, .75);
      mk(s, { home, cs, ds, lid, tag: dz < -.4 ? V(home.x + dx * .3, 2.3 * cs, home.z - 1) : V(home.x + dx * .35, 0, home.z + 1.3), tilt: dz, at: (k) => home.clone().addScaledVector(inn, cs + .5).add(V((k - 1) * ds * 1.2, ds / 2, 0)), show: (k) => home.clone().addScaledVector(inn, .25).add(V((k - 1) * big * 1.12, big / 2, 0)), big });
    });
  }
  const mid = V(0, 0, -.85);
  const lidSpot = (own, i) => { const s = seats.get(own), b = s ? s.lid : mid, h = (i * 37 % 11) / 11 - .5, z = (i * 53 % 13) / 13 - .5; return V(b.x + h * .14, .06 + i * .115, b.z + z * .14); };
  function syncLids(st) {
    const want = new Map([['', st.stack], ...st.seats.map((s) => [s.id, s.caps || 0])]), sum = [...want.values()].reduce((a, b) => a + b, 0);
    while (lids.length < sum) { const m = new Mesh(lidGeo, [lidSide, lidTop, lidTop]), i = lids.length; m.castShadow = m.receiveShadow = true; m.position.copy(lidSpot('', i)); m.rotation.y = i * 1.3; const l = part(m); l.own = ''; l.i = i; lids.push(l); }
    while (lids.length > sum) { const l = lids.pop(); scene.remove(l.m); parts.delete(l); }
    const have = (o) => lids.filter((l) => l.own === o), free = [];
    for (const o of new Set([...lids.map((l) => l.own)])) { const h = have(o), over = h.length - (want.get(o) || 0); if (over > 0) free.push(...h.slice(-over).reverse()); }
    let d = 0; const moved = new Set(); for (const [o, n] of want) { for (let c = have(o).filter((l) => !free.includes(l)).length; c < n; c++) { const l = free.shift(); if (!l) break; l.own = o; l.i = c; moved.add(l); clear(l); go(l, d, 520, { p: lidSpot(o, c), hop: 1.7, s: seats.get(o)?.me === false ? .82 : 1 }); d += 110; } }
    for (const o of want.keys()) have(o).filter((l) => !moved.has(l)).forEach((l, i) => { if (l.i !== i || first) { l.i = i; clear(l); go(l, 0, 200, { p: lidSpot(o, i), s: seats.get(o)?.me === false ? .82 : 1 }); } });
  }

  // ---------- Zustand übernehmen ----------
  function sync(st) {
    if (gone) return; S = st;
    const k = st.seats.map((s) => s.id + (s.me ? '*' : '')).join(); if (k !== key) { key = k; layout(st.seats); lids.forEach((l) => { if (l.own && !seats.has(l.own)) l.own = ''; l.i = -1; }); }
    for (const s of st.seats) {
      const o = seats.get(s.id), w = o.was, held = (s.held || []).map(Number).join(''), dice = o.dice;
      const rolled = s.n > w.n && !s.show, changed = s.n !== w.n || !!s.show !== w.show || !!s.out !== w.out || held !== w.held; if (!changed && !first) continue;
      const lay = (delay, ms, hop) => dice.forEach((p, i) => { clear(p); const open = s.k?.[i];
        if (!s.n || s.out) go(p, delay, 200, { s: 0 });
        else if (s.show) { const pos = [0, 1, 2].sort((a, b) => s.d[b] - s.d[a]).indexOf(i); if (!o.me && !open) p.m.position.copy(o.home).add(V((i - 1) * .3, o.ds / 2, 0)); go(p, delay, 320, { p: o.show(pos), r: upright(s.d[i]), s: o.big || o.ds, hop: .5 }); }
        else if (o.me) go(p, delay, ms, { p: o.at(i, s.held?.[i]), r: upright(s.d[i]), s: o.ds, hop });
        else if (open) { if (!p.m.visible) p.m.position.copy(o.home); go(p, delay, 260, { p: o.at(i), r: upright(s.d[i]), s: o.ds, hop: .5 }); }
        else go(p, delay, 1, { s: 0 }); });
      const cup = o.cup;
      if (rolled && !first) {                         // schütteln, auf den Tisch knallen, eigene Würfel zeigen
        const q0 = Q(), h = o.me ? 1.5 : 1.1, seed = rnd(0, 6), A = o.me ? 1 : .55; clear(cup);
        dice.forEach((p, i) => { clear(p); const stay = o.me && s.k?.[i]; if (stay) go(p, 0, 240, { p: o.at(i, true), r: upright(s.d[i]) }); else if (p.m.visible) go(p, i * 40, 230, { p: V(o.home.x, h * .8, o.home.z), s: 0, hop: .8 }); });
        go(cup, 0, 230, { p: V(o.home.x, h, o.home.z), r: q0, s: o.cs });
        go(cup, 300, 650, { lin: true, fn: (x, m) => { const a = Math.sin(x * Math.PI) ** .5 * A, u = x * 40 + seed; m.position.set(o.home.x + Math.sin(u) * .42 * a, h + Math.abs(Math.cos(u * .9)) * .45 * a, o.home.z + Math.cos(u * .7) * .25 * a); m.rotation.set(Math.cos(u) * .2 * a, 0, Math.sin(u * 1.1) * .26 * a); } });
        go(cup, 960, 120, { p: o.home.clone(), r: q0, lin: true, end: () => { if (o.me) { thump = now(); opts.slam?.(); } } });
        if (o.me) {
          go(cup, 1230, 330, { p: o.aside, s: o.as, hop: 1.5 });
          dice.forEach((p, i) => { if (s.k?.[i]) return; const yaw = rnd(-1.4, 1.4); go(p, 1180, 0, { p: V(o.home.x + (i - 1) * 1.02, o.ds * .5, o.home.z + (i === 1 ? -.45 : .4)), r: upright(s.d[i], yaw), s: o.ds }); go(p, 1400, 260, { p: o.at(i, s.held?.[i]), r: upright(s.d[i]), s: o.ds }); });
        } else dice.forEach((p, i) => { if (s.k?.[i]) { p.m.position.copy(o.home); go(p, 1080, 260, { p: o.at(i), r: upright(s.d[i]), s: o.ds, hop: .5 }); } });
      } else {
        lay(s.show ? (s.delay || 0) + 120 : 0, 240, .25); clear(cup);
        if (s.out) go(cup, 0, 300, { s: 0 });
        else if (s.show) { if (o.me) go(cup, 0, 260, { p: o.aside, s: o.as }); else go(cup, s.delay || 0, 420, { p: V(o.home.x * 1.05, 3.2, o.home.z - 1.2), s: 0 }); }
        else if (o.me && s.n) go(cup, 0, 260, { p: o.aside, r: Q(), s: o.as });
        else go(cup, 0, 320, { p: o.home.clone(), r: Q(), s: o.cs });
      }
      Object.assign(w, { n: s.n, show: !!s.show, out: !!s.out, held });
    }
    syncLids(st); if (first) { const t = now() + 1; for (const p of parts) step(p, t); first = false; }
    place(); wake();
  }

  const px = (v) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * host.clientWidth, (1 - q.y) / 2 * host.clientHeight]; };
  function place() {
    if (gone || !S) return; const w = host.clientWidth, h = host.clientHeight; if (!w) return;
    const html = S.seats.map((s) => { const o = seats.get(s.id), [x, y] = px(o.tag); return `<div class="jt-tag" data-id="${s.id}" style="left:${Math.max(38, Math.min(w - 38, x)).toFixed(0)}px;top:${Math.max(20, Math.min(h - 18, y)).toFixed(0)}px">${s.tag}</div>`; }).join('');
    if (tags._h !== html) { tags._h = html; tags.innerHTML = html; }
    const me = S.seats.find((s) => s.me && !s.out && s.n && !s.show), o = me && seats.get(me.id);
    const t = o ? me.d.map((v, i) => { const [x, y] = px(o.at(i, me.held?.[i])); return `<button data-die="${i}" ${S.can ? '' : 'disabled'} aria-pressed="${!!me.held?.[i]}" aria-label="Würfel ${v}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px"></button>`; }).join('') : '';
    if (taps._h !== t) { taps._h = t; taps.innerHTML = t; }
  }
  taps.addEventListener('click', (e) => { const b = e.target.closest('[data-die]'); if (b && S?.can) opts.tap(+b.dataset.die); });
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || gone) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const dir = V(0, 1, .62).normalize(), pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; pts.push(V(Math.cos(a) * RX * 1.05, 0, CZ + Math.sin(a) * RZ * 1.05)); } pts.push(V(0, 1.7, -4.6), V(0, -.5, CZ + RZ));
    let lo = 10, hi = 80, at = V(0, 0, .75);
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; cam.position.copy(at).addScaledVector(dir, d); cam.lookAt(at); cam.updateMatrixWorld(); const q = pts.map((p) => p.clone().project(cam)), y0 = Math.min(...q.map((p) => p.y)), y1 = Math.max(...q.map((p) => p.y)); if (q.every((p) => Math.abs(p.x) < .995) && y1 < .97 && y0 > -.99) hi = d; else lo = d; }
    cam.position.copy(at).addScaledVector(dir, hi); cam.lookAt(at); cam.updateMatrixWorld(); base.copy(cam.position); render(); place();
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  return { sync, dispose() { gone = true; cancelAnimationFrame(raf); ro.disconnect(); scene.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } }); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); tags.remove(); taps.remove(); } };
}
