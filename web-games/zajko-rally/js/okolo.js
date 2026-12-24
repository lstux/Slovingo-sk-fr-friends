// Ce qu'on entend autour de la route : chaque decor assez proche devient un son, joue quand on passe devant.
// { s : ou, side : 1 = a gauche, kind : le son (zvuk.js), v : volume }. Sans affichage, donc testable.
const VOICE = { ovce: 'sheep', kravy: 'cow', salas: 'cowbell', bocian: 'stork', sova: 'owl', sysle: 'squeak', macka: 'cat', vlacik: 'train', elektricka: 'tram', ba_elektricka: 'tram', ke_elektricka: 'tram', parnik: 'horn', kombajn: 'tractor',
  modry: 'bells', martin: 'bells', istebne: 'bells', tvrdosin: 'bells', jakubveza: 'bells', marianska: 'bells', kapitula: 'bells', zehra: 'bells', dom: 'bells', urban: 'bells', kalvaria: 'bells', gkat: 'bells', mikulas: 'bells', ohnostroj: 'boom', barlolamac: 'fountain', fontana: 'fountain', neptun: 'fountain' };
const CROWD = new Set(['kamzik', 'medved', 'svist', 'turisti', 'babka', 'orol', 'diviak', 'deti', 'dazdnik', 'baca', 'divaci_noc', 'macka', 'babka_noc']);
const AHEAD = { bells: 150, horn: 120, train: 110, boom: 260, tractor: 70, crowd: 34 };   // on les entend avant d'y etre (m)
export function around(put, t) {
  const L = []; let c = -99, w = -99;
  for (const p of [...put].sort((a, b) => a.s - b.s)) {
    const side = Math.sign(p.d) || 1, d = Math.abs(p.d), v = VOICE[p.name];
    if (CROWD.has(p.name) && d < 15) { if (p.s - c > 45) { L.push({ s: p.s - AHEAD.crowd, side, kind: 'crowd', v: p.s > t.finish - 30 ? 1 : .7 }); c = p.s; } }
    else if (v) L.push({ s: Math.max(20, p.s - (AHEAD[v] || 45)), side, kind: v, v: Math.max(.35, 1 - d / 200) });
    else if (d < 17 && p.w > 5 && p.s - w > 34) { L.push({ s: p.s - 3, side, kind: 'whoosh', v: Math.min(1, p.w / 14 + .25) * (1 - (d - 5) / 18) }); w = p.s; }   // arbre, lampadaire, panneau : un souffle
  }
  return L.sort((a, b) => a.s - b.s);
}
/** Combien de cotes sont bordes de vraies facades (l'echo du moteur en ville). */
export const echo = (stage, s) => (stage.walls || []).filter((w) => w.high > 5 && s > w.a && s < w.b).length;
