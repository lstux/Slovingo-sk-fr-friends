// Les passants : les personnages du jeu d'aventure se promenent sur les trottoirs, s'ecartent quand la voiture arrive,
// et disent un mot en slovaque quand on s'arrete a cote d'eux.
import * as THREE from '../vendor/three.module.min.js';
import { Grid, clamp } from './svet.js';

// taille en metres, dessin, second dessin, ce qu'ils disent ; ide : ils marchent (sinon ils restent sur place)
const LUDIA = {
  jelen: { h: 2, a: 'jelen_c1', b: 'jelen_c2', s: 'jelen_b', krok: 1, ide: 1.7, v: ['Ponáhľam sa na vlak!', 'Je file, j’ai un train !'] },
  kominar: { h: 1.75, a: 'kominar_b', b: 'kominar_a', ide: 1.1, krok: 1, v: ['Kominár nosí šťastie!', 'Un ramoneur, ça porte bonheur !'] },
  matot: { h: 1.95, a: 'mato_c1', b: 'mato_c2', s: 'mato_cheer', krok: 1, ide: 1.2, who: 'mato', leto: 1, v: ['Idem na túru!', 'Je pars en randonnée !'] },
  jezt: { h: 1.3, a: 'jez_c1', b: 'jez_c2', krok: 1, ide: 1, who: 'jez', leto: 1, v: ['Idem na trh.', 'Je vais au marché.'] },
  svistt: { h: 1.25, a: 'svist_c1', b: 'svist_c2', krok: 1, ide: 1.1, who: 'svist', leto: 1, v: ['Idem do hôr.', 'Je pars à la montagne.'] },
  technik: { h: 1.6, a: 'technik_a', ide: 1.3, leto: 1, v: ['Idem do práce.', 'Je vais au travail.'] },
  baca: { h: 1.75, a: 'baca_c1', b: 'baca_c2', krok: 1, ide: 1, kraj: 'or', v: ['Dáte si žinčicu?', 'Vous voulez de la žinčica, la boisson des bergers ?'] },
  rysica: { h: 1.5, a: 'rysica_c1', b: 'rysica_c2', krok: 1, ide: .8, kraj: 'or', v: ['Pozrite, aké krásne hríby!', 'Regardez-moi ces beaux cèpes !'] },
  pltnik: { h: 1.65, a: 'pltnik_c1', b: 'pltnik_c2', krok: 1, ide: 1.1, kraj: 'or', v: ['Plť už čaká pri moste.', 'Le radeau attend déjà près du pont.'] },
  diviak: { h: 1.5, a: 'diviak_c1', b: 'diviak_c2', krok: 1, ide: 1.2, kraj: 'or', v: ['Kadiaľ sa ide na hrad?', 'Par où on va au château ?'] },
  riman: { h: 1.7, a: 'riman_c1', b: 'riman_c2', krok: 1, ide: .8, kraj: 'tn', v: ['Hľadám tábor Laugaricio.', 'Je cherche le camp de Laugaricio.'] },
  dama: { h: 1.65, a: 'dama_c1', b: 'dama_c2', krok: 1, ide: .9, kraj: 'tn', v: ['Idem k Studni lásky.', 'Je vais au puits de l’amour.'] },
  vodnikz: { h: 1.6, a: 'vodnikz_c1', b: 'vodnikz_c2', krok: 1, ide: .9, kraj: 'tn', v: ['Nevideli ste moje hrnčeky?', 'Vous n’avez pas vu mes petites tasses ?'] },
  sova: { h: 1.6, a: 'sova_c1', b: 'sova_c2', krok: 1, ide: 1, kraj: 'tn', v: ['Prehliadka hradu? Za mnou!', 'La visite du château ? Suivez-moi !'] },
  duchna: { h: 1.6, a: 'duchna_c1', b: 'duchna_c2', krok: 1, ide: .7, kraj: 'bo', v: ['Bú! …Nebojte sa.', 'Bouh ! …N’ayez pas peur.'] },
  kral: { h: 1.75, a: 'kral_c1', b: 'kral_c2', krok: 1, ide: .9, kraj: 'bo', v: ['Moja lipa je najkrajšia!', 'Mon tilleul est le plus beau !'] },
  zoopan: { h: 1.6, a: 'zoopan_c1', b: 'zoopan_c2', krok: 1, ide: 1.1, kraj: 'bo', v: ['Slony majú dnes jablká.', 'Aujourd’hui, les éléphants ont des pommes.'] },
  kupelnik: { h: 1.55, a: 'kupelnik_c1', b: 'kupelnik_c2', krok: 1, ide: .8, kraj: 'bo', v: ['Po kúpeli je mi krásne teplo.', 'Après le bain, j’ai bien chaud.'] },
  koniar: { h: 1.85, a: 'koniar_c1', b: 'koniar_c2', krok: 1, ide: 1.1, kraj: 'po', v: ['My sme koňare!', 'Nous, on est les gens aux chevaux !'] },
  krtko: { h: 1.4, a: 'krtko_c1', b: 'krtko_c2', krok: 1, ide: .8, kraj: 'po', v: ['Soľ nad zlato!', 'Le sel vaut mieux que l’or !'] },
  hasic: { h: 1.75, a: 'hasic_c1', b: 'hasic_c2', krok: 1, ide: 1, kraj: 'po', v: ['Nikde nehorí. Dobrý deň!', 'Rien ne brûle nulle part. Bonne journée !'] },
  straka: { h: 1.65, a: 'straka_c1', b: 'straka_c2', krok: 1, ide: .9, kraj: 'po', v: ['Dnes večer hrám v divadle.', 'Ce soir, je joue au théâtre.'] },
  rybar: { h: 1.7, a: 'rybar_c1', b: 'rybar_c2', krok: 1, ide: 1, kraj: 'sm pn', v: ['Dnes ráno som chytil tri kraby.', 'Ce matin, j’ai pêché trois crabes.'] },
  pracka: { h: 1.75, a: 'pracka_c1', b: 'pracka_c2', krok: 1, ide: .9, kraj: 'pn', v: ['Idem prať do práčovne.', 'Je vais laver mon linge au lavoir.'] },
  strojnik: { h: 1.6, a: 'strojnik_c1', b: 'strojnik_c2', krok: 1, ide: 1, kraj: 'pn', v: ['Lokomotíva už pije vodu.', 'La locomotive est en train de boire.'] },
  plavcica: { h: 1.5, a: 'plavcica_c1', b: 'plavcica_c2', krok: 1, ide: 1.2, kraj: 'sm', v: ['Voda je super! Poďte aj vy!', 'L’eau est super bonne ! Venez, vous aussi !'] },
  tkac: { h: 1.6, a: 'tkac_c1', b: 'tkac_c2', krok: 1, ide: 1, kraj: 'ly', v: ['Nesiem hodváb z Croix-Rousse.', 'J’apporte de la soie de la Croix-Rousse.'] },
  kuchar: { h: 1.8, a: 'kuchar_c1', b: 'kuchar_c2', krok: 1, ide: .9, kraj: 'ly', v: ['Stôl pre štyroch? Poďte!', 'Une table pour quatre ? Venez !'] },
  babkar: { h: 1.7, a: 'babkar_c1', b: 'babkar_c2', krok: 1, ide: .9, kraj: 'ly', v: ['Začíname o piatej!', 'Le spectacle commence à cinq heures !'] },
  lev: { h: 1.95, a: 'lev_c1', b: 'lev_c2', krok: 1, ide: .8, kraj: 'ly', v: ['Ja som tu doma.', 'Ici, je suis chez moi.'] },
  mato2: { h: 1.95, a: 'mato_boxes', ide: .9, who: 'mato', leto: 1, v: ['Sťahujem sa.', 'Je déménage.'] },
  veverica: { h: 1.5, a: 'veverica_a', b: 'veverica_b', ide: .9, leto: 1, v: ['Psst, malý spí.', 'Chut, le petit dort.'] },
  pudel: { h: 1.45, a: 'pudel_a', ide: 2.3, leto: 1, v: ['Meškám!', 'Je suis en retard !'] },
  macka: { h: .6, a: 'macka_ide', ide: .8, v: ['Mňau.', 'Miaou.'] },
  jez: { h: 1.3, a: 'jez_a', b: 'jez_b', leto: 1, v: ['Polievam kvety.', 'J’arrose les fleurs.'] },
  jezci: { h: 1.35, a: 'jezci_a', b: 'jezci_b', leto: 1, v: ['Odfotíte nás, prosím?', 'Vous nous prenez en photo, s’il vous plaît ?'] },
  jezkovia: { h: 1.3, a: 'jezkovia_a', leto: 1, v: ['Asi sme sa stratili.', 'Je crois qu’on s’est perdus.'] },
  mato: { h: 1.95, a: 'mato_idle', b: 'mato_cheer', leto: 1, v: ['Ahoj! Pekné auto!', 'Salut ! Jolie voiture !'] },
  mato3: { h: 1.95, a: 'mato_eat', who: 'mato', leto: 1, v: ['Som hladný ako vlk.', 'J’ai une faim de loup.'] },
  svist: { h: 1.25, a: 'svist_a', b: 'svist_b', leto: 1, v: ['Dnes je pekne!', 'Il fait beau, aujourd’hui !'] },
  jan: { h: 1.4, a: 'jan_talk', leto: 1, v: ['Nemáte orech?', 'Vous n’auriez pas une noix ?'] },
  jelen8: { h: 1.95, a: 'jelen8_b', b: 'jelen8_a', v: ['Za mojich čias tu chodili kone.', 'De mon temps, ici, il y avait des chevaux.'] },
  kozol: { h: 1.25, a: 'kozol_a', b: 'kozol_b', leto: 1, v: ['Kam sa ponáhľate?', 'Vous courez où, comme ça ?'] },
  orol: { h: 1.75, a: 'orol_idle', b: 'orol_talk', v: ['Dávajte pozor na cestu!', 'Faites attention à la route !'] },
  bobor: { h: 1.3, a: 'bobor2_talk', leto: 1, v: ['Toto treba opraviť.', 'Il faut réparer ça.'] },
  vydra: { h: 1.45, a: 'vydra_read', leto: 1, v: ['Čítam výbornú knihu.', 'Je lis un excellent livre.'] },
  babka: { h: 1.2, a: 'babka_a', b: 'babka_b', v: ['Pletiem šál pre vnuka.', 'Je tricote une écharpe pour mon petit-fils.'] },
  mys: { h: 1.1, a: 'mys6_b', leto: 1, v: ['Dnes je tridsať stupňov!', 'Il fait trente degrés, aujourd’hui !'] },
  lisiak: { h: 1.6, a: 'lisiak_a', b: 'lisiak_b', leto: 1, v: ['Pozri, mám balón!', 'Regarde, j’ai un ballon !'] },
  zajace: { h: 1.6, a: 'zajace_a', b: 'zajace_b', leto: 1, v: ['Ideme na zmrzlinu!', 'On va manger une glace !'] },
  kacka: { h: .75, a: 'kacka_talk', leto: 1, v: ['Kde je tu voda?', 'Il y a de l’eau, par ici ?'] },
  bocian: { h: 1.7, a: 'bocian_a', b: 'bocian_b', leto: 1, v: ['Mám pre vás balík.', 'J’ai un colis pour vous.'] },
  matoz: { h: 2.05, a: 'matoz_c1', b: 'matoz_c2', krok: 1, ide: 1.1, zima: 1, v: ['Vybral som ten najkrajší!', 'J’ai choisi le plus beau !'] },
  jezz: { h: 1.35, a: 'jezz_c1', b: 'jezz_c2', krok: 1, ide: .9, zima: 1, v: ['Dobrý večer, susedia!', 'Bonsoir, les voisins !'] },
  veverz: { h: 1.55, a: 'veverz_c1', b: 'veverz_c2', krok: 1, ide: 1.1, zima: 1, v: ['Psst, to sú darčeky pre deti!', 'Chut, ce sont les cadeaux des enfants !'] },
  boborz: { h: 1.5, a: 'boborz_c1', b: 'boborz_c2', krok: 1, ide: 1, zima: 1, v: ['Zase nasnežilo!', 'Il a encore neigé !'], frfle: [['Zase nasnežilo!', 'Il a encore neigé !'], ['Práve som to odhádzal!', 'Je viens juste de déblayer !'], ['A kto to má odpratať? Ja!', 'Et qui doit dégager tout ça ? Moi !'], ['Pozor na moju kopu!', 'Attention à mon tas !']] },
  mikulas: { h: 2.15, a: 'mikulas_c1', b: 'mikulas_c2', krok: 1, ide: .9, zima: 1, v: ['Boli ste dobrí?', 'Vous avez été sages ?'] },
  koledn: { h: 1.75, a: 'koledn_c1', b: 'koledn_c2', krok: 1, ide: 1, zima: 1, v: ['Zaspievame vám koledu?', 'On vous chante un chant de Noël ?'] },
  babkaz: { h: 1.3, a: 'babkaz_c1', b: 'babkaz_c2', krok: 1, ide: .8, zima: 1, v: ['Vezmite si medovník!', 'Prenez donc un pain d’épices !'] },
  medvedik: { h: 1.15, a: 'medvedik_c1', b: 'medvedik_c2', krok: 1, ide: 1.2, zima: 1, v: ['Ideme sa sánkovať!', 'On va faire de la luge !'] },
  mikulas2: { h: 2.15, a: 'mikulas_c1', who: 'mikulas', zima: 1, v: ['Pre každého mám niečo.', 'J’ai quelque chose pour chacun.'] },
  koledn2: { h: 1.75, a: 'koledn_c1', who: 'koledn', zima: 1, v: ['Veselé Vianoce!', 'Joyeux Noël !'] },
  babkaz2: { h: 1.3, a: 'babkaz_c1', who: 'babkaz', zima: 1, v: ['Sú ešte teplé!', 'Ils sont encore chauds !'] },
  medvedik2: { h: 1.15, a: 'medvedik_c1', who: 'medvedik', zima: 1, v: ['Postavíme snehuliaka?', 'On fait un bonhomme de neige ?'] },
};

export async function buildWalkers(W, scene, places, few) {
  const pl = W.K.id === 'ly' ? '_ly' : W.K.franc ? '_fr' : W.K.zima ? '_zima' : ['or', 'tn', 'bo', 'po'].includes(W.K.id) ? '_' + W.K.id : '';
  const [A, tex] = await Promise.all([fetch(`data/chodci${pl}.json`).then((r) => r.json()), new Promise((ok, no) => new THREE.TextureLoader().load(`art/tex/chodci${pl}.webp`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, no))]);
  const city = W.K.mesto, zi = W.K.zima, ok = (d) => !(zi ? d.leto : d.zima) && (!d.kraj || d.kraj.split(' ').includes(W.K.id)), IDU = Object.values(LUDIA).filter((d) => d.ide && ok(d)), MIEST = IDU.filter((d) => d.kraj), STOJA = Object.values(LUDIA).filter((d) => !d.ide && ok(d)); for (const k in LUDIA) LUDIA[k].who ||= k;
  const house = (x, z, m) => W.solids.near(x, z).some((b) => { if (b.bas !== undefined) return false; const c = Math.cos(b.a), s = Math.sin(b.a), u = x - b.x, v = z - b.z; return Math.abs(u * c + v * s) < b.w / 2 + m && Math.abs(v * c - u * s) < b.d / 2 + m; });
  const free = (x, z, m = .55) => !house(x, z, m) && W.water(x, z) < -1.2 && !W.trees.near(x, z).some((t) => Math.hypot(t.x - x, t.z - z) < t.r + .45), gy = W.teren || W.height;
  // --- les trottoirs : des bouts de chemin libres, de chaque cote des rues (au milieu dans les rues pietonnes)
  const runs = [], G = new Map(), C = 40, key = (x, z) => Math.floor(x / C) * 4096 + Math.floor(z / C);
  for (const R of W.D.roads) { if (['most', 'dialnica', 'rychla', 'sluzba', 'polna'].includes(R.k)) continue; for (const q of [-1, 1]) { let run = []; const end = () => { if (run.length > 8) { const n = runs.push(run) - 1; run.forEach(([x, z], i) => { const k = key(x, z); if (!G.has(k)) G.set(k, []); G.get(k).push([n, i]); }); } run = []; }, o = R.k === 'pesia' ? Math.max(.6, R.w / 2 - 1.1) : R.w / 2 + 1.35;
    for (let i = 1; i < R.p.length; i++) { const [x0, z0] = R.p[i - 1], [x1, z1] = R.p[i], L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L * o * q, nz = (x1 - x0) / L * o * q; for (let s = 0; s < L; s += 2.4) { const x = x0 + (x1 - x0) * s / L + nx, z = z0 + (z1 - z0) * s / L + nz, l = run.at(-1); if (l && Math.hypot(l[0] - x, l[1] - z) < 1.4) continue; if (!city && W.town(x, z) < .12 || !free(x, z) || R.k !== 'pesia' && W.road(x, z) > .5) { end(); continue; } if (l && Math.hypot(l[0] - x, l[1] - z) > 5) end(); run.push([x, z]); } } end(); } }
  const pick = (L) => L[Math.random() * L.length | 0], find = (x, z, r0, r1) => { for (let t = 0; t < 14; t++) { const a = Math.random() * 6.283, d = r0 + (r1 - r0) * Math.random(), g = G.get(key(x + Math.cos(a) * d, z + Math.sin(a) * d)); if (!g) continue; const [n, i] = pick(g), p = runs[n][i], e = Math.hypot(p[0] - x, p[1] - z); if (e > r0 * .8 && e < r1 * 1.15) return [n, i]; } return null; };
  const L = [], add = (d, x, z, o = {}) => { const g = { d, x, z, y: gy(x, z), fx: Math.random() < .5 ? 1 : -1, fz: Math.random() - .5, ph: Math.random() * 9, w: Math.random() * 6, sk: 0, ux: 0, uz: 0, grow: 1, ...o }; L.push(g); return g; };
  // --- quelqu'un a qui parler pres de chaque lieu, et des canards sur l'eau
  { let k = 3; for (const p of places) { const near = []; for (const r of runs) for (const [x, z] of r) { const d = Math.hypot(x - p.p[0], z - p.p[1]); if (d < p.r + 14 && d > 4) near.push([d, x, z]); } if (!near.length) for (let i = 0; i < 80 && near.length < 4; i++) { const a = i * 2.4, d = 6 + i * .5, x = p.p[0] + Math.cos(a) * d, z = p.p[1] + Math.sin(a) * d; if (free(x, z, 1) && W.road(x, z) < -.8) near.push([d, x, z]); } near.sort((a, b) => a[0] - b[0]); for (let i = 0, last = null; i < near.length && (!last || last.n < 2); i++) { const [, x, z] = near[i]; if (last && Math.hypot(last.x - x, last.z - z) < 7) continue; add(STOJA[k % STOJA.length], x, z, { fix: 1 }); k += 5; last = { x, z, n: (last?.n || 0) + 1 }; } } }
  if (W.stromcek) { const [X, Z] = W.stromcek; ['mikulas2', 'koledn2', 'babkaz2', 'medvedik2', 'koledn2'].forEach((n, i) => { for (let k = 0; k < 30; k++) { const a = .5 + i * 1.05 + k * .13, r = 8.5 + (i % 2) * 2.5, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; if (free(x, z, .8)) { add(LUDIA[n], x, z, { fix: 1 }); break; } } }); }
  // le monument du marathon, sur sa place : un dessin toujours face a la camera, au premier endroit libre vers le musee
  if (W.D.spec?.urban) { const T = await new Promise((ok) => new THREE.TextureLoader().load('art/tex/ke_maraton.webp', (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));
    for (let i = 0; T && i < 200; i++) { const r = i * .25, a = i * 2.4, x = -184 + Math.cos(a) * r, z = -590 + Math.sin(a) * r; if (W.road(x, z) < -1.5 && free(x, z, 2.5)) { const H = 9; W.boards(T, [[x, gy(x, z) - .1, z, 0, 0, 1, 1, H * T.image.width / T.image.height, H, 1, 0]]); W.trees.add({ x, z, r: 1.5, tree: 1 }, x, z, 2); W.socha = [x, z]; break; } } }
  if (W.D.mosty) { const [u] = [{ h: .85, a: 'kacky_a', who: null }]; for (let i = 0, n = 0; i < 4000 && n < 16; i++) { const x = W.X0 + 60 + Math.random() * (W.X1 - W.X0 - 120), z = W.Z0 + 60 + Math.random() * (W.Z1 - W.Z0 - 120), w = W.water(x, z); if (w > 1.5 && w < 7.5) { add(u, x, z, { fix: 1, plava: 1 }); n++; } } }
  const N = few ? 52 : 96, spawn = (g, x, z, r0, r1) => { const q = find(x, z, r0, r1); if (!q) return false; const [n, i] = q, p = runs[n][i], w = Math.random() < .62; if (L.some((o) => o !== g && !o.off && Math.hypot(o.x - p[0], o.z - p[1]) < 6)) return false; let d; for (let k = 0; k < 6; k++) { d = pick(w ? MIEST.length && Math.random() < .5 ? MIEST : IDU : STOJA); if (!L.some((o) => o !== g && !o.off && o.d.who === d.who && Math.hypot(o.x - p[0], o.z - p[1]) < 60)) break; if (k === 5 && d.who === 'mikulas') return false; } Object.assign(g, { d, x: p[0], z: p[1], y: gy(...p), n, i, s: Math.random() < .5 ? 1 : -1, grow: 0, sk: 0, stop: 0, off: 0 }); return true; };
  const crowd = []; if (runs.length) for (let i = 0; i < N; i++) crowd.push(add(STOJA[0], 0, 0, { off: 1 }));
  const rows = L.map((g) => { const r = A[g.d.a]; return [g.x, g.y, g.z, r[0], r[1], r[2], r[3], 1, 1, 1, 0]; }), mesh = W.boards(tex, rows), at = mesh.geometry.attributes, right = new THREE.Vector3(); for (const k of ['aP', 'aU', 'aS']) at[k].setUsage(THREE.DynamicDrawUsage);
  let started = false, sayer = null; const v2 = { sees: 0 };
  /** Fait vivre tout le monde ; renvoie qui veut parler (la voiture est arretee a cote) et qui vient de sauter. */
  function update(dt, car, cam, t) {
    let talk = null, jump = null, best = 7; right.setFromMatrixColumn(cam.matrixWorld, 0); const s = Math.sin(car.yaw), c = Math.cos(car.yaw), sp = car.v, S = Math.sign(sp) || 1, up = W.na;
    if (!started && runs.length) { started = true; for (const g of crowd) { g.off = spawn(g, car.x, car.z, 12, 125) ? 0 : 1; g.grow = 1; }
      const b = !zi && crowd[0]; if (b && (spawn(b, car.x, car.z, 10, 30) || spawn(b, car.x, car.z, 6, 125))) { b.d = LUDIA.bobor; b.fix = 1; b.grow = 1; } /* l'été aussi, chaque monde a son castor employé municipal, posté près du départ */ }
    L.forEach((g, k) => { let dx = g.x - car.x, dz = g.z - car.z, D = Math.hypot(dx, dz); const d = g.d;
      if (!g.fix && !g.host && (g.off || D > 140)) { if (Math.random() < .12) g.off = spawn(g, car.x + s * sp * 2.5, car.z + c * sp * 2.5, 75, 125) ? 0 : 1; if (g.off) { at.aS.setX(k, 0); return; } dx = g.x - car.x; dz = g.z - car.z; D = Math.hypot(dx, dz); }
      if (D > 260) { at.aP.setXYZ(k, g.x, g.y, g.z); return; }
      g.grow = Math.min(1, g.grow + dt * 2.5); let b = 0, bob = 0;
      if (D < 26 && !up && !g.plava && Math.abs(car.y - g.y) < 3) { const f = (dx * s + dz * c) * S, l = dx * c - dz * s, a = Math.abs(sp); if (g.sk <= 0 && a > 2 && f > -1.5 && f < 3 + a * .95 && Math.abs(l) < (g.host ? 1.7 : 2.5)) { const q = Math.sign(l) || 1; g.sk = .55; g.ux = c * q; g.uz = -s * q; if (D < 14) jump = g; } if (D < 2) { const m = (2 - D) / (D || 1); g.x += dx * m; g.z += dz * m; } }
      if (g.sk > 0) { g.sk -= dt; const x = g.x + g.ux * 5.6 * dt, z = g.z + g.uz * 5.6 * dt; if (!house(x, z, .3)) { g.x = x; g.z = z; } bob = Math.sin(clamp(1 - g.sk / .55, 0, 1) * Math.PI) * .75; g.back = 2.2; b = 2; g.fx = car.x - g.x; g.fz = car.z - g.z; }
      else if (g.host) { const h = g.host, ex = h.x - g.x, ez = h.z - g.z, e = Math.hypot(ex, ez);
        // en route : on y va d'un pas regulier ; arrive : on ne repart que si la place a vraiment bouge. Ceux qui suivent regardent devant eux
        if (g.ide ? e < .25 : e > (h.beh ? 1.3 : .8)) g.ide = !g.ide; const cil = g.ide ? h.v * Math.min(1, .3 + e / 3) : 0; g.vv = (g.vv || 0) + (cil - (g.vv || 0)) * Math.min(1, dt * 4); if (g.ide) { const st = Math.min(e, g.vv * dt); if (e > .01) { g.x += ex / e * st; g.z += ez / e * st; } if (h.beh) { g.fx = s; g.fz = c; } else { g.fx = ex; g.fz = ez; } g.ph += dt * (4 + g.vv * .9); bob = Math.abs(Math.sin(g.ph)) * .09; b = d.krok || d.b ? Math.sin(g.ph) < 0 : 0; }
        else { g.fx = car.x - g.x; g.fz = car.z - g.z; g.hop = (g.hop ?? Math.random() * 3) - dt; if (g.hop < -.8) g.hop = 2.5 + Math.random() * 4; if (g.hop < 0) bob = Math.abs(Math.sin(g.hop / .4 * Math.PI)) * h.skok; b = 0; } }
      else if (d.ide && !g.fix) { const near = D < 7 && Math.abs(sp) < 1.5; if (g.back > 0) g.back -= dt; g.stop = near ? .6 : (g.stop || 0) - dt; if (g.stop > 0 || g.back > 0) { b = 2; g.fx = car.x - g.x; g.fz = car.z - g.z; } else { const R = runs[g.n]; let p = R[g.i + g.s]; if (!p) { g.s *= -1; p = R[g.i + g.s]; } const ex = p[0] - g.x, ez = p[1] - g.z, e = Math.hypot(ex, ez), st = d.ide * dt; if (e <= st + .15) g.i += g.s; if (e > .01) { g.x += ex / e * Math.min(e, st); g.z += ez / e * Math.min(e, st); g.fx = ex; g.fz = ez; } g.ph += dt * d.ide * 4.2; bob = Math.abs(Math.sin(g.ph)) * .05 * d.h; if (d.krok) b = Math.sin(g.ph) < 0; } }
      else if (g.plava) { bob = Math.sin(t * 1.4 + g.ph) * .05; g.x += Math.sin(t * .05 + g.ph) * dt * .3; } else { g.w -= dt; if (g.w < 0) g.w = 3 + Math.random() * 4; b = g.w < 1.4 || D < 8; if (D < 12) { g.fx = car.x - g.x; g.fz = car.z - g.z; } bob = 0; }
      if (D < best && Math.abs(sp) < 1.2 && d.v && !up) { best = D; talk = g; }
      { const q = (g.fx * right.x + g.fz * right.z) / (Math.hypot(g.fx, g.fz) || 1); if (g.fl === undefined || Math.abs(q) > .22) g.fl = q < 0; } g.y = gy(g.x, g.z); const r = A[b === 2 ? d.s || (d.krok ? d.a : d.b || d.a) : b && d.b || d.a], fl = g.fl, h = d.h * g.grow, big = A[d.a], k2 = r[4] / big[4]; at.aP.setXYZ(k, g.x, g.y + bob - .03, g.z); at.aU.setXYZW(k, fl ? r[2] : r[0], r[1], fl ? r[0] : r[2], r[3]); at.aS.setXYZW(k, h * k2 * r[5] / r[4], h * k2, 1, 0); });
    at.aP.needsUpdate = at.aU.needsUpdate = at.aS.needsUpdate = true; return { talk, jump };
  }
  return { update, L, runs, crowd, free, LUDIA, n: L.length, line: (g) => ['ch_' + g.d.who, ...(g.d.frfle ? g.d.frfle[(g.frf = (g.frf ?? -1) + 1) % g.d.frfle.length] : g.d.v)], ow: (g) => ['ch_' + g.d.who, 'Hej, pozor!', 'Hé, attention !'] };
}
