// Zajko Quest v2 « Circuit fermé » : chapitre 7 « Cesta » (Quatre pompes : la route, vendredi midi). Conception : docs/Jeu-conception-v2.md, section 7.
// Scenes : le chantier (stavba), la cabine du camion (kabina, image fixe ; version silencieuse apres la gaffe de Katka).
// Dialogues repris de docs/Histoire-v2.md (kapitola 7). Charge apres ch6.js. Textes slovaques : premiere ecriture, a relire par un natif.
(function () {
  const D = globalThis.ZG_DATA, L = globalThis.ZG_LIB;
  const { gab, andrea, box, say, W, H } = L;
  const S = D.scenes;
  const mato = L.mato5, katka = L.katka5, twoPose = L.twoPose5, mk = L.mk5;
  const PLAN = globalThis.ZG_PLAN;

  // ------------------------------------------------------------------ personnages, objets, cartes
  Object.assign(D.characters, {
    chef: { name: 'Stavbyvedúci', icon: '👷', color: '#d08a10' },
    ferko: { name: 'Ferko', icon: '🚚', color: '#8a3a2a' },
    krt: { name: 'Krt', icon: '🦫', color: '#5a4a3a' },
    kanec: { name: 'Kanec', icon: '🐗', color: '#8a6a3a' },
    datel: { name: 'Ďateľ', icon: '🐦', color: '#c03a3a' },
  });
  Object.assign(D.items, {
    karton: { sk: 'kartón', fr: 'le carton aplati', icon: 'art/item_karton.png' },
    krieda: { sk: 'žltá krieda', fr: 'la craie grasse jaune', icon: 'art/item_krieda.png' },
    tabula: { sk: 'tabuľa „Do Banskej Štiavnice“', fr: 'le panneau « Do Banskej Štiavnice »', icon: 'art/obj_tabula.png' },
    zvysok: { sk: 'zvyšok kartónu', fr: 'le reste du carton', icon: 'art/item_karton.png' },
  });
  D.preload = (D.preload || []).concat(['art/plan_stavby.webp', 'art/kabina_ticho.webp', 'art/obj_skatula.png', 'art/obj_dodak.png',
    'art/obj_pes_a.png', 'art/obj_pes_b.png', 'art/strom_a.png', 'art/strom_b.png', 'art/muha_a.png', 'art/muha_b.png',
    'art/prach7_a.png', 'art/prach7_b.png', 'art/vlajka_a.png', 'art/vlajka_b.png', 'art/obj_tabula.png']);
  Object.assign(D.board.cards, {
    stavba: { icon: '🚧', sk: 'Podozrivý: stavba cesty', fr: 'Suspect : le chantier de la route' },
    plan_voda: { icon: '🗺️', sk: 'Voda zo žriedla tečie na druhú stranu hrebeňa než stavba', fr: 'L\'eau de la source coule de l\'autre côté de la crête, loin du chantier' },
    dodak: { icon: '🧾', sk: 'Dodací list: Zelená vlna, 4 ks čerpadlo, 200 l/s (dôkaz č. 6)', fr: 'Le bon de livraison : Zelená vlna, 4 pompes, 200 l/s (pièce n° 6)' },
  });
  D.board.questions.q_dodak = {
    sk: 'Nula litrov. A 200 litrov za sekundu?', fr: 'Zéro litre. Et 200 litres par seconde ?',
    pairs: [['permis', 'dodak']],
    ok: [
      { who: 'fox', sk: 'Na papieri: nula litrov. Na dodacom liste: dvesto litrov za sekundu.', fr: 'Sur le permis : zéro litre. Sur le bon de livraison : deux cents litres par seconde.' },
      { who: 'andrea', sk: 'Dodané čerpadlá ešte neznamenajú, že bežia.', fr: 'Des pompes livrées ne sont pas des pompes qui tournent.', words: [['dodať', 'livrer']] },
      { who: 'andrea', sk: 'Ale otázka sa nakláňa. Nula litrov… skoro určite nie.', fr: 'Mais la question penche. Zéro litre… sûrement pas.', words: [['nakláňať sa', 'pencher']] },
    ],
    ko: [
      { who: 'fox', sk: 'Hmm… To spolu nesúvisí.', fr: 'Hmm… ça n\'a rien à voir.' },
      { who: 'andrea', sk: 'Jeden papier hovorí nula. Druhý hovorí dvesto.', fr: 'Un papier dit zéro. L\'autre dit deux cents.' },
    ],
  };

  // ------------------------------------------------------------------ outils
  const CHEF = { unfold: 349, point: 351, arms: 352, wave: 353 };
  const FERKO = { eat: 355, laugh: 357, point: 343, beckon: 357 };
  const chef = (x, y) => mk('chef', 'stavbyv_', CHEF, 352, 470, x, y, 1, 'arms');
  const ferko = (x, y) => mk('ferko', 'ferko_', FERKO, 357, 470, x, y, -1, 'eat');
  const rank = (h) => (h.sprite ? 0 : h.top ? 2 : 1);
  const drawImg = (c, E, src, x, y, w, h, a) => { const im = E.img(src); if (!im || !im.naturalWidth) return; if (a != null) c.globalAlpha = a; c.drawImage(im, x, y, w, h || w * im.naturalHeight / im.naturalWidth); c.globalAlpha = 1; };
  const BACK = { id: 'back', t: 'Späť', x: 1090, y: 664, w: 150, h: 44 };
  const inBtn = (p, b) => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
  const button = (c, b, col) => { c.fillStyle = col || '#3a4a6a'; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#fff'; c.font = '700 22px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };

  // ================================================================== 1. le plan : la goutte d'eau
  const PX0 = 121, PY0 = 70, PS = 0.62;
  const planPanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(10,12,22,.95)'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8eef8'; c.font = '700 24px system-ui'; c.textAlign = 'center';
      c.fillText('Plán stavby. Pusti kvapku vody na stavbu.', W / 2, 36);
      if (E.showFr) { c.fillStyle = '#9aa6c0'; c.font = 'italic 16px system-ui'; c.fillText('Le plan du chantier. Pose une goutte d\'eau sur le chantier (clique sur le plan).', W / 2, 58); }
      c.textAlign = 'left';
      drawImg(c, E, 'art/plan_stavby.webp', PX0, PY0, 1672 * PS, 941 * PS);
      c.strokeStyle = '#8a97b8'; c.lineWidth = 2; c.strokeRect(PX0, PY0, 1672 * PS, 941 * PS);
      if (st.drop) {
        const pts = PLAN.flows[st.drop.key], n = Math.min(pts.length, 1 + Math.floor((E.t - st.drop.t0) * 16));
        if (n >= pts.length) st.fin = true;
        c.strokeStyle = 'rgba(80,170,255,.9)'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
        for (let i = 0; i < n; i++) { const x = PX0 + pts[i][0] * PS, y = PY0 + pts[i][1] * PS; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
        c.stroke();
        const q = pts[n - 1], dx = PX0 + q[0] * PS, dy = PY0 + q[1] * PS;
        c.fillStyle = '#2f8fe8'; c.beginPath(); c.arc(dx, dy, 9, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(dx - 3, dy - 3, 3, 0, 7); c.fill();
      }
      button(c, BACK);
    },
    async click(p, st, g, E) {
      if (inBtn(p, BACK)) return { done: false };
      if (st.drop && !st.fin) return null;
      const px = (p[0] - PX0) / PS, py = (p[1] - PY0) / PS;
      let best = null, bd = 170;
      for (const [k, pts] of Object.entries(PLAN.flows)) { const d = Math.hypot(pts[0][0] - px, pts[0][1] - py); if (d < bd) { bd = d; best = k; } }
      if (!best) { g.toast('Kvapku polož na plán. Najlepšie na stavbu.', 'Pose la goutte sur le plan. De préférence sur le chantier.'); return null; }
      {
        g.sfx('eau_pas');
        st.drop = { key: best, t0: E.t }; st.fin = false;
        while (!st.fin) await g.sleep(120);
        await g.sleep(500);
        if (best === 'source' || best === 'village') {
          await g.say('andrea', best === 'source' ? 'Z prameňa do dediny. To vieme. Skús stavbu.' : 'Tu je dedina. My chceme vedieť, čo robí stavba.',
            best === 'source' ? 'De la source au village. Ça, on le sait. Essaie le chantier.' : 'Ici, c\'est le village. Ce qu\'on veut savoir, c\'est ce que fait le chantier.', [['dedina', 'le village']]);
          st.drop = null; return null;
        }
        return { done: true };
      }
    },
  };

  // ================================================================== 2. le chantier
  S.stavba = {
    chapter: 'ch7', title: { sk: 'Stavba', fr: 'Le chantier' }, tint: ['#7aa0c8', '#d0b878'],
    bg: 'art/stavba.webp', worldW: 2160,
    player: 'fox', floor: [[0, 545], [2160, 545], [2160, 712], [0, 712]], scale: { y0: 545, s0: 0.5, y1: 712, s1: 0.62 },
    sprites: [gab(160, 650), andrea(60, 1, 640), mato(300, 664, 1), katka(440, 668, -1, 'type'), chef(1010, 600), ferko(1880, 650),
      twoPose('krt', 'krt7_a', 'krt7_b', 640, 596, 120, { min: 3, max: 6, hold: [1.5, 2.5] }),
      twoPose('kanec', 'kanec7_a', 'kanec7_b', 1560, 640, 140, { min: 5, max: 9, hold: [1.5, 2.5] }),
      twoPose('datel', 'datel7_a', 'datel7_b', 560, 540, 105, { min: 1, max: 3, hold: [0.3, 0.7] })],
    ambient: [
      { imgs: ['art/prach7_a.png', 'art/prach7_b.png'], fps: 1.2, x: 1390, y: 585, w: 150 },
      { imgs: ['art/vlajka_a.png', 'art/vlajka_b.png'], fps: 2.5, x: 1130, y: 470, w: 56 },
      { sweep: { area: [0, 0, 2160, 545], period: 19, a: 0.05 } }],
    hotspots: [
      { id: 'chef', sprite: 'chef', name: { sk: 'stavbyvedúci', fr: 'le chef de chantier' }, walk: [880, 640],
        onItem: {
          tabula: async (g) => { g.pose('chef', 'wave'); await say(g, 'chef', 'Ferko! Je tam. Pri kamióne. Ten s kapsou.', 'Ferko ? Il est là-bas, près du camion. Celui à casquette.'); g.pose('chef', null); },
        },
        async onUse(g) {
          if (!g.flag('plan_ok')) { await showPlan(g); return; }
          if (!g.flag('tabula_ok')) { g.pose('chef', 'point'); await say(g, 'chef', 'Kamión odchádza o desať minút. Ferko berie stopárov. Ak majú tabuľu.', 'Le camion part dans dix minutes. Ferko prend les autostoppeurs. S\'ils ont un panneau.', [['stopár', 'l\'autostoppeur'], ['tabuľa', 'le panneau']]); g.pose('chef', null); return; }
          g.pose('chef', 'wave'); await say(g, 'chef', 'Šťastnú cestu!', 'Bonne route !'); g.pose('chef', null);
        } },
      { id: 'plan', name: { sk: 'plán stavby', fr: 'le plan du chantier' }, poly: box(930, 215, 1090, 330), walk: [1010, 640], when: (g) => g.flag('plan_ok'),
        async onUse(g) { await g.openPanel(planPanel, {}); } },
      { id: 'hodiny', name: { sk: 'hodiny', fr: 'l\'horloge' }, poly: box(905, 250, 985, 330),
        look: { sk: 'Hodiny na maringotke. Kamión ide o desať minút. Ferko to vie.', fr: 'L\'horloge de la cabane de chantier. Le camion part dans dix minutes. Ferko le sait.', words: [['hodiny', 'l\'horloge, les heures']] } },
      { id: 'palety', name: { sk: 'vrecia s cementom', fr: 'les sacs de ciment' }, poly: box(1130, 355, 1295, 470), walk: [1210, 560],
        async onUse(g) {
          if (!g.flag('karton_ok')) {
            g.setFlag('karton_ok'); g.give('karton');
            await say(g, 'narrator', 'Na palete sú vrecia s cementom. Pod nimi leží veľký, plochý kartón.', 'Sur la palette, des sacs de ciment. Dessous, un grand carton à plat.', [['vrece', 'le sac'], ['kartón', 'le carton']]);
            await say(g, 'chef', 'Kartón? Vezmite si ho. Aj tak ide do smetí.', 'Du carton ? Prenez-le. Il allait à la poubelle.');
            return;
          }
          await say(g, 'fox', 'Cement. Ťažký. A žiadny druhý kartón.', 'Du ciment. Lourd. Et pas d\'autre carton.');
        } },
      { id: 'stol', name: { sk: 'stôl na kozách', fr: 'la table à tréteaux' }, poly: box(720, 395, 965, 500), walk: [840, 580],
        async onUse(g) {
          if (!g.flag('krieda_ok')) {
            g.setFlag('krieda_ok'); g.give('krieda');
            await say(g, 'narrator', 'Na stole leží hrubá žltá krieda. Geodeti ňou značia stromy.', 'Sur la table, une grosse craie jaune. Les géomètres s\'en servent pour marquer les arbres.', [['krieda', 'la craie'], ['geodet', 'le géomètre']]);
            await say(g, 'chef', 'Tá krieda nie je moja. Ale môžete si ju požičať.', 'Cette craie n\'est pas à moi. Mais vous pouvez l\'emprunter.');
            return;
          }
          await say(g, 'fox', 'Stôl, plán, nič iné.', 'Une table, un plan, rien d\'autre.');
        } },
      { id: 'bager', name: { sk: 'bager', fr: 'la pelleteuse' }, poly: box(1320, 175, 1620, 350),
        look: { sk: 'Bager stojí. Nikto v ňom nesedí. Nevykopal žiadny potok.', fr: 'La pelleteuse est à l\'arrêt. Personne dedans. Elle n\'a creusé aucun ruisseau.', words: [['bager', 'la pelleteuse']] } },
      { id: 'krt', sprite: 'krt', name: { sk: 'krt', fr: 'la taupe' }, walk: [740, 640],
        async onUse(g) { await say(g, 'krt', 'Kopem, kopem. Nikto sa nepýta, čo kopem.', 'Je creuse, je creuse. Personne ne demande ce que je creuse.', [['kopať', 'creuser']]); } },
      { id: 'kanec', sprite: 'kanec', name: { sk: 'kanec na valci', fr: 'le sanglier sur le rouleau' }, walk: [1460, 668],
        async onUse(g) { await say(g, 'kanec', 'Valcujem. Zase. Cesta nikdy nie je hotová.', 'Je roule. Encore. Une route n\'est jamais finie.', [['valcovať', 'rouler (compacter)']]); } },
      { id: 'datel', sprite: 'datel', name: { sk: 'ďateľ', fr: 'le pic-vert' }, walk: [540, 600],
        look: { sk: 'Ďateľ klope na stĺp. Už tri hodiny. Stĺp sa nesťažuje.', fr: 'Le pic-vert frappe sur un poteau. Depuis trois heures. Le poteau ne se plaint pas.' } },
      { id: 'kamion', name: { sk: 'kamión', fr: 'le camion' }, poly: box(1690, 200, 2160, 480), walk: [1760, 650],
        look: { sk: 'Veľký kamión. Do kabíny sa dá vojsť len s dovolením.', fr: 'Un gros camion. On ne monte dans la cabine qu\'avec la permission du chauffeur.' } },
      { id: 'ferko', sprite: 'ferko', name: { sk: 'šofér', fr: 'le chauffeur' }, walk: [1740, 650],
        onItem: {
          karton: async (g) => { await say(g, 'ferko', 'Prázdny kartón? Čo s ním? Napíšte naň, kam idete.', 'Un carton vide ? Qu\'est-ce que j\'en fais ? Écrivez dessus où vous allez.'); },
          tabula: async (g) => { await ferkoTabula(g); },
          zvysok: async (g) => { await ferkoBoots(g); },
        },
        async onUse(g) {
          if (!g.has('tabula') && !g.flag('tabula_ok')) {
            g.pose('ferko', 'eat'); await say(g, 'ferko', 'Mhm? Stopári? Bez tabule nezastavujem. Nepoznám vás.', 'Mmh ? Des auto-stoppeurs ? Sans panneau, je ne m\'arrête pas. Je ne vous connais pas.'); return;
          }
          if (g.has('tabula')) { await ferkoTabula(g); return; }
          if (!g.flag('boots_ok')) { await ferkoBoots(g); return; }
          await say(g, 'ferko', 'Nastupujte!', 'Montez !');
        } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [150, 640],
        async onUse(g) { await say(g, 'andrea', 'Banská Štiavnica. Tá, čo ma naučila merať, tam teraz je.', 'Banská Štiavnica. Celle qui m\'a appris à mesurer y est maintenant.'); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [370, 664],
        async onUse(g) { await say(g, 'mato', g.flag('plan_ok') ? 'Prepáčte. Ešte raz.' : 'Podľa mňa sú to oni.', g.flag('plan_ok') ? 'Excusez-moi. Encore une fois.' : 'À mon avis, c\'est eux.', [['podľa mňa', 'à mon avis']]); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [510, 668],
        async onUse(g) { await say(g, 'katka', 'Kamión ide do Štiavnice. Aj ja chcem ísť.', 'Le camion va à Štiavnica. Moi aussi je veux y aller.'); } },
    ],
    hints: [
      { id: 'c7_plan', when: (g) => !g.flag('plan_ok'), levels: [
        { sk: 'Stavbyvedúci chce ukázať plán. Klikni naňho.', fr: 'Le chef de chantier veut montrer le plan. Clique sur lui.' },
        { sk: 'Kvapku polož na stavbu. Kam tečie?', fr: 'Pose la goutte sur le chantier. Où coule-t-elle ?' } ] },
      { id: 'c7_tabula', when: (g) => g.flag('plan_ok') && !g.has('tabula') && !g.flag('tabula_ok'), levels: [
        { sk: 'Kamión berie stopárov s tabuľou. Čo môžeš nájsť pri stavbe?', fr: 'Le camion prend des auto-stoppeurs avec un panneau. Que trouves-tu près du chantier ?' },
        { sk: 'Kartón pod vreciami a žltá krieda na stole.', fr: 'Du carton sous les sacs et de la craie jaune sur la table.' },
        { sk: 'Spoj kartón a kriedu v inventári.', fr: 'Combine le carton et la craie dans l\'inventaire.' } ] },
      { id: 'c7_boty', when: (g) => g.flag('tabula_ok') && !g.flag('boots_ok'), levels: [
        { sk: 'Šofér pozerá na vaše topánky. Zostal ti ešte kus kartónu.', fr: 'Le chauffeur regarde vos chaussures. Il te reste un morceau de carton.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('s0')) return;
      g.setFlag('s0');
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Piatok, poludnie. Za hrebeňom rastie nová cesta. A pri nej stavba.', 'Vendredi midi. Derrière la crête, une nouvelle route pousse. Et près d\'elle, un chantier.', [['hrebeň', 'la crête'], ['stavba', 'le chantier']]);
      g.addCard('stavba');
      g.pose('mato', 'cheer');
      await say(g, 'mato', 'Podľa mňa sú to oni! Tí z cesty. Oni vykopali potok.', 'À mon avis, c\'est eux ! Ceux de la route. Ce sont eux qui ont creusé le ruisseau.', [['podľa mňa', 'à mon avis'], ['vykopať', 'creuser']]);
      g.pose('mato', null);
      await say(g, 'chef', 'Kto, my? Poďte sem. Ukážem vám plán.', 'Qui, nous ? Venez voir. Je vais vous montrer le plan.', [['plán', 'le plan']]);
      await showPlan(g);
    },
  };
  S.stavba.hotspots.sort((a, b) => rank(a) - rank(b));

  async function showPlan(g) {
    g.pose('chef', 'unfold');
    await say(g, 'chef', 'Tu je žriedlo. Tu je dedina. A tu sme my.', 'Ici la source. Ici le village. Et ici, c\'est nous.', [['žriedlo', 'la source']]);
    g.pose('chef', null);
    const ok = await g.openPanel(planPanel, {});
    if (!ok) { await say(g, 'chef', 'Plán vám neutečie. Vráťte sa, keď budete chcieť.', 'Le plan ne va pas s\'enfuir. Revenez quand vous voulez.'); return; }
    g.setFlag('plan_ok');
    g.pose('chef', 'point');
    await say(g, 'chef', 'Vidíte? Voda zo žriedla tečie na druhú stranu hrebeňa. My sme na tej druhej.', 'Vous voyez ? L\'eau de la source coule de l\'autre côté de la crête. Nous, on est de l\'autre côté.', [['druhá strana', 'l\'autre côté']]);
    g.pose('chef', null);
    g.spawn('mato', 345, 545); g.pose('mato', 'belly');   // il s'assoit sur la pile de troncs
    await say(g, 'mato', 'Prepáčte.', 'Excusez-moi.', [['prepáčte', 'excusez-moi (vouvoiement)']]);
    g.pose('mato', null); g.spawn('mato', 300, 664);
    await say(g, 'chef', 'Nič sa nestalo. Aj ja by som povedal, že sme to my. Cesta, bager, hluk.', 'Pas de mal. Moi aussi, j\'aurais dit que c\'est nous. Une route, une pelleteuse, du bruit.');
    g.strikeCard('stavba'); g.addCard('plan_voda');
    await say(g, 'andrea', 'Potrebujeme do Banskej Štiavnice. Na kopec, ďaleko.', 'Il nous faut aller à Banská Štiavnica. Sur la colline, loin.');
    g.pose('chef', 'point');
    await say(g, 'chef', 'Kamión ide o desať minút. Šofér Ferko berie stopárov. Ak majú tabuľu.', 'Le camion part dans dix minutes. Le chauffeur, Ferko, prend les auto-stoppeurs. S\'ils ont un panneau.', [['stopár', 'l\'autostoppeur'], ['tabuľa', 'le panneau']]);
    g.pose('chef', null);
    await say(g, 'katka', 'Kde zoženieme tabuľu?', 'On trouve un panneau où ?');
  }

  // ------------------------------------------------------------------ la tabule : carton + craie
  (D.combos = D.combos || []).push(
    { a: 'karton', b: 'krieda', async run(g) { await writeSign(g); } },
  );
  async function writeSign(g) {
    if (!g.has('karton') || !g.has('krieda')) return;
    await say(g, 'narrator', 'Gab položí kartón na stôl a zdvihne kriedu. Treba napísať, kam idú.', 'Gab pose le carton sur la table et prend la craie. Il faut écrire où ils vont.');
    g.take('karton'); g.give('zvysok');
    g.setFlag('sign_written');
    const opts = [{ sk: 'Do Banská Štiavnica', fr: '' }, { sk: 'Do Banskej Štiavnice', fr: '' }, { sk: 'Do Banskú Štiavnicu', fr: '' }];
    const i = await g.choice(opts, { noFr: true });
    g.setFlag('sign_idx', i + 1);
    g.give('tabula');
    await say(g, 'narrator', 'Gab napíše na kartón: „' + opts[i].sk + '“. Zvyšok kartónu si nechá.', 'Gab écrit sur le carton : « ' + opts[i].sk + ' ». Il garde le reste du carton.', [['napísať', 'écrire']]);
  }
  async function ferkoTabula(g) {
    g.pose('ferko', 'laugh');
    if (!g.flagv('sign_idx')) { await say(g, 'ferko', 'Prázdna tabuľa? Kam?', 'Un panneau vide ? Pour aller où ?'); g.pose('ferko', 'eat'); return; }
    const idx = g.flagv('sign_idx') - 1;
    if (idx !== 1) {
      g.pose('ferko', 'point');
      await say(g, 'ferko', idx === 0 ? 'Banská Štiavnica? To je nominatív! Po „do“ treba genitív. Do Banskej Štiavnice.' : 'Banskú Štiavnicu? To je akuzatív. Po „do“ treba genitív: Banskej Štiavnice.', idx === 0 ? 'Banská Štiavnica ? C\'est le nominatif ! Après « do », il faut le génitif. Do Banskej Štiavnice.' : 'Banskú Štiavnicu ? C\'est l\'accusatif. Après « do », il faut le génitif : Banskej Štiavnice.', [['genitív', 'le génitif']]);
      g.pose('ferko', 'eat');
      await say(g, 'andrea', 'Prepíš to, Gab. Po „do“ je vždy genitív.', 'Réécris-le, Gab. Après « do », c\'est toujours le génitif.');
      const opts = [{ sk: 'Do Banská Štiavnica', fr: '' }, { sk: 'Do Banskej Štiavnice', fr: '' }, { sk: 'Do Banskú Štiavnicu', fr: '' }];
      const j = await g.choice(opts, { noFr: true });
      g.setFlag('sign_idx', j + 1);
      await say(g, 'narrator', 'Gab prepíše tabuľu: „' + opts[j].sk + '“.', 'Gab réécrit le panneau : « ' + opts[j].sk + ' ».');
      if (j !== 1) { await say(g, 'ferko', 'Ešte nie. Tomu hovoria genitív, chlapče.', 'Pas encore. Ça s\'appelle le génitif, mon garçon.'); return; }
    }
    g.pose('ferko', 'laugh');
    await say(g, 'ferko', 'Do Banskej Štiavnice. Konečne gramatika!', 'Do Banskej Štiavnice. Enfin de la grammaire !', [['konečne', 'enfin']]);
    g.setFlag('tabula_ok'); g.take('tabula');
    g.pose('ferko', 'point');
    await say(g, 'ferko', 'Dobre. Ale… štyria? Zablatení? Do mojej kabíny?', 'Bon. Mais… à quatre ? Pleins de boue ? Dans ma cabine ?', [['zablatený', 'plein de boue']]);
    g.pose('ferko', 'eat');
    await say(g, 'andrea', 'Gab, ten zvyšok kartónu.', 'Gab, le reste du carton.');
  }
  async function ferkoBoots(g) {
    if (!g.has('zvysok')) { await say(g, 'ferko', 'Topánky! Poďte, až keď si ich očistíte.', 'Vos chaussures ! Revenez quand elles seront propres.'); return; }
    g.take('zvysok'); g.setFlag('boots_ok');
    await say(g, 'narrator', 'Gab rozloží kartón na sedadlá. Topánky stoja na ňom. Sedadlá sú čisté.', 'Gab déplie le carton sur les sièges. Les chaussures sont dessus. Les sièges restent propres.', [['sedadlo', 'le siège']]);
    g.pose('ferko', 'beckon');
    await say(g, 'ferko', 'No tak! Nastupujte. Do Štiavnice sú dve hodiny.', 'Allez, montez ! Il y a deux heures jusqu\'à Štiavnica.');
    await g.animate(1400, (k) => g.fade(k));
    g.setFlag('ch7_cabin');
    g.goScene('kabina');
  }

  // ================================================================== 3. la cabine du camion
  const NOTE_STEPS = [
    { sk: 'Ktorý rok?', fr: 'Quelle année ?', opts: [['tento rok', 'cette année'], ['vlani', 'l\'an dernier'], ['predvlani', 'il y a deux ans'], ['pred tromi rokmi', 'il y a trois ans']], ok: 2 },
    { sk: 'Ktorý mesiac?', fr: 'Quel mois ?', opts: [['január', 'janvier'], ['apríl', 'avril'], ['júl', 'juillet'], ['október', 'octobre']], ok: 2 },
    { sk: 'Ktoré písmeno?', fr: 'Quelle lettre ?', opts: [['P', 'pneumatiky'], ['Č', 'čerpadlá'], ['S', 'sendvič'], ['T', 'tehly']], ok: 1 },
  ];
  const boxPanel = {
    btns(st) { return NOTE_STEPS[st.step].opts.map((o, i) => ({ id: i, t: o[0], x: 560 + (i % 2) * 330, y: 250 + Math.floor(i / 2) * 120, w: 300, h: 90 })); },
    draw(c, st, E) {
      c.fillStyle = 'rgba(12,10,8,.95)'; c.fillRect(0, 0, W, H);
      drawImg(c, E, 'art/obj_skatula.png', 60, 190, 440);
      c.fillStyle = '#f0e6d2'; c.font = '700 30px system-ui'; c.textAlign = 'center';
      c.fillText('Škatuľa s papiermi: ' + NOTE_STEPS[st.step].sk, 790, 140);
      if (E.showFr) { c.fillStyle = '#b8aa90'; c.font = 'italic 18px system-ui'; c.fillText('La boîte de papiers : ' + NOTE_STEPS[st.step].fr, 790, 172); }
      const lines = ['predvlani', 'júl', 'Č'].slice(0, st.step);
      for (const b of this.btns(st)) {
        c.fillStyle = '#7a5a30'; c.fillRect(b.x, b.y, b.w, b.h);
        c.fillStyle = '#fff'; c.font = '700 28px system-ui'; c.textBaseline = 'middle'; c.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 - (E.showFr ? 10 : 0));
        if (E.showFr) { c.fillStyle = '#e8d8b8'; c.font = 'italic 16px system-ui'; c.fillText(NOTE_STEPS[st.step].opts[b.id][1], b.x + b.w / 2, b.y + b.h / 2 + 22); }
      }
      c.fillStyle = '#b8aa90'; c.font = '20px system-ui'; c.fillText(lines.join('  →  '), 790, 560);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      button(c, BACK);
    },
    async click(p, st, g) {
      if (inBtn(p, BACK)) return { done: false };
      const b = this.btns(st).find((q) => inBtn(p, q));
      if (!b) return null;
      {
        if (b.id !== NOTE_STEPS[st.step].ok) {
          const fs = [['Tu nič nie je. To je zlý rok.', 'Il n\'y a rien ici. C\'est la mauvaise année.'], ['V tomto mesiaci nič nevozil. Bolo horúco?', 'Ce mois-là, il n\'a rien livré. Il faisait chaud ?'], ['Pod týmto písmenom sú len gumy a sendviče.', 'Sous cette lettre, il n\'y a que des pneus et des sandwichs.']];
          g.toast(fs[st.step][0], fs[st.step][1]);
          return null;
        }
        st.step++;
        if (st.step < NOTE_STEPS.length) return null;
        return { done: true };
      }
    },
  };
  const notePanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(12,10,8,.95)'; c.fillRect(0, 0, W, H);
      drawImg(c, E, 'art/obj_dodak.png', 300, 60, 680, 640 * 0.95);
      // le papier est penche : on ecrit dans son repere (origine : le coin haut gauche de la 1re ligne du tableau)
      c.save(); c.translate(402, 352); c.rotate(-0.075); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.fillStyle = '#f6f2e4'; c.font = '700 28px system-ui'; c.fillText('ZELENÁ VLNA', 4, -166);
      c.fillStyle = '#243040'; c.font = '700 20px system-ui'; c.fillText('Dodací list · júl, predvlani', 4, -36);
      c.font = '700 21px system-ui';
      c.fillText('4 ks', 10, 27); c.fillText('čerpadlo', 90, 27); c.fillText('200 l/s', 348, 27);
      c.font = 'italic 21px Georgia, serif'; c.fillText('Prevzal: Ferko', 90, 99);
      c.restore();
      c.fillStyle = '#e8dcc0'; c.textAlign = 'center'; c.font = '18px system-ui'; c.fillText('Klikni, keď si to prečítaš.', W / 2, 700);
      c.textAlign = 'left';
    },
    async click() { return { done: true }; },
  };

  S.kabina = {
    chapter: 'ch7', title: { sk: 'Kabína', fr: 'La cabine du camion' }, tint: ['#5a4838', '#c89a60'],
    bg: 'art/kabina.webp',
    sprites: [],
    ambient: [
      { imgs: ['art/obj_pes_a.png', 'art/obj_pes_b.png'], fps: 1.4, x: 982, y: 655, w: 62 },
      { imgs: ['art/strom_a.png', 'art/strom_b.png'], fps: 1.1, x: 1035, y: 82, w: 52, sway: { amp: 0.08, speed: 1.6 } },
      { imgs: ['art/muha_a.png', 'art/muha_b.png'], fps: 14, x: 0, y: 0, w: 34, front: true, cross: { from: [180, 240], to: [1000, 180], dur: 9, every: 12 }, bob: { amp: 14, speed: 3 } }],
    overlay(c, g, E) {
      const km = g.flagv('km') || 0;
      if (g.flag('ticho')) {
        c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(28, 28, 200, 46);
        c.fillStyle = '#9fe08a'; c.font = '700 26px ui-monospace, monospace'; c.fillText(String(km).padStart(2, '0') + ' km', 44, 62);
      }
    },
    hotspots: [
      { id: 'ferko', name: { sk: 'Ferko', fr: 'Ferko' }, poly: box(850, 120, 1280, 620),
        async onUse(g) {
          if (g.flag('ticho')) { await say(g, 'ferko', 'Tichá jazda. Aj to je dobré.', 'Un trajet silencieux. Ça aussi, c\'est bien.'); return; }
          const opts = [{ sk: 'Kedy to bolo?', fr: 'C\'était quand ?' }, { sk: 'Aké bolo počasie?', fr: 'Quel temps faisait-il ?' }, { sk: 'Čo ste vozili?', fr: 'Qu\'est-ce que vous avez transporté ?' }, { sk: 'Nič.', fr: 'Rien.' }];
          const i = await g.choice(opts);
          if (i === 3) return;
          if (i === 0) { g.setFlag('c_rok'); await say(g, 'ferko', 'Predvlani. Dva roky dozadu.', 'Il y a deux ans. Deux ans en arrière.', [['predvlani', 'il y a deux ans']]); }
          if (i === 1) { g.setFlag('c_pocasie'); await say(g, 'ferko', 'Horúčava. Zmrzlina sa mi topila už na rampe.', 'Une chaleur ! Ma glace fondait déjà sur la rampe.', [['horúčava', 'la canicule']]); }
          if (i === 2) { g.setFlag('c_tovar'); await say(g, 'ferko', 'Čerpadlá. Štyri. Veľké.', 'Des pompes. Quatre. Grosses.', [['čerpadlo', 'la pompe']]); }
          if (g.flag('c_rok') && g.flag('c_pocasie') && g.flag('c_tovar') && !g.flag('c_all')) {
            g.setFlag('c_all');
            await say(g, 'ferko', 'Mám to všetko v škatuli. V odkladacej priehradke. Ale tam je toho…', 'J\'ai tout dans une boîte. Dans la boîte à gants. Mais il y en a tellement…');
          }
        } },
      { id: 'schranka', name: { sk: 'škatuľa s papiermi', fr: 'la boîte de papiers' }, poly: box(30, 640, 400, 715),
        async onUse(g) {
          if (g.flag('dodak_done')) { await say(g, 'fox', 'Škatuľa. Teraz už mám, čo som hľadal.', 'La boîte. J\'ai ce que je cherchais.'); return; }
          if (!g.flag('c_all')) {
            await say(g, 'fox', 'Stovky papierov. Podľa roku, mesiaca a písmena. Musím vedieť, kedy, aké bolo počasie a čo vozil.', 'Des centaines de papiers. Classés par année, mois et lettre. Il faut savoir quand, quel temps, et ce qu\'il transportait.', [['škatuľa', 'la boîte']]);
            return;
          }
          const ok = await g.openPanel(boxPanel, { step: 0 });
          if (!ok) return;
          await note(g);
        } },
      { id: 'zasuvka', name: { sk: 'zásuvka', fr: 'la prise du tableau de bord' }, poly: box(535, 636, 700, 700),
        async onUse(g) {
          g.chargeHelper();
          await say(g, 'katka', 'Nabíjam. Aspoň tuto.', 'Je recharge. Au moins ici.', [['nabíjať', 'recharger']]);
        } },
      { id: 'pes', name: { sk: 'pes na palubnej doske', fr: 'le chien du tableau de bord' }, poly: box(945, 570, 1020, 655),
        look: { sk: 'Plastový psík kýva hlavou pri každej hrbole. Súhlasí so všetkým.', fr: 'Un petit chien en plastique hoche la tête à chaque bosse. Il est d\'accord avec tout.', words: [['kývať', 'hocher']] } },
      { id: 'termoska', name: { sk: 'termoska', fr: 'la thermos' }, poly: box(775, 545, 860, 690),
        look: { sk: 'Termoska s čajom. Šofér ju drží pri sebe ako poklad.', fr: 'Une thermos de thé. Le chauffeur la garde près de lui comme un trésor.' } },
      { id: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, poly: box(77, 100, 350, 630),
        async onUse(g) { await say(g, 'andrea', g.flag('ticho') ? '…' : 'Pán Ferko vie, čo vozil. Spýtaj sa ho.', g.flag('ticho') ? '…' : 'Monsieur Ferko sait ce qu\'il a transporté. Demande-lui.'); } },
      { id: 'gab', name: { sk: 'Gab', fr: 'Gab' }, poly: box(355, 205, 570, 590),
        async onUse(g) { await say(g, 'fox', g.flag('ticho') ? '…' : 'Dve hodiny. Dosť času.', g.flag('ticho') ? '…' : 'Deux heures. Assez de temps.'); } },
      { id: 'katka', name: { sk: 'Katka', fr: 'Katka' }, poly: box(575, 262, 770, 600),
        async onUse(g) { await say(g, 'katka', g.flag('ticho') ? 'Ups…' : 'Mám batériu. Povedz, keď budeš chcieť.', g.flag('ticho') ? 'Oups…' : 'J\'ai de la batterie. Dis-moi quand tu veux.'); } },
      { id: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, poly: box(205, 6, 660, 275),
        async onUse(g) { await say(g, 'mato', g.flag('ticho') ? 'Dvadsať kilometrov. To je rekord.' : 'Mám auto. A lôžko. Nikdy som nebol taký šťastný.', g.flag('ticho') ? 'Vingt kilomètres. C\'est un record.' : 'J\'ai une voiture. Et une couchette. Je n\'ai jamais été aussi heureux.', [['lôžko', 'la couchette']]); } },
    ],
    hints: [
      { id: 'c7_ferko', when: (g) => !g.flag('c_all'), levels: [
        { sk: 'Šofér má dodací list. Spýtaj sa ho na tri veci.', fr: 'Le chauffeur a le bon de livraison. Pose-lui trois questions.' },
        { sk: 'Kedy to bolo? Aké bolo počasie? Čo vozil?', fr: 'C\'était quand ? Quel temps ? Qu\'a-t-il transporté ?' } ] },
      { id: 'c7_box', when: (g) => g.flag('c_all') && !g.flag('dodak_done'), levels: [
        { sk: 'Klikni na škatuľu dole vľavo.', fr: 'Clique sur la boîte, en bas à gauche.' },
        { sk: 'Rok: predvlani. Mesiac: horúčava, zmrzlina… júl. Písmeno: čerpadlá.', fr: 'Année : il y a deux ans. Mois : canicule, glace… juillet. Lettre : čerpadlá.' } ] },
    ],
    async onEnter(g) {
      S.kabina.bg = g.flag('ticho') ? 'art/kabina_ticho.webp' : 'art/kabina.webp';
      if (g.flag('k0')) return;
      g.setFlag('k0');
      g.fade(1); await g.animate(1400, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Kamión sa rozbehne. V kabíne je teplo. Pes na palubnej doske kýva hlavou.', 'Le camion démarre. Dans la cabine, il fait chaud. Le chien du tableau de bord hoche la tête.');
      await say(g, 'mato', 'Máme auto! A ja mám lôžko!', 'On a une voiture ! Et moi, j\'ai une couchette !');
      await say(g, 'andrea', 'Pán Ferko, vozili ste niekedy niečo na stavbu pri sivej budove?', 'Monsieur Ferko, vous avez déjà transporté quelque chose pour le chantier près du bâtiment gris ?');
      await say(g, 'ferko', 'Čerpadlá. Štyri. Veľké. Dovolil som si ich vyložiť sám.', 'Des pompes. Quatre. Grosses. Je les ai déchargées moi-même.');
      g.setFlag('c_tovar');
      await say(g, 'fox', 'Dodací list. Musíte mať dodací list.', 'Un bon de livraison. Vous devez avoir un bon de livraison.', [['dodací list', 'le bon de livraison']]);
      await say(g, 'ferko', 'Mám ich všetky. Škatuľa v priehradke. Ale kto by ich našiel…', 'Je les ai tous. La boîte est dans la boîte à gants. Mais qui les retrouverait…');
    },
  };

  async function note(g) {
    g.setFlag('dodak_done');
    await g.openPanel(notePanel, {});
    await say(g, 'narrator', 'Dodací list. Zelená vlna. Čerpadlo, štyri kusy. Dvesto litrov za sekundu.', 'Un bon de livraison. Zelená vlna. Pompe, quatre pièces. Deux cents litres par seconde.');
    await say(g, 'andrea', 'Povedz mi to. Nahlas. Koľko litrov za sekundu?', 'Dis-le-moi. À voix haute. Combien de litres par seconde ?');
    for (;;) {
      const i = await g.choice([{ sk: 'Dvadsať litrov za sekundu.', fr: '' }, { sk: 'Dvesto litrov za sekundu.', fr: '' }, { sk: 'Dvetisíc litrov za sekundu.', fr: '' }], { noFr: true });
      if (i === 1) break;
      await say(g, 'andrea', i === 0 ? 'Dvadsať je málo. Pozri znova.' : 'Dvetisíc je veľa. Pozri znova.', i === 0 ? 'Vingt, c\'est peu. Regarde encore.' : 'Deux mille, c\'est beaucoup. Regarde encore.');
    }
    await say(g, 'fox', 'Dvesto litrov za sekundu.', 'Deux cents litres par seconde.', [['dvesto', 'deux cents'], ['za sekundu', 'par seconde']]);
    await say(g, 'ferko', 'Vezmite si ho. Mám dvojku.', 'Prenez-le. J\'ai le double.');
    g.setFlag('piece6'); g.addCard('dodak');
    await say(g, 'narrator', 'Dôkaz číslo šesť: dodací list.', 'Pièce n° 6 : le bon de livraison.', [['dôkaz', 'la preuve']]);
    await g.askBoard('q_dodak');
    await gaffe(g);
  }

  async function gaffe(g) {
    await say(g, 'katka', 'Andrea, ešte raz ďakujem. Za tú správu večer. „Je tu.“ Vďaka nej som sa mohla pripraviť.', 'Andrea, merci encore. Pour le message d\'hier soir. « Il est là. » Grâce à lui, j\'ai pu me préparer.', [['správa', 'le message']]);
    await g.wait(700);
    g.setFlag('ticho'); S.kabina.bg = 'art/kabina_ticho.webp';
    await say(g, 'narrator', 'V kabíne je ticho. Gab si prekríži ruky.', 'Dans la cabine, le silence tombe. Gab croise les bras.', [['ticho', 'le silence']]);
    await say(g, 'katka', 'Ups.', 'Oups.');
    await say(g, 'andrea', 'Gab…', 'Gab…');
    // la question du chapitre 1 revient : trois indices, trois explications
    await say(g, 'narrator', 'Na tabuli sa znova rozsvietia tri stopy z prvej kapitoly. Otázka: bola Andrea v električke náhodou?', 'Au tableau, trois pistes du chapitre 1 se rallument. La question : Andrea était-elle dans le tram par hasard ?', [['náhoda', 'le hasard']]);
    const T = [
      { clue: 'Kniha hore nohami', fr: 'Le livre à l\'envers', opts: [['Pozerala som ťa ponad knihu.', 'Je te regardais par-dessus mon livre.'], ['Bola to taká nová kniha.', 'C\'était un livre un peu nouveau.'], ['Zabudla som okuliare.', 'J\'avais oublié mes lunettes.']], ok: 0 },
      { clue: '„Tu vystupuješ.“', fr: '« Tu descends ici. »', opts: [['Videla som to na tvojom lístku.', 'Je l\'avais vu sur ton ticket.'], ['Meno penziónu bolo pod fotkou.', 'Le nom de l\'auberge était sous la photo.'], ['Poznám každú zastávku.', 'Je connais chaque arrêt.']], ok: 1 },
      { clue: 'Telefón večer', fr: 'Le téléphone du soir', opts: [['Volala som mame.', 'J\'appelais ma mère.'], ['Písala som Katke.', 'J\'écrivais à Katka.'], ['Volala som starostovi.', 'J\'appelais le maire.']], ok: 1 },
    ];
    for (const t of T) {
      await say(g, 'narrator', t.clue + '. Čo na to Andrea?', t.fr + '. Qu\'est-ce qu\'Andrea répond ?');
      for (;;) {
        const i = await g.choice(t.opts.map((o) => ({ sk: o[0], fr: o[1] })), { noFr: false });
        if (i === t.ok) break;
        await say(g, 'andrea', 'To nie je ono. Skús znova.', 'Ce n\'est pas ça. Réessaie.');
      }
    }
    await say(g, 'andrea', 'Nebola to náhoda. Ale ani to, čo si myslíš.', 'Ce n\'était pas un hasard. Mais pas ce que tu penses non plus.');
    // le silence : vingt kilometres, tous les choix sont « … »
    await say(g, 'narrator', 'Dvadsať kilometrov nikto nehovorí. Počítadlo kilometrov beží.', 'Pendant vingt kilomètres, personne ne parle. Le compteur tourne.', [['kilometer', 'le kilomètre']]);
    for (const km of [5, 10, 15, 20]) {
      g.setFlag('km', km);
      await g.choice([{ sk: '…', fr: '(Gab ne dit rien)' }], { noFr: false });
      await g.wait(500);
    }
    await say(g, 'mato', 'Dvadsať kilometrov. To je rekord.', 'Vingt kilomètres. C\'est un record.', [['rekord', 'le record']]);
    await say(g, 'ferko', 'Na tú stranu? Vlastne, mám ešte jednu zastávku. Deň otvorených dverí. Zelená vlna. Je to kúsok späť.', 'À propos, j\'ai encore un arrêt. Journée portes ouvertes. Zelená vlna. C\'est juste un peu en arrière.', [['deň otvorených dverí', 'journée portes ouvertes']]);
    const j = await g.choice([{ sk: 'Zastav!', fr: '' }, { sk: 'Zastavte, prosím.', fr: '' }, { sk: 'Zastavit prosím.', fr: '' }], { noFr: true });
    if (j !== 1) await say(g, 'ferko', 'Nahlas aj slušne, chlapče. Pomaly.', 'Poliment et clairement, mon garçon. Doucement.');
    await say(g, 'fox', 'Zastavte, prosím.', 'Arrêtez-vous, s\'il vous plaît.', [['zastaviť', 'arrêter (s\')']]);
    await say(g, 'andrea', 'Gab. Nie je to Štiavnica.', 'Gab. Ce n\'est pas Štiavnica.');
    await say(g, 'fox', 'Chcem vidieť tie čerpadlá.', 'Je veux voir ces pompes.');
    await say(g, 'andrea', 'Uvidíme.', 'On verra.');
    await say(g, 'fox', 'Nie. Tentoraz to poviem ja. Uvidíme.', 'Non. Cette fois, c\'est moi qui le dis. On verra.');
    g.setFlag('ch7_done');
    await g.animate(1500, (k) => g.fade(k));
    await g.showMap('ch8');
    g.goScene('dc_vstup');
  }
})();
