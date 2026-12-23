// Joue le chapitre 12 de Zajko Quest v2 (« Cinq minutes ») dans Chromium : on part des coulisses, avec l'etat de fin du ch. 11.
//   SHOTS=/tmp/shots NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome node web-games/tests/jeu_ch12_test.js
// Conception : docs/Jeu-conception-v2.md, section 12 (chapitre 12).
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
    g.items = ['flasa', 'pero', 'nabijacka', 'zapisnik'];
    g.cards = ['permis', 'register_nula', 'fotka_vykop', 'web_kopia', 'video', 'dodak', 'merac180', 'vydra_data', 'zlty_papier', 'kto_zlty', 'veta'];
    g.flags = { mato_in: true, katka_in: true, ch11_done: true, veta_first: true };
    g.endCard = null; g.panel = null; g.dialog = null; g.choices = null;
    g.helper = { who: 'katka', tokens: 0, max: 5, dead: false };
    g.enter('hr_zakulisie');
  });
  picks = [1, 0];
  await idle('intro'); s = await st(); if (!s.flags.puder_ok) await fail('puder ' + JSON.stringify(s.flags));
  await shot('c0_zakulisie');
  // ---------------------------------------------------------------- 1. la liste : video, boites, carnet
  await useW(1290, 600, 'cable hdmi', 1290);
  await itemW('kabel_hdmi', 1450, 340, 'regie sans batterie', 1450);
  await useW(1540, 525, 'prise', 1540);
  await useW(1610, 603, 'cable usb-c', 1610);
  await itemW('kabel_c', 1380, 560, 'cable a Katka', 1300);
  await clickW(1450, 340, 'regie', 1450, 'kabel_c');
  await until((q) => q.panel && q.panel !== 'map', 'panneau regie', 800);
  await shot('c1_regie');
  await click(502, 445); await pg.waitForTimeout(200); await click(1004, 445);
  await idle('regie ok'); s = await st(); if (!s.flags.video_ok) await fail('video_ok ' + JSON.stringify(s.flags));
  await useW(640, 525, 'buffet', 650);
  await useW(980, 560, 'carnet', 900);
  s = await st(); if (!s.flags.boxes_ok || !s.flags.zapisnik_ok12) await fail('liste ' + JSON.stringify(s.flags));
  picks = [1, 0]; await useW(980, 560, 'trac', 900);
  s = await st(); if (!s.flags.trema_ok) await fail('trema');
  await clickW(1960, 300, 'rideau', 1960);
  await until((q) => q.sc === 'hr_plateau', 'plateau', 6000);
  // ---------------------------------------------------------------- 2. le direct
  await until((q) => q.panel && q.panel !== 'map', 'direct', 15000);
  await shot('c2_direct');
  const tl = (i) => [40 + (i % 3) * 405 + 195, 250 + Math.floor(i / 3) * 140 + 62];
  await click(...tl(4)); await pg.waitForTimeout(150);
  for (let i = 0; i < 9; i++) { await click(...tl(i)); await pg.waitForTimeout(150); }
  await idle('apres direct'); s = await st(); if (!s.flags.hladaj) await fail('hladaj ' + JSON.stringify(s.flags));
  await shot('c3_publikum');
  await clickW(1320, 545, 'Marek trop tot');
  await idle('m0');
  await clickW(1102, 600, 'les petits');
  await idle('m1');
  await clickW(1320, 545, 'Marek');
  await until((q) => q.sc === 'hr_terasa', 'terrasse', 15000);
  // ---------------------------------------------------------------- 3. la terrasse
  for (let i = 0; i < 40; i++) { const q = await st(); if (q.panel && q.panel !== 'map') { await shot('c4_babka'); await click(640, 400); break; } if (q.dlg) await click(640, 600); await pg.waitForTimeout(120); }
  await idle('terrasse'); await shot('c5_terasa');
  picks = [0, 1]; await useW(1200, 420, 'Andrea', 1130);
  await until((q) => q.end, 'fin ch12', 8000);
  s = await st(); if (!s.cards.includes('marek_svedok')) await fail('marek_svedok');
  if (errs.length) await fail('erreurs JS : ' + errs.slice(0, 3).join(' | '));
  if (missing.length) await fail('fichiers manquants : ' + [...new Set(missing)].slice(0, 5).join(' '));
  console.log('OK : chapitre 12 joue de bout en bout');
  await b.close(); srv.close();
})();
