// ------------------------------------------------------------
// COSMIC CLASH – 3D-Weltraum (three.js, liegt gebündelt in lib/three.min.js)
//
// Zeigt nur an: Regeln und Spielstand bleiben in astro.js. Ablauf:
//   const space = await createSpace(host)      null = Gerät kann kein WebGL
//   space.board(B, farben, meinPlatz)          Brett aufbauen (nur bei Änderung)
//   space.show(zustand)                        Unterschiede zum letzten Stand werden animiert
//   space.dispose()
// Kamera: Übersicht übers ganze Brett; zieht eine Figur, fliegt die Kamera hinter ihr her.
// ------------------------------------------------------------
const K = 0.2;                       // Brettprozent → Weltmaß (Brett ist 20 Einheiten breit)
const STEP = 340, ZOOM = 700;        // ms pro Feld bzw. für den Kameraschwenk
// Wie lange dauert ein Zug auf dem Bildschirm? (Das Haupthandy wartet so lange mit dem nächsten.)
export const moveMs = (from, to, hit) => ZOOM + (from < 0 ? 1400 : (to - from) * STEP) + 1100 + (hit ? 980 : 0);
export const WARP_MS = 3700, SWAP_MS = 3050, DICE_MS = 2350;   // Rollen, liegen bleiben, in die Leiste fliegen

export async function createSpace(host) {
  let T;
  try {
    const probe = document.createElement('canvas');
    if (!probe.getContext('webgl2')) return null;
    T = await import('./lib/three.min.js');
  } catch (e) { console.warn('3D nicht verfügbar', e); return null; }
  const { Vector3, Color, Group, Mesh } = T;
  const V = (x, y, z) => new Vector3(x, y, z);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = (k) => k * k * (3 - 2 * k);

  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { console.warn(e); return null; }
  let dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.prepend(renderer.domElement);
  const scene = new T.Scene();
  scene.background = new Color('#04030D');
  const cam = new T.PerspectiveCamera(36, 1, 0.1, 460);
  scene.add(cam);

  // ---------- Texturen (selbst gezeichnet) ----------
  const tex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const glowTex = tex(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const flowTex = tex(64, 64, (x) => { x.clearRect(0, 0, 64, 64); x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(20, 16); x.lineTo(42, 32); x.lineTo(20, 48); x.stroke(); });
  flowTex.wrapS = T.RepeatWrapping;
  const qTex = tex(128, 128, (x) => { const g = x.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, '#FFE27A'); g.addColorStop(1, '#F39A12'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#7A4300'; x.lineWidth = 8; x.strokeRect(8, 8, 112, 112); x.fillStyle = '#4A2600'; x.font = '900 92px Gabarito, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 64, 70); });
  const swirlTex = tex(256, 256, (x) => { x.translate(128, 128); for (let a = 0; a < 5; a++) { x.rotate(Math.PI * 2 / 5); for (let k = 0; k < 60; k++) { const r = 24 + k * 1.7, w = k * .055; x.fillStyle = `rgba(255,${60 + k},${120 - k},${.5 * (1 - k / 60)})`; x.beginPath(); x.arc(Math.cos(w) * r, Math.sin(w) * r, 10 - k * .1, 0, 7); x.fill(); } } });
  const bands = (cols) => tex(256, 128, (x) => { for (let y = 0; y < 128; y++) { const k = (Math.sin(y * .16) + Math.sin(y * .37 + 2) * .6 + Math.sin(y * .9) * .25 + 1.85) / 3.7; x.fillStyle = cols[Math.min(cols.length - 1, Math.floor(k * cols.length))]; x.globalAlpha = .8 + .2 * Math.sin(y); x.fillRect(0, y, 256, 1); } x.globalAlpha = .35; for (let i = 0; i < 26; i++) { x.fillStyle = cols[i % cols.length]; x.beginPath(); x.ellipse(rnd(0, 256), rnd(10, 118), rnd(6, 26), rnd(1.5, 4), 0, 0, 7); x.fill(); } });

  // ---------- Licht ----------
  scene.add(new T.HemisphereLight('#B9C2FF', '#3A1F66', 1.5));
  const sunLight = new T.DirectionalLight('#FFE9CC', 2.6); sunLight.position.set(-12, 22, 10); scene.add(sunLight);
  const rim = new T.DirectionalLight('#7A5CFF', 1.6); rim.position.set(14, 4, -16); scene.add(rim);

  // ---------- Weltraum ----------
  const far = new Group(); scene.add(far);
  {
    const neb = tex(1024, 512, (x) => {
      x.fillStyle = '#05030F'; x.fillRect(0, 0, 1024, 512); x.globalCompositeOperation = 'lighter';
      const blobs = [[200, 330, '#3B1A8F'], [330, 380, '#7A1F86'], [640, 350, '#123C8C'], [820, 300, '#0D5C78'], [520, 200, '#3A1670'], [930, 420, '#5A1D7A'], [90, 200, '#14306E']];
      for (const [bx, by, c] of blobs) for (let i = 0; i < 15; i++) {
        const px = bx + rnd(-130, 130), py = by + rnd(-75, 75), r = rnd(30, 125);
        for (const ox of [0, -1024, 1024]) { const g = x.createRadialGradient(px + ox, py, 0, px + ox, py, r); g.addColorStop(0, c + '30'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(px + ox - r, py - r, r * 2, r * 2); }
      }
    });
    far.add(new Mesh(new T.SphereGeometry(200, 32, 20), new T.MeshBasicMaterial({ map: neb, side: T.BackSide, depthWrite: false, toneMapped: false })));
    const stars = (n, size, op) => {
      const p = [], c = [], tint = ['#ffffff', '#cfe0ff', '#ffe3c4', '#e7ccff'].map((h) => new Color(h));
      for (let i = 0; i < n; i++) { const v = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(130, 185)); p.push(v.x, v.y, v.z); const t = tint[i % 4], b = rnd(.5, 1); c.push(t.r * b, t.g * b, t.b * b); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      const m = new T.Points(g, new T.PointsMaterial({ size, map: glowTex, vertexColors: true, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true, toneMapped: false })); far.add(m); return m;
    };
    stars(1300, 1.3, .9); far.userData.twinkle = [stars(160, 3.2, 1), stars(160, 3.2, 1)];
  }
  const spin = [];                    // was sich dreht: [Objekt, Tempo]
  const planet = (r, x, y, z, cols, { ring, tilt = .3, speed = .05, glow } = {}) => {
    const g = new Group(); g.position.set(x, y, z); g.rotation.z = tilt;
    const b = new Mesh(new T.SphereGeometry(r, 40, 26), new T.MeshStandardMaterial({ map: bands(cols), roughness: .9 })); g.add(b); spin.push([b, speed]);
    if (glow) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: glow, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(r * 3.5); g.add(s); }
    if (ring) {
      const rg = new T.RingGeometry(r * 1.35, r * 2.15, 72, 1), uv = rg.attributes.uv, ps = rg.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.hypot(ps.getX(i), ps.getY(i)) - r * 1.35) / (r * .8), .5);
      const rt = tex(128, 4, (c) => { for (let i = 0; i < 128; i++) { c.fillStyle = ring; c.globalAlpha = (.35 + .5 * Math.abs(Math.sin(i * .35))) * (i > 70 && i < 78 ? .1 : 1) * Math.min(1, i / 10, (127 - i) / 14); c.fillRect(i, 0, 1, 4); } });
      const m = new Mesh(rg, new T.MeshBasicMaterial({ map: rt, transparent: true, side: T.DoubleSide, depthWrite: false })); m.rotation.x = Math.PI / 2 - .12; g.add(m);
    }
    return g;
  };
  far.add(planet(30, -48, -92, -40, ['#141B4A', '#1B2560', '#251F5C', '#171640', '#2C2A74'], { speed: .02, glow: '#2C3AA8', tilt: .5 }));
  far.add(planet(7, 52, -52, 34, ['#7A3B2E', '#A65A3A', '#5B2A33', '#C47B4C'], { speed: .04, glow: '#FF8A4A' }));
  far.add(planet(9, 62, 20, -96, ['#5F8F9C', '#9CC7C9', '#3D6A80'], { speed: .06, glow: '#7FE0FF', ring: '#C9F2FF', tilt: .45 }));
  far.add(planet(12, -110, 18, 60, ['#8A4FA8', '#B873C9', '#5E3486', '#D79AD8'], { speed: .04, glow: '#C67BFF' }));
  { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#FFD9A0', transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); s.position.set(-90, 34, -95); s.scale.setScalar(80); far.add(s); }
  // Asteroiden: ziehen unter und neben dem Brett vorbei, nie darüber
  const AST = 46, rock = new T.IcosahedronGeometry(1, 1);
  { const p = rock.attributes.position; const seen = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((q) => q.toFixed(2)).join(); const f = seen[k] ??= rnd(.72, 1.18); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } rock.computeVertexNormals(); }
  const asteroids = new T.InstancedMesh(rock, new T.MeshStandardMaterial({ color: '#6A6288', roughness: 1, flatShading: true }), AST); scene.add(asteroids);
  const ast = Array.from({ length: AST }, (_, i) => { const near = i % 3 === 0; return { a: rnd(0, 7), r: near ? rnd(16, 22) : rnd(9, 40), y: near ? rnd(-6, 0) : rnd(-34, -14), s: rnd(.15, near ? .5 : 1.3), v: rnd(.012, .04), rx: rnd(-1, 1), ry: rnd(-1, 1) }; });
  // Raumgleiter, die ab und zu vorbeifliegen, und Sternschnuppen
  const gliderGeo = T.mergeGeometries([new T.ConeGeometry(.35, 1.8, 6).rotateX(Math.PI / 2), new T.BoxGeometry(2, .08, .6).translate(0, 0, -.45), new T.BoxGeometry(.08, .5, .5).translate(0, .22, -.6)].map((g) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); return n; }));
  const gliders = [0, 1].map((i) => { const g = new Group(); g.add(new Mesh(gliderGeo, new T.MeshStandardMaterial({ color: i ? '#FFB07A' : '#A8E6FF', flatShading: true, roughness: .5 }))); const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: i ? '#FF7A3C' : '#5CC8FF', blending: T.AdditiveBlending, transparent: true, depthWrite: false })); s.position.z = -1.3; s.scale.setScalar(1.8); g.add(s); g.visible = false; g.userData = { at: 2 + i * 7 }; scene.add(g); return g; });
  const comet = new Mesh(new T.PlaneGeometry(9, .12), new T.MeshBasicMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); comet.visible = false; comet.userData = { at: 4 }; scene.add(comet);

  // ---------- Funken, Wellen ----------
  const MAXP = 420, pp = new Float32Array(MAXP * 3), pc = new Float32Array(MAXP * 3), parts = Array.from({ length: MAXP }, () => ({ life: 0 })); let pi = 0;
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3).setUsage(T.DynamicDrawUsage)); pg.setAttribute('color', new T.BufferAttribute(pc, 3).setUsage(T.DynamicDrawUsage));
  const sparks = new T.Points(pg, new T.PointsMaterial({ size: .55, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); sparks.frustumCulled = false; scene.add(sparks);
  function burst(p, color, n, speed, life = .8, up = 0) {
    const c = new Color(color);
    for (let i = 0; i < n; i++) { const q = parts[pi], j = pi * 3; pi = (pi + 1) % MAXP; const d = V(rnd(-1, 1), rnd(-1, 1) + up, rnd(-1, 1)).normalize().multiplyScalar(speed * rnd(.3, 1)); Object.assign(q, { life, max: life, v: d, c }); pp[j] = p.x; pp[j + 1] = p.y; pp[j + 2] = p.z; }
  }
  const waveGeo = new T.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2);
  const waves = Array.from({ length: 8 }, () => { const m = new Mesh(waveGeo, new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.visible = false; m.userData = { t: 1 }; scene.add(m); return m; }); let wi = 0;
  function wave(p, color, size, ms) { const m = waves[wi++ % waves.length]; m.position.copy(p); m.material.color.set(color); m.userData = { t: 0, size, ms }; m.visible = true; }

  // ---------- Figur: kleine Rakete ----------
  function paintGeo(g, color) { const n = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(n.attributes)) if (a !== 'position' && a !== 'normal') n.deleteAttribute(a); const c = new Color(color), arr = new Float32Array(n.attributes.position.count * 3); for (let i = 0; i < arr.length; i += 3) { arr[i] = c.r; arr[i + 1] = c.g; arr[i + 2] = c.b; } n.setAttribute('color', new T.BufferAttribute(arr, 3)); return n; }
  function rocketGeo(col) {
    const dark = new Color(col).multiplyScalar(.42), prof = [[0, 0], [.24, 0], [.33, .16], [.4, .5], [.37, .85], [.26, 1.12]].map(([x, y]) => new T.Vector2(x, y));
    const nose = [[.265, 1.1], [.17, 1.32], [0, 1.52]].map(([x, y]) => new T.Vector2(x, y));
    const fin = new T.Shape(); fin.moveTo(.28, .5); fin.lineTo(.68, .1); fin.lineTo(.68, -.2); fin.lineTo(.26, .08);
    const fins = [0, 1, 2].map((i) => paintGeo(new T.ExtrudeGeometry(fin, { depth: .1, bevelEnabled: false }).translate(0, 0, -.05).rotateY(i * Math.PI * 2 / 3 + Math.PI / 2), dark));
    return T.mergeGeometries([paintGeo(new T.LatheGeometry(prof, 18), col), paintGeo(new T.LatheGeometry(nose, 18), '#FFFFFF'), ...fins,
      paintGeo(new T.CylinderGeometry(.405, .405, .09, 18).translate(0, .42, 0), '#FFFFFF'), ...[1, -1].flatMap((d) => [paintGeo(new T.TorusGeometry(.17, .045, 8, 18).translate(0, .82, .33 * d), '#FFFFFF'), paintGeo(new T.SphereGeometry(.16, 12, 8).scale(1, 1, .5).translate(0, .82, .32 * d), '#0B2A4A')]),
      paintGeo(new T.CylinderGeometry(.2, .26, .12, 14).translate(0, -.05, 0), '#2A2A3A')]);
  }
  const rocketMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .12 });
  const flameGeo = new T.ConeGeometry(.2, .9, 10, 1, true).rotateX(Math.PI).translate(0, -.5, 0);
  const rockGlow = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

  // ---------- Würfel ----------
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  // weiß mit dunklen Augen: auf jedem Hintergrund sofort lesbar
  const faceTex = (n) => tex(256, 256, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#1B1140'; for (const k of PIPS[n]) { x.beginPath(); x.arc(58 + (k % 3) * 70, 58 + Math.floor(k / 3) * 70, n === 1 ? 36 : 27, 0, 7); x.fill(); } });
  const dieMats = [3, 4, 1, 6, 2, 5].map((n) => { const map = faceTex(n); return new T.MeshStandardMaterial({ map, roughness: .55, emissiveMap: map, emissive: '#FFFFFF', emissiveIntensity: .38 }); });   // +x −x +y −y +z −z
  const FACE = { 3: [0, -Math.PI / 2], 4: [0, Math.PI / 2], 1: [Math.PI / 2, 0], 6: [-Math.PI / 2, 0], 2: [0, 0], 5: [0, Math.PI] };
  const die = new Mesh(new T.RoundedBoxGeometry(1, 1, 1, 4, .14), dieMats); die.visible = false; cam.add(die);
  const dieGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); dieGlow.visible = false; cam.add(dieGlow);
  const veil = new Mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: '#04030D', transparent: true, opacity: 0, depthWrite: false })); veil.position.z = -13; veil.visible = false; cam.add(veil);   // dunkelt das Brett hinter dem Würfel ab
  let onDie = null, dieSlot = null;

  // ---------- Brett ----------
  let B = null, colors = [], root = null, tiles, rings, flows = [], spots = [], kick = [], rockets = {}, items = {}, stations = [], key = '', my = 0, core = null;
  const fieldR = () => B.fs * K / 2;
  const at = ([x, y]) => V((x - 50) * K, 0, (y - 50) * K);
  const disposeTree = (o) => o.traverse((n) => { n.geometry?.dispose(); (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => m && m !== rocketMat && m.dispose?.()); });
  const bob = (k, t) => (calm ? 0 : Math.sin(t * 1.1 + k * .55) * .07) - (kick[k] || 0) * .3;
  const spotIdx = (seat, s, i) => (s < 0 ? B.L + 4 * colors.length + seat * 4 + i : s >= B.L ? B.L + seat * 4 + s - B.L : (B.start[seat] + s) % B.L);
  const spotPos = (k, t = time) => { const p = spots[k].clone(); p.y += bob(k, t); return p; };

  function board(nB, cols, me) {
    const nk = nB.shape + cols.join() + me;
    if (nk === key) return;
    key = nk; B = nB; colors = cols; my = me; still = null; items = {}; rockets = {}; flows = []; stations = [];
    if (root) { scene.remove(root); disposeTree(root); }
    root = new Group(); scene.add(root);
    const R = fieldR();
    spots = [...B.track.map(at), ...B.goal.slice(0, cols.length).flat().map(at), ...B.pad.slice(0, cols.length).flat().map(at)];
    B.pad.slice(0, cols.length).forEach((_, k) => { for (let i = 0; i < 4; i++) spots[B.L + 4 * cols.length + k * 4 + i].y = .22; });
    kick = spots.map(() => 0);
    const nField = B.L + 4 * cols.length;                 // Bahn + Ziele als Plattformen
    tiles = new T.InstancedMesh(T.mergeGeometries([new T.CylinderGeometry(R, R * 1.02, .16, 28), new T.CylinderGeometry(R * .98, R * .55, .34, 28).translate(0, -.25, 0)]), new T.MeshStandardMaterial({ roughness: .45, metalness: .25 }), nField);
    rings = new T.InstancedMesh(new T.TorusGeometry(R * .93, R * .075, 8, 36).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false }), nField);
    for (let k = 0; k < nField; k++) {
      const st = k < B.L ? B.start.slice(0, cols.length).indexOf(k) : Math.floor((k - B.L) / 4);
      const c = st >= 0 ? new Color(cols[st]) : null;
      tiles.setColorAt(k, c ? c.clone().multiplyScalar(k < B.L ? .85 : .5) : new Color('#4B4F96'));
      rings.setColorAt(k, c || new Color('#8F9BFF').multiplyScalar(.62));
    }
    tiles.frustumCulled = rings.frustumCulled = false; root.add(tiles, rings);
    // Leuchtspur mit laufenden Pfeilen: zeigt die Laufrichtung
    const ribbon = (pts, closed, color, op, w) => {
      const pos = [], uv = [], n = closed ? pts.length : pts.length - 1; let u = 0;
      for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], d = b.clone().sub(a), l = d.length(), s = V(-d.z, 0, d.x).normalize().multiplyScalar(w); const q = [a.clone().add(s), a.clone().sub(s), b.clone().add(s), b.clone().sub(s)]; for (const j of [0, 1, 2, 2, 1, 3]) { pos.push(q[j].x, -.14, q[j].z); uv.push(u + (j > 1 ? 1 : 0) + .5, j % 2); } u += 1; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const m = flowTex.clone(); m.needsUpdate = true;
      root.add(new Mesh(g, new T.MeshBasicMaterial({ color, transparent: true, opacity: op * .35, depthWrite: false, side: T.DoubleSide })), new Mesh(g, new T.MeshBasicMaterial({ map: m, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })));
      flows.push(m);
    };
    ribbon(B.track.map(at), true, '#8E9AFF', .8, R * .5);
    cols.forEach((c, k) => ribbon([B.track[(B.start[k] - 1 + B.L) % B.L], ...B.goal[k]].map(at), false, c, .95, R * .5));
    // Heimatbasis: Raumstation mit vier Startplätzen
    cols.forEach((c, k) => {
      const ps = B.pad[k].map(at), m = ps.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(.25), r = Math.max(...ps.map((p) => p.distanceTo(m))) + R * .95;
      const g = new Group(); g.position.copy(m);
      const mat = (col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: .5, metalness: .25, ...o }), glow = new T.MeshBasicMaterial({ color: c, toneMapped: false });
      g.add(new Mesh(new T.CylinderGeometry(r, r * .92, .3, 40), mat(new Color(c).multiplyScalar(.28))), new Mesh(new T.CylinderGeometry(r * .7, r * .25, .7, 24).translate(0, -.5, 0), mat('#2B2A55')));
      const ring = new Mesh(new T.TorusGeometry(r, .075, 10, 60).rotateX(Math.PI / 2).translate(0, .12, 0), glow); g.add(ring);
      const orbit = new Group(); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; const l = new Mesh(new T.BoxGeometry(.5, .16, .16), glow); l.position.set(Math.cos(a) * (r + .3), -.12, Math.sin(a) * (r + .3)); l.rotation.y = -a + Math.PI / 2; orbit.add(l); } g.add(orbit); spin.push([orbit, .35]);
      ps.forEach((p) => { const s = new Mesh(new T.CylinderGeometry(R * .72, R * .72, .08, 24), mat('#15132F')); s.position.set(p.x - m.x, .17, p.z - m.z); const e = new Mesh(new T.TorusGeometry(R * .72, .035, 8, 28).rotateX(Math.PI / 2), glow); e.position.copy(s.position); e.position.y += .05; g.add(s, e); });
      const beam = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false })); beam.position.y = -1; beam.scale.set(r * 3, r * 2.2, 1); g.add(beam);
      root.add(g); stations.push({ g, ring, beam, c });
    });
    // Mitte: Zielplanet mit Ring
    core = planet(R * 1.12, 0, .75, 0, ['#FFB347', '#FF8A3C', '#E0553A', '#FFD27A', '#B8384A'], { ring: '#FFE0B0', speed: .5, tilt: .32, glow: '#FF9A3C' }); root.add(core);
    // Figuren
    cols.forEach((c, seat) => {
      const geo = rocketGeo(c); const sc = R / .66;
      for (let i = 0; i < 4; i++) {
        const g = new Group(), body = new Mesh(geo, rocketMat); body.scale.setScalar(sc);
        const flame = new Mesh(flameGeo, new T.MeshBasicMaterial({ color: '#FFC46B', transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); flame.visible = false; body.add(flame);
        const halo = new Mesh(rockGlow, new T.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, opacity: .65, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); halo.scale.setScalar(R * 3.1);
        const mark = new Group(); const mk = new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .95, toneMapped: false, depthTest: false });
        const mr = new Mesh(new T.TorusGeometry(R * 1.22, R * .13, 8, 40).rotateX(Math.PI / 2), mk), arr = new Mesh(new T.ConeGeometry(R * .55, R * .95, 4).rotateX(Math.PI), mk); arr.position.y = 2.35 * sc; arr.renderOrder = mr.renderOrder = 5; mark.add(mr, arr); mark.visible = false;
        g.add(body, halo, mark); g.userData = { body, flame, halo, mark, arr, seat, i, sc, s: null, yaw: 0, lean: 0, free: false };
        root.add(g); rockets[`${seat}-${i}`] = g;
      }
    });
    fit();
  }
  // Marker auf dem Zielfeld eines möglichen Zugs
  const aims = Array.from({ length: 4 }, () => { const g = new Group(); const m = new T.MeshBasicMaterial({ transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }); g.add(new Mesh(new T.CylinderGeometry(.5, .62, 1.5, 24, 1, true).translate(0, .8, 0), m)); g.userData = { m }; m.opacity = .6; g.add(new Mesh(new T.TorusGeometry(.6, .075, 8, 36).rotateX(Math.PI / 2).translate(0, .06, 0), new T.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }))); g.visible = false; scene.add(g); return g; });

  // ---------- Kamera ----------
  let W = 1, H = 1, inset = { top: 0, bottom: 0 }, mode = 'orbit', time = 0;
  const over = { pos: V(0, 24, 14), dist: 26, look: V(0, 0, 0) }, chase = { s: V(0, 0, 0), w: 0, p: V(0, 0, 0), dir: V(0, 0, 1), far: 1 };
  let drag = 0, dragV = 0, dragging = null, shake = 0;
  const elev = () => (mode === 'play' ? 1.2 : .6);                 // Blickwinkel von oben (Bogenmaß)
  const homeYaw = () => { if (mode !== 'play' || my < 0 || !B) return 0; const p = B.pad[my].map(at).reduce((a, q) => a.add(q), V(0, 0, 0)); const a = Math.atan2(p.x, p.z), st = B.shape === 'cross' ? Math.PI / 2 : Math.PI / 3; return B.shape === 'cross' ? Math.round((a + Math.PI / 4) / st) * st : Math.round(a / st) * st; };
  function overPos(d, yaw) { const e = elev(); return V(Math.sin(yaw) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(yaw) * Math.cos(e) * d); }
  // Abstand so wählen, dass das ganze Brett zwischen die Anzeigen oben und unten passt
  function fit() {
    if (!B) return;
    const freeH = Math.max(120, H - inset.top - inset.bottom), dy = (inset.top - inset.bottom) / 2;
    cam.aspect = W / H; cam.fov = mode === 'play' ? 36 : 40; cam.clearViewOffset(); cam.updateProjectionMatrix();
    const pts = spots;
    const yaw = homeYaw(), R = fieldR(); let d = 14; const nPad = spots.length - 4 * colors.length;
    for (; d < 120; d += .5) {
      cam.position.copy(overPos(d, yaw)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      let ok = true, lo = 9, hi = -9;
      for (let j = 0; j < pts.length; j++) { const q = pts[j].clone().project(cam), m = (j >= nPad ? 1.75 : 1.1) * R / (d * Math.tan(cam.fov * Math.PI / 360)); if (mode === 'play' && Math.abs(q.x) + m / cam.aspect > 1) { ok = false; break; } lo = Math.min(lo, q.y - m); hi = Math.max(hi, q.y + m); }
      if (ok && (hi - lo) * H / 2 <= freeH * (mode === 'play' ? .99 : 1.25)) break;
    }
    over.dist = d;
    cam.setViewOffset(W, H, 0, -dy, W, H);
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    W = w; H = h; renderer.setSize(w, h, false); fit();
  }
  const ro = new ResizeObserver(resize); ro.observe(host);

  // ---------- Animationen nacheinander ----------
  const tweens = new Set(); let chain = Promise.resolve(), waiting = 0, skip = false, dead = false;
  const tween = (ms, fn = () => {}) => new Promise((done) => { if (dead) return; tweens.add({ t: 0, ms, fn, done }); });
  const enqueue = (fn) => { waiting++; chain = chain.then(() => (dead ? null : fn())).catch((e) => console.error('3D', e)).then(() => { waiting--; }); return chain; };
  const place = (r) => { const u = r.userData; if (u.s === null) return; const k = spotIdx(u.seat, u.s, u.i); r.position.copy(spotPos(k)); r.position.y += .1 + (calm ? 0 : Math.sin(time * 2 + u.i + u.seat) * .035); };
  const zoomIn = (r) => { chase.p.copy(r.position); if (chase.w < .03) chase.s.copy(chase.p); return calm ? null : tween(ZOOM, (k) => { chase.w = Math.max(chase.w, k * nah(r)); }); };
  const blick = (v, own) => (own ? v.normalize() : V(-Math.sin(homeYaw()), 0, -Math.cos(homeYaw())));   // nur beim eigenen Zug dreht sich die Kamera mit
  const nah = (r) => (r.userData.seat === my ? .95 : .55);      // fremde Züge zeigt die Kamera aus mehr Abstand
  const zoomOut = () => { if (calm) return null; const w0 = chase.w; return tween(800, (k) => { chase.w = w0 * (1 - k); }); };

  async function hop(r, from, to, ms, high) {   // von Punkt zu Punkt mit Bogen
    const u = r.userData, d = to.clone().sub(from), yaw = Math.atan2(d.x, d.z), y0 = u.yaw; let dy = yaw - y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    if (d.lengthSq() > .01) chase.goal = blick(V(d.x, 0, d.z), u.seat === my);
    u.flame.visible = true;
    await tween(ms, (k) => { r.position.lerpVectors(from, to, k); chase.p.copy(r.position); r.position.y += (1 - Math.cos(k * 2 * Math.PI)) / 2 * high; u.yaw = y0 + dy * ease(Math.min(1, k * 1.5)); u.lean += (.42 - u.lean) * .12; if (Math.random() < .45) burst(r.position, '#FFB45C', 1, .6, .4); });
  }
  function boom(p, color) { burst(p, color, 70, 7, 1); burst(p, '#FFE9B0', 40, 4.5, .7); wave(p, '#FFD27A', 4.5, 700); wave(p, color, 3, 520); shake = calm ? 0 : 1; }
  async function fly(ch) {      // normaler Zug, Start aus der Basis, Schlagen
    const r = ch.r, u = r.userData, col = colors[u.seat]; u.free = true; chase.far = 1;
    const out = ch.from < 0, path = []; if (out) path.push(0); else for (let s = ch.from + 1; s <= ch.to; s++) path.push(s);
    const first = spotPos(spotIdx(u.seat, path[0], u.i)).sub(r.position); chase.goal = blick(V(first.x, 0, first.z), u.seat === my); if (chase.w < .05) chase.dir.copy(chase.goal);
    if (out) { zoomIn(r); wave(r.position, col, 2, 600); u.flame.visible = true; const a = r.position.clone(); await tween(ZOOM + 250, (k) => { r.position.y = a.y + ease(k) * 1.5; if (Math.random() < .8) burst(a, '#FFB45C', 1, 1.6, .5); chase.p.copy(r.position); }); }
    else await zoomIn(r);
    for (let n = 0; n < path.length; n++) {
      const k = spotIdx(u.seat, path[n], u.i), end = spotPos(k); end.y += .1;
      await hop(r, r.position.clone(), end, out ? 1100 : STEP, out ? 1 : .5);
      kick[k] = 1; wave(end, col, n === path.length - 1 ? 2.4 : 1.4, 420); burst(end, col, n === path.length - 1 ? 16 : 5, 2.2, .5, .6);
      if (n === path.length - 1) for (const h of ch.hits) { boom(end.clone().add(V(0, .5, 0)), colors[h.r.userData.seat]); }
    }
    u.flame.visible = false; u.s = ch.to; u.free = false;
    if (ch.to >= B.L) { burst(r.position, '#FFFFFF', 30, 4, .9, .8); burst(r.position, col, 40, 5, 1, .8); wave(r.position, col, 4, 800); }
    if (ch.hits.length) await Promise.all(ch.hits.map((h) => thrown(h.r)));
    await tween(ch.hits.length ? 60 : 280);
    await zoomOut();
  }
  async function thrown(r) {    // Getroffene trudeln zurück in ihre Basis
    const u = r.userData, a = r.position.clone(), b = spotPos(spotIdx(u.seat, -1, u.i)); u.free = true;
    await tween(1200, (k) => { r.position.lerpVectors(a, b, ease(k)); r.position.y += Math.sin(ease(k) * Math.PI) * 3.6; u.body.rotation.x = ease(k) * 6.283; u.body.rotation.z = ease(k) * 6.283; if (Math.random() < .7) burst(r.position, '#FF7A3C', 1, .8, .5); });
    u.body.rotation.set(0, 0, 0); u.s = -1; u.free = false; wave(b, colors[u.seat], 1.8, 500);
  }
  async function warp(ch) {     // Teleport durchs Wurmloch
    const r = ch.r, u = r.userData, c = '#B58CFF'; u.free = true; chase.far = 1.25; if (u.seat !== my) { chase.goal = blick(null, false); if (chase.w < .05) chase.dir.copy(chase.goal); } await zoomIn(r);
    const a = r.position.clone(); wave(a, c, 3, 700); wave(a, '#5CE1FF', 2, 500);
    await tween(700, (k) => { r.scale.setScalar(Math.max(.01, 1 - ease(k))); u.yaw += .2; r.position.y = a.y + k * .8; burst(a, c, 2, 2.4, .5); });
    const b = spotPos(spotIdx(u.seat, ch.to, u.i)); b.y += .1; const p0 = chase.p.clone();
    await tween(650, (k) => chase.p.lerpVectors(p0, b, ease(k)));
    wave(b, c, 3, 700); burst(b, '#5CE1FF', 40, 4, .8);
    await tween(650, (k) => { r.scale.setScalar(Math.max(.01, ease(k))); u.yaw += .2 * (1 - k); r.position.copy(b); r.position.y += (1 - k) * 1.2; });
    r.scale.setScalar(1); u.s = ch.to; u.free = false; await tween(160); await zoomOut();
  }
  async function swap(list) {   // zwei Figuren tauschen die Plätze
    const a = list.map((c) => c.r.position.clone()), b = list.map((c) => { const p = spotPos(spotIdx(c.r.userData.seat, c.to, c.r.userData.i)); p.y += .1; return p; });
    chase.far = 1.9; chase.p.copy(a[0]).add(a[1]).multiplyScalar(.5); chase.goal = blick(V(a[1].x - a[0].x, 0, a[1].z - a[0].z), list.some((c) => c.r.userData.seat === my)); if (chase.w < .05) chase.dir.copy(chase.goal); list.forEach((c) => { c.r.userData.free = true; c.r.userData.flame.visible = true; wave(c.r.position, colors[c.r.userData.seat], 2.4, 600); });
    if (!calm) { chase.s.copy(chase.p); const w = list.some((c) => c.r.userData.seat === my) ? .95 : .6; await tween(ZOOM, (k) => { chase.w = k * w; }); }
    await tween(1500, (k) => list.forEach((c, i) => { const e = ease(k), d = b[i].clone().sub(a[i]), s = V(-d.z, 0, d.x).normalize().multiplyScalar(Math.sin(e * Math.PI) * 1.2); c.r.position.lerpVectors(a[i], b[i], e).add(s); c.r.position.y += Math.sin(e * Math.PI) * 2.4; c.r.userData.yaw = Math.atan2(d.x, d.z); c.r.userData.lean = Math.sin(k * Math.PI) * .7; burst(c.r.position, colors[c.r.userData.seat], 1, .5, .5); }));
    list.forEach((c, i) => { const u = c.r.userData; u.s = c.to; u.free = false; u.lean = 0; u.flame.visible = false; wave(b[i], colors[u.seat], 2.4, 500); burst(b[i], colors[u.seat], 16, 2.4, .5); });
    await zoomOut();
  }
  async function rollDie(n, seat, rollN) {
    const own = seat === my, col = colors[seat] || '#FFFFFF', z = -9, hh = Math.tan(cam.fov * Math.PI / 360) * 9, hw = hh * cam.aspect, size = Math.min(2.2, hw * .62) * (own ? .9 : .36);
    const Qe = (a, b, c = 0) => new T.Quaternion().setFromEuler(new T.Euler(a, b, c));
    const qEnd = Qe(.13, -.15).multiply(Qe(...FACE[n]));                  // Ergebnis liegt fast gerade vor der Kamera
    const axis = V(rnd(.6, 1), rnd(-.9, .9), rnd(-.5, .5)).normalize(), qs = new T.Quaternion(), halo = (k) => { dieGlow.position.copy(die.position); dieGlow.position.z -= 1.6; dieGlow.scale.setScalar(die.scale.x * 3.8); dieGlow.material.opacity = k; };
    // Selbst dran: groß in der Bildmitte. Zuschauen: klein über der Basis des Spielers, das Brett bleibt hell und frei
    const home = V(0, 0, 0);
    if (!own) {
      for (let i = 0; i < 4; i++) home.add(spotPos(spotIdx(seat, -1, i))); home.multiplyScalar(.25); home.y += .6; cam.updateMatrixWorld(); cam.worldToLocal(home); home.multiplyScalar(-z / Math.max(.1, -home.z)); home.y += size * .8;
      const ly = hh * (1 - ((inset.top || 0) + (inset.bottom || 0)) / H) - size * .8; home.set(Math.max(-hw + size * .8, Math.min(hw - size * .8, home.x)), Math.max(-ly, Math.min(ly, home.y)), z);
    } else home.set(0, 0, z);
    const from = own ? V(hw * 1.1, -hh * .9, z) : home.clone().add(V(size * .9 * (home.x > 0 ? -1 : 1), size * 1.1, 0));
    die.visible = dieGlow.visible = true; veil.visible = own; dieGlow.material.color.set(col); die.scale.setScalar(size);
    await tween(own ? 1150 : 1050, (k) => {
      const e = 1 - (1 - k) ** 3, bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) ** 1.5;
      die.position.lerpVectors(from, home, e); die.position.y += bounce * (own ? 1.5 : size * .7); if (!own) die.scale.setScalar(size * ease(Math.min(1, k * 4)));
      qs.setFromAxisAngle(axis, (1 - e) * (own ? 9 : 6.5)); die.quaternion.copy(qEnd).premultiply(qs); veil.material.opacity = .38 * ease(e); halo((own ? .3 : .22) * e);
    });
    die.quaternion.copy(qEnd); die.position.copy(home); onDie?.(n, rollN);
    await tween(750, (k) => { const p = Math.sin(Math.min(1, k * 2) * Math.PI); die.scale.setScalar(size * (1 + p * (own ? .08 : .12))); halo((own ? .4 : .3) + .15 * p); });
    if (!own) { await tween(320, (k) => { die.scale.setScalar(size * (1 - ease(k)) + .001); halo(.3 * (1 - k)); }); die.visible = dieGlow.visible = false; return; }
    // Ziel: der Würfel in der Leiste unten
    const box = dieSlot?.(), to = box ? V((box.x / W * 2 - 1) * hw, (H / 2 - (box.y - (inset.top - inset.bottom) / 2)) * 2 * hh / H, z) : V(0, -hh, z), small = box ? box.size * 2 * hh / H * .9 : .1;
    await tween(420, (k) => { const e = ease(k); die.position.lerpVectors(home, to, e); die.scale.setScalar(size + (small - size) * e); veil.material.opacity = .38 * (1 - e); halo(.4 * (1 - e)); });
    die.visible = dieGlow.visible = veil.visible = false;
  }

  // ---------- Spielstand übernehmen ----------
  let still = null, rollSeen = null;
  function syncItems(st) {
    const want = {}; for (const k of st.qs || []) want['q' + k] = ['q', k]; for (const k of Object.keys(st.traps || {})) want['t' + k] = ['t', +k];
    for (const id of Object.keys(items)) if (!want[id]) { const o = items[id]; delete items[id]; if (id[0] === 'q') burst(o.position, '#FFD45C', 26, 3.4, .8, .5); root.remove(o); disposeTree(o); }
    const R = fieldR();
    for (const [id, [t, k]] of Object.entries(want)) if (!items[id] && k < B.L) {
      const g = new Group();
      if (t === 'q') { const c = new Mesh(new T.RoundedBoxGeometry(R * 1.05, R * 1.05, R * 1.05, 3, R * .16), new T.MeshStandardMaterial({ map: qTex, emissiveMap: qTex, emissive: '#FFFFFF', emissiveIntensity: .45, roughness: .35 })); g.add(c); g.userData = { t, k, c, born: time }; const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#FFB52E', transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(R * 3.4); g.add(s); }
      else { const hole = new Mesh(new T.CircleGeometry(R * .62, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#000000' })); hole.position.y = .1; const sw = new Mesh(new T.PlaneGeometry(R * 3, R * 3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: swirlTex, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide })); sw.position.y = .12; const e = new Mesh(new T.TorusGeometry(R * .66, R * .06, 8, 36).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#FF3D6A', toneMapped: false })); e.position.y = .13; g.add(hole, sw, e); g.userData = { t, k, c: sw, born: time }; }
      root.add(g); items[id] = g;
    }
  }
  function show(st) {
    if (!B) return;
    const list = [];
    st.pieces.forEach((ps, seat) => ps.forEach((s, i) => { const o = still?.pieces[seat]?.[i]; if (still && o !== s) list.push({ r: rockets[`${seat}-${i}`], from: o, to: s }); }));
    const settle = () => st.pieces.forEach((ps, seat) => ps.forEach((s, i) => { const u = rockets[`${seat}-${i}`]?.userData; if (u) { u.s = s; u.free = false; } }));
    const snap = !still || document.hidden || !running || waiting > 5 || list.filter((c) => c.to >= 0).length > 2;   // nicht animieren, nur hinstellen
    if (snap) { if (waiting) { skip = true; enqueue(() => { skip = false; settle(); }); } else settle(); }
    const newRoll = still && rollSeen !== null && st.rollN !== rollSeen && st.die && st.turnSeat >= 0; rollSeen = st.rollN ?? null;
    if (!snap) {
      if (newRoll) { const { die: d, turnSeat: s, rollN } = st; enqueue(() => rollDie(d, s, rollN)); }
      if (list.length) {
        const movers = list.filter((c) => c.to >= 0), hits = list.filter((c) => c.to < 0);
        if (movers.length === 2) enqueue(() => swap(movers));
        else if (movers.length === 1) { const ch = { ...movers[0], hits }; enqueue(() => (st.warp || ch.to - Math.max(ch.from, -1) > 6 || ch.to <= ch.from ? warp(ch) : fly(ch))); }
        else hits.forEach((h) => enqueue(() => thrown(h.r)));
      }
    }
    if (list.length && !snap) enqueue(settle);
    still = { pieces: st.pieces.map((p) => [...p]) };
    if (list.length && !snap) enqueue(() => syncItems(st)); else syncItems(st);
    now = st;
  }
  let now = null;

  // ---------- Schleife ----------
  let running = true, raf = 0, last = performance.now(), slow = 0, frames = 0, calmAt = 0;
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = V(1, 1, 1), up = V(0, 1, 0), look = V(0, 0, 0), eul = new T.Euler(), hsl = {};
  void hsl;
  function frame(ts) {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    if (!running || document.hidden || !W) { last = ts; return; }
    const busy = tweens.size > 0 || dragging || Math.abs(drag) > .01; if (busy) calmAt = ts + 1200;
    if (!busy && ts > calmAt && ts - last < 30) return;                 // Ruhe: rund 30 Bilder pro Sekunde reichen (Akku)
    const raw = ts - last, dt = Math.min(.05, raw / 1000); last = ts; time += dt;
    // Langsames Gerät: Auflösung schrittweise senken
    if (busy && raw < 400) { frames++; if (raw > 34) slow++; if (frames >= 45) { if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - .5); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); } frames = slow = 0; } }
    const rate = skip ? 1e6 : waiting > 3 ? 1.8 : 1;
    for (const tw of [...tweens]) { tw.t += Math.min(raw, 120) * rate; const k = Math.min(1, tw.t / tw.ms); tw.fn(k); if (k >= 1) { tweens.delete(tw); tw.done(); } }

    // Weltraum
    for (const [o, v] of spin) o.rotation.y += v * dt;
    far.userData.twinkle.forEach((m, i) => { m.material.opacity = .45 + .5 * Math.sin(time * 1.7 + i * 3); });
    ast.forEach((a, i) => { a.a += a.v * dt; Q.setFromEuler(eul.set(time * a.rx * .5, time * a.ry * .5, 0)); M.compose(look.set(Math.cos(a.a) * a.r, a.y, Math.sin(a.a) * a.r), Q, S.setScalar(a.s)); asteroids.setMatrixAt(i, M); }); S.setScalar(1); asteroids.instanceMatrix.needsUpdate = true;
    gliders.forEach((g, i) => { const u = g.userData; if (!g.visible) { if (time > u.at) { const a = rnd(0, 7); u.a = V(Math.cos(a) * 55, rnd(-16, -5), Math.sin(a) * 55); u.b = V(-Math.cos(a + .5) * 55, rnd(-14, -4), -Math.sin(a + .5) * 55); u.t = 0; g.visible = true; } } else { u.t += dt / 9; g.position.lerpVectors(u.a, u.b, u.t); g.lookAt(u.b); if (u.t >= 1) { g.visible = false; u.at = time + rnd(5, 12) + i * 3; } } });
    { const u = comet.userData; if (!comet.visible) { if (time > u.at) { u.p = V(rnd(-30, 30), rnd(-30, -16), rnd(-40, 10)); u.v = V(rnd(-1, 1), rnd(-.2, .1), rnd(-1, 1)).normalize().multiplyScalar(45); u.t = 0; comet.visible = true; comet.rotation.set(-Math.PI / 2, 0, Math.atan2(-u.v.z, u.v.x)); } } else { u.t += dt; comet.position.copy(u.p).addScaledVector(u.v, u.t); comet.material.opacity = Math.sin(Math.min(1, u.t / 1.1) * Math.PI); if (u.t > 1.1) { comet.visible = false; u.at = time + rnd(4, 10); } } }

    if (B) {
      const R = fieldR();
      for (let k = 0; k < tiles.count; k++) { if (kick[k]) kick[k] = Math.max(0, kick[k] - dt * 3.2); const p = spots[k], y = bob(k, time); M.makeTranslation(p.x, y - .1, p.z); tiles.setMatrixAt(k, M); M.makeTranslation(p.x, y - .01, p.z); rings.setMatrixAt(k, M); }
      tiles.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true;
      if (!calm) for (const f of flows) f.offset.x = -time * .5;
      stations.forEach((s, i) => { const on = now?.turnSeat === i; s.beam.material.opacity = on ? .75 + .25 * Math.sin(time * 5) : .3; s.ring.scale.setScalar(on ? 1 + .03 * Math.sin(time * 5) : 1); });
      core.position.y = .75 + (calm ? 0 : Math.sin(time * .8) * .1);
      const can = new Set((mode === 'play' && !waiting && now?.can) || []);
      for (const r of Object.values(rockets)) {
        const u = r.userData, me = can.has(`${u.seat}-${u.i}`);
        if (!u.free) { place(r); { const a = homeYaw() + Math.PI - u.yaw; u.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 5); u.lean += ((mode === 'play' ? .62 * (1 - chase.w) : 0) - u.lean) * Math.min(1, dt * 6); } if (me && !calm) r.position.y += Math.abs(Math.sin(time * 4.2)) * .4; }
        const stuck = !u.free && u.s >= 0 && u.s < B.L && now?.stuck?.includes(u.seat);
        u.body.position.y = 0; if (!(u.free && u.body.rotation.x > 1)) { u.body.rotation.set(u.lean, 0, stuck ? .35 + Math.sin(time * 3) * .06 : 0); u.body.rotation.y = 0; }
        { const big = u.sc * (u.s < 0 && !u.free ? 1.02 : mode === 'play' ? 1 + .42 * (1 - ease(chase.w)) : 1.15); u.body.scale.setScalar(big); }
        r.rotation.y = u.yaw; u.halo.position.y = u.free ? -.05 : .02; u.halo.material.opacity = stuck ? .3 : me ? .95 : .6;
        if (u.flame.visible) u.flame.scale.set(1, .7 + Math.random() * .7, 1);
        u.mark.visible = me; if (me) { u.mark.rotation.y = -u.yaw + time * 1.4; u.arr.position.y = 2.35 * u.sc + Math.sin(time * 5) * .14; }
      }
      aims.forEach((a, i) => { const t = mode === 'play' && !waiting && now?.aims?.[i]; a.visible = !!t; if (t) { a.position.copy(spotPos(t.spot)); a.scale.set(R * 1.5, 1 + .12 * Math.sin(time * 5), R * 1.5); a.userData.m.color.set(t.color); } });
      for (const o of Object.values(items)) { const u = o.userData, a = Math.min(1, (time - u.born) * 1.6); o.position.copy(spotPos(u.k)); if (u.t === 'q') { o.position.y += R * 1.05 + (calm ? 0 : Math.sin(time * 2 + u.k) * .1) + (1 - ease(a)) * 6; u.c.rotation.y = time * 1.5 + u.k; u.c.rotation.x = .25; } else { u.c.rotation.y = -time * 2.6; o.scale.setScalar(.2 + .8 * ease(a)); } }
      if (mode === 'final' && !calm && Math.random() < dt * 2.6) { const p = V(rnd(-8, 8), rnd(2, 6), rnd(-8, 8)); burst(p, Math.random() < .5 ? '#FFFFFF' : colors[now?.winSeat] || '#FFD27A', 46, 5.5, 1.2); }
    }
    parts.forEach((q, i) => { const j = i * 3; if (q.life <= 0) { pc[j] = pc[j + 1] = pc[j + 2] = 0; return; } q.life -= dt; const f = Math.max(0, q.life / q.max); pp[j] += q.v.x * dt; pp[j + 1] += q.v.y * dt; pp[j + 2] += q.v.z * dt; q.v.multiplyScalar(1 - dt * 1.6); pc[j] = q.c.r * f; pc[j + 1] = q.c.g * f; pc[j + 2] = q.c.b * f; });
    pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
    for (const m of waves) if (m.visible) { const u = m.userData; u.t += raw / u.ms; if (u.t >= 1) m.visible = false; else { m.scale.setScalar(.3 + u.size * ease(u.t)); m.material.opacity = (1 - u.t) * .9; } }

    // Kamera: Übersicht und Verfolgung ineinander blenden
    if (!dragging) { drag += dragV * dt; dragV *= 1 - Math.min(1, dt * 4); if (mode === 'play') drag *= 1 - Math.min(1, dt * .7); }
    const yaw = homeYaw() + drag + (mode === 'play' ? (calm ? 0 : Math.sin(time * .25) * .035) : calm ? .5 : time * .16);
    const op = overPos(over.dist, yaw);
    if (chase.goal) { chase.dir.lerp(chase.goal, 1 - Math.exp(-dt * 2.6)); if (chase.dir.lengthSq() < .05) chase.dir.x += .2; chase.dir.normalize(); }
    chase.s.lerp(chase.p, 1 - Math.exp(-dt * 6));      // weich hinterher statt starr an der Rakete
    const w = ease(chase.w), f = chase.far * 1.15 * (fieldR0() / .66), cp = chase.s.clone().addScaledVector(chase.dir, -6.6 * f).add(V(0, 5 * f, 0));
    cam.position.lerpVectors(op, cp, w); look.set(0, 0, 0).lerp(chase.s.clone().addScaledVector(chase.dir, 1.3).add(V(0, .5, 0)), w);
    if (shake > 0) { shake = Math.max(0, shake - dt * 2.4); cam.position.add(V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(shake * shake * .16)); }
    cam.up.copy(up); cam.lookAt(look);
    const dy = -(inset.top - inset.bottom) / 2; cam.setViewOffset(W, H, 0, dy, W, H);
    far.position.copy(cam.position).multiplyScalar(.55);
    renderer.render(scene, cam);
    if (onFrame) onFrame();
  }
  const fieldR0 = () => (B ? fieldR() : .66);
  let onFrame = null;
  raf = requestAnimationFrame(frame);
  const io = new IntersectionObserver((e) => { running = e[e.length - 1].isIntersecting; }); io.observe(host);

  // Ziehen dreht die Ansicht, danach schwenkt sie langsam zurück
  const down = (e) => { if (mode !== 'play') return; dragging = { x: e.clientX, d: drag, id: e.pointerId, on: false }; };
  const mv = (e) => { if (!dragging || e.pointerId !== dragging.id) return; const dx = e.clientX - dragging.x; if (Math.abs(dx) > 9) dragging.on = true; if (dragging.on) { const n = dragging.d - dx * .008; dragV = (n - drag) * 20; drag = Math.max(-2.6, Math.min(2.6, n)); } };
  const upE = () => { if (dragging?.on) moved = performance.now(); dragging = null; };
  let moved = 0;
  host.addEventListener('pointerdown', down); addEventListener('pointermove', mv); addEventListener('pointerup', upE); addEventListener('pointercancel', upE);

  return {
    board, show,
    mode(m, ins) { const ch = m !== mode || ins.top !== inset.top || ins.bottom !== inset.bottom; mode = m; inset = ins; if (ch) fit(); },
    // Bildschirmposition eines Feldes (für die Tippflächen)
    project(k, lift = 0) { const p = spotPos(k); p.y += lift; const q = p.project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; },
    spot: (seat, s, i) => spotIdx(seat, s, i),
    gap() { const a = this.project(0), b = this.project(1); return Math.hypot(a[0] - b[0], a[1] - b[1]); },
    get busy() { return waiting > 0; }, get dragged() { return performance.now() - moved < 250; },
    idle: () => chain, frame(fn) { onFrame = fn; }, dice(slot, landed) { dieSlot = slot; onDie = landed; }, resize,
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener('pointerdown', down); removeEventListener('pointermove', mv); removeEventListener('pointerup', upE); removeEventListener('pointercancel', upE); disposeTree(scene); rocketMat.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); }
  };
}
