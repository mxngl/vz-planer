# Mitmachen

Fehlerberichte, Korrekturen und neue Regelpläne sind willkommen. Schreib auf Deutsch oder Englisch.

## Fehler melden

Lege ein Issue an und beschreibe, was du getan hast, was passiert ist und was du erwartet hast. Hilfreich sind die Fassung (steht unter „Hilfe“), der Browser und eine Projektdatei (Datei, „Als Projektdatei speichern“). Entferne vorher echte Namen, Telefonnummern und Adressen, denn Issues sind öffentlich.

Bei fachlichen Fehlern nenne bitte die Fundstelle, zum Beispiel „RSA 21 Teil B 2.2.2 (3)“.

## Was nicht ins Repo darf

- Zeichnungen, Scans oder abgeschriebene Textpassagen aus den RSA oder anderen FGSV-Veröffentlichungen. Sie sind urheberrechtlich geschützt. Maße, Entfernungen und Zeichenfolgen als Zahlen und Nummern sind in Ordnung.
- Echte Projektdaten, Antragsdaten oder Lagepläne von Dritten.
- Dienste, die Daten an fremde Server senden, ohne dass die Nutzerin oder der Nutzer das auslöst und die Datenschutzerklärung es nennt.

## Entwickeln

Der Quelltext liegt in `dev/src/`. Die Dateien `js/NN-*.js` werden in der Reihenfolge ihrer Nummern zu einem Skript zusammengefügt und teilen sich einen Gültigkeitsbereich. Es gibt kein Framework und zum Bauen reicht Python 3.

```
python3 dev/build.py --out /tmp/vz        # Entwicklungsfassung bauen
cd /tmp/vz && python3 -m http.server 8000  # und ansehen
```

`public/index.html`, `public/sw.js` und `public/version.txt` werden erzeugt. Ändere sie nicht von Hand und nimm sie nicht in deinen Pull Request auf. Sie entstehen erst bei der Veröffentlichung, denn `main` wird automatisch auf den Server übernommen.

| Datei | Zuständig für |
|---|---|
| `03-regelplaene.js` | Werte der RSA 21: Mindestbreiten, Abstände, Kenndaten der Regelpläne |
| `04-zeichen.js` | Katalog und Darstellung der Verkehrszeichen |
| `05-zustand.js`, `06-speichern.js` | Projekt, Bauphasen, Rückgängig, Speicherung im Browser |
| `08-lageplan.js` | Eigener Lageplan als Grundlage |
| `09-darstellung.js` | Zeichnen auf der Karte, Beschriftungen |
| `13-assistent.js`, `14-generator.js` | Auswahl und automatisches Zeichnen der Regelpläne |
| `02b-strassennetz.js` | Straßen und Wege zu Flächen verbinden: Einmündungen, Kreuzungen, Breitenwechsel |
| `14c-kreisverkehr.js` | Eingabe und Zeichnung der Regelpläne mit Kreisverkehr |
| `14b-umleitung.js` | Umleitungsstrecke und Umleitungsplan |
| `15-pruefung.js` | Prüfregeln |
| `19-pdf.js`, `19b-haltverbot.js` | PDF-Ausgabe |

## Testen

```
cd test && npm install && npx playwright install chromium && cd ..
node test/run.mjs            # alle Tests
node test/run.mjs ausgabe    # nur Tests, deren Name „ausgabe“ enthält
```

Zu jeder Fehlerkorrektur gehört ein Test in `test/faelle/`, der ohne die Korrektur fehlschlägt. Wenn du Werte in `03-regelplaene.js` änderst, führe `python3 dev/pruefliste.py` aus, nenne die Fundstelle im Pull Request und nimm die geänderte `docs/RSA-PRUEFLISTE.md` mit auf.

## Lizenz deiner Beiträge

Mit einem Pull Request stellst du deinen Beitrag unter die [MIT-Lizenz](LICENSE) dieses Projekts.
