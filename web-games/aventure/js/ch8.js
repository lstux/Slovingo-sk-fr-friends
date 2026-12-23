// Zajko Quest v2 « Circuit fermé » : chapitre 8 « Deň otvorených dverí » (le datacentre, vendredi apres-midi).
// Scenes : l'entree en fete (dc_vstup), le hall (dc_hala), la salle des pompes (dc_cerpadla), les arbres (dc_stromy, image fixe de fin).
// Conception : docs/Jeu-conception-v2.md, section 8. Charge apres ch7.js. Textes slovaques : premiere ecriture, a relire par un natif.
// Andrea reste derriere les arbres : elle ne rentre pas (le monsieur au sourire la connait) ; les indices viennent du telephone de Katka.
(function () {
  const D = globalThis.ZG_DATA, L = globalThis.ZG_LIB;
  const { gab, andrea, box, say, W, H } = L;
  const S = D.scenes;
  const mato = L.mato5, twoPose = L.twoPose5, mk = L.mk5;

  // ------------------------------------------------------------------ personnages, objets, cartes
  Object.assign(D.characters, {
    sprievodca: { name: 'Sprievodca', icon: '🧑‍💼', color: '#2a7a9a' },
    straznik: { name: 'Strážnik', icon: '💂', color: '#4a4a5a' },
    hostesa: { name: 'Hostesa', icon: '🍋', color: '#c0a020' },
    zajac: { name: 'Zajac', icon: '🐇', color: '#a08a7a' },
    jelen: { name: 'Jeleň', icon: '🦌', color: '#8a6a3a' },
    lisiak: { name: 'Líška', icon: '🦊', color: '#d06a2a' },
    robot: { name: 'Robot', icon: '🤖', color: '#6a7a8a' },
  });
  Object.assign(D.items, {
    pohar_lep: { sk: 'lepkavý pohár', fr: 'le verre collant', icon: 'art/item_pohar_lep.png' },
    limonada: { sk: 'limonáda', fr: 'la limonade', icon: 'art/item_limonada.png' },
    visacka: { sk: 'visačka', fr: 'le badge visiteur', icon: 'art/item_visacka.png' },
    parok: { sk: 'párok v rožku', fr: 'le hot-dog', icon: 'art/item_parok.png' },
    servitka: { sk: 'papierová servítka', fr: 'la serviette en papier', icon: 'art/item_servitka.png' },
    fotka_hmla: { sk: 'hmlistá fotka', fr: 'la photo floue', icon: 'art/item_fotka_hmla.png' },
  });
  D.preload = (D.preload || []).concat(['art/stromy_cine.webp', 'art/zajace_a.png', 'art/zajace_b.png', 'art/jelen8_a.png', 'art/jelen8_b.png',
    'art/lisiak_a.png', 'art/lisiak_b.png', 'art/robot_a.png', 'art/robot_b.png', 'art/mato_stuck_a.png', 'art/mato_stuck_b.png',
    'art/dym_a.png', 'art/dym_b.png', 'art/kvapka_a.png', 'art/kvapka_b.png', 'art/obj_majak_off.png', 'art/obj_majak_on.png',
    'art/gab_phone.png', 'art/gab_photo.png', 'art/gab_wipe.png', 'art/gab_sneak.png', 'art/katka_ask.png', 'art/katka_give.png']);
  Object.assign(D.board.cards, {
    prehliadka: { icon: '🗓️', sk: 'Deň otvorených dverí: prehliadka o 15:00. Technická miestnosť sa neukazuje.', fr: 'Portes ouvertes : visite à 15 h. La salle technique n\'est pas montrée.' },
    merac180: { icon: '📸', sk: 'Fotka z čerpadlovej haly: štyri čerpadlá, merač 180 l/s (dôkaz č. 7)', fr: 'Photo de la salle des pompes : quatre pompes, compteur à 180 l/s (pièce n° 7)' },
    okruh25: { icon: '🌡️', sk: 'Uzavretý okruh funguje do 25 °C. Celé leto: nie.', fr: 'Le circuit fermé tient jusqu\'à 25 °C. Tout l\'été : non.' },
    marek_program: { icon: '💻', sk: 'Marek napísal program. Dvanásť riadkov.', fr: 'Marek a écrit le programme. Douze lignes.' },
    vnutri_marek: { icon: '🙅', sk: 'Zvnútra: Marek. Odmieta svedčiť.', fr: 'De l\'intérieur : Marek. Il refuse de témoigner.' },
  });
  D.board.questions.q_merac = {
    sk: 'Nula litrov. A 180 litrov za sekundu?', fr: 'Zéro litre. Et 180 litres par seconde ?',
    pairs: [['permis', 'merac180']],
    ok: [
      { who: 'katka', sk: 'Spis: nula litrov. Merač: sto osemdesiat litrov za sekundu.', fr: 'Le dossier : zéro litre. Le compteur : cent quatre-vingts litres par seconde.' },
      { who: 'katka', sk: 'Tentoraz to nie je papier. Tentoraz je to fotka.', fr: 'Cette fois, ce n\'est pas un papier. C\'est une photo.' },
      { who: 'katka', sk: 'Voda tečie. Veľa. A niekto napísal nulu.', fr: 'L\'eau coule. Beaucoup. Et quelqu\'un a écrit zéro.' },
    ],
    ko: [
      { who: 'fox', sk: 'Hmm… To spolu nesúvisí.', fr: 'Hmm… ça n\'a rien à voir.' },
      { who: 'katka', sk: 'Čo hovorí spis? A čo ukazuje merač?', fr: 'Que dit le dossier ? Et que montre le compteur ?' },
    ],
  };
  D.board.questions.q_okruh = {
    sk: 'Prečo „uzavretý okruh“? Voda z rúry má 31 °C.', fr: 'Pourquoi « circuit fermé » ? L\'eau du tuyau sort à 31 °C.',
    pairs: [['okruh25', 'teplota']],
    ok: [
      { who: 'katka', sk: 'Okruh funguje do dvadsiatich piatich stupňov. Rúra: tridsaťjeden.', fr: 'Le circuit tient jusqu\'à vingt-cinq degrés. Le tuyau : trente et un.' },
      { who: 'katka', sk: 'Takže cez leto pustia vodu z rieky. A z potoka. Z našej dediny.', fr: 'Donc l\'été, ils pompent l\'eau de la rivière. Et du ruisseau. Celui de notre village.', words: [['stupeň', 'le degré']] },
    ],
    ko: [
      { who: 'fox', sk: 'Hmm… To spolu nesúvisí.', fr: 'Hmm… ça n\'a rien à voir.' },
      { who: 'katka', sk: 'Do koľkých stupňov okruh funguje? A koľko má voda z rúry?', fr: 'Jusqu\'à combien de degrés le circuit tient ? Et combien a l\'eau du tuyau ?' },
    ],
  };

  // ------------------------------------------------------------------ outils
  const MAREK8 = { phone: 332, sit: 289, refuse: 334, moved: 333, tired: 350, point: 343, shrug: 353, guilty: 350 };
  const KATKA8 = { type: 345, call: 351, point: 351, ask: 327, give: 328, film: 346, show: 348 };
  const guide = (x, y, face) => mk('sprievodca', 'guide_', { talk: 342, point: 344, nod: 340 }, 342, 470, x, y, face, 'talk');
  const agent = (x, y, face) => mk('straznik', 'agent_', { sit: 322, arms: 349, run: 337 }, 349, 470, x, y, face, 'sit');
  const hostesse = (x, y) => mk('hostesa', 'hostesse_', { cup: 339, wave: 339 }, 339, 450, x, y, -1, 'cup');
  const marek = (x, y, face, base) => mk('marek', 'marek_', MAREK8, 350, 460, x, y, face, base || 'phone', { hidden: true, speed: 260 });
  const pan = (x, y) => mk('pan', 'pan_', { mic: 352, back: 351, look: 352, clap: 352 }, 352, 500, x, y, -1, 'mic');
  const katka8 = (x, y, face, pose) => mk('katka', 'katka_', KATKA8, 348, 420, x, y, face, pose || 'type');
  const gab8 = (x, y) => {
    const s = gab(x, y);
    Object.assign(s.poses, { phone: { img: 'art/gab_phone.png', h: 454 }, photo: { img: 'art/gab_photo.png', h: 451 }, wipe: { img: 'art/gab_wipe.png', h: 449 }, sneak: { img: 'art/gab_sneak.png', h: 405 } });
    return s;
  };
  const rank = (h) => (h.sprite ? 2 : h.top ? 3 : h.id === 'cerpadla' ? 0 : 1);   // la boucle de clic part de la fin : les personnages passent devant les zones
  const drawImg = (c, E, src, x, y, w, h, a) => { const im = E.img(src); if (!im || !im.naturalWidth) return; if (a != null) c.globalAlpha = a; c.drawImage(im, x, y, w, h || w * im.naturalHeight / im.naturalWidth); c.globalAlpha = 1; };
  const BACK = { id: 'back', t: 'Späť', x: 1090, y: 664, w: 150, h: 44 };
  const inBtn = (p, b) => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
  const button = (c, b, col) => { c.fillStyle = col || '#3a4a6a'; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#fff'; c.font = '700 22px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const choose = async (g, opts, noFr) => g.choice(opts.map((o) => ({ sk: o, fr: '' })), { noFr: noFr !== false });
  const people = (x1, x2, x3) => [gab8(x1, 650), mato(x2, 664, 1), katka8(x3, 668, 1, 'type')];

  // ================================================================== 1. l'appareil photo (le telephone de Katka)
  // trois cadrages : gauche (porte grise + pompe 1), centre (pompes 2 et 3 + le compteur), droite (pompe 4 + escalier)
  const VF = { x: 120, y: 120, w: 1040, h: 346 };
  const ZONES = [{ id: 0, t: 'Vľavo', fr: 'à gauche' }, { id: 1, t: 'Stred', fr: 'au centre' }, { id: 2, t: 'Vpravo', fr: 'à droite' }];
  const zoneRect = (i) => ({ x: VF.x + i * VF.w / 3, y: VF.y, w: VF.w / 3, h: VF.h });
  const photoPanel = {
    zbtn: (i) => ({ id: i, t: ZONES[i].t, x: 330 + i * 230, y: 510, w: 200, h: 60 }),
    draw(c, st, E) {
      c.fillStyle = 'rgba(8,10,16,.96)'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8eef8'; c.font = '700 26px system-ui'; c.textAlign = 'center';
      c.fillText(st.blur ? 'Fotka. Klikni, kam namieriš telefón.' : 'Čo dáš do záberu? Čerpadlá a merač.', W / 2, 62);
      if (E.showFr) { c.fillStyle = '#9aa6c0'; c.font = 'italic 17px system-ui'; c.fillText(st.blur ? 'La photo. Choisis où viser le téléphone.' : 'Qu\'est-ce que tu mets dans le cadre ? Les pompes et le compteur.', W / 2, 90); }
      c.save(); c.beginPath(); c.rect(VF.x, VF.y, VF.w, VF.h); c.clip();
      const im = E.img('art/dc_cerpadla.webp');
      if (im && im.naturalWidth) {
        if (st.blur) {
          if ('filter' in c) { c.filter = 'blur(9px)'; c.drawImage(im, VF.x, VF.y, VF.w, VF.h); c.filter = 'none'; }
          else { for (const [dx, dy] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) { c.globalAlpha = 0.3; c.drawImage(im, VF.x + dx, VF.y + dy, VF.w, VF.h); } c.globalAlpha = 1; }
          c.fillStyle = 'rgba(235,240,245,.38)'; c.fillRect(VF.x, VF.y, VF.w, VF.h);
        } else c.drawImage(im, VF.x, VF.y, VF.w, VF.h);
      }
      c.restore();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(VF.x, VF.y, VF.w, VF.h);
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1;
      for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(VF.x + i * VF.w / 3, VF.y); c.lineTo(VF.x + i * VF.w / 3, VF.y + VF.h); c.stroke(); }
      if (st.pick != null) { const r = zoneRect(st.pick); c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6); }
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < 3; i++) {
        const b = this.zbtn(i); c.fillStyle = '#3a4a6a'; c.fillRect(b.x, b.y, b.w, b.h);
        c.fillStyle = '#fff'; c.font = '700 24px system-ui'; c.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 - (E.showFr ? 8 : 0));
        if (E.showFr) { c.fillStyle = '#c0cce4'; c.font = 'italic 15px system-ui'; c.fillText(ZONES[i].fr, b.x + b.w / 2, b.y + b.h / 2 + 16); }
      }
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      button(c, BACK);
    },
    async click(p, st, g) {
      if (inBtn(p, BACK)) return { done: null };
      for (let i = 0; i < 3; i++) {
        const r = zoneRect(i), b = this.zbtn(i);
        if (inBtn(p, b) || (p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h)) { st.pick = i; g.sfx('photo'); await g.sleep(450); return { done: i }; }
      }
      return null;
    },
  };
  // le compteur, de pres : la ligne a lire a voix haute
  const meterPanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(8,10,16,.96)'; c.fillRect(0, 0, W, H);
      const im = E.img('art/dc_cerpadla.webp');
      if (im && im.naturalWidth) c.drawImage(im, 1000, 180, 360, 300, 160, 70, 720, 600);
      // l'ecran du compteur (x 1110-1220, y 240-320 dans le decor) : zoom x2
      c.fillStyle = '#06100a'; c.fillRect(380, 190, 230, 150);
      c.fillStyle = '#6aff8a'; c.textAlign = 'center'; c.font = '700 17px ui-monospace, monospace'; c.fillText('Litrov za sekundu:', 495, 232);
      c.font = '700 66px ui-monospace, monospace'; c.fillText('180', 495, 305);
      c.fillStyle = '#e8eef8'; c.font = '700 24px system-ui'; c.fillText('Merač. Prečítaj to nahlas.', 1000, 200);
      if (E.showFr) { c.fillStyle = '#9aa6c0'; c.font = 'italic 17px system-ui'; c.fillText('Le compteur. Lis-le à voix haute.', 1000, 230); }
      c.textAlign = 'left';
      c.fillStyle = '#e8dcc0'; c.font = '18px system-ui'; c.fillText('Klikni, keď si to prečítaš.', 790, 700);
    },
    async click() { return { done: true }; },
  };

  // ================================================================== 2. l'entree en fete
  S.dc_vstup = {
    chapter: 'ch8', title: { sk: 'Deň otvorených dverí', fr: 'Journée portes ouvertes' }, tint: ['#9ac4e8', '#f0e0b0'],
    bg: 'art/dc_vstup.webp', worldW: 2160,
    player: 'fox', floor: [[0, 555], [2160, 555], [2160, 712], [0, 712]], scale: { y0: 555, s0: 0.5, y1: 712, s1: 0.64 },
    sprites: [gab8(300, 650), andrea(90, 1, 640), mato(190, 664, 1), katka8(400, 668, -1, 'type'), hostesse(520, 628),
      twoPose('zajac', 'zajace_a', 'zajace_b', 930, 690, 230, { min: 4, max: 8, hold: [1.5, 2.5] }),
      twoPose('jelen', 'jelen8_a', 'jelen8_b', 1700, 640, 260, { min: 4, max: 8, hold: [1.5, 2.5] }),
      twoPose('lisiak', 'lisiak_a', 'lisiak_b', 1480, 665, 200, { min: 3, max: 6, hold: [1.2, 2.2] }),
      twoPose('robot', 'robot_a', 'robot_b', 1180, 702, 100, { min: 2, max: 4, hold: [0.8, 1.4] })],
    // le programme sur le chevalet et le plan d'evacuation sur le mur
    overlay(c) {
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.save(); c.translate(958, 418); c.rotate(-0.03); c.fillStyle = '#1f6a3a'; c.font = '700 16px system-ui'; c.fillText('PROGRAM', 0, -42);
      c.fillStyle = '#2a3040'; c.font = '700 14px system-ui';
      [['15:00', 'prehliadka'], ['16:00', 'hudba'], ['17:00', 'ohňostroj']].forEach(([h, t], i) => { c.font = '700 13px system-ui'; c.fillText(h, 0, -20 + i * 28); c.font = '12px system-ui'; c.fillText(t, 0, -7 + i * 28); });
      c.restore();
      c.save(); c.translate(1448, 393); c.fillStyle = '#1f6a3a'; c.font = '700 9px system-ui'; c.fillText('PLÁN EVAKUÁCIE', 0, -23);
      c.strokeStyle = '#5a6478'; c.lineWidth = 2; c.strokeRect(-36, -14, 72, 38); c.beginPath(); c.moveTo(-8, -14); c.lineTo(-8, 10); c.moveTo(14, 24); c.lineTo(14, 2); c.stroke();
      c.strokeStyle = '#2a9a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, 14); c.lineTo(2, 14); c.lineTo(2, -4); c.lineTo(28, -4); c.stroke(); c.beginPath(); c.moveTo(22, -9); c.lineTo(29, -4); c.lineTo(22, 1); c.stroke();
      c.restore(); c.restore();
    },
    ambient: [
      { imgs: ['art/dym_a.png', 'art/dym_b.png'], fps: 1.3, x: 700, y: 415, w: 70, alpha: 0.7 },
      { sweep: { area: [0, 0, 2160, 555], period: 22, a: 0.05 } }],
    hotspots: [
      { id: 'hostesa', sprite: 'hostesa', name: { sk: 'hostesa', fr: 'l\'hôtesse' }, walk: [640, 640],
        async onUse(g) {
          if (!g.flag('limo_ok')) {
            g.pose('hostesa', 'wave');
            await say(g, 'hostesa', 'Vitajte na dni otvorených dverí! Limonáda? Je zadarmo!', 'Bienvenue à la journée portes ouvertes ! Une limonade ? C\'est gratuit !', [['deň otvorených dverí', 'journée portes ouvertes'], ['zadarmo', 'gratuit']]);
            g.pose('hostesa', null);
            const i = await choose(g, ['Dám si limonádu.', 'Dám si limonáda.', 'Dám si limonádou.']);
            if (i !== 0) { await say(g, 'andrea', 'Dám si… čo? Akuzatív, Gab. Limonáda, limonádu.', 'Je prendrai… quoi ? L\'accusatif, Gab. Limonáda, limonádu.'); return; }
            g.setFlag('limo_ok'); g.give('pohar_lep');
            g.pose('hostesa', 'cup');
            await say(g, 'hostesa', 'Nech sa páči. Je zadarmo!', 'Voilà. C\'est gratuit !');
            await say(g, 'fox', 'Práve preto.', 'C\'est justement pour ça.', [['práve preto', 'justement pour ça']]);
            await say(g, 'hostesa', 'Prosím?', 'Pardon ?');
            await say(g, 'katka', 'Nič, nič. Ďakujeme!', 'Rien, rien. Merci !');
            await say(g, 'narrator', 'Pohár sa lepí. Limonáda je veľmi sladká.', 'Le verre colle. La limonade est très sucrée.', [['lepkavý', 'collant']]);
            return;
          }
          if (!g.flag('visacka_ok')) {
            await say(g, 'hostesa', 'Chcete aj visačku? Bez nej vás dnu nepustia.', 'Vous voulez aussi un badge ? Sans lui, on ne vous laisse pas entrer.', [['visačka', 'le badge visiteur']]);
            const i = await choose(g, ['Prosím si visačku.', 'Prosím si visačka.', 'Prosím si visačky.']);
            if (i !== 0) { await say(g, 'andrea', 'Prosím si… koho, čo? Visačku. Ako limonádu.', 'Je voudrais… quoi ? Visačku. Comme limonádu.'); return; }
            g.setFlag('visacka_ok'); g.give('visacka');
            await say(g, 'hostesa', 'Nech sa páči. Prehliadka je o tretej.', 'Voilà. La visite est à trois heures.', [['prehliadka', 'la visite guidée']]);
            return;
          }
          g.pose('hostesa', 'wave'); await say(g, 'hostesa', 'Užite si deň otvorených dverí!', 'Profitez de la journée portes ouvertes !'); g.pose('hostesa', null);
        },
        onItem: { pohar_lep: async (g) => { await say(g, 'hostesa', 'Prázdny? Nalejem vám ešte. Je zadarmo!', 'Vide ? Je vous en ressers. C\'est gratuit !'); } } },
      { id: 'stanok', name: { sk: 'stánok s limonádou', fr: 'le stand de limonade' }, poly: box(300, 330, 560, 590), walk: [440, 640],
        look: { sk: 'Stánok s limonádou. Veľký džbán, pohárky, kockovaný obrus. Všetko zadarmo.', fr: 'Le stand de limonade. Un grand pichet, des gobelets, une nappe à carreaux. Tout est gratuit.', words: [['džbán', 'le pichet']] } },
      { id: 'gril', name: { sk: 'gril', fr: 'le barbecue' }, poly: box(625, 405, 800, 570), walk: [720, 620],
        async onUse(g) {
          if (!g.flag('gril_ok')) {
            g.setFlag('gril_ok'); g.give('parok'); g.give('servitka'); g.sfx('gril');
            await say(g, 'narrator', 'Na grile sa opekajú párky. Vedľa leží hŕba papierových servítok.', 'Sur le gril, des saucisses grillent. À côté, une pile de serviettes en papier.', [['párok', 'la saucisse'], ['servítka', 'la serviette en papier']]);
            await say(g, 'mato', 'Párok! Gab, ten je pre mňa?', 'Une saucisse ! Gab, c\'est pour moi ?');
            await say(g, 'fox', 'Možno. Neskôr.', 'Peut-être. Plus tard.');
            return;
          }
          await say(g, 'fox', 'Gril. Párky sú pre všetkých. Ja už mám svoj.', 'Le barbecue. Les saucisses sont pour tout le monde. J\'ai déjà la mienne.');
        } },
      { id: 'program', name: { sk: 'program dňa', fr: 'le programme' }, poly: box(885, 345, 1020, 545), walk: [950, 620],
        async onUse(g) {
          await say(g, 'narrator', 'Program: 15:00 prehliadka datového centra. 16:00 hudba a limonáda. 17:00 ohňostroj.', 'Programme : 15 h visite du centre de données. 16 h musique et limonade. 17 h feu d\'artifice.', [['prehliadka', 'la visite guidée'], ['ohňostroj', 'le feu d\'artifice']]);
          if (!g.hasCard('prehliadka')) {
            g.addCard('prehliadka');
            await say(g, 'katka', 'Pod tým je malé písmo. „Technická miestnosť sa neukazuje.“', 'En dessous, c\'est écrit petit. « La salle technique n\'est pas montrée. »', [['miestnosť', 'la salle']]);
          }
        } },
      { id: 'evakuacia', name: { sk: 'plán evakuácie', fr: 'le plan d\'évacuation' }, poly: box(1395, 355, 1500, 430), walk: [1450, 620],
        async onUse(g) {
          g.setFlag('evak_ok');
          await say(g, 'narrator', 'Plán evakuácie. Hala. Pivnica. A v pivnici, vedľa dvoch schodísk, miestnosť „Čerpadlá“.', 'Le plan d\'évacuation. Le hall. La cave. Et dans la cave, entre deux escaliers, une salle « Čerpadlá ».', [['čerpadlo', 'la pompe'], ['schodisko', 'l\'escalier']]);
          await say(g, 'katka', 'Čerpadlá. Štyri. Ako na dodacom liste.', 'Des pompes. Quatre. Comme sur le bon de livraison.');
        } },
      { id: 'dvere', name: { sk: 'sklenené dvere', fr: 'les portes vitrées' }, poly: box(1135, 335, 1350, 520), walk: [1240, 610],
        async onUse(g) {
          if (!g.flag('visacka_ok')) {
            await say(g, 'hostesa', 'Visačka! Bez visačky sa dnu nesmie.', 'Le badge ! Sans badge, on n\'entre pas.');
            return;
          }
          if (!g.flag('and_stays')) {
            g.setFlag('and_stays');
            await say(g, 'andrea', 'Ja ďalej nejdem. Ten pán ma pozná.', 'Moi, je n\'irai pas plus loin. Le monsieur me connaît.');
            await say(g, 'fox', 'Ten, čo sa usmieva?', 'Celui qui sourit ?');
            await say(g, 'andrea', 'Zostanem za stromami. Katka má telefón. Keď budeš potrebovať, zavolám.', 'Je reste derrière les arbres. Katka a un téléphone. Quand tu auras besoin, j\'appellerai.', [['strom', 'l\'arbre']]);
            g.pose('katka', 'give');
            await say(g, 'katka', 'Batéria je plná. Použi ju múdro.', 'La batterie est pleine. Utilise-la bien.');
            g.pose('katka', null);
          }
          await g.animate(1000, (k) => g.fade(k));
          g.goScene('dc_hala');
        } },
      { id: 'podium', name: { sk: 'pódium', fr: 'la scène' }, poly: box(1590, 270, 2080, 560),
        look: { sk: 'Pódium s mikrofónom a veľkými reproduktormi. Dnes bude hrať dychovka. Zatiaľ je prázdne.', fr: 'Une scène avec un micro et de grandes enceintes. Aujourd\'hui, il y aura une fanfare. Pour l\'instant, elle est vide.', words: [['pódium', 'la scène']] } },
      { id: 'zajac', sprite: 'zajac', name: { sk: 'zajačia rodina', fr: 'la famille de lièvres' }, walk: [880, 670],
        async onUse(g) { await say(g, 'zajac', 'Limonáda je zadarmo! Deti sú nadšené.', 'La limonade est gratuite ! Les enfants sont ravis.', [['nadšený', 'ravi']]); } },
      { id: 'jelen', sprite: 'jelen', name: { sk: 'jeleň', fr: 'le cerf' }, walk: [1640, 650],
        async onUse(g) { await say(g, 'jelen', 'Prehliadka je o tretej. Tak dlho čakám. Rád sa pozerám na veľké stroje.', 'La visite est à trois heures. J\'attends depuis longtemps. J\'aime regarder les grosses machines.'); } },
      { id: 'lisiak', sprite: 'lisiak', name: { sk: 'líščatko', fr: 'le renardeau' }, walk: [1430, 660],
        async onUse(g) { await say(g, 'lisiak', 'Pozri, balón! Modrý! Dostal som ho zadarmo!', 'Regarde, un ballon ! Bleu ! On me l\'a donné gratuitement !', [['balón', 'le ballon']]); } },
      { id: 'robot', sprite: 'robot', name: { sk: 'robot', fr: 'le robot' }, walk: [1130, 690],
        async onUse(g) { await say(g, 'robot', 'Bzzz. Zametám. Nikto nezametal. Preto zametám.', 'Bzzz. Je balaie. Personne ne balayait. Alors je balaie.', [['zametať', 'balayer']]); } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [180, 640],
        async onUse(g) { await say(g, 'andrea', g.flag('and_stays') ? 'Budem za stromami. Zavolám.' : 'Nechcem, aby ma zbadal. Skús to bez mňa. Ale poradím ti.', g.flag('and_stays') ? 'Je serai derrière les arbres. J\'appellerai.' : 'Je ne veux pas qu\'il me voie. Essaie sans moi. Mais je te conseillerai.'); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [260, 664],
        onItem: { parok: async (g) => { await say(g, 'mato', 'Ešte nie? Dobre. Ale cítim ho.', 'Pas encore ? D\'accord. Mais je le sens d\'ici.'); } },
        async onUse(g) { await say(g, 'mato', 'Ten gril voniá. Len tak hovorím.', 'Ce barbecue sent bon. Je dis ça comme ça.', [['voňať', 'sentir bon']]); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [480, 668],
        async onUse(g) { await say(g, 'katka', 'Batéria je plná. Telefón je pripravený.', 'La batterie est pleine. Le téléphone est prêt.'); } },
    ],
    hints: [
      { id: 'c8_hostesa', when: (g) => !g.flag('visacka_ok'), levels: [
        { sk: 'Hostesa pri stánku. Limonáda a visačka.', fr: 'L\'hôtesse près du stand. Limonade et badge.' },
        { sk: 'Po „dám si“ a „prosím si“ je akuzatív: limonádu, visačku.', fr: 'Après « dám si » et « prosím si », on met l\'accusatif : limonádu, visačku.' } ] },
      { id: 'c8_gril', when: (g) => g.flag('visacka_ok') && !g.flag('gril_ok'), levels: [
        { sk: 'Pozri sa na gril. Servítky sa môžu hodiť.', fr: 'Regarde le gril. Les serviettes peuvent servir.' },
        { sk: 'Na grile sú párky. Maťo ich vždy zbadá.', fr: 'Sur le gril, des saucisses. Maťo les repère toujours.' } ] },
      { id: 'c8_dvere', when: (g) => g.flag('visacka_ok') && g.flag('gril_ok'), levels: [
        { sk: 'Sklenené dvere. Máš visačku, môžeš ísť dnu.', fr: 'Les portes vitrées. Tu as ton badge, tu peux entrer.' },
        { sk: 'Program a plán evakuácie vedia veľa. Pozri aj na ne.', fr: 'Le programme et le plan d\'évacuation en disent long. Regarde-les aussi.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('v0')) return;
      g.setFlag('v0');
      g.chargeHelper();
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Piatok, popoludnie. Pred sivou budovou je slávnosť. Girlandy, balóny, stánok s limonádou. Deň otvorených dverí.', 'Vendredi après-midi. Devant le bâtiment gris, c\'est la fête. Guirlandes, ballons, stand de limonade. Journée portes ouvertes.', [['slávnosť', 'la fête'], ['popoludnie', 'l\'après-midi']]);
      await say(g, 'mato', 'Gril! Limonáda! Ja som tu rád.', 'Un barbecue ! De la limonade ! Moi, je suis content d\'être ici.');
      await say(g, 'andrea', 'Pozor. Je to príliš pekné.', 'Attention. C\'est trop beau.');
      await say(g, 'katka', 'Záhradná slávnosť pred datovým centrom. Kto platí limonádu?', 'Une fête de jardin devant un centre de données. Qui paie la limonade ?');
      await say(g, 'andrea', 'Najprv visačky. Potom vidíme.', 'D\'abord des badges. Ensuite on verra.');
    },
  };
  S.dc_vstup.hotspots.sort((a, b) => rank(a) - rank(b));

  // ================================================================== 3. le hall : le guide et l'agent
  const matoStuck = () => twoPose('matoS', 'mato_stuck_a', 'mato_stuck_b', 1140, 585, 290, { min: 2, max: 4, hold: [0.6, 1.2] }, { hidden: true });
  S.dc_hala = {
    chapter: 'ch8', title: { sk: 'Hala', fr: 'Le hall' }, tint: ['#a8b8d0', '#e8eef8'],
    bg: 'art/dc_hala.webp', worldW: 2160,
    player: 'fox', floor: [[0, 530], [2160, 530], [2160, 712], [0, 712]], scale: { y0: 530, s0: 0.52, y1: 712, s1: 0.66 },
    sprites: [...people(150, 300, 440), guide(760, 640, -1), agent(1400, 545, -1), matoStuck()],
    hotspots: [
      { id: 'sprievodca', sprite: 'sprievodca', name: { sk: 'sprievodca', fr: 'le guide' }, walk: [700, 640],
        async onUse(g) {
          if (g.flag('guide_busy')) {
            g.pose('sprievodca', 'talk');
            await say(g, 'sprievodca', '… a preto sú servery chladené vodou, nie vzduchom. A ešte som nepovedal o dvanástich chladiacich okruhoch…', '… et c\'est pourquoi les serveurs sont refroidis par eau, pas par air. Et je n\'ai pas encore parlé des douze circuits de refroidissement…', [['chladiť', 'refroidir']]);
            return;
          }
          g.pose('sprievodca', 'point');
          await say(g, 'sprievodca', 'Dobrý deň! Prehliadka je o tretej, sraz tu pri obrazovke. Kam sa chystáte?', 'Bonjour ! La visite est à trois heures, rendez-vous ici devant l\'écran. Où comptez-vous aller ?', [['sraz', 'le rendez-vous']]);
          g.pose('sprievodca', 'talk');
        },
        onItem: { parok: async (g) => { await say(g, 'sprievodca', 'Ďakujem, ja nejem v práci. Prehliadka je o tretej!', 'Merci, je ne mange pas au travail. La visite est à trois heures !'); } } },
      { id: 'strazca', sprite: 'straznik', name: { sk: 'strážnik', fr: 'l\'agent de sécurité' }, walk: [1330, 620],
        async onUse(g) {
          if (g.flag('agent_away')) { await say(g, 'straznik', 'Počkajte! Idem pomôcť! Tento turniket je zaseknutý!', 'Attendez ! Je vais aider ! Ce tourniquet est coincé !'); return; }
          g.pose('straznik', 'arms');
          await say(g, 'straznik', 'Technická miestnosť? Nie. Len prehliadka o tretej. S sprievodcom.', 'La salle technique ? Non. Seulement la visite de trois heures. Avec le guide.');
          g.pose('straznik', 'sit');
        } },
      { id: 'matoS', sprite: 'matoS', name: { sk: 'Maťo v turnikete', fr: 'Maťo dans le tourniquet' }, walk: [1060, 620],
        async onUse(g) { await say(g, 'mato', 'Neboj sa, Gab. Je mi tu dobre. Len sa nemôžem pohnúť.', 'Ne t\'en fais pas, Gab. Je suis bien ici. Je ne peux juste plus bouger.', [['zaseknutý', 'coincé']]); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [380, 664],
        onItem: { parok: async (g) => { await matoTurnstile(g); } },
        async onUse(g) { await say(g, 'mato', g.flag('agent_away') ? 'Bol som tam. Je to ozaj tesné.' : 'Cítim párok. Ten v tvojom vrecku.', g.flag('agent_away') ? 'J\'étais coincé. C\'est vraiment étroit.' : 'Je sens la saucisse. Celle dans ta poche.'); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [520, 668],
        async onUse(g) { await occupyGuide(g); } },
      { id: 'dvere', name: { sk: 'sivé dvere', fr: 'la porte grise' }, poly: box(1510, 200, 1650, 420), walk: [1480, 600],
        async onUse(g) {
          if (!g.flag('guide_busy')) { await say(g, 'fox', 'Sprievodca ma uvidí. Najprv ho niekto musí zamestnať.', 'Le guide me verrait. Il faut d\'abord que quelqu\'un l\'occupe.'); return; }
          if (!g.flag('agent_away')) { await say(g, 'fox', 'Strážnik sedí hneď vedľa. Musí odísť od stola.', 'L\'agent est assis juste à côté. Il faut qu\'il quitte son poste.'); return; }
          await say(g, 'narrator', 'Na dverách je tabuľka: „Technická miestnosť. Vstup zakázaný.“', 'Sur la porte, une plaquette : « Salle technique. Entrée interdite. »', [['zakázaný', 'interdit']]);
          const i = await g.choice([{ sk: 'zakázaný: otvorený', fr: 'ouvert' }, { sk: 'zakázaný: interdit', fr: 'interdit' }, { sk: 'zakázaný: zadarmo', fr: 'gratuit' }], { noFr: true });
          if (i !== 1) { await say(g, 'katka', 'Zadarmo? Gab. Pozri na červený text.', 'Gratuit ? Gab. Regarde le texte rouge.'); return; }
          g.setFlag('dvere_ok');
          await say(g, 'katka', 'Vstup zakázaný. Presne preto ideme dnu.', 'Entrée interdite. C\'est justement pour ça qu\'on entre.');
          g.pose('fox', 'sneak');
          await g.animate(1200, (k) => g.fade(k));
          g.pose('fox', null);
          g.goScene('dc_cerpadla');
        } },
      { id: 'obrazovka', name: { sk: 'obrazovka', fr: 'l\'écran' }, poly: box(580, 210, 870, 315),
        look: { sk: 'Veľká čierna obrazovka. Zatiaľ nič nezobrazuje. Prehliadka je o tretej.', fr: 'Un grand écran noir. Il n\'affiche encore rien. La visite est à trois heures.', words: [['obrazovka', 'l\'écran']] } },
      { id: 'turnikety', name: { sk: 'turnikety', fr: 'les tourniquets' }, poly: box(935, 350, 1290, 505), walk: [1000, 600],
        look: { sk: 'Tri turnikety. Zelené svetlo, keď priložíš visačku. Úzke.', fr: 'Trois tourniquets. Une lumière verte quand on passe son badge. Étroits.', words: [['úzky', 'étroit']] } },
      { id: 'servery', name: { sk: 'servery', fr: 'les serveurs' }, poly: box(1680, 150, 2160, 560),
        look: { sk: 'Za sklom stoja rady serverov. Modré svetlá. Všetko je chladné a poriadne.', fr: 'Derrière la vitre, des rangées de serveurs. Des lumières bleues. Tout est froid et bien rangé.', words: [['server', 'le serveur']] } },
      { id: 'vchod', name: { sk: 'sklenené dvere', fr: 'les portes vitrées' }, poly: box(0, 40, 400, 520), walk: [320, 640],
        look: { sk: 'Cez sklo vidno stánok s limonádou. Tam vonku ostala Andrea.', fr: 'À travers la vitre, on voit le stand de limonade. C\'est là, dehors, qu\'Andrea est restée.' } },
    ],
    hints: [
      { id: 'c8_sprievodca', when: (g) => !g.flag('guide_busy'), levels: [
        { sk: 'Sprievodca by nás zastavil. Katka vie vypytovať.', fr: 'Le guide nous arrêterait. Katka sait poser des questions.' },
        { sk: 'Katka ho musí zamestnať dlhými otázkami. Nie jednoduchými.', fr: 'Katka doit l\'occuper avec de longues questions. Pas des questions simples.' },
        { sk: 'Koľko…? Dokedy…? A prečo…? Nie „Je tu wifi?“.', fr: 'Combien… ? Jusqu\'à quand… ? Et pourquoi… ? Pas « Il y a du wifi ? ».' } ] },
      { id: 'c8_strazca', when: (g) => g.flag('guide_busy') && !g.flag('agent_away'), levels: [
        { sk: 'Strážnik sedí pri dverách. Musí odísť od stola.', fr: 'L\'agent est assis près de la porte. Il faut le faire quitter son poste.' },
        { sk: 'Maťo je hladný. Turnikety sú úzke.', fr: 'Maťo a faim. Les tourniquets sont étroits.' },
        { sk: 'Daj Maťovi párok.', fr: 'Donne la saucisse à Maťo.' } ] },
      { id: 'c8_dvere', when: (g) => g.flag('guide_busy') && g.flag('agent_away'), levels: [
        { sk: 'Cesta je voľná. Sivé dvere.', fr: 'La voie est libre. La porte grise.' },
        { sk: 'Prečítaj tabuľku na dverách. Zakázaný je…', fr: 'Lis la plaquette sur la porte. Zakázaný veut dire…' } ] },
    ],
    async onEnter(g) {
      if (g.flag('h0')) { if (g.flag('agent_away')) { g.hide('straznik'); g.spawn('matoS'); g.hide('mato'); } return; }
      g.setFlag('h0');
      g.fade(1); await g.animate(1300, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Hala. Chladný vzduch, biele svetlo. Za sklom hučia stovky serverov.', 'Le hall. Air frais, lumière blanche. Derrière la vitre, des centaines de serveurs bourdonnent.', [['hučať', 'bourdonner']]);
      await say(g, 'sprievodca', 'Vitajte! Prehliadka je o tretej. Zatiaľ si môžete pozrieť obrazovku.', 'Bienvenue ! La visite est à trois heures. En attendant, vous pouvez regarder l\'écran.');
      await say(g, 'katka', 'Pozerá na nás. Každého tu pozná.', 'Il nous regarde. Il connaît tout le monde ici.');
      await say(g, 'fox', 'Technická miestnosť je tam, za sivými dvermi. Pri strážnikovi.', 'La salle technique est là-bas, derrière la porte grise. À côté de l\'agent.');
    },
  };
  S.dc_hala.hotspots.sort((a, b) => rank(a) - rank(b));

  // Katka occupe le guide : les questions longues le retiennent, la question fermee le libere
  async function occupyGuide(g) {
    if (g.flag('guide_busy')) { await say(g, 'katka', 'Pssst. Nechaj ma. Pýtam sa na všetko.', 'Pssst. Laisse-moi faire. Je pose des questions sur tout.'); return; }
    await say(g, 'katka', 'Chceš, aby som ho zdržala? Čo sa ho spýtam?', 'Tu veux que je le retienne ? Qu\'est-ce que je lui demande ?');
    const Q = [
      ['Koľko serverov tu je?', 'Combien de serveurs y a-t-il ici ?', 'Koľko? To je dlhý príbeh. Dvanásť tisíc. Rozdelených do štyroch hál. A každá hala má svoj chladiaci okruh…', 'Combien ? C\'est une longue histoire. Douze mille. Répartis dans quatre halls. Et chaque hall a son circuit de refroidissement…'],
      ['Dokedy to bude fungovať?', 'Jusqu\'à quand ça va fonctionner ?', 'Dokedy? Hm, to záleží od mnohých vecí. Od počasia, od dopytu, od zákazníkov…', 'Jusqu\'à quand ? Hm, ça dépend de beaucoup de choses. Du temps, de la demande, des clients…'],
      ['A prečo je tu tak chladno?', 'Et pourquoi fait-il si frais ici ?', 'A prečo? Výborná otázka! Servery sa nesmú prehriať. Preto potrebujeme veľa vody. Alebo vzduchu. Alebo oboje…', 'Et pourquoi ? Excellente question ! Les serveurs ne doivent pas surchauffer. Donc il faut beaucoup d\'eau. Ou d\'air. Ou les deux…'],
      ['Je tu wifi?', 'Il y a du wifi ici ?', 'Áno.', 'Oui.'],
    ];
    const i = await g.choice(Q.map((q) => ({ sk: q[0], fr: q[1] })), { noFr: false });
    g.pose('katka', 'ask');
    if (i === 3) {
      await say(g, 'katka', Q[3][0], Q[3][1]);
      await say(g, 'sprievodca', Q[3][2], Q[3][3]);
      g.pose('sprievodca', 'point');
      await say(g, 'sprievodca', 'A teraz mi povedzte, kam sa chystáte. Ten pán nejako smeruje k strážnikovi…', 'Et maintenant, dites-moi où vous allez. Ce monsieur se dirige vers l\'agent…');
      g.pose('sprievodca', 'talk');
      await say(g, 'andrea', 'Katka. Krátke otázky ho neudržia. Pýtaj sa dlho.', 'Katka. Les questions courtes ne le retiennent pas. Pose-les longues.');
      g.pose('katka', null); g.setFlag('qs', 0);
      return;
    }
    const done = (g.flagv('qs') || 0) + 1;
    g.setFlag('qs', done);
    await say(g, 'katka', Q[i][0], Q[i][1], [['koľko', 'combien'], ['dokedy', 'jusqu\'à quand'], ['prečo', 'pourquoi']]);
    await say(g, 'sprievodca', Q[i][2], Q[i][3]);
    if (done < 2) { await say(g, 'katka', 'Pokračuje. Daj mi ešte jednu.', 'Il continue. Donne-m\'en une autre.'); g.pose('katka', null); return; }
    g.setFlag('guide_busy');
    await g.walk('sprievodca', 560, 640);
    g.face('sprievodca', -1);
    await say(g, 'sprievodca', 'Hovorím a hovorím… A ešte som nepovedal o chladení! Poďte bližšie.', 'Je parle, je parle… Et je n\'ai pas encore parlé du refroidissement ! Approchez.');
    await say(g, 'katka', 'Gab, má ma. Hlavu. Choď.', 'Gab, il m\'écoute. Va.');
  }

  // Maťo, le parok et le tourniquet
  async function matoTurnstile(g) {
    if (!g.flag('guide_busy')) { await say(g, 'katka', 'Najprv sprievodca. Potom Maťo.', 'D\'abord le guide. Ensuite Maťo.'); return; }
    if (g.flag('agent_away')) return;
    g.take('parok'); g.setFlag('agent_try');
    g.pose('mato', 'eat');
    await say(g, 'mato', 'Párok! Ďakujem, Gab!', 'Une saucisse ! Merci, Gab !');
    g.pose('mato', null);
    await say(g, 'mato', 'Jem a idem. Idem a jem. Idem cez turniket.', 'Je mange et j\'avance. J\'avance et je mange. Je passe le tourniquet.');
    await g.walk('mato', 1050, 600);
    g.hide('mato'); g.spawn('matoS', 1140, 585);
    g.sfx('portillon');
    await g.wait(500);
    await say(g, 'mato', 'Hmm. Hmm. Je tu úzko. Strážnik! Ste tu?', 'Hmm. Hmm. C\'est étroit ici. Agent ! Vous êtes là ?');
    g.pose('straznik', 'arms');
    await say(g, 'straznik', 'Pán! Počkajte! Nehýbte sa!', 'Monsieur ! Attendez ! Ne bougez pas !');
    g.pose('straznik', 'run');
    await g.walk('straznik', 1260, 610);
    g.pose('straznik', 'arms');
    g.setFlag('agent_away');
    await say(g, 'straznik', 'Ťahám! Raz, dva… Tri!', 'Je tire ! Un, deux… Trois !', [['ťahať', 'tirer']]);
    await say(g, 'katka', 'Je to Maťo. Ale máme voľnú cestu, Gab.', 'C\'est Maťo. Mais on a le champ libre, Gab.');
  }

  // ================================================================== 4. la salle des pompes
  const marekTopics = [
    { id: 't_nerozumiem', once: true, sk: 'Nerozumiem. Som Francúz.', fr: 'Je ne comprends pas. Je suis français.',
      async run(g) {
        g.pose('marek', 'shrug');
        await say(g, 'marek', 'Dobre ste porozumeli zakázaným dverám.', 'Tu as très bien compris la porte interdite.');
        g.pose('marek', null);
        await say(g, 'katka', 'To mal Gab… pochopiť.', 'Ça, Gab aurait dû… le comprendre.');
      } },
    { id: 't_bageta', once: true, sk: 'Dáte si bagetu?', fr: 'Vous voulez une baguette ?',
      async run(g) {
        g.pose('marek', 'sit');
        await say(g, 'marek', 'Bagetu… Dobre. Sadnem si.', 'Une baguette… Bon. Je m\'assieds.', [['sadnúť si', 's\'asseoir']]);
        await say(g, 'marek', 'Dlho som nejedol. Odkedy som tu.', 'Je n\'ai pas mangé depuis longtemps. Depuis que je suis ici.');
      } },
    { id: 't_povolenie', once: true, sk: 'Máte povolenie?', fr: 'Vous avez l\'autorisation ?', when: (g) => g.hasCard('permis'),
      async run(g) {
        await say(g, 'marek', 'Povolenie hovorí nula litrov. To je pravda. Obvod je uzavretý.', 'Le permis dit zéro litre. C\'est vrai. Le circuit est fermé.', [['okruh', 'le circuit']]);
        await say(g, 'marek', 'Voda ide dokola. Nič neodchádza. Funguje to do dvadsiatich piatich stupňov.', 'L\'eau tourne en rond. Rien ne s\'échappe. Ça marche jusqu\'à vingt-cinq degrés.', [['stupeň', 'le degré']]);
        await say(g, 'katka', 'A keď je teplejšie?', 'Et quand il fait plus chaud ?');
        await say(g, 'marek', '… Tak sa otvorí ventil.', '… Alors on ouvre une vanne.');
        g.addCard('okruh25');
      } },
    { id: 't_snimky', once: true, sk: 'Videli sme snímky obrazovky.', fr: 'On a vu des captures d\'écran.', when: (g) => g.hasCard('web_zmena'),
      async run(g) {
        await say(g, 'katka', 'Včera 12 centimetrov. Na snímke 42. Niekto prepisuje čísla.', 'Hier 12 centimètres. Sur la capture 42. Quelqu\'un recopie les chiffres.');
        g.pose('marek', 'guilty');
        await say(g, 'marek', 'Je to malý program. Dvanásť riadkov.', 'C\'est un petit programme. Douze lignes.', [['riadok', 'la ligne']]);
        g.pose('marek', null);
        g.setFlag('t_program');
      } },
    { id: 't_kto', once: true, sk: 'Kto ho napísal?', fr: 'Qui l\'a écrit ?', when: (g) => g.flag('t_program'),
      async run(g) {
        g.pose('marek', 'guilty');
        await say(g, 'marek', 'Ja.', 'Moi.');
        g.pose('marek', null);
        g.strikeCard('marek'); g.addCard('marek_program');
        await say(g, 'katka', 'Dvanásť riadkov. A za nimi celá dedina bez vody.', 'Douze lignes. Et derrière, tout un village sans eau.');
      } },
    { id: 't_povedat', once: true, sk: 'Poďte to povedať.', fr: 'Venez le dire.', when: (g) => g.flag('t_program') && g.hasCard('marek_program'),
      async run(g) {
        g.pose('marek', 'refuse');
        await say(g, 'marek', 'Nie. Mám štyri deti.', 'Non. J\'ai quatre enfants.');
        g.pose('marek', null);
        g.setFlag('marek_refused');
        g.strikeCard('treba_vnutri'); g.addCard('vnutri_marek');
        await say(g, 'katka', 'Rozumieme. Naozaj.', 'On comprend. Vraiment.');
      } },
    { id: 't_deti', once: true, sk: 'Pijú vaše deti vodu?', fr: 'Vos enfants boivent de l\'eau ?', when: (g) => g.flag('marek_refused'),
      async run(g) {
        g.pose('marek', 'moved');
        await say(g, 'marek', '…', '…');
        await say(g, 'marek', 'Pijú. Každý deň. Z kohútika.', 'Ils en boivent. Tous les jours. Au robinet.', [['kohútik', 'le robinet']]);
        await say(g, 'marek', 'Dobre. Povedzte to, čo viete. Ja… nie dnes. Ale už to nebudem skrývať.', 'D\'accord. Dites ce que vous savez. Moi… pas aujourd\'hui. Mais je ne le cacherai plus.', [['skrývať', 'cacher']]);
        g.pose('marek', null);
        g.setFlag('marek_done');
        await g.askBoard('q_okruh');
        await say(g, 'marek', 'Choďte vpravo. Po schodoch. Nikto vás nevidel.', 'Allez à droite. Par l\'escalier. Personne ne vous a vus.');
      } },
  ];

  async function photoSequence(g) {
    if (g.flag('photo_ok')) { await say(g, 'katka', 'Máme to. Vyfotené.', 'On l\'a. C\'est pris en photo.'); return; }
    g.pose('katka', 'give');
    await say(g, 'katka', 'Nech sa páči. Telefón. Fotíš ty.', 'Tiens. Le téléphone. C\'est toi qui photographies.');
    g.pose('katka', null);
    g.drain(1);
    g.pose('fox', 'photo');
    if (!g.flag('wiped')) {
      const r = await g.openPanel(photoPanel, { blur: true });
      g.pose('fox', null);
      if (r == null) return;
      g.give('fotka_hmla'); g.setFlag('blurry');
      await say(g, 'narrator', 'Hmlistá fotka. V hale je horúco a para zahmlila objektív.', 'Une photo floue. Il fait chaud dans la salle et la vapeur a embué l\'objectif.', [['para', 'la vapeur'], ['horúco', 'chaud']]);
      await say(g, 'katka', 'Je ostrá? Nie. Utri objektív. Servítkou.', 'Elle est nette ? Non. Essuie l\'objectif. Avec la serviette.', [['ostrý', 'net / en service']]);
      return;
    }
    const r = await g.openPanel(photoPanel, { blur: false });
    g.pose('fox', null);
    if (r == null) return;
    if (r !== 1) {
      await say(g, 'katka', r === 0 ? 'Dvere a jedno čerpadlo. Chýba merač.' : 'Jedno čerpadlo a schody. Chýba merač.', r === 0 ? 'Une porte et une seule pompe. Il manque le compteur.' : 'Une pompe et un escalier. Il manque le compteur.');
      await say(g, 'katka', 'Čerpadlá aj čísla na jednom zábere.', 'Les pompes et les chiffres, sur la même image.');
      return;
    }
    g.setFlag('photo_ok'); g.take('fotka_hmla');
    await say(g, 'narrator', 'Klik. Tentoraz je fotka ostrá. Dve čerpadlá, merač, čísla.', 'Clic. Cette fois, la photo est nette. Deux pompes, le compteur, les chiffres.');
    await g.openPanel(meterPanel, {});
    await say(g, 'katka', 'Čo tam stojí? Povedz mi to. Nahlas.', 'Qu\'est-ce qui est écrit ? Dis-le-moi. À voix haute.');
    for (;;) {
      const i = await choose(g, ['Osemnásť litrov za sekundu.', 'Osemdesiat litrov za sekundu.', 'Stoosemdesiat litrov za sekundu.']);
      if (i === 2) break;
      await say(g, 'katka', i === 0 ? 'Osemnásť je málo. Pozri znova.' : 'Osemdesiat? Je tam „sto“ pred tým. Pozri znova.', i === 0 ? 'Dix-huit, c\'est peu. Regarde encore.' : 'Quatre-vingts ? Il y a « cent » devant. Regarde encore.');
    }
    await say(g, 'fox', 'Stoosemdesiat litrov za sekundu.', 'Cent quatre-vingts litres par seconde.', [['stoosemdesiat', 'cent quatre-vingts'], ['merač', 'le compteur']]);
    g.setFlag('piece7'); g.addCard('merac180');
    await say(g, 'narrator', 'Dôkaz číslo sedem: fotka z čerpadlovej haly.', 'Pièce n° 7 : la photo de la salle des pompes.', [['dôkaz', 'la preuve']]);
    await g.askBoard('q_merac');
    await marekArrives(g);
  }

  async function marekArrives(g) {
    g.sfx('portillon');
    g.spawn('marek', 2050, 620);
    g.pose('marek', 'phone');
    await say(g, 'marek', 'Kto tam fotí? Je ostrá?', 'Qui photographie là-bas ? Elle est nette ?', [['ostrý', 'net / en service']]);
    await g.walk('marek', 1720, 650);
    await say(g, 'fox', 'Áno. Je ostrá.', 'Oui. Elle est nette.');
    await say(g, 'katka', '… Je ostrá.', '… Elle est nette.');
    g.pose('marek', null);
    await say(g, 'marek', 'Vy. Ste z brány. Z dažďa.', 'Vous. Vous êtes ceux du portail. Ceux de la pluie.');
    await say(g, 'marek', 'Čo tu robíte? Tu je zakázané.', 'Qu\'est-ce que vous faites ici ? C\'est interdit.', [['zakázané', 'interdit']]);
  }

  S.dc_cerpadla = {
    chapter: 'ch8', title: { sk: 'Čerpadlová hala', fr: 'La salle des pompes' }, tint: ['#c89a50', '#f0b860'],
    bg: 'art/dc_cerpadla.webp', worldW: 2160,
    player: 'fox', floor: [[0, 575], [2160, 575], [2160, 712], [0, 712]], scale: { y0: 575, s0: 0.52, y1: 712, s1: 0.64 },
    sprites: [gab8(400, 650), mato(300, 664, 1), katka8(520, 668, 1, 'type'), marek(2050, 620, -1, 'phone')],
    ambient: [
      { imgs: ['art/obj_majak_off.png', 'art/obj_majak_on.png'], fps: 1.4, x: 1156, y: 92, w: 96 },
      { imgs: ['art/kvapka_a.png', 'art/kvapka_b.png'], fps: 6, x: 0, y: 0, w: 20, cross: { from: [945, 340], to: [945, 560], dur: 1.1, every: 3 } },
      { imgs: ['art/dym_a.png', 'art/dym_b.png'], fps: 1.1, x: 1000, y: 160, w: 130, alpha: 0.35 },
      { sweep: { area: [0, 0, 2160, 575], period: 17, a: 0.04 } }],
    hotspots: [
      { id: 'marek', sprite: 'marek', name: { sk: 'Marek', fr: 'Marek' }, walk: [1600, 650], topics: marekTopics,
        greet: { who: 'marek', sk: 'Hm?', fr: 'Hm ?' }, bye: { who: 'marek', sk: 'Dobre. Dobre.', fr: 'Bon. Bon.' } },
      { id: 'merac', name: { sk: 'merač', fr: 'le compteur' }, poly: box(1105, 235, 1230, 520), walk: [1170, 620],
        onItem: { servitka: async (g) => { await wipeLens(g); }, fotka_hmla: async (g) => { await say(g, 'katka', 'Je rozmazaná. Utri objektív servítkou.', 'Elle est floue. Essuie l\'objectif avec la serviette.'); } },
        async onUse(g) {
          if (g.flag('photo_ok')) { await say(g, 'fox', 'Stoosemdesiat litrov za sekundu. Fotka je v telefóne.', 'Cent quatre-vingts litres par seconde. La photo est dans le téléphone.'); return; }
          if (g.flag('blurry') && !g.flag('wiped')) { if (g.has('servitka')) await wipeLens(g); else await say(g, 'katka', 'Objektív je zahmlený. Čím ho utrieť?', 'L\'objectif est embué. Avec quoi l\'essuyer ?'); return; }
          await photoSequence(g);
        } },
      { id: 'cerpadla', name: { sk: 'čerpadlá', fr: 'les pompes' }, poly: box(480, 100, 1830, 540),
        look: { sk: 'Štyri zelené čerpadlá. Ťahajú vodu hrubými rúrami. Je tu horúco a v hale hučí para.', fr: 'Quatre pompes vertes. Elles tirent l\'eau dans de gros tuyaux. Il fait chaud et la vapeur siffle dans la salle.', words: [['čerpadlo', 'la pompe'], ['rúra', 'le tuyau']] } },
      { id: 'majak', name: { sk: 'maják', fr: 'le gyrophare' }, poly: box(1100, 30, 1210, 100),
        look: { sk: 'Oranžový maják. Bliká, keď čerpadlá bežia naplno. Teraz bliká.', fr: 'Un gyrophare orange. Il clignote quand les pompes tournent à plein régime. En ce moment, il clignote.', words: [['maják', 'le gyrophare']] } },
      { id: 'dvere', name: { sk: 'sivé dvere', fr: 'la porte grise' }, poly: box(290, 220, 450, 540), walk: [380, 620],
        async onUse(g) { await say(g, 'katka', 'Späť do haly? Ešte nie. Nemáme všetko.', 'Retour au hall ? Pas encore. On n\'a pas tout.'); } },
      { id: 'schody_l', name: { sk: 'ľavé schody', fr: 'l\'escalier de gauche' }, poly: box(0, 200, 280, 620), walk: [200, 620],
        async onUse(g) {
          await say(g, 'narrator', 'Ľavé schody vedú na pódium. Pán s mikrofónom sa usmeje. Gab sa vráti dole.', 'L\'escalier de gauche monte à la scène. Le monsieur au micro sourit. Gab redescend.');
          await say(g, 'fox', 'Ten pán sa usmieva stále. Nie tadiaľto.', 'Ce monsieur sourit tout le temps. Pas par là.');
        } },
      { id: 'schody_p', name: { sk: 'pravé schody', fr: 'l\'escalier de droite' }, poly: box(1860, 220, 2160, 620), walk: [2000, 620],
        async onUse(g) {
          if (!g.flag('marek_done')) { await say(g, 'fox', 'Ešte nie. Marek tu stojí a my máme otázky.', 'Pas encore. Marek est là et on a des questions.'); return; }
          await say(g, 'marek', 'Rýchlo a ticho. Pozor na strážnika.', 'Vite et en silence. Attention à l\'agent.');
          await g.animate(1300, (k) => g.fade(k));
          g.goScene('dc_stromy');
        } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [360, 664],
        async onUse(g) { await say(g, 'mato', 'Tu je horúco. Tam som bol uviaznutý. Ale tu je horúco.', 'Il fait chaud ici. Tout à l\'heure, j\'étais coincé. Mais ici, il fait chaud.', [['uviaznutý', 'coincé']]); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [580, 668],
        async onUse(g) { await say(g, 'katka', g.flag('piece7') ? 'Máme dôkaz. Teraz Marek.' : 'Mám telefón. Zahmlil sa, ale funguje.', g.flag('piece7') ? 'On a la preuve. Maintenant Marek.' : 'J\'ai le téléphone. Il est embué, mais il marche.'); } },
    ],
    hints: [
      { id: 'c8_foto', when: (g) => !g.flag('photo_ok'), levels: [
        { sk: 'Merač v strede. Katka má telefón.', fr: 'Le compteur est au centre. Katka a le téléphone.' },
        { sk: 'Para zahmlila objektív. Servítka z grilu pomôže.', fr: 'La vapeur a embué l\'objectif. La serviette du gril va aider.' },
        { sk: 'Na fotke musia byť čerpadlá aj merač. Stred.', fr: 'Sur la photo, il faut les pompes et le compteur. Le centre.' } ] },
      { id: 'c8_marek', when: (g) => g.flag('piece7') && !g.flag('marek_done'), levels: [
        { sk: 'Marek vie viac. Pýtaj sa ho.', fr: 'Marek en sait plus. Pose-lui des questions.' },
        { sk: 'Povolenie. Snímky. A deti.', fr: 'L\'autorisation. Les captures. Et les enfants.' } ] },
      { id: 'c8_exit', when: (g) => g.flag('marek_done'), levels: [
        { sk: 'Marek ti ukázal cestu. Pravé schody.', fr: 'Marek t\'a montré le chemin. L\'escalier de droite.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('p0')) { if (g.flag('piece7')) g.spawn('marek', 1720, 650); return; }
      g.setFlag('p0');
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Pivnica. Horúco ako v kuchyni. Štyri zelené čerpadlá hučia. Maják bliká.', 'La cave. Chaud comme dans une cuisine. Quatre pompes vertes ronronnent. Le gyrophare clignote.', [['pivnica', 'la cave']]);
      await say(g, 'katka', 'Štyri. Ako na dodacom liste.', 'Quatre. Comme sur le bon de livraison.');
      await say(g, 'mato', 'Je tu teplo. Ale pekne. Ako v saune.', 'Il fait chaud. Mais c\'est joli. Comme dans un sauna.');
      await say(g, 'katka', 'Pozri sa na tú skrinku v strede. To je merač. Odfoť ho.', 'Regarde la petite boîte au milieu. C\'est le compteur. Prends-le en photo.');
    },
  };
  S.dc_cerpadla.hotspots.sort((a, b) => rank(a) - rank(b));

  async function wipeLens(g) {
    if (!g.flag('blurry')) { await say(g, 'fox', 'Najprv fotka. Potom utrieť.', 'D\'abord la photo. Ensuite, on essuie.'); return; }
    if (g.flag('wiped')) { await say(g, 'katka', 'Už je čistý.', 'Il est déjà propre.'); return; }
    g.setFlag('wiped'); g.take('servitka');
    g.pose('fox', 'wipe');
    await say(g, 'narrator', 'Gab utrie objektív papierovou servítkou. Sklo sa zaleskne.', 'Gab essuie l\'objectif avec la serviette en papier. La vitre brille.', [['utrieť', 'essuyer']]);
    g.pose('fox', null);
    await say(g, 'katka', 'Ešte raz. Čerpadlá aj merač v jednom zábere.', 'Encore une fois. Les pompes et le compteur dans le même cadre.');
    await photoSequence(g);
  }

  // ================================================================== 5. derriere les arbres (image fixe, fin du chapitre)
  S.dc_stromy = {
    chapter: 'ch8', title: { sk: 'Za stromami', fr: 'Derrière les arbres' }, tint: ['#4a6a4a', '#d0e0b0'],
    bg: 'art/stromy_cine.webp', sprites: [], hotspots: [],
    async onEnter(g) {
      if (g.flag('s8')) return;
      g.setFlag('s8');
      g.fade(1); await g.animate(1400, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Za stromami. Gab, Katka a Andrea. Maťo, konečne vyslobodený, si zabudol párok. A zdá sa, že všetko vyšlo.', 'Derrière les arbres. Gab, Katka et Andrea. Maťo, enfin libéré, a oublié sa saucisse. Et tout semble avoir marché.');
      await say(g, 'andrea', 'Fotka? Máš ju?', 'La photo ? Tu l\'as ?');
      await say(g, 'fox', 'Štyri čerpadlá. Merač: stoosemdesiat litrov za sekundu.', 'Quatre pompes. Compteur : cent quatre-vingts litres par seconde.');
      await say(g, 'katka', 'A Marek napísal program. Dvanásť riadkov. Ale zatiaľ nepríde.', 'Et Marek a écrit le programme. Douze lignes. Mais il ne viendra pas pour l\'instant.');
      await say(g, 'andrea', 'Dobre. To stačí. Takže…', 'Bien. Ça suffit. Alors…');
      await say(g, 'narrator', 'Na parkovisku stojí pán v obleku. Pozerá na stromy. Pozerá priamo na ne.', 'Sur le parking, un monsieur en costume. Il regarde les arbres. Il regarde droit vers eux.');
      await say(g, 'andrea', 'Pst. To je on.', 'Chut. C\'est lui.');
      await say(g, 'katka', 'Ten, čo sa usmieva?', 'Celui qui sourit ?');
      await say(g, 'andrea', 'Nie je to len niekto. Nie je to len tak nejaký pán.', 'Ce n\'est pas n\'importe qui.');
      await say(g, 'narrator', 'Pán sa usmeje. Veľmi pomaly. Potom otočí hlavu.', 'Le monsieur sourit. Très lentement. Puis il tourne la tête.');
      g.setFlag('ch8_done');
      await g.animate(1500, (k) => g.fade(k));
      await g.showMap('ch9');
      g.goScene('st_mesto');
    },
  };
})();
