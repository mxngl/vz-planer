# Verkehrszeichenplaner RSA 21

Web-App zum Zeichnen und Prüfen von Verkehrszeichenplänen für die Baustellenabsicherung nach RSA 21, mit PDF-Export und Antrag auf verkehrsrechtliche Anordnung. Läuft komplett im Browser, ohne Datenbank und ohne Backend.

Live: https://vz.nagel-hamburg.de

## Aufbau

| Pfad | Inhalt |
|---|---|
| `public/` | Alles, was der Webserver ausliefert (App, Rechtstexte, Bibliotheken, Schriften, Icons, Service Worker) |
| `caddy/vz.caddy` | Site-Block für den Caddyfile |
| `deploy.sh` | Update auf dem Server: `git pull` plus Prüfung der Pflichtangaben |
| `dev/` | Quelltext der App, Verkehrszeichenbilder (`vzimg.json`) und Build-Skript |

## Update einspielen

1. Neue Dateien ins Repo kopieren, committen und pushen.
2. Auf dem Server: `~/stack/sites/vz-planer/deploy.sh`

Caddy muss dafür nicht neu starten. Der Service Worker erkennt die neue Version an `public/version.txt` bzw. am geänderten `sw.js` und lädt sie beim nächsten Öffnen.
