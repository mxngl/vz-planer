#!/usr/bin/env bash
# Aktualisiert den Verkehrszeichenplaner auf dem Server.
# Holt den neuesten Stand aus GitHub. Caddy liefert die Dateien aus public/ direkt aus,
# deshalb ist danach kein Neustart nötig. Läuft das Skript per Cronjob (ohne Terminal)
# und gibt es nichts Neues, bleibt es still.
set -euo pipefail
cd "$(dirname "$0")"

vorher=$(git rev-parse HEAD)
git pull --ff-only -q
nachher=$(git rev-parse HEAD)

if [ "$vorher" = "$nachher" ] && [ ! -t 1 ]; then
  exit 0
fi

echo "[$(date '+%d.%m.%Y %H:%M')] Verkehrszeichenplaner"
if grep -q '\[' public/impressum.html public/datenschutz.html; then
  echo "⚠  Impressum oder Datenschutzerklärung enthalten noch Platzhalter in eckigen Klammern:"
  grep -n '\[' public/impressum.html public/datenschutz.html | sed 's/<[^>]*>//g'
fi
if [ "$vorher" = "$nachher" ]; then
  echo "✓ Schon aktuell: Version $(cat public/version.txt), Commit $(git log -1 --format='%h vom %cd' --date=format:'%d.%m.%Y %H:%M')"
else
  echo "✓ Aktualisiert auf Version $(cat public/version.txt), Commit $(git log -1 --format='%h vom %cd' --date=format:'%d.%m.%Y %H:%M')"
fi
