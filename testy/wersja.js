// node testy/wersja.js — wpisuje do sw.js wersję policzoną z treści plików, żeby telefony pobrały aktualizację
const fs = require('fs'), path = require('path'), K = path.join(__dirname, '..'), SW = path.join(K, 'sw.js');
const sw = () => fs.readFileSync(SW, 'utf8');
function policz() {
  const h = require('crypto').createHash('sha256'), t = sw().replace(/\r/g, '');
  h.update(t.replace(/PRZEDROSTEK \+ '[^']*'/, ''));
  for (const [, p] of t.match(/PLIKI = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)) {
    if (p === './') continue;
    const b = fs.readFileSync(path.join(K, p));
    h.update(p).update(/\.(png|webp)$/.test(p) ? b : b.toString('utf8').replace(/\r/g, ''));
  }
  return h.digest('hex').slice(0, 10);
}
exports.aktualna = () => sw().includes(`PRZEDROSTEK + '${policz()}'`);
if (require.main === module) { fs.writeFileSync(SW, sw().replace(/PRZEDROSTEK \+ '[^']*'/, `PRZEDROSTEK + '${policz()}'`)); console.log('wersja', policz()); }
