// La route : a partir des segments, des points tous les 2 m (position, cap, courbure) et le carnet de notes d'Andrea.
export const STEP = 2, HALF = 4.6;   // demi-largeur de la chaussee
// Les revetements (stage.surf : { a, b, type }) ; ailleurs, c'est l'asphalte.
// grip, brake, vmax : par rapport a l'asphalte ; slip : le nez part plus ou moins en travers ; bump : secousses.
export const SURF = {
  sotolina: { grip: .76, brake: .78, vmax: .95, slip: 1.22, bump: 0, sk: 'Pozor, šotolina!', fr: 'Attention, gravier !' },
  polna: { grip: .84, brake: .86, vmax: .87, slip: 1.1, bump: .06, sk: 'Pozor, poľná cesta!', fr: 'Attention, chemin de terre !' },
  blato: { grip: .68, brake: .68, vmax: .88, slip: 1.2, bump: .02, sk: 'Pozor, blato!', fr: 'Attention, boue !' },
  macky: { grip: .9, brake: .92, vmax: .96, slip: 1, bump: .04, sk: 'Pozor, mačacie hlavy!', fr: 'Attention, pavés ! (« têtes de chat »)' },
};

export function buildTrack(stage) {
  const segs = stage.segs, raw = [], starts = [];
  let s0 = 0;
  for (const [len, deg, grade] of segs) {
    starts.push(s0);
    const n = Math.round(len / STEP);
    for (let i = 0; i < n; i++) raw.push([deg * Math.PI / 180 / (n * STEP), grade / 100]);
    s0 += n * STEP;
  }
  // entrees et sorties de virage progressives, changements de pente adoucis
  const smooth = (col, w) => raw.map((_, i) => {
    let a = 0, n = 0;
    for (let j = Math.max(0, i - w); j <= Math.min(raw.length - 1, i + w); j++) { a += raw[j][col]; n++; }
    return a / n;
  });
  const k = smooth(0, 5), g = smooth(1, 3);
  const N = raw.length + 1, X = new Float64Array(N), Y = new Float64Array(N), Z = new Float64Array(N), H = new Float64Array(N), K = new Float64Array(N), G = new Float64Array(N);
  let h = (stage.heading || 0) * Math.PI / 180;
  H[0] = h;
  for (let i = 1; i < N; i++) {
    K[i - 1] = k[i - 1]; G[i - 1] = g[i - 1];
    const m = h + k[i - 1] * STEP / 2;
    X[i] = X[i - 1] + Math.cos(m) * STEP; Z[i] = Z[i - 1] - Math.sin(m) * STEP; Y[i] = Y[i - 1] + g[i - 1] * STEP;
    h += k[i - 1] * STEP; H[i] = h;
  }
  const len = (N - 1) * STEP, rails = [], fences = [];
  segs.forEach(([l, deg], i) => { if (deg && turn(deg, l).level <= 2) rails.push({ a: starts[i] - 6, b: starts[i] + l + 10, side: deg > 0 ? -1 : 1 }); });
  // en ville, les facades remplacent les glissieres (et on ne les traverse pas)
  const walls = stage.walls || [];
  for (let i = rails.length - 1; i >= 0; i--) if (walls.some((w) => w.side === rails[i].side && w.a < rails[i].b && w.b > rails[i].a)) rails.splice(i, 1);
  for (const w of walls) rails.push({ a: w.a, b: w.b, side: w.side, at: w.d - 1.6, wall: true });
  for (const [a, b] of stage.open) for (const side of [-1, 1]) if (![...walls, ...(stage.water || [])].some((w) => w.side === side && w.a < b && w.b > a)) fences.push({ a: a + 12, b: Math.min(b, len - 70), side });
  const lerp = (A, s) => { const f = Math.min(Math.max(s / STEP, 0), N - 1.001), i = f | 0; return A[i] + (A[i + 1] - A[i]) * (f - i); };
  const surf = stage.surf || [];
  return { rails, fences, wet: stage.wet, surf, surfAt: (s) => { for (const u of surf) if (s >= u.a && s < u.b) return SURF[u.type]; return null; }, N, X, Y, Z, H, K, G, len, starts, finish: len - 60,
    at: (A, s) => lerp(A, s),
    pos(s, d = 0) { const a = lerp(H, s); return { x: lerp(X, s) - Math.sin(a) * d, y: lerp(Y, s), z: lerp(Z, s) - Math.cos(a) * d, h: a }; },
    notes: paceNotes(segs, starts, len - 60) };
}

// ------------------------------------------------------------ le carnet de notes
// Quatre serrages, dits avec des mots de tous les jours : mierne, (rien), ostro, vracak.
const DIST = { 50: ['Päťdesiat metrov', 'Cinquante mètres'], 100: ['Sto metrov', 'Cent mètres'], 150: ['Stopäťdesiat metrov', 'Cent cinquante mètres'], 200: ['Dvesto metrov', 'Deux cents mètres'] };
function turn(deg, len) {
  const r = len / Math.abs(deg * Math.PI / 180), left = deg > 0;
  const sk = left ? 'doľava' : 'doprava', fr = left ? 'à gauche' : 'à droite', dir = left ? 1 : -1;
  if (Math.abs(deg) > 125) return { dir, level: 4, sk: `Pozor, vracák ${sk}!`, fr: `Attention, épingle ${fr} !` };
  if (r < 62) return { dir, level: 3, sk: `Ostro ${sk}!`, fr: `Serré ${fr} !` };
  if (r < 135) return { dir, level: 2, sk: `${sk[0].toUpperCase()}${sk.slice(1)}!`, fr: left ? 'À gauche !' : 'À droite !' };
  return { dir, level: 1, sk: `Mierne ${sk}!`, fr: `Légèrement ${fr} !` };
}
function paceNotes(segs, starts, finish) {
  const out = [];
  for (let i = 1; i < segs.length; i++) {
    const [len, deg] = segs[i], s = starts[i], prev = segs[i - 1];
    if (deg) {
      const t = turn(deg, len);
      // apres une bonne ligne droite, Andrea donne aussi la distance : les nombres, ca se revise
      if (!prev[1] && prev[0] >= 100) {
        const m = prev[0] >= 200 ? 200 : prev[0] >= 150 ? 150 : 100;
        t.far = { sk: `${DIST[m][0]}, ${t.sk.replace(/^Pozor, /, '')[0].toLowerCase()}${t.sk.replace(/^Pozor, /, '').slice(1)}`, fr: `${DIST[m][1]}, ${t.fr.replace(/^Attention, /, '')[0].toLowerCase()}${t.fr.replace(/^Attention, /, '').slice(1)}`, m };
      }
      out.push({ s, ...t });
    } else if (segs[i - 1][2] >= 6 && segs[i][2] <= -6) out.push({ s: s - 5, dir: 0, level: 0, icon: 'crest', sk: 'Pozor, horizont!', fr: 'Attention, bosse !' });
    else if (len >= 200) out.push({ s: s + 8, dir: 0, level: 0, icon: 'flat', sk: 'Rovno! Plný plyn!', fr: 'Tout droit ! À fond !' });
  }
  out.push({ s: finish - 5, dir: 0, level: 0, icon: 'finish', sk: 'Cieľ!', fr: 'Arrivée !' });
  return out.sort((a, b) => a.s - b.s);
}
