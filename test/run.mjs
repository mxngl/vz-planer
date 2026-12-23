/* Browser-Tests. Aufruf: node test/run.mjs [Namensteil …]
   Baut die App in ein temporäres Verzeichnis und lädt daraus jede Datei test/faelle/*.mjs.
   Kartendienste sind in den Tests gesperrt, damit sie ohne Internet laufen. */
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile, readdir, mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, extname, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url)), wurzel = join(hier, '..');
const ziel = await mkdtemp(join(tmpdir(), 'vzp-'));
execFileSync('python3', [join(wurzel, 'dev/build.py'), '--out', ziel, '--pruef'], {stdio: 'inherit'});
const TYP = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf'};
const caddy = await readFile(join(wurzel, 'caddy/vz.caddy'), 'utf8');
const csp = caddy.match(/Content-Security-Policy "([^"]+)"/)[1]; // dieselbe Richtlinie wie auf dem Server
const srv = createServer(async (q, a) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  try { const f = join(ziel, p.endsWith('/') ? p + 'index.html' : p); const d = await readFile(f); a.writeHead(200, {'content-type': TYP[extname(f)] || 'application/octet-stream', 'content-security-policy': csp, 'x-content-type-options': 'nosniff'}); a.end(d); }
  catch { a.writeHead(404); a.end(); }
}).listen(0);
const url = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch(process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {});

/* Wartet auf den Start der App. evaluate statt waitForFunction, weil die CSP eval beim Nachfragen sperrt. */
const bereit = async p => { for (let i = 0; i < 200; i++) { if (await p.evaluate(() => !!window.__vzp && window.__vzp('typeof bereit==="undefined"||bereit')).catch(() => false)) break; await p.waitForTimeout(50); } };
/* Neue Seite mit leerem Speicher. app('Ausdruck') wertet Code im Gültigkeitsbereich der App aus. */
async function seite(opt = {}) {
  const ctx = opt.ctx || await browser.newContext({viewport: {width: 1440, height: 900}, acceptDownloads: true, serviceWorkers: 'block', ...opt.kontext});
  const p = await ctx.newPage(); p.fehler = [];
  p.on('pageerror', e => p.fehler.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) p.fehler.push(m.text()); });
  await p.route(u => u.hostname !== 'localhost', r => opt.netz ? opt.netz(r) : r.abort());
  await p.goto(url + (opt.pfad || '')); await bereit(p); await p.waitForTimeout(150);
  p.app = (code, arg) => p.evaluate(([c, a]) => { window.__arg = a; return window.__vzp(c); }, [code, arg]);
  return p;
}
const pruefe = (b, text) => { if (!b) throw new Error(text); };
const gleich = (a, b, text = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${text}: erwartet ${JSON.stringify(b)}, erhalten ${JSON.stringify(a)}`); };

let ok = 0; const rot = [], filter = process.argv.slice(2);
for (const f of (await readdir(join(hier, 'faelle'))).filter(f => f.endsWith('.mjs')).sort()) {
  for (const [name, fn] of Object.entries((await import(join(hier, 'faelle', f))).default)) {
    const voll = f.replace('.mjs', '') + ': ' + name; if (filter.length && !filter.some(x => voll.includes(x))) continue;
    const t = Date.now();
    try { await fn({seite, bereit, pruefe, gleich, browser, url}); ok++; console.log(`✓ ${voll} (${Date.now() - t} ms)`); }
    catch (e) { rot.push(voll); console.log(`✗ ${voll}\n   ${String(e.message).split('\n').slice(0, 4).join('\n   ')}`); }
    for (const c of browser.contexts()) await c.close();
  }
}
await browser.close(); srv.close(); await rm(ziel, {recursive: true, force: true});
console.log(`\n${ok} bestanden, ${rot.length} fehlgeschlagen`); process.exit(rot.length ? 1 : 0);
