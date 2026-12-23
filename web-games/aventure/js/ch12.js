// Zajko Quest v2 « Circuit fermé » : chapitre 12 « Cinq minutes » (le château de Bratislava, samedi soir).
// Scenes : les coulisses (hr_zakulisie), le plateau sur la terrasse (hr_plateau), la terrasse plus tard (hr_terasa).
// Conception : docs/Jeu-conception-v2.md, section 12. Charge apres ch11.js. Textes slovaques : premiere ecriture, a relire par un natif.
// Grammaire : l'heure (o siedmej, o päť minút), l'imperatif negatif (Nepúdrujte ma!), mať trému / pravdu.
(function () {
  const D = globalThis.ZG_DATA, L = globalThis.ZG_LIB;
  const { gab, andrea, box, say, W, H } = L;
  const S = D.scenes;
  const mk = L.mk5, twoPose = L.twoPose5, mato = L.mato5, katka = L.katka5;

  // ------------------------------------------------------------------ personnages, objets, cartes
  Object.assign(D.characters, {
    riaditelka: { name: 'Riaditeľka', icon: '💧', color: '#b0a080' },
    moderatorka: { name: 'Moderátorka', icon: '🎤', color: '#2a2a5a' },
    pudel: { name: 'Maskérka', icon: '🐩', color: '#c0a0a0' },
    technik2: { name: 'Zvukár', icon: '🎧', color: '#7a5a3a' },
    marek: D.characters.marek || { name: 'Marek', icon: '🦡', color: '#555' },
    mladi: { name: 'Štyria malí jazveci', icon: '🦡', color: '#888' },
  });
  Object.assign(D.items, {
    kabel_c: { sk: 'kábel (malá plochá zástrčka)', fr: 'un câble (petite prise plate)', icon: 'art/kabel_c.png' },
    kabel_hdmi: { sk: 'kábel (veľká plochá zástrčka)', fr: 'un câble (grande prise plate)', icon: 'art/kabel_hdmi.png' },
    kabel_jack: { sk: 'kábel (okrúhla zástrčka)', fr: 'un câble (prise ronde)', icon: 'art/kabel_jack.png' },
    zoznam: { sk: 'zoznam redaktorky', fr: 'la liste de la rédactrice', icon: 'art/obj_zoznam.png' },
  });
  D.preload = (D.preload || []).concat(['art/zakulisie.webp', 'art/plateau.webp', 'art/terasa_noc.webp', 'art/rezia_panel.webp', 'art/babka_visio.webp',
    'art/obj_vozik.png', 'art/obj_kvapka.png', 'art/item_sendvic.png', 'art/marek_vstane.png', 'art/mladi_b.png', 'art/riad_shock.png', 'art/riad_stop.png']);
  Object.assign(D.board.cards, {
    marek_svedok: { icon: '🦡', sk: 'Svedok zvnútra: Marek. Napísal žltý papier.', fr: 'Le témoin de l\'intérieur : Marek. Il a écrit le papier jaune.' },
    cerpadla_stop: { icon: '⏹️', sk: 'Čerpadlá sú zastavené. Do pondelka.', fr: 'Les pompes sont arrêtées. Jusqu\'à lundi.' },
    inspekcia: { icon: '🔎', sk: 'V pondelok príde inšpekcia.', fr: 'Lundi, l\'inspection arrive.' },
    pramen_pomaly: { icon: '💧', sk: 'Prameň sa vráti. Pomaly.', fr: 'La source reviendra. Lentement.' },
  });

  // ------------------------------------------------------------------ outils
  const GK = 451 / 341, AK = 481 / 355, MK = 500 / 350, KK = 420 / 348;
  const gab12 = (x, y) => { const s = gab(x, y); Object.assign(s.poses, { puder: { img: 'art/gab_puder.png', h: 335 * GK }, paper: { img: 'art/gab_paper.png', h: 336 * GK }, calm: { img: 'art/gab_calm.png', h: 334 * GK } }); return s; };
  const andrea12 = (x, face, y) => { const s = andrea(x, face, y); Object.assign(s.poses, { trema: { img: 'art/andrea_trema.png', h: 319 * AK }, open: { img: 'art/andrea_open.png', h: 352 * AK }, hug: { img: 'art/andrea_hug.png', h: 355 * AK } }); return s; };
  const mato12 = (x, y, face, pose) => { const s = mato(x, y, face, pose); Object.assign(s.poses, { sandwich: { img: 'art/mato_sandwich.png', h: 319 * MK }, read: { img: 'art/mato_read.png', h: 349 * MK } }); return s; };
  const katka12 = (x, y, face, pose) => { const s = katka(x, y, face, pose || 'type'); Object.assign(s.poses, { plug: { img: 'art/katka_plug.png', h: 238 * KK } }); return s; };
  const vydra = (x, y, face, hh) => mk('vydra', 'vydra_', { arms: 350, point: 349, read: 357, sad: 322 }, 350, hh || 180, x, y, face, 'arms', { abs: true });
  // assis dans un fauteuil du plateau (planche 113)
  const sedi = (id, x, y, h, face, im, k) => ({ id, img: `art/${im.a}.png`, x, y, h: h * (k || 1), abs: true, face, poses: Object.fromEntries(Object.entries(im).filter(([q]) => q !== 'a').map(([q, n]) => [q, { img: `art/${n}.png`, h: h * (k || 1) }])) });
  const riad = (x, y, hh) => mk('riaditelka', 'riad_', { drop: 352, talk: 352, stop: 352, shock: 352 }, 352, hh, x, y, 1, 'talk', { abs: true });
  const moder = (x, y, hh, base, extra) => mk('moderatorka', 'moderatorka_', { cam: 352, sorry: 328, mic: 352, shrug: 355 }, 352, hh, x, y, 1, base || 'cam', Object.assign({ abs: true }, extra || {}));
  const choose = async (g, opts) => g.choice(opts.map((o) => ({ sk: o, fr: '' })), { noFr: true });
  const rank = (h) => (h.sprite ? 2 : h.top ? 3 : 1);
  const inR = (p, r) => p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h;
  const button = (c, b, col) => { c.fillStyle = col || '#3a4a6a'; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#fff'; c.font = '700 20px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const wrap = (c, txt, x, y, w, lh) => { const words = txt.split(' '); let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > w && line) { c.fillText(line, x, y); y += lh; line = wd; } else line = t; } if (line) c.fillText(line, x, y); return y; };
  const ready = (g) => g.flag('video_ok') && g.flag('boxes_ok') && g.flag('zapisnik_ok12');

  // ================================================================== 1. la regie : quelle prise ?
  // les trois prises du panneau recadre (1280x720)
  const SOCK = [{ id: 'kabel_hdmi', cx: 505, cy: 505 }, { id: 'kabel_jack', cx: 757, cy: 505 }, { id: 'kabel_c', cx: 1007, cy: 505 }];
  const reziaPanel = {
    draw(c, st, E) {
      c.fillStyle = '#0c0c14'; c.fillRect(0, 0, W, H);
      const bg = E.img('art/rezia_panel.webp'); if (bg && bg.naturalWidth) c.drawImage(bg, 0, 0, W, H);
      c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 590, W, 130);
      c.fillStyle = '#ffe9b0'; c.font = '700 22px system-ui'; c.textAlign = 'center';
      c.fillText(st.ok ? 'Pasuje. Zelené svetielko svieti.' : 'Kam ide tvoj kábel? Porovnaj tvary.', W / 2, 635);
      if (E.showFr) { c.fillStyle = '#b8c0d8'; c.font = 'italic 16px system-ui'; c.fillText(st.ok ? 'Ça rentre. Le voyant vert s\'allume.' : 'Où va ton câble ? Compare les formes.', W / 2, 660); }
      if (st.msg) { c.fillStyle = '#ffb0a0'; c.font = '700 18px system-ui'; c.fillText(st.msg, W / 2, 695); }
      const ic = E.img('art/' + st.cable + '.png'); if (ic && ic.naturalWidth) c.drawImage(ic, 40, 600, 160, 160 * ic.naturalHeight / ic.naturalWidth);
      SOCK.forEach((s) => { if (st.ok && s.id === st.cable) { c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(s.cx, s.cy - 85, 0, s.cx, s.cy - 85, 26); gr.addColorStop(0, 'rgba(120,255,120,.95)'); gr.addColorStop(1, 'rgba(120,255,120,0)'); c.fillStyle = gr; c.fillRect(s.cx - 30, s.cy - 115, 60, 60); c.restore(); } });
      c.textAlign = 'left';
    },
    async click(p, st, g) {
      if (st.ok) return { done: true };
      for (const s of SOCK) {
        if (Math.abs(p[0] - s.cx) > 110 || Math.abs(p[1] - s.cy) > 90) continue;
        if (s.id === st.cable) { st.ok = true; st.msg = ''; g.sfx('prise'); await g.sleep(700); return { done: true }; }
        st.msg = 'Nepasuje. Iný tvar.'; g.sfx('non'); return null;
      }
      return null;
    },
  };

  // ================================================================== 2. les coulisses
  S.hr_zakulisie = {
    chapter: 'ch12', title: { sk: 'Zákulisie', fr: 'Les coulisses' }, tint: ['#f0c890', '#fff0d0'],
    bg: 'art/zakulisie.webp', worldW: 2160,
    player: 'fox', floor: [[0, 605], [2160, 605], [2160, 712], [0, 712]], scale: { y0: 605, s0: 0.52, y1: 712, s1: 0.6 },
    sprites: [gab12(700, 680), andrea12(980, -1, 668), mato12(820, 676, 1), katka12(1380, 680, -1, 'type'), vydra(1100, 668, -1, 220),
      twoPose('pudel', 'pudel_a', 'pudel_b', 300, 670, 230, { min: 3, max: 6, hold: [1, 2] }),
      twoPose('technik2', 'technik2_a', 'technik2_b', 480, 690, 230, { min: 2, max: 4, hold: [1.5, 2.5] }),
      moder(1900, 668, 250, 'mic'),
      { id: 'vozik', img: 'art/obj_vozik.png', x: 760, y: 640, h: 100, abs: true, face: 1, hidden: true }],
    props: [{ img: 'art/kabel_hdmi.png', x: 1290, y: 600, w: 90 }, { img: 'art/kabel_jack.png', x: 1470, y: 606, w: 90 }, { img: 'art/kabel_c.png', x: 1610, y: 602, w: 90 }],
    ambient: [
      { imgs: ['art/ledky_a.png', 'art/ledky_b.png'], fps: 2, x: 1380, y: 455, w: 110 },
      { imgs: ['art/ledky_b.png', 'art/ledky_a.png'], fps: 1.6, x: 1560, y: 455, w: 110 },
      { imgs: ['art/opona_a.png', 'art/opona_b.png'], fps: 0.8, x: 1915, y: 605, w: 170, alpha: 0.9 },
      { sweep: { area: [0, 0, 2160, 605], period: 13, a: 0.06 } }],
    overlay(c, g, E) {
      // l'horloge de la regie : sept heures moins cinq, puis moins deux
      const m = g.flag('na_scenu') ? 58 : 55, cx = 1530, cy = 122;
      c.save(); c.strokeStyle = '#1a1a1a'; c.lineCap = 'round';
      c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); const am = (m / 60) * Math.PI * 2 - Math.PI / 2; c.lineTo(cx + Math.cos(am) * 46, cy + Math.sin(am) * 46); c.stroke();
      c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); const ah = ((6 + m / 60) / 12) * Math.PI * 2 - Math.PI / 2; c.lineTo(cx + Math.cos(ah) * 30, cy + Math.sin(ah) * 30); c.stroke();
      c.restore();
    },
    hotspots: [
      { id: 'hodiny', top: true, name: { sk: 'hodiny', fr: 'l\'horloge' }, poly: box(1465, 55, 1600, 190),
        look: { sk: 'Päť minút pred siedmou. O siedmej sme naživo. O päť minút!', fr: 'Sept heures moins cinq. À sept heures, on est en direct. Dans cinq minutes !', words: [['o siedmej', 'à sept heures'], ['o päť minút', 'dans cinq minutes'], ['naživo', 'en direct']] } },
      { id: 'zrkadlo', name: { sk: 'zrkadlo so žiarovkami', fr: 'le miroir à ampoules' }, poly: box(160, 260, 400, 470),
        look: { sk: 'Zrkadlo ako v divadle. Gab sa v ňom vidí. Ešte stále bez púdru.', fr: 'Un miroir comme au théâtre. Gab s\'y voit. Toujours sans poudre.' } },
      { id: 'bufet', name: { sk: 'bufet', fr: 'le buffet' }, poly: box(555, 455, 1150, 602), walk: [850, 680],
        async onUse(g) { await buffet(g); } },
      { id: 'rezia', name: { sk: 'réžia', fr: 'la régie' }, poly: box(1175, 210, 1725, 470), walk: [1450, 670],
        onItem: { kabel_c: async (g) => { await regie(g, 'kabel_c'); }, kabel_hdmi: async (g) => { await regie(g, 'kabel_hdmi'); }, kabel_jack: async (g) => { await regie(g, 'kabel_jack'); } },
        look: { sk: 'Réžia. Dvanásť obrazoviek, sto gombíkov, jeden technik, ktorý nemá čas.', fr: 'La régie. Douze écrans, cent boutons, un technicien qui n\'a pas le temps.', words: [['réžia', 'la régie']] } },
      { id: 'zasuvka', name: { sk: 'zásuvka', fr: 'la prise' }, poly: box(1512, 506, 1566, 545), walk: [1540, 650],
        async onUse(g) {
          if (g.flag('nabite')) { await say(g, 'katka', 'Nabíja sa. Dve čiarky, tri…', 'Ça charge. Deux barres, trois…'); return; }
          g.chargeHelper && g.chargeHelper(); g.setFlag('nabite');
          await say(g, 'katka', 'Nabíjačka do zásuvky. Bez batérie žiadne video.', 'Le chargeur dans la prise. Sans batterie, pas de vidéo.', [['nabíjačka', 'le chargeur']]);
        } },
      { id: 'kabel1', name: { sk: 'kábel', fr: 'un câble' }, poly: box(1245, 575, 1335, 625), walk: [1290, 680], async onUse(g) { await takeCable(g, 'kabel_hdmi'); } },
      { id: 'kabel2', name: { sk: 'kábel', fr: 'un câble' }, poly: box(1425, 580, 1515, 630), walk: [1470, 680], async onUse(g) { await takeCable(g, 'kabel_jack'); } },
      { id: 'kabel3', name: { sk: 'kábel', fr: 'un câble' }, poly: box(1565, 578, 1655, 628), walk: [1610, 680], async onUse(g) { await takeCable(g, 'kabel_c'); } },
      { id: 'opona', name: { sk: 'opona', fr: 'le rideau' }, poly: box(1830, 0, 2160, 605), walk: [1960, 680],
        async onUse(g) { await toStage(g); } },
      { id: 'pudel', sprite: 'pudel', name: { sk: 'maskérka', fr: 'la maquilleuse' }, walk: [440, 680],
        async onUse(g) { await makeup(g); } },
      { id: 'technik2', sprite: 'technik2', name: { sk: 'zvukár', fr: 'l\'ingénieur du son' }, walk: [620, 690],
        async onUse(g) { await say(g, 'technik2', 'Raz, dva, tri. Raz, dva, tri. Skúška mikrofónu. Raz…', 'Un, deux, trois. Un, deux, trois. Essai micro. Un…', [['raz, dva, tri', 'un, deux, trois']]); } },
      { id: 'moderatorka', sprite: 'moderatorka', name: { sk: 'moderátorka', fr: 'la présentatrice' }, walk: [1800, 680],
        async onUse(g) { await say(g, 'moderatorka', 'Dobrý večer… nie. Dobrý večer, Slovensko… nie. Dobrý večer! Áno.', 'Bonsoir… non. Bonsoir, la Slovaquie… non. Bonsoir ! Oui.'); } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [900, 668],
        async onUse(g) { await trema(g); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [740, 676],
        async onUse(g) { await say(g, 'mato', g.flag('boxes_ok') ? 'Strážim vozík. A sendviče. Hlavne vozík.' : 'Krabice sú ťažké. Potrebujeme niečo s kolesami.', g.flag('boxes_ok') ? 'Je garde le chariot. Et les sandwichs. Surtout le chariot.' : 'Les boîtes sont lourdes. Il nous faut quelque chose à roulettes.', [['vozík', 'le chariot']]); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [1300, 680],
        onItem: { kabel_c: async (g) => { await cableKatka(g, 'kabel_c'); }, kabel_hdmi: async (g) => { await cableKatka(g, 'kabel_hdmi'); }, kabel_jack: async (g) => { await cableKatka(g, 'kabel_jack'); } },
        async onUse(g) { await checklist(g); } },
      { id: 'vydra', sprite: 'vydra', name: { sk: 'doktorka Vydrová', fr: 'la doctoresse Vydrová' }, walk: [1040, 668],
        async onUse(g) { await say(g, 'vydra', 'Tridsať rokov som chcela byť v televízii. A teraz mám trému aj ja.', 'Pendant trente ans, j\'ai voulu passer à la télévision. Et maintenant, moi aussi, j\'ai le trac.', [['tréma', 'le trac']]); } },
    ],
    hints: [
      { id: 'c12_zoznam', when: (g) => !ready(g), levels: [
        { sk: 'Katka má zoznam. Video, krabice, zápisník.', fr: 'Katka a la liste. La vidéo, les boîtes, le carnet.' },
        { sk: 'Video: telefón do réžie. Tri káble, jeden pasuje. A batéria: zásuvka pod oknom réžie.', fr: 'La vidéo : le téléphone à la régie. Trois câbles, un seul convient. Et la batterie : la prise sous la vitre de la régie.' },
        { sk: 'Krabice: niečo s kolesami. Pozri sa pod obrus.', fr: 'Les boîtes : quelque chose à roulettes. Regarde sous la nappe.' } ] },
      { id: 'c12_trema', when: (g) => ready(g) && !g.flag('trema_ok'), levels: [
        { sk: 'Andrea má trému. Čo jej povieš? Jej vlastnú vetu.', fr: 'Andrea a le trac. Que lui dis-tu ? Sa propre phrase.' } ] },
      { id: 'c12_opona', when: (g) => ready(g) && g.flag('trema_ok'), levels: [
        { sk: 'Všetko je pripravené. Za oponu.', fr: 'Tout est prêt. Derrière le rideau.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('again')) {
        g.setFlag('again', false);
        await say(g, 'redaktorka', 'Počasie. Odznova. A tentoraz naživo, deti.', 'La météo. On recommence. Et cette fois, en direct, les enfants.');
        return;
      }
      if (g.flag('z0')) return;
      g.setFlag('z0');
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Bratislavský hrad, sobota večer. Zákulisie. Kamenné klenby, káble, sendviče.', 'Le château de Bratislava, samedi soir. Les coulisses. Des voûtes de pierre, des câbles, des sandwichs.', [['zákulisie', 'les coulisses']]);
      await say(g, 'katka', 'Redaktorka mi dala zoznam. Tri veci musia byť pripravené: video, krabice, zápisník. O siedmej sme naživo.', 'La rédactrice m\'a donné une liste. Trois choses doivent être prêtes : la vidéo, les boîtes, le carnet. À sept heures, on est en direct.', [['o siedmej', 'à sept heures'], ['naživo', 'en direct']]);
      g.give('zoznam');
      await makeup(g);
    },
  };
  S.hr_zakulisie.hotspots.sort((a, b) => rank(a) - rank(b));

  async function makeup(g) {
    if (g.flag('puder_ok')) { await say(g, 'pudel', 'Dobre, dobre. Bez púdru. Ale lesknete sa.', 'Bon, bon. Sans poudre. Mais vous brillez.'); return; }
    g.spawn('pudel', 560, 676);
    await say(g, 'pudel', 'Ty! Líška! Poď sem, trochu púdru, svietiš ako lampa!', 'Toi ! Le renard ! Viens là, un peu de poudre, tu brilles comme une lampe !', [['púder', 'la poudre']]);
    g.pose('fox', 'puder');
    for (;;) {
      const i = await choose(g, ['Nepúdrujte ma!', 'Nepúdrujete ma!', 'Púdrujte ma!']);
      if (i === 0) break;
      await say(g, 'andrea', i === 1 ? 'To je otázka, nie rozkaz. Zakázať: nepúdrujte!' : 'To je presne opak. Daj tam „ne“.', i === 1 ? 'Ça, c\'est une question, pas un ordre. Pour interdire : nepúdrujte !' : 'C\'est exactement le contraire. Mets « ne » devant.', [['ne-', 'ne… pas (devant le verbe)']]);
    }
    await say(g, 'fox', 'Nepúdrujte ma!', 'Ne me poudrez pas !', [['nepúdrujte ma', 'ne me poudrez pas']]);
    g.pose('fox', null);
    g.spawn('pudel', 300, 670);
    g.setFlag('puder_ok');
    await say(g, 'pudel', 'Ako chceš. V televízii budeš svietiť. Ja ťa varovala.', 'Comme tu veux. À la télévision, tu vas briller. Je t\'aurai prévenu.');
  }

  async function trema(g) {
    if (g.flag('trema_ok')) { g.pose('andrea', 'hug'); await say(g, 'andrea', 'Zápisník mám. Nepustím ho.', 'J\'ai le carnet. Je ne le lâche pas.'); g.pose('andrea', null); return; }
    if (!g.flag('zapisnik_ok12')) {
      g.pose('andrea', 'hug');
      await say(g, 'fox', 'Daj mi zápisník, položím ho na…', 'Donne-moi le carnet, je le pose sur…');
      await say(g, 'andrea', 'Nie.', 'Non.');
      await say(g, 'katka', 'Dobre. Zápisník: pripravený. V Andreiných rukách.', 'Bon. Le carnet : prêt. Dans les mains d\'Andrea.');
      g.setFlag('zapisnik_ok12'); g.pose('andrea', null);
      return;
    }
    if (!ready(g)) { await say(g, 'andrea', 'Ešte video a krabice.', 'Il reste la vidéo et les boîtes.'); return; }
    g.pose('andrea', 'trema');
    await say(g, 'andrea', 'Gab. Mám trému. Veľkú.', 'Gab. J\'ai le trac. Un gros.', [['mať trému', 'avoir le trac']]);
    for (;;) {
      const i = await choose(g, ['Dýchaj.', 'Neboj sa, bude to dobré.', 'Ja tiež.']);
      if (i === 0) break;
      await say(g, 'andrea', i === 1 ? 'To mi hovoria všetci. Nepomáha.' : 'To mi nepomôže, Gab.', i === 1 ? 'C\'est ce que tout le monde me dit. Ça n\'aide pas.' : 'Ça ne m\'aide pas, Gab.');
    }
    g.pose('fox', 'calm');
    await say(g, 'fox', 'Dýchaj.', 'Respire.', [['dýchaj', 'respire']]);
    await say(g, 'andrea', '…To je moja veta.', '…C\'est ma phrase.');
    await say(g, 'fox', 'Požičal som si ju.', 'Je te l\'ai empruntée.');
    g.pose('fox', null); g.pose('andrea', null);
    g.setFlag('trema_ok');
  }

  async function takeCable(g, id) {
    if (g.flag('video_ok')) { await say(g, 'fox', 'Video je pripojené. Káble nechám tak.', 'La vidéo est branchée. Je laisse les câbles.'); return; }
    for (const k of ['kabel_c', 'kabel_hdmi', 'kabel_jack']) if (g.has(k)) g.take(k);
    g.give(id);
    await say(g, 'fox', 'Kábel. Akú má zástrčku?', 'Un câble. Quelle prise a-t-il ?', [['zástrčka', 'la prise (mâle)']]);
  }
  async function cableKatka(g, id) {
    if (id !== 'kabel_c') { await say(g, 'katka', 'Do môjho telefónu? Nepasuje. Pozri na tvar.', 'Dans mon téléphone ? Ça ne rentre pas. Regarde la forme.'); return; }
    await say(g, 'katka', 'Tento pasuje do telefónu. Teraz druhý koniec do réžie.', 'Celui-là rentre dans le téléphone. Maintenant, l\'autre bout dans la régie.');
    g.setFlag('kabel_tel');
  }
  async function regie(g, id) {
    if (g.flag('video_ok')) return;
    if (!g.flag('nabite')) { await say(g, 'katka', 'Môj telefón má nula čiarok. Najprv nabiť. Pod oknom réžie je zásuvka.', 'Mon téléphone a zéro barre. D\'abord recharger. Il y a une prise sous la vitre de la régie.'); return; }
    const r = await g.openPanel(reziaPanel, { cable: id, ok: false, msg: '' });
    if (!r) return;
    if (id !== 'kabel_c') { await say(g, 'katka', 'Pasuje do réžie, ale nie do môjho telefónu.', 'Ça rentre dans la régie, mais pas dans mon téléphone.'); return; }
    g.take(id); g.setFlag('video_ok');
    g.pose('katka', 'plug');
    await say(g, 'katka', 'Video je v réžii. Para, rúra, teplomer. Všetko.', 'La vidéo est à la régie. La vapeur, le tuyau, le thermomètre. Tout.');
    g.pose('katka', null);
  }
  async function buffet(g) {
    if (g.flag('boxes_ok')) { await say(g, 'mato', 'Vozík je plný. Krabice sú na ňom. Ja som vedľa.', 'Le chariot est plein. Les boîtes sont dessus. Moi, à côté.'); return; }
    if (!g.flag('obrus')) {
      g.setFlag('obrus');
      await say(g, 'fox', 'Sendviče, voda, kvety. A pod obrusom… niečo s kolesami.', 'Des sandwichs, de l\'eau, des fleurs. Et sous la nappe… quelque chose à roulettes.', [['obrus', 'la nappe']]);
    }
    g.spawn('vozik', 760, 640);
    await say(g, 'mato', 'Vozík! Krabice naň. A ja budem strážiť. Tu. Pri sendvičoch.', 'Un chariot ! Les boîtes dessus. Et moi, je monte la garde. Ici. Près des sandwichs.');
    g.setFlag('boxes_ok');
  }
  async function checklist(g) {
    const s = (f) => (g.flag(f) ? '✓' : '·');
    await say(g, 'katka', `Zoznam: video ${s('video_ok')}, krabice ${s('boxes_ok')}, zápisník ${s('zapisnik_ok12')}.`, `La liste : la vidéo ${s('video_ok')}, les boîtes ${s('boxes_ok')}, le carnet ${s('zapisnik_ok12')}.`, [['zoznam', 'la liste']]);
  }
  async function toStage(g) {
    if (!ready(g)) { await checklist(g); await say(g, 'katka', 'Ešte nie. Najprv všetko na zozname.', 'Pas encore. D\'abord tout ce qui est sur la liste.'); return; }
    if (!g.flag('trema_ok')) { await say(g, 'fox', 'Andrea sa trasie. Nemôžeme ísť takto.', 'Andrea tremble. On ne peut pas y aller comme ça.'); return; }
    g.setFlag('na_scenu');
    await say(g, 'redaktorka', 'Dve minúty do vysielania. Za mnou.', 'Deux minutes avant l\'antenne. Suivez-moi.');
    await g.animate(1000, (k) => g.fade(k));
    g.goScene('hr_plateau');
  }

  // ================================================================== 3. le direct : la piece qui repond
  const CLAIMS = [
    { sk: 'Naša továreň? Nula litrov vody.', fr: 'Notre usine ? Zéro litre d\'eau.', ok: 'permis' },
    { sk: 'Potok vyschol. Je to sucho, nič viac.', fr: 'Le ruisseau s\'est asséché. C\'est la sécheresse, rien de plus.', ok: 'register_nula' },
    { sk: 'Ten výkop? Kábel pre optiku.', fr: 'Cette tranchée ? Un câble pour la fibre.', ok: 'fotka_vykop' },
    { sk: 'Naše údaje sú transparentné.', fr: 'Nos données sont transparentes.', ok: 'web_kopia' },
    { sk: 'Máme uzavretý okruh.', fr: 'Nous avons un circuit fermé.', ok: 'video' },
    { sk: 'Vodu nepoužívame.', fr: 'Nous n\'utilisons pas d\'eau.', ok: 'dodak' },
    { sk: 'Tie čerpadlá nefungujú. Sú len rezerva.', fr: 'Ces pompes ne fonctionnent pas. Elles sont juste en réserve.', ok: 'merac180' },
    { sk: 'Ten potok bol vždy rozmarný.', fr: 'Ce ruisseau a toujours été capricieux.', ok: 'vydra_data' },
    { sk: 'A posledné dva roky? Nikto nemeral.', fr: 'Et ces deux dernières années ? Personne n\'a mesuré.', ok: 'zlty_papier' },
  ];
  const LIVE_IDS = ['permis', 'register_nula', 'fotka_vykop', 'web_kopia', 'video', 'dodak', 'merac180', 'vydra_data', 'zlty_papier'];
  const tile = (i) => ({ x: 40 + (i % 3) * 405, y: 250 + Math.floor(i / 3) * 140, w: 390, h: 125 });
  const livePanel = {
    draw(c, st, E) {
      c.fillStyle = 'rgba(12,10,24,.97)'; c.fillRect(0, 0, W, H);
      const left = Math.max(0, Math.round(st.limit - (E.t - st.t0)));
      c.fillStyle = '#e8303a'; c.beginPath(); c.arc(60, 46, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.font = '700 18px system-ui'; c.fillText('NAŽIVO', 78, 52);
      c.fillStyle = left < 60 ? '#ff8a70' : '#e8eef8'; c.font = '900 30px monospace'; c.textAlign = 'right'; c.fillText(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, W - 40, 56);
      const cl = CLAIMS[Math.min(st.k, CLAIMS.length - 1)];
      c.textAlign = 'center'; c.fillStyle = '#f4e4c8'; c.font = '700 26px system-ui';
      c.fillText(`Riaditeľka: „${cl.sk}“`, W / 2, 130);
      if (E.showFr) { c.fillStyle = '#a8a8c8'; c.font = 'italic 17px system-ui'; c.fillText(cl.fr, W / 2, 160); }
      c.fillStyle = '#c8c8e0'; c.font = '600 16px system-ui'; c.fillText(`Ktorý dôkaz odpovedá? (${st.k + 1} / ${CLAIMS.length})`, W / 2, 205);
      c.textAlign = 'left';
      LIVE_IDS.forEach((id, i) => {
        const r = tile(i), cd = D.board.cards[id] || { sk: id }, used = st.used.includes(id);
        c.globalAlpha = used ? 0.35 : 1;
        c.fillStyle = st.wrong === id ? '#f0c0b0' : '#efe8d8'; c.fillRect(r.x, r.y, r.w, r.h);
        c.strokeStyle = '#6a5a40'; c.lineWidth = 2; c.strokeRect(r.x, r.y, r.w, r.h);
        c.fillStyle = '#2a1a10'; c.font = '26px system-ui'; c.fillText(cd.icon || '', r.x + 10, r.y + 36);
        c.font = '600 15px system-ui'; wrap(c, cd.sk, r.x + 48, r.y + 28, r.w - 60, 19);
        c.globalAlpha = 1;
      });
      if (st.msg) { c.fillStyle = '#ffb0a0'; c.font = '700 19px system-ui'; c.textAlign = 'center'; c.fillText(st.msg, W / 2, 700); c.textAlign = 'left'; }
    },
    tick(st, E) { if (!st.fin && E.t - st.t0 > st.limit) return { done: 'time' }; return null; },
    async click(p, st, g) {
      for (let i = 0; i < LIVE_IDS.length; i++) {
        if (!inR(p, tile(i))) continue;
        const id = LIVE_IDS[i];
        if (st.used.includes(id)) return null;
        if (id === CLAIMS[st.k].ok) { st.used.push(id); st.k++; st.msg = ''; st.wrong = null; g.sfx('prise'); if (st.k >= CLAIMS.length) { st.k = CLAIMS.length - 1; st.fin = true; return { done: 'ok' }; } }
        else { st.wrong = id; st.limit -= 15; g.sfx('non'); st.msg = 'Moderátorka: „Prosím?“ … Katka šepká: „Čo presne tvrdí? Odpovedz tým, čo to vyvracia.“'; st.miss = (st.miss || 0) + 1; }
        return null;
      }
      return null;
    },
  };

  S.hr_plateau = {
    chapter: 'ch12', title: { sk: 'Naživo z hradu', fr: 'En direct du château' }, tint: ['#f0a8c8', '#fff0d0'],
    bg: 'art/plateau.webp', worldW: 2160,
    player: 'fox', floor: [[480, 450], [1730, 450], [1730, 500], [480, 500]], scale: { y0: 450, s0: 0.36, y1: 500, s1: 0.4 },
    sprites: [Object.assign(gab12(1238, 478), { face: -1 }), Object.assign(andrea12(1016, -1, 474), { img: 'art/andrea2_look.png', h: 429 }),   // assis dans leurs fauteuils ; ils se levent pour parler
      mato12(1418, 476, -1),
      sedi('katka', 1146, 474, 150, -1, { a: 'katka_sedi', point: 'katka_sedi_point' }, 330 / 340), sedi('vydra', 884, 474, 158, 1, { a: 'vydra_sedi', talk: 'vydra_sedi_talk' }),
      riad(600, 470, 200), moder(700, 472, 195, 'cam'),
      { id: 'mladi', img: 'art/mladi_zad_a.png', x: 1102, y: 652, h: 148, abs: true, face: 1, still: true, poses: { b: { img: 'art/mladi_zad_b.png', h: 148 } } },
      { id: 'marek', img: 'art/marek_zad.png', x: 1320, y: 676, h: 190, abs: true, face: 1, poses: { up: { img: 'art/marek_zad_up.png', h: 222 } } },
      { id: 'kvapka', img: 'art/obj_kvapka.png', x: 640, y: 440, h: 40, abs: true, face: 1, hidden: true },
      { id: 'sendvic', img: 'art/item_sendvic.png', x: 1325, y: 425, h: 34, abs: true, face: 1, hidden: true }],
    ambient: [
      { imgs: ['art/tv_kamera_off.png', 'art/tv_kamera_on.png'], fps: 0.7, x: 205, y: 395, w: 90, when: (g) => g.flag('live') },
      { sweep: { area: [0, 0, 2160, 330], period: 9, a: 0.1 } }],
    overlay(c, g, E) {
      // le grand ecran : la derniere piece montree
      const id = g.flagv('screen');
      if (!id) return;
      const cd = D.board.cards[id]; if (!cd) return;
      c.save(); c.fillStyle = 'rgba(30,40,60,.9)'; c.fillRect(1452, 135, 272, 152);
      c.fillStyle = '#fff'; c.font = '34px system-ui'; c.textAlign = 'center'; c.fillText(cd.icon || '', 1484, 222);
      c.font = '600 17px system-ui'; c.textAlign = 'left'; wrap(c, cd.sk, 1512, 178, 204, 22); c.restore();
    },
    front(c, g, E) {
      // les spectateurs sont vus de dos : le dossier de leur chaise passe devant eux
      for (const x of [972, 1060, 1147, 1233, 1317]) {
        const p = (d) => { c.beginPath(); c.moveTo(x - 41 + d, 662 - d); c.lineTo(x - 38 + d, 610); c.quadraticCurveTo(x - 36 + d, 580 + d, x, 580 + d); c.quadraticCurveTo(x + 36 - d, 580 + d, x + 38 - d, 610); c.lineTo(x + 41 - d, 662 - d); c.closePath(); };
        p(0); c.fillStyle = '#eaa820'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2410'; c.stroke();
        p(7); c.fillStyle = '#d3921a'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(90,56,10,.7)'; c.stroke();
      }
    },
    hotspots: [
      { id: 'obrazovka', top: true, name: { sk: 'veľká obrazovka', fr: 'le grand écran' }, poly: box(1440, 120, 1735, 300),
        look: { sk: 'Veľká obrazovka. Teraz je naša.', fr: 'Le grand écran. Maintenant, il est à nous.' } },
      { id: 'stolicka', name: { sk: 'prázdna stolička: Hovorca', fr: 'la chaise vide : le porte-parole' }, poly: box(1285, 335, 1370, 450), walk: [1300, 480],
        look: { sk: 'Prázdna stolička. Ceduľka: Hovorca. Pán s úsmevom vyplňuje formulár. Tri strany.', fr: 'Une chaise vide. Une pancarte : le porte-parole. Le monsieur au sourire remplit un formulaire. Trois pages.', words: [['hovorca', 'le porte-parole']] } },
      { id: 'kvartet', name: { sk: 'kvarteto', fr: 'le quatuor' }, poly: box(1730, 250, 2130, 455),
        async onUse(g) { await say(g, 'narrator', g.flag('hladaj') ? 'Jazvec s violončelom. Hrá krásne. Ale nemá štyri deti v publiku.' : 'Kvarteto hrá Smetanu. Alebo Mozarta. Gab to nevie.', g.flag('hladaj') ? 'Un blaireau au violoncelle. Il joue bien. Mais il n\'a pas quatre enfants dans le public.' : 'Le quatuor joue du Smetana. Ou du Mozart. Gab ne sait pas.'); } },
      { id: 'publikum', name: { sk: 'publikum', fr: 'le public' }, poly: box(420, 470, 2160, 720),
        async onUse(g) { await say(g, 'narrator', g.flag('hladaj') ? 'Ministri, novinári, klobúky. Kde je niekto zvnútra?' : 'Ministri, novinári, dámy s klobúkmi. Všetci sa pozerajú na nás.', g.flag('hladaj') ? 'Des ministres, des journalistes, des chapeaux. Où est quelqu\'un de l\'intérieur ?' : 'Des ministres, des journalistes, des dames à chapeau. Tous nous regardent.'); } },
      { id: 'mladi', sprite: 'mladi', name: { sk: 'štyri malé jazvece', fr: 'quatre petits blaireaux' },
        async onUse(g) {
          if (!g.flag('hladaj')) { await say(g, 'narrator', 'Štyri malé jazvece. Nudia sa ako na omši.', 'Quatre petits blaireaux. Ils s\'ennuient comme à la messe.'); return; }
          g.setFlag('mladi_found');
          await say(g, 'fox', 'Štyri malé jazvece. Kto je ich otec?', 'Quatre petits blaireaux. Qui est leur père ?', [['otec', 'le père']]);
        } },
      { id: 'marek', sprite: 'marek', name: { sk: 'jazvec v prvom rade', fr: 'le blaireau du premier rang' },
        async onUse(g) {
          if (!g.flag('hladaj')) { await say(g, 'narrator', 'Jazvec v obyčajnej vetrovke. Pozerá do zeme.', 'Un blaireau en simple gilet. Il regarde par terre.'); return; }
          if (!g.flag('mladi_found')) { await say(g, 'fox', 'Ten jazvec sa trasie. Kto sedí vedľa neho?', 'Ce blaireau tremble. Qui est assis à côté de lui ?'); return; }
          await witness(g);
        } },
      { id: 'riaditelka', sprite: 'riaditelka', name: { sk: 'riaditeľka', fr: 'la directrice' },
        async onUse(g) { await say(g, 'riaditelka', 'Vzduch z Tatier. Nula litrov. Pekné, však?', 'L\'air des Tatras. Zéro litre. Joli, n\'est-ce pas ?'); } },
      { id: 'moderatorka', sprite: 'moderatorka', name: { sk: 'moderátorka', fr: 'la présentatrice' },
        async onUse(g) { if (!g.flag('direkt_ok')) await live(g); else await say(g, 'moderatorka', 'Ešte minúta. Využite ju.', 'Encore une minute. Profitez-en.'); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' },
        async onUse(g) { if (g.flag('marek_ok') && !g.flag('veta_read')) await mato_reads(g); else await say(g, 'mato', 'Mám v ruke sendvič. Pre istotu.', 'J\'ai un sandwich à la main. Au cas où.'); } },
    ],
    hints: [
      { id: 'c12_live', when: (g) => !g.flag('direkt_ok'), levels: [
        { sk: 'Na každú vetu jeden dôkaz. V poradí, ako sme ich našli.', fr: 'Pour chaque phrase, une pièce. Dans l\'ordre où on les a trouvées.' } ] },
      { id: 'c12_hladaj', when: (g) => g.flag('hladaj') && !g.flag('marek_ok'), levels: [
        { sk: 'Niekto zvnútra. Pozri sa do publika.', fr: 'Quelqu\'un de l\'intérieur. Regarde dans le public.' },
        { sk: 'Štyria malí jazveci. A ich otec vedľa nich.', fr: 'Quatre petits blaireaux. Et leur père à côté d\'eux.' } ] },
      { id: 'c12_veta', when: (g) => g.flag('marek_ok') && !g.flag('veta_read'), levels: [
        { sk: 'Maťo má vetu z vlaku. Teraz je jeho chvíľa.', fr: 'Maťo a la phrase du train. C\'est son moment.' } ] },
    ],
    async onEnter(g) {
      if (g.flag('p0')) return;
      g.setFlag('p0');
      g.fade(1); await g.animate(1500, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Terasa hradu. Západ slnka nad Dunajom. Kamery, svetlá, kvarteto. A prázdna stolička: Hovorca.', 'La terrasse du château. Le coucher de soleil sur le Danube. Des caméras, des lumières, un quatuor. Et une chaise vide : le porte-parole.');
      g.pose('riaditelka', 'drop'); g.spawn('kvapka');
      await say(g, 'moderatorka', 'Cena Zelená kvapka pre firmu Zelená vlna. Pani riaditeľka?', 'Le prix Goutte verte pour l\'entreprise Vague verte. Madame la directrice ?', [['cena', 'le prix'], ['riaditeľka', 'la directrice']]);
      await say(g, 'riaditelka', 'Ďakujem. Naša voda je vzduch z Tatier. Nula litrov z potoka.', 'Merci. Notre eau, c\'est l\'air des Tatras. Zéro litre du ruisseau.');
      g.pose('riaditelka', 'talk'); g.hide('kvapka');
      await say(g, 'moderatorka', 'A teraz: hostia z Bystrého. Päť minút. Naživo.', 'Et maintenant : nos invités de Bystré. Cinq minutes. En direct.', [['naživo', 'en direct']]);
      await live(g);
    },
  };
  S.hr_plateau.hotspots.sort((a, b) => rank(a) - rank(b));

  async function live(g) {
    if (g.flag('direkt_ok')) return;
    g.setFlag('live');
    g.pose('fox', 'paper');
    const r = await g.openPanel(livePanel, { k: 0, used: [], msg: '', wrong: null, t0: g.time(), limit: 300 });
    g.pose('fox', null);
    if (r !== 'ok') {
      g.pose('moderatorka', 'shrug');
      await say(g, 'moderatorka', 'A teraz… počasie!', 'Et maintenant… la météo !', [['počasie', 'la météo']]);
      g.setFlag('live', false); g.setFlag('again'); g.setFlag('p0', false); g.setFlag('na_scenu', false);
      await g.animate(1000, (k) => g.fade(k));
      g.goScene('hr_zakulisie');
      return;
    }
    g.setFlag('screen', 'zlty_papier'); g.setFlag('direkt_ok');
    g.pose('andrea', 'open');
    await say(g, 'andrea', 'Dva roky. Každý týždeň. Môj zápisník. A žltý papier: „Údaje správne. Nešíriť.“', 'Deux ans. Chaque semaine. Mon carnet. Et le papier jaune : « Chiffres corrects. Ne pas diffuser. »');
    g.pose('andrea', null);
    g.pose('riaditelka', 'stop');
    await say(g, 'riaditelka', 'Kresby detí.', 'Des dessins d\'enfants.', [['kresba', 'le dessin']]);
    await say(g, 'vydra', 'Tridsať rokov som pracovala pre potok. Nie pre vás. Nie pre nich. Pre potok.', 'Pendant trente ans, j\'ai travaillé pour le ruisseau. Pas pour vous. Pas pour eux. Pour le ruisseau.');
    await say(g, 'riaditelka', 'A ten žltý papier? Kto ho videl? Nikto.', 'Et ce papier jaune ? Qui l\'a vu ? Personne.');
    g.pose('riaditelka', 'talk');
    g.pose('katka', 'point');
    await say(g, 'katka', 'Na tabuli je ešte jedno prázdne miesto. „Niekto zvnútra.“ Gab, pozri sa do publika.', 'Au tableau, il reste une case vide. « Quelqu\'un de l\'intérieur. » Gab, regarde dans le public.', [['zvnútra', 'de l\'intérieur']]);
    g.pose('katka', null);
    g.setFlag('hladaj');
  }

  async function witness(g) {
    if (g.flag('marek_ok')) return;
    g.pose('mladi', 'b');
    g.pose('marek', 'up');
    await say(g, 'marek', 'Ja.', 'Moi.');
    await say(g, 'marek', 'Som technik Zelenej vlny. Merania som overil ja. Údaje sú správne. Ja som napísal: nešíriť. Lebo mi to povedali.', 'Je suis technicien chez Vague verte. C\'est moi qui ai vérifié les mesures. Les chiffres sont justes. C\'est moi qui ai écrit : ne pas diffuser. Parce qu\'on me l\'a demandé.');
    g.pose('riaditelka', 'shock');
    await say(g, 'mladi', 'Ocko! Ocko skončil!', 'Papa ! Papa a démissionné !', [['skončiť', 'arrêter, démissionner']]);
    g.strikeCard && g.strikeCard('kto_zlty');
    g.addCard('marek_svedok');
    g.setFlag('marek_ok');
    await say(g, 'katka', 'Posledná otázka na tabuli je zatvorená. Maťo. Teraz ty.', 'La dernière question du tableau est fermée. Maťo. À toi, maintenant.');
    await mato_reads(g);
  }

  async function mato_reads(g) {
    if (g.flag('veta_read')) return;
    g.pose('mato', 'sandwich'); g.spawn('sendvic');
    await say(g, 'narrator', 'Maťo položí sendvič na prázdnu stoličku. Vytiahne papier z vlaku.', 'Maťo pose son sandwich sur la chaise vide. Il sort le papier du train.');
    g.pose('mato', 'read');
    const stutter = (g.flagv('veta_miss') || 0) > 0 || !g.flag('veta_first');
    await say(g, 'mato', stutter ? 'Nechceme… zatvoriť… budovu. Chceme… znova… znova otvoriť potok.' : 'Nechceme zatvoriť budovu. Chceme znova otvoriť potok.', 'On ne veut pas fermer le bâtiment. On veut rouvrir le ruisseau.', [['znova otvoriť', 'rouvrir']]);
    g.pose('mato', null);
    g.setFlag('veta_read');
    await say(g, 'moderatorka', 'Ďakujeme. To bolo päť minút. Najdlhších päť minút v mojom živote.', 'Merci. C\'étaient cinq minutes. Les cinq minutes les plus longues de ma vie.');
    await g.animate(1600, (k) => g.fade(k));
    g.goScene('hr_terasa');
  }

  // ================================================================== 4. la terrasse, plus tard
  const babkaPanel = {
    draw(c, st, E) {
      c.fillStyle = '#05060c'; c.fillRect(0, 0, W, H);
      const bg = E.img('art/babka_visio.webp'); if (bg && bg.naturalWidth) c.drawImage(bg, 0, 0, W, H);
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 640, W, 80);
      c.fillStyle = '#fff'; c.font = '700 26px system-ui'; c.textAlign = 'center'; c.fillText('Babka: „Si chudý! Jedz! Mám guláš!“', W / 2, 678);
      if (E.showFr) { c.fillStyle = '#c8c8d8'; c.font = 'italic 16px system-ui'; c.fillText('« Tu es tout maigre ! Mange ! J\'ai du goulasch ! »', W / 2, 704); }
      c.textAlign = 'left';
    },
    async click() { return { done: true }; },
  };
  S.hr_terasa = {
    chapter: 'ch12', title: { sk: 'Terasa, neskôr', fr: 'La terrasse, plus tard' }, tint: ['#2a3a7a', '#f0d890'],
    bg: 'art/terasa_noc.webp', worldW: 2160,
    player: 'fox', floor: [[120, 455], [2060, 455], [2060, 560], [120, 560]], scale: { y0: 455, s0: 0.46, y1: 560, s1: 0.56 },
    sprites: [gab12(1080, 520), andrea12(1200, -1, 515), mato12(560, 522, 1), katka12(680, 525, 1, 'type'), vydra(800, 518, 1, 190),
      twoPose('marek', 'marek_tea', 'marek_shrug', 920, 520, 200, { min: 5, max: 9, hold: [2, 3] }, { face: -1 })],
    ambient: [
      { flies: { n: 10, area: [800, 220, 2160, 320] } }],
    hotspots: [
      { id: 'mesto', name: { sk: 'mesto', fr: 'la ville' }, poly: box(760, 180, 2160, 330),
        look: { sk: 'Bratislava sa rozsvecuje. Svetlo za svetlom. Most, Dunaj, domy.', fr: 'Bratislava s\'allume. Une lumière après l\'autre. Le pont, le Danube, les maisons.' } },
      { id: 'andrea', sprite: 'andrea', name: { sk: 'Andrea', fr: 'Andrea' }, walk: [1130, 525],
        async onUse(g) { await finale(g); } },
      { id: 'marek', sprite: 'marek', name: { sk: 'Marek', fr: 'Marek' }, walk: [980, 525],
        async onUse(g) { await say(g, 'marek', 'Doktorka ma zamestnala. Merač potokov. Plat je malý. Spím dobre.', 'La doctoresse m\'a embauché. Mesureur de ruisseaux. Le salaire est petit. Je dors bien.'); } },
      { id: 'vydra', sprite: 'vydra', name: { sk: 'doktorka Vydrová', fr: 'la doctoresse Vydrová' }, walk: [860, 522],
        async onUse(g) { await say(g, 'vydra', 'Pramene sú trpezlivé. My musíme byť tiež.', 'Les sources sont patientes. Nous devons l\'être aussi.'); } },
      { id: 'katka', sprite: 'katka', name: { sk: 'Katka', fr: 'Katka' }, walk: [740, 525],
        async onUse(g) { await say(g, 'katka', 'Babka volá. Zase.', 'Babka appelle. Encore.'); } },
      { id: 'mato', sprite: 'mato', name: { sk: 'Maťo', fr: 'Maťo' }, walk: [620, 522],
        async onUse(g) { await say(g, 'mato', 'Môj sendvič zostal na stoličke hovorcu. Nech si ho zje.', 'Mon sandwich est resté sur la chaise du porte-parole. Qu\'il le mange.'); } },
    ],
    hints: [{ id: 'c12_koniec', when: (g) => !g.flag('ch12_done'), levels: [{ sk: 'Andrea čaká pri zábradlí.', fr: 'Andrea attend près de la balustrade.' }] }],
    async onEnter(g) {
      if (g.flag('n0')) return;
      g.setFlag('n0');
      g.fade(1); await g.animate(1800, (k) => g.fade(1 - k));
      await say(g, 'narrator', 'Neskôr. Kamery sú preč. Terasa je prázdna. Mesto sa rozsvecuje.', 'Plus tard. Les caméras sont parties. La terrasse est vide. La ville s\'allume.');
      g.addCard('cerpadla_stop'); await say(g, 'katka', 'Správa: čerpadlá sú zastavené. Do pondelka.', 'Un message : les pompes sont arrêtées. Jusqu\'à lundi.', [['zastaviť', 'arrêter']]);
      g.addCard('inspekcia'); await say(g, 'vydra', 'V pondelok príde inšpekcia. Skutočná.', 'Lundi, l\'inspection arrive. Une vraie.', [['inšpekcia', 'l\'inspection']]);
      g.addCard('pramen_pomaly'); await say(g, 'vydra', 'A prameň sa vráti. Pomaly. Pramene neponáhľajú.', 'Et la source reviendra. Lentement. Les sources ne se pressent pas.', [['prameň', 'la source']]);
      await say(g, 'marek', 'A ja? Doktorka ma zamestnala. Budem merať potoky.', 'Et moi ? La doctoresse m\'a embauché. Je vais mesurer des ruisseaux.');
      g.sfx('pad');
      await say(g, 'katka', 'Babka. Videohovor.', 'Babka. Un appel vidéo.');
      await g.openPanel(babkaPanel, {});
      await say(g, 'zuzana', 'Videla som vás v televízii! Všetkých! Ty, líška, si chudý! Jedz!', 'Je vous ai vus à la télévision ! Tous ! Toi, le renard, tu es tout maigre ! Mange !', [['chudý', 'maigre'], ['jedz', 'mange']]);
      await say(g, 'fox', 'Áno, babka.', 'Oui, Babka.');
      await say(g, 'andrea', 'Gab. Poď sem.', 'Gab. Viens.');
    },
  };
  S.hr_terasa.hotspots.sort((a, b) => rank(a) - rank(b));

  async function finale(g) {
    if (g.flag('ch12_done')) return;
    await say(g, 'andrea', 'Zajtra o desiatej.', 'Demain, dix heures.');
    await say(g, 'fox', 'Zajtra o desiatej.', 'Demain, dix heures.');
    await say(g, 'andrea', 'A budúce leto?', 'Et l\'été prochain ?', [['budúce leto', 'l\'été prochain']]);
    for (;;) {
      const i = await choose(g, ['Sľubujem.', 'Uvidíme.']);
      if (i === 1) break;
      await say(g, 'fox', 'Sľubujem.', 'Je promets.', [['sľúbiť', 'promettre']]);
      await say(g, 'andrea', 'Nesľubuj.', 'Ne promets pas.');
    }
    await say(g, 'fox', 'Uvidíme.', 'On verra.', [['uvidíme', 'on verra']]);
    await say(g, 'andrea', 'To je moja veta.', 'C\'est ma phrase.');
    await say(g, 'fox', 'Vrátim ti ju budúce leto.', 'Je te la rends l\'été prochain.');
    g.setFlag('ch12_done');
    await g.animate(2200, (k) => g.fade(k));
    g.end('Koniec · epilóg čoskoro', 'Fin · l\'épilogue arrive bientôt');
  }
})();
