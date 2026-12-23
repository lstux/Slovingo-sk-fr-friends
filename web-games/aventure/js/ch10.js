// Zajko Quest v2 « Circuit fermé » : chapitre 10 « L'offre » (le train pour Bratislava, samedi après-midi).
// Une seule scène : le compartiment (vl_kupe). La vitre est transparente : le paysage défile derrière (scene.under).
// Conception : docs/Jeu-conception-v2.md, section 10. Charge après ch9.js. Textes slovaques : première écriture, à relire par un natif.
// Grammaire : le discours rapporté (píše, že…), mal by som, l'accusatif des quantités (štyri horalky).
(function () {
  const D = globalThis.ZG_DATA, L = globalThis.ZG_LIB;
  const { gab, box, say, W, H } = L;
  const S = D.scenes;
  const mk = L.mk5, twoPose = L.twoPose5;

  // ------------------------------------------------------------------ personnages, objets, cartes
  Object.assign(D.characters, {
    predavac: { name: 'Predavač', icon: '🦔', color: '#9a7a4a' },
    vlakveduci: { name: 'Vlakvedúci', icon: '🎫', color: '#2a4a8a' },
    pletie: { name: 'Pani s pletením', icon: '🧶', color: '#a04a6a' },
  });
  Object.assign(D.items, {
    horalky: { sk: 'štyri horalky', fr: 'quatre horalky (gaufrettes)', icon: 'art/item_horalky.png' },
    orech_puk: { sk: 'rozlúsknuté orechy', fr: 'des noix cassées', icon: 'art/item_orech_puk.png' },
    ceruzka: { sk: 'ceruzka', fr: 'le crayon', icon: 'art/item_ceruzka.png' },
    drobne: D.items.drobne || { sk: 'drobné', fr: 'de la monnaie', icon: 'art/item_drobne.png' },
  });
  D.preload = (D.preload || []).concat(['art/vlak_kupe.webp', 'art/vlak_krajina.webp', 'art/vlak_stolik.webp', 'art/stlp.png', 'art/breza.png',
    'art/obj_stitok.png', 'art/item_studna.png', 'art/item_stipendium.png', 'art/item_ceruzka.png', 'art/vydra_spi_b.png',
    'art/pan_door.png', 'art/pan_offer.png', 'art/pan_finger.png', 'art/pan_wrist.png', 'art/pan_button.png', 'art/pan_leave.png']);
  Object.assign(D.board.cards, {
    lietadlo: { icon: '✈️', sk: 'Mama píše, že lietadlo letí zajtra o desiatej.', fr: 'Maman écrit que l\'avion part demain à dix heures.' },
    ponuka_studna: { icon: '🪣', sk: 'Ponuka 1: nová studňa pre dedinu', fr: 'Offre 1 : un puits neuf pour le village' },
    ponuka_stip: { icon: '🎓', sk: 'Ponuka 2: štipendium pre Andreu, päť rokov', fr: 'Offre 2 : une bourse pour Andrea, cinq ans' },
    vymenou: { icon: '🤐', sk: 'Výmenou: mlčať a pozerať televíziu', fr: 'En échange : se taire et regarder la télévision' },
    inak: { icon: '🏭', sk: 'Inak: dvesto ľudí bez práce', fr: 'Sinon : deux cents personnes sans travail' },
    babka_obe: { icon: '🐑', sk: 'Babka: pravdu. Ale nezatvorte fabriku na počítače.', fr: 'Babka : la vérité. Mais ne fermez pas l\'usine à ordinateurs.' },
    katka_studna: { icon: '🐹', sk: 'Katka: studňa je voda z inej dediny', fr: 'Katka : un puits, c\'est l\'eau d\'un autre village' },
    andrea_stip: { icon: '🐰', sk: 'Andrea: štipendium áno, ale nie jeho', fr: 'Andrea : la bourse, oui, mais pas la sienne' },
    mato_tak: { icon: '🐻', sk: 'Maťo: tak to treba tak povedať', fr: 'Maťo : alors il faut le dire comme ça' },
    veta: { icon: '📝', sk: 'Nechceme zatvoriť budovu. Chceme znova otvoriť potok.', fr: 'On ne veut pas fermer le bâtiment. On veut rouvrir le ruisseau.' },
  });

  // ------------------------------------------------------------------ outils
  // Les banquettes sont en biais : le bord du coussin va de (373, 565) à (547, 430) à gauche, et en miroir à droite.
  // Chacun est posé à sa profondeur, le bassin sur le coussin (les pieds pendent devant) : plus loin = plus haut et plus petit.
  const GAB_SEAT = [1335, 632], GAB_STAND = [1300, 706], SC = { y0: 560, s0: 0.68, y1: 712, s1: 0.92 };
  const GK = 1.0, GS = SC.s0 + (SC.s1 - SC.s0) * (GAB_SEAT[1] - SC.y0) / (SC.y1 - SC.y0);   // le renard n'est pas « abs »
  const gab10 = () => {
    const s = gab(GAB_STAND[0], GAB_STAND[1]); s.face = -1;
    Object.assign(s.poses, { read: { img: 'art/gab_read.png', h: 300 * GK / GS }, joke: { img: 'art/gab_joke.png', h: 344 * GK / GS } });
    return s;
  };
  const seated = (id, prefix, poses, k, x, y, face, base, extra) => mk(id, prefix, poses, 1, k, x, y, face, base, Object.assign({ abs: true }, extra || {}));
  const andrea10 = () => seated('andrea', 'andrea_', { ask: 304, paper: 353 }, 0.94, 1195, 570, -1, 'ask');
  const katka10 = () => seated('katka', 'katka_', { phone: 297, horalka: 289 }, 0.86, 1062, 512, -1, 'phone');
  const mato10 = () => seated('mato', 'mato_', { belly: 342, nut: 356, write: 324 }, 0.92, 385, 578, 1, 'belly');
  const vydra10 = () => seated('vydra', 'vydra_spi_', { a: 460, b: 460 }, 0.86, 205, 690, 1, 'a');
  const PAN = { door: 349, sit: 339, offer: 346, finger: 340, wrist: 346, button: 358, leave: 350 };
  const pan10 = () => mk('pan', 'pan_', PAN, 1, 1, 90, 704, 1, 'door', { abs: true, hidden: true });
  const DOOR = [90, 704], PAN_SEAT = [600, 545];
  const choose = async (g, opts) => g.choice(opts.map((o) => ({ sk: o, fr: '' })), { noFr: true });
  const rank = (h) => (h.sprite ? (['predavac', 'vlakveduci', 'pan'].includes(h.id) ? 2.5 : 2) : h.top ? 3 : 1);   // ceux de la porte passent devant la loutre
  // la loutre respire : 4 s par souffle, elle expire pendant la seconde moitié (on lui prend le crayon à ce moment-là)
  const exhale = (g) => (g.time() % 4) > 2.1;
  const stand = (g) => { g.pose('fox', null); g.spawn('fox', GAB_STAND[0], GAB_STAND[1]); g.face('fox', -1); };
  const sit = (g, pose) => { g.spawn('fox', GAB_SEAT[0], GAB_SEAT[1]); g.face('fox', -1); g.pose('fox', pose || 'read'); };

  // ================================================================== le panneau de la phrase (au dos de l'offre)
  const TOKENS = ['Nechceme', 'zatvoriť', 'budovu', 'Chceme', 'znova otvoriť', 'potok', 'studňu', 'otvoriť budovu', 'zatvoriť potok'];
  const FR = { Nechceme: 'on ne veut pas', zatvoriť: 'fermer', budovu: 'le bâtiment', Chceme: 'on veut', 'znova otvoriť': 'rouvrir', potok: 'le ruisseau', studňu: 'un puits', 'otvoriť budovu': 'ouvrir le bâtiment', 'zatvoriť potok': 'fermer le ruisseau' };
  const ANSWER = ['Nechceme', 'zatvoriť', 'budovu', 'Chceme', 'znova otvoriť', 'potok'];
  const ORDER = [6, 3, 1, 8, 4, 0, 7, 5, 2];   // ordre d'affichage des étiquettes (mélangé)
  const tokRect = (i) => (i < 5 ? { x: 30, y: 105 + i * 100, w: 230, h: 72 } : { x: 1020, y: 155 + (i - 5) * 100, w: 230, h: 72 });
  const slot = (k) => ({ x: 300 + (k % 3) * 215, y: (k < 3 ? 230 : 400), w: 205, h: 66 });
  const BACK = { x: 1090, y: 650, w: 160, h: 46 };
  const inR = (p, r) => p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h;
  const label = (c, E, r, txt, fr, a) => {
    const im = E.img('art/obj_stitok.png');
    c.globalAlpha = a == null ? 1 : a;
    if (im && im.naturalWidth) c.drawImage(im, r.x, r.y, r.w, r.h); else { c.fillStyle = '#f6eedc'; c.fillRect(r.x, r.y, r.w, r.h); }
    c.fillStyle = '#2a1a10'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let sz = 26; c.font = `700 ${sz}px system-ui`; while (sz > 12 && c.measureText(txt).width > r.w - 24) { sz--; c.font = `700 ${sz}px system-ui`; }
    c.fillText(txt, r.x + r.w / 2, r.y + r.h / 2 - (E.showFr && fr ? 7 : 0));
    if (E.showFr && fr) { c.font = 'italic 13px system-ui'; c.fillStyle = '#6a5a48'; c.fillText(fr, r.x + r.w / 2, r.y + r.h / 2 + 16); }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
  };
  const vetaPanel = {
    draw(c, st, E) {
      c.fillStyle = '#100c08'; c.fillRect(0, 0, W, H);
      const bg = E.img('art/vlak_stolik.webp'); if (bg && bg.naturalWidth) c.drawImage(bg, 0, 0, W, H);
      c.fillStyle = '#3a2a1a'; c.textAlign = 'center'; c.font = '700 22px system-ui';
      c.fillText('Maťo píše pomaly, veľkými písmenami. Čo napíše?', 640, 150);
      if (E.showFr) { c.font = 'italic 16px system-ui'; c.fillStyle = '#6a5a48'; c.fillText('Maťo écrit lentement, en grosses lettres. Qu\'écrit-il ?', 640, 176); }
      c.textAlign = 'left';
      for (let k = 0; k < 6; k++) {
        const r = slot(k);
        if (st.placed[k]) label(c, E, r, st.placed[k], FR[st.placed[k]]);
        else { c.strokeStyle = 'rgba(90,70,50,.55)'; c.setLineDash([7, 6]); c.lineWidth = 2; c.strokeRect(r.x, r.y, r.w, r.h); c.setLineDash([]); }
      }
            ORDER.forEach((ti, i) => { const t = TOKENS[ti]; if (!st.placed.includes(t)) label(c, E, tokRect(i), t, FR[t], st.wrong === t ? 0.5 : 1); });
      if (st.msg) { c.fillStyle = '#7a1a10'; c.textAlign = 'center'; c.font = '700 20px system-ui'; c.fillText(st.msg, 640, 560); c.textAlign = 'left'; }
      c.fillStyle = '#3a4a6a'; c.fillRect(BACK.x, BACK.y, BACK.w, BACK.h); c.fillStyle = '#fff'; c.font = '700 20px system-ui'; c.textAlign = 'center'; c.fillText('Späť', BACK.x + BACK.w / 2, BACK.y + 30); c.textAlign = 'left';
    },
    async click(p, st, g) {
      if (inR(p, BACK)) return { done: false };
      for (let i = 0; i < ORDER.length; i++) {
        const t = TOKENS[ORDER[i]];
        if (st.placed.includes(t) || !inR(p, tokRect(i))) continue;
        const k = st.placed.length;
        if (t === ANSWER[k]) {
          st.placed.push(t); st.msg = ''; st.wrong = null; g.sfx('prise');
          if (st.placed.length === 6) { await g.sleep(900); return { done: true }; }
        } else {
          st.wrong = t; g.sfx('non');
          st.msg = k < 3 ? 'Babka chce aj budovu. Čo nechceme?' : 'A čo chceme? Pravdu o potoku.';
          st.miss = (st.miss || 0) + 1;
        }
        return null;
      }
      return null;
    },
  };

  // ================================================================== la scène
  S.vl_kupe = {
    chapter: 'ch10', title: { sk: 'Vlak do Bratislavy', fr: 'Le train pour Bratislava' }, tint: ['#f0c890', '#fff0d0'],
    bg: 'art/vlak_kupe.webp', worldW: 1747,
    player: 'fox', floor: [[30, 692], [540, 692], [560, 560], [1030, 560], [1045, 692], [1720, 692], [1720, 712], [30, 712]],
    scale: SC,
    sprites: [gab10(), andrea10(), katka10(), mato10(), vydra10(), pan10(),
      twoPose('predavac', 'predavac_a', 'predavac_b', 80, 706, 330, { min: 3, max: 6, hold: [1.5, 2.5] }, { hidden: true }),
      twoPose('vlakveduci', 'sprievodca_a', 'sprievodca_b', 90, 706, 390, { min: 3, max: 5, hold: [1.2, 2] }, { hidden: true }),
      twoPose('pletie', 'pletie_a', 'pletie_b', 1690, 524, 240, { min: 4, max: 8, hold: [1.5, 2.5] }, { face: -1 })],
    ambient: [
      { imgs: ['art/pohar_caj_a.png', 'art/pohar_caj_b.png'], fps: 3, x: 690, y: 380, w: 34 },
      { sweep: { area: [545, 80, 1035, 600], period: 11, a: 0.08 } }],
    // le paysage qui défile derrière la vitre (la bande tourne en boucle), et de temps en temps un poteau ou un bouleau tout près
    under(c, g, E) {
      if (g.flag('tunel')) {   // la paroi du tunnel, et une lampe qui passe
        c.fillStyle = '#14121c'; c.fillRect(0, 0, 1747, H);
        const q = (g.time() % 1.6) / 1.6, lx = 1250 - q * 900, gr = c.createRadialGradient(lx, 170, 4, lx, 170, 120);
        gr.addColorStop(0, 'rgba(255,214,140,.8)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = gr; c.fillRect(lx - 120, 50, 240, 240);
        return;
      }
      const im = E.img('art/vlak_krajina.webp');
      if (!im || !im.naturalWidth) return;
      const s = 0.56, w = im.naturalWidth * s, h = im.naturalHeight * s, t = g.time();
      let x = -((t * 70) % w);
      for (; x < 1747; x += w) c.drawImage(im, x, 2, w, h);
      const k = (t % 7) / 7, near = Math.floor(t / 7) % 3 === 2 ? 'art/breza.png' : 'art/stlp.png', ni = E.img(near);
      if (ni && ni.naturalWidth && k < 0.25) { const nx = 1250 - (k / 0.25) * 900, nh = 330; c.drawImage(ni, nx, 40, nh * ni.naturalWidth / ni.naturalHeight, nh); }
    },
    overlay(c, g, E) {
      // les deux offres sur la tablette
      if (g.flag('papers') && !g.flag('veta')) {
        for (const [src, x] of [['art/item_studna.png', 712], ['art/item_stipendium.png', 822]]) { const im = E.img(src); if (im && im.naturalWidth) { c.save(); c.transform(1, 0, -0.35, 1, 0, 0); c.drawImage(im, x + 131, 357, 62, 26); c.restore(); } }
      }
      // la loutre respire (on ne la touche plus quand elle a été déplacée)
      g.pose('vydra', exhale(g) ? 'b' : null);
    },
    front(c, g, E) {
      // la dame qui tricote est dans le compartiment voisin : le montant et le reflet de la vitre passent devant elle
      const bg = E.img('art/vlak_kupe.webp');
      if (bg && bg.naturalWidth) {
        const k = bg.naturalWidth / 1747, kh = bg.naturalHeight / H, strip = (x0, x1, y0, y1) => c.drawImage(bg, x0 * k, y0 * kh, (x1 - x0) * k, (y1 - y0) * kh, x0, y0, x1 - x0, y1 - y0);
        strip(1600, 1637, 0, H);
        c.save(); c.globalAlpha = 0.3; strip(1480, 1600, 0, H); c.restore();
      }
      // le crayon derrière l'oreille de la loutre, tant qu'on ne l'a pas pris
      if (g.flag('ceruzka')) return;
      const im = E.img('art/item_ceruzka.png'); if (!im || !im.naturalWidth) return;
      c.save(); c.translate(114, 384 + (exhale(g) ? 2 : 0)); c.rotate(-0.25); c.drawImage(im, -34, -16, 68, 32); c.restore();
    },
    dim: (g) => (g.flag('tunel') ? 0.3 : 0),   // le tunnel : la lampe du compartiment reste allumée
    hotspots: [
      { id: 'okno', name: { sk: 'okno', fr: 'la fenêtre' }, poly: box(560, 90, 1025, 325),
        look: { sk: 'Kopce, polia, dedina s kostolíkom. Potom Váh a železný most. Slovensko beží za oknom.', fr: 'Des collines, des champs, un village avec une petite église. Puis le Váh et un pont de fer. La Slovaquie défile derrière la fenêtre.', words: [['kopec', 'la colline'], ['most', 'le pont']] } },
      { id: 'stolik', name: { sk: 'stolík', fr: 'la tablette' }, poly: box(640, 330, 945, 410), walk: [790, 600],
        onItem: { horalky: async (g) => { await food(g, 'horalky'); }, orech_puk: async (g) => { await food(g, 'orech_puk'); } },
        async onUse(g) { await table(g); } },
      { id: 'zasuvka', name: { sk: 'zásuvka', fr: 'la prise' }, poly: box(842, 438, 890, 485), walk: [865, 600],
        async onUse(g) { await socket(g); } },
      { id: 'batozina', top: true, name: { sk: 'batožina', fr: 'les bagages' }, poly: box(1150, 0, 1450, 150),
        look: { sk: 'Kufre a tašky na poličke. Jedna taška je zelená. Nie je naša.', fr: 'Des valises et des sacs sur le filet. Un sac est vert. Ce n\'est pas le nôtre.', words: [['batožina', 'les bagages']] } },
      { id: 'dvere', name: { sk: 'dvere do chodby', fr: 'la porte du couloir' }, poly: box(0, 110, 125, 690), walk: [150, 700],
        async onUse(g) { await say(g, 'fox', g.flag('pan_gone') ? 'Je vo vedľajšom vagóne. Nejdem tam.' : 'Chodba. Nikde nikto.', g.flag('pan_gone') ? 'Il est dans le wagon d\'à côté. Je n\'y vais pas.' : 'Le couloir. Personne.', [['vagón', 'le wagon']]); } },
      { id: 'pletie', sprite: 'pletie', name: { sk: 'pani s pletením', fr: 'la dame qui tricote' }, walk: [1460, 700],
        async onUse(g) { await say(g, 'pletie', 'Pletiem šál pre vnuka. Tretí rok. Rastie rýchlejšie ako šál.', 'Je tricote une écharpe pour mon petit-fils. Depuis trois ans. Il grandit plus vite que l\'écharpe.', [['pliesť', 'tricoter'], ['šál', 'l\'écharpe']]); } },
      { id: 'vlakveduci', sprite: 'vlakveduci', name: { sk: 'vlakvedúci', fr: 'le contrôleur' }, walk: [180, 700],
        async onUse(g) { await say(g, 'vlakveduci', 'Lístky, prosím. Ďakujem. Šťastnú cestu.', 'Les billets, s\'il vous plaît. Merci. Bon voyage.', [['lístok', 'le billet']]); } },
      { id: 'predavac', name: { sk: 'predavač s vozíkom', fr: 'le vendeur et son chariot' }, poly: box(0, 600, 150, 705), walk: [200, 700], when: (g) => g.flag('babka') && !g.flag('horalky_kupene'),
        onItem: { drobne: async (g) => { await buy(g); } },
        async onUse(g) { await buy(g); } },
      { id: 'pan', sprite: 'pan', name: { sk: 'pán s úsmevom', fr: 'le monsieur au sourire' }, walk: [700, 650],
        async onUse(g) { await panTalk(g); } },
      { id: 'vydra', sprite: 'vydra', name: { sk: 'doktorka Vydrová (spí)', fr: 'la doctoresse Vydrová (elle dort)' }, walk: [330, 700],
        async onUse(g) { await pencil(g); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [420, 700],
        onItem: { orechy: async (g) => { await nuts(g); } },
        async onUse(g) { await nuts(g); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [1110, 700],
        async onUse(g) {
          if (!g.flag('babka')) { await say(g, 'katka', 'Telefón mám skoro mŕtvy. Jedna čiarka.', 'Mon téléphone est presque mort. Une barre.', [['čiarka', 'la barre']]); return; }
          await say(g, 'katka', g.flag('najedli') ? 'Babka mala pravdu. Po jedle sa lepšie rozmýšľa.' : 'Babka povedala: najprv jesť. S babkou sa nediskutuje.', g.flag('najedli') ? 'Babka avait raison. Après manger, on réfléchit mieux.' : 'Babka a dit : d\'abord manger. Avec Babka, on ne discute pas.');
        } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [1250, 700],
        async onUse(g) {
          if (g.flag('veta')) { await question(g); return; }
          await say(g, 'andrea', g.flag('pan_gone') ? 'Ten papier. Päť rokov štúdia. Pozerala som naň príliš dlho.' : 'Zajtra o desiatej.', g.flag('pan_gone') ? 'Ce papier. Cinq ans d\'études. Je l\'ai regardé trop longtemps.' : 'Demain, dix heures.');
        } },
    ],
    hints: [
      { id: 'c10_pan', when: (g) => g.flag('pan_sit') && !g.flag('pan_gone'), levels: [
        { sk: 'Ten pán niečo chce. Spýtaj sa ho.', fr: 'Ce monsieur veut quelque chose. Demande-lui.' },
        { sk: 'Dve otázky: „A výmenou?“ a „Inak?“', fr: 'Deux questions : « Et en échange ? » et « Sinon ? »' } ] },
      { id: 'c10_babka', when: (g) => g.flag('pan_gone') && !g.flag('babka'), levels: [
        { sk: 'Katka má skoro vybitý telefón.', fr: 'Le téléphone de Katka est presque déchargé.' },
        { sk: 'Pod stolíkom je zásuvka.', fr: 'Il y a une prise sous la tablette.' } ] },
      { id: 'c10_jest', when: (g) => g.flag('babka') && !g.flag('najedli'), levels: [
        { sk: 'Babka povedala: najedzte sa. Pri dverách je predavač s vozíkom.', fr: 'Babka a dit : mangez. Le vendeur et son chariot sont à la porte.' },
        { sk: 'Maťo má orechy od Jána. Luskáčik nemáme. Maťo ho nepotrebuje.', fr: 'Maťo a les noix de Ján. On n\'a pas de casse-noix. Maťo n\'en a pas besoin.' },
        { sk: 'Polož horalky a orechy na stolík.', fr: 'Pose les horalky et les noix sur la tablette.' } ] },
      { id: 'c10_ceruzka', when: (g) => g.flag('najedli') && !g.flag('ceruzka'), levels: [
        { sk: 'Maťo potrebuje ceruzku. Doktorka ju má za uchom.', fr: 'Maťo a besoin d\'un crayon. La doctoresse en a un derrière l\'oreille.' },
        { sk: 'Počúvaj, ako chrápe. Ceruzku zober, keď vydýchne.', fr: 'Écoute-la ronfler. Prends le crayon quand elle expire.' } ] },
      { id: 'c10_veta', when: (g) => g.flag('najedli') && g.flag('ceruzka') && !g.flag('veta'), levels: [
        { sk: 'Stolík. Maťo píše na zadnú stranu ponuky.', fr: 'La tablette. Maťo écrit au dos de l\'offre.' },
        { sk: 'Najprv, čo nechceme. Potom, čo chceme.', fr: 'D\'abord ce qu\'on ne veut pas. Puis ce qu\'on veut.' } ] },
      { id: 'c10_otazka', when: (g) => g.flag('veta'), levels: [
        { sk: 'Andrea sa chce na niečo spýtať.', fr: 'Andrea veut demander quelque chose.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('v0')) return;
      g.setFlag('v0');
      sit(g, 'read');
      g.spawn('vlakveduci', 90, 706);
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Sobota, jedna hodina. Vlak ide do Bratislavy. Doktorka spí medzi dvoma škatuľami.', 'Samedi, une heure. Le train roule vers Bratislava. La doctoresse dort entre deux boîtes.', [['vlak', 'le train']]);
      await say(g, 'vlakveduci', 'Lístky, prosím… Ďakujem. Šťastnú cestu.', 'Les billets, s\'il vous plaît… Merci. Bon voyage.', [['lístok', 'le billet']]);
      g.hide('vlakveduci');
      g.sfx('pad');
      await say(g, 'narrator', 'Gabovi zazvoní telefón.', 'Le téléphone de Gab sonne.', [['zazvoniť', 'sonner']]);
      await message(g);
      stand(g);
      await panArrives(g);
    },
  };
  S.vl_kupe.hotspots.sort((a, b) => rank(a) - rank(b));

  // la mère de Gab, en français : il faut le rapporter en slovaque (le discours rapporté, à l'envers)
  async function message(g) {
    await say(g, 'katka', 'To je po francúzsky. Čo píše?', 'C\'est en français. Qu\'est-ce qu\'elle écrit ?');
    await say(g, 'narrator', '« Ton avion part demain à dix heures, de Vienne. Tu ne réponds jamais. Tu manges ? Je t\'aime. »', '« Ton avion part demain à dix heures, de Vienne. Tu ne réponds jamais. Tu manges ? Je t\'aime. »');
    for (;;) {
      const i = await choose(g, ['Píše, že lietadlo letí zajtra o desiatej.', 'Píšem, že lietadlo letí zajtra o desiatej.', 'Píše, že lietadlo letieť zajtra desať.']);
      if (i === 0) break;
      await say(g, 'andrea', i === 1 ? '„Píšem“ je ja. Píše mama: píše, že…' : 'Letieť je infinitív. A hodina: o desiatej.', i === 1 ? '« Píšem », c\'est moi. C\'est maman qui écrit : píše, že…' : '« Letieť » est l\'infinitif. Et l\'heure : o desiatej.', [['píše, že', 'elle écrit que']]);
    }
    await say(g, 'fox', 'Píše, že lietadlo letí zajtra o desiatej. Z Viedne.', 'Elle écrit que l\'avion part demain à dix heures. De Vienne.', [['lietadlo', 'l\'avion'], ['zajtra', 'demain']]);
    g.addCard('lietadlo');
    await say(g, 'mato', 'Píše aj „ľúbim ťa“?', 'Elle écrit aussi « je t\'aime » ?', [['ľúbim ťa', 'je t\'aime']]);
    await say(g, 'fox', 'V každej správe.', 'À chaque message.');
    await say(g, 'katka', 'A ty jej odpíšeš čo?', 'Et toi, tu lui réponds quoi ?');
    await say(g, 'fox', '„Áno.“', '« Oui. »');
    await say(g, 'katka', '„Áno“ na čo?', '« Oui » à quoi ?');
    await say(g, 'fox', 'Na všetko. Je to rýchlejšie.', 'À tout. Ça va plus vite.');
    g.pose('andrea', 'ask');
    await say(g, 'andrea', 'Zajtra o desiatej.', 'Demain, dix heures.');
    await say(g, 'fox', 'Zajtra o desiatej.', 'Demain, dix heures.');
    await say(g, 'narrator', 'Obaja sa pozerajú z okna. Nie z toho istého.', 'Ils regardent tous les deux par la fenêtre. Pas la même.');
  }

  async function panArrives(g) {
    await say(g, 'narrator', 'Na ďalšej stanici niekto nastúpi. Oblek, úsmev.', 'À la gare suivante, quelqu\'un monte. Un costume, un sourire.', [['nastúpiť', 'monter (dans un train)']]);
    g.spawn('pan', DOOR[0], DOOR[1]); g.pose('pan', 'door');
    await say(g, 'pan', 'Dobrý deň, deti. Dobrý deň, Andrea. A dobrý deň, pán Bageta. Rozumieš veľmi dobre, nakoniec.', 'Bonjour, les enfants. Bonjour, Andrea. Et bonjour, monsieur Baguette. Tu comprends très bien, finalement.');
    sit(g, 'read'); g.pose('fox', null); g.pose('fox', 'read');
    await say(g, 'fox', 'Učím sa rýchlo.', 'J\'apprends vite.', [['učiť sa', 'apprendre']]);
    g.spawn('pan', PAN_SEAT[0], PAN_SEAT[1]); g.pose('pan', 'sit');
    await say(g, 'pan', 'Vidím. Nebojte sa. Nie som váš nepriateľ.', 'Je vois ça. N\'ayez pas peur. Je ne suis pas votre ennemi.', [['nepriateľ', 'l\'ennemi']]);
    g.pose('andrea', 'paper');
    await say(g, 'andrea', 'Máte môj zápisník.', 'Vous avez mon carnet.');
    await say(g, 'pan', 'Mám tvoj zápisník. Je veľmi dobre urobený. Naši inžinieri to povedali tiež.', 'J\'ai ton carnet. Il est très bien fait. Nos ingénieurs l\'ont dit aussi.');
    g.pose('pan', 'offer');
    g.setFlag('papers');
    await say(g, 'pan', 'Prvý papier. Studňa pre dedinu. Hlboká, nová, voda pre všetkých. Začíname v pondelok.', 'Premier papier. Un puits pour le village. Profond, neuf, de l\'eau pour tout le monde. On commence lundi.', [['studňa', 'le puits']]);
    g.addCard('ponuka_studna');
    await say(g, 'pan', 'Druhý papier. Štipendium. Päť rokov štúdia v Bratislave. Hydrológia, Andrea. To chceš robiť, však?', 'Deuxième papier. Une bourse. Cinq ans d\'études à Bratislava. L\'hydrologie, Andrea. C\'est bien ce que tu veux faire ?', [['štipendium', 'la bourse']]);
    g.addCard('ponuka_stip');
    await say(g, 'narrator', 'Andrea sa pozerá na papier. Príliš dlho.', 'Andrea regarde le papier. Trop longtemps.');
    g.pose('pan', 'sit');
    g.pose('andrea', 'ask');
    g.setFlag('pan_sit');
    stand(g);
    await say(g, 'katka', 'Gab. Spýtaj sa ho. Čo za to chce?', 'Gab. Demande-lui. Qu\'est-ce qu\'il veut en échange ?');
  }

  // on explore librement : A výmenou ? Inak ? (et on peut essayer de signer)
  async function panTalk(g) {
    if (g.flag('pan_gone')) return;
    const opts = ['A výmenou?', 'Inak?', 'Podpíšem to.', 'Nič.'];
    const i = await choose(g, opts);
    if (i === 0) {
      g.pose('pan', 'offer');
      await say(g, 'fox', 'A výmenou?', 'Et en échange ?', [['výmenou', 'en échange']]);
      await say(g, 'pan', 'Nič. Idete domov. Večer pozeráte televíziu, ako všetci. A necháte nás to vyriešiť pomaly. Medzi dospelými.', 'Rien. Vous rentrez chez vous. Ce soir, vous regardez la télévision, comme tout le monde. Et vous nous laissez régler ça doucement. Entre adultes.', [['dospelý', 'l\'adulte']]);
      g.addCard('vymenou'); g.setFlag('ask_vym');
    } else if (i === 1) {
      g.pose('pan', 'finger');
      await say(g, 'fox', 'Inak?', 'Sinon ?', [['inak', 'sinon']]);
      await say(g, 'pan', 'Inak v pondelok dvesto ľudí bez práce. Chceš vysvetliť ich deťom, prečo ocko zase odchádza do Rakúska? Ja nie.', 'Sinon, lundi, il y a deux cents personnes sans travail. Tu veux expliquer à leurs enfants pourquoi papa repart en Autriche ? Moi, non.', [['práca', 'le travail']]);
      g.addCard('inak'); g.setFlag('ask_inak');
    } else if (i === 2) {
      g.pose('pan', 'wrist');
      await say(g, 'fox', 'Podpíšem to…', 'Je signe…');
      await say(g, 'fox', 'Nie. Nie som z dediny. Nemôžem podpísať za nich.', 'Non. Je ne suis pas du village. Je ne peux pas signer pour eux.', [['podpísať', 'signer']]);
      await say(g, 'pan', 'Škoda. Si rozumný chlapec.', 'Dommage. Tu es un garçon raisonnable.');
    } else { g.pose('pan', 'wrist'); await say(g, 'pan', 'Mám čas. Vlak ide ešte dve hodiny.', 'J\'ai le temps. Le train roule encore deux heures.'); }
    g.pose('pan', 'sit');
    if (g.flag('ask_vym') && g.flag('ask_inak')) await panLeaves(g);
  }
  async function panLeaves(g) {
    g.pose('pan', 'button');
    await say(g, 'pan', 'Som vo vedľajšom vagóne. Rozmýšľajte. Ste múdre deti.', 'Je suis dans le wagon d\'à côté. Réfléchissez. Vous êtes des enfants intelligents.', [['rozmýšľať', 'réfléchir'], ['múdry', 'intelligent']]);
    g.spawn('pan', DOOR[0], DOOR[1]); g.pose('pan', 'leave');
    await g.wait(900);
    g.hide('pan');
    g.setFlag('pan_gone');
    await say(g, 'narrator', 'Papiere nechal na stolíku. Dlho nikto nič nehovorí.', 'Il a laissé les papiers sur la tablette. Longtemps, personne ne parle.');
    await say(g, 'katka', 'A teraz mi umrie telefón. Jedna čiarka.', 'Et maintenant mon téléphone va mourir. Une barre.', [['umrieť', 'mourir']]);
  }

  async function socket(g) {
    if (!g.flag('pan_gone')) { await say(g, 'fox', 'Zásuvka pod stolíkom. Teraz nie.', 'Une prise sous la tablette. Pas maintenant.', [['zásuvka', 'la prise']]); return; }
    if (g.flag('babka')) { g.chargeHelper && g.chargeHelper(); await say(g, 'katka', 'Nabíja sa. Babka je ticho. To je zlé znamenie… alebo dobré.', 'Ça charge. Babka se tait. C\'est mauvais signe… ou bon.'); return; }
    g.chargeHelper && g.chargeHelper();
    await say(g, 'katka', 'Nabíjam. Dve čiarky… tri…', 'Je recharge. Deux barres… trois…', [['nabíjať', 'recharger']]);
    g.sfx('pad');
    g.pose('katka', 'phone');
    await say(g, 'zuzana', 'Katka? To je babka. Starosta hovorí, že pôjdete do televízie.', 'Katka ? C\'est Babka. Le maire dit que vous allez à la télévision.');
    await say(g, 'katka', 'Starosta hovorí veľa vecí.', 'Le maire dit beaucoup de choses.');
    await say(g, 'zuzana', 'Počúvaj ma. Ráno som bola pri potoku. Chodím tam šesťdesiat rokov. Sadla som si na kamene. Povedzte pravdu.', 'Écoute-moi. Ce matin, je suis allée au ruisseau. J\'y vais depuis soixante ans. Je me suis assise sur les pierres. Dites la vérité.', [['pravda', 'la vérité']]);
    await say(g, 'mato', 'A tvoj sused, babka?', 'Et ton voisin, Babka ?');
    await say(g, 'zuzana', 'Povedzte pravdu. Ale nezatvorte nám fabriku na počítače. Viete urobiť oboje?', 'Dites la vérité. Mais ne nous fermez pas l\'usine à ordinateurs. Vous êtes capables de faire les deux ?', [['zatvoriť', 'fermer'], ['oboje', 'les deux']]);
    await say(g, 'katka', 'Nevieme.', 'On ne sait pas.');
    await say(g, 'zuzana', 'Tak sa najprv najedzte. A potom budete vedieť.', 'Alors mangez d\'abord quelque chose. Et après, vous saurez.', [['najesť sa', 'manger (à sa faim)']]);
    g.addCard('babka_obe');
    g.setFlag('babka');
    g.spawn('predavac', 80, 706);
    g.sfx('pad');
    await say(g, 'predavac', 'Horalky! Káva, čaj, horalky!', 'Des horalky ! Café, thé, horalky !');
    await say(g, 'mato', 'S babkou sa nediskutuje.', 'Avec Babka, on ne discute pas.');
  }

  async function buy(g) {
    if (g.has('horalky') || g.flag('horalky_kupene')) { await say(g, 'predavac', 'Dobrú chuť! A pozor na omrvinky v kupé.', 'Bon appétit ! Et attention aux miettes dans le compartiment.'); return; }
    if (!g.has('drobne')) {
      await say(g, 'fox', 'Mám ešte drobné z automatu na stanici. Ten automat bral len mince!', 'J\'ai encore la monnaie du distributeur de la gare. Ce distributeur ne prenait que des pièces !', [['drobné', 'la monnaie']]);
      g.give('drobne');
    }
    await say(g, 'predavac', 'Čo si dáte, mladý pán?', 'Qu\'est-ce que je vous sers, jeune homme ?');
    for (;;) {
      const i = await choose(g, ['Štyri horalky, prosím.', 'Štyri horalka, prosím.', 'Štyroch horaliek, prosím.']);
      if (i === 0) break;
      await say(g, 'predavac', i === 1 ? 'Jedna horalka, dve horalky, tri, štyri horalky. Pekne po slovensky!' : 'Päť horaliek, šesť horaliek… ale štyri horalky. Do štyroch je to ľahké.', i === 1 ? 'Une horalka, deux horalky, trois, quatre horalky. En bon slovaque !' : 'Cinq horaliek, six horaliek… mais quatre horalky. Jusqu\'à quatre, c\'est facile.', [['horalka', 'la gaufrette Horalky']]);
    }
    await say(g, 'fox', 'Štyri horalky, prosím.', 'Quatre horalky, s\'il vous plaît.');
    g.take('drobne'); g.give('horalky'); g.setFlag('horalky_kupene');
    await say(g, 'predavac', 'Štyri horalky. Nech sa páči. Dobrú chuť!', 'Quatre horalky. Voilà. Bon appétit !', [['dobrú chuť', 'bon appétit']]);
    g.hide('predavac');
  }

  async function nuts(g) {
    if (g.flag('orechy_ok')) { await say(g, 'mato', g.flag('najedli') ? 'Najedol som sa. Teraz viem.' : 'Orechy sú rozlúsknuté. Daj ich na stolík.', g.flag('najedli') ? 'J\'ai mangé. Maintenant, je sais.' : 'Les noix sont cassées. Mets-les sur la tablette.'); return; }
    if (!g.flag('babka')) { await say(g, 'mato', 'Mám ešte orechy od Jána. Ale nemáme luskáčik.', 'J\'ai encore des noix de Ján. Mais on n\'a pas de casse-noix.', [['luskáčik', 'le casse-noix']]); return; }
    await say(g, 'fox', 'Maťo, orechy od Jána. Rozlúskneš ich?', 'Maťo, les noix de Ján. Tu peux les casser ?', [['rozlúsknuť', 'casser (une noix)']]);
    await say(g, 'mato', 'Načo luskáčik?', 'Pourquoi un casse-noix ?');
    g.sfx('rez');
    g.pose('mato', 'nut');
    await g.wait(700);
    await say(g, 'narrator', 'Krak. Krak. Krak. Medzi dvoma prstami, ako nič.', 'Crac. Crac. Crac. Entre deux doigts, comme si de rien n\'était.');
    g.pose('mato', null); g.give('orech_puk'); g.setFlag('orechy_ok');
  }

  async function food(g, it) {
    if (!g.flag('babka')) return;
    g.take(it); g.setFlag('food_' + it);
    if (it === 'horalky') { g.pose('katka', 'horalka'); await say(g, 'katka', 'Každý jednu. Aj doktorka, keď sa zobudí.', 'Une chacun. Même la doctoresse, quand elle se réveillera.'); }
    else await say(g, 'mato', 'Orechy pre mozog. Ján to vravel.', 'Des noix pour le cerveau. Ján l\'a dit.', [['mozog', 'le cerveau']]);
    if (g.flag('food_horalky') && g.flag('food_orech_puk')) {
      g.setFlag('najedli');
      await say(g, 'narrator', 'Jedia. Omrvinky, škrupiny, ticho. Potom Maťo povie:', 'Ils mangent. Des miettes, des coquilles, du silence. Puis Maťo dit :');
      await say(g, 'mato', 'Studňa je dobrá vec.', 'Un puits, c\'est bien.');
      await say(g, 'katka', 'Studňa je voda, ktorú zoberieš inde. Inej dedine.', 'Un puits, c\'est de l\'eau qu\'on prend ailleurs. À un autre village.');
      g.addCard('katka_studna');
      await say(g, 'mato', 'Aha. Áno.', 'Ah. Oui.');
      await say(g, 'fox', 'Andrea. Štipendium.', 'Andrea. La bourse.');
      g.pose('andrea', 'paper');
      await say(g, 'andrea', 'Chcem ho. Od dvanástich rokov. Ale nie jeho.', 'Je la veux. Depuis que j\'ai douze ans. Mais pas la sienne.');
      await say(g, 'andrea', 'Lebo potom, vždy keď budem merať potok, budem rozmýšľať, pre koho ho meriam.', 'Parce qu\'après, chaque fois que je mesurerai un ruisseau, je me demanderai pour qui je le mesure.', [['merať', 'mesurer']]);
      g.addCard('andrea_stip');
      g.pose('andrea', 'ask');
      await say(g, 'mato', 'Babka chce oboje. Pravdu aj budovu. Tak to treba tak povedať. Napíšem to. Ale potrebujem ceruzku.', 'Babka veut les deux. La vérité et le bâtiment. Alors il faut le dire comme ça. Je vais l\'écrire. Mais il me faut un crayon.', [['ceruzka', 'le crayon']]);
      g.addCard('mato_tak');
      if (g.flag('ceruzka')) await say(g, 'fox', 'Mám ceruzku. Stolík.', 'J\'ai un crayon. La tablette.');
    }
  }

  async function pencil(g) {
    if (g.flag('ceruzka')) { await say(g, 'fox', 'Spí. Ceruzku jej potom vrátim.', 'Elle dort. Je lui rendrai son crayon après.'); return; }
    if (!g.flag('pan_gone')) { await say(g, 'fox', 'Doktorka spí. Chrápe v rytme vlaku.', 'La doctoresse dort. Elle ronfle au rythme du train.', [['chrápať', 'ronfler']]); return; }
    if (!g.flag('pencil_seen')) { g.setFlag('pencil_seen'); await say(g, 'fox', 'Ceruzka za uchom. Mal by som ju zobrať… potichu. Keď vydýchne.', 'Un crayon derrière l\'oreille. Je devrais le prendre… doucement. Quand elle expire.', [['mal by som', 'je devrais'], ['vydýchnuť', 'expirer']]); }
    if (exhale(g)) {
      g.setFlag('ceruzka'); g.give('ceruzka');
      await say(g, 'narrator', 'Chrrr… fuuu. Ceruzka je v Gabovej ruke. Doktorka spí ďalej.', 'Rrrr… fffou. Le crayon est dans la main de Gab. La doctoresse dort toujours.');
      return;
    }
    g.sfx('non');
    await say(g, 'vydra', 'Hmm… štyridsaťdva… centimetrov…', 'Hmm… quarante-deux… centimètres…');
    await say(g, 'fox', 'Nadýchla sa. Počkám, kým vydýchne.', 'Elle a inspiré. J\'attends qu\'elle expire.', [['nadýchnuť sa', 'inspirer']]);
  }

  async function table(g) {
    if (g.flag('veta')) { await say(g, 'fox', 'Veta je na tabuli. Maťo ju prečíta večer.', 'La phrase est au tableau. Maťo la lira ce soir.'); return; }
    if (!g.flag('papers')) return;
    if (!g.flag('babka')) { await say(g, 'narrator', 'Dva papiere: studňa a štipendium. Pekné papiere. Ťažké papiere.', 'Deux papiers : le puits et la bourse. De beaux papiers. De lourds papiers.'); return; }
    if (!g.flag('najedli')) { await say(g, 'katka', 'Babka povedala: najprv jesť.', 'Babka a dit : d\'abord manger.'); return; }
    if (!g.has('ceruzka')) { await say(g, 'mato', 'Bez ceruzky nič nenapíšem.', 'Sans crayon, je n\'écris rien.'); return; }
    await say(g, 'narrator', 'Andrea otočí papier. Maťo zoberie ceruzku.', 'Andrea retourne le papier. Maťo prend le crayon.');
    g.pose('mato', 'write');
    const vst = { placed: [], msg: '', wrong: null };
    const r = await g.openPanel(vetaPanel, vst);
    if (r && !vst.miss && !g.flagv('veta_miss')) g.setFlag('veta_first');
    if (!r && vst.miss) g.setFlag('veta_miss', (g.flagv('veta_miss') || 0) + vst.miss);
    if (r && vst.miss) g.setFlag('veta_miss', (g.flagv('veta_miss') || 0) + vst.miss);
    if (!r) { g.pose('mato', null); await say(g, 'mato', 'Ešte rozmýšľam.', 'Je réfléchis encore.'); return; }
    g.take('ceruzka'); g.setFlag('veta'); g.addCard('veta');
    await say(g, 'mato', 'Nechceme zatvoriť budovu. Chceme znova otvoriť potok.', 'On ne veut pas fermer le bâtiment. On veut rouvrir le ruisseau.', [['znova otvoriť', 'rouvrir'], ['budova', 'le bâtiment']]);
    await say(g, 'fox', 'To je dobré.', 'C\'est bien.');
    await say(g, 'katka', 'To je veľmi dobré. Večer to čítaš ty.', 'C\'est très bien. C\'est toi qui le lis, ce soir.');
    await say(g, 'mato', 'Ja? Pred kamerami?', 'Moi ? Devant les caméras ?', [['kamera', 'la caméra']]);
    await say(g, 'katka', 'Si veľký. Bude ťa dobre vidieť.', 'Tu es grand. On te verra bien.');
    g.pose('mato', null);
    await g.animate(900, (k) => g.fade(k * 0.6));
    g.setFlag('tunel');
    await g.animate(900, (k) => g.fade(0.6 * (1 - k)));
    await say(g, 'narrator', 'Tunel. V kupé je zrazu tma a všetci stíchnu. Andrea sa už nepozerá z okna.', 'Un tunnel. Dans le compartiment, il fait noir tout à coup et tout le monde se tait. Andrea ne regarde plus la fenêtre.', [['tunel', 'le tunnel'], ['stíchnuť', 'se taire']]);
    await question(g);
  }

  // Andrea demande, cette fois. Les deux choix mènent au oui.
  async function question(g) {
    sit(g, 'read'); g.pose('fox', null); g.pose('fox', 'read');
    g.pose('andrea', 'ask');
    await say(g, 'andrea', 'Gab.', 'Gab.');
    await say(g, 'fox', 'Áno?', 'Oui ?');
    await say(g, 'andrea', 'Môj zápisník je v jeho aute. Jeho auto bude pred televíziou. Ja sa nemôžem priblížiť, pozná ma.', 'Mon carnet est dans sa voiture. Sa voiture sera devant la télévision. Je ne peux pas m\'approcher, il me connaît.', [['priblížiť sa', 's\'approcher']]);
    await say(g, 'fox', 'A?', 'Et ?');
    await say(g, 'andrea', 'A ty si mi povedal, aby som sa pýtala.', 'Et tu m\'as dit de demander.');
    await say(g, 'narrator', 'Gab čaká. Nepomáha jej.', 'Gab attend. Il ne l\'aide pas.');
    await say(g, 'andrea', 'Pôjdeš mi po zápisník?', 'Tu veux bien aller reprendre mon carnet ?', [['ísť po', 'aller chercher']]);
    await say(g, 'fox', 'Do auta niekoho? To je krádež.', 'Dans la voiture de quelqu\'un ? C\'est du vol.', [['krádež', 'le vol']]);
    await say(g, 'andrea', 'Nie. To je vrátenie.', 'Non. C\'est une restitution.', [['vrátenie', 'la restitution']]);
    const i = await choose(g, ['Tak nie.', 'Žartujem. Áno.']);
    if (i === 0) {
      await say(g, 'fox', 'Tak nie.', 'Alors non.');
      await say(g, 'andrea', 'Nie?', 'Non ?');
    }
    g.pose('fox', 'joke');
    await say(g, 'fox', 'Žartujem. Áno.', 'Je plaisante. Oui.', [['žartovať', 'plaisanter']]);
    await say(g, 'andrea', 'Si hlúpy.', 'Tu es bête.');
    await say(g, 'fox', 'Vidíš. Nebolo to také ťažké.', 'Tu vois. Ce n\'était pas si difficile.');
    g.setFlag('ch10_done');
    await g.animate(1500, (k) => g.fade(k));
    await g.showMap('ch11');
    g.goScene('tv_parvis');
  }
})();
