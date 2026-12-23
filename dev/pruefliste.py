#!/usr/bin/env python3
"""Erzeugt docs/RSA-PRUEFLISTE.md: alle Werte der RSA 21, mit denen die App rechnet, zum Abhaken.

Die Werte kommen direkt aus dev/src/js/03-regelplaene.js, die Liste kann also nicht vom Programm abweichen.
Aufruf: python3 dev/pruefliste.py   (benötigt Node.js)
        python3 dev/pruefliste.py --check   prüft nur, ob die Liste aktuell ist
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUELLE = ROOT / 'dev/src/js/03-regelplaene.js'
ZIEL = ROOT / 'docs/RSA-PRUEFLISTE.md'


def lade():
    js = QUELLE.read_text('utf-8') + '\n;process.stdout.write(JSON.stringify({MIN,LIM,RP}))'
    return json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)


def zahl(v):
    return f'{v:.2f}'.replace('.', ',')


def spanne(v):
    if isinstance(v, (int, float)):
        return f'{v} m'
    return '' if not v else (f'{v[0]} m' if v[0] == v[1] else f'{v[0]} bis {v[1]} m')


def zelle(s):
    return str(s).replace('|', '\\|').replace('\n', ' ')


def liste(d):
    a = ['# Prüfliste der RSA-Werte', '',
         '> Automatisch erzeugt mit `python3 dev/pruefliste.py`. Nicht von Hand ändern, Korrekturen gehören in `dev/src/js/03-regelplaene.js`.', '',
         'Mit diesen Werten rechnet die App. Sie müssen vor einer Veröffentlichung von einer fachkundigen Person '
         'mit einer lizenzierten Ausgabe der RSA 21 (FGSV 370) verglichen werden. Bitte jede Zeile abhaken und Abweichungen als Issue melden.', '',
         '## Mindestbreiten', '', '| Geprüft | Teil | Breite | Mindestmaß | Ausnahme | Fundstelle |', '|---|---|---|---|---|---|']
    for teil, werte in d['MIN'].items():
        for w in werte.values():
            aus = f"{zahl(w['exc'])} m ({w['excNote']})" if 'exc' in w else ''
            a.append(f"| ☐ | {teil} | {zelle(w['label'])} | {zahl(w['min'])} m | {zelle(aus)} | {zelle(w['src'])} |")
    a += ['', '## Größte Längsabstände', '', '| Geprüft | Teil | Leitbaken | Leitkegel |', '|---|---|---|---|']
    for teil, w in d['LIM'].items():
        a.append(f"| ☐ | {teil} | {w['bake']} m | {w['kegel']} m |")
    a += ['', '## Regelpläne', '', 'Entfernungen gelten ab dem Beginn der Einengung.', '']
    for nr, (titel, z123, abstand, _gen, hinweis, *rest) in d['RP'].items():
        z = rest[0] if rest else {}
        punkte = [('Z 123 eigene Richtung', spanne(z123)), ('Z 123 Gegenrichtung', spanne(z.get('g'))),
                  ('Leitelemente längs höchstens', f'{abstand} m' if abstand else ''),
                  ('Restfahrbahn mindestens', f"{zahl(z['r'])} m" if z.get('r') else ''),
                  ('Engstelle höchstens', '50 m' if z.get('e') else ''),
                  ('Signalgeber eigene Richtung', spanne(z.get('sg'))), ('Signalgeber Gegenrichtung', spanne(z.get('sgg'))),
                  ('Nur bei Tageslicht', 'ja' if z.get('tl') else ''), ('Leitkegel statt Leitbaken', 'ja' if z.get('k') else ''),
                  ('Zeichen', z.get('s', '')), ('Ausführung', hinweis)]
        for name, k in (('Zeichenfolge eigene Richtung', 'ch'), ('Zeichenfolge Gegenrichtung', 'chg')):
            if isinstance(z.get(k), list):
                punkte.append((name, '; '.join(f"{x[0]} m: Z {x[1]}{x[2] or ''}" for x in z[k])))
        a += [f'### {nr}', '', titel, '']
        a += [f'- [ ] {n}: {zelle(v)}' for n, v in punkte if v]
        a.append('')
    return '\n'.join(a).rstrip() + '\n'


text = liste(lade())
if '--check' in sys.argv:
    if not ZIEL.exists() or ZIEL.read_text('utf-8') != text:
        sys.exit('docs/RSA-PRUEFLISTE.md ist veraltet. Bitte python3 dev/pruefliste.py ausführen.')
else:
    ZIEL.parent.mkdir(exist_ok=True)
    ZIEL.write_text(text, 'utf-8')
    print(ZIEL.relative_to(ROOT), len(text.splitlines()), 'Zeilen')
