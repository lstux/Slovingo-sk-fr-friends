// L'image : une route en 3D, un horizon peint et des decors en images plates tournees vers la camera.
import * as THREE from '../vendor/three.module.min.js';
import { STEP, HALF, SURF } from './track.js?v=22';
import { around } from './okolo.js?v=22';
import { SHEETS, WHERE, PAINTED, loadSheet, loadPanorama } from './art.js?v=22';
THREE.ColorManagement.enabled = false;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const FOG = 0xa9cfe6, FOG0 = 130, FOG1 = 620;
const COMMON = ['stromy', 'krajnica', 'divaci', 'okraj', 'smyk', 'efekty', 'doplnky', 'auto'];
// ou se pose chaque accessoire visible : largeur de la case, hauteur, recul par rapport au centre de la voiture
const MOUNT = { box: [0, 2.5, 2.35, .1], doska: [1, 2.9, 1.5, 1.5], lyze: [2, 2.6, 2.3, .1], vlajky: [3, 3.1, 1.5, .2], lopticka: [4, 1.1, .42, 1.95], chladnicka: [5, 1.5, 1.22, 1.35], zemiaky: [6, 1.7, 1.22, 1.35], nalepka: [7, 1.0, .95, 1.75] };
const tex = (src, o = {}) => { const t = new THREE.Texture(src); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; Object.assign(t, o); t.needsUpdate = true; return t; };

const SPRITE = {
  uniforms: null,
  vertexShader: `attribute vec3 iPos; attribute vec2 iSize; attribute vec2 iCell; varying vec2 vUv; varying float vFog; varying vec3 vV;
    void main(){ vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vec3 p = iPos + r * position.x * iSize.x + vec3(0.0, position.y * iSize.y, 0.0);
      vUv = vec2((iCell.x + uv.x * .992 + .004) / 4.0, 1.0 - (iCell.y + 1.0 - uv.y * .992 - .004) / 2.0); vec4 mv = viewMatrix * vec4(p, 1.0); vFog = -mv.z; vV = mv.xyz; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform sampler2D map; uniform vec3 fog; uniform vec2 fogR; uniform float cut; uniform vec3 light; uniform float beam; varying vec3 vV; varying vec2 vUv; varying float vFog;
    void main(){ vec4 c = texture2D(map, vUv); if (c.a < .5 || vFog < cut) discard; c.rgb *= mix(light, vec3(1.0, .96, .84), beam * smoothstep(95.0, 14.0, vFog) * smoothstep(.75, .2, abs(vV.x) / max(vFog, 1.0))); float f = smoothstep(fogR.x, fogR.y, vFog); gl_FragColor = vec4(mix(c.rgb, fog, f * .92), 1.0); }`,
};

// la poussiere de chaque revetement : teinte, case (0 = nuage, 8 = boue), taille
const SURFX = (l = [1, 1, 1]) => new Map([['sotolina', [.96, .92, .84], 0, .3], ['polna', [.9, .74, .52], 0, .34], ['blato', [1, 1, 1], 8, .5]].map(([k, t, n, z]) => [SURF[k], [new THREE.Color(...t.map((v, i) => v * (.35 + .65 * l[i]))), n, z]]));

export class View {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.cam = new THREE.PerspectiveCamera(60, 1, .3, 1500);
  }
  resize() { const w = this.r.domElement.clientWidth || innerWidth, h = this.r.domElement.clientHeight || innerHeight; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // la lumiere du decor (soir, nuit) et les phares, pour les materiaux ordinaires
  lit(o) {
    const W = this.w, m = new THREE.MeshBasicMaterial(o);
    if (W.light || W.beam) m.onBeforeCompile = (s) => {
      s.uniforms.light = { value: new THREE.Vector3(...(W.light || [1, 1, 1])) }; s.uniforms.beam = { value: W.beam ? 1 : 0 };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vV;').replace('#include <project_vertex>', '#include <project_vertex>\nvV = mvPosition.xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vV; uniform vec3 light; uniform float beam;').replace('#include <fog_fragment>', 'gl_FragColor.rgb *= mix(light, vec3(1.0, .96, .84), beam * smoothstep(95.0, 14.0, -vV.z) * smoothstep(.75, .2, abs(vV.x) / max(-vV.z, 1.0)));\n#include <fog_fragment>');
    };
    return m;
  }
  free() { if (!this.sc) return; this.sc.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); for (const k in this.tx) this.tx[k].dispose(); this.r.renderLists.dispose(); }
  async load(stage, track) {
    this.free();
    const sc = this.sc = new THREE.Scene(); this.t = track; this.stage = stage; const W = this.w = stage.world || {}; this.cam.clear(); sc.fog = new THREE.Fog(W.fog ?? FOG, W.fog0 ?? FOG0, W.fog1 ?? FOG1); sc.background = new THREE.Color(W.sky ?? 0x5bb2ff);
    this.tx = {}; // toutes les planches dont cette speciale a besoin, y compris celles des voisines (un tilleul reste un tilleul)
    const used = [...stage.forest, ...stage.low].map((f) => f[0]).concat(stage.landmarks.map((l) => l.art), (stage.walls || []).map((w) => w.cell), stage.crowd || [], stage.lamp || []);
    const names = [...new Set([...COMMON, ...stage.sheets, ...used.map((n) => WHERE[n][0])])];
    this.hills = stage.landmarks.filter((l) => l.hill).map((l) => { const p = track.pos(l.s, l.d); return { x: p.x, z: p.z, r: Math.min(l.w * .5 + l.hill * 1.5, Math.abs(l.d) - 16), h: l.hill, top: l.w * .3 }; });
    const [n, s, ...sh] = await Promise.all([loadPanorama(stage.pano[0], stage), loadPanorama(stage.pano[1], stage), ...names.map(loadSheet)]);
    names.forEach((k, i) => { this.tx[k] = tex(sh[i]); });
    this.obstacles = [];
    this.horizon(n, s); this.nearest(); this.ground(); this.road(); this.ribbons(sh, names); this.lake(); this.rivers(); this.scatter(); this.gates(); this.makeCar(); this.makeDust(); this.makeSkids(); this.makeWind(); this.makeRain();
    this.camP = null; this.resize();
  }
  // ------------------------------------------------ l'horizon : deux demi-cylindres, nord et sud
  horizon(n, s) {
    this.sky = new THREE.Group(); const R = 1100, H = Math.PI * R / 3;
    for (const [img, a0] of [[n, Math.PI / 2], [s, Math.PI * 1.5]]) {
      const g = new THREE.CylinderGeometry(R, R, H, 48, 1, true, a0, Math.PI);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex(img, { wrapS: THREE.RepeatWrapping, repeat: new THREE.Vector2(-1, 1), offset: new THREE.Vector2(1, 0) }), side: THREE.BackSide, fog: false, depthWrite: false }));
      m.position.y = H * .25; m.renderOrder = -2; this.sky.add(m);
    }
    const under = new THREE.Mesh(new THREE.CircleGeometry(1100, 40), new THREE.MeshBasicMaterial({ color: this.w.under ?? 0x4c7a58 })); under.rotation.x = -Math.PI / 2; under.position.y = -34; this.sky.add(under); this.sky.rotation.y = -(this.stage.turnSky || 0); this.sc.add(this.sky);
  }
  // ------------------------------------------------ le relief : la route, plus la montagne qui monte au nord
  nearest() {
    const t = this.t, C = 24, map = new Map(); this.hash = { C, map };
    for (let i = 0; i < t.N; i += 3) { const k = Math.floor(t.X[i] / C) + ',' + Math.floor(t.Z[i] / C); (map.get(k) || map.set(k, []).get(k)).push(i); }
  }
  near(x, z, max = 7) {
    const { C, map } = this.hash, t = this.t, cx = Math.floor(x / C), cz = Math.floor(z / C); let b = -1, bd = 1e12;
    for (let r = 0; r <= max; r++) {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const l = map.get((cx + i) + ',' + (cz + j)); if (l) for (const p of l) { const d = (t.X[p] - x) ** 2 + (t.Z[p] - z) ** 2; if (d < bd) { bd = d; b = p; } } }
      if (b >= 0 && Math.sqrt(bd) < r * C) break;
    }
    return b < 0 ? null : { i: b, d: Math.sqrt(bd) };
  }
  height(x, z, q = this.near(x, z)) {
    if (!q) return -20;
    const t = this.t, north = t.Z[q.i] - z, wav = 2.2 * Math.sin(x * .021 + 1) * Math.cos(z * .027) + 1.1 * Math.sin(x * .06) * Math.sin(z * .05);
    const R = this.w.relief || [.17, 44, -.17, -20], side = north > 0 ? (R[1] > 0 ? Math.min(north * R[0], R[1]) : Math.max(north * R[0], R[1])) : (R[3] > 0 ? Math.min(-north * R[2], R[3]) : Math.max(-north * R[2], R[3])), b = sm(this.isCity(q.i * STEP) ? 26 : 13, 60, q.d);
    let h = t.Y[q.i] - .55 + (side + wav) * b;
    const L = this.stage.lake && this.lakeP; if (L) { const e = Math.hypot(x - L.x, z - L.z); h = mix(L.y - 2.5, h, sm(L.r, L.r + 34, e)); }
    for (const m of this.hills) { const e = Math.hypot(x - m.x, z - m.z); if (e < m.r) h += m.h * (1 - sm(Math.min(m.top, m.r * .5), m.r, e)) * sm(12, 50, q.d); }
    if (this.stage.water) { const s = q.i * STEP, a = t.H[q.i], d = -(x - t.X[q.i]) * Math.sin(a) - (z - t.Z[q.i]) * Math.cos(a); for (const w of this.stage.water) if (s > w.a - 40 && s < w.b + 40 && d * w.side > 0) h = mix(h, t.Y[q.i] - 4.5, sm(w.d0 - 7, w.d0, q.d) * (1 - sm(w.d1, w.d1 + 25, q.d)) * sm(w.a - 40, w.a, s) * (1 - sm(w.b, w.b + 40, s))); }
    return h;
  }
  isCity(s) { return (this.stage.city || []).some(([a, b]) => s > a && s < b); }
  // rivieres : un ruban d'eau pose a plat le long de la route
  rivers() {
    for (const w of this.stage.water || []) { const P = [], I = []; for (let s = w.a, i = 0; s <= w.b; s += 6, i++) { for (const d of [w.d0 - 4, w.d1 + 14]) { const p = this.t.pos(s, d * w.side); P.push(p.x, p.y - 2.4, p.z); } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.sc.add(new THREE.Mesh(g, this.lit({ color: this.w.water ?? 0x4f93ad, side: THREE.DoubleSide }))); }
  }
  ground() {
    const t = this.t, L = this.stage.lake; if (L) { const p = t.pos(L.s, L.d); this.lakeP = { x: p.x, z: p.z, y: p.y - 1.2, r: L.r }; }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < t.N; i++) { x0 = Math.min(x0, t.X[i]); x1 = Math.max(x1, t.X[i]); z0 = Math.min(z0, t.Z[i]); z1 = Math.max(z1, t.Z[i]); }
    const S = 9, M = 300; x0 -= M; x1 += M; z0 -= M; z1 += M; const nx = Math.ceil((x1 - x0) / S), nz = Math.ceil((z1 - z0) / S), id = new Int32Array((nx + 1) * (nz + 1)).fill(-1), P = [], Cc = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * S, z = z0 + j * S, q = this.near(x, z, 12); if (!q || q.d > 275) continue;
      const h = this.height(x, z, q); id[j * (nx + 1) + i] = P.length / 3; P.push(x, h, z);
      const s = q.i * STEP, open = this.isOpen(s) ? 1 : 0, f = sm(18, 60, q.d) * (1 - open * .75), n = rnd(i * 3.1 + j * 7.7), stripe = .5 + .5 * Math.sin(x * .13 + z * .05);
      const city = this.isCity(s) && q.d < 24, a = city ? this.w.pave || [0xb9, 0xb3, 0xa6] : this.w.grass || [0x8f, 0xb0, 0x4e], b = city ? a : this.w.grass2 || [0x4d, 0x7d, 0x4a], k = .92 + n * .12 + stripe * .04, hc = this.w.hill, hk = hc ? Math.max(0, ...this.hills.map((m) => 1 - sm(m.r * .55, m.r, Math.hypot(x - m.x, z - m.z)))) : 0; Cc.push(...a.map((v, c) => mix(mix(v, b[c], f), hc ? hc[c] : 0, hk) / 255 * k));
    }
    const I = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = id[j * (nx + 1) + i], b = id[j * (nx + 1) + i + 1], c = id[(j + 1) * (nx + 1) + i], d = id[(j + 1) * (nx + 1) + i + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const N = g.attributes.normal; for (let i = 0; i < N.count; i++) { const l = .72 + .34 * clamp(N.getY(i) * .75 + N.getX(i) * -.45 + N.getZ(i) * .5, 0, 1.2); for (let c = 0; c < 3; c++) Cc[i * 3 + c] *= l; }
    g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); this.sc.add(new THREE.Mesh(g, this.lit({ vertexColors: true })));
  }
  isOpen(s) { return this.stage.open.some(([a, b]) => s > a && s < b); }
  road() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = '#b49a72'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? '#c8b088' : '#97805c'; c.fillRect(rnd(i) * 512, rnd(i + 5000) * 512, 5, 4); }
    const E = 512 * (1 - HALF / 7) / 2; c.fillStyle = this.w.road || '#6a6f72'; c.fillRect(E, 0, 512 - 2 * E, 512); for (let i = 0; i < 1400; i++) { c.fillStyle = i % 2 ? '#747a7c' : '#606568'; c.fillRect(E + rnd(i + 9) * (512 - 2 * E - 6), rnd(i + 700) * 512, 6, 4); }
    c.fillStyle = '#585d61'; c.fillRect(E + 40, 330, 150, 60); c.fillRect(290, 90, 120, 34); c.fillStyle = '#7d8385'; c.fillRect(E, 448, 512 - 2 * E, 9);
    c.fillStyle = '#f3efe2'; c.fillRect(E + 12, 0, 9, 512); c.fillRect(512 - E - 21, 0, 9, 512); c.fillRect(252, 40, 8, 230);
    const t = this.t, P = [], U = [], I = [], cols = [[-7.6, -.62, 0], [-7, -.12, 0], [7, -.12, 1], [7.6, -.62, 1]];
    for (let i = 0; i < t.N; i++) { const h = t.H[i], sx = -Math.sin(h), sz = -Math.cos(h); for (const [d, y, u] of cols) { P.push(t.X[i] - sx * d, t.Y[i] + y + .12, t.Z[i] - sz * d); U.push(u, i * STEP / 14); } }
    const FADE = 12, under = (s) => t.surf.some((z) => s > z.a + FADE && s + STEP < z.b - FADE);   // sous un autre revetement, l'asphalte n'est pas dessine
    for (let i = 0; i < t.N - 1; i++) if (!under(i * STEP)) for (let j = 0; j < 3; j++) { const a = i * 4 + j; I.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    this.sc.add(new THREE.Mesh(g, this.lit({ map: tex(cv, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8 }), side: THREE.DoubleSide })));
    // les autres revetements : un ruban par-dessus, fondu aux deux bouts
    const mats = {};
    for (const z of t.surf) {
      const p = [], q = [], u = [], k = [], n0 = Math.ceil(z.a / STEP), n1 = Math.min(t.N - 1, Math.floor(z.b / STEP));
      for (let i = n0; i <= n1; i++) { const h = t.H[i], sx = -Math.sin(h), sz = -Math.cos(h), s = i * STEP, al = Math.min(clamp((s - z.a) / FADE, 0, 1), n1 === t.N - 1 ? 1 : clamp((z.b - s) / FADE, 0, 1)); for (const [d, y, uu] of cols) { p.push(t.X[i] - sx * d, t.Y[i] + y + .12, t.Z[i] - sz * d); u.push(uu, s / 14); k.push(1, 1, 1, al); } if (i > n0) for (let j = 0; j < 3; j++) { const a = (i - n0 - 1) * 4 + j; q.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(k, 4)); G.setIndex(q);
      const M = mats[z.type] ||= this.lit({ map: tex(this.coat(z.type, E), { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8 }), side: THREE.DoubleSide, vertexColors: true, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), m = new THREE.Mesh(G, M); m.renderOrder = -1; this.sc.add(m);
    }
  }
  /** Le dessin d'un revetement : 14 m x 14 m, bas-cotes compris (E = largeur du bas-cote en pixels). */
  coat(type, E) {
    const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), W = N - 2 * E, hex = (a, k = 1) => `rgb(${a.map((v) => Math.min(255, v * k | 0)).join()})`;
    // un caillou ou une tache qui se repete sans couture en longueur
    const blob = (x, y, rx, ry, fill, line, a = 0) => { for (const o of [-N, 0, N]) { if (y + o + ry < -4 || y + o - ry > N + 4) continue; c.beginPath(); c.ellipse(x, y + o, rx, ry, a, 0, 7); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 1.6; c.stroke(); } } };
    const side = type === 'macky' ? hex(this.w.pave || [0xb9, 0xb3, 0xa6]) : type === 'blato' ? '#7d6a4a' : '#b49a72'; c.fillStyle = side; c.fillRect(0, 0, N, N);
    const rut = (col, w, al = 1) => { c.globalAlpha = al; c.fillStyle = col; for (const x of [.27, .73]) { c.beginPath(); for (let y = 0; y <= N; y += 16) c.lineTo(E + W * x - w + Math.sin(y / N * 6.283 * 2 + x * 9) * 5, y); for (let y = N; y >= 0; y -= 16) c.lineTo(E + W * x + w + Math.sin(y / N * 6.283 * 3 + x * 5) * 5, y); c.fill(); } c.globalAlpha = 1; };
    const edge = (col) => { for (const L of [1, 0]) for (let i = 0; i < 46; i++) blob(L ? E + rnd(i + 3) * 10 - 5 : N - E + rnd(i + 91) * 10 - 5, i * N / 46, 9 + rnd(i) * 7, 9, col); };
    if (type === 'macky') {   // tetes de chat : rangs decales, joints sombres
      c.fillStyle = '#5c564f'; c.fillRect(E, 0, W, N); const R = 26, H = N / R, C = 15, w = W / C, tone = [[0xa7, 0xa0, 0x95], [0x98, 0x92, 0x8a], [0xb4, 0xaa, 0x9b], [0x8d, 0x8b, 0x88]];
      for (let j = 0; j < R; j++) for (let i = -1; i <= C; i++) { const x = E + (i + (j % 2 ? .5 : 0)) * w + 1.5, a = Math.max(E, x), b = Math.min(N - E, x + w - 3); if (b - a < 5) continue; c.beginPath(); c.roundRect(a, j * H + 1.5, b - a, H - 3, 5); c.fillStyle = hex(tone[rnd(i * 7.3 + j * 3.1) * 4 | 0], .94 + rnd(i + j * 31) * .12); c.fill(); c.fillStyle = '#ffffff2e'; c.fillRect(a + 3, j * H + 3, b - a - 7, 3); }
      c.fillStyle = '#d8d0c0'; for (const x of [E - 5, N - E - 5]) { c.fillRect(x, 0, 10, N); c.fillStyle = '#d8d0c0'; } c.fillStyle = '#6b655c'; for (let y = 0; y < N; y += 64) { c.fillRect(E - 5, y, 10, 2); c.fillRect(N - E - 5, y, 10, 2); }
    } else if (type === 'sotolina') {
      c.fillStyle = '#c0b096'; c.fillRect(E, 0, W, N); edge('#c0b096'); rut('#d2c5ac', 34);
      for (let i = 0; i < 900; i++) { const x = E - 6 + rnd(i) * (W + 12), t = (x - E) / W, inRut = Math.min(Math.abs(t - .27), Math.abs(t - .73)) < .08; if (inRut && i % 4) continue; const r = 1.6 + rnd(i + 40) * 2.8; blob(x, rnd(i + 2000) * N, r * 1.3, r, ['#a3957c', '#e2d8c2', '#8e8370', '#b3a48a'][i % 4], r > 3.4 ? '#6f6553' : null, rnd(i + 9) * 3); }
    } else if (type === 'polna') {
      c.fillStyle = '#a98352'; c.fillRect(E, 0, W, N); edge('#a98352'); rut('#8d6a40', 30); rut('#7d5c37', 14, .7);
      for (let i = 0; i < 260; i++) { const r = 1.5 + rnd(i + 5) * 3; blob(E + rnd(i) * W, rnd(i + 800) * N, r * 1.4, r, i % 2 ? '#c09a68' : '#8a673e', null); }
      for (let i = 0; i < 230; i++) { const x = N / 2 + (rnd(i) + rnd(i + 50) - 1) * 46, y = rnd(i + 300) * N, k = .72 + rnd(i + 7) * .45; c.strokeStyle = hex([0x86, 0x9c, 0x44], k); c.lineWidth = 3.4; for (const o of [-N, 0, N]) { c.beginPath(); c.moveTo(x, y + o); c.lineTo(x + (rnd(i + 11) - .5) * 14, y + o - 9 - rnd(i + 2) * 10); c.stroke(); } }
    } else {   // boue : orniere sombre, flaques qui refletent le ciel
      c.fillStyle = '#6e5337'; c.fillRect(E, 0, W, N); edge('#6e5337'); rut('#4f3a26', 36); rut('#3f2e1e', 17, .8);
      for (let i = 0; i < 200; i++) { const r = 2 + rnd(i + 5) * 5; blob(E + rnd(i) * W, rnd(i + 800) * N, r * 1.6, r, i % 2 ? '#836545' : '#59422b', null); }
      for (const [x, y, a, b] of [[.28, 90, 25, 50], [.72, 250, 24, 60], [.29, 400, 20, 38], [.71, 30, 17, 26]]) for (const [g, col] of [[5, '#3a2a1a'], [0, '#6d7f8d'], [-9, '#879aa7']]) for (const [u, v, k] of [[0, 0, 1], [-.5, .55, .62], [.45, -.6, .55], [.3, .7, .45]]) blob(E + W * x + a * u, y + b * v, Math.max(2, a * k + g), Math.max(2, b * k + g), col, null);
    }
    return cv;
  }
  lake() {
    const L = this.lakeP; if (!L) return;
    const m = new THREE.Mesh(new THREE.CircleGeometry(L.r + 24, 48), this.lit({ color: this.w.water ?? 0x4f93ad })); m.rotation.x = -Math.PI / 2; m.position.set(L.x, L.y, L.z); this.sc.add(m);
  }
  // ------------------------------------------------ arbres, reperes, spectateurs
  scatter() {
    const t = this.t, st = this.stage, put = [], free = (x, z, m) => { const q = this.near(x, z, 3); return !q || q.d > m; }, L = this.lakeP;
    const add = (name, s, d, w, o = {}) => { const p = t.pos(s, d); if (!o.force && !free(p.x, p.z, o.m || 7.2)) return; if (L && !o.force && Math.hypot(p.x - L.x, p.z - L.z) < L.r + 6) return; const y = o.y !== undefined ? p.y + o.y : this.height(p.x, p.z); put.push({ name, x: p.x, y: y - w * .012, z: p.z, w, s, d }); if (o.hit) this.obstacles.push({ s, d, r: o.hit, what: name }); };
    // en ville : ni arbres ni herbes contre les facades, mais des lampadaires
    const F = st.forest, sum = F.reduce((x, f) => x + f[1], 0); for (const f of F) f[1] /= sum;
    const built = (s, side) => (st.walls || []).some((w) => w.side === side && s > w.a - 14 && s < w.b + 14), wet = (s, d) => (st.water || []).some((w) => w.side === Math.sign(d) && s > w.a - 20 && s < w.b + 20 && Math.abs(d) > w.d0 - 9 && Math.abs(d) < w.d1 + 20);
    let n = 0;
    for (let s = 6; s < t.len - 6; s += 2.4) for (const side of [-1, 1]) {
      const open = this.isOpen(s), bands = open ? [[40, 90, side > 0 ? .1 : .35], [90, 190, side > 0 ? .3 : .6]] : [[9.5, 26, .5], [26, 70, .75], [70, 190, .8]];
      for (const [a, b, pr] of bands) { n++; if (rnd(n) > pr) continue; const d = side * mix(a, b, rnd(n + .3)); if (built(s, side) || wet(s, d) || (this.isCity(s) && (a < 20 || rnd(n + .1) > .3)) || (Math.abs(d) < 150 && st.landmarks.some((l) => Math.sign(l.d) === side && Math.abs(l.d) + 8 > Math.abs(d) && s > l.s - 170 && s < l.s + 10))) continue; if (Math.abs(d) < 30 && t.notes.some((o) => o.level >= 3 && o.dir === side && s > o.s - 62 && s < o.s + 85)) continue;   // l'interieur des virages serres reste degage, pour voir la sortie
        const q = rnd(n + .6), ss = s + rnd(n + .8) * 2.4, near = Math.abs(d) < 15;
let acc = 0, pick = F[F.length - 1]; for (const f of F) { acc += f[1]; if (q < acc) { pick = f; break; } } const name = pick[0], w = pick[2] * (.8 + rnd(n + .9) * .45);
        add(name, ss, d, w, near ? { hit: .7 } : {}); }
    }
    for (let s = 30; s < t.finish; s += 17) for (const side of [-1, 1]) { if (built(s, side) || this.isCity(s)) continue; let q = rnd(s * 3.3 + side); for (const [nm, pr, w, hit] of st.low) { if (q < pr) { const d = side * (9 + rnd(s + side * 5) * 13); if (!wet(s, d)) add(nm, s, d, w, hit ? { hit } : {}); break; } q -= pr; } }
    for (let s = 24; s < t.finish; s += 34) if (!this.isCity(s) && st.poles) add('tyc', s, (s / 34 | 0) % 2 ? 7.6 : -7.6, 2.2, { m: 5 });
    if (st.lamp) for (let s = 12; s < t.finish; s += 24) if (this.isCity(s)) for (const side of [-1, 1]) add(st.lamp, s + (side > 0 ? 0 : 12), side * 6.6, 7.5, { m: 5 });
    // tout pres de la route : c'est ce qui defile vite qui donne la vitesse
    const railed = (s, side) => t.rails.some((g) => g.side === side && s > g.a && s < g.b);
    for (let s = 10; s < t.len - 20; s += 12) for (const side of [-1, 1]) if (!railed(s, side) && !this.isCity(s)) add('stlpik', s, side * 5.5, 2.2, { m: 4.9 });
    for (let s = 5; s < t.len - 20; s += 2.2) for (const side of [-1, 1]) {
      if (this.isCity(s) || built(s, side) || wet(s, side * 9)) continue; const q = rnd(s * 1.7 + side * 31), nm = q < .4 ? 'trava_a' : q < .74 ? 'trava_b' : q < .82 ? 'kamene' : q < .9 ? 'bodliak' : q < .96 ? 'krik' : 'trava_a';
      add(nm, s + q, side * (7.5 + rnd(s + side * 7) * 3.4), { trava_a: 1.5, trava_b: 1.8, kamene: 1.7, bodliak: 1.5, krik: 2.3 }[nm], { m: 6.8 });
    }
    for (let s = 500; s < t.finish; s += 500) if (!this.isCity(s)) add('patnik', s, 6.4, 1.6, { m: 5.4 });
    // fleches dans les virages serres, glissieres cote vallee, bottes de paille
    t.notes.forEach((o, i) => {
      if (o.level >= 3) { const out = -o.dir; for (let k = 0; k < (o.level === 4 ? 5 : 3); k++) add(o.dir > 0 ? 'sipka_l' : 'sipka_p', o.s + 18 + k * 13, out * 9.4, 3.4, { m: 6, hit: 1.2 }); add('slama', o.s + 8, out * 9, 2.8, { m: 6, hit: 1.1 }); }
      if (o.level >= 2) for (let k = 0; k < 3; k++) { const N = st.crowd || ['kamzik', 'medved', 'svist', 'turisti', 'babka', 'orol', 'diviak', 'deti']; if (!built(o.s + 34, -o.dir)) add(N[(i * 3 + k) % N.length], o.s + 34 + k * 3.2, -o.dir * (12.5 + k * .6), 3.4, { m: 8 }); }
    });
    for (let k = 0; k < 7; k++) { const F1 = st.crowd ? [...st.crowd, 'medved', 'turisti', 'deti'] : ['deti', 'babka', 'orol', 'kamzik', 'medved', 'turisti', 'svist'], F2 = st.crowd ? ['babka', 'orol', ...st.crowd] : ['svist', 'diviak', 'turisti', 'medved', 'kamzik', 'orol', 'deti']; add(F1[k % F1.length], t.finish - 12 + k * 3.2, 9.4, 3.6, { m: 7 }); add(F2[k % F2.length], t.finish - 14 + k * 3.4, -9.4, 3.6, { m: 7 }); }
    for (const p of st.places) add('rozcestnik', p.s, -9, 5, { m: 6, hit: .5 });
    for (const l of st.landmarks) add(l.art, l.s, l.d, l.w, { force: true, y: l.y });
    this.around = around(put, t);
    // un lot par planche et par troncon de 260 m : seul ce qui est devant nous est dessine
    const lots = {}; for (const p of put) { const [sh, cx, cy] = WHERE[p.name], k = sh + '|' + (p.s / 260 | 0); (lots[k] = lots[k] || []).push([p, cx, cy]); }
    this.mats = {}; const quad = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
    for (const k in this.tx) this.mats[k] = new THREE.ShaderMaterial({ ...SPRITE, uniforms: { map: { value: this.tx[k] }, light: { value: new THREE.Vector3(...(st.sheets.includes(k) ? [1, 1, 1] : this.w.light || [1, 1, 1])) }, beam: { value: this.w.beam ? 1 : 0 }, fog: { value: new THREE.Color(this.w.fog ?? FOG) }, fogR: { value: new THREE.Vector2(this.w.fog0 ?? FOG0, this.w.fog1 ?? FOG1) }, cut: { value: k === 'stromy' || st.sheets.includes(k) ? 9.2 : { krajnica: 3, divaci: 3 }[k] || 0 } }, side: THREE.DoubleSide });
    this.quad = quad; this.count = put.length;
    for (const k in lots) this.sc.add(this.batch(k.split('|')[0], lots[k]));
  }
  batch(sheet, list) {
    const g = new THREE.InstancedBufferGeometry(); g.index = this.quad.index; g.setAttribute('position', this.quad.attributes.position); g.setAttribute('uv', this.quad.attributes.uv); g.instanceCount = list.length;
    const A = new Float32Array(list.length * 3), B = new Float32Array(list.length * 2), C = new Float32Array(list.length * 2), box = new THREE.Box3();
    list.forEach(([p, cx, cy], i) => { A.set([p.x, p.y, p.z], i * 3); B.set([p.w, p.w * 341 / 512], i * 2); C.set([cx, cy], i * 2); box.expandByPoint(new THREE.Vector3(p.x, p.y, p.z)); });
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(A, 3)); g.setAttribute('iSize', new THREE.InstancedBufferAttribute(B, 2)); g.setAttribute('iCell', new THREE.InstancedBufferAttribute(C, 2));
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 45; return new THREE.Mesh(g, this.mats[sheet]);
  }
  gates() {
    for (const [s, txt, col] of [[22, 'ŠTART', '#2b57a8'], [this.t.finish, 'CIEĽ', '#c8322a']]) {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 160; const c = cv.getContext('2d'); c.fillStyle = col; c.fillRect(0, 0, 1024, 160); c.fillStyle = '#fff'; for (let i = 0; i < 64; i++) for (const y of [0, 144]) if ((i + (y > 0)) % 2) c.fillRect(i * 16, y, 16, 16); c.font = '900 112px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 512, 84);
      const p = this.t.pos(s), g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(17, 2.6, .5), new THREE.MeshBasicMaterial({ map: tex(cv) })); b.position.y = 6.6; g.add(b);
      for (const x of [-8.2, 8.2]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 7, 8), new THREE.MeshBasicMaterial({ color: 0xe9e4d6 })); q.position.set(x, 3, 0); g.add(q); }
      g.position.set(p.x, p.y, p.z); g.rotation.y = p.h - Math.PI / 2; this.sc.add(g);
    }
  }
  makeCar() {
    this.car = this.batch('auto', [[{ x: 0, y: 0, z: 0, w: 4.5 }, 0, 0]]); this.car2 = this.batch('smyk', [[{ x: 0, y: 0, z: 0, w: 4.5 }, 0, 0]]); for (const c of [this.car, this.car2]) { c.frustumCulled = false; c.renderOrder = 2; this.sc.add(c); }
    this.extra = [0, 1].map(() => { const e = this.batch('doplnky', [[{ x: 0, y: 0, z: 0, w: 2 }, 0, 0]]); e.frustumCulled = false; e.renderOrder = 2.2; e.visible = false; this.sc.add(e); return e; });
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ color: 0x1c2420, transparent: true, opacity: .38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.set(1.05, .55, 1); this.sc.add(this.shadow);
  }
  // accessoires de l'atelier : le toit et l'arriere se voient en course
  wear(on) { this.worn = [on.strecha, on.zadok].map((id) => MOUNT[id] || null); }
  dress(p, y, yaw, show, turn) {
    this.extra.forEach((e, i) => { const m = this.worn?.[i]; e.visible = !!m && show; if (!e.visible) return; const G = e.geometry.attributes, [cell, w, up, back] = m, k = Math.max(.45, Math.cos(turn)); G.iPos.setXYZ(0, p.x - Math.cos(yaw) * back, y + up, p.z + Math.sin(yaw) * back); G.iPos.needsUpdate = true; G.iSize.setXY(0, w * k, w * 341 / 512); G.iSize.needsUpdate = true; G.iCell.setXY(0, cell % 4, cell >> 2); G.iCell.needsUpdate = true; });
  }
  makeDust() {
    const im = this.tx.efekty.image, w = im.width / 4, h = im.height / 2; this.gust = SURFX(this.w.light); this.fx = SHEETS.efekty.map((_, i) => { const cv = document.createElement('canvas'); cv.width = 192; cv.height = 128; cv.getContext('2d').drawImage(im, (i % 4) * w, (i >> 2) * h, w, h, 0, 0, 192, 128); return tex(cv); });
    { const cv = document.createElement('canvas'); cv.width = 192; cv.height = 128; const c = cv.getContext('2d'); for (let i = 0; i < 17; i++) { c.beginPath(); c.ellipse(26 + rnd(i) * 140, 18 + rnd(i + 30) * 92, 4 + rnd(i + 60) * 8, 4 + rnd(i + 90) * 7, rnd(i) * 3, 0, 7); c.fillStyle = i % 3 ? '#7a5a3a' : '#9c7c56'; c.fill(); c.strokeStyle = '#2e2114'; c.lineWidth = 2; c.stroke(); } this.fx.push(tex(cv)); }   // 8 : eclaboussures de boue
    this.dust = Array.from({ length: 44 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.fx[0], transparent: true, depthWrite: false, opacity: 0 })); s.life = 0; s.renderOrder = 1.5; this.sc.add(s); return s; });
this.di = 0;
  }
  puff(x, y, z, n = 1, size = 1, kind = 0, tint = 0xffffff) { for (let i = 0; i < n; i++) { const s = this.dust[this.di++ % this.dust.length]; s.position.set(x + (Math.random() - .5) * 1.8, y + .2, z + (Math.random() - .5) * 1.8); s.life = 1; s.sz = size; s.kind = kind; s.material.map = this.fx[kind]; s.material.color.set(tint); } }
  // glissieres et clotures : de vrais rubans le long de la route, avec la case de la planche repetee
  ribbons(sh, names) {
    const strip = (sheet, name, list, dist, high, per, own) => {
      const im = sh[names.indexOf(sheet)], [, cx, cy] = WHERE[name], w = im.width / 4, h = im.height / 2, cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
      cv.getContext('2d').drawImage(im, cx * w + 6, cy * h + h * .16, w - 12, h * .84, 0, 0, 512, 256);
      const o = { map: tex(cv, { wrapS: THREE.RepeatWrapping }), alphaTest: .5, side: THREE.DoubleSide }, m = own ? new THREE.MeshBasicMaterial(o) : this.lit(o), t = this.t;
      for (const g of list) for (let a = Math.max(4, g.a); a < g.b - 4; a += 120) {
        const b = Math.min(g.b, a + 120), P = [], U = [], I = [], d = dist * g.side;
        for (let s = a, i = 0; s <= b + .01; s += 2, i++) { const p = t.pos(s, d), y = dist < 9 ? p.y - .25 : this.height(p.x, p.z) - .1; P.push(p.x, y, p.z, p.x, y + high, p.z); U.push(s / per, 0, s / per, 1); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
        const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); this.sc.add(new THREE.Mesh(q, m));
      }
    };
    strip('krajnica', 'zvodidlo', this.t.rails.filter((g) => !g.wall), 6.9, 1.9, 4); for (const w of this.stage.walls || []) strip(WHERE[w.cell][0], w.cell, [w], w.d, w.high, w.per, true); strip('okraj', 'plot', this.t.fences, 11.5, 1.35, 3.4);
  }
  // traces de pneus : un anneau de petits rectangles poses sur la route
  makeSkids() {
    const N = this.skN = 420, g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < N; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 12), 3)); g.setIndex(I); this.skid = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x17191b, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 })); this.skid.frustumCulled = false; this.skid.renderOrder = 1; this.sc.add(this.skid); this.ski = 0; this.skL = null;
  }
  trail(p, h, y) {
    const w = [-.85, .85].map((o) => [p.x - Math.cos(h) * 1.1 - Math.sin(h) * o, y + .17, p.z + Math.sin(h) * 1.1 - Math.cos(h) * o]), nx = -Math.sin(p.h) * .15, nz = -Math.cos(p.h) * .15, A = this.skid.geometry.attributes.position;
    if (this.skL && Math.hypot(w[0][0] - this.skL[0][0], w[0][2] - this.skL[0][2]) < 6) for (let k = 0; k < 2; k++) { const a = this.skL[k], b = w[k], o = (this.ski++ % this.skN) * 4; A.setXYZ(o, a[0] - nx, a[1], a[2] - nz); A.setXYZ(o + 1, a[0] + nx, a[1], a[2] + nz); A.setXYZ(o + 2, b[0] - nx, b[1], b[2] - nz); A.setXYZ(o + 3, b[0] + nx, b[1], b[2] + nz); A.needsUpdate = true; }
    this.skL = w;
  }
  // filets d'air, sur les bords de l'image, a grande vitesse seulement
  makeWind() {
    const N = 46, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); this.air = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); this.air.frustumCulled = false; this.air.renderOrder = 5; this.cam.add(this.air); this.sc.add(this.cam);
    this.airL = Array.from({ length: N }, (_, i) => ({ a: rnd(i) * 6.28, r: 3.2 + rnd(i + 60) * 5, z: -rnd(i + 9) * 60 }));
  }
  wind(v, k, dt) {
    const A = this.air.geometry.attributes.position, o = clamp((k - .55) / .45, 0, 1); this.air.material.opacity = o * .42; this.air.visible = o > .02; if (!this.air.visible) return;
    this.airL.forEach((l, i) => { l.z += v * 1.3 * dt; if (l.z > -3) { l.z = -45 - Math.random() * 25; l.a = Math.random() * 6.28; } const x = Math.cos(l.a) * l.r * Math.max(1, this.cam.aspect * .8), y = Math.sin(l.a) * l.r * .8 + .6; A.setXYZ(i * 2, x, y, l.z); A.setXYZ(i * 2 + 1, x, y, l.z - 1 - v * .09); }); A.needsUpdate = true;
  }
  // pluie : des traits presque verticaux devant la camera
  makeRain() {
    if (!this.w.rain) { this.rain = null; return; } const N = 170, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xdfeaf2, transparent: true, opacity: .42, depthWrite: false, depthTest: false })); this.rain.frustumCulled = false; this.rain.renderOrder = 6; this.cam.add(this.rain); this.rl = Array.from({ length: N }, (_, i) => ({ x: (rnd(i) - .5) * 26, y: (rnd(i + 7) - .5) * 16, z: -4 - rnd(i + 3) * 22 }));
  }
  fall(v, dt) { if (!this.rain) return; const A = this.rain.geometry.attributes.position; this.rl.forEach((l, i) => { l.y -= 24 * dt; l.z += v * .5 * dt; if (l.y < -9 || l.z > -2.5) { l.y = 7 + Math.random() * 4; l.x = (Math.random() - .5) * 28; l.z = -6 - Math.random() * 24; } A.setXYZ(i * 2, l.x, l.y, l.z); A.setXYZ(i * 2 + 1, l.x, l.y + .75, l.z - v * .016); }); A.needsUpdate = true; }
  sparks(x, y, z) { this.puff(x, y + .6, z, 5, .35, 6); }
  frame(sim, dt) {
    const t = this.t, p = t.pos(sim.s, sim.d), C = this.cam, y = sim.y + .02, shake = sim.crashT > .8 ? (Math.random() - .5) * .5 : sim.off && sim.v > 8 ? (Math.random() - .5) * .12 : sim.surf && !sim.air ? sim.surf.bump * .9 * Math.min(1, sim.v / 22) * Math.sin(sim.time * 61) : 0;
    // la voiture : une image choisie selon l'angle, le freinage, le choc
    // (angle du nez par rapport a la camera ; case la plus proche parmi 0, 12, 25, 40 et 55 degres)
    const yaw = p.h + sim.psi; let a = yaw - (this.camP ? this.camP.h : yaw); while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; a += sim.steer * .1;
    const n = Math.abs(a), L = a > 0; let sh = 0, f = 0;
    if (sim.resets !== this.lastReset) { this.lastReset = sim.resets; this.leafT = sim.resets ? 2.6 : 0; } if (this.leafT > 0) this.leafT -= dt; if (this.wasAir && !sim.air) this.landT = .25; this.wasAir = sim.air; if (this.landT > 0) this.landT -= dt;
    if (sim.done && sim.v < 9) f = 7; else if (sim.crashT > .3) f = 6; else if (!PAINTED.smyk) f = n > .46 ? L ? 2 : 4 : n > .11 ? L ? 1 : 3 : sim.braking ? 5 : 0;   // en attendant la planche des derapages
    else if (n > .83) { sh = 1; f = L ? 1 : 3; } else if (n > .57) f = L ? 2 : 4; else if (n > .33) { sh = 1; f = L ? 0 : 2; } else if (n > .11) f = L ? 1 : 3;
    else if (sim.air) { sh = 1; f = 4; } else if (this.landT > 0) { sh = 1; f = 5; } else if (this.leafT > 0) { sh = 1; f = 7; } else if (sim.braking) f = 5; else if (sim.running && !sim.done && sim.v < 14 && sim.v > 1) { sh = 1; f = 6; }
    const car = sh ? this.car2 : this.car, G = car.geometry.attributes, show = sim.resetT <= 0 || (sim.resetT * 8 | 0) % 2 === 0;
    G.iPos.setXYZ(0, p.x, y + (sim.resetT > 0 ? 1.2 : 0) + (sim.off ? Math.random() * .08 : sim.surf ? Math.random() * sim.surf.bump * 1.4 * Math.min(1, sim.v / 12) : 0), p.z); G.iPos.needsUpdate = true;
    G.iCell.setXY(0, f % 4, f >> 2); G.iCell.needsUpdate = true;
    this.dress(p, y + (sim.resetT > 0 ? 1.2 : 0), yaw, show, a);
    this.car.visible = show && !sh; this.car2.visible = show && !!sh;
    this.shadow.position.set(p.x + Math.cos(p.h) * .5, t.at(t.Y, sim.s) + .2, p.z - Math.sin(p.h) * .5); this.shadow.rotation.z = yaw - Math.PI / 2;
    this.puffT = (this.puffT || 0) - dt; const go = this.puffT <= 0; if (go) this.puffT = .035;
    const back0 = [p.x - Math.cos(yaw) * 1.5, y, p.z + Math.sin(yaw) * 1.5];
    if (dt > 0 && sim.drift && !sim.air) { this.trail(p, yaw, t.at(t.Y, sim.s)); if (go) { const D = sim.surf && this.gust.get(sim.surf); this.puff(...back0, 1, .55 + sim.v * .012, D ? D[1] : 0, D ? D[0] : 0xffffff); } } else if (dt > 0) this.skL = null;
    if (dt > 0 && sim.off && sim.v > 5 && go) { this.puff(...back0, 1, .6 + sim.v * .014); if (Math.random() < .4) this.puff(...back0, 1, .5, 5); }
    const D = dt > 0 && go && !sim.air && !sim.drift && sim.v > 7 && sim.surf && this.gust.get(sim.surf); if (D && (D[1] || Math.random() < .5)) this.puff(...back0, 1, D[2] + sim.v * .009, D[1], D[0]);
    for (const s of this.dust) if (s.life > 0) {
      s.life -= dt * (s.kind ? 2.2 : 1.4); const k = 1 - s.life; s.position.y += dt * (s.kind ? 3 - k * 7 : 1.1); s.scale.set((1.7 + k * 1.6) * s.sz * 1.5, (1.7 + k * 1.6) * s.sz, 1); s.material.opacity = Math.max(0, Math.min(.8, s.life * 1.2)) * clamp((s.position.distanceTo(C.position) - 3) / 6, 0, 1); if (!s.kind) s.material.map = this.fx[Math.min(3, k * 4 | 0)];
    }
    // la camera suit, un peu en retard
    const h = p.h + sim.phi * .5 + clamp(t.at(t.K, sim.s + 14) * 7, -.3, .3), sp = clamp(sim.v / sim.m.vmax, 0, 1.05), back = 9.4 - sp * 1.5, want = { x: p.x - Math.cos(h) * back, y: y + 5.5 - sp * .5, z: p.z + Math.sin(h) * back };
    if (!this.camP || Math.hypot(this.camP.x - want.x, this.camP.z - want.z) > 40) this.camP = { ...want, h }; const q = 1 - Math.exp(-dt * 9); let dh = h - this.camP.h; while (dh > Math.PI) dh -= 6.2832; while (dh < -Math.PI) dh += 6.2832; this.camP.h += dh * (1 - Math.exp(-dt * 5)); this.camP.y += (want.y - this.camP.y) * q;
    const ch = this.camP.h; C.position.set(p.x - Math.cos(ch) * back, Math.max(this.camP.y, this.height(p.x - Math.cos(ch) * back, p.z + Math.sin(ch) * back) + 1.5) + shake + (sp > .7 ? (sp - .7) * .09 * Math.sin(sim.time * 47) : 0), p.z + Math.sin(ch) * back);
    const ah = C.aspect < .8 ? .5 : 1.9; C.lookAt(p.x + Math.cos(ch) * 14, y + ah + shake * .5, p.z - Math.sin(ch) * 14);   // assez haut pour voir la route par-dessus les oreilles d'Andrea
    const fov = (C.aspect < .8 ? 68 : 50) + 23 * sp ** 1.5; if (Math.abs(C.fov - fov) > .1) { C.fov += (fov - C.fov) * Math.min(1, dt * 5); C.updateProjectionMatrix(); }
    this.sky.position.set(C.position.x, C.position.y - 6, C.position.z); this.sky.scale.y = C.aspect > 1 ? 1.08 : 1.3; this.wind(sim.v, sp, dt); this.fall(sim.v, dt); this.r.render(this.sc, C);
  }
}
