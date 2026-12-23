# Verkehrszeichenplaner RSA 21

Web-App zum Zeichnen und Prüfen von Verkehrszeichenplänen für die Baustellenabsicherung nach RSA 21, mit PDF-Export und Antrag auf verkehrsrechtliche Anordnung. Läuft komplett im Browser, ohne Datenbank und ohne Backend.

Live: https://vz.nagel-hamburg.de

## Aufbau

| Pfad | Inhalt |
|---|---|
| `public/` | Alles, was der Webserver ausliefert (App, Rechtstexte, Bibliotheken, Schriften, Icons, Service Worker) |
| `caddy/vz.caddy` | Site-Block für den Caddyfile |
| `deploy.sh` | Update auf dem Server: `git pull` plus Prüfung der Pflichtangaben |
| `dev/src/` | Quelltext der App: `index.html`, `css/app.css` und `js/NN-*.js` (werden in der Reihenfolge der Nummern zusammengefügt) |
| `dev/vzimg.json` | Verkehrszeichenbilder der BASt |
| `dev/build.py` | Build: `python3 dev/build.py` (nur Python 3 nötig) |
| `docs/RSA-PRUEFLISTE.md` | Alle verwendeten RSA-Werte zum Abhaken, erzeugt mit `python3 dev/pruefliste.py` |
| `test/` | Browser-Tests: `cd test && npm install && npx playwright install chromium`, dann `node test/run.mjs` |

Wer mitarbeiten möchte, findet alles Weitere in [CONTRIBUTING.md](CONTRIBUTING.md).

## Grenzen

Die App ist eine Planungshilfe. Sie ersetzt weder die RSA 21 noch die Prüfung durch eine fachkundige Person (MVAS) noch die Anordnung der Straßenverkehrsbehörde. Autobahnen (RSA Teil D) sind nicht enthalten.

## Update einspielen

1. Änderungen auf `main` pushen.
2. Auf dem Server: `~/stack/sites/vz-planer/deploy.sh` – oder automatisch per Cronjob alle fünf Minuten, wie bei der Stahlbau-Arcade:

```
*/5 * * * * ~/stack/sites/vz-planer/deploy.sh >> ~/stack/sites/vz-deploy.log 2>&1
```

Caddy muss dafür nicht neu starten. Der Service Worker erkennt die neue Version an `public/version.txt` bzw. am geänderten `sw.js` und lädt sie beim nächsten Öffnen.

## Lizenz

Der Quelltext steht unter der [MIT-Lizenz](LICENSE). Mitgelieferte Bibliotheken, Schriften, Verkehrszeichenbilder und Kartendaten haben eigene Bedingungen, siehe [LICENSE-HINWEISE.md](LICENSE-HINWEISE.md).

Wer die App selbst öffentlich betreibt, muss `public/impressum.html` und `public/datenschutz.html` durch eigene Angaben ersetzen.
