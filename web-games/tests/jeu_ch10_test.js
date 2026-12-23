// Joue le chapitre 10 de Zajko Quest v2 (« L'offre ») dans Chromium : on part du compartiment, avec l'etat de fin du ch. 9.
//   SHOTS=/tmp/shots NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome node web-games/tests/jeu_ch10_test.js
// Conception : docs/Jeu-conception-v2.md, section 10 (chapitre 10).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const mt = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.statusCode = 404; r.end(); } else { r.setHeader('Content-Type', mt[path.extname(p)] || 'application/octet-stream'); r.end(d); } });
}).listen(0);
(async () => {
  const port = srv.address().port, b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } });
  var shot = async (n) => { if (process.env.SHOTS) await pg.screenshot({ path: path.join(process.env.SHOTS, n + '.png') }); };
  const fail = async (m) => { console.error('ECHEC :', m, errs.slice(0,3).join(' / ')); await shot('zz_echec'); process.exit(1); };
  const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  const missing = []; pg.on('response', (r) => { if (r.status() === 404 && !/\/audio\//.test(r.url())) missing.push(r.url()); });   // les sons pas encore trouves (docs/Sons-a-chercher.md) sont ignores
  await pg.goto(`http://localhost:${port}/aventure/jeu.html`);
  await pg.waitForFunction(() => window.__zajka && window.__zajka.scene);
  await pg.evaluate(() => localStorage.clear());
  await pg.reload(); await pg.waitForFunction(() => window.__zajka && window.__zajka.scene);
  const click = (x, y) => pg.evaluate(([x, y]) => __zajka.click([x, y]), [x, y]);
  const st = () => pg.evaluate(() => ({ sc: __zajka.scene.id, flags: __zajka.flags, items: __zajka.items, dlg: !!__zajka.dialog, ch: !!__zajka.choices, busy: __zajka.busy, panel: __zajka.panel, end: !!__zajka.endCard, cards: __zajka.cards, struck: __zajka.struck || [], q: !!__zajka.boardQ, sel: __zajka.boardSel.length, dsk: __zajka.dialog && __zajka.dialog.sk }));
  let picks = [];
  const until = async (fn, what, n) => {
    for (let i = 0; i < (n || 1500); i++) {
      const s = await st();
      if (fn(s)) { if (process.env.V) console.log("..", what); return s; }
      if (s.panel === 'map') await click(640, 360);
      else if (s.dlg) await click(640, 600);
      else if (s.ch) { const n2 = await pg.evaluate(() => __zajka.choices.opts.length); const k = picks.length ? picks.shift() : 0; await pg.evaluate(([k, n2]) => { const r = __zajka.choiceRect(k, n2); __zajka.click([r.x + 10, r.y + 10]); }, [k, n2]); }
      await pg.waitForTimeout(30);
    }
    await fail(what + ' ' + JSON.stringify(await st()));
  };
  const idle = (what) => until((s) => !s.busy && !s.dlg && !s.ch && !s.panel, what);
  const near = async (wx) => { await pg.evaluate(async (x) => { await __zajka.walk('fox', x, 650); __zajka.cam = __zajka.camTarget(); }, wx); return pg.evaluate(() => __zajka.cam); };
  const useW = async (wx, wy, what, gx) => { await idle('avant ' + what); const cam = await near(gx === undefined ? wx : gx); await click(wx - cam, wy); await idle(what); };
  const itemW = async (name, wx, wy, what, gx) => { await idle('avant ' + what); const cam = await near(gx === undefined ? wx : gx); await pg.evaluate((n) => { __zajka.selected = n; }, name); await click(wx - cam, wy); await idle(what); };
  // sans marcher (la gorge : Gab est sur les echelles) : la camera suit Gab, on clique a l'ecran
  const useHere = async (wx, wy, what) => { await idle('avant ' + what); const cam = await pg.evaluate(() => { __zajka.cam = __zajka.camTarget(); return __zajka.cam; }); await click(wx - cam, wy); await idle(what); };
  const clickW = async (wx, wy, what, gx, item) => { await idle('avant ' + what); const cam = await near(gx === undefined ? wx : gx); if (item) await pg.evaluate((n) => { __zajka.selected = n; }, item); await click(wx - cam, wy); };
  const pickCards = async (a, b2) => {
    for (const id of [a, b2]) { await pg.evaluate((id) => { const r = __zajka.boardCardRects().find((q) => q.id === id); __zajka.click([r.x + r.w / 2, r.y + r.h / 2]); }, id); await pg.waitForTimeout(80); }
  };


  let s;
  await pg.evaluate(() => {
    const g = __zajka;
    g.items = ['flasa', 'pero', 'vizitka', 'nabijacka', 'pohar'];
    g.cards = ['permis', 'register_nula', 'mokrad', 'dodak', 'merac180', 'marek_program', 'vydra_data', 'trou2', 'zapisnik_roky', 'vydra_svedok'];
    g.flags = { mato_in: true, katka_in: true, ch9_done: true };
    g.endCard = null; g.panel = null; g.dialog = null; g.choices = null;
    g.helper = { who: 'katka', tokens: 1, max: 5, dead: false };
    g.enter('vl_kupe');
  });
  // ---------------------------------------------------------------- 1. le message (discours rapporte), le monsieur
  picks = [1, 2, 0];
  await idle('intro'); s = await st();
  if (!s.cards.includes('lietadlo') || !s.cards.includes('ponuka_studna') || !s.flags.pan_sit) await fail('intro ' + JSON.stringify(s));
  await shot('a0_kupe');
  picks = [2]; await useW(590, 400, 'signer', 700);
  picks = [0]; await useW(590, 400, 'vymenou', 700);
  picks = [1]; await useW(590, 400, 'inak', 700);
  s = await st(); if (!s.flags.pan_gone || !s.cards.includes('inak')) await fail('pan ' + JSON.stringify(s.flags));
  await idle('avant loutre'); await near(330); await shot('a1b_loutre');
  // ---------------------------------------------------------------- 2. Babka (la prise), manger
  await useW(790, 370, 'tablette trop tot', 790); s = await st(); if (s.flags.veta) await fail('veta trop tot');
  await useW(865, 460, 'prise', 865); s = await st(); if (!s.flags.babka) await fail('babka ' + JSON.stringify(s.flags));
  await shot('a1_vendeur');
  picks = [1, 2, 0]; await useW(60, 650, 'vendeur', 200);
  s = await st(); if (!s.items.includes('horalky')) await fail('horalky ' + JSON.stringify(s.items));
  await useW(385, 430, 'Mato noix', 420); s = await st(); if (!s.items.includes('orech_puk')) await fail('noix ' + JSON.stringify(s.items));
  await itemW('horalky', 790, 370, 'horalky', 790);
  await itemW('orech_puk', 790, 370, 'noix', 790);
  s = await st(); if (!s.flags.najedli || !s.cards.includes('mato_tak')) await fail('najedli ' + JSON.stringify(s.flags));
  // ---------------------------------------------------------------- 3. le crayon de la loutre (quand elle expire)
  await useW(215, 500, 'loutre (vue)', 330); await shot('a2_loutre');
  for (let i = 0; i < 12; i++) {
    s = await st(); if (s.flags.ceruzka) break;
    await pg.waitForFunction(() => (__zajka.t % 4) > 2.3 && (__zajka.t % 4) < 3.6);
    await useW(215, 500, 'loutre', 330);
  }
  s = await st(); if (!s.items.includes('ceruzka')) await fail('crayon ' + JSON.stringify(s.items));
  await shot('a2_crayon');
  // ---------------------------------------------------------------- 4. la phrase, au dos de l'offre
  await clickW(790, 370, 'tablette', 790);
  await until((q) => q.panel && q.panel !== 'map', 'panneau phrase', 800);
  await shot('a3_phrase');
  const tok = (i) => (i < 5 ? [30 + 115, 105 + i * 100 + 36] : [1020 + 115, 155 + (i - 5) * 100 + 36]);
  await click(...tok(0)); await pg.waitForTimeout(150);   // studnu : faux
  for (const i of [5, 2, 8, 1, 4, 7]) { await click(...tok(i)); await pg.waitForTimeout(150); }
  await shot('a4_phrase_ok');
  await until((q) => q.flags.veta, 'veta', 1500);
  picks = [0];
  await until((q) => q.sc === 'tv_parvis', 'la tele du chapitre 11', 6000);
  s = await st(); if (!s.cards.includes('veta')) await fail('carte veta');
  if (errs.length) await fail('erreurs JS : ' + errs.slice(0, 3).join(' | '));
  if (missing.length) await fail('fichiers manquants : ' + [...new Set(missing)].slice(0, 5).join(' '));
  console.log('OK : chapitre 10 joue de bout en bout');
  await b.close(); srv.close();
})();
