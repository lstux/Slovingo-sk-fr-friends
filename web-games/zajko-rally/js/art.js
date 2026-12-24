// Les images. Chaque planche est une grille 4 x 2 (cases 512 x 341) ; tant que l'image peinte n'est pas la
// (chemin ajoute a PAINTED), un dessin provisoire est trace ici.
import { SKETCH, skyline } from './docasne.js?v=26';
export const PAINTED = { ba_miesta: 'art/ba/ba_miesta.webp?h=f4ad9cca', ba_okolie: 'art/ba/ba_okolie.webp?h=0e9cdf01', panorama_ba_a: 'art/ba/panorama_ba_a.webp?h=def8138d', panorama_ba_b: 'art/ba/panorama_ba_b.webp?h=26ab127d', bo_miesta: 'art/bo/bo_miesta.webp?h=09a03e81', bo_okolie: 'art/bo/bo_okolie.webp?h=6fc2c574', panorama_bo_a: 'art/bo/panorama_bo_a.webp?h=26223490', panorama_bo_b: 'art/bo/panorama_bo_b.webp?h=af726626', doplnky: 'art/dielna/doplnky.webp?h=efaefb37', garaz: 'art/dielna/garaz.webp?h=eda0cb72', marek: 'art/dielna/marek.webp?h=8130a6dd', tovar_a: 'art/dielna/tovar_a.webp?h=97ed42c7', tovar_b: 'art/dielna/tovar_b.webp?h=87d8ecdc', ke_miesta: 'art/ke/ke_miesta.webp?h=a8dd72c7', ke_okolie: 'art/ke/ke_okolie.webp?h=40b574ee', panorama_ke_a: 'art/ke/panorama_ke_a.webp?h=c2c15699', panorama_ke_b: 'art/ke/panorama_ke_b.webp?h=2a4607cd', or_miesta: 'art/or/or_miesta.webp?h=18a55986', or_okolie: 'art/or/or_okolie.webp?h=638223b5', panorama_or_a: 'art/or/panorama_or_a.webp?h=24e4a35f', panorama_or_b: 'art/or/panorama_or_b.webp?h=ada5af1c', panorama_po_a: 'art/po/panorama_po_a.webp?h=ac7baeb5', panorama_po_b: 'art/po/panorama_po_b.webp?h=9a558ee2', po_miesta: 'art/po/po_miesta.webp?h=168a7098', po_okolie: 'art/po/po_okolie.webp?h=52f9bb9b', panorama_sp_a: 'art/sp/panorama_sp_a.webp?h=94e6d424', panorama_sp_b: 'art/sp/panorama_sp_b.webp?h=0a3a94a4', sp_miesta: 'art/sp/sp_miesta.webp?h=60322462', sp_okolie: 'art/sp/sp_okolie.webp?h=8eefcb22', auto: 'art/tatry/auto.webp?h=d71dfc45', divaci: 'art/tatry/divaci.webp?h=9ffd8b24', efekty: 'art/tatry/efekty.webp?h=beff2e55', kopilot: 'art/tatry/kopilot.webp?h=395388be', krajnica: 'art/tatry/krajnica.webp?h=821e6249', miesta: 'art/tatry/miesta.webp?h=cfa48987', okraj: 'art/tatry/okraj.webp?h=072e05b9', panorama_juh: 'art/tatry/panorama_juh.webp?h=3bdd3eed', panorama_sever: 'art/tatry/panorama_sever.webp?h=4337d8e0', pilot: 'art/tatry/pilot.webp?h=10bc571a', smyk: 'art/tatry/smyk.webp?h=9ea88125', stromy: 'art/tatry/stromy.webp?h=94c7a7a6', titul: 'art/tatry/titul.webp?h=1098d1eb' };   // ecrit par tools/import_rally.py
export const SHEETS = {
  stromy: ['smrek_a', 'smrek_b', 'smrek_c', 'kosodrevina', 'suchy', 'jarabina', 'balvan', 'kvety'],
  miesta: ['patria', 'mostiky', 'hagy', 'grandhotel', 'elektricka', 'lanovka', 'kabinka', 'praha'],
  krajnica: ['rozcestnik', 'chata', 'zvodidlo', 'tyc', 'slama', 'sipka_l', 'sipka_p', 'lavicka'],
  divaci: ['kamzik', 'medved', 'svist', 'turisti', 'babka', 'orol', 'diviak', 'deti'],
  okraj: ['stlpik', 'trava_a', 'trava_b', 'kamene', 'plot', 'krik', 'patnik', 'bodliak'],
  smyk: ['l25', 'l55', 'p25', 'p55', 'skok', 'dopad', 'plyn', 'listie'],
  efekty: ['prach_a', 'prach_b', 'prach_c', 'prach_d', 'strk', 'trava_let', 'iskry', 'listy'],
  // une planche de lieux et une planche d'alentours par speciale
  ba_miesta: ['modry', 'reduta', 'michalska', 'martin', 'bahrad', 'ufo', 'parnik', 'devin'],
  ba_okolie: ['ba_domy', 'ba_palace', 'ba_zabradlie', 'lipa', 'topol', 'vrba', 'ba_lampa', 'ba_elektricka'],
  bo_miesta: ['kolonada', 'barlolamac', 'synagoga', 'tnveza', 'tnhrad', 'uhrovec', 'lipamat', 'bojnice'],
  bo_okolie: ['dedina', 'slnecnice', 'kukurica', 'buk', 'jablon', 'stoh', 'kaplnka', 'bocian'],
  or_miesta: ['istebne', 'orhrad', 'plt', 'podbiel', 'tvrdosin', 'slanica', 'vlacik', 'zuberec'],
  or_okolie: ['drevenice', 'breza', 'papradie', 'ostrva', 'ovce', 'salas', 'baca', 'dazdnik'],
  sp_miesta: ['brana', 'radnica', 'jakubveza', 'marianska', 'kapitula', 'sphrad', 'drevenik', 'zehra'],
  sp_okolie: ['lev_domy', 'psenica', 'mak', 'hruska', 'bozia', 'kombajn', 'sysle', 'kravy'],
  ke_miesta: ['jahodna', 'vyhliadka', 'jakab', 'immaculata', 'divadlo', 'urban', 'dom', 'michal'],
  ke_okolie: ['ke_domy', 'ke_palace', 'ke_lampa', 'ke_elektricka', 'gastan', 'dub_jesen', 'fontana', 'kaviaren'],
  po_miesta: ['solivar', 'kapusany', 'sarishrad', 'kalvaria', 'rakoci', 'neptun', 'gkat', 'mikulas'],
  po_okolie: ['po_domy', 'po_lampa', 'ohnostroj', 'stanok', 'babka_noc', 'divaci_noc', 'macka', 'sova'],
  doplnky: ['x_box', 'x_doska', 'x_lyze', 'x_vlajky', 'x_lopticka', 'x_chladnicka', 'x_zemiaky', 'x_nalepka'],
  auto: ['rovno', 'vlavo', 'smyk_l', 'vpravo', 'smyk_p', 'brzda', 'naraz', 'vyhra'],
};
export const WHERE = {}; for (const s in SHEETS) SHEETS[s].forEach((n, i) => { WHERE[n] = [s, i % 4, i >> 2]; });
export const CW = 512, CH = 341;

const poly = (c, pts, fill, stroke) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.stroke(); } };
const rect = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); };
const ell = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, 7); c.fillStyle = f; c.fill(); c.stroke(); };
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#1d2420';
function spruce(c, w, h, dark, light, seed) {
  rect(c, -8, -h * .12, 16, h * .12, '#6b4a30');
  for (let i = 0; i < 6; i++) {
    const y0 = -h * (.08 + i * .145), ww = w * (1 - i / 6.6) / 2, y1 = y0 - h * .27, pts = [[0, Math.max(-h, y1)]];
    for (let j = 0; j <= 6; j++) pts.push([ww - ww * 2 * j / 6, y0 + (j % 2 ? -h * .035 : h * .012) + rnd(seed + i * 7 + j) * 5]);
    poly(c, pts, i % 2 ? dark : light, INK);
  }
}
function house(c, w, h, wall, roof, floors, cols) {
  rect(c, -w / 2, -h, w, h, wall);
  poly(c, [[-w / 2 - 12, -h], [-w / 2 + 26, -h - 46], [w / 2 - 26, -h - 46], [w / 2 + 12, -h]], roof, INK);
  for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) rect(c, -w / 2 + (i + .3) * w / cols, -h + 14 + f * (h - 18) / floors, w / cols * .4, (h - 18) / floors * .55, '#bfe0ea');
}
function head(c, x, y, r, fur, kind, hat) {   // tete vue de dos
  c.lineWidth = 3;
  if (kind === 'hare') { ell(c, x - r * .42, y - r * 1.75, r * .24, r * 1.05, fur, -.12); ell(c, x + r * .42, y - r * 1.75, r * .24, r * 1.05, fur, .12); }
  else { poly(c, [[x - r * .95, y - r * .35], [x - r * .72, y - r * 1.45], [x - r * .1, y - r * .8]], fur, INK); poly(c, [[x + r * .95, y - r * .35], [x + r * .72, y - r * 1.45], [x + r * .1, y - r * .8]], fur, INK); }
  ell(c, x, y, r, r * .95, fur);
  if (hat) { c.beginPath(); c.arc(x, y - 2, r * 1.03, Math.PI, 0); c.closePath(); c.fillStyle = hat; c.fill(); c.stroke(); }
}
function car(c, yaw, o = {}) {   // le cabriolet bleu du cours, de dos ; yaw > 0 : le nez part a gauche
  c.lineWidth = 4; const sx = yaw * 46, W = 118, side = Math.abs(yaw) * 70, dir = Math.sign(yaw);
  if (o.tilt) c.rotate(o.tilt);
  if (side) poly(c, [[dir * -W, -34], [dir * (-W - side), -44], [dir * (-W - side), -96], [dir * -W, -112]], '#4a8fb2', INK);
  for (const x of [-92, 92]) rect(c, x - 20 - sx * .1, -40, 40, 40, '#22262a');
  if (side) rect(c, dir * (-W - side * .75) - 14, -44, 26, 36, '#22262a');
  const hs = [[-46 + sx * 1.1, -168, 27, '#ef7a26', 'fox'], [48 + sx * 1.1, -166, 26, '#a5866a', 'hare']], kids = [[-44 + sx * .4, -138, 20, '#ef7a26', 'fox', '#d23a2c'], [40 + sx * .4, -136, 19, '#cfa878', 'hare']];
  poly(c, [[-76 + sx * 1.6, -150], [76 + sx * 1.6, -150], [70 + sx * 1.8, -196], [-70 + sx * 1.8, -196]], '#cfe9f2aa', INK);
  hs.forEach((h) => head(c, ...h)); kids.forEach((h) => head(c, ...h));
  c.beginPath(); c.roundRect(-W, -124, W * 2, 98, 26); c.fillStyle = '#5aa6c9'; c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-W + 10, -136, W * 2 - 20, 28, 14); c.fillStyle = '#e9dcbc'; c.fill(); c.stroke();
  rect(c, -34, -66, 68, 22, '#f4f2ea'); c.beginPath(); c.roundRect(-W - 4, -42, W * 2 + 8, 16, 8); c.fillStyle = '#cfd5d8'; c.fill(); c.stroke();
  for (const x of [-94, 94]) ell(c, x, -82, 14, 18, o.brake ? '#ff3b2b' : '#c0392b');
}
const DRAW = {
  smrek_a: (c) => spruce(c, 210, 325, '#2f5f45', '#3c7352', 1), smrek_b: (c) => spruce(c, 170, 330, '#2a5640', '#386b4d', 9), smrek_c: (c) => spruce(c, 190, 230, '#467f52', '#5b9560', 5),
  kosodrevina: (c) => { for (let i = 0; i < 9; i++) ell(c, -170 + i * 42, -50 - rnd(i) * 50, 58, 46, i % 2 ? '#3f7048' : '#4f8353'); },
  suchy: (c) => { c.lineWidth = 12; c.strokeStyle = '#8b8378'; c.beginPath(); c.moveTo(0, 0); c.lineTo(6, -310); for (let i = 0; i < 7; i++) { const y = -80 - i * 32; c.moveTo(3, y); c.lineTo((i % 2 ? 1 : -1) * (60 - i * 5), y - 26); } c.stroke(); },
  jarabina: (c) => { rect(c, -9, -130, 18, 130, '#7b6250'); for (let i = 0; i < 9; i++) ell(c, -80 + rnd(i) * 160, -150 - rnd(i + 20) * 130, 56, 46, i % 2 ? '#6d9a45' : '#82ad50'); for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(-95 + rnd(i + 3) * 190, -130 - rnd(i + 50) * 160, 8, 0, 7); c.fillStyle = '#d8402c'; c.fill(); } },
  balvan: (c) => { poly(c, [[-170, 0], [-190, -70], [-110, -150], [20, -185], [130, -140], [185, -60], [170, 0]], '#9aa09c', INK); poly(c, [[-110, -150], [20, -185], [40, -90], [-70, -70]], '#b7bcb6', INK); },
  kvety: (c) => { for (let i = 0; i < 46; i++) { const x = -220 + rnd(i) * 440, h = 60 + rnd(i + 9) * 90; c.strokeStyle = '#5b8a3c'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6, -h); c.stroke(); c.beginPath(); c.ellipse(x + 6, -h, 9, 26, 0, 0, 7); c.fillStyle = i % 3 ? '#c55fa6' : '#f3efe0'; c.fill(); } },
  patria: (c) => { poly(c, [[-215, 0], [30, -320], [215, 0]], '#6f4a35', INK); for (let r = 0; r < 9; r++) { const y = -20 - r * 32, l = -215 + (r + .6) * 24, q = 215 - (r + .6) * 19; for (let x = l; x < q - 20; x += 30) rect(c, x, y - 18, 20, 16, '#e8c27a'); } },
  mostiky: (c) => { for (const [x, h] of [[-90, 300], [60, 220]]) { rect(c, x - 9, -h, 18, h, '#c9cdd0'); rect(c, x - 26, -h - 20, 60, 24, '#e5e8ea'); c.lineWidth = 11; c.strokeStyle = '#dfe4e7'; c.beginPath(); c.moveTo(x + 20, -h + 6); c.quadraticCurveTo(x + 60, -h * .35, x + 170, -h * .22); c.stroke(); c.lineWidth = 4; c.strokeStyle = INK; } },
  hagy: (c) => { for (const [w, h] of [[490, 90], [360, 130], [210, 170]]) { rect(c, -w / 2, -h, w, h, '#f6f6f2'); for (let y = 16; y < h - 10; y += 30) rect(c, -w / 2 + 8, -h + y, w - 16, 13, '#7fa3b5'); } },
  grandhotel: (c) => { house(c, 440, 200, '#f3dd8e', '#5a5f66', 4, 11); rect(c, -200, -270, 110, 270, '#f3dd8e'); poly(c, [[-215, -262], [-145, -336], [-75, -262]], '#8a3a2c', INK); for (const x of [40, 170]) { rect(c, x - 26, -270, 52, 70, '#8a3a2c'); poly(c, [[x - 34, -268], [x, -330], [x + 34, -268]], '#5a5f66', INK); } },
  elektricka: (c) => { c.beginPath(); c.roundRect(-245, -120, 490, 100, 18); c.fillStyle = '#d6322a'; c.fill(); c.stroke(); rect(c, -240, -100, 480, 40, '#f4f1e8'); for (let i = 0; i < 9; i++) rect(c, -225 + i * 52, -98, 36, 34, '#4d6f80'); for (const x of [-190, -130, 130, 190]) ell(c, x, -14, 15, 14, '#333'); },
  lanovka: (c) => { house(c, 260, 120, '#e8e3d6', '#7c5a3c', 1, 4); rect(c, 130, -90, 110, 70, '#e0402f'); rect(c, 140, -80, 90, 30, '#cfe6ee'); },
  kabinka: (c) => { c.beginPath(); c.moveTo(-250, -330); c.lineTo(250, -290); c.stroke(); rect(c, -6, -312, 12, 60, '#777'); rect(c, -70, -252, 140, 150, '#d92f27'); rect(c, -58, -236, 116, 62, '#cfe6ee'); },
  praha: (c) => { house(c, 460, 190, '#e2c766', '#d5352b', 4, 12); for (const x of [-180, 0, 180]) { rect(c, x - 32, -260, 64, 260, '#ead27a'); poly(c, [[x - 44, -260], [x, -325], [x + 44, -260]], '#d5352b', INK); } },
  rozcestnik: (c) => { rect(c, -9, -310, 18, 310, '#8a6a48'); for (let i = 0; i < 4; i++) poly(c, [[-120, -296 + i * 48], [90, -296 + i * 48], [122, -277 + i * 48], [90, -258 + i * 48], [-120, -258 + i * 48]].map(([x, y]) => [i % 2 ? -x : x, y]), '#f2c832', INK); },
  chata: (c) => { rect(c, -190, -130, 380, 130, '#8a5a36'); for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-190, -i * 22); c.lineTo(190, -i * 22); c.stroke(); } poly(c, [[-225, -122], [0, -300], [225, -122]], '#5d4634', INK); rect(c, -130, -95, 60, 50, '#f5d98a'); rect(c, 70, -95, 60, 50, '#f5d98a'); rect(c, -28, -100, 56, 100, '#4b3222'); },
  zvodidlo: (c) => { for (const x of [-200, 0, 200]) rect(c, x - 8, -100, 16, 100, '#8d959a'); rect(c, -250, -104, 500, 40, '#cdd4d8'); rect(c, -250, -90, 500, 10, '#a9b2b7'); },
  tyc: (c) => { for (let i = 0; i < 6; i++) rect(c, -11, -310 + i * 52, 22, 52, i % 2 ? '#f5f1e6' : '#d8372b'); },
  slama: (c) => { ell(c, -30, -110, 120, 108, '#e2bd5c'); ell(c, 60, -110, 104, 108, '#efcf78'); ell(c, 60, -110, 50, 52, '#dcb450'); },
  sipka_l: (c) => { for (const x of [-120, 120]) rect(c, x, -110, 14, 110, '#777'); rect(c, -220, -290, 440, 190, '#d8372b'); for (let i = 0; i < 3; i++) poly(c, [[-40 + i * 130 - 90, -280], [-100 + i * 130 - 90, -195], [-40 + i * 130 - 90, -110], [10 + i * 130 - 90, -110], [-50 + i * 130 - 90, -195], [10 + i * 130 - 90, -280]], '#fff'); },
  sipka_p: (c) => { c.scale(-1, 1); DRAW.sipka_l(c); },
  lavicka: (c) => { rect(c, -170, -90, 340, 20, '#a8733f'); rect(c, -170, -150, 340, 20, '#a8733f'); rect(c, -170, -185, 340, 20, '#a8733f'); for (const x of [-140, 120]) rect(c, x, -190, 18, 190, '#6b4a30'); },
};
function animal(c, fur, belly, scarf, ears) { ell(c, 0, -95, 62, 95, fur); ell(c, 0, -85, 36, 66, belly); ell(c, 0, -215, 54, 50, fur); for (const x of [-20, 20]) { c.beginPath(); c.arc(x, -220, 6, 0, 7); c.fillStyle = INK; c.fill(); } ears(c); rect(c, -44, -172, 88, 18, scarf); c.lineWidth = 7; c.beginPath(); c.moveTo(56, -130); c.lineTo(120, -260); c.stroke(); poly(c, [[120, -320], [200, -300], [120, -262]], '#fff', INK); poly(c, [[120, -300], [200, -300], [120, -262]], '#2b57a8', INK); c.lineWidth = 4; }
const round = (c) => { ell(c, -40, -258, 18, 18, '#6a4a34'); ell(c, 40, -258, 18, 18, '#6a4a34'); };
DRAW.kamzik = (c) => animal(c, '#a8763f', '#e6cfa6', '#d8372b', (q) => { q.lineWidth = 9; for (const x of [-16, 16]) { q.beginPath(); q.moveTo(x, -260); q.quadraticCurveTo(x, -318, x - 26, -308); q.stroke(); } q.lineWidth = 4; });
DRAW.medved = (c) => animal(c, '#7a5236', '#b88b62', '#2b8a4b', round); DRAW.svist = (c) => animal(c, '#a88a62', '#e2cfa8', '#e0a52c', round); DRAW.turisti = (c) => animal(c, '#4f7fb5', '#e8c6a2', '#d8372b', () => {});
DRAW.babka = (c) => animal(c, '#8c4a6e', '#f0ddc0', '#fff', round); DRAW.orol = (c) => animal(c, '#5f4632', '#d8b98a', '#3f6b3a', (q) => rect(q, -60, -266, 120, 14, '#5b6b3a')); DRAW.diviak = (c) => animal(c, '#5c4032', '#8fbf2f', '#d8372b', round); DRAW.deti = (c) => animal(c, '#e0c090', '#f3d84a', '#4a90c0', round);
const blades = (c, n, w, h, cols) => { for (let i = 0; i < n; i++) { const x = (rnd(i * 3 + n) - .5) * w, t = (rnd(i + 40) - .5) * 90, y = -h * (.55 + rnd(i + 9) * .45); poly(c, [[x - 11, 0], [x + t, y], [x + 11, 0]], cols[i % cols.length]); } };
DRAW.stlpik = (c) => { poly(c, [[-26, 0], [-26, -300], [26, -322], [26, 0]], '#f7f5ee', INK); poly(c, [[-26, -210], [26, -240], [26, -290], [-26, -262]], '#22262a'); rect(c, -9, -270, 18, 34, '#f08a24'); };
DRAW.trava_a = (c) => blades(c, 26, 330, 260, ['#5f8f3e', '#7fae4c', '#96bf5a']); DRAW.trava_b = (c) => blades(c, 34, 440, 170, ['#a8a552', '#88a64a', '#c2b566']);
DRAW.kamene = (c) => { ell(c, -90, -40, 90, 46, '#a3a8a4'); ell(c, 50, -58, 110, 62, '#b9beb8'); ell(c, 150, -26, 56, 28, '#8f9591'); };
DRAW.plot = (c) => { for (const x of [-170, 85]) rect(c, x - 15, -250, 30, 250, '#8b6842'); for (const y of [-215, -120]) rect(c, -262, y, 524, 34, '#b08a58'); };
DRAW.krik = (c) => { for (let i = 0; i < 7; i++) ell(c, -130 + i * 44, -70 - rnd(i + 4) * 70, 72, 62, i % 2 ? '#5b8a45' : '#719f52'); };
DRAW.patnik = (c) => { c.beginPath(); c.roundRect(-70, -230, 140, 230, [70, 70, 0, 0]); c.fillStyle = '#d9d6ca'; c.fill(); c.stroke(); rect(c, -70, -70, 140, 26, '#c8322a'); };
DRAW.bodliak = (c) => { blades(c, 12, 200, 150, ['#5f8f3e', '#7fae4c']); for (const [x, y] of [[-60, -230], [10, -290], [80, -210]]) { rect(c, x - 4, y, 8, -y, '#5f8f3e'); ell(c, x, y, 30, 26, '#8a5bb0'); } };
DRAW.l25 = (c) => car(c, .72); DRAW.l55 = (c) => car(c, 1.35, { tilt: .05 }); DRAW.p25 = (c) => car(c, -.72); DRAW.p55 = (c) => car(c, -1.35, { tilt: -.05 });
DRAW.skok = (c) => { c.translate(0, -26); car(c, 0); }; DRAW.dopad = (c) => { c.scale(1.05, .9); car(c, 0); }; DRAW.plyn = (c) => car(c, 0); DRAW.listie = (c) => { car(c, .1); for (let i = 0; i < 12; i++) ell(c, -110 + i * 20, -130 - rnd(i) * 110, 13, 8, i % 2 ? '#5b8a45' : '#3f6d50', i); };
const cloud = (c, r, n, col) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28; c.beginPath(); c.arc(Math.cos(a) * r * .55, -170 + Math.sin(a) * r * .5, r * (.42 + rnd(i + n) * .18), 0, 7); c.fillStyle = col; c.fill(); } c.beginPath(); c.arc(0, -170, r * .6, 0, 7); c.fill(); };
DRAW.prach_a = (c) => cloud(c, 60, 5, '#e6d3ab'); DRAW.prach_b = (c) => cloud(c, 95, 7, '#e6d6b4'); DRAW.prach_c = (c) => cloud(c, 130, 8, '#ebdfc4'); DRAW.prach_d = (c) => { for (const x of [-90, 0, 95]) { c.save(); c.translate(x, (x & 1) * 40); cloud(c, 48, 5, '#efe6d2'); c.restore(); } };
const bits = (c, cols, n) => { for (let i = 0; i < n; i++) ell(c, (rnd(i + n) - .5) * 360, -30 - rnd(i * 5 + n) * 270, 8 + rnd(i) * 13, 6 + rnd(i + 2) * 8, cols[i % cols.length], i); };
DRAW.strk = (c) => bits(c, ['#a08c6a', '#8d8a80'], 22); DRAW.trava_let = (c) => bits(c, ['#5f8f3e', '#7a5a38'], 20); DRAW.iskry = (c) => bits(c, ['#ffd35a', '#ff9a2e', '#fff3c0'], 18); DRAW.listy = (c) => bits(c, ['#3f6d50', '#6d9a45'], 18);
DRAW.rovno = (c) => car(c, 0); DRAW.vlavo = (c) => car(c, .45); DRAW.smyk_l = (c) => car(c, 1); DRAW.vpravo = (c) => car(c, -.45); DRAW.smyk_p = (c) => car(c, -1);
DRAW.brzda = (c) => car(c, 0, { brake: 1 }); DRAW.naraz = (c) => { car(c, .3, { tilt: .07 }); for (let i = 0; i < 4; i++) { c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(-90 + i * 60, -262 + (i % 2) * 16, 11, 0, 7); c.fill(); c.stroke(); } }; DRAW.vyhra = (c) => { car(c, 0); c.lineWidth = 12; c.strokeStyle = '#ef7a26'; c.beginPath(); c.moveTo(-70, -160); c.lineTo(-110, -235); c.stroke(); c.strokeStyle = '#a5866a'; c.beginPath(); c.moveTo(74, -160); c.lineTo(116, -235); c.stroke(); };

const load = (src) => new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ko(new Error('image ' + src)); im.src = src; });
export async function loadSheet(name) {
  if (PAINTED[name]) return load(PAINTED[name]);
  const cv = document.createElement('canvas'); cv.width = CW * 4; cv.height = CH * 2; const c = cv.getContext('2d');
  SHEETS[name].forEach((n, i) => {
    c.save(); c.beginPath(); c.rect((i % 4) * CW, (i >> 2) * CH, CW, CH); c.clip();
    c.translate((i % 4 + .5) * CW, ((i >> 2) + 1) * CH - 3); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = INK;
    (DRAW[n] || SKETCH[n] || (() => {}))(c); c.restore();
  });
  return cv;
}

// Panoramas (3:1, demi-tour d'horizon chacun). Horizon au quart bas ; provisoire : la vraie ligne de crete, en simplifie.
const RIDGE = [[0, .1], [.04, .16], [.09, .2], [.13, .3], [.155, .36], [.175, .3], [.22, .22], [.27, .27], [.31, .33], [.345, .3], [.38, .36], [.41, .31], [.45, .35], [.48, .4], [.51, .43], [.54, .37], [.58, .32], [.62, .37], [.66, .38], [.7, .31], [.74, .33], [.78, .37], [.815, .44], [.84, .38], [.865, .4], [.9, .31], [.94, .22], [1, .1]];
const SOUTH = [[0, .1], [.1, .12], [.2, .15], [.3, .19], [.42, .17], [.52, .2], [.63, .24], [.7, .21], [.8, .16], [.9, .12], [1, .1]];
export async function loadPanorama(which, stage) {
  const key = 'panorama_' + which; if (PAINTED[key]) return load(PAINTED[key]);
  if (stage?.sketch) return skyline(stage.sketch, which.slice(-1), 2048, 683);
  const W = 2048, H = 683, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), hz = H * .75;
  const sky = c.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#6fb2e2'); sky.addColorStop(1, '#dcebf0'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffffffcc'; for (let i = 0; i < 9; i++) { const x = rnd(i + 7) * W, y = 60 + rnd(i + 70) * 180; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x + j * 34 - 60, y + (j % 2) * 9, 48, 18, 0, 0, 7); c.fill(); } }
  const R = which === 'sever' ? RIDGE : SOUTH, at = (u) => { let i = 0; while (i < R.length - 2 && R[i + 1][0] < u) i++; const [a, p] = R[i], [b, q] = R[i + 1]; return p + (q - p) * (u - a) / (b - a); };
  const layer = (f, col) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 4) c.lineTo(x, hz - f(x / W, x) * H); c.lineTo(W, H); c.closePath(); c.fillStyle = col; c.fill(); };
  const jag = which === 'sever' ? .022 : .002;
  layer((u, x) => at(u) + (rnd(x >> 3) - .5) * jag * Math.min(1, Math.sin(u * Math.PI) * 4), which === 'sever' ? '#7f95a8' : '#8fb0b8');
  if (which === 'sever') { c.save(); c.globalAlpha = .5; layer((u, x) => at(u) * .86 + (rnd((x >> 4) + 99) - .5) * .05 * Math.min(1, Math.sin(u * Math.PI) * 4), '#5f7990'); c.restore(); }
  layer((u) => .07 + .025 * Math.sin(u * Math.PI * 6) , '#5c8a6a'); layer((u, x) => .025 + .012 * Math.sin(u * Math.PI * 10) + rnd(x >> 2) * .008, '#3f6d50');
  return cv;
}
