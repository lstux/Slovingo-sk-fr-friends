// Les 12 niveaux du jeu passent par le format texte sans rien perdre, et les fichiers abimes sont refuses.
//   node web-games/tests/niveaux_test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const WEB = path.join(__dirname, '..'), LV = path.join(WEB, '..', 'esp32', 'zajko-run', 'levels');
for (const f of ['common/gfx.js', 'zajko-run/data/assets.js', 'zajko-run/js/level.js', 'zajko-run/js/assets.js', 'zajko-run/js/niveau.js'])
  (0, eval)(fs.readFileSync(path.join(WEB, f), 'utf8'));
const N = ZajkoRun.Niveau, A = ZajkoRun.buildAssets(ZR_DATA);
fs.readdirSync(LV).sort().forEach((file, i) => {
  const l = N.parse(fs.readFileSync(path.join(LV, file), 'utf8'));
  const d = N.toDef(l, A), ref = A.levels[i];
  for (const k of Object.keys(ref)) assert.deepStrictEqual(d[k], ref[k], `${file} : ${k}`);
  assert.deepStrictEqual(N.parse(N.serialize(l)), l, `${file} : aller-retour`);
});
const ok = 'name: Test\ntheme: raj\n---\n' + '\n'.repeat(12) + '  S          F      \n' + '#'.repeat(20) + '\n' + '#'.repeat(20) + '\n';
assert.strictEqual(N.parse(ok).h, 15);
assert.strictEqual(N.parse(ok.replace(/\n/g, '\r\n')).w, 20);
const bad = { 'theme: raj': ['theme: mars', /inconnu/], '---': ['', /---/], S: [' ', /départ/], F: [' ', /arrivée/] };
for (const k in bad) assert.throws(() => N.parse(ok.replace(k, bad[k][0])), bad[k][1], k);
assert.throws(() => N.parse(ok.replace('S ', 'SS')), /plusieurs/);
console.log('niveaux : ok');
