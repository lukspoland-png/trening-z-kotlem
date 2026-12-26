// node testy/wersja.js — wpisuje do sw.js wersje policzone z treści plików (osobno aplikacja, osobno filmy), żeby telefony pobrały aktualizację
const fs = require('fs'), path = require('path'), K = path.join(__dirname, '..'), SW = path.join(K, 'sw.js');
const sw = () => fs.readFileSync(SW, 'utf8'), skrot = () => require('crypto').createHash('sha256');
const lista = (t, n) => [...t.match(new RegExp(n + " = \\[([\\s\\S]*?)\\]"))[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
const WA = /(WERSJA = PRZEDROSTEK \+ ')[^']*'/, WF = /('filmy-' \+ ')[^']*'/;
function pliki(t) { const b = lista(t, 'BEZ_DRUGIEJ'); return lista(t, 'RUCHY').flatMap(r => ['.mp4', '.webp', '-m.webp'].concat(b.includes(r) ? [] : '-2.webp').map(k => 'filmy/' + r + k)); }
function policz() {
  const t = sw().replace(/\r/g, ''), f = skrot(), h = skrot();
  for (const p of pliki(t)) f.update(p).update(fs.readFileSync(path.join(K, p)));
  const wf = f.digest('hex').slice(0, 10);
  h.update(t.replace(WA, '').replace(WF, '')).update(wf);
  for (const p of lista(t, 'PLIKI')) {
    if (p === './') continue;
    const b = fs.readFileSync(path.join(K, p));
    h.update(p).update(/\.(png|webp)$/.test(p) ? b : b.toString('utf8').replace(/\r/g, ''));
  }
  return [h.digest('hex').slice(0, 10), wf];
}
exports.pliki = () => pliki(sw()); exports.ruchy = () => lista(sw(), 'RUCHY'); exports.bezDrugiej = () => lista(sw(), 'BEZ_DRUGIEJ');
exports.aktualna = () => { const [a, f] = policz(); return sw().match(WA)[0].endsWith(`'${a}'`) && sw().match(WF)[0].endsWith(`'${f}'`); };
if (require.main === module) { const [a, f] = policz(); fs.writeFileSync(SW, sw().replace(WA, `$1${a}'`).replace(WF, `$1${f}'`)); console.log('wersja', a, 'filmy', f); }
