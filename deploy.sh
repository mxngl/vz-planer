#!/usr/bin/env bash
# Aktualisiert den Verkehrszeichenplaner auf dem Server.
# Holt den neuesten Stand aus GitHub. Caddy liefert die Dateien aus public/ direkt aus,
# deshalb ist danach kein Neustart nötig.
set -euo pipefail
cd "$(dirname "$0")"

echo "→ Hole den neuesten Stand aus GitHub …"
git pull --ff-only

echo "→ Prüfe Impressum und Datenschutzerklärung …"
if grep -q '\[' public/impressum.html public/datenschutz.html; then
  echo "⚠  Es stehen noch Platzhalter in eckigen Klammern drin:"
  grep -n '\[' public/impressum.html public/datenschutz.html | sed 's/<[^>]*>//g'
else
  echo "✓ Keine Platzhalter mehr."
fi

echo "✓ Live ist jetzt Version $(cat public/version.txt) – Commit $(git log -1 --format='%h vom %cd' --date=format:'%d.%m.%Y %H:%M')"
