// Le monde : relief, routes, eau, forets. Les fichiers de data/ sont fabriques par svet.py a partir de la carte.
import * as THREE from '../vendor/three.module.min.js';
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const rnd = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };

async function pixels(url) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Fichier introuvable : ' + url)); i.src = url; });
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  return { d: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, img };
}
const tex = (p, linear = true) => { const t = new THREE.DataTexture(new Uint8Array(p.d.buffer), p.w, p.h); t.magFilter = linear ? THREE.LinearFilter : THREE.NearestFilter; t.minFilter = linear ? THREE.LinearFilter : THREE.NearestFilter; t.needsUpdate = true; return t; };

/** Les matieres peintes du sol : une bande de carres, rangee en couches pour la carte graphique. */
async function layers(url) { const p = await pixels(url), n = p.w, k = p.h / n, t = new THREE.DataArrayTexture(new Uint8Array(p.d.buffer), n, n, k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }

export async function loadWorld(step, K) {
  const D = await (await fetch(K.dir + 'svet.json')).json(); step(.1);
  const [rel, ces, plo, luk, pol] = await Promise.all(['relief', 'cesty', 'plochy', 'lucky', 'polia'].map((n) => pixels(`${K.dir}${n}.png`).then((p) => { step(.15); return p; })));
  const pody = await layers('art/tex/pody.webp'); const { gw, gh, st, mpp, ox, oy } = D, H = new Float32Array(gw * gh), cell = st * mpp;
  for (let j = 0; j < gh; j++) { let a = 0; for (let i = 0; i < gw; i++) { const k = (j * gw + i) * 4, v = rel.d[k] * 256 + rel.d[k + 1]; a = i ? (a + v - 32768 + 65536) & 65535 : (v - 32768 + 65536) & 65535; H[j * gw + i] = D.hmin + a / 200; } }
  const X0 = -ox * mpp, Z0 = -oy * mpp, X1 = X0 + (gw - 1) * cell, Z1 = Z0 + (gh - 1) * cell;
  const height = (x, z) => { const u = clamp((x - X0) / cell, 0, gw - 1.001), v = clamp((z - Z0) / cell, 0, gh - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * gw + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + gw] * (1 - a) + H[k + gw + 1] * a) * b; };
  const bil = (p, x, z, c) => { const u = clamp((x / mpp + ox) / D.w * p.w - .5, 0, p.w - 1.001), v = clamp((z / mpp + oy) / D.h * p.h - .5, 0, p.h - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = (j * p.w + i) * 4 + c, n = p.w * 4; return (p.d[k] * (1 - a) + p.d[k + 4] * a) * (1 - b) + (p.d[k + n] * (1 - a) + p.d[k + n + 4] * a) * b; };
  const sd = (c) => (x, z) => (bil(ces, x, z, c) - 128) * 8 / 127;
  const W = { K, D, H, gw, gh, cell, X0, Z0, X1, Z1, height, road: sd(0), track: sd(1), water: sd(2), forest: (x, z) => bil(plo, x, z, 0) / 255, town: (x, z) => bil(plo, x, z, 1) / 255, quarry: (x, z) => bil(plo, x, z, 2) / 255, meadow: (x, z) => bil(luk, x, z, 0) / 255,
    slope: (x, z) => { const e = 4; return [(height(x + e, z) - height(x - e, z)) / (2 * e), (height(x, z + e) - height(x, z - e)) / (2 * e)]; },
    tex: { cesty: tex(ces), plochy: tex(plo), lucky: tex(luk), polia: tex(pol, false), okraj: tex(pol), pody }, img: { plo, luk, ces } };
  W.stromy = await (await fetch(`data/stromy${K.zima ? '_zima' : ''}.json`)).json(); { const i = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Image introuvable : stromy')); i.src = `art/tex/stromy${K.zima ? '_zima' : ''}.webp`; }), t = W.stromyTex = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; } return W;
}

/** Texture de bruit repetable, pour donner du grain a l'herbe et a la pierre. */
function grain() { const n = 256, d = new Uint8Array(n * n * 4), r = rnd(3), o = [8, 32, 128].map((p) => { const g = Array.from({ length: p * p }, r); return (x, y) => { const u = x / n * p, v = y / n * p, i = Math.floor(u), j = Math.floor(v), a = smooth(0, 1, u - i), b = smooth(0, 1, v - j), G = (i, j) => g[(j % p) * p + i % p]; return lerp(lerp(G(i, j), G(i + 1, j), a), lerp(G(i, j + 1), G(i + 1, j + 1), a), b); }; });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; d[k] = o[0](x, y) * 255; d[k + 1] = o[1](x, y) * 255; d[k + 2] = o[2](x, y) * 255; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }

const FIELD = `vec3 fieldCol(float id, vec2 p, float far, out float tall) {
  float h = fract(id * 7.317), a = fract(id * 3.71) * 3.1416; vec2 q = vec2(cos(a), sin(a)); float s = dot(p, q); vec3 c; tall = 0.;
  if (h < .26) { c = vec3(.80, .66, .30); tall = 1.; } else if (h < .42) { c = vec3(.86, .77, .18); tall = .8; } else if (h < .58) { c = vec3(.45, .33, .22); tall = -1.; } else if (h < .8) { c = vec3(.40, .60, .22); } else { c = vec3(.55, .68, .28); tall = .3; }
  float w = h > .42 && h < .58 ? .22 : .1; c *= 1. - w * far * (.5 + .5 * sin(s * 2.6)); c *= 1. - .05 * step(.9, fract(s / 21.)); return c; }`;

export function buildTerrain(W, scene, onlyFar) {
  const { D, H, gw, gh, cell, X0, Z0, X1, Z1 } = W, G = grain(); W.grain = G;
  const U = { uC: { value: W.tex.cesty }, uP: { value: W.tex.plochy }, uL: { value: W.tex.lucky }, uF: { value: W.tex.polia }, uE: { value: W.tex.okraj }, uN: { value: G }, uA: { value: W.tex.pody }, uM: { value: new THREE.Vector4(1 / (mppW(D)), 1 / (D.h * D.mpp), D.ox / D.w, D.oy / D.h) }, uT: { value: 0 }, uCity: { value: W.K.mesto ? 1 : 0 }, uZ: { value: W.K.zima ? 1 : 0 } };
  function mppW(D) { return D.w * D.mpp; }
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vN2 = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; varying vec3 vN2; uniform sampler2D uC, uP, uL, uF, uE, uN; uniform vec4 uM; uniform float uT, uCity, uZ; uniform highp sampler2DArray uA;\n${FIELD}
      vec3 D(float l, vec2 p) { return texture(uA, vec3(p, l)).rgb * 2.; }`).replace('#include <color_fragment>', `
      vec2 uv = vW.xz * uM.xy + uM.zw; vec3 C = (texture2D(uC, uv).rgb * 255. - 128.) * 8. / 127.; vec3 P = texture2D(uP, uv).rgb; float L = texture2D(uL, uv).r;
      vec3 n1 = texture2D(uN, vW.xz / 173.).rgb, n2 = texture2D(uN, vW.zx / 23.).rgb, n3 = texture2D(uN, vW.xz / 4.1).rgb; float dist = length(vW - cameraPosition), near = 1. - smoothstep(30., 260., dist), mid = 1. - smoothstep(250., 1500., dist);
      vec3 grass = mix(vec3(.33, .52, .18), vec3(.50, .66, .26), n1.r * .7 + n2.g * .3); grass *= .93 + .1 * (n2.b - .5); vec2 g1 = vW.xz / 3.6, g2 = mat2(.8, .6, -.6, .8) * vW.xz / 5.3; float gm = smoothstep(.42, .58, n1.g); grass *= mix(D(0., g1), D(0., g2), gm);
      float tall; vec2 wob = (n2.rg - .5) * vec2(5., 5.) * uM.xy; vec3 f = fieldCol(floor(texture2D(uF, uv + wob).r * 255. + .5), vW.xz, mid, tall) * (.88 + .2 * n2.g); { float id = floor(texture2D(uF, uv + wob).r * 255. + .5), h = fract(id * 7.317), a = fract(id * 3.71) * 3.1416; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * vW.xz; f *= h < .26 ? D(3., q / 2.6) : h < .42 ? D(4., q / 2.9) : h < .58 ? D(5., q / 4.2) : mix(vec3(1.), D(0., q / 4.4), .8); }
      float edge = texture2D(uE, uv + wob).g * 255. / 12. * 1.57, slope = 1. - normalize(vN2).y;
      float isF = smoothstep(2.4, 3.6, edge) * (1. - smoothstep(.35, .6, P.r)) * (1. - smoothstep(.02, .12, P.g)) * (1. - smoothstep(.08, .3, L)) * (1. - smoothstep(.035, .06, slope));
      isF *= (1. - smoothstep(.02, .2, P.b)) * (1. - smoothstep(-5.5, -3.5, max(C.r, max(C.g, C.b))));
      vec3 c = mix(grass, f, isF); c = mix(c, vec3(.58, .62, .28) * (.82 + .3 * n2.g) * mix(D(1., g1 * .9), D(1., g2 * .9), gm), L * .62 * (1. - isF));
      c = mix(c, vec3(.36, .32, .17) * (.8 + .35 * n2.b) * D(2., g1 * .95), smoothstep(.4, .75, P.r) * .9); c = mix(c, mix(grass, vec3(.62, .58, .48), .38 * n2.g + .1), smoothstep(.2, .8, P.g));
      vec3 an = abs(vN2); vec2 ru = an.x > an.z ? vW.zy : vW.xy; if (an.y > .86) ru = vW.xz; vec3 rock = mix(vec3(.70, .65, .55), vec3(.84, .79, .69), n2.g) * D(9., ru / 9.);
      c = mix(c, rock, max(smoothstep(.2, .34, slope + (n2.b - .5) * .12), smoothstep(.45, .8, P.b) * (1. - uCity) * (.35 + .5 * n2.g)));
      float pz = smoothstep(.45, .6, P.b) * uCity; if (uCity > .5) { vec3 yard = vec3(.64, .62, .58) * (.9 + .14 * n2.g) * mix(vec3(1.), D(7., vW.xz / 5.2), .6), slab = vec3(.78, .73, .65) * (.93 + .1 * n1.g) * mix(vec3(1.), D(8., vW.xz / 3.1), .8); c = mix(grass, mix(yard, slab, pz), smoothstep(.42, .58, P.g)); }
      float tr = smoothstep(-.35, .25, C.g + (n3.g - .5) * .7); vec3 dirt = vec3(.66, .52, .35) * (.9 + .16 * n2.b) * D(6., vW.xz / 3.4); c = mix(c, mix(dirt, grass * .9, smoothstep(.95, 1.35, C.g) * .75), tr);
      float wa = smoothstep(-.4, .3, C.b); vec3 wc = mix(vec3(.20, .38, .42), vec3(.55, .75, .80), .5 + .5 * sin(vW.x * .9 + vW.z * 1.3 + uT * 2.2 + n3.r * 6.)); c = mix(c, vec3(.34, .36, .2), smoothstep(-1.6, -.4, C.b) * .5); c = mix(c, wc, wa * (1. - smoothstep(-.5, .2, max(C.r, C.g))));
      float ro = smoothstep(-.18, .18, C.r); float sq = uCity > .5 ? pz : max(1. - smoothstep(150., 175., length(vW.xz - vec2(-1240., -40.))), step(vW.x, -1840.) * step(-2075., vW.x) * step(-200., vW.z) * step(vW.z, -96.)); vec3 asph = mix(vec3(.37, .37, .39) * (.94 + .14 * (n2.g - .5)) * D(7., vW.xz / 5.2), vec3(.52, .50, .47) * D(8., vW.xz / 3.2), sq); c = mix(c, vec3(.60, .55, .44) * (.85 + .3 * n3.g), smoothstep(-1.1, -.4, C.r + (n3.r - .5) * .6) * .8 * (1. - smoothstep(.2, .5, P.g))); float pav = smoothstep(.25, .5, P.g) * smoothstep(-1.75, -1.6, C.r) * (1. - smoothstep(-.6, -.2, C.b)) * (1. - pz); c = mix(c, vec3(.70, .68, .64) * (.9 + .16 * n3.b) * mix(vec3(1.), D(8., vW.xz / 2.1), .75), pav); c = mix(c, asph, ro); c = mix(c, vec3(.84, .83, .79), pav * smoothstep(-.32, -.2, C.r) * (1. - smoothstep(.0, .12, C.r)));
      if (uZ > .5) { vec3 sn = vec3(.93, .955, .99) * (.95 + .07 * n2.g); float nz = n2.r * .6 + n3.g * .4, k = mix(.97, .80 + .2 * step(.45, nz), smoothstep(.42, .58, P.g)); k = mix(k, .42 + .4 * smoothstep(.35, .7, nz), pz); k = mix(k, mix(.10 + .25 * smoothstep(.5, .75, nz), .22 + .35 * smoothstep(.4, .7, nz), pz) + .5 * (1. - smoothstep(.0, 1.1, C.r)), ro); c = mix(vec3(dot(c, vec3(.33))), c, .18); c = mix(c * mix(1., .82, ro), sn, clamp(k, 0., 1.)); c = mix(c, vec3(.74, .84, .90), wa); }
      diffuseColor.rgb = pow(c, vec3(2.2));`); };
  const S = 64, nx = Math.ceil((gw - 1) / S), nz = Math.ceil((gh - 1) / S), chunks = [], idx = {};
  const index = (n) => { if (idx[n]) return idx[n]; const a = [], w = n + 1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * w + i; a.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    let b = w * w; const side = (get) => { for (let i = 0; i < n; i++) { const p = get(i), q = get(i + 1); a.push(p, q, b + i, q, b + i + 1, b + i, p, b + i, q, q, b + i, b + i + 1); } b += w; }; side((i) => i); side((i) => n * w + i); side((i) => i * w); side((i) => i * w + n); return idx[n] = new THREE.BufferAttribute(new Uint16Array(a), 1); };
  const at = (i, j) => H[clamp(j, 0, gh - 1) * gw + clamp(i, 0, gw - 1)];
  const make = (cx, cz, st) => { const n = S / st, w = n + 1, V = w * w + 4 * w, p = new Float32Array(V * 3), q = new Float32Array(V * 3), put = (k, i, j, dy) => { i = Math.min(i, gw - 1); j = Math.min(j, gh - 1); p[k * 3] = X0 + i * cell; p[k * 3 + 1] = at(i, j) - dy; p[k * 3 + 2] = Z0 + j * cell; const e = Math.max(1, st >> 1), nx = at(i - e, j) - at(i + e, j), nz = at(i, j - e) - at(i, j + e), ny = 2 * e * cell, l = Math.hypot(nx, ny, nz); q[k * 3] = nx / l; q[k * 3 + 1] = ny / l; q[k * 3 + 2] = nz / l; };
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(j * w + i, cx * S + i * st, cz * S + j * st, 0);
    let b = w * w; const dy = 3 + st * 3; for (let i = 0; i < w; i++) { put(b + i, cx * S + i * st, cz * S, dy); put(b + w + i, cx * S + i * st, cz * S + S, dy); put(b + 2 * w + i, cx * S, cz * S + i * st, dy); put(b + 3 * w + i, cx * S + S, cz * S + i * st, dy); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setIndex(index(n)); g.computeBoundingSphere(); return g; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const m = new THREE.Mesh(make(i, j, 8), mat); m.receiveShadow = true; scene.add(m); chunks.push({ i, j, m, g: { 8: m.geometry }, st: 8, x: X0 + (i + .5) * S * cell, z: Z0 + (j + .5) * S * cell }); }
  const update = (x, z, t) => { U.uT.value = t; let made = 0; for (const c of chunks) { const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)), st = d < 330 ? 1 : d < 760 ? 2 : d < 1700 ? 4 : 8; if (st !== c.st) { if (!c.g[st]) { if (made > 5 && st < c.st && d > 330) continue; c.g[st] = make(c.i, c.j, st); made++; } c.m.geometry = c.g[st]; c.st = st; if (st > 1 && c.g[1]) { c.g[1].dispose(); delete c.g[1]; } } } };

  // --- autour : collines puis Tatras a l'horizon
  { const P = []; const nX = gw - 1, nZ = gh - 1, stp = 4; for (let i = 0; i < nX; i += stp) P.push([i, 0]); for (let j = 0; j < nZ; j += stp) P.push([nX, j]); for (let i = nX; i > 0; i -= stp) P.push([i, nZ]); for (let j = nZ; j > 0; j -= stp) P.push([0, j]);
    const off = [0, 40, 110, 230, 420, 750, 1300, 2200, 3600, 5600, 8500, 13000], n = P.length, pos = [], col = [], ix = [], mx = (X0 + X1) / 2, mz = (Z0 + Z1) / 2, hx = (X1 - X0) / 2, hz = (Z1 - Z0) / 2;
    off.forEach((o, r) => P.forEach(([i, j]) => { const x0 = X0 + i * cell, z0 = Z0 + j * cell, x = mx + (x0 - mx) * (1 + o / hx), z = mz + (z0 - mz) * (1 + o / hz), t = smooth(0, 2600, o), hill = (W.K.hill) + (W.K.mesto ? 40 : 130) * noise(x / 2100 + 9, z / 2100) + 60 * noise(x / 700, z / 700) + 330 * smooth(2500, 11000, o) * (.4 + .9 * noise(x / 3700 + 3, z / 3700 + 7)), y = lerp(W.height(x0, z0), hill, t) - (r ? 0 : .15); pos.push(x, y, z);
      const f = noise(x / 600 + 4, z / 600 + 2) + smooth(560, 760, y) * .5 > .56, k = W.K.mesto ? 1 : .85 + .3 * hash(x, z), c = W.K.zima ? (f ? [.50, .56, .60] : [.86, .90, .95]) : W.K.mesto ? (f ? [.24, .38, .18] : [.45, .58, .27]) : r < 3 ? [.42, .58, .24] : f ? [.20, .33, .15] : hash(Math.floor(x / 400), Math.floor(z / 300)) > .6 ? [.72, .62, .32] : [.44, .59, .25]; col.push(...c.map((v) => (v * k) ** 2.2)); }));
    for (let r = 0; r < off.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; ix.push(a, b, a + n, b, b + n, a + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); }
  if (W.K.tatry) { // Vysoke Tatry : a 45 km a l'ouest-nord-ouest, dessinees plus pres et plus petites
    const pos = [], col = [], ix = [], n = 260, a0 = -1.72, a1 = -.72, R = 17500; for (let i = 0; i <= n; i++) { const t = i / n, a = lerp(a0, a1, t), env = Math.sin(Math.PI * clamp(t * 1.02, 0, 1)) ** .55, pk = 1 - Math.abs((noise(t * 13, 3) * 2 - 1)), p2 = 1 - Math.abs(noise(t * 37, 9) * 2 - 1), h = 560 + env * (480 + 470 * pk * pk + 170 * p2 + 45 * hash(i, 5));
      for (const [k, y, d] of [[0, h, 0], [1, lerp(560, h, .55) + 60 * noise(t * 90, 1), -900], [2, 420, -2600]]) { pos.push(Math.sin(a) * (R + d), y, -Math.cos(a) * (R + d)); const s = k === 0 ? [.80, .85, .93] : k === 1 ? [.50, .58, .70] : [.42, .54, .58]; col.push(...s.map((v) => v ** 2.2 * (1 + .12 * (hash(i, k) - .5)))); }
      if (i < n) { const b = i * 3; ix.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); }

  // --- herbe : des brins autour de la voiture, poses sur le relief par la carte graphique
  const hT = new THREE.DataTexture(H, gw, gh, THREE.RedFormat, THREE.FloatType); hT.needsUpdate = true;
  const N = onlyFar ? 18000 : 64000, T = 96, base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, 0, 1, 0, 0, 0, -.5, 0, 0, .5, .12, 1, .1], 3)); const ig = new THREE.InstancedBufferGeometry(); ig.attributes = { ...base.attributes }; const of = new Float32Array(N * 4), r = rnd(5); for (let i = 0; i < N * 4; i++) of[i] = r(); ig.setAttribute('off', new THREE.InstancedBufferAttribute(of, 4)); ig.instanceCount = N;
  const gU = { ...U, uH: { value: hT }, uO: { value: new THREE.Vector4(X0, Z0, cell, T) }, uCar: { value: new THREE.Vector3() }, fogColor: { value: new THREE.Color() }, sun: { value: 1 } };
  const gm = new THREE.ShaderMaterial({ uniforms: gU, side: THREE.DoubleSide, vertexShader: `attribute vec4 off; uniform sampler2D uC, uP, uL, uF, uE, uN; uniform highp sampler2D uH; uniform vec4 uM, uO; uniform vec3 uCar; uniform float uT, uCity; varying vec3 vC; varying float vY;\n${FIELD}
      float hh(vec2 p) { vec2 q = (p - uO.xy) / uO.z; ivec2 i = ivec2(floor(q)); vec2 f = fract(q); return mix(mix(texelFetch(uH, i, 0).r, texelFetch(uH, i + ivec2(1, 0), 0).r, f.x), mix(texelFetch(uH, i + ivec2(0, 1), 0).r, texelFetch(uH, i + ivec2(1, 1), 0).r, f.x), f.y); }
      void main() { vec2 p = uCar.xz + mod(off.xy * uO.w - uCar.xz, uO.w) - uO.w * .5, uv = p * uM.xy + uM.zw; vec3 C = (texture2D(uC, uv).rgb * 255. - 128.) * 8. / 127., P = texture2D(uP, uv).rgb; float L = texture2D(uL, uv).r, m = max(C.r, max(C.g - .3, C.b)); float edge = texture2D(uE, uv).g * 255. / 12. * 1.57, y = hh(p), sl = abs(hh(p + vec2(3., 0.)) - y) + abs(hh(p + vec2(0., 3.)) - y);
        float tall; vec3 f = fieldCol(floor(texture2D(uF, uv).r * 255. + .5), p, 0., tall); bool isF = edge > 3.6 && P.b < .05 && P.r < .4 && P.g < .05 && L < .1 && m < -5. && sl < 1.2; vec3 n = texture2D(uN, p / 173.).rgb;
        float s = m > (P.g > .3 ? -1.9 : -.7) || (uCity > .5 ? P.g > .42 : P.b > .4) || sl > 3.2 ? 0. : isF ? (tall < 0. ? 0. : .35 + .55 * tall) : (.22 + .3 * off.z) * (P.g > .3 ? .6 : 1.) * (.5 + n.g); float d = distance(p, uCar.xz) / (uO.w * .5); s *= 1. - smoothstep(.7, 1., d);
        vec3 c = isF ? f : mix(vec3(.33, .52, .18), vec3(.52, .68, .27), n.r * .7 + off.w * .3); if (!isF && off.w > .975 && L + P.g < .5) c = off.z > .5 ? vec3(.93, .87, .95) : vec3(.95, .80, .25); c = mix(c, vec3(.60, .64, .32), L * .5 * float(!isF));
        float a = off.z * 6.28; vec3 q = position; q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz * .085; q.y *= s * .8; q.x += position.y * s * .28 * sin(uT * 1.7 + p.x * .35 + p.y * .2); vY = position.y; vC = c * (.72 + .42 * position.y); gl_Position = projectionMatrix * viewMatrix * vec4(p.x + q.x, y + q.y - (s == 0. ? 9. : .02), p.y + q.z, 1.); }`,
    fragmentShader: `varying vec3 vC; varying float vY; uniform float sun; void main() { gl_FragColor = vec4(pow(vC, vec3(2.2)) * 1.12 * sun, 1.);\n#include <colorspace_fragment>\n}` });
  const grass = new THREE.Mesh(ig, gm); grass.frustumCulled = false; if (!W.K.zima) scene.add(grass);
  return { update(x, z, t, cy) { update(x, z, t); gU.uCar.value.set(x, cy || 0, z); }, grass, U, chunks };
}

/** Marquage au sol : axe pointille et bords blancs des grandes routes, poses sur le relief. */
export function buildLines(W, scene) {
  const pos = [], ix = [], quad = (x, z, dx, dz, hw, l) => { const b = pos.length / 3, nx = -dz * hw, nz = dx * hw; for (const [a, c] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const px = x + dx * l * a + nx * c, pz = z + dz * l * a + nz * c; pos.push(px, W.height(px, pz) + .035, pz); } ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); };
  for (const r of W.D.roads) { if (!['hlavna', 'rychla', 'dialnica'].includes(r.k)) continue; let s = 0; const e = r.w / 2 - .45;
    for (let i = 1; i < r.p.length; i++) { const [x0, z0] = r.p[i - 1], [x1, z1] = r.p[i], L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L; for (let t = 0; t < L; t += 3, s += 3) { const x = x0 + dx * t, z = z0 + dz * t, l = Math.min(3, L - t); if (Math.floor(s / 3) % 3 === 0 && (W.K.mesto || W.town(x, z) < .9)) quad(x, z, dx, dz, .07, l); if (r.k === 'dialnica') { for (const c of [-1.1, 1.1, -10, 10]) quad(x - dz * c, z + dx * c, dx, dz, .09, l); if (Math.floor(s / 3) % 3 === 0) for (const c of [-5.4, 5.4]) quad(x - dz * c, z + dx * c, dx, dz, .08, l); } else if (W.town(x, z) < .3) for (const c of [-e, e]) if (W.road(x - dz * c * 1.35, z + dx * c * 1.35) < .3) quad(x - dz * c, z + dx * c, dx, dz, .06, l); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xe9e6da, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m);
}

/** Des cases de 20 m pour retrouver vite ce qui est autour de la voiture. */
export class Grid { constructor(s = 24) { this.s = s; this.m = new Map(); } key(i, j) { return i * 4096 + j; } add(o, x, z, r) { const s = this.s; for (let i = Math.floor((x - r) / s); i <= Math.floor((x + r) / s); i++) for (let j = Math.floor((z - r) / s); j <= Math.floor((z + r) / s); j++) { const k = this.key(i, j); (this.m.get(k) || this.m.set(k, []).get(k)).push(o); } } near(x, z) { return this.m.get(this.key(Math.floor(x / this.s), Math.floor(z / this.s))) || []; } }
