"""Baut das Deploy-Repo /home/claude/vz-planer aus dem App-Quelltext.
public/ wird von Caddy ausgeliefert, dev/ enthält Quelltext und Build-Skript."""
import hashlib, json, os, re, shutil, subprocess, sys

ROOT = '/home/claude/vz-planer'
SRC = '/home/claude/vzp-test/app/Verkehrszeichenplaner.src.html'
IMG = '/home/claude/vzp-test/vzimg.json'
NM = '/home/claude/vzp-test/node_modules'
FONTS = '/home/claude/fontdl/package'
TPL = '/home/claude/vzp-test/server_tpl'

def w(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f: f.write(text)

def must_replace(s, old, new, count=1):
    n = s.count(old)
    if n != count: sys.exit(f'Ersetzung {n}x statt {count}x gefunden: {old[:70]!r}')
    return s.replace(old, new)

# --- frisches Repo-Gerüst (Git-Ordner bleibt erhalten) ---
for d in ('public', 'dev', 'caddy'):
    shutil.rmtree(os.path.join(ROOT, d), ignore_errors=True)
os.makedirs(ROOT, exist_ok=True)
P = os.path.join(ROOT, 'public')

# --- Bibliotheken lokal statt CDN ---
os.makedirs(f'{P}/vendor/leaflet/images', exist_ok=True)
for f in ('leaflet.js', 'leaflet.css'):
    shutil.copy(f'{NM}/leaflet/dist/{f}', f'{P}/vendor/leaflet/{f}')
for f in os.listdir(f'{NM}/leaflet/dist/images'):
    shutil.copy(f'{NM}/leaflet/dist/images/{f}', f'{P}/vendor/leaflet/images/{f}')
shutil.copy(f'{NM}/leaflet/LICENSE', f'{P}/vendor/leaflet/LICENSE.txt')
os.makedirs(f'{P}/vendor/jspdf', exist_ok=True)
shutil.copy(f'{NM}/jspdf/dist/jspdf.umd.min.js', f'{P}/vendor/jspdf/jspdf.umd.min.js')
shutil.copy(f'{NM}/jspdf/LICENSE', f'{P}/vendor/jspdf/LICENSE.txt')
os.makedirs(f'{P}/vendor/maplibre', exist_ok=True)
for f in ('maplibre-gl-csp.js', 'maplibre-gl-csp-worker.js', 'maplibre-gl.css'):
    shutil.copy(f'{NM}/maplibre-gl/dist/{f}', f'{P}/vendor/maplibre/{f}')
shutil.copy(f'{NM}/maplibre-gl/LICENSE.txt', f'{P}/vendor/maplibre/LICENSE.txt')
shutil.copy(f'{NM}/@maplibre/maplibre-gl-leaflet/leaflet-maplibre-gl.js', f'{P}/vendor/maplibre/leaflet-maplibre-gl.js')
shutil.copy(f'{NM}/@maplibre/maplibre-gl-leaflet/LICENSE', f'{P}/vendor/maplibre/LICENSE-leaflet-bridge.txt')

# --- Schrift lokal (kein Google-Fonts-Abruf) ---
os.makedirs(f'{P}/fonts', exist_ok=True)
css = ['/* Barlow Semi Condensed – SIL Open Font License 1.1, siehe OFL.txt */']
RANGES = {
 'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
 'latin': 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}
for wt in (400, 500, 600, 700):
    for sub, rng in RANGES.items():
        fn = f'barlow-semi-condensed-{sub}-{wt}-normal.woff2'
        shutil.copy(f'{FONTS}/files/{fn}', f'{P}/fonts/{fn}')
        css.append("@font-face{font-family:'Barlow Semi Condensed';font-style:normal;font-display:swap;"
                   f"font-weight:{wt};src:url(./{fn}) format('woff2');unicode-range:{rng}}}")
w(f'{P}/fonts/fonts.css', '\n'.join(css) + '\n')
shutil.copy(f'{FONTS}/LICENSE', f'{P}/fonts/OFL.txt')

# --- Icons ---
ICON = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><pattern id="s" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="24" height="48" fill="#f5b800"/><rect x="24" width="24" height="48" fill="#141414"/></pattern></defs>
<rect width="512" height="512" fill="#141414"/><rect y="430" width="512" height="82" fill="url(#s)"/>
<g transform="translate(96 92) scale(3.2)"><path d="M50 5 L96 84 L4 84 Z" fill="#fff" stroke="#c1121c" stroke-width="9" stroke-linejoin="round"/><g fill="#141414"><circle cx="44" cy="44" r="6"/><path d="M41 51h9l6 15 6 12-6 3-7-12-5 12-7-1 6-16z"/><path d="M47 56 33 67l3 3 14-10z"/><path d="M28 64l10 9-5 6-9-9z"/><path d="M60 80q8-11 18 0z"/></g></g></svg>'''
os.makedirs(f'{P}/icons', exist_ok=True)
w(f'{P}/icons/icon.svg', ICON)
for name, size in (('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180), ('favicon-32.png', 32)):
    subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), f'{P}/icons/icon.svg', '-o', f'{P}/icons/{name}'], check=True)

# --- index.html ---
src = open(SRC, encoding='utf-8').read()
img = open(IMG, encoding='utf-8').read()
h = must_replace(src, '/*VZIMG-START*/{}/*VZIMG-END*/', '/*VZIMG-START*/' + img + '/*VZIMG-END*/')
h = re.sub(r'<meta name="claude:search" content="([^"]*)">', r'<meta name="description" content="\1">', h)
h = must_replace(h, '<link rel="preconnect" href="https://fonts.googleapis.com">\n', '')
h = must_replace(h, '<link href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@400;500;600;700&display=swap" rel="stylesheet">',
                 '<link rel="stylesheet" href="fonts/fonts.css">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#141414">\n'
                 '<link rel="icon" href="icons/icon.svg" type="image/svg+xml">\n<link rel="icon" href="icons/favicon-32.png" sizes="32x32" type="image/png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">')
h = must_replace(h, 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css', 'vendor/leaflet/leaflet.css')
h = must_replace(h, 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js', 'vendor/leaflet/leaflet.js')
h = must_replace(h, 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'vendor/jspdf/jspdf.umd.min.js')
h = must_replace(h, "js:'https://cdn.jsdelivr.net/npm/maplibre-gl@5.23.0/dist/maplibre-gl.js'", "js:'vendor/maplibre/maplibre-gl-csp.js'")
h = must_replace(h, "css:'https://cdn.jsdelivr.net/npm/maplibre-gl@5.23.0/dist/maplibre-gl.css'", "css:'vendor/maplibre/maplibre-gl.css'")
h = must_replace(h, "worker:null", "worker:'vendor/maplibre/maplibre-gl-csp-worker.js'")
h = must_replace(h, "bridge:'https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.4/leaflet-maplibre-gl.js'", "bridge:'vendor/maplibre/leaflet-maplibre-gl.js'")
# Rechtliche Links im Kopf
h = must_replace(h, '<button id="b-help" title="Anleitung, Quellen und Hinweise">Hilfe &amp; Quellen</button>',
                 '<button id="b-help" title="Anleitung, Quellen und Hinweise">Hilfe &amp; Quellen</button>\n'
                 '    <a class="lg" href="impressum.html" target="_blank" rel="noopener">Impressum</a><a class="lg" href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a>')
h = must_replace(h, '.hb input[type=file],.hb [hidden]{display:none}',
                 '.hb input[type=file],.hb [hidden]{display:none}\n.hb a.lg{color:#bdbdbd;font-size:13px;text-decoration:none;padding:4px 5px;white-space:nowrap}.hb a.lg:hover{color:#fff;text-decoration:underline}')
# Texte, die sich auf die Claude-Ansicht beziehen
h = must_replace(h, 'Entweder fehlt die Internetverbindung, oder – in der Claude-Ansicht – die Sicherheitsrichtlinie sperrt externe Kartenkacheln. Für die Live-Karte die HTML-Datei lokal im Browser öffnen. Hier kannst du stattdessen',
                 'Entweder fehlt die Internetverbindung, oder der Kartendienst ist gerade nicht erreichbar. Du kannst später erneut laden oder stattdessen')
h = re.sub(r'<li><b>Karte:</b> Lokal geöffnet lädt basemap\.de \(BKG\) als Hintergrund\. In der Claude-Ansicht[^<]*</li>',
           '<li><b>Karte:</b> Standard ist basemap.de (BKG) als Vektorkarte, scharf in jedem Maßstab. In Hamburg zeigt „Hamburg: Luftbild (LGV)“ die echten Bordsteine und Fahrstreifen. Ohne Internet oder bei gestörtem Kartendienst: Lageplan-Bild importieren und kalibrieren oder die Straße mit Breiten skizzieren.</li>', h)
if 'Claude-Ansicht' in h: sys.exit('Text zur Claude-Ansicht nicht vollständig ersetzt')
h = must_replace(h, 'basemap.de zeichnet Straßen dagegen nur als Symbol ohne echte Breite.</li></ul>',
                 'basemap.de zeichnet Straßen dagegen nur als Symbol ohne echte Breite.</li>'
                 '<li>Bibliotheken: Leaflet (BSD-2), MapLibre GL JS (BSD-3), jsPDF (MIT); Schrift Barlow Semi Condensed (SIL OFL 1.1) – lokal ausgeliefert</li></ul>'
                 '<p class="small"><a href="impressum.html" target="_blank" rel="noopener">Impressum</a> · <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a></p>')
# PWA: Service Worker + Installation (nur außerhalb der Claude-Ansicht)
PWA = r"""
/* ---------- Web-App (eigener Server) ---------- */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!(window.claude&&window.claude.use)){
 navigator.serviceWorker.register('sw.js').catch(()=>{});
 let bip=null;const ib=$('#b-install');
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;ib.hidden=false;ib.textContent='Als App installieren';ib.onclick=async()=>{if(!bip)return;bip.prompt();try{await bip.userChoice}catch(_){}bip=null;ib.hidden=true}});
 addEventListener('appinstalled',()=>{ib.hidden=true;toast('App installiert – sie startet jetzt auch über das Startmenü bzw. den Desktop.')});
}
"""
i = h.rindex('\n}\n</script>')
h = h[:i] + PWA + h[i:]
w(f'{P}/index.html', h)

# --- weitere Seiten aus Vorlagen ---
for f in ('impressum.html', 'datenschutz.html', 'legal.css', 'robots.txt'):
    shutil.copy(f'{TPL}/{f}', f'{P}/{f}')

# --- Manifest ---
w(f'{P}/manifest.webmanifest', json.dumps({
 'name': 'Verkehrszeichenplaner RSA 21', 'short_name': 'VZ-Planer', 'lang': 'de',
 'description': 'Verkehrszeichenpläne für die Baustellenabsicherung nach RSA 21 zeichnen, prüfen und als PDF ausgeben.',
 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#141414', 'theme_color': '#141414',
 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
           {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
           {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
           {'src': 'icons/icon.svg', 'sizes': 'any', 'type': 'image/svg+xml'}]}, ensure_ascii=False, indent=1))

# --- Service Worker mit Versionsstempel aus dem Inhalt ---
files = []
for dp, _, fns in os.walk(P):
    for fn in fns:
        rel = os.path.relpath(os.path.join(dp, fn), P).replace(os.sep, '/')
        if rel in ('sw.js', 'robots.txt') or rel.endswith(('.txt',)): continue
        if rel.startswith('icons/') and rel not in ('icons/icon.svg', 'icons/icon-192.png', 'icons/favicon-32.png'): continue
        files.append(rel)
files.sort()
hsh = hashlib.sha256()
for rel in files: hsh.update(open(os.path.join(P, rel), 'rb').read())
ver = hsh.hexdigest()[:12]
pre = ['./'] + [f for f in files if f != 'index.html']
SW = f"""/* Service Worker des Verkehrszeichenplaners – Version {ver} (wird beim Build erzeugt) */
const CACHE='vzp-{ver}';
const PRECACHE={json.dumps(pre)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vzp-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return; // Kartenkacheln usw. gehen direkt ins Netz
 if(r.mode==='navigate'){{ // Seiten: erst Netz (neueste Version), offline aus dem Cache
  e.respondWith(fetch(r).then(res=>{{const cp=res.clone();caches.open(CACHE).then(c=>c.put(u.pathname==='/'||u.pathname.endsWith('/index.html')?'./':r,cp));return res}}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))));return}}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)));
}});
"""
w(f'{P}/sw.js', SW)

# --- dev/: Quelltext + Build ---
os.makedirs(f'{ROOT}/dev', exist_ok=True)
shutil.copy(SRC, f'{ROOT}/dev/Verkehrszeichenplaner.src.html')
shutil.copy(IMG, f'{ROOT}/dev/vzimg.json')
shutil.copy(__file__, f'{ROOT}/dev/build_server.py')
for f in ('README.md', 'deploy.sh', '.gitignore', 'LICENSE-HINWEISE.md'):
    shutil.copy(f'{TPL}/{f}', f'{ROOT}/{f}')
os.makedirs(f'{ROOT}/caddy', exist_ok=True)
shutil.copy(f'{TPL}/vz.caddy', f'{ROOT}/caddy/vz.caddy')
os.chmod(f'{ROOT}/deploy.sh', 0o755)
w(f'{P}/version.txt', ver + '\n')
print('Version', ver, '| index.html', os.path.getsize(f'{P}/index.html') // 1024, 'KB | Dateien im Cache', len(pre))
