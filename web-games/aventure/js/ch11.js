// Zajko Quest v2 « Circuit fermé » : chapitre 11 « La voiture noire » (Bratislava, samedi, fin d'après-midi).
// Scenes : le parvis de la television (tv_parvis) et le tram n° 9 (tram9, le decor du tram du chapitre 1).
// Conception : docs/Jeu-conception-v2.md, section 11. Charge apres ch10.js. Textes slovaques : premiere ecriture, a relire par un natif.
// Grammaire : Máte…? Nemáme…, dva / dve, les transports (električkou, deviatka), l'imperatif (Otvor).
(function () {
  const D = globalThis.ZG_DATA, L = globalThis.ZG_LIB;
  const { gab, andrea, box, say, W, H } = L;
  const S = D.scenes;
  const mk = L.mk5, twoPose = L.twoPose5, mato = L.mato5, katka = L.katka5;

  // ------------------------------------------------------------------ personnages, objets, cartes
  Object.assign(D.characters, {
    vratnik: { name: 'Vrátnik', icon: '💂', color: '#2a3a6a' },
    redaktorka: { name: 'Redaktorka', icon: '🎥', color: '#8a6a3a' },
    sofer: { name: 'Šofér', icon: '🕶️', color: '#222' },
    meteo: { name: 'Rosnička', icon: '🌦️', color: '#c04030' },
    technik: { name: 'Technik', icon: '🎚️', color: '#555' },
    korytnacka: { name: 'Pani korytnačka', icon: '🐢', color: '#6a8a3a' },
    revizor: D.characters.revizor || { name: 'Revízor', icon: '🎫', color: '#4a6ac0' },
  });
  Object.assign(D.items, {
    krabice: { sk: 'dve ťažké krabice', fr: 'deux boîtes lourdes', icon: 'art/obj_krabica.png' },
    plan: { sk: 'plán mesta', fr: 'le plan de la ville', icon: 'art/item_plan.png' },
    listky4: { sk: 'štyri lístky', fr: 'quatre tickets', icon: 'art/item_listky4.png' },
    listky4_ok: { sk: 'označené lístky', fr: 'les tickets compostés', icon: 'art/item_listky4.png' },
  });
  D.preload = (D.preload || []).concat(['art/tv_parvis.webp', 'art/tram_zapisnik.webp', 'art/obj_zlty_papier.png', 'art/obj_mobil_drziak.png',
    'art/item_zapisnik_z.png', 'art/pan_cold.png', 'art/pan_form.png', 'art/sofer_up.png', 'art/sofer_left.png', 'art/sofer_back.png',
    'art/redaktorka_watch.png', 'art/redaktorka_two.png', 'art/redaktorka_five.png', 'art/vratnik_phone.png']);
  Object.assign(D.board.cards, {
    tri_minuty: { icon: '⏱️', sk: 'Redaktorka: dve minúty v priamom prenose. Päť s originálom.', fr: 'La rédactrice : deux minutes en direct. Cinq avec un original.' },
    original: { icon: '📗', sk: 'Originál: Andrein zápisník je v jeho aute', fr: 'L\'original : le carnet d\'Andrea est dans sa voiture' },
    zapisnik_spat: { icon: '📗', sk: 'Zápisník je späť. Dva roky čísel.', fr: 'Le carnet est revenu. Deux ans de chiffres.' },
    bez_usmevu: { icon: '😐', sk: 'Pán na chodníku. Už sa neusmieva.', fr: 'Le monsieur sur le trottoir. Il ne sourit plus.' },
    zlty_papier: { icon: '📒', sk: 'Žltý papier: „Merania overené. Údaje správne. Nešíriť.“ (dôkaz č. 9)', fr: 'Le papier jaune : « Mesures vérifiées. Chiffres corrects. Ne pas diffuser. » (pièce n° 9)' },
    kto_zlty: { icon: '❓', sk: 'Kto napísal žltý papier?', fr: 'Qui a écrit le papier jaune ?' },
  });

  // ------------------------------------------------------------------ outils
  const GK = 451 / 341, AK = 481 / 355, MK = 500 / 350, KK = 420 / 348;   // planche « la bande au parking » -> unités des personnages
  const gab11 = (x, y) => { const s = gab(x, y); Object.assign(s.poses, { map: { img: 'art/gab_map.png', h: 341 * GK }, left: { img: 'art/gab_left.png', h: 349 * GK }, stuck: { img: 'art/gab_stuck.png', h: 335 * GK } }); return s; };
  const andrea11 = (x, face, y) => { const s = andrea(x, face, y); Object.assign(s.poses, { zapisnik: { img: 'art/andrea_zapisnik.png', h: 355 * AK }, hug: { img: 'art/andrea_hug.png', h: 355 * AK } }); return s; };
  const mato11 = (x, y, face, pose) => { const s = mato(x, y, face, pose || 'boxes'); Object.assign(s.poses, { boxes: { img: 'art/mato_boxes.png', h: 481 }, tie: { img: 'art/mato_tie.png', h: 354 * MK }, finger: { img: 'art/mato_finger.png', h: 288 * MK } }); return s; };
  const katka11 = (x, y, face, pose) => { const s = katka(x, y, face, pose || 'type'); Object.assign(s.poses, { reach: { img: 'art/katka_reach.png', h: 292 * KK } }); return s; };
  const VYDRA = { arms: 350, point: 349, read: 357, sad: 322 };
  const vydra = (x, y, face) => mk('vydra', 'vydra_', VYDRA, 350, 175, x, y, face, 'arms', { abs: true });
  const vratnik = () => mk('vratnik', 'vratnik_', { ask: 346, no: 350, point: 342, phone: 344 }, 346, 225, 250, 655, 1, 'no', { abs: true });
  const redaktorka = () => mk('redaktorka', 'redaktorka_', { watch: 351, arms: 347, two: 346, five: 352 }, 350, 220, 640, 650, 1, 'arms', { abs: true, hidden: true });
  const SOFER_CAR = [1652, 606], SOFER_SHADE = [1290, 660];
  const sofer = () => mk('sofer', 'sofer_', { lean: 352, up: 358, left: 352, back: 357 }, 352, 205, SOFER_CAR[0], SOFER_CAR[1], 1, 'lean', { abs: true });
  const choose = async (g, opts) => g.choice(opts.map((o) => ({ sk: o, fr: '' })), { noFr: true });
  const rank = (h) => (h.sprite ? 2 : h.top ? 3 : 1);
  const BTN = (x, y, w, t) => ({ x, y, w, h: 50, t });
  const inR = (p, r) => p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h;
  const button = (c, b, col) => { c.fillStyle = col || '#3a4a6a'; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#fff'; c.font = '700 20px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const wrap = (c, txt, x, y, w, lh) => { const words = txt.split(' '); let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > w && line) { c.fillText(line, x, y); y += lh; line = wd; } else line = t; } if (line) c.fillText(line, x, y); return y; };

  // ================================================================== 1. la redactrice : trois pieces, pas huit
  const PIECES = ['permis', 'register_nula', 'fotka_vykop', 'web_kopia', 'video', 'dodak', 'merac180', 'vydra_data'];
  const STRONG = ['video', 'dodak', 'merac180', 'vydra_data'];
  const WEAK = { permis: 'Lístok s nulou? To je len lístok.', register_nula: 'Register? Sucho je sucho. Nič nedokazuje.', fotka_vykop: 'Výkop? Na kábel sa kope tiež.', web_kopia: 'Kópia webu. Kópie nikoho nepresvedčia.' };
  const pieceRect = (i) => ({ x: 70 + (i % 4) * 290, y: 150 + Math.floor(i / 4) * 200, w: 270, h: 170 });
  const SHOW = BTN(520, 600, 240, 'Ukázať tri');
  const redakPanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(14,16,24,.97)'; c.fillRect(0, 0, W, H);
      const left = Math.max(0, 180 - Math.floor(E.t - st.t0));
      c.fillStyle = '#ffe9b0'; c.font = '700 26px system-ui'; c.textAlign = 'center';
      c.fillText('Tri minúty. Ukážte mi tri najsilnejšie dôkazy. Nie osem.', W / 2, 60);
      if (E.showFr) { c.fillStyle = '#9aa6c0'; c.font = 'italic 17px system-ui'; c.fillText('Trois minutes. Montrez-moi les trois pièces les plus fortes. Pas huit.', W / 2, 88); }
      c.fillStyle = left < 30 ? '#ff8a70' : '#e8eef8'; c.font = '900 30px monospace'; c.fillText(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, W / 2, 128);
      PIECES.forEach((id, i) => {
        const r = pieceRect(i), cd = D.board.cards[id] || { sk: id, icon: '?' }, sel = st.sel.includes(id);
        c.fillStyle = sel ? '#f6e4a8' : '#efe8d8'; c.fillRect(r.x, r.y, r.w, r.h);
        c.strokeStyle = sel ? '#d08a10' : '#6a5a40'; c.lineWidth = sel ? 6 : 2; c.strokeRect(r.x, r.y, r.w, r.h);
        c.fillStyle = '#2a1a10'; c.textAlign = 'left'; c.font = '30px system-ui'; c.fillText(cd.icon || '', r.x + 12, r.y + 40);
        c.font = '600 16px system-ui'; wrap(c, cd.sk, r.x + 12, r.y + 70, r.w - 24, 20);
      });
      c.textAlign = 'center';
      if (st.msg) { c.fillStyle = '#ffb0a0'; c.font = '700 20px system-ui'; c.fillText(st.msg, W / 2, 575); }
      c.textAlign = 'left';
      button(c, SHOW, st.sel.length === 3 ? '#2e7d4f' : '#555');
    },
    async click(p, st, g) {
      for (let i = 0; i < PIECES.length; i++) {
        if (!inR(p, pieceRect(i))) continue;
        const id = PIECES[i], k = st.sel.indexOf(id);
        if (k >= 0) st.sel.splice(k, 1); else if (st.sel.length < 3) st.sel.push(id);
        st.msg = ''; g.sfx('prise'); return null;
      }
      if (inR(p, SHOW) && st.sel.length === 3) {
        const weak = st.sel.find((id) => !STRONG.includes(id));
        if (weak) { st.msg = 'Redaktorka: ' + WEAK[weak]; st.sel = st.sel.filter((id) => id !== weak); g.sfx('non'); st.miss = (st.miss || 0) + 1; return null; }
        await g.sleep(400); return { done: true };
      }
      return null;
    },
  };

  // ================================================================== 2. le parvis de la television
  const CAR3_DASH = [1795, 505];
  S.tv_parvis = {
    chapter: 'ch11', title: { sk: 'Pred televíziou', fr: 'Devant la télévision' }, tint: ['#a8c8f0', '#f8e8c0'],
    bg: 'art/tv_parvis.webp', worldW: 2160,
    player: 'fox', floor: [[0, 610], [2160, 610], [2160, 712], [0, 712]], scale: { y0: 610, s0: 0.40, y1: 712, s1: 0.48 },
    sprites: [gab11(560, 670), andrea11(790, 1, 662), mato11(960, 672, 1, 'boxes'), katka11(1050, 676, 1, 'type'), vydra(870, 660, 1),
      vratnik(), redaktorka(), sofer(),
      twoPose('meteo', 'meteo_a', 'meteo_b', 470, 640, 170, { min: 2, max: 4, hold: [1.5, 2.5] }),
      twoPose('technik', 'technik_a', 'technik_b', 1150, 668, 170, { min: 4, max: 8, hold: [2, 3] }),
      twoPose('holuby', 'holuby2_a', 'holuby2_b', 1170, 700, 52, { min: 2, max: 5, hold: [1, 2] })],
    ambient: [
      { imgs: ['art/tv_vlajka_a.png', 'art/tv_vlajka_b.png'], fps: 1.6, x: 1215, y: 360, w: 84 },
      { imgs: ['art/anten_a.png', 'art/anten_b.png'], fps: 0.5, x: 2045, y: 270, w: 50 },
      { imgs: ['art/lesk_a.png', 'art/lesk_b.png'], fps: 1.2, x: 1700, y: 515, w: 34 },
      { sweep: { area: [0, 0, 2160, 610], period: 16, a: 0.05 } }],
    overlay(c, g, E) {
      // le panneau de l'arret : trois lignes
      c.save(); c.font = '700 11px system-ui'; c.textAlign = 'left';
      c.font = '700 10px system-ui';
      [['4', 'SNP'], ['7', 'Stanica'], ['9', 'Hrad']].forEach(([n, t], i) => { c.fillStyle = '#c02020'; c.fillText(n, 1886, 476 + i * 24); c.fillStyle = '#1a2a6a'; c.fillText(t, 1896, 476 + i * 24); });
      c.restore();
      // le telephone qui s'allume sur le tableau de bord de la voiture de droite
      if (g.flag('auto_found')) { const a = 0.55 + 0.45 * Math.sin(g.time() * 6); c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(CAR3_DASH[0], CAR3_DASH[1], 0, CAR3_DASH[0], CAR3_DASH[1], 26); gr.addColorStop(0, `rgba(220,240,255,${a})`); gr.addColorStop(1, 'rgba(220,240,255,0)'); c.fillStyle = gr; c.fillRect(CAR3_DASH[0] - 26, CAR3_DASH[1] - 26, 52, 52); c.restore(); }
      // le carnet vert sur la banquette arriere
      if (g.flag('auto_found') && !g.flag('zapisnik_ok')) { const im = E.img('art/item_zapisnik_z.png'); if (im && im.naturalWidth) c.drawImage(im, 1700, 506, 22, 21); }
    },
    front(c, g, E) {
      if (!g.flag('divert')) return;
      // deux jauges : la patience du chauffeur et le bras de Katka
      const cam = E.camX || 0, x = cam + 30;
      const bar = (y, lab, v, max, col) => { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, y, 300, 34); c.fillStyle = '#fff'; c.font = '700 15px system-ui'; c.fillText(lab, x + 8, y + 22); for (let i = 0; i < max; i++) { c.fillStyle = i < v ? col : 'rgba(255,255,255,.18)'; c.fillRect(x + 170 + i * 42, y + 8, 36, 18); } };
      bar(80, 'Šofér: trpezlivosť', g.flagv('pat') || 0, 3, '#e0a030');
      bar(120, 'Katka: ruka v aute', g.flagv('arm') || 0, 3, '#50b070');
    },
    hotspots: [
      { id: 'budova', name: { sk: 'televízia', fr: 'la télévision' }, poly: box(300, 0, 1110, 560),
        look: { sk: 'Obrátená pyramída z hrdze a skla. Slovenská televízia. Zvnútra sa vysiela celá krajina.', fr: 'Une pyramide renversée de rouille et de verre. La télévision slovaque. De là, on diffuse tout le pays.', words: [['obrátený', 'renversé']] } },
      { id: 'dvere', name: { sk: 'vchod', fr: 'l\'entrée' }, poly: box(560, 450, 900, 575), walk: [720, 660],
        async onUse(g) { await say(g, 'vratnik', 'Bez pozvánky nikto dnu!', 'Sans invitation, personne n\'entre !', [['pozvánka', 'l\'invitation']]); } },
      { id: 'stojan', name: { sk: 'stojan s plánmi mesta', fr: 'le présentoir à plans' }, poly: box(40, 480, 140, 640), walk: [150, 670],
        async onUse(g) {
          if (g.has('plan') || g.flag('plan_used')) { await say(g, 'fox', 'Jeden plán stačí.', 'Un plan suffit.'); return; }
          g.give('plan'); await say(g, 'fox', 'Plán mesta. Zadarmo. Turisti ho majú vždy v ruke.', 'Un plan de la ville. Gratuit. Les touristes l\'ont toujours à la main.', [['plán mesta', 'le plan de la ville']]);
        } },
      { id: 'zastavka', name: { sk: 'zastávka električky', fr: 'l\'arrêt de tram' }, poly: box(1870, 380, 2120, 615), walk: [1990, 680],
        async onUse(g) { await tramStop(g); } },
      { id: 'auto1', name: { sk: 'čierne auto', fr: 'une voiture noire' }, poly: box(1405, 482, 1500, 582), walk: [1450, 680],
        async onUse(g) { await car(g, 1); } },
      { id: 'auto2', name: { sk: 'čierne auto', fr: 'une voiture noire' }, poly: box(1500, 482, 1598, 584), walk: [1550, 680],
        async onUse(g) { await car(g, 2); } },
      { id: 'auto3', name: { sk: 'čierne auto', fr: 'une voiture noire' }, poly: box(1598, 480, 1865, 586), walk: [1760, 685],
        async onUse(g) { await car(g, 3); } },
      { id: 'hrad', top: true, name: { sk: 'hrad', fr: 'le château' }, poly: box(1630, 220, 1950, 330),
        look: { sk: 'Bratislavský hrad. Biela krabica so štyrmi vežami. O siedmej je tam relácia.', fr: 'Le château de Bratislava. Une boîte blanche à quatre tours. À sept heures, l\'émission a lieu là-haut.', words: [['hrad', 'le château']] } },
      { id: 'meteo', sprite: 'meteo', name: { sk: 'rosnička', fr: 'la présentatrice météo' }, walk: [540, 670],
        async onUse(g) { await say(g, 'meteo', 'Na západe slnko, na východe… tiež slnko. Zajtra bude krásne.', 'À l\'ouest, du soleil ; à l\'est… du soleil aussi. Demain, il fera beau.', [['západ', 'l\'ouest'], ['východ', 'l\'est']]); } },
      { id: 'technik', sprite: 'technik', name: { sk: 'technik', fr: 'le technicien' }, walk: [1000, 680],
        async onUse(g) { await say(g, 'technik', 'Kábel na hrad. Sto metrov. Kto ho tam vynesie? Ja.', 'Un câble pour le château. Cent mètres. Qui va le monter là-haut ? Moi.', [['kábel', 'le câble']]); } },
      { id: 'holuby', sprite: 'holuby', name: { sk: 'holuby', fr: 'les pigeons' }, walk: [1120, 690],
        look: { sk: 'Dva holuby. Nemajú pozvánku a predsa sú tu.', fr: 'Deux pigeons. Ils n\'ont pas d\'invitation, et pourtant ils sont là.' } },
      { id: 'vratnik', sprite: 'vratnik', name: { sk: 'vrátnik', fr: 'le portier' }, walk: [360, 670],
        onItem: { krabice: async (g) => { await boxesOnCounter(g); }, vizitka: async (g) => { await say(g, 'vratnik', 'Vizitka? Ja nie som pán z vizitky.', 'Une carte de visite ? Je ne suis pas le monsieur de la carte.'); } },
        async onUse(g) { await porter(g); } },
      { id: 'redaktorka', sprite: 'redaktorka', name: { sk: 'redaktorka', fr: 'la rédactrice' }, walk: [700, 666],
        async onUse(g) { await editor(g); } },
      { id: 'sofer', sprite: 'sofer', name: { sk: 'šofér', fr: 'le chauffeur' }, walk: [1520, 680],
        onItem: { plan: async (g) => { await divert(g); } },
        async onUse(g) {
          if (g.flag('zapisnik_ok')) { await say(g, 'sofer', 'Hrad je tam hore. Ešte stále.', 'Le château est là-haut. Toujours.'); return; }
          if (g.has('plan') && g.flag('katka_ready')) { await divert(g); return; }
          g.pose('sofer', 'back');
          await say(g, 'sofer', 'Čo chceš?', 'Qu\'est-ce que tu veux ?');
          await say(g, 'fox', 'Nič. Nič.', 'Rien. Rien.');
          g.pose('sofer', null);
          if (g.flag('katka_ready') && !g.has('plan')) await say(g, 'katka', 'Gab. Buď turista. Turisti majú plán mesta.', 'Gab. Sois un touriste. Les touristes ont un plan de la ville.');
        } },
      { id: 'vydra', sprite: 'vydra', name: { sk: 'doktorka Vydrová', fr: 'la doctoresse Vydrová' }, walk: [700, 670],
        async onUse(g) { await say(g, 'vydra', g.flag('redak_ok') ? 'Dve minúty. Za tridsať rokov meraní. To je… efektívne.' : 'Tie krabice sú ťažké. Aj pre medveďa.', g.flag('redak_ok') ? 'Deux minutes. Pour trente ans de mesures. C\'est… efficace.' : 'Ces boîtes sont lourdes. Même pour un ours.'); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [780, 676],
        async onUse(g) { await say(g, 'mato', 'Nesiem dve krabice. Dve. Nie dva. Katka ma to naučila.', 'Je porte deux boîtes. Dve. Pas dva. C\'est Katka qui me l\'a appris.', [['dve krabice', 'deux boîtes (féminin)']]); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [1030, 676],
        onItem: { vizitka: async (g) => { await callCard(g); } },
        async onUse(g) {
          if (g.flag('redak_ok') && !g.flag('auto_found')) { await say(g, 'katka', 'Tri čierne autá. Ktoré je jeho? Máme jeho číslo… niekde.', 'Trois voitures noires. Laquelle est la sienne ? On a son numéro… quelque part.'); return; }
          await say(g, 'katka', 'Jedna čiarka batérie. Šetrím ju.', 'Une barre de batterie. Je l\'économise.');
        } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [640, 662],
        async onUse(g) { await say(g, 'andrea', g.flag('zapisnik_ok') ? 'Je môj. Konečne.' : 'Môj zápisník je tak blízko. Tri autá odtiaľto.', g.flag('zapisnik_ok') ? 'Il est à moi. Enfin.' : 'Mon carnet est si près. À trois voitures d\'ici.'); } },
    ],
    hints: [
      { id: 'c11_vratnik', when: (g) => !g.flag('redak_in'), levels: [
        { sk: 'Vrátnik nepustí nikoho bez pozvánky. Skúšaj.', fr: 'Le portier ne laisse entrer personne sans invitation. Essaie.' },
        { sk: 'Doktorka má dve veľmi ťažké krabice. Polož ich na pult.', fr: 'La doctoresse a deux boîtes très lourdes. Pose-les sur le comptoir.' } ] },
      { id: 'c11_redak', when: (g) => g.flag('redak_in') && !g.flag('redak_ok'), levels: [
        { sk: 'Redaktorka má tri minúty. Ukáž jej tri dôkazy.', fr: 'La rédactrice a trois minutes. Montre-lui trois pièces.' },
        { sk: 'Najsilnejšie sú tie o čerpadlách a o vode, nie kópie.', fr: 'Les plus fortes parlent des pompes et de l\'eau, pas les copies.' } ] },
      { id: 'c11_auto', when: (g) => g.flag('redak_ok') && !g.flag('auto_found'), levels: [
        { sk: 'Ktoré auto je jeho? Máš jeho vizitku z chaty.', fr: 'Quelle voiture est la sienne ? Tu as sa carte de visite du refuge.' },
        { sk: 'Daj vizitku Katke. Nech zavolá.', fr: 'Donne la carte à Katka. Qu\'elle appelle.' } ] },
      { id: 'c11_ruka', when: (g) => g.flag('auto_found') && !g.flag('katka_ready'), levels: [
        { sk: 'Okno je otvorené na desať centimetrov. Kto tam prestrčí ruku?', fr: 'La vitre est ouverte de dix centimètres. Qui peut y passer le bras ?' } ] },
      { id: 'c11_odlakat', when: (g) => g.flag('katka_ready') && !g.flag('zapisnik_ok'), levels: [
        { sk: 'Šofér je dva metre od auta. Odlákaj ho. Ako turista.', fr: 'Le chauffeur est à deux mètres. Éloigne-le. Comme un touriste.' },
        { sk: 'Turista má plán mesta. Je na stojane pri vrátnikovi.', fr: 'Un touriste a un plan. Il y en a sur le présentoir du portier.' },
        { sk: 'Spýtaj sa na hrad. Nie príliš hlúpo, nie príliš múdro.', fr: 'Demande le château. Pas trop bête, pas trop malin.' } ] },
      { id: 'c11_elektricka', when: (g) => g.flag('zapisnik_ok'), levels: [
        { sk: 'Na hrad električkou. Zastávka je vpravo.', fr: 'Au château en tram. L\'arrêt est à droite.' },
        { sk: 'Na tabuli: 9 → Hrad.', fr: 'Sur le panneau : 9 → Hrad.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('pokuta')) {
        g.setFlag('pokuta', false);
        g.spawn('fox', 1960, 685);
        await say(g, 'katka', 'Pokuta. Ešte raz. Kúpila som nové lístky. A tentoraz ich označíme!', 'Une amende. On recommence. J\'ai racheté des tickets. Et cette fois, on les composte !', [['pokuta', 'l\'amende'], ['označiť', 'composter']]);
        if (!g.has('listky4')) g.give('listky4');
        return;
      }
      if (g.flag('t0')) return;
      g.setFlag('t0');
      if (!g.has('krabice')) g.give('krabice');
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Bratislava, sobota, pol šiestej. Pred televíziou. Obrátená pyramída, vrátnik, závora.', 'Bratislava, samedi, cinq heures et demie. Devant la télévision. Une pyramide renversée, un portier, une barrière.', [['závora', 'la barrière']]);
      await say(g, 'vydra', 'O siedmej je relácia na hrade. Najprv musíme presvedčiť niekoho z televízie.', 'À sept heures, l\'émission a lieu au château. D\'abord, il faut convaincre quelqu\'un de la télévision.', [['presvedčiť', 'convaincre']]);
      await say(g, 'katka', 'A vrátnik vyzerá veľmi presvedčený. Že nie.', 'Et le portier a l\'air très convaincu. Que non.');
    },
  };
  S.tv_parvis.hotspots.sort((a, b) => rank(a) - rank(b));

  async function porter(g) {
    if (g.flag('redak_in')) { await say(g, 'vratnik', 'Redaktorka vás čaká. Ja nič nevidím.', 'La rédactrice vous attend. Moi, je ne vois rien.'); return; }
    if (!g.flag('poz_ask')) {
      g.pose('vratnik', 'ask');
      await say(g, 'vratnik', 'Máte pozvánku?', 'Vous avez une invitation ?', [['pozvánka', 'l\'invitation']]);
      for (;;) {
        const i = await choose(g, ['Nemáme.', 'Nemám.', 'Nemáte.']);
        if (i === 0) break;
        await say(g, 'andrea', i === 1 ? 'Sme piati. My: nemáme.' : '„Nemáte“ je on. My: nemáme.', i === 1 ? 'On est cinq. Nous : nemáme.' : '« Nemáte », c\'est lui. Nous : nemáme.', [['nemáme', 'nous n\'avons pas']]);
      }
      await say(g, 'fox', 'Nemáme.', 'On n\'en a pas.');
      g.pose('vratnik', 'no'); g.setFlag('poz_ask');
      await say(g, 'vratnik', 'Tak nemáte čo hľadať. Bez pozvánky nikto.', 'Alors vous n\'avez rien à faire ici. Sans invitation, personne.');
      return;
    }
    const i = await choose(g, ['Nerozumiem, som Francúz.', 'Katkin bratranec tu pracuje. V Žiline.', 'Maťo je dospelý. Pozrite na kravatu.', 'Nič.']);
    if (i === 0) { g.pose('vratnik', 'point'); await say(g, 'vratnik', 'Turistické informácie sú na stanici. Rovno, potom doľava.', 'L\'office du tourisme est à la gare. Tout droit, puis à gauche.'); }
    else if (i === 1) { await say(g, 'katka', 'Môj bratranec… pracuje v televízii. V Žiline.', 'Mon cousin… travaille à la télévision. À Žilina.'); await say(g, 'vratnik', 'Žilina je dvesto kilometrov odtiaľto.', 'Žilina, c\'est à deux cents kilomètres d\'ici.'); }
    else if (i === 2) { g.pose('mato', 'tie'); await say(g, 'mato', 'Dobrý deň. Ja som… dospelý.', 'Bonjour. Je suis… un adulte.', [['dospelý', 'adulte']]); g.pose('vratnik', 'no'); await say(g, 'vratnik', 'Pekná kravata. Nie.', 'Jolie cravate. Non.'); g.pose('mato', 'boxes'); }
    else return;
    g.pose('vratnik', 'no');
    g.setFlag('tries', (g.flagv('tries') || 0) + 1);
    if (g.flagv('tries') === 2) await say(g, 'vydra', 'Deti. Nechajte to na mňa. Ja mám krabice.', 'Les enfants. Laissez-moi faire. Moi, j\'ai des boîtes.');
  }

  async function boxesOnCounter(g) {
    if (!g.flag('poz_ask')) { await porter(g); return; }
    await say(g, 'katka', 'Povedz mu, čo nesieme. Krabica je ona: dve.', 'Dis-lui ce qu\'on porte. Une boîte, c\'est féminin : dve.');
    for (;;) {
      const i = await choose(g, ['Máme dve veľmi ťažké krabice.', 'Máme dva veľmi ťažké krabice.', 'Máme dvoch veľmi ťažkých krabíc.']);
      if (i === 0) break;
      await say(g, 'katka', i === 1 ? 'Dva je pre chlapov. Dva stoly, dve krabice.' : 'To je pre ľudí. Krabice: dve.', i === 1 ? '« Dva », c\'est pour le masculin. Dva stoly, dve krabice.' : 'Ça, c\'est pour des personnes. Des boîtes : dve.', [['dve', 'deux (féminin)']]);
    }
    await say(g, 'fox', 'Máme dve veľmi ťažké krabice.', 'On a deux boîtes très lourdes.');
    g.take('krabice');
    g.pose('vydra', 'point');
    await say(g, 'vydra', 'Mám dve veľmi ťažké krabice a ďalej ich nenesiem. Zavolajte niekoho.', 'J\'ai deux boîtes très lourdes et je ne les porte pas plus loin. Appelez quelqu\'un.', [['zavolať', 'appeler']]);
    g.pose('vydra', null);
    g.pose('vratnik', 'phone');
    await say(g, 'vratnik', 'Haló? Je tu vydra. S krabicami. Áno, tá vydra.', 'Allô ? Il y a une loutre. Avec des boîtes. Oui, cette loutre-là.');
    g.pose('vratnik', 'no');
    g.spawn('redaktorka', 640, 650); g.pose('redaktorka', 'arms');
    g.setFlag('redak_in');
    await say(g, 'redaktorka', 'Doktorka Vydrová? Dvadsať rokov vás chcem pozvať. A vy prídete v sobotu o piatej.', 'Docteure Vydrová ? Ça fait vingt ans que je veux vous inviter. Et vous venez un samedi à cinq heures.');
    await say(g, 'vydra', 'Prišla som s deťmi. Majú dôkazy.', 'Je suis venue avec des enfants. Ils ont des preuves.');
  }

  async function editor(g) {
    if (g.flag('redak_ok')) { g.pose('redaktorka', 'five'); await say(g, 'redaktorka', 'Päť minút s originálom. O siedmej, na hrade. Neskorte.', 'Cinq minutes avec un original. À sept heures, au château. Ne soyez pas en retard.'); g.pose('redaktorka', 'arms'); return; }
    g.pose('redaktorka', 'watch');
    await say(g, 'redaktorka', 'Tri minúty. Stopky bežia.', 'Trois minutes. Le chrono tourne.', [['stopky', 'le chronomètre']]);
    const r = await g.openPanel(redakPanel, { sel: [], msg: '', t0: g.time() });
    if (!r) { g.pose('redaktorka', 'arms'); await say(g, 'redaktorka', 'Keď budete pripravení. Ale rýchlo.', 'Quand vous serez prêts. Mais vite.'); return; }
    g.pose('redaktorka', 'two');
    await say(g, 'redaktorka', 'Dobre. Dve minúty v priamom prenose. O siedmej, na hrade.', 'Bien. Deux minutes en direct. À sept heures, au château.', [['priamy prenos', 'le direct']]);
    g.pose('redaktorka', 'five');
    await say(g, 'redaktorka', 'Päť minút, ak prinesiete originál. Kópie nevysielam.', 'Cinq minutes si vous apportez un original. Je ne diffuse pas de copies.', [['originál', 'l\'original']]);
    g.addCard('tri_minuty');
    g.pose('redaktorka', 'arms');
    g.pose('andrea', 'point');
    await say(g, 'andrea', 'Originál je môj zápisník. A ten je… tam. V jeho aute.', 'L\'original, c\'est mon carnet. Et il est… là-bas. Dans sa voiture.');
    g.pose('andrea', null);
    g.addCard('original'); g.setFlag('redak_ok');
  }

  async function callCard(g) {
    if (!g.flag('redak_ok')) { await say(g, 'katka', 'Jeho vizitka. Na čo by sme mu volali?', 'Sa carte. Pourquoi on l\'appellerait ?'); return; }
    if (g.flag('auto_found')) { await say(g, 'katka', 'Už sme ho našli. Tretie auto.', 'On l\'a déjà trouvée. La troisième voiture.'); return; }
    await say(g, 'katka', 'Jedna čiarka. Volám…', 'Une barre. J\'appelle…');
    g.sfx('pad');
    g.setFlag('auto_found');
    await say(g, 'narrator', 'V treťom aute sa rozsvieti displej telefónu. Na palubnej doske. Nikto ho nezdvihne.', 'Dans la troisième voiture, un écran de téléphone s\'allume. Sur le tableau de bord. Personne ne décroche.', [['palubná doska', 'le tableau de bord']]);
    await say(g, 'katka', 'Tretie. A zadné okno je otvorené.', 'La troisième. Et la vitre arrière est ouverte.');
  }

  async function car(g, n) {
    if (g.flag('zapisnik_ok')) { await say(g, 'fox', 'Auto ako auto. Teraz prázdne.', 'Une voiture comme une autre. Vide, maintenant.'); return; }
    if (!g.flag('auto_found')) { await say(g, 'fox', 'Tri čierne autá. Rovnaké. Ktoré je jeho?', 'Trois voitures noires. Identiques. Laquelle est la sienne ?'); return; }
    if (n !== 3) { await say(g, 'fox', 'Toto nie. Telefón svieti v tom treťom.', 'Pas celle-là. Le téléphone brille dans la troisième.'); return; }
    await say(g, 'fox', 'Zadné okno je otvorené na desať centimetrov. Na sedadle: zelený zápisník.', 'La vitre arrière est ouverte de dix centimètres. Sur la banquette : un carnet vert.', [['okno', 'la vitre / la fenêtre']]);
    if (g.flag('katka_ready')) { await say(g, 'katka', 'Som pripravená. Odlákaj šoféra.', 'Je suis prête. Éloigne le chauffeur.'); return; }
    await say(g, 'katka', 'Kto tam prestrčí ruku?', 'Qui peut y passer le bras ?');
    for (;;) {
      const i = await choose(g, ['Maťo.', 'Ja.', 'Katka.']);
      if (i === 0) { g.pose('mato', 'finger'); await say(g, 'mato', 'Ani prst. Ani necht.', 'Pas un doigt. Pas un ongle.', [['prst', 'le doigt']]); g.pose('mato', 'boxes'); continue; }
      if (i === 1) { g.pose('fox', 'stuck'); await say(g, 'fox', 'Aú. Rukáv. Zasekol sa.', 'Aïe. La manche. Elle est coincée.', [['rukáv', 'la manche']]); g.pose('fox', null); continue; }
      break;
    }
    await say(g, 'katka', 'Ja. Mám najmenšie ruky. Ale šofér je dva metre od auta. Gab, odlákaj ho.', 'Moi. J\'ai les plus petites mains. Mais le chauffeur est à deux mètres. Gab, éloigne-le.', [['odlákať', 'attirer ailleurs']]);
    g.setFlag('katka_ready');
  }

  // ------------------------------------------------------------------ la diversion : le touriste perdu (deux jauges)
  const STEPS = [
    { good: 'Prepáčte, kde je hrad?', smart: 'Hrad je tam hore, však? Ďakujem.', dumb: 'Hrad? Hrad? HRAD?',
      after: async (g) => { g.pose('sofer', 'up'); await say(g, 'sofer', 'Tam hore.', 'Là-haut.', [['tam hore', 'là-haut']]); } },
    { good: 'Hore vpravo?', smart: 'Aha, jasné. Hore. Vidím ho.', dumb: 'Hore… alebo dole?',
      after: async (g) => { g.spawn('sofer', 1450, 655); g.face('sofer', 1); g.pose('sofer', 'left'); await say(g, 'sofer', 'Vľavo.', 'À gauche.', [['vľavo', 'à gauche']]); } },
    { good: 'Túto ľavú?', smart: 'Vľavo. Rozumiem. Ďakujem.', dumb: 'Čo je to vľavo?', gab: 'left',
      after: async (g) => { await say(g, 'sofer', 'Nie, tú druhú… Poď sem. Do tieňa. Pozri: tam.', 'Non, l\'autre… Viens ici. À l\'ombre. Regarde : là.', [['tieň', 'l\'ombre']]); g.spawn('sofer', SOFER_SHADE[0], SOFER_SHADE[1]); g.face('sofer', -1); g.pose('sofer', 'left'); } },
  ];
  async function divert(g) {
    if (g.flag('zapisnik_ok')) return;
    if (!g.flag('katka_ready')) { await say(g, 'fox', 'Najprv vymyslime, kto vytiahne zápisník.', 'D\'abord, voyons qui attrapera le carnet.'); return; }
    if (!g.has('plan')) { await say(g, 'katka', 'Turisti majú plán mesta. Ty nemáš nič.', 'Les touristes ont un plan de la ville. Toi, tu n\'as rien.'); return; }
    g.setFlag('divert'); g.setFlag('pat', 3); g.setFlag('arm', 0);
    g.pose('fox', 'map');
    await say(g, 'narrator', 'Gab rozloží plán. Hore nohami. Katka sa potichu presunie k tretiemu autu.', 'Gab déplie le plan. À l\'envers. Katka se glisse sans bruit vers la troisième voiture.', [['hore nohami', 'à l\'envers']]);
    g.spawn('katka', 1735, 676); g.pose('katka', 'reach');
    let k = 0;
    while (k < STEPS.length) {
      const st = STEPS[k], opts = [st.good, st.smart, st.dumb];
      const order = [[0, 1, 2], [2, 0, 1], [1, 2, 0]][k % 3];
      const i = order[await choose(g, order.map((j) => opts[j]))];
      if (st.gab && i === 0) g.pose('fox', 'left');
      await say(g, 'fox', opts[i], '');
      if (i === 0) { await st.after(g); k++; g.setFlag('arm', k); g.pose('fox', 'map'); continue; }
      if (i === 1) {
        g.pose('sofer', 'back');
        await say(g, 'sofer', 'Dobre. Tak zbohom.', 'Bon. Alors au revoir.');
        await say(g, 'narrator', 'Otočí sa k autu. Katka v poslednej chvíli vytiahne labu.', 'Il se retourne vers la voiture. Katka retire la patte au dernier moment.', [['laba', 'la patte']]);
        return resetDivert(g);
      }
      g.setFlag('pat', (g.flagv('pat') || 0) - 1);
      g.pose('sofer', 'back');
      await say(g, 'sofer', g.flagv('pat') > 0 ? 'Hm. Si v poriadku?' : 'Nemám čas na turistov.', g.flagv('pat') > 0 ? 'Hm. Ça va, toi ?' : 'Je n\'ai pas de temps pour les touristes.');
      if (g.flagv('pat') <= 0) return resetDivert(g);
    }
    // le carnet !
    await say(g, 'narrator', 'Za jeho chrbtom: ruka v okne, zelený zápisník, ruka von.', 'Dans son dos : une patte dans la vitre, un carnet vert, la patte dehors.');
    g.setFlag('zapisnik_ok');
    for (;;) {
      const i = await choose(g, ['Ďakujem veľmi pekne.', 'Ďakujem veľa.']);
      if (i === 1) { await say(g, 'fox', 'Ďakujem ve… nie. Už nie.', 'Merci beau… non. Plus maintenant.'); }
      break;
    }
    await say(g, 'fox', 'Ďakujem veľmi pekne.', 'Merci beaucoup.', [['ďakujem veľmi pekne', 'merci beaucoup']]);
    await say(g, 'sofer', '…Prosím.', '…De rien.');
    g.setFlag('divert', false); g.pose('fox', null); g.take('plan'); g.setFlag('plan_used');
    g.spawn('sofer', SOFER_CAR[0], SOFER_CAR[1]); g.face('sofer', 1); g.pose('sofer', null);
    g.spawn('katka', 1830, 680); g.pose('katka', null);
    g.give('zapisnik');
    g.pose('andrea', 'hug');
    await say(g, 'andrea', 'Môj zápisník.', 'Mon carnet.');
    await say(g, 'katka', 'Rýchlo. Na hrad. Električkou, kým si to šofér všimne.', 'Vite. Au château. En tram, avant que le chauffeur s\'en rende compte.', [['električkou', 'en tram']]);
    g.addCard('zapisnik_spat');
    g.pose('andrea', null);
  }
  async function resetDivert(g) {
    g.setFlag('divert', false); g.setFlag('arm', 0);
    g.pose('fox', null); g.pose('katka', null); g.spawn('katka', 1830, 680);
    g.spawn('sofer', SOFER_CAR[0], SOFER_CAR[1]); g.face('sofer', 1); g.pose('sofer', null);
    await say(g, 'katka', 'Nič. Odznova. Nie príliš hlúpo, nie príliš múdro.', 'Raté. On recommence. Pas trop bête, pas trop malin.');
  }

  async function tramStop(g) {
    if (!g.flag('zapisnik_ok')) { await say(g, 'fox', 'Zastávka. Bez zápisníka nikam nejdeme.', 'L\'arrêt. Sans le carnet, on ne va nulle part.'); return; }
    await say(g, 'katka', 'Ktorá električka ide na hrad?', 'Quel tram va au château ?');
    for (;;) {
      const i = await choose(g, ['Štvorka.', 'Sedmička.', 'Deviatka.']);
      if (i === 2) break;
      await say(g, 'katka', i === 0 ? 'Štvorka ide na Námestie SNP. Pozri na tabuľu.' : 'Sedmička ide na stanicu. Domov ešte nejdeme.', i === 0 ? 'Le 4 va place SNP. Regarde le panneau.' : 'Le 7 va à la gare. On ne rentre pas encore.');
    }
    await say(g, 'fox', 'Deviatka. Deväť, hrad.', 'Le 9. Neuf, château.', [['deviatka', 'le (tram) 9']]);
    if (!g.has('listky4') && !g.has('listky4_ok')) { g.give('listky4'); await say(g, 'katka', 'Štyri lístky v aplikácii. Posledná čiarka batérie. Nezabudnite ich označiť!', 'Quatre tickets sur l\'appli. Dernière barre de batterie. N\'oubliez pas de les composter !'); }
    await g.animate(1000, (k) => g.fade(k));
    g.goScene('tram9');
  }

  // ================================================================== 3. le tram n° 9
  const TW = 2160, SEAT = [1838, 578];
  const REV = { idle: 512, ask: 509, check: 488, nod: 514, arms: 512, write: 502, point: 503, salute: 509 };
  const revizor = (x, y) => ({ id: 'revizor', img: 'art/revizor2_idle.png', x, y, h: REV.idle, hidden: true, speed: 312, scaleSpeed: true,
    walkSheet: { img: 'art/revizor2_walk.png', frames: 8, fps: 6, h: 515 },
    poses: Object.fromEntries(Object.entries(REV).map(([k, h]) => [k, { img: `art/revizor2_${k}.png`, h }])) });
  const pan11 = (x, y) => mk('pan', 'pan_', { idle: 542, talk: 541, watch: 528, form: 354 * 542 / 355 }, 1, 1, x, y, 1, 'idle', { hidden: true });

  // le carnet ouvert : deux ans de mesures (24 mois), la date entouree en rouge, la chute trois mois plus tard
  const MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const VAL = [41, 43, 44, 42, 40, 39, 41, 42, 22, 9, 4, 2, 1, 0, 0, 2, 1, 0, 0, 0, 1, 0, 0, 0];
  const RED = 5, DROP = 8;   // jún (entouré), september : trois mois après
  const barX = (i) => 250 + i * 33.5 + (i >= 12 ? 40 : 0), BASE = 560;
  const notebookPanel = {
    draw(c, st, E) {
      c.fillStyle = '#100c08'; c.fillRect(0, 0, W, H);
      const bg = E.img('art/tram_zapisnik.webp'); if (bg && bg.naturalWidth) c.drawImage(bg, 0, 0, W, H);
      c.fillStyle = '#2a2a50'; c.textAlign = 'center'; c.font = '700 20px system-ui';
      c.fillText(st.found ? 'Tu. Tri mesiace po červenom krúžku.' : 'Potok Raj, l/s. Kde čísla padajú?', 640, 105);
      if (E.showFr) { c.font = 'italic 15px system-ui'; c.fillStyle = '#5a5a80'; c.fillText(st.found ? 'Là. Trois mois après le cercle rouge.' : 'Le ruisseau Raj, en l/s. Où les chiffres tombent-ils ?', 640, 128); }
      c.font = '600 14px system-ui';
      c.fillStyle = '#3a3a60'; c.fillText('2024', 450, 600); c.fillText('2025', 890, 600);
      for (let i = 0; i < 24; i++) {
        const x = barX(i), h = VAL[i] * 8;
        c.fillStyle = st.found && i >= DROP ? '#c04030' : '#2a4a8a';
        c.fillRect(x, BASE - h, 22, h);
        c.fillStyle = '#3a3a60'; c.font = '600 12px system-ui'; c.fillText(MONTHS[i % 12], x + 11, BASE + 18);
        c.font = '13px "Comic Sans MS", system-ui'; c.fillText(String(VAL[i]), x + 11, BASE - h - 6);
      }
      // la date entouree en rouge (au stylo)
      c.strokeStyle = '#d02020'; c.lineWidth = 3; c.beginPath(); c.ellipse(barX(RED) + 11, BASE + 13, 20, 14, -0.1, 0, Math.PI * 2); c.stroke();
      if (st.msg) { c.fillStyle = '#a02010'; c.font = '700 18px system-ui'; c.fillText(st.msg, 640, 640); }
      if (st.found) {
        const yp = E.img('art/obj_zlty_papier.png');
        c.save(); c.translate(980, 300); c.rotate(0.06);
        if (yp && yp.naturalWidth) c.drawImage(yp, -150, -140, 300, 280);
        c.fillStyle = '#2a2010'; c.textAlign = 'left'; c.font = '700 17px "Courier New", monospace';
        ['Technický úsek.', 'Merania overené.', 'Údaje správne.', 'Nešíriť.'].forEach((t, i) => c.fillText(t, -110, -70 + i * 34));
        c.restore();
      }
      c.textAlign = 'left';
      if (st.found) { c.fillStyle = '#2e7d4f'; c.fillRect(1090, 650, 160, 46); c.fillStyle = '#fff'; c.font = '700 20px system-ui'; c.textAlign = 'center'; c.fillText('Ďalej', 1170, 680); c.textAlign = 'left'; }
    },
    async click(p, st, g) {
      if (st.found) { if (p[0] >= 1090 && p[1] >= 650) return { done: true }; return null; }
      for (let i = 0; i < 24; i++) {
        const x = barX(i);
        if (p[0] < x - 4 || p[0] > x + 26 || p[1] < 200 || p[1] > BASE + 30) continue;
        if (i === DROP) { st.found = true; st.msg = ''; g.sfx('prise'); }
        else { st.msg = i < DROP ? 'Tu ešte tečie.' : 'Tu už je po všetkom. Kedy to začalo?'; g.sfx('non'); }
        return null;
      }
      return null;
    },
  };

  S.tram9 = {
    chapter: 'ch11', title: { sk: 'Deviatka na Hrad', fr: 'Le 9, direction château' },
    bg: 'art/tram9_wide.webp', worldW: TW,   // le tram du ch. 1, avec le chateau de Bratislava par la vitre
    player: 'fox', floor: [[0, 590], [TW, 590], [TW, 712], [0, 712]], scale: { y0: 590, s0: 0.66, y1: 712, s1: 0.76 },
    sprites: [gab11(500, 660), Object.assign(andrea11(SEAT[0], -1, SEAT[1]), { pose: 'read' }), mato(820, 676, 1), katka(960, 680, 1, 'type'),
      twoPose('korytnacka', 'korytnacka_a', 'korytnacka_b', 1560, 578, 220, { min: 2, max: 4, hold: [0.8, 1.4] }, { face: -1 }),
      twoPose('kozel', 'kozel_a', 'kozel_b', 1108, 600, 260, { min: 4, max: 8, hold: [2, 3] }),
      revizor(355, 660), pan11(380, 660)],
    props: [{ img: 'art/obj_oznacovac2.png', x: 1945, y: 392, w: 46 }],
    ambient: [
      { imgs: ['art/drzadlo_a.png', 'art/drzadlo_b.png'], fps: 1.3, x: 760, y: 175, w: 60 },
      { imgs: ['art/drzadlo_b.png', 'art/drzadlo_a.png'], fps: 1.1, x: 1380, y: 175, w: 60 },
      { sweep: { area: [480, 170, 2050, 400], period: 7, a: 0.2 } }],
    overlay(c, g, E) {
      if (!g.flag('pan_out') || g.flag('pan_seen_done')) return;
      // par la vitre : le monsieur sur le trottoir, qui ne sourit plus
      const im = E.img('art/pan_cold.png'); if (!im || !im.naturalWidth) return;
      const t = g.time() - (g.flagv('pan_out_t') || 0), x = 1300 - t * 60;
      if (x < 500) return;
      c.save(); c.beginPath(); c.rect(480, 170, 1570, 230); c.clip(); c.globalAlpha = 0.9; c.drawImage(im, x, 300, 44, 146); c.restore();
    },
    hotspots: [
      { id: 'validator', name: { sk: 'označovač', fr: 'le composteur' }, poly: box(1052, 282, 1108, 372), walk: [990, 650],
        look: { sk: 'Predný označovač. MIMO PREVÁDZKY. Ako vždy.', fr: 'Le composteur de devant. HORS SERVICE. Comme toujours.' } },
      { id: 'validator2', name: { sk: 'označovač', fr: 'le composteur' }, poly: box(1920, 285, 1972, 380), walk: [1880, 650],
        onItem: { listky4: async (g) => { g.sfx('composteur'); g.take('listky4'); g.give('listky4_ok'); g.setFlag('stamped');
          await say(g, 'fox', 'Štyri lístky. Štyri cvaknutia. Označené.', 'Quatre tickets. Quatre clics. Compostés.', [['označený', 'composté']]);
          await control(g); } },
        async onUse(g) { await say(g, 'fox', g.flag('stamped') ? 'Označené. Ako v prvý deň.' : 'Ten funguje. Mám štyri lístky.', g.flag('stamped') ? 'Compostés. Comme le premier jour.' : 'Celui-là marche. J\'ai quatre tickets.'); } },
      { id: 'okno', name: { sk: 'okno', fr: 'la vitre' }, poly: box(480, 170, 1040, 400),
        look: { sk: 'Bratislava za sklom. Dunaj, mosty. A hrad, ktorý rastie v každej zákrute.', fr: 'Bratislava derrière la vitre. Le Danube, les ponts. Et le château, qui grandit à chaque virage.', words: [['zákruta', 'le virage']] } },
      { id: 'korytnacka', sprite: 'korytnacka', name: { sk: 'pani korytnačka', fr: 'la dame tortue' }, walk: [1480, 650],
        async onUse(g) { await say(g, 'korytnacka', 'Pletiem šál pre syna. Má päťdesiat rokov. Ale v noci je zima.', 'Je tricote une écharpe pour mon fils. Il a cinquante ans. Mais la nuit, il fait froid.'); } },
      { id: 'kozel', sprite: 'kozel', name: { sk: 'študent', fr: 'l\'étudiant' }, walk: [1180, 650],
        look: { sk: 'Študent spí. Prešiel svoju zastávku. Asi tri razy.', fr: 'L\'étudiant dort. Il a raté son arrêt. Trois fois, sans doute.' } },
      { id: 'revizor', sprite: 'revizor', name: { sk: 'revízor', fr: 'le contrôleur' }, walk: [600, 660],
        async onUse(g) { await say(g, 'revizor', 'Lístky máte v poriadku. To ma teší.', 'Vos tickets sont en ordre. Ça me fait plaisir.'); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [760, 676],
        async onUse(g) { await say(g, 'mato', 'Deviatka. Pamätám si prvý deň. Gab nevedel ani „lístok“.', 'Le 9. Je me souviens du premier jour. Gab ne savait même pas dire « lístok ».'); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [900, 680],
        async onUse(g) { await say(g, 'katka', 'Batéria: nula. Telefón je mŕtvy. Ale lístky sú kúpené.', 'Batterie : zéro. Le téléphone est mort. Mais les tickets sont achetés.'); } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [1760, 650],
        async onUse(g) {
          if (!g.flag('control_done')) { if (!g.flag('stamped')) { await control(g); return; } await say(g, 'andrea', 'Najprv nech prejde kontrola.', 'D\'abord, que le contrôle passe.'); return; }
          await notebook(g);
        } },
    ],
    hints: [
      { id: 'c11_oznac', when: (g) => !g.flag('stamped'), levels: [
        { sk: 'Ako v prvý deň: lístok treba označiť.', fr: 'Comme le premier jour : il faut composter le ticket.' },
        { sk: 'Predný označovač nefunguje. Zadný áno.', fr: 'Le composteur de devant ne marche pas. Celui du fond, si.' } ] },
      { id: 'c11_otvor', when: (g) => g.flag('control_done') && !g.flag('ch11_done'), levels: [
        { sk: 'Andrea má zápisník. Otvor ho.', fr: 'Andrea a le carnet. Ouvre-le.' },
        { sk: 'Kde čísla padajú? Pozri sa na červený krúžok.', fr: 'Où les chiffres tombent-ils ? Regarde le cercle rouge.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('tr0')) return;
      g.setFlag('tr0');
      g.fade(1); await g.animate(1200, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Električka číslo deväť. Smer Hrad. Tá istá električka ako prvý deň. Alebo jej sestra.', 'Le tram numéro neuf. Direction château. Le même tram que le premier jour. Ou sa sœur.');
      await say(g, 'andrea', 'Zápisník mám. Ale najprv lístky.', 'J\'ai le carnet. Mais d\'abord, les tickets.');
    },
  };
  S.tram9.hotspots.sort((a, b) => rank(a) - rank(b));

  // le controle : le monsieur monte de justesse, le controleur aussi
  async function control(g) {
    if (g.flag('control_done')) return;
    await say(g, 'narrator', 'Na zastávke niekto nastúpi na poslednú chvíľu. Oblek. Úsmev. A za ním čiapka.', 'À l\'arrêt, quelqu\'un monte au dernier moment. Un costume. Un sourire. Et derrière lui, une casquette.');
    g.spawn('pan', 470, 662); g.pose('pan', 'talk');
    await say(g, 'pan', 'Dobrý večer, deti. Pekný zápisník.', 'Bonsoir, les enfants. Joli carnet.');
    g.spawn('revizor', 355, 660);
    await g.walk('revizor', 620, 662);
    g.pose('revizor', 'ask');
    await say(g, 'revizor', 'Kontrola cestovných lístkov.', 'Contrôle des titres de transport.', [['kontrola', 'le contrôle']]);
    if (!g.flag('stamped')) {
      g.pose('revizor', 'point');
      await say(g, 'revizor', 'Neoznačené. Pokuta. Vystúpite so mnou.', 'Pas compostés. Amende. Vous descendez avec moi.', [['pokuta', 'l\'amende']]);
      g.pose('pan', 'watch');
      await say(g, 'narrator', 'Gab vystúpi s revízorom. Pán s úsmevom sa usmieva ešte viac.', 'Gab descend avec le contrôleur. Le monsieur au sourire sourit encore plus.');
      g.setFlag('pokuta'); g.setFlag('tr0', false); g.hide('pan'); g.hide('revizor');
      await g.animate(1000, (k) => g.fade(k));
      g.goScene('tv_parvis');
      return;
    }
    g.pose('revizor', 'check');
    await say(g, 'revizor', 'Štyri lístky, štyri pečiatky. V poriadku.', 'Quatre tickets, quatre tampons. En ordre.');
    g.pose('revizor', 'ask');
    await say(g, 'revizor', 'A vy, pane? Váš lístok.', 'Et vous, monsieur ? Votre ticket.');
    await say(g, 'pan', 'Som hovorca Zelenej vlny.', 'Je suis le porte-parole de Vague verte.', [['hovorca', 'le porte-parole']]);
    g.pose('revizor', 'nod');
    await say(g, 'revizor', 'Teší ma. Ja som revízor z deviatky. Váš lístok.', 'Enchanté. Moi, je suis le contrôleur du 9. Votre ticket.');
    await say(g, 'pan', '…Nemám.', '…Je n\'en ai pas.');
    g.pose('revizor', 'write'); g.pose('pan', 'form');
    await say(g, 'revizor', 'Pokuta. Formulár. Tri strany. Vystúpite so mnou na ďalšej.', 'Amende. Formulaire. Trois pages. Vous descendez avec moi au prochain arrêt.', [['formulár', 'le formulaire']]);
    await g.animate(700, (k) => g.fade(k * 0.7));
    g.hide('pan'); g.hide('revizor');
    g.setFlag('pan_out'); g.setFlag('pan_out_t', g.time());
    await g.animate(700, (k) => g.fade(0.7 * (1 - k)));
    await say(g, 'narrator', 'Za oknom, na chodníku: pán v obleku s formulárom. Električka sa pohne.', 'Par la vitre, sur le trottoir : le monsieur en costume avec son formulaire. Le tram repart.');
    await g.wait(1500);
    await say(g, 'katka', 'Pozrite. Už sa neusmieva.', 'Regardez. Il ne sourit plus.', [['usmievať sa', 'sourire']]);
    g.addCard('bez_usmevu');
    g.setFlag('control_done');
    await say(g, 'andrea', 'Gab. Poď sem. Otvor.', 'Gab. Viens. Ouvre.', [['otvoriť', 'ouvrir']]);
  }

  async function notebook(g) {
    if (g.flag('ch11_done')) return;
    g.pose('andrea', null);
    const r = await g.openPanel(notebookPanel, { found: false, msg: '' });
    if (!r) { await say(g, 'andrea', 'Pozri sa poriadne. Dva roky.', 'Regarde bien. Deux ans.'); return; }
    await say(g, 'andrea', 'Jún je zakrúžkovaný. Vtedy kopali. A v septembri: dvadsaťdva, deväť, štyri… nula.', 'Juin est entouré. C\'est là qu\'ils creusaient. Et en septembre : vingt-deux, neuf, quatre… zéro.');
    await say(g, 'katka', 'Tri mesiace. Ako na fotkách z druhej kapitoly. Výkop, potom sucho.', 'Trois mois. Comme sur les photos. La tranchée, puis la sécheresse.');
    await say(g, 'narrator', 'Medzi stranami: žltý papier. S pečiatkou.', 'Entre les pages : un papier jaune. Avec un tampon.', [['pečiatka', 'le tampon']]);
    for (;;) {
      const i = await choose(g, ['„Údaje správne“: čísla sú dobré.', '„Údaje správne“: čísla treba opraviť.', '„Údaje správne“: čísla sú zlé.']);
      if (i === 0) break;
      await say(g, 'andrea', 'Správne je ako „dobre“. Nie „opraviť“. Čísla sú dobré.', '« Správne », c\'est « juste », « correct ». Pas « corriger ». Les chiffres sont bons.', [['správne', 'correct, juste']]);
    }
    for (;;) {
      const i = await choose(g, ['„Nešíriť“: nikomu to neukazovať.', '„Nešíriť“: rýchlo to poslať všetkým.', '„Nešíriť“: zväčšiť to.']);
      if (i === 0) break;
      await say(g, 'andrea', 'Šíriť: posielať ďalej. Nešíriť: nie.', '« Šíriť » : faire circuler. « Nešíriť » : surtout pas.', [['nešíriť', 'ne pas diffuser']]);
    }
    await say(g, 'vydra', 'Niekto vo vnútri vedel, že čísla sú správne. A napísal: nešíriť.', 'Quelqu\'un, à l\'intérieur, savait que les chiffres étaient justes. Et il a écrit : ne pas diffuser.');
    g.addCard('zlty_papier'); g.addCard('kto_zlty');
    await say(g, 'narrator', 'Dôkaz číslo deväť. A nová otázka na tabuli: kto napísal žltý papier?', 'Pièce n° 9. Et une nouvelle question au tableau : qui a écrit le papier jaune ?');
    g.setFlag('ch11_done');
    await g.animate(1500, (k) => g.fade(k));
    await g.showMap('ch12');
    g.goScene('hr_zakulisie');
  }
})();
