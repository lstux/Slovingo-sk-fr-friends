// L'editeur de niveaux dans Chromium : dessiner, annuler, couche Tazke, copier, tester, importer/exporter.
//   node web-games/tests/editeur_test.js [dossier de captures]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), assert = require('assert'), http = require('http');
const WEB = path.join(__dirname, '..');
(async () => {
  const out = process.argv[2] || '/tmp/zajko_editeur';
  fs.mkdirSync(out, { recursive: true });
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg' };
  const srv = http.createServer((q, r) => {
    const f = path.join(WEB, decodeURIComponent(q.url.split('?')[0]));
    if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r);
  }).listen(0);
  const url = `http://localhost:${srv.address().port}/zajko-run-editeur/index.html`;
  const b = await chromium.launch();
  const errs = [];
  const watch = (p) => { p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push(m.text()); }); };
  const cx = await b.newContext({ viewport: { width: 1360, height: 800 }, acceptDownloads: true });
  const pg = await cx.newPage();
  watch(pg);
  await pg.goto(url);
  await pg.waitForTimeout(500);
  const box = await pg.locator('#cv').boundingBox();
  const row = (y) => pg.evaluate((k) => __editeur.niveau.rows[k], y);
  const click = (x, y) => pg.mouse.click(box.x + x, box.y + y);
  await pg.screenshot({ path: out + '/1_neuf.png' });
  assert.strictEqual(await pg.textContent('#status'), '✓ Jouable');
  // un trait rapide de corniches : pas de trous
  await pg.click('[data-sym="="]');
  await pg.mouse.move(box.x + 300, box.y + 400); await pg.mouse.down(); await pg.mouse.move(box.x + 700, box.y + 400, { steps: 2 }); await pg.mouse.up();
  const drawn = (await pg.evaluate(() => __editeur.niveau.rows)).find((r) => r.includes('='));
  assert(/ ={12,14} /.test(drawn), 'trait continu : ' + drawn.trim());
  await pg.click('#b-undo');
  assert(!(await pg.evaluate(() => __editeur.niveau.rows.join(''))).includes('='));
  await pg.click('#b-redo');
  assert((await pg.evaluate(() => __editeur.niveau.rows.join(''))).includes('='));
  // le depart est unique
  await pg.click('[data-sym="S"]'); await click(420, 340);
  assert.strictEqual((await pg.evaluate(() => __editeur.niveau.rows.join(''))).split('S').length, 2);
  // sans arrivee : le probleme est annonce
  await pg.click('[data-sym="S"]'); await click(420, 200);
  assert(/vide/.test(await pg.textContent('#status')));
  await pg.click('#b-undo');
  // couche Tazke
  await pg.click('[data-layer="1"]'); await pg.click('[data-sym="w"]'); await click(600, 300);
  await pg.click('[data-tool="erase"]'); await click(500, 400);
  const hard = (await pg.evaluate(() => __editeur.niveau.hardRows)).join('');
  assert(hard.includes('w') && hard.includes('.'));
  await pg.screenshot({ path: out + '/2_tazke.png' });
  await pg.click('[data-layer="0"]');
  // copier un morceau
  await pg.click('[data-tool="copy"]');
  await pg.mouse.move(box.x + 300, box.y + 380); await pg.mouse.down(); await pg.mouse.move(box.x + 460, box.y + 410, { steps: 3 }); await pg.mouse.up();
  await click(800, 250);
  assert((await pg.evaluate(() => __editeur.niveau.rows)).filter((r) => r.includes('=')).length >= 2);
  // telecharger puis relire
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#b-export')]);
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  assert(/^name: Môj level\nhint: Ahoj!\ntheme: kosice/.test(txt) && txt.includes('--- tazke'));
  fs.writeFileSync(out + '/export.txt', txt);
  // tester
  assert.strictEqual(await pg.textContent('#status'), '✓ Jouable');
  await pg.click('#b-test');
  await pg.waitForTimeout(1200);
  const fr = pg.frames().find((f) => /zajko-run\/index/.test(f.url()));
  assert.strictEqual(await fr.evaluate(() => __platform.game.runIndex_), -1);
  await fr.click('#start'); await fr.locator('#screen').press('Enter');
  await pg.waitForTimeout(3500);
  await pg.screenshot({ path: out + '/3_essai.png' });
  assert.strictEqual(await fr.evaluate(() => __platform.game.state()), 2, 'la partie est lancee');
  await pg.click('#b-close');
  // ouvrir chaque niveau du jeu : il se dessine, il est jouable
  for (let i = 0; i < 12; i++) {
    await pg.click('#b-open');
    await pg.locator('#lib ul').nth(1).locator('button').nth(i).click();
    await pg.waitForTimeout(120);
    assert.strictEqual(await pg.textContent('#status'), '✓ Jouable', 'niveau ' + i);
    if ([0, 2, 4, 7, 9].includes(i)) { await pg.mouse.move(box.x + 500, box.y + 200); await pg.mouse.wheel(1200, 0); await pg.waitForTimeout(250); await pg.screenshot({ path: `${out}/4_niveau${i}.png` }); }
  }
  await pg.click('#b-set'); await pg.waitForTimeout(200); await pg.screenshot({ path: out + '/5_reglages.png' });
  // le vrai jeu propose les niveaux gardes
  const g = await cx.newPage(); watch(g);
  await g.goto(url.replace('-editeur', '')); await g.waitForTimeout(400); await g.click('#start'); await g.keyboard.press('ArrowLeft'); await g.waitForTimeout(300);
  await g.screenshot({ path: out + '/6_jeu.png' });
  assert.strictEqual(await g.evaluate(() => __platform.game.sel_), -1);
  // telephone
  const ph = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); watch(ph);
  await ph.goto(url); await ph.waitForTimeout(500);
  const o = await ph.locator('#cv').boundingBox();
  await ph.locator('[data-sym="B"]').tap(); await ph.touchscreen.tap(o.x + 200, o.y + 300); await ph.waitForTimeout(200);
  assert((await ph.evaluate(() => __editeur.niveau.rows.join(''))).includes('B'));
  await ph.screenshot({ path: out + '/7_tel.png' });
  console.log('erreurs :', errs.length ? errs : 'aucune');
  await b.close(); srv.close();
  if (errs.length) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
