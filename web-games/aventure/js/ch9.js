// Zajko Quest v2 « Circuit fermé » : chapitre 9 « Le lac du haut » (Banská Štiavnica, samedi matin).
// Scenes : la ville en escaliers (st_mesto), les deux lacs / tajchy (st_jazera), le bureau sous le toit (st_kancelaria).
// Conception : docs/Jeu-conception-v2.md, section 9. Charge apres ch8.js. Textes slovaques : premiere ecriture, a relire par un natif.
// Grammaire : les boutiques en -áreň, le superlatif naj-, les nombres (annees), le datif (vám), l'imperatif.
(function () {
  const D = globalThis.ZG_DATA, L = globalThis.ZG_LIB;
  const { gab, andrea, box, say, W, H } = L;
  const S = D.scenes;
  const mato = L.mato5, twoPose = L.twoPose5, mk = L.mk5, katka = L.katka5;

  // ------------------------------------------------------------------ personnages, objets, cartes
  Object.assign(D.characters, {
    jan: { name: 'Ján', icon: '🐿️', color: '#d8742a' },
    vydra: { name: 'Doktorka Vydrová', icon: '🦦', color: '#7a6a3a' },
    pekarka: { name: 'Pekárka', icon: '🥖', color: '#a87a4a' },
    kominar: { name: 'Kominár', icon: '🎩', color: '#3a3a44' },
    jezci: { name: 'Turisti', icon: '🦔', color: '#8a6a4a' },
  });
  Object.assign(D.items, {
    orechy: { sk: 'orechy', fr: 'les noix', icon: 'art/item_orechy.png' },
    pravitko: { sk: 'pravítko', fr: 'la règle', icon: 'art/item_pravitko.png' },
    rozok: { sk: 'rožok', fr: 'le petit pain', icon: 'art/item_rozok.png' },
  });
  D.preload = (D.preload || []).concat(['art/st_mesto.webp', 'art/st_jazera.webp', 'art/st_kancelaria.webp', 'art/tajchy_panel.webp',
    'art/holub_a.png', 'art/holub_b.png', 'art/pradlo_a.png', 'art/pradlo_b.png', 'art/trstina_a.png', 'art/trstina_b.png', 'art/kruhy_a.png', 'art/kruhy_b.png',
    'art/jan_climb.png', 'art/item_papier.png', 'art/item_papier_orech.png', 'art/gab_bench.png', 'art/obj_krabica.png', 'art/galeria.png', 'art/kolo2_voda.png']);
  Object.assign(D.board.cards, {
    cesta_jazero: { icon: '🧭', sk: 'Cesta: pri pekárni hore, za lekárňou doľava, okolo cukrárne. Najstaršie jazero.', fr: 'Le chemin : à la boulangerie, en haut ; derrière la pharmacie, à gauche ; autour de la pâtisserie. Le plus vieux lac.' },
    tajch_klesa: { icon: '📉', sk: 'Na tabuli: keď sa otvorí kanál, horné jazero klesá', fr: 'Sur le panneau : quand on ouvre le canal, le lac du haut baisse' },
    koleso3: { icon: '☸️', sk: 'Tretie koleso pustí vodu z horného jazera do štôlne', fr: 'La troisième roue envoie l\'eau du lac du haut dans la galerie' },
    pramen_nula: { icon: '🕳️', sk: 'Pramen: prúd, potom pramienok, potom nič', fr: 'La source : un jet, puis un filet, puis rien' },
    vydra_data: { icon: '📦', sk: 'Dve škatule s meraniami potoka Raj (dôkaz č. 8)', fr: 'Deux boîtes de relevés du ruisseau Raj (pièce n° 8)' },
    trou2: { icon: '🕳️', sk: 'V Raji chýbajú posledné dva roky. Presne tvar zápisníka.', fr: 'Il manque à Raj les deux dernières années. Exactement la forme du carnet.' },
    zapisnik_roky: { icon: '📓', sk: 'Zápisník: Andreine merania za posledné dva roky', fr: 'Le carnet : les mesures d\'Andrea des deux dernières années' },
    vydra_svedok: { icon: '🦦', sk: 'Svedok, čo vie čítať čísla: doktorka Vydrová', fr: 'Une témoin qui sait lire les chiffres : la doctoresse Vydrová' },
  });
  D.board.questions.q_jazero = {
    sk: 'Môže rúra hore vyprázdniť potok dole?', fr: 'Un tuyau, là-haut, peut-il vider un ruisseau, en bas ?',
    pairs: [['tajch_klesa', 'mokrad'], ['koleso3', 'dodak'], ['pramen_nula', 'register_nula']],
    ok: [
      { who: 'vydra', sk: 'Jazero hore je ako mokraď hore: keď sa otvorí kanál, voda odíde.', fr: 'Le lac du haut, c\'est comme le marais du haut : quand on ouvre le canal, l\'eau s\'en va.' },
      { who: 'vydra', sk: 'Koleso a čerpadlá robia to isté. Štyri čerpadlá, dvesto litrov za sekundu.', fr: 'La roue et les pompes font la même chose. Quatre pompes, deux cents litres par seconde.' },
      { who: 'vydra', sk: 'A pramen dole? Prúd, pramienok, nič. Ako váš potok. Otázka „ako?“ je zodpovedaná.', fr: 'Et la source, en bas ? Un jet, un filet, rien. Comme votre ruisseau. La question « comment ? » est fermée.', words: [['pramienok', 'un filet d\'eau']] },
    ],
    ko: [
      { who: 'fox', sk: 'Hmm… To spolu nesúvisí.', fr: 'Hmm… ça n\'a rien à voir.' },
      { who: 'vydra', sk: 'Čo ste videli hore? Čo sa stalo dole? A čo robia čerpadlá?', fr: 'Qu\'avez-vous vu en haut ? Que s\'est-il passé en bas ? Et que font les pompes ?' },
    ],
  };
  D.board.questions.q_trou = {
    sk: 'Čo chýba?', fr: 'Que manque-t-il ?',
    pairs: [['trou2', 'zapisnik_roky'], ['trou2', 'marek_program']],
    ok: [
      { who: 'vydra', sk: 'Dva roky. Presne tie, ktoré Andrea merala. Alebo ktoré prepísal Marek.', fr: 'Deux ans. Exactement ceux qu\'Andrea a mesurés. Ou ceux que Marek a recopiés.' },
      { who: 'vydra', sk: 'Bez toho by povedali: stará nahnevaná vydra a štyria deti.', fr: 'Sans ça, ils diraient : une vieille loutre fâchée et quatre enfants.', words: [['nahnevaný', 'fâché']] },
      { who: 'vydra', sk: 'S tým povedia: čísla. A čísla sa nehnevajú.', fr: 'Avec ça, ils diront : des chiffres. Et les chiffres ne se fâchent pas.' },
    ],
    ko: [
      { who: 'fox', sk: 'Hmm… To spolu nesúvisí.', fr: 'Hmm… ça n\'a rien à voir.' },
      { who: 'vydra', sk: 'Čo chýba v škatuliach? A komu to chýba?', fr: 'Qu\'est-ce qui manque dans les boîtes ? Et à qui ça manque ?' },
    ],
  };

  // ------------------------------------------------------------------ outils
  const JAN = { talk: 345, jump: 269, nuts: 341, wet: 347, climb: 327, reach: 359, sit: 298, point: 341 };
  const VYDRA = { ruler: 347, drop: 349, arms: 350, point: 349, read: 357, book: 355, sad: 322, write: 350 };
  const jan = (x, y, face, base, hh, extra) => mk('jan', 'jan_', JAN, 350, hh || 170, x, y, face, base || 'talk', Object.assign({ abs: true, speed: 260 }, extra || {}));
  const vydra = (x, y, face, base, hh) => mk('vydra', 'vydra_', VYDRA, 350, hh || 190, x, y, face, base || 'arms', { abs: true });
  const gab9 = (x, y) => { const s = gab(x, y); Object.assign(s.poses, { wind: { img: 'art/gab_wind.png', h: 423 }, bench: { img: 'art/gab_bench.png', h: 402 } }); return s; };
  const andrea9 = (x, face, y) => { const s = andrea(x, face, y); Object.assign(s.poses, { breathe: { img: 'art/andrea_breathe.png', h: 484 }, book: { img: 'art/andrea_book.png', h: 481 } }); return s; };
  const mato9 = (x, y, face, pose) => { const s = mato(x, y, face, pose); Object.assign(s.poses, { roll: { img: 'art/mato_roll.png', h: 489 }, wheel: { img: 'art/mato_wheel.png', h: 490 }, boxes: { img: 'art/mato_boxes.png', h: 481 } }); return s; };
  const katka9 = (x, y, face, pose) => { const s = katka(x, y, face, pose || 'type'); Object.assign(s.poses, { dir: { img: 'art/katka_dir.png', h: 403 } }); return s; };
  const people = (x1, x2, x3, x4) => [gab9(x1, 672), andrea9(x2, 1, 664), mato9(x3, 676, 1), katka9(x4, 678, 1, 'type')];
  const rank = (h) => (h.sprite ? 2 : h.top ? 3 : 1);
  const choose = async (g, opts, noFr) => g.choice(opts.map((o) => ({ sk: o, fr: '' })), { noFr: noFr !== false });
  const BACK = { id: 'back', t: 'Späť', x: 1090, y: 664, w: 150, h: 44 };
  const inBtn = (p, b) => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
  const button = (c, b, col) => { c.fillStyle = col || '#3a4a6a'; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#fff'; c.font = '700 20px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const drawImg = (c, E, src, x, y, w, h, a) => { const im = E.img(src); if (!im || !im.naturalWidth) return; if (a != null) c.globalAlpha = a; c.drawImage(im, x, y, w, h || w * im.naturalHeight / im.naturalWidth); c.globalAlpha = 1; };
  // un texte qui tient dans une largeur (les enseignes)
  const fitText = (c, txt, cx, cy, w, font, col) => {
    let sz = 24; c.font = `${font || '700'} ${sz}px system-ui, sans-serif`;
    while (sz > 9 && c.measureText(txt).width > w) { sz -= 1; c.font = `${font || '700'} ${sz}px system-ui, sans-serif`; }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col || '#3a2210'; c.fillText(txt, cx, cy); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  };
  // l'horloge de la ville : l'heure avance avec le chapitre (le train de Bratislava part a midi)
  const clockMin = (g) => 8 * 60 + 40 + 20 * (['route_ok', 'vydra_ok', 'demo_done', 'kanc_done'].filter((f) => g.flag(f)).length);
  const hhmm = (m) => ({ sk: `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, h: Math.floor(m / 60), m: m % 60 });

  // ================================================================== 1. le banc : sept papiers, des noix, l'ordre
  const PAPERS = [
    { id: 'permis', sk: 'Spis: 0 litrov', fr: 'Le dossier : 0 litre' },
    { id: 'register', sk: 'Register: suchý potok', fr: 'Le registre : ruisseau à sec' },
    { id: 'vykop', sk: 'Fotka výkopu', fr: 'La photo de la tranchée' },
    { id: 'web', sk: 'Tie isté čísla', fr: 'Les mêmes chiffres' },
    { id: 'video', sk: 'Video: teplá voda', fr: 'La vidéo : eau chaude' },
    { id: 'dodak', sk: 'Dodací list: 200 l/s', fr: 'Le bon de livraison : 200 l/s' },
    { id: 'merac', sk: 'Merač: 180 l/s', fr: 'Le compteur : 180 l/s' },
  ];
  const ORD = ['prvý', 'druhý', 'tretí', 'štvrtý', 'piaty', 'šiesty', 'siedmy'];
  const ORD_FR = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième'];
  const SHUF = [4, 1, 6, 0, 3, 5, 2];
  const paperRect = (slot) => ({ x: 70 + slot * 168, y: 250, w: 150, h: 130 });
  const benchPanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(10,14,12,.96)'; c.fillRect(0, 0, W, H);
      const bg = E.img('art/st_jazera.webp');
      if (bg && bg.naturalWidth) { c.globalAlpha = 0.55; c.drawImage(bg, 540, 330, 430, 250, 40, 150, 1200, 400); c.globalAlpha = 1; }
      c.fillStyle = '#e8eef8'; c.textAlign = 'center'; c.font = '700 26px system-ui';
      c.fillText(st.phase === 'wind' ? 'Vietor! Zaťaž každý papier orechom.' : `Zoraď dôkazy. Kde je dôkaz číslo ${ORD[st.next]}?`, W / 2, 64);
      if (E.showFr) { c.fillStyle = '#9aa6c0'; c.font = 'italic 17px system-ui'; c.fillText(st.phase === 'wind' ? 'Le vent ! Lestez chaque papier avec une noix.' : `Range les preuves. Où est la preuve ${ORD_FR[st.next]} ?`, W / 2, 92); }
      for (let i = 0; i < 7; i++) {
        const id = SHUF[i], r = paperRect(i), p = PAPERS[id];
        const weighted = st.phase === 'order' || st.weights[id];
        let dx = 0, dy = 0, rot = 0;
        if (!weighted) { dx = Math.sin(E.t * 9 + i * 1.7) * 14; dy = Math.cos(E.t * 7 + i) * 10; rot = Math.sin(E.t * 8 + i) * 0.22; }
        c.save(); c.translate(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy); c.rotate(rot);
        const placed = st.order.indexOf(id);
        c.globalAlpha = placed >= 0 ? 0.45 : 1;
        drawImg(c, E, weighted ? 'art/item_papier_orech.png' : 'art/item_papier.png', -r.w / 2, -r.h / 2, r.w, r.h);
        c.restore(); c.globalAlpha = 1;
        c.fillStyle = '#f2ead8'; c.textAlign = 'center'; c.font = '700 15px system-ui'; c.fillText(p.sk, r.x + r.w / 2, r.y + r.h + 22);
        if (E.showFr) { c.fillStyle = '#9aa6c0'; c.font = 'italic 13px system-ui'; c.fillText(p.fr, r.x + r.w / 2, r.y + r.h + 40); }
        if (placed >= 0) { c.fillStyle = '#ffd84a'; c.font = '900 22px system-ui'; c.fillText(ORD[placed], r.x + r.w / 2, r.y + 18); }
      }
      if (st.msg) { c.fillStyle = '#ffb0a0'; c.font = '700 20px system-ui'; c.textAlign = 'center'; c.fillText(st.msg, W / 2, 560); }
      c.textAlign = 'left';
      button(c, BACK);
    },
    async click(p, st, g) {
      if (inBtn(p, BACK)) return { done: st.phase === 'order' && st.next >= 7 };
      for (let i = 0; i < 7; i++) {
        const r = paperRect(i), id = SHUF[i];
        if (p[0] < r.x || p[0] > r.x + r.w || p[1] < r.y - 20 || p[1] > r.y + r.h + 20) continue;
        if (st.phase === 'wind') {
          if (!st.weights[id]) { st.weights[id] = true; g.sfx('prise'); if (Object.keys(st.weights).length >= 7) { await g.sleep(500); st.phase = 'order'; st.next = 0; st.order = []; } }
          return null;
        }
        if (st.order.includes(id)) return null;
        if (id === st.next) { st.order.push(id); st.next++; st.msg = ''; g.sfx('prise'); if (st.next >= 7) { await g.sleep(700); return { done: true }; } }
        else { st.msg = `Nie. Toto nie je ${ORD[st.next]} dôkaz.`; g.sfx('non'); }
        return null;
      }
      return null;
    },
  };

  // ================================================================== 2. le panneau des tajchy : trois vannes, sans langue
  const VALVES = [{ id: 1, x: 300, y: 395 }, { id: 2, x: 560, y: 330 }, { id: 3, x: 560, y: 455 }];
  const tajchPanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(8,10,16,.96)'; c.fillRect(0, 0, W, H);
      drawImg(c, E, 'art/tajchy_panel.webp', 60, 20, 1160, 652);
      const flow = st.v[1] && st.v[3];
      // lac du haut
      c.save(); c.beginPath(); c.ellipse(300, 220, 160, 70, 0, 0, Math.PI * 2); c.clip();
      c.fillStyle = '#e8dcc0'; c.fillRect(120, 140, 360, 160);
      c.fillStyle = '#4f9bd6'; const top = 290 - 140 * st.level; c.fillRect(120, top, 360, 300 - top + 10);
      c.restore();
      c.strokeStyle = '#3a2a18'; c.lineWidth = 4; c.beginPath(); c.ellipse(300, 220, 160, 70, 0, 0, Math.PI * 2); c.stroke();
      // conduites : lac -> vanne 1 -> (vanne 2 : jardin) / vanne 3 : galerie -> source -> village
      const pipe = (pts, on) => { c.strokeStyle = '#3a2a18'; c.lineWidth = 12; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); c.strokeStyle = on ? '#4f9bd6' : '#cdbf9c'; c.lineWidth = 7; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
      pipe([[300, 290], [300, 395]], st.v[1]);
      pipe([[300, 395], [300, 455], [560, 455], [760, 455], [760, 530]], flow);
      pipe([[300, 395], [440, 330], [560, 330], [700, 330]], st.v[1] && st.v[2]);
      // source et ruisseau
      c.fillStyle = '#3a2a18'; c.beginPath(); c.arc(760, 560, 30, 0, Math.PI * 2); c.fill();
      const sp = st.spring; c.fillStyle = sp > 0.5 ? '#4f9bd6' : sp > 0.05 ? '#8fc0e8' : '#cdbf9c'; c.beginPath(); c.arc(760, 560, 22, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#3a2a18'; c.lineWidth = 8; c.beginPath(); c.moveTo(790, 565); c.lineTo(1040, 565); c.stroke();
      c.strokeStyle = sp > 0.05 ? '#4f9bd6' : '#cdbf9c'; c.lineWidth = 3 + 5 * sp; c.beginPath(); c.moveTo(790, 565); c.lineTo(1040, 565); c.stroke();
      c.font = '44px system-ui'; c.textAlign = 'center'; c.fillText('🏘️', 1090, 575); c.fillText('🌳', 760, 322);
      // vannes
      for (const v of VALVES) {
        const on = st.v[v.id];
        c.fillStyle = on ? '#58b36a' : '#c0504a'; c.beginPath(); c.arc(v.x, v.y, 26, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#2a2018'; c.lineWidth = 4; c.stroke();
        c.fillStyle = '#fff'; c.font = '900 24px system-ui'; c.textBaseline = 'middle'; c.fillText(String(v.id), v.x, v.y + 1); c.textBaseline = 'alphabetic';
      }
      // gouttes qui courent quand l'eau coule
      if (flow) { c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const k = ((E.t * 0.5 + i / 6) % 1); c.beginPath(); c.arc(300 + 460 * k, 455, 4, 0, Math.PI * 2); c.fill(); } }
      c.textAlign = 'left';
      button(c, BACK);
    },
    tick(st, E, dt) {
      const flow = st.v[1] && st.v[3];
      st.level += ((flow ? 0.2 : 1) - st.level) * Math.min(1, dt * 0.7);
      st.spring += ((flow ? 0 : 1) - st.spring) * Math.min(1, dt * 0.5);
      if (st.level < 0.5 && st.spring < 0.3) st.seen = true;
      return null;
    },
    async click(p, st, g) {
      if (inBtn(p, BACK)) return { done: !!st.seen };
      for (const v of VALVES) if (Math.hypot(p[0] - v.x, p[1] - v.y) < 32) { st.v[v.id] = !st.v[v.id]; g.sfx('prise'); }
      return null;
    },
  };

  // ================================================================== 3. les boites : guider Jan (vyssie, nizsie, vlavo, vpravo)
  const STREAMS = ['Studený', 'Raj', 'Hrádok'];
  const YEARS = [2021, 2022, 2023, 2024, 2025];
  const YEARS_SK = { 2021: 'dvetisícdvadsaťjeden', 2022: 'dvetisícdvadsaťdva', 2023: 'dvetisícdvadsaťtri', 2025: 'dvetisícdvadsaťpäť' };
  const YEARS_FR = { 2021: '2021', 2022: '2022', 2023: '2023', 2025: '2025' };
  const GX = (cc) => 430 + cc * 190, GY = (rr) => 160 + rr * 92;
  const DIRS = [{ id: 'up', t: 'vyššie', fr: 'plus haut', x: 90, y: 560 }, { id: 'down', t: 'nižšie', fr: 'plus bas', x: 90, y: 620 }, { id: 'left', t: 'vľavo', fr: 'à gauche', x: 260, y: 590 }, { id: 'right', t: 'vpravo', fr: 'à droite', x: 430, y: 590 }, { id: 'take', t: 'Zober škatuľu', fr: 'Prends la boîte', x: 640, y: 590 }];
  const dirRect = (d) => ({ x: d.x, y: d.y, w: d.id === 'take' ? 220 : 150, h: 52 });
  const REQS = [{ c: 1, r: 0, y: 2021 }, { c: 1, r: 2, y: 2023 }, { c: 1, r: 4, y: 2025 }];
  const boxPanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(24,16,10,.97)'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8dcc0'; c.textAlign = 'center'; c.font = '700 24px system-ui';
      const rq = REQS[st.req];
      c.fillText(`Katka: „Potrebujeme škatuľu: Raj, ${YEARS_SK[rq.y]}.“`, W / 2, 50);
      if (E.showFr) { c.fillStyle = '#b8a888'; c.font = 'italic 17px system-ui'; c.fillText(`« Il nous faut la boîte : Raj, ${YEARS_FR[rq.y]}. »`, W / 2, 78); }
      for (let cc = 0; cc < 3; cc++) {
        c.fillStyle = '#e8dcc0'; c.font = '700 20px system-ui'; c.fillText(STREAMS[cc], GX(cc) + 70, 128);
        for (let rr = 0; rr < 5; rr++) {
          const x = GX(cc), y = GY(rr);
          const missing = cc === 1 && rr >= 3;
          const taken = st.taken.some((q) => q[0] === cc && q[1] === rr);
          if (missing || taken) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x, y, 140, 74); c.strokeStyle = '#5a4a38'; c.setLineDash([6, 6]); c.strokeRect(x, y, 140, 74); c.setLineDash([]); continue; }
          c.fillStyle = '#b98650'; c.fillRect(x, y, 140, 74); c.strokeStyle = '#4a3018'; c.lineWidth = 3; c.strokeRect(x, y, 140, 74);
          c.fillStyle = '#f0e6cc'; c.fillRect(x + 28, y + 24, 84, 28);
          c.fillStyle = '#3a2210'; c.font = '700 18px system-ui'; c.fillText(String(YEARS[rr]), x + 70, y + 45);
        }
      }
      drawImg(c, E, 'art/jan_climb.png', GX(st.c) - 62, GY(st.r) - 36, 120);
      if (st.msg) { c.fillStyle = '#ffd8a0'; c.font = '700 20px system-ui'; c.fillText(st.msg, W / 2, 536); }
      for (const d of DIRS) {
        const r = dirRect(d); button(c, { t: d.t, x: r.x, y: r.y, w: r.w, h: r.h }, d.id === 'take' ? '#8a5a2a' : '#3a4a6a');
        if (E.showFr) { c.fillStyle = '#b8a888'; c.font = 'italic 13px system-ui'; c.textAlign = 'center'; c.fillText(d.fr, r.x + r.w / 2, r.y + r.h + 16); }
      }
      c.textAlign = 'left';
    },
    async click(p, st, g) {
      for (const d of DIRS) {
        const r = dirRect(d);
        if (!inBtn(p, r)) continue;
        st.msg = '';
        if (d.id === 'up') st.r = Math.max(0, st.r - 1);
        else if (d.id === 'down') st.r = Math.min(4, st.r + 1);
        else if (d.id === 'left') st.c = Math.max(0, st.c - 1);
        else if (d.id === 'right') st.c = Math.min(2, st.c + 1);
        else {
          const rq = REQS[st.req];
          if (st.c !== rq.c || st.r !== rq.r) { st.msg = 'Ján: „Tu to nie je!“'; g.sfx('non'); return null; }
          if (rq.r >= 3) { st.msg = 'Ján: „Prázdno. Tu nič nie je.“'; g.sfx('non'); st.empty = true; await g.sleep(900); return { done: st.taken.length }; }
          st.taken.push([rq.c, rq.r]); g.sfx('prise'); st.req++; st.msg = 'Ján: „Mám ju!“';
          return null;
        }
        g.sfx('prise');
        return null;
      }
      return null;
    },
  };

  // ================================================================== 4. la ville en escaliers
  const loopBack = async (g) => {
    g.fade(0); await g.animate(800, (k) => g.fade(k));
    g.setFlag('loops', (g.flagv('loops') || 0) + 1);
    g.walk('fox', 330, 680);
    await g.animate(500, (k) => g.fade(1 - k));
    const n = g.flagv('loops');
    await say(g, 'narrator', 'Schody sa točia dokola. Gab je zasa pri pekárni.', 'Les escaliers tournent en rond. Gab est de nouveau devant la boulangerie.', [['schody', 'les escaliers']]);
    g.pose('mato', 'roll');
    await say(g, 'mato', n === 1 ? 'Pozrite! Vyšiel som s rožkom!' : 'Ďalší rožok. Pekárka ma už pozná.', n === 1 ? 'Regardez ! J\'en suis ressorti avec un petit pain !' : 'Encore un petit pain. La boulangère me connaît déjà.', [['rožok', 'le petit pain']]);
    g.pose('mato', null);
  };

  S.st_mesto = {
    chapter: 'ch9', title: { sk: 'Banská Štiavnica', fr: 'Banská Štiavnica' }, tint: ['#a8d0f0', '#f4e4b8'],
    bg: 'art/st_mesto.webp', worldW: 2160,
    player: 'fox', floor: [[0, 630], [2160, 630], [2160, 712], [0, 712]], scale: { y0: 630, s0: 0.36, y1: 712, s1: 0.46 },
    sprites: [...people(330, 200, 120, 430), jan(1500, 215, -1, 'jump', 170, { hidden: true }),
      twoPose('jezci', 'jezci_a', 'jezci_b', 1620, 690, 215, { min: 3, max: 6, hold: [1.5, 2.5] }),
      twoPose('pekarka', 'pekarka_a', 'pekarka_b', 160, 650, 200, { min: 3, max: 6, hold: [1.5, 2.5] }, { hidden: true }),
      twoPose('kominar', 'kominar_a', 'kominar_b', 1060, 700, 215, { min: 3, max: 6, hold: [1.5, 2.5] })],
    ambient: [
      { imgs: ['art/pradlo_a.png', 'art/pradlo_b.png'], fps: 1.4, x: 372, y: 268, w: 140 },
      { imgs: ['art/holub_a.png', 'art/holub_b.png'], fps: 0.4, x: 1010, y: 164, w: 54 },
      { imgs: ['art/holub_a.png', 'art/holub_b.png'], fps: 0.3, x: 1570, y: 215, w: 46 },
      { sweep: { area: [0, 0, 2160, 630], period: 20, a: 0.05 } }],
    overlay(c, g, E) {
      c.save();
      fitText(c, 'PEKÁREŇ', 217, 394, 168); fitText(c, 'LEKÁREŇ', 742, 418, 140, '700', '#1f5a3a');
      fitText(c, 'KAVIAREŇ', 1040, 437, 146); fitText(c, 'CUKRÁREŇ', 1552, 446, 170, '700', '#7a2a4a'); fitText(c, 'KNÍHKUPECTVO', 1839, 449, 128, '700', '#f4e4b8');
      // l'horloge : l'heure avance avec le chapitre
      const t = hhmm(clockMin(g)), cx = 2028, cy = 213;
      c.strokeStyle = '#2a1a10'; c.lineCap = 'round';
      c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); const am = (t.m / 60) * Math.PI * 2 - Math.PI / 2; c.lineTo(cx + Math.cos(am) * 21, cy + Math.sin(am) * 21); c.stroke();
      c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); const ah = (((t.h % 12) + t.m / 60) / 12) * Math.PI * 2 - Math.PI / 2; c.lineTo(cx + Math.cos(ah) * 14, cy + Math.sin(ah) * 14); c.stroke();
      c.restore();
    },
    hotspots: [
      { id: 'jan', sprite: 'jan', name: { sk: 'Ján', fr: 'Ján' }, walk: [760, 680],
        async onUse(g) {
          if (!g.flag('jan_calm')) { await janIntro(g); return; }
          if (g.flag('route_ok')) { await say(g, 'jan', 'Hore po schodoch pri cukrárni! Najstaršie jazero je tam!', 'En haut des escaliers, près de la pâtisserie ! Le plus vieux lac est par là !', [['najstarší', 'le plus vieux']]); return; }
          await say(g, 'jan', 'Pri pekárni hore, za lekárňou doľava, okolo cukrárne. Povedal som to?', 'À la boulangerie, en haut ; derrière la pharmacie, à gauche ; autour de la pâtisserie. Je l\'ai dit ?'); } },
      { id: 'pekaren', name: { sk: 'pekáreň', fr: 'la boulangerie' }, poly: box(97, 389, 356, 637), walk: [300, 680],
        look: { sk: 'Pekáreň. Rožky, chlieb, koláče. Vonia aj cez ulicu.', fr: 'La boulangerie. Petits pains, pain, gâteaux. Ça sent bon jusque de l\'autre côté de la rue.', words: [['pekáreň', 'la boulangerie'], ['rožok', 'le petit pain']] },
        async onUse(g) { await waypoint(g, 'pekaren'); } },
      { id: 'lekaren', name: { sk: 'lekáreň', fr: 'la pharmacie' }, poly: box(572, 394, 848, 626), walk: [790, 680],
        async onUse(g) { await waypoint(g, 'lekaren'); } },
      { id: 'kaviaren', name: { sk: 'kaviareň', fr: 'le café' }, poly: box(853, 416, 1210, 632), walk: [1030, 690],
        async onUse(g) { await wrongShop(g, 'Kaviareň. Káva je dobrá, ale Ján nehovoril o kaviarni.', 'Le café. Le café est bon, mais Ján n\'a pas parlé du café.', [['kaviareň', 'le café']]); } },
      { id: 'cukrarna', name: { sk: 'cukráreň', fr: 'la pâtisserie' }, poly: box(1404, 427, 1706, 621), walk: [1470, 690],
        async onUse(g) { await waypoint(g, 'cukrarna'); } },
      { id: 'kniznica', name: { sk: 'kníhkupectvo', fr: 'la librairie' }, poly: box(1722, 427, 1944, 624), walk: [1800, 690],
        async onUse(g) { await wrongShop(g, 'Kníhkupectvo. Škatuľa s knihami pred dverami. Ján o ňom nehovoril.', 'La librairie. Une caisse de livres devant la porte. Ján n\'en a pas parlé.', [['kníhkupectvo', 'la librairie']]); } },
      { id: 'schody1', name: { sk: 'schody pri pekárni', fr: 'l\'escalier près de la boulangerie' }, poly: box(389, 416, 540, 626), walk: [450, 680],
        async onUse(g) {
          if (!g.flagv('route')) { await say(g, 'fox', 'Pri pekárni hore? Ján to povedal prvé.', 'À la boulangerie, en haut ? Ján l\'a dit en premier.'); }
          await loopBack(g);
        } },
      { id: 'schody2', name: { sk: 'schody pri cukrárni', fr: 'l\'escalier près de la pâtisserie' }, poly: box(1210, 427, 1361, 626), walk: [1285, 680],
        async onUse(g) {
          if (!g.flag('route_ok')) { await say(g, 'katka', 'Ešte nie. Ján povedal poradie: pekáreň, lekáreň, cukráreň.', 'Pas encore. Ján a donné l\'ordre : boulangerie, pharmacie, pâtisserie.'); await loopBack(g); return; }
          await say(g, 'narrator', 'Hore. Ďalej hore. A ešte hore. Potom sa objaví voda medzi smrekmi.', 'En haut. Encore en haut. Et encore. Puis l\'eau apparaît entre les sapins.');
          await g.animate(1200, (k) => g.fade(k));
          g.goScene('st_jazera');
        } },
      { id: 'hodiny', top: true, name: { sk: 'hodiny', fr: 'l\'horloge' }, poly: box(1976, 22, 2084, 330),
        async onUse(g) {
          const t = hhmm(clockMin(g));
          await say(g, 'narrator', `Vežové hodiny ukazujú ${t.sk}. Vlak do Bratislavy ide o dvanástej.`, `L'horloge de la tour indique ${t.sk}. Le train pour Bratislava part à midi.`, [['vežové hodiny', 'l\'horloge de la tour']]);
        } },
      { id: 'jezci', sprite: 'jezci', name: { sk: 'turisti', fr: 'les touristes' }, walk: [1560, 690],
        async onUse(g) { await say(g, 'jezci', 'Fotka! Ešte jedna! Najkrajšie mesto na Slovensku!', 'Une photo ! Encore une ! La plus belle ville de Slovaquie !', [['najkrajší', 'le plus beau']]); } },
      { id: 'pekarka', sprite: 'pekarka', name: { sk: 'pekárka', fr: 'la boulangère' }, walk: [260, 690],
        async onUse(g) { await say(g, 'pekarka', 'Rožky! Čerstvé rožky! Kto chce rožok?', 'Des petits pains ! Tout frais ! Qui veut un petit pain ?'); } },
      { id: 'kominar', sprite: 'kominar', name: { sk: 'kominár', fr: 'le ramoneur' }, walk: [1000, 700],
        async onUse(g) { await say(g, 'kominar', 'Komíny sú čierne. Ja som čierny. To je moja práca.', 'Les cheminées sont noires. Je suis noir. C\'est mon travail.', [['komín', 'la cheminée']]); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [180, 676],
        async onUse(g) { await say(g, 'mato', 'Tá pekáreň je najlepšia. Počul som to… nosom.', 'Cette boulangerie est la meilleure. Je l\'ai entendu… avec le nez.', [['najlepší', 'le meilleur']]); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [480, 678],
        async onUse(g) { await say(g, 'katka', g.flag('jan_calm') ? 'Cesta je na tabuli. Pekáreň, lekáreň, cukráreň.' : 'Ten veverič rozpráva a rozpráva. Ani raz sa nenadýchol.', g.flag('jan_calm') ? 'Le chemin est sur le tableau. Boulangerie, pharmacie, pâtisserie.' : 'Cet écureuil parle, parle. Il n\'a pas respiré une seule fois.'); } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [260, 664],
        async onUse(g) { await say(g, 'andrea', 'Ján je dobrý chlapec. Len má veľa slov a málo vzduchu.', 'Ján est un bon garçon. Il a juste beaucoup de mots et peu d\'air.'); } },
    ],
    hints: [
      { id: 'c9_jan', when: (g) => !g.flag('jan_calm'), levels: [
        { sk: 'Ten veverič ti má čo povedať. Len ho treba zastaviť.', fr: 'Cet écureuil a quelque chose à te dire. Il faut juste l\'arrêter.' },
        { sk: 'Andrea ho vie zastaviť. Jedno slovo. Dýchaj.', fr: 'Andrea sait l\'arrêter. Un seul mot. Dýchaj.' } ] },
      { id: 'c9_route', when: (g) => g.flag('jan_calm') && !g.flag('route_ok'), levels: [
        { sk: 'Cesta je na tabuli. Rob to presne v poradí.', fr: 'Le chemin est sur le tableau. Fais-le dans l\'ordre exact.' },
        { sk: 'Najprv pekáreň. Potom lekáreň. Potom cukráreň.', fr: 'D\'abord la boulangerie. Puis la pharmacie. Puis la pâtisserie.' },
        { sk: 'Až potom schody pri cukrárni.', fr: 'Et seulement après, l\'escalier près de la pâtisserie.' } ] },
      { id: 'c9_schody', when: (g) => g.flag('route_ok'), levels: [
        { sk: 'Cesta je hotová. Schody pri cukrárni.', fr: 'Le chemin est fait. L\'escalier près de la pâtisserie.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('m0')) return;
      g.setFlag('m0');
      g.chargeHelper();
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Sobota ráno. Banská Štiavnica. Mesto na strmých kopcoch, kde sú schody všade.', 'Samedi matin. Banská Štiavnica. Une ville sur des collines raides, où il y a des escaliers partout.', [['schody', 'les escaliers'], ['strmý', 'raide']]);
      await say(g, 'andrea', 'Doktorka Vydrová. Odtiaľto sa naposledy ozvala.', 'La doctoresse Vydrová. C\'est d\'ici qu\'elle a donné signe de vie pour la dernière fois.');
      await say(g, 'katka', 'A kto nám povie, kde je?', 'Et qui va nous dire où elle est ?');
      g.spawn('jan', 1500, 215);
      g.pose('jan', 'jump');
      g.sfx('pad');
      await g.walk('jan', 760, 680);
      g.pose('jan', 'talk');
      await janIntro(g);
    },
  };
  S.st_mesto.hotspots.sort((a, b) => rank(a) - rank(b));

  // Jan parle trop : il faut l'arreter avec la phrase d'Andrea, « Dýchaj. », puis il donne le chemin (et des noix)
  async function janIntro(g) {
    if (g.flag('jan_calm')) return;
    g.pose('jan', 'talk');
    await say(g, 'jan', 'Dobrý deň! Ja som Ján! Študujem tu! Poznám všetkých! Pekárku, kominára, doktorku Vydrovú, ach, doktorka Vydrová! To je…', 'Bonjour ! Je suis Ján ! J\'étudie ici ! Je connais tout le monde ! La boulangère, le ramoneur, la doctoresse Vydrová, ah, la doctoresse Vydrová ! C\'est…', [['študovať', 'étudier']]);
    await say(g, 'jan', '…a ona hovorí, že voda je… a ja som povedal, že jazero… a potom schody… a potom som mal ísť na prednášku, ale…', '…et elle dit que l\'eau est… et j\'ai dit que le lac… et puis les escaliers… et puis je devais aller en cours, mais…');
    await say(g, 'katka', 'Gab. Zastav ho. Ja neviem, ako.', 'Gab. Arrête-le. Moi, je ne sais pas comment.');
    await say(g, 'andrea', 'Ja viem. Povedz mu to ako ja: jedno slovo. Čo robí človek, keď nemôže prestať hovoriť?', 'Moi, je sais. Dis-lui comme moi : un seul mot. Que fait-on quand on ne peut pas s\'arrêter de parler ?');
    const i = await choose(g, ['Dýchaj.', 'Dýchať.', 'Dýchajte.']);
    if (i !== 0) { await say(g, 'andrea', i === 1 ? 'Dýchať je infinitív. Rozkaz je: dýchaj.' : '„Dýchajte“ je pre pani Vydrovú. Ján je kamarát: dýchaj.', i === 1 ? '« Dýchať » est l\'infinitif. L\'ordre, c\'est : dýchaj.' : '« Dýchajte » est pour la doctoresse (on la vouvoie). Ján est un copain : dýchaj.', [['dýchať', 'respirer']]); await janIntro(g); return; }
    g.pose('andrea', 'breathe');
    await say(g, 'fox', 'Dýchaj.', 'Respire.', [['dýchaj', 'respire']]);
    g.pose('andrea', null);
    await g.wait(900);
    g.pose('jan', 'sit');
    await say(g, 'jan', '…', '…');
    await say(g, 'jan', 'Hm. Dobre. Nadýchol som sa. Ďakujem.', 'Hm. Bon. J\'ai respiré. Merci.');
    g.pose('jan', 'nuts');
    await say(g, 'jan', 'Dám vám orechy. Každý dostane hrsť. Pomáhajú rozmýšľať.', 'Je vous donne des noix. Chacun en a une poignée. Ça aide à réfléchir.', [['hrsť', 'une poignée'], ['orech', 'la noix']]);
    g.give('orechy');
    g.pose('jan', 'talk');
    await say(g, 'jan', 'Doktorka je pri najstaršom jazere. Pri pekárni hore, za lekárňou doľava, okolo cukrárne. A potom už len hore!', 'La doctoresse est au plus vieux lac. À la boulangerie, en haut ; derrière la pharmacie, à gauche ; autour de la pâtisserie. Et ensuite, juste en haut !', [['najstarší', 'le plus vieux'], ['pri', 'près de / à'], ['okolo', 'autour de'], ['za', 'derrière']]);
    g.addCard('cesta_jazero');
    g.setFlag('jan_calm');
    await say(g, 'katka', 'Pekáreň, lekáreň, cukráreň. Tri slová na -áreň. Zapíšem si ich.', 'Boulangerie, pharmacie, pâtisserie. Trois mots en -áreň. Je les note.', [['-áreň', 'le magasin de…']]);
    await say(g, 'jan', 'Idem popredu! Skáčem po strechách! Tam hore sa dá!', 'Je passe devant ! Je saute de toit en toit ! Là-haut, c\'est possible !');
    g.pose('jan', 'jump');
    await g.walk('jan', 1500, 215);
    g.hide('jan');
  }

  async function waypoint(g, shop) {
    if (!g.flag('jan_calm')) { await say(g, 'fox', 'Najprv sa pozrime, čo Ján povie.', 'D\'abord, voyons ce que dit Ján.'); return; }
    if (g.flag('route_ok')) { await say(g, 'fox', shop === 'pekaren' ? 'Pekáreň. Ďalej.' : shop === 'lekaren' ? 'Lekáreň. Ďalej.' : 'Cukráreň. Už sme tu boli.', 'On y est déjà passé.'); return; }
    const need = { pekaren: 0, lekaren: 1, cukrarna: 2 }[shop], n = g.flagv('route') || 0;
    if (need !== n) { g.setFlag('route', 0); await say(g, 'katka', 'Počkaj. To nie je poradie. Pekáreň, lekáreň, cukráreň. Odznova.', 'Attends. Ce n\'est pas l\'ordre. Boulangerie, pharmacie, pâtisserie. On recommence.', [['odznova', 'depuis le début']]); return; }
    g.setFlag('route', n + 1);
    if (shop === 'pekaren') await say(g, 'fox', 'Pri pekárni hore. Dobre. Prvá je pekáreň.', 'À la boulangerie, en haut. Bon. La première, c\'est la boulangerie.', [['pri', 'à / près de']]);
    else if (shop === 'lekaren') await say(g, 'fox', 'Za lekárňou doľava. Zelený kríž. Druhá je lekáreň.', 'Derrière la pharmacie, à gauche. La croix verte. La deuxième, c\'est la pharmacie.', [['za', 'derrière'], ['doľava', 'à gauche']]);
    else {
      await say(g, 'fox', 'Okolo cukrárne. Tretia je cukráreň.', 'Autour de la pâtisserie. La troisième, c\'est la pâtisserie.', [['okolo', 'autour de']]);
      g.setFlag('route_ok');
      await say(g, 'katka', 'Hotovo. Teraz už len hore. Pri cukrárni sú schody.', 'C\'est fait. Maintenant, juste en haut. Il y a un escalier près de la pâtisserie.');
    }
  }
  async function wrongShop(g, sk, fr, words) {
    await say(g, 'narrator', sk, fr, words);
    if (g.flag('jan_calm') && !g.flag('route_ok') && (g.flagv('route') || 0) > 0) { g.setFlag('route', 0); await say(g, 'katka', 'To nie je v poradí. Odznova: pekáreň, lekáreň, cukráreň.', 'Ce n\'est pas dans l\'ordre. On reprend : boulangerie, pharmacie, pâtisserie.'); }
  }

  // ================================================================== 5. les deux lacs (tajchy)
  const springSprite = () => ({ id: 'pramen', img: 'art/pramen_a.png', x: 2030, y: 652, h: 190, abs: true, face: 1,
    poses: { b: { img: 'art/pramen_b.png', h: 190 }, c: { img: 'art/pramen_c.png', h: 190 }, d: { img: 'art/pramen_d.png', h: 190 } } });
  const gallerySprite = () => ({ id: 'galeria', img: 'art/galeria.png', x: 1119, y: 608, h: 162, abs: true, face: 1, hidden: true });
  const rulerSprite = () => ({ id: 'pravitko_s', img: 'art/item_pravitko.png', x: 760, y: 478, h: 56, abs: true, face: 1, hidden: true });
  const bobbing = (g) => {};

  async function lakeIntro(g) {
    g.setFlag('l0');
    g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
    await say(g, 'narrator', 'Najstaršie jazero. Hore, medzi smrekmi. Voda je pokojná. A pri vode stojí vydra v gumákoch.', 'Le plus vieux lac. En haut, entre les sapins. L\'eau est calme. Et au bord, une loutre en bottes de caoutchouc.', [['gumáky', 'les bottes en caoutchouc'], ['vydra', 'la loutre']]);
    g.pose('vydra', 'ruler');
    await say(g, 'vydra', 'Ticho. Meriam. Deväťdesiat… deväťdesiat jeden…', 'Silence. Je mesure. Quatre-vingt-dix… quatre-vingt-onze…');
    g.pose('vydra', 'drop');
    g.spawn('pravitko_s', 760, 478);
    g.sfx('plesk');
    await say(g, 'vydra', 'Pravítko! Moje pravítko!', 'Ma règle ! Ma règle !', [['pravítko', 'la règle']]);
    g.pose('vydra', 'point');
    await say(g, 'vydra', 'Plynie ku kačkám! Kto ho vylovi?! Kým ho nemám, nepočúvam nič!', 'Elle file vers les canards ! Qui va la repêcher ?! Tant que je ne l\'ai pas, je n\'écoute rien !', [['vylovit', 'repêcher']]);
    g.pose('vydra', null);
    g.spawn('jan', 1040, 656); g.pose('jan', 'talk');
    drift(g);
  }
  // la regle derive lentement vers les canards (et s'arrete la)
  function drift(g) {
    g.walk('pravitko_s', 1610, 480).catch(() => {});
  }

  async function benchSequence(g) {
    if (g.flag('bench_done')) { await say(g, 'fox', 'Sedem dôkazov. Poukladané. Pod orechmi.', 'Sept preuves. Rangées. Sous les noix.'); return; }
    if (!g.flag('vydra_ok')) { await say(g, 'fox', 'Najprv doktorka. Ešte nepočúva.', 'D\'abord la doctoresse. Elle n\'écoute pas encore.'); return; }
    if (!g.has('orechy')) { await say(g, 'katka', 'Čím ich zaťažíme? Potrebujeme orechy.', 'Avec quoi on les lestera ? Il nous faut les noix.'); return; }
    g.pose('fox', 'bench');
    const r = await g.openPanel(benchPanel, { phase: 'wind', weights: {}, next: 0, order: [], msg: '' });
    g.pose('fox', null);
    if (!r) { await say(g, 'katka', 'Vietor nám všetko rozfúka. Poukladajme ich do poriadku.', 'Le vent va tout nous emporter. Rangeons-les dans l\'ordre.'); return; }
    g.setFlag('bench_done'); g.take('orechy');
    g.pose('vydra', 'arms');
    await say(g, 'vydra', 'Sedem vecí, ktoré idú rovnakým smerom. To ešte nie je dôkaz.', 'Sept choses qui vont dans le même sens. Ce n\'est pas encore une preuve.', [['rovnaký', 'le même']]);
    await say(g, 'vydra', 'Potrubie hore nemôže vysušiť potok dole. Čo mi poviete?', 'Un tuyau, là-haut, ne peut pas vider un ruisseau, en bas. Que me répondrez-vous ?', [['potrubie', 'la canalisation'], ['vysušiť', 'assécher']]);
    const i = await choose(g, ['Ukážeme vám to.', 'Ukážeme ty to.', 'Ukázať vám to.']);
    if (i !== 0) { await say(g, 'andrea', i === 1 ? '„Vám“, Gab. Ukazuješ niekomu: dativ.' : 'Ukázať je infinitív. Povedz: ukážeme vám to.', i === 1 ? '« Vám », Gab. Tu montres à quelqu\'un : le datif.' : '« Ukázať » est l\'infinitif. Dis : ukážeme vám to.', [['vám', 'à vous']]); }
    g.setFlag('demo_open');
    await say(g, 'fox', 'Ukážeme vám to.', 'On va vous le montrer.', [['ukázať', 'montrer']]);
    g.pose('vydra', 'point');
    await say(g, 'vydra', 'Tak dobre. Najprv si pozrite tabuľu. Potom kolesá. A pozor na poradie.', 'Très bien. D\'abord regardez le panneau. Puis les roues. Et attention à l\'ordre.', [['poradie', 'l\'ordre']]);
    g.pose('vydra', null);
  }

  async function boardLook(g) {
    if (!g.flag('demo_open')) { await say(g, 'narrator', 'Informačná tabuľa o tajchoch. Schéma: horné jazero, štôlňa, pramen, tri ventily.', 'Le panneau d\'information sur les tajchy. Un schéma : le lac du haut, la galerie, la source, trois vannes.', [['tajch', 'le réservoir (lac artificiel)'], ['štôlňa', 'la galerie']]); return; }
    const r = await g.openPanel(tajchPanel, { v: { 1: false, 2: false, 3: false }, level: 1, spring: 1, seen: false });
    if (r && !g.hasCard('tajch_klesa')) { g.addCard('tajch_klesa'); await say(g, 'katka', 'Dve vanny otvorené: jazero klesá a pramen schne. Ale to je len tabuľa.', 'Deux vannes ouvertes : le lac baisse et la source se tarit. Mais ce n\'est qu\'un panneau.'); g.setFlag('schema_ok'); }
    else if (!r) await say(g, 'katka', 'Skús ventily. Aj také, čo nevyzerajú užitočne.', 'Essaie les vannes. Même celles qui ne semblent pas utiles.');
  }

  // Mato monte sur le muret et tourne la premiere roue du decor : sa pose contient la roue, on la cale exactement dessus
  async function matoWheel(g, on) {
    const m = g.sprite('mato'), v = g.sprite('vydra');
    if (on) {
      if (v) { v.x = 700; v.y = 626; }   // la doctoresse fait un pas de cote, devant le banc
      await g.walk('mato', 850, 600);
      const sc = S.st_jazera.scale, k = sc.s0 + (sc.s1 - sc.s0) * (500 - sc.y0) / (sc.y1 - sc.y0);
      m.poses.wheel.h = 246 / k; g.spawn('mato', 886, 500); g.face('mato', 1); g.pose('mato', 'wheel');
    } else { g.pose('mato', null); g.spawn('mato', 850, 600); await g.walk('mato', 830, 660); }
  }
  async function wheel(g, n) {
    if (!g.flag('schema_ok')) { await say(g, 'vydra', 'Najprv tabuľa. Nechcem tu povodeň.', 'D\'abord le panneau. Je ne veux pas d\'inondation ici.', [['povodeň', 'l\'inondation']]); return; }
    if (n === 1) {
      if (g.flag('k3_open')) { g.pose('vydra', 'arms'); await say(g, 'vydra', 'Nie! Najprv tretie koleso! V opačnom poradí!', 'Non ! D\'abord la troisième roue ! Dans l\'ordre inverse !', [['opačný', 'inverse']]); g.pose('vydra', null); return; }
      if (!g.flag('k1_open')) {
        if (!g.flag('k1_try')) { g.setFlag('k1_try'); await say(g, 'fox', 'Zhrdzavené. Nepohne sa.', 'Rouillée. Elle ne bouge pas.', [['zhrdzavený', 'rouillé']]); await say(g, 'katka', 'Maťo! Si najsilnejší z nás!', 'Maťo ! Tu es le plus fort de nous !', [['najsilnejší', 'le plus fort']]); }
        await matoWheel(g, true);
        g.sfx('rez');
        await say(g, 'mato', 'Hrr… hhh… Ide to!', 'Grr… hhh… Ça vient !');
        await matoWheel(g, false);
        g.setFlag('k1_open');
        await say(g, 'narrator', 'Koleso sa otočilo. Zaškrípalo. Voda tečie prvým kanálom.', 'La roue a tourné. Elle a grincé. L\'eau coule dans le premier canal.');
        return;
      }
      await say(g, 'fox', 'Prvé koleso je otvorené. Vyhráva len tretie.', 'La première roue est ouverte. Seule la troisième compte maintenant.');
      return;
    }
    if (n === 2) {
      if (!g.flag('k2_spray')) {
        g.setFlag('k2_spray');
        g.spawn('jan', 1180, 640);
        g.pose('jan', 'talk');
        await say(g, 'jan', 'Čo je to druhé koleso? Skúsim…', 'C\'est quoi, la deuxième roue ? Je vais essayer…');
        g.sfx('plesk');
        g.pose('jan', 'wet');
        await say(g, 'jan', 'Brr! Studená! Nie tam!', 'Brr ! Froide ! Pas là !');
        await say(g, 'vydra', 'To je zavlažovanie záhrady. Nie je to naše koleso.', 'C\'est l\'arrosage du jardin. Ce n\'est pas notre roue.', [['zavlažovať', 'arroser']]);
        g.pose('jan', 'talk');
        return;
      }
      await say(g, 'fox', 'Druhé koleso zavlažuje záhradu. To ostane.', 'La deuxième roue arrose le jardin. On n\'y touche plus.');
      return;
    }
    // koleso 3
    if (!g.flag('k1_open')) { await say(g, 'fox', 'Točím tretím kolesom… a nič. Voda nemá odkiaľ ísť.', 'Je tourne la troisième roue… et rien. L\'eau n\'a pas d\'où venir.'); return; }
    if (!g.flag('k3_open')) {
      g.setFlag('k3_open');
      g.sfx('rez');
      await say(g, 'fox', 'Tretie koleso. Otáčam.', 'La troisième roue. Je tourne.');
      g.spawn('galeria');
      await say(g, 'narrator', 'Z kamennej klenby sa vyvalí voda. Horné jazero sa začne pomaly znižovať.', 'De la voûte de pierre, l\'eau jaillit. Le lac du haut commence à baisser lentement.', [['klenba', 'la voûte']]);
      g.addCard('koleso3');
      g.pose('pramen', 'b'); await g.wait(2200);
      await say(g, 'vydra', 'Pozrite na pramen. Tam dole.', 'Regardez la source. Là-bas.');
      g.pose('pramen', 'c'); await g.wait(2200);
      g.pose('pramen', 'd'); await g.wait(1800);
      g.addCard('pramen_nula');
      await say(g, 'vydra', 'Prúd. Pramienok. Potom nič. Pramen starý tristo rokov.', 'Un jet. Un filet. Puis rien. Une source vieille de trois cents ans.', [['pramienok', 'un filet d\'eau']]);
      await say(g, 'vydra', 'Zatvorte to. V opačnom poradí. Chcem si ho nechať.', 'Fermez. Dans l\'ordre inverse. Je voudrais la garder.');
      return;
    }
    // fermer : 3 d'abord
    g.setFlag('k3_open', false);
    g.sfx('rez');
    g.hide('galeria');
    g.pose('pramen', 'c'); await g.wait(900); g.pose('pramen', 'b'); await g.wait(900); g.pose('pramen', null);
    await say(g, 'narrator', 'Tretie koleso je zatvorené. Prúd sa vracia. Pramen žije.', 'La troisième roue est fermée. Le jet revient. La source vit.');
    await say(g, 'vydra', 'Teraz prvé.', 'Maintenant la première.');
  }
  async function wheelClose1(g) {
    g.setFlag('k1_open', false);
    await matoWheel(g, true); g.sfx('rez');
    await say(g, 'mato', 'A späť. Hrr… hotovo.', 'Et on remet. Grr… voilà.');
    await matoWheel(g, false);
    g.setFlag('demo_done');
    await say(g, 'vydra', 'Dobre. Zatvorené. Správne poradie: tretie, potom prvé.', 'Bien. Fermé. Le bon ordre : la troisième, puis la première.');
    await g.askBoard('q_jazero');
    await say(g, 'vydra', 'Ten potrubie hore môže vysušiť potok dole. A vy to viete ukázať. Poďte do kancelárie. Ján vás zavedie.', 'Une canalisation, là-haut, peut assécher un ruisseau, en bas. Et vous savez le montrer. Venez au bureau. Ján vous y emmène.');
    await g.animate(1300, (k) => g.fade(k));
    g.goScene('st_kancelaria');
  }

  S.st_jazera = {
    chapter: 'ch9', title: { sk: 'Najstaršie jazero', fr: 'Le plus vieux lac' }, tint: ['#9ad0f0', '#f4f0c8'],
    bg: 'art/st_jazera.webp', worldW: 2160,
    player: 'fox', floor: [[0, 570], [2160, 570], [2160, 712], [0, 712]], scale: { y0: 570, s0: 0.4, y1: 712, s1: 0.5 },
    sprites: [...people(330, 200, 120, 430), vydra(870, 612, -1, 'arms', 200), jan(1040, 656, -1, 'talk', 160, { hidden: true }),
      twoPose('kacky', 'kacky_a', 'kacky_b', 1640, 502, 90, { min: 3, max: 6, hold: [1.5, 2.5] }),
      springSprite(), gallerySprite(), rulerSprite()],
    ambient: [
      { imgs: ['art/trstina_a.png', 'art/trstina_b.png'], fps: 0.9, x: 150, y: 455, w: 150 },
      { imgs: ['art/trstina_a.png', 'art/trstina_b.png'], fps: 0.8, x: 760, y: 440, w: 140 },
      { imgs: ['art/trstina_a.png', 'art/trstina_b.png'], fps: 1.0, x: 1330, y: 420, w: 150 },
      { imgs: ['art/kruhy_a.png', 'art/kruhy_b.png'], fps: 0.7, x: 1480, y: 452, w: 110, alpha: 0.7 },
      { imgs: ['art/kruhy_a.png', 'art/kruhy_b.png'], fps: 0.6, x: 520, y: 395, w: 120, alpha: 0.6 },
      { sweep: { area: [0, 0, 2160, 570], period: 18, a: 0.04 } }],
    hotspots: [
      { id: 'tabula', name: { sk: 'informačná tabuľa', fr: 'le panneau d\'information' }, poly: box(340, 292, 535, 540), walk: [440, 640],
        async onUse(g) { await boardLook(g); } },
      { id: 'lavicka', name: { sk: 'lavička', fr: 'le banc' }, poly: box(556, 410, 805, 540), walk: [680, 640],
        async onUse(g) { await benchSequence(g); } },
      { id: 'koleso1', name: { sk: 'prvé koleso (zhrdzavené)', fr: 'la première roue (rouillée)' }, poly: box(905, 313, 1015, 427), walk: [960, 560],
        async onUse(g) { await wheel(g, 1); },
        async onClose(g) {} },
      { id: 'koleso2', name: { sk: 'druhé koleso', fr: 'la deuxième roue' }, poly: box(1058, 313, 1164, 427), walk: [1110, 560],
        async onUse(g) { await wheel(g, 2); } },
      { id: 'koleso3', name: { sk: 'tretie koleso', fr: 'la troisième roue' }, poly: box(1204, 313, 1309, 427), walk: [1255, 560],
        async onUse(g) {
          if (g.flag('k3_open') || !g.flag('k1_open') || true) { await wheel(g, 3); if (!g.flag('k3_open') && g.flag('k1_open') && g.flag('demo_done')) return; }
        } },
      { id: 'galeria', name: { sk: 'štôlňa', fr: 'la galerie' }, poly: box(1085, 508, 1177, 583), walk: [1135, 620],
        look: { sk: 'Kamenná klenba. Štôlňa vedie vodu popod kopec. Je staršia ako ja. A to nie je málo.', fr: 'Une voûte de pierre. La galerie conduit l\'eau sous la colline. Elle est plus vieille que moi. Et ce n\'est pas peu dire.', words: [['štôlňa', 'la galerie']] } },
      { id: 'jazero', name: { sk: 'jazero', fr: 'le lac' }, poly: box(240, 275, 1960, 520),
        look: { sk: 'Tajch. Umelé jazero z čias baníkov. Zbierali v ňom vodu pre bane.', fr: 'Un tajch. Un lac artificiel du temps des mineurs. On y stockait l\'eau pour les mines.', words: [['baník', 'le mineur']] } },
      { id: 'mol', name: { sk: 'mólo', fr: 'le ponton' }, poly: box(1696, 378, 1976, 475), walk: [1800, 600],
        look: { sk: 'Drevené mólo. Kačky sedia pri ňom, akoby tam bývali.', fr: 'Un ponton en bois. Les canards sont assis près de lui comme s\'ils y habitaient.', words: [['mólo', 'le ponton']] } },
      { id: 'pramen', sprite: 'pramen', name: { sk: 'pramen', fr: 'la source' }, walk: [1990, 660],
        async onUse(g) { await say(g, 'vydra', g.flag('k3_open') ? 'Pozrite, ako schne!' : 'Pramen. Tristo rokov tu tečie.', g.flag('k3_open') ? 'Regardez comme elle se tarit !' : 'La source. Elle coule ici depuis trois cents ans.'); } },
      { id: 'pravitko_s', sprite: 'pravitko_s', name: { sk: 'pravítko', fr: 'la règle' }, walk: [1640, 580],
        async onUse(g) { if (g.flag('vydra_ok')) return; await say(g, 'fox', 'Pláva príliš ďaleko. Potrebujem niekoho, kto skočí.', 'Elle flotte trop loin. Il me faut quelqu\'un qui saute.'); } },
      { id: 'kacky', sprite: 'kacky', name: { sk: 'kačky', fr: 'les canards' }, walk: [1700, 580],
        async onUse(g) { await say(g, 'katka', 'Kačky. Nepýtajú sa na nič. Závidím im.', 'Des canards. Ils ne posent aucune question. Je les envie.'); } },
      { id: 'vydra', sprite: 'vydra', name: { sk: 'doktorka Vydrová', fr: 'la doctoresse Vydrová' }, walk: [760, 640],
        onItem: { pravitko: async (g) => { await giveRuler(g); } },
        async onUse(g) {
          if (!g.flag('vydra_ok')) { g.pose('vydra', 'point'); await say(g, 'vydra', 'Pravítko! Kým ho nemám, nepočúvam nič!', 'La règle ! Tant que je ne l\'ai pas, je n\'écoute rien !'); g.pose('vydra', null); return; }
          if (!g.flag('bench_done')) { await say(g, 'vydra', 'Položte na lavičku všetko, čo máte. Všetkých sedem.', 'Posez sur le banc tout ce que vous avez. Les sept.', [['lavička', 'le banc']]); return; }
          if (!g.flag('schema_ok')) { await say(g, 'vydra', 'Tabuľa. Potom kolesá.', 'Le panneau. Puis les roues.'); return; }
          if (!g.flag('demo_done')) { await say(g, 'vydra', g.flag('k3_open') ? 'Zatvorte to. Tretie, potom prvé.' : 'Kolesá. Prvé, potom tretie. A zatvoriť v opačnom poradí.', g.flag('k3_open') ? 'Fermez. La troisième, puis la première.' : 'Les roues. La première, puis la troisième. Et fermer dans l\'ordre inverse.'); return; }
          await say(g, 'vydra', 'Poďte do kancelárie. Ján vás zavedie.', 'Venez au bureau. Ján vous y conduit.');
        } },
      { id: 'jan', sprite: 'jan', name: { sk: 'Ján', fr: 'Ján' }, walk: [1150, 664],
        async onUse(g) {
          if (!g.flag('vydra_ok') && !g.flag('ruler_fetch')) {
            await say(g, 'jan', 'Čo sa stalo? Pravítko! Doktorka ho potrebuje!', 'Qu\'est-ce qui s\'est passé ? La règle ! La doctoresse en a besoin !');
            await say(g, 'katka', 'Povedz mu, nech ho prinesie. Rozkazom.', 'Dis-lui d\'aller la chercher. À l\'impératif.', [['rozkaz', 'l\'ordre']]);
            const i = await choose(g, ['Prines pravítko!', 'Prinesiem pravítko!', 'Priniesol pravítko!']);
            if (i !== 0) { await say(g, 'andrea', 'Rozkaz je: prines. Ako dýchaj.', 'L\'ordre, c\'est : prines. Comme dýchaj.'); return; }
            await say(g, 'fox', 'Prines pravítko!', 'Apporte la règle !', [['priniesť', 'apporter']]);
            g.setFlag('ruler_fetch');
            g.spawn('jan', 1040, 660);
            g.pose('jan', 'jump');
            await g.walk('jan', 1690, 500);
            g.hide('pravitko_s');
            g.pose('jan', 'wet');
            await say(g, 'jan', 'Mám ho! Ale… aj ja som mokrý!', 'Je l\'ai ! Mais… je suis mouillé moi aussi !');
            await g.walk('jan', 1040, 660);
            g.give('pravitko');
            g.pose('jan', 'talk');
            await say(g, 'jan', 'Tu je. Daj jej ho ty.', 'Tiens. Donne-le-lui toi.');
            return;
          }
          if (!g.flag('vydra_ok')) { await say(g, 'jan', 'Pravítko má Gab. Daj ho doktorke!', 'Gab a la règle. Donne-la à la doctoresse !'); return; }
          await say(g, 'jan', 'Tá voda je krásna. Aj keď som mokrý.', 'Cette eau est belle. Même si je suis trempé.');
        } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [180, 676],
        async onUse(g) { await say(g, 'mato', 'Tie kolesá sú obrovské. Rád ich otočím. Len ma niekto popýta.', 'Ces roues sont énormes. Je les tourne volontiers. Il suffit de me le demander.'); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [480, 678],
        async onUse(g) { await say(g, 'katka', 'Sedem vecí. Jedna smerom. Doktorka chce dôkaz, nie dojem.', 'Sept choses, une seule direction. La doctoresse veut une preuve, pas une impression.', [['dojem', 'l\'impression']]); } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [260, 664],
        async onUse(g) { await say(g, 'andrea', 'Učila ma merať. Tu, pri tomto jazere. Vtedy som mala trinásť.', 'Elle m\'a appris à mesurer. Ici, près de ce lac. J\'avais treize ans.'); } },
    ],
    hints: [
      { id: 'c9_pravitko', when: (g) => !g.flag('vydra_ok'), levels: [
        { sk: 'Pravítko pláva ku kačkám. Ján vie skákať.', fr: 'La règle flotte vers les canards. Ján sait sauter.' },
        { sk: 'Povedz Jánovi, aby ho priniesol. Rozkaz je: prines.', fr: 'Dis à Ján de l\'apporter. L\'impératif : prines.' } ] },
      { id: 'c9_lavicka', when: (g) => g.flag('vydra_ok') && !g.flag('bench_done'), levels: [
        { sk: 'Doktorka chce vidieť sedem dôkazov. Lavička.', fr: 'La doctoresse veut voir les sept preuves. Le banc.' },
        { sk: 'Vietor ich odfúkne. Orechy ich zaťažia.', fr: 'Le vent les emporte. Les noix les lestent.' } ] },
      { id: 'c9_tabula', when: (g) => g.flag('bench_done') && !g.flag('schema_ok'), levels: [
        { sk: 'Najprv informačná tabuľa. Skús ventily.', fr: 'D\'abord le panneau d\'information. Essaie les vannes.' },
        { sk: 'Ktoré dva ventily spolu znížia jazero?', fr: 'Quelles deux vannes ensemble font baisser le lac ?' } ] },
      { id: 'c9_kolesa', when: (g) => g.flag('schema_ok') && !g.flag('demo_done'), levels: [
        { sk: 'Prvé koleso je zhrdzavené. Maťo je silný.', fr: 'La première roue est rouillée. Maťo est fort.' },
        { sk: 'Druhé koleso nie je to pravé. Tretie áno.', fr: 'La deuxième roue n\'est pas la bonne. La troisième, oui.' },
        { sk: 'Zatváraj v opačnom poradí: tretie, potom prvé.', fr: 'Ferme dans l\'ordre inverse : la troisième, puis la première.' } ] },
    ],
    async onEnter(g) {
      if (!g.flag('l0')) await lakeIntro(g);
      else if (g.flag('ruler_fetch') && !g.flag('vydra_ok')) { /* la regle est dans l'inventaire */ }
    },
  };
  // la premiere roue : fermer apres le fermeture de la 3 (Matoo)
  const koleso1 = S.st_jazera.hotspots.find((h) => h.id === 'koleso1');
  koleso1.async_onUse = null;
  koleso1.onUse = async (g) => {
    if (g.flag('k1_open') && !g.flag('k3_open') && g.flag('demo_open') && g.flag('schema_ok') && g.flag('k3_done')) { await wheelClose1(g); return; }
    await wheel(g, 1);
  };
  const koleso3 = S.st_jazera.hotspots.find((h) => h.id === 'koleso3');
  koleso3.onUse = async (g) => {
    const wasOpen = g.flag('k3_open');
    await wheel(g, 3);
    if (wasOpen && !g.flag('k3_open')) g.setFlag('k3_done');
  };
  S.st_jazera.hotspots.sort((a, b) => rank(a) - rank(b));
  S.st_jazera.hotspots.unshift(S.st_jazera.hotspots.splice(S.st_jazera.hotspots.findIndex((h) => h.id === 'jazero'), 1)[0]);   // le lac, dessous tout

  async function giveRuler(g) {
    if (!g.has('pravitko')) return;
    g.take('pravitko'); g.setFlag('vydra_ok');
    g.pose('vydra', 'arms');
    await say(g, 'vydra', 'Moje pravítko. Ďakujem. Ako sa voláte? A prečo ste prišli?', 'Ma règle. Merci. Comment vous appelez-vous ? Et pourquoi êtes-vous venus ?');
    await say(g, 'andrea', 'Dobrý deň, pani doktorka. Ja som Andrea. Meranie potoka. Pamätáte sa?', 'Bonjour, doctoresse. Je suis Andrea. La mesure du ruisseau. Vous vous souvenez ?');
    await say(g, 'vydra', 'Andrea. Áno. Naučila som ťa merať. A kde je tvoj zápisník?', 'Andrea. Oui. Je t\'ai appris à mesurer. Et où est ton carnet ?');
    await say(g, 'andrea', 'To je dlhý príbeh. Ale máme sedem dôkazov.', 'C\'est une longue histoire. Mais on a sept preuves.');
    await say(g, 'vydra', 'Sedem. Dobre. Položte ich na lavičku. A pozor na vietor.', 'Sept. Bien. Posez-les sur le banc. Et attention au vent.', [['vietor', 'le vent']]);
    g.pose('vydra', null);
  }

  // ================================================================== 6. le bureau sous le toit
  const labelAt = (c, cc, rr, txt, fr) => {};
  S.st_kancelaria = {
    chapter: 'ch9', title: { sk: 'Kancelária pod strechou', fr: 'Le bureau sous le toit' }, tint: ['#e8c080', '#fff0c0'],
    bg: 'art/st_kancelaria.webp', worldW: 2160,
    player: 'fox', floor: [[0, 600], [2160, 600], [2160, 712], [0, 712]], scale: { y0: 600, s0: 0.5, y1: 712, s1: 0.6 },
    sprites: [...people(430, 330, 250, 560).map((s) => s), vydra(1250, 640, -1, 'arms', 280), jan(700, 670, 1, 'talk', 240)],
    ambient: [{ sweep: { area: [940, 0, 1500, 600], period: 7, a: 0.1 } }],
    overlay(c, g, E) {
      // etiquettes des boites : ruisseau et annee ; les deux dernieres annees de Raj manquent
      c.save();
      const cols = [405, 551, 688], rows = [205, 292, 378, 464, 545];
      for (let cc = 0; cc < 3; cc++) for (let rr = 0; rr < 5; rr++) {
        if (cc === 1 && rr >= 3 && g.flag('kanc_done')) continue;
        const x = [407, 550, 691][cc], y = rows[rr] + (rr === 0 ? [3, 11, 9][cc] : 2);   // le centre de chaque etiquette peinte
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a2210';
        c.font = '700 13px system-ui, sans-serif'; c.fillText(STREAMS[cc], x, y - 7);
        c.font = '700 15px system-ui, sans-serif'; c.fillText(String(YEARS[rr]), x, y + 8);
      }
      // le diplome de la doctoresse, dans son cadre penche
      c.save(); c.translate(1643, 243); c.rotate(-0.13); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5a3a1a';
      c.font = '700 22px Georgia, serif'; c.fillText('DIPLOM', 0, -24); c.fillStyle = '#3a2210'; c.font = 'italic 17px Georgia, serif'; c.fillText('Dr. Vydrová', 0, 2); c.font = '14px Georgia, serif'; c.fillText('hydrológia', 0, 24);
      c.restore();
      // l'horloge : la meme heure que celle de la tour
      const t = hhmm(clockMin(g)), cx = 1936, cy = 187, hand = (a, l, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); c.stroke(); };
      c.strokeStyle = '#2a1a10'; c.lineCap = 'round';
      hand((t.m / 60) * Math.PI * 2 - Math.PI / 2, 33, 3); hand((((t.h % 12) + t.m / 60) / 12) * Math.PI * 2 - Math.PI / 2, 21, 5);
      c.restore();
    },
    hotspots: [
      { id: 'skatule', name: { sk: 'škatule s meraniami', fr: 'les boîtes de relevés' }, poly: box(285, 130, 760, 600), walk: [820, 650],
        async onUse(g) { await boxes(g); } },
      { id: 'divers', name: { sk: 'škatuľa „Rôzne“', fr: 'la boîte « Divers »' }, poly: box(1540, 480, 1760, 640), walk: [1660, 680],
        look: { sk: 'Škatuľa „Rôzne“. Samé polámané pravítka. Aspoň vieme, kam idú.', fr: 'La boîte « Divers ». Rien que des règles cassées. Au moins, on sait où elles vont.', words: [['polámaný', 'cassé']] } },
      { id: 'diplom', name: { sk: 'diplom', fr: 'le diplôme' }, poly: box(1560, 160, 1760, 340), walk: [1660, 640],
        look: { sk: 'Diplom visí krivo. Už desať rokov. Vydra ho nechce narovnať. „Je to moje.“', fr: 'Le diplôme est accroché de travers. Depuis dix ans. La loutre ne veut pas le redresser. « C\'est le mien. »', words: [['diplom', 'le diplôme']] } },
      { id: 'stol', name: { sk: 'písací stôl', fr: 'le bureau' }, poly: box(1040, 400, 1600, 640), walk: [1100, 680],
        look: { sk: 'Stôl plný papierov, petrolejová lampa, pero. Tu sa píše o vode.', fr: 'Un bureau plein de papiers, une lampe à pétrole, un stylo. C\'est ici qu\'on écrit sur l\'eau.' } },
      { id: 'luka', name: { sk: 'strešné okno', fr: 'la lucarne' }, poly: box(1050, 10, 1330, 200),
        look: { sk: 'Žiarivý lúč, v ňom prach. Pavúk visí na vlákne. Hodiny na stene tikajú.', fr: 'Un rayon éclatant, de la poussière dedans. Une araignée pend à son fil. L\'horloge murale tictaque.', words: [['pavúk', 'l\'araignée']] } },
      { id: 'dvere', name: { sk: 'dvere', fr: 'la porte' }, poly: box(43, 130, 281, 637), walk: [180, 690],
        async onUse(g) {
          if (!g.flag('kanc_done')) { await say(g, 'vydra', 'Ešte nie. Najprv škatule.', 'Pas encore. D\'abord les boîtes.'); return; }
          await finishChapter(g);
        } },
      { id: 'vydra', sprite: 'vydra', name: { sk: 'doktorka Vydrová', fr: 'la doctoresse Vydrová' }, walk: [1180, 680],
        async onUse(g) {
          if (!g.flag('kanc_done')) { await say(g, 'vydra', 'Škatule s meraniami. Ján vie, kde sú. Treba ho viesť: vyššie, nižšie, vľavo, vpravo.', 'Les boîtes de relevés. Ján sait où elles sont. Il faut le guider : plus haut, plus bas, à gauche, à droite.', [['vyššie', 'plus haut'], ['nižšie', 'plus bas'], ['vľavo', 'à gauche'], ['vpravo', 'à droite']]); return; }
          await say(g, 'vydra', 'Čísla sa nehnevajú. Hlavne, keď chýbajú.', 'Les chiffres ne se fâchent pas. Surtout quand ils manquent.'); } },
      { id: 'jan', sprite: 'jan', name: { sk: 'Ján', fr: 'Ján' }, walk: [760, 680],
        async onUse(g) { await boxes(g); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [330, 676],
        async onUse(g) { await say(g, 'mato', g.flag('kanc_done') ? 'Tie škatule sú ťažké. Ale poniesol by som ich ešte raz. Za rožok.' : 'Škatule do stropu. Vyzerá to ako sklad rožkov. Ale nie je.', g.flag('kanc_done') ? 'Ces boîtes sont lourdes. Mais je les porterais encore. Pour un petit pain.' : 'Des boîtes jusqu\'au plafond. On dirait un entrepôt de petits pains. Mais non.'); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [600, 678],
        async onUse(g) { await say(g, 'katka', g.flag('kanc_done') ? 'Dva roky. Chýbajú presne dva roky.' : 'Potok Raj. To je náš. Hľadáme tie najnovšie škatule.', g.flag('kanc_done') ? 'Deux ans. Il manque exactement deux ans.' : 'Le ruisseau Raj. C\'est le nôtre. On cherche les boîtes les plus récentes.'); } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [480, 664],
        async onUse(g) { await say(g, 'andrea', 'Tie škatule poznám. Merala som tu, keď som mala trinásť. Aj pre ne.', 'Ces boîtes, je les connais. J\'ai mesuré ici à treize ans. Pour elles aussi.'); } },
    ],
    hints: [
      { id: 'c9_skatule', when: (g) => !g.flag('kanc_done'), levels: [
        { sk: 'Škatule do stropu. Ján musí vyliezť.', fr: 'Des boîtes jusqu\'au plafond. Ján doit grimper.' },
        { sk: 'Katka hovorí rok slovom. Hľadaj číslo na škatuli.', fr: 'Katka dit l\'année en toutes lettres. Cherche le nombre sur la boîte.' },
        { sk: 'Potok Raj je v strednom stĺpci. Viedie Jána: vyššie, nižšie, vľavo, vpravo.', fr: 'Le ruisseau Raj est dans la colonne du milieu. Guide Ján : plus haut, plus bas, à gauche, à droite.' } ] },
      { id: 'c9_dvere', when: (g) => g.flag('kanc_done'), levels: [
        { sk: 'Máme škatule. Vlak o dvanástej. Choď k dverám.', fr: 'On a les boîtes. Le train est à midi. Va vers la porte.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('k0')) { if (g.flag('kanc_done')) { g.pose('mato', 'boxes'); } return; }
      g.setFlag('k0');
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Kancelária pod strechou. Škatule do stropu. Všetky majú ručne písané štítky: potok a rok.', 'Le bureau sous le toit. Des boîtes jusqu\'au plafond. Toutes portent une étiquette écrite à la main : le ruisseau et l\'année.', [['štítok', 'l\'étiquette'], ['strop', 'le plafond']]);
      await say(g, 'vydra', 'Tridsať rokov meraní. Tri potoky. Päť posledných rokov na polici. Ján vie, kde sú.', 'Trente ans de relevés. Trois ruisseaux. Les cinq dernières années sur l\'étagère. Ján sait où.');
      await say(g, 'jan', 'Ja som najlepší lezec! Len ma treba viesť!', 'Je suis le meilleur grimpeur ! Mais il faut me guider !', [['lezec', 'le grimpeur']]);
    },
  };
  S.st_kancelaria.hotspots.sort((a, b) => rank(a) - rank(b));

  async function boxes(g) {
    if (g.flag('kanc_done')) { await say(g, 'fox', 'Škatule máme. Dve najnovšie. A diera.', 'On a les boîtes. Les deux plus récentes. Et le trou.'); return; }
    g.pose('jan', 'climb');
    const r = await g.openPanel(boxPanel, { c: 0, r: 4, req: 0, taken: [], msg: '' });
    g.pose('jan', 'talk');
    if (r == null || r < 2) { await say(g, 'katka', 'Nedokončili sme. Škatule Raj: 2021, 2023, 2025.', 'On n\'a pas fini. Boîtes Raj : 2021, 2023, 2025.'); return; }
    g.setFlag('kanc_done');
    await say(g, 'jan', 'Dve škatule. A tretia… tá chýba!', 'Deux boîtes. Et la troisième… elle n\'existe pas !');
    await say(g, 'vydra', 'Raj, dvetisícdvadsaťštyri. Raj, dvetisícdvadsaťpäť. Nič. Dva roky.', 'Raj, deux mille vingt-quatre. Raj, deux mille vingt-cinq. Rien. Deux ans.');
    await say(g, 'andrea', 'Presne ten tvar. Môj zápisník. Posledné dva roky.', 'Exactement cette forme. Mon carnet. Les deux dernières années.');
    g.addCard('vydra_data');
    await say(g, 'narrator', 'Dôkaz číslo osem: dve škatule s meraniami. Veľmi ťažké.', 'Pièce n° 8 : deux boîtes de relevés. Très lourdes.', [['dôkaz', 'la preuve'], ['ťažký', 'lourd']]);
    g.pose('mato', 'boxes');
    await say(g, 'mato', 'Ja ich vezmem. Sú ťažké. Ale ja som silný.', 'Je les prends. Elles sont lourdes. Mais je suis fort.');
    g.addCard('trou2'); g.addCard('zapisnik_roky');
    await g.askBoard('q_trou');
    g.strikeCard('treba_cisla'); g.addCard('vydra_svedok');
    await say(g, 'katka', 'Hľadali sme niekoho, kto vie čítať čísla. Máme ju.', 'On cherchait quelqu\'un qui sait lire les chiffres. On l\'a.');
    await say(g, 'vydra', 'Vlak do Bratislavy ide o dvanástej. Ideme s vami.', 'Le train pour Bratislava part à midi. Je viens avec vous.');
  }

  async function finishChapter(g) {
    await say(g, 'jan', 'Idem s vami! Mám veľa slov! A aj orechy!', 'Je viens avec vous ! J\'ai plein de mots ! Et des noix aussi !');
    await say(g, 'vydra', 'Ján, zostaň. Niekto musí strážiť škatule.', 'Ján, reste. Il faut bien que quelqu\'un garde les boîtes.');
    await g.animate(1500, (k) => g.fade(k));
    g.setFlag('ch9_done');
    await g.showMap('ch10');
    g.goScene('vl_kupe');
  }
})();
