#!/usr/bin/env python3
"""Baut die Web-App aus dev/src. Braucht nur Python 3, keine weiteren Pakete.

  python3 dev/build.py                      -> public/            (Live-Version)
  python3 dev/build.py --test               -> public/test/       (Testversion unter /test/, nutzt dieselben Bibliotheken)
  python3 dev/build.py --standalone X.html  -> eine einzelne Datei zum lokalen Öffnen (Bibliotheken vom CDN)
"""
import argparse, base64, hashlib, json, os, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, PUB = ROOT / 'dev/src', ROOT / 'public'
CDN = {
    'vendor/leaflet/leaflet.css': 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css',
    'vendor/leaflet/leaflet.js': 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js',
    'vendor/jspdf/jspdf.umd.min.js': 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    'vendor/maplibre/maplibre-gl-csp.js': 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.23.0/dist/maplibre-gl.js',
    'vendor/maplibre/maplibre-gl.css': 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.23.0/dist/maplibre-gl.css',
    'vendor/maplibre/leaflet-maplibre-gl.js': 'https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.4/leaflet-maplibre-gl.js',
    'vendor/maplibre/maplibre-gl-csp-worker.js': '',
    'vendor/pdfjs/pdf.min.js': 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.min.mjs',
    'vendor/pdfjs/pdf.worker.min.js': 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.worker.min.mjs',
    'vendor/dxf-parser/dxf-parser.js': 'https://cdn.jsdelivr.net/npm/dxf-parser@1.1.2/dist/dxf-parser.js',
}

def one(s, old, new):
    if s.count(old) != 1: sys.exit(f'{s.count(old)}x statt 1x gefunden: {old[:70]!r}')
    return s.replace(old, new)

def page(mode, pruef=False):
    html = (SRC / 'index.html').read_text('utf-8')
    css = (SRC / 'css/app.css').read_text('utf-8')
    js = '\n'.join(p.read_text('utf-8').rstrip() for p in sorted((SRC / 'js').glob('*.js')))
    js = one(js, '/*VZIMG*/{}', (ROOT / 'dev/vzimg.json').read_text('utf-8').strip())
    js = one(js, '/*MODUS*/"live"', json.dumps(mode))
    # Kennung der Fassung aus dem Inhalt, wird in der App unter „Hilfe“ angezeigt
    ver = hashlib.sha256((html + css + js).encode()).hexdigest()[:8]
    js = one(js, '/*VERSION*/"dev"', json.dumps(ver))
    if pruef: js += '\nwindow.__vzp=c=>eval(c); // nur im Prüf-Build: Zugriff der Tests auf die App\n'
    html = one(html, '/*CSS*/', css)
    html = one(html, '/*JS*/', "\n{\n'use strict';\n" + js + '\n}\n')
    if mode == 'test':
        html = re.sub(r'(["\'(])(vendor|fonts|icons)/', r'\1../\2/', html)
        html = re.sub(r'href="(impressum|datenschutz)\.html"', r'href="../\1.html"', html)
        html = html.replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"')
        html = html.replace('<title>', '<title>TEST – ')
    if mode == 'lokal':
        for a, b in CDN.items():
            if a not in html: sys.exit('Bibliothek nicht im Quelltext: ' + a)
            html = html.replace(a, b)
        def data(m):
            f = PUB / m.group(1); t = {'.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.png': 'image/png'}[f.suffix]
            return f'data:{t};base64,' + base64.b64encode(f.read_bytes()).decode()
        html = re.sub(r'(fonts/[\w-]+\.ttf|icons/icon\.svg)', data, html)
        fonts = (PUB / 'fonts/fonts.css').read_text('utf-8')
        fonts = re.sub(r'url\(\./([\w-]+\.woff2)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((PUB / 'fonts' / m.group(1)).read_bytes()).decode() + ')', fonts)
        html = one(html, '<link rel="stylesheet" href="fonts/fonts.css">', '<style>' + fonts + '</style>')
        html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?', '', html)
        html = re.sub(r'href="(impressum|datenschutz)\.html"', r'href="https://vz.nagel-hamburg.de/\1.html"', html)
    return html, ver

SW = """/* Service Worker des Verkehrszeichenplaners - Version %(ver)s (wird beim Build erzeugt) */
const PRE='%(pre)s',CACHE=PRE+'%(ver)s';
const PRECACHE=%(files)s;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PRE)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return; // Kartenkacheln usw. gehen direkt ins Netz
 const base=new URL('./',location).pathname;
 if(PRE==='vzp-'&&u.pathname.startsWith(base+'test/'))return; // Testversion hat einen eigenen Service Worker
 if(r.mode==='navigate'){ // Seiten: erst Netz (neueste Version), offline aus dem Cache
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();if(res.ok)caches.open(CACHE).then(c=>c.put(u.pathname===base||u.pathname===base+'index.html'?'./':r,cp));return res}).catch(()=>caches.open(CACHE).then(c=>c.match(r).then(m=>m||c.match('./')))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(m=>m||fetch(r)));
});
"""

def service_worker(out, test):
    files = []
    for f in sorted(PUB.rglob('*')):
        rel = f.relative_to(PUB).as_posix()
        if not f.is_file() or rel.startswith('test/') or f.suffix == '.txt' or rel in ('sw.js', 'index.html'): continue
        if rel.startswith('icons/') and rel not in ('icons/icon.svg', 'icons/icon-192.png', 'icons/favicon-32.png'): continue
        if test and not rel.startswith(('vendor/', 'fonts/', 'icons/')): continue
        files.append(rel)
    h = hashlib.sha256((out / 'index.html').read_bytes())
    for f in files: h.update((PUB / f).read_bytes())
    ver = h.hexdigest()[:12]
    pre = ['./'] + [('../' if test else '') + f for f in files]
    (out / 'sw.js').write_text(SW % {'ver': ver, 'pre': 'vzptest-' if test else 'vzp-', 'files': json.dumps(pre)}, 'utf-8')
    (out / 'version.txt').write_text(ver + '\n')
    return ver, len(pre)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--test', action='store_true'); ap.add_argument('--standalone', metavar='DATEI')
    ap.add_argument('--out', help='anderes Zielverzeichnis für die Live-Version (für Tests)')
    ap.add_argument('--pruef', action='store_true', help='Prüf-Build für die automatischen Tests (nur mit --out)')
    a = ap.parse_args()
    if a.pruef and not a.out: sys.exit('--pruef nur zusammen mit --out')
    if a.standalone:
        html, v = page('lokal'); Path(a.standalone).write_text(html, 'utf-8')
        print('Einzeldatei', a.standalone, len(html) // 1024, 'KB, Fassung', v); return
    out = PUB
    if a.out:
        out = Path(a.out); shutil.copytree(PUB, out, dirs_exist_ok=True)
    if a.test:
        out = out / 'test'; out.mkdir(exist_ok=True)
        m = json.loads((PUB / 'manifest.webmanifest').read_text('utf-8'))
        m.update(name='TEST ' + m['name'], short_name='VZ-Test')
        for i in m['icons']: i['src'] = '../' + i['src']
        (out / 'manifest.webmanifest').write_text(json.dumps(m, ensure_ascii=False, indent=1), 'utf-8')
    html, v = page('test' if a.test else 'live', a.pruef)
    (out / 'index.html').write_text(html, 'utf-8')
    ver, n = service_worker(out, a.test)
    print('Fassung', v, '| Version', ver, '|', out / 'index.html', len(html) // 1024, 'KB |', n, 'Dateien offline')

if __name__ == '__main__': main()
