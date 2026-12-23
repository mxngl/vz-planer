# Prüfliste der RSA-Werte

> Automatisch erzeugt mit `python3 dev/pruefliste.py`. Nicht von Hand ändern, Korrekturen gehören in `dev/src/js/03-regelplaene.js`.

Mit diesen Werten rechnet die App. Sie müssen vor einer Veröffentlichung von einer fachkundigen Person mit einer lizenzierten Ausgabe der RSA 21 (FGSV 370) verglichen werden. Bitte jede Zeile abhaken und Abweichungen als Issue melden.

## Mindestbreiten

| Geprüft | Teil | Breite | Mindestmaß | Ausnahme | Fundstelle |
|---|---|---|---|---|---|
| ☐ | B | Fahrstreifen | 3,00 m | 2,85 m (bei kurzen Abschnitten oder Vzul < 50 km/h) | RSA 21 Teil B 2.2.2 (2) |
| ☐ | B | Überholfahrstreifen | 2,75 m |  | RSA 21 Teil B 2.2.2 (2) |
| ☐ | B | Restfahrbahn bei Begegnungsverkehr | 5,70 m |  | RSA 21 Teil B 2.2.2 (3) |
| ☐ | B | Restfahrbahn bei Wechselverkehr | 3,00 m |  | RSA 21 Teil B 2.2.2 (4) |
| ☐ | B | Restfahrbahn im Kreisverkehr | 3,00 m |  | RSA 21 Regelpläne B I/16, B I/17, B IV/4 |
| ☐ | B | Gehweg | 1,30 m | 1,00 m (nur an kurzen Engstellen) | RSA 21 Teil B 2.4.2 |
| ☐ | B | Gehweg, Radverkehr frei | 1,50 m | 1,30 m (nur an kurzen Engstellen) | RSA 21 Teil B 2.4.2 |
| ☐ | B | Radweg | 1,50 m | 1,30 m (nur an kurzen Engstellen) | RSA 21 Teil B 2.4.2 |
| ☐ | B | Radfahrstreifen | 1,50 m |  | RSA 21 Teil B 2.4.2 |
| ☐ | B | Gemeinsamer Geh- und Radweg | 2,50 m | 2,00 m (nur ausnahmsweise) | RSA 21 Teil B 2.4.2 |
| ☐ | C | Fahrstreifen | 3,00 m |  | RSA 21 Teil C 2.2.2 |
| ☐ | C | Restfahrbahn bei Begegnungsverkehr | 6,00 m |  | RSA 21 Teil C 2.2.2 (1) |
| ☐ | C | Restfahrbahn bei Wechselverkehr | 3,00 m |  | RSA 21 Teil C 2.2.2, Regelpläne C I/4, C I/5 |
| ☐ | C | Restfahrbahn im Kreisverkehr | 3,00 m |  | RSA 21 Regelpläne C I/12, C I/13, C II/8 |

## Größte Längsabstände

| Geprüft | Teil | Leitbaken | Leitkegel |
|---|---|---|---|
| ☐ | B | 9 m | 9 m |
| ☐ | C | 12 m | 12 m |

## Regelpläne

Entfernungen gelten ab dem Beginn der Einengung.

### B I/1

Straße mit geringer Verkehrsstärke oder in geschwindigkeitsreduziertem Bereich und mit geringer Einengung

- [ ] Z 123 eigene Richtung: 30 bis 50 m
- [ ] Z 123 Gegenrichtung: 30 bis 50 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Zeichen: Z 123 in 30–50 m, beide Richtungen (Gegenrichtung entfällt bei Einbahnstraße und Richtungsfahrbahn)
- [ ] Ausführung: Längsabsperrung zur Fahrbahn durch doppelseitige Leitbaken (bei Einbahnstraße/Richtungsfahrbahn einseitig), Absperrschrankengitter am fahrbahnseitigen Baufeldrand. Querabsperrung: Absperrschrankengitter mit mind. 3 gelben Warnleuchten und Leitbake mit Warnleuchte.

### B I/2

Straße mit geringer Verkehrsstärke oder in geschwindigkeitsreduziertem Bereich und mit deutlicher Einengung

- [ ] Z 123 eigene Richtung: 30 bis 50 m
- [ ] Z 123 Gegenrichtung: 30 bis 50 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Zeichen: Z 123 in 30–50 m, beide Richtungen
- [ ] Ausführung: Engstelle max. 50 m, nicht in Einbahnstraßen. Vorrang nach § 6 StVO; Z 208/Z 308 nur, wenn die Wartepflicht nicht eindeutig ist (Teil B 2.3.4).

### B I/3

Zweistreifige Fahrbahn mit geringer Einengung

- [ ] Z 123 eigene Richtung: 30 bis 50 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 30–50 m (nur Fahrtrichtung der Arbeitsstelle)
- [ ] Ausführung: Restfahrstreifen mind. 3,00 m. Auswahlfeld des Regelplans: geringe Verkehrsstärke 30–50 m, Richtungsfahrbahn 70–100 m. Tabelle B-1 nennt für Straßen mit zwei Fahrstreifen 50–70 m – Entfernung mit der Behörde abstimmen.

### B I/4

Zweistreifige Fahrbahn mit Verkehrsführung über Behelfsfahrstreifen

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen (Auswahlfeld: geringe Verkehrsstärke 30–50 m, Richtungsfahrbahn 70–100 m)
- [ ] Ausführung: Querabsperrung spitzwinklig mit einseitigen Leitbaken (längs 1–2 m, quer 0,6–1 m), Warnleuchte auf jeder Leitbake. Fahrstreifenbegrenzung gelb oder Leitschwelle. Fahrstreifen je mind. 3,00 m.

### B I/5

Zweistreifige Fahrbahn mit halbseitiger Sperrung – Verkehrsregelung durch Lichtzeichenanlage

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 0 bis 10 m
- [ ] Signalgeber Gegenrichtung: 20 bis 30 m
- [ ] Zeichen: Z 123 in 50–70 m; Gegenrichtung Z 123 in 70–100 m; Signalgeber mit Haltlinie 0–10 m (Gegenrichtung 20–30 m) vor dem Bezugspunkt
- [ ] Ausführung: Signalzeiten-, Signallage- und Phasenfolgeplan als Anlage beifügen; möglichst verkehrsabhängige Schaltung. Restfahrstreifen mind. 3,00 m.

### B I/6

Zweistreifige Fahrbahn mit halbseitiger Sperrung – Verkehrsregelung durch Lichtzeichenanlage mit Fußgängerführung

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 0 bis 10 m
- [ ] Signalgeber Gegenrichtung: 20 bis 30 m
- [ ] Zeichen: Z 123 in 50–70 m; Gegenrichtung Z 123 in 70–100 m; Signalgeber 0–10 m bzw. 20–30 m; Z 1000-12/-22 am Gehweg
- [ ] Ausführung: Querabsperrung auf dem Gehweg durch Absperrschrankengitter mit Zusatzzeichen 1000-12/-22. Signalpläne als Anlage beifügen.

### B I/7

Zweistreifige Fahrbahn mit Arbeitsstelle in Fahrbahnmitte

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen
- [ ] Ausführung: Spitzwinklige Querabsperrung beginnt 30–50 m vor dem Arbeitsbereich: einseitige Leitbaken, längs 1–2 m, quer 0,6–1 m, Warnleuchte auf jeder Leitbake. Fahrstreifen beidseitig mind. 3,00 m.

### B I/8

Zweistreifige Fahrbahn mit beidseitiger Einengung mit geringer Verkehrsstärke – Verkehrsregelung durch Verkehrszeichen

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Zeichen: Z 123 in 50–70 m; Z 208 in 0–10 m; Gegenrichtung Z 308 in 0–10 m
- [ ] Ausführung: Doppelseitige Leitbaken mit doppelseitiger Warnleuchte (längs 1–2 m, quer 0,6–1 m). Engstelle max. 50 m, Restfahrbahn mind. 3,0 m.

### B I/9

Vierstreifige Fahrbahn mit Sperrung eines rechten Fahrstreifens bzw. dreistreifige Fahrbahn mit Sperrung im Bereich der zweistreifigen Richtung – Führung über Seitenstreifen

- [ ] Z 123 eigene Richtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 70–100 m; Z 501-16 (Überleitungstafel) in 50–70 m; bei breitem Mittelstreifen beidseitig
- [ ] Ausführung: Verschwenkung 1:10 durch einseitige Leitbaken, Querabstand 0,5 m, Warnleuchte auf jeder Leitbake. Fahrstreifen mind. 2,75 m bzw. 3,00 m (Seitenstreifen). Wahlfeld: Z 501-16 mit integriertem Z 264-2,2.
- [ ] Zeichenfolge eigene Richtung: dz m: Z 123; 60 m: Z 501-16

### B I/10

Vierstreifige Fahrbahn mit Sperrung eines linken Fahrstreifens bzw. dreistreifige Fahrbahn mit Sperrung im Bereich der zweistreifigen Richtung – Führung über Seitenstreifen

- [ ] Z 123 eigene Richtung: 70 bis 100 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 70–100 m; Z 511-21 (Verschwenkungstafel) in 50–70 m; Gegenrichtung Z 123 in 50–70 m
- [ ] Ausführung: Verschwenkung 1:10 durch einseitige Leitbaken, Querabstand 0,5 m, Warnleuchte auf jeder Leitbake. Fahrstreifenbegrenzung gelb oder bauliche Leitelemente. Fahrstreifen mind. 2,75 m bzw. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: dz m: Z 123; 60 m: Z 511-21
- [ ] Zeichenfolge Gegenrichtung: dz m: Z 123

### B I/11

Vierstreifige Fahrbahn mit Sperrung eines rechten Fahrstreifens bzw. dreistreifige Fahrbahn mit Sperrung im Bereich der zweistreifigen Richtung

- [ ] Z 123 eigene Richtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 70–100 m; Z 531-10 (Einengungstafel) in 50–70 m; bei breitem Mittelstreifen beidseitig
- [ ] Ausführung: Querabsperrung spitzwinklig: einseitige Leitbaken, längs 1–2 m, quer 0,6–1 m, Warnleuchte auf jeder Leitbake. Verbleibender Fahrstreifen mind. 3,00 m.

### B I/12

Vierstreifige Fahrbahn mit Sperrung eines linken Fahrstreifens bzw. dreistreifige Fahrbahn mit Sperrung im Bereich der zweistreifigen Richtung

- [ ] Z 123 eigene Richtung: 70 bis 100 m
- [ ] Z 123 Gegenrichtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 70–100 m; Z 531-20 (Einengungstafel) in 50–70 m; Gegenrichtung Z 123 in 70–100 m
- [ ] Ausführung: Querabsperrung spitzwinklig: einseitige Leitbaken, längs 1–2 m, quer 0,6–1 m, Warnleuchte auf jeder Leitbake. Fahrstreifen mind. 2,75 m bzw. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: dz m: Z 123; 60 m: Z 531-20
- [ ] Zeichenfolge Gegenrichtung: dz m: Z 123

### B I/13

Vierstreifige Fahrbahn mit Sperrung der Fahrstreifen einer Richtung

- [ ] Z 123 eigene Richtung: 70 bis 100 m
- [ ] Z 123 Gegenrichtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 70–100 m und Z 531-20 in 50–70 m, beide Richtungen
- [ ] Ausführung: Verschwenkung und Rückverschwenkung 1:10 durch einseitige Leitbaken, Querabstand 0,5 m, Warnleuchte auf jeder Leitbake. Fahrstreifenbegrenzung gelb, Leitschwellen oder Leitborde. Fahrstreifen je mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: dz m: Z 123; 60 m: Z 531-20
- [ ] Zeichenfolge Gegenrichtung: dz m: Z 123; 60 m: Z 531-20

### B I/14

Zweistreifige Fahrbahn mit halbseitiger Sperrung – Einbahnstraßenregelung

- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Zeichen: Z 267 an beiden Enden für die gesperrte Richtung; Z 220 (Einbahnstraße); Z 209 bzw. Z 214 an den Knotenpunkten; in einmündenden Straßen Z 123 mit Z 1000-11/-21
- [ ] Ausführung: Querabsperrung in der gesperrten Richtung: Absperrschrankengitter mit mind. 5 roten Warnleuchten; anderes Ende mind. 3 gelbe. Restfahrstreifen mind. 3,0 m. Umleitung und Anpassung vorhandener Zeichen eintragen.

### B I/15

Sperrung einer Straße

- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 250 an den Querabsperrungen; Z 357 bzw. Z 357-50/-51/-52 nach tatsächlicher Durchlässigkeit unmittelbar hinter dem vorgelagerten Knotenpunkt
- [ ] Ausführung: Querabsperrungen durch Absperrschrankengitter mit mind. 5 roten Warnleuchten. Umleitung beschildern und vorhandene Zeichen anpassen.

### B I/16

Zweistreifige Fahrbahn mit Kreisverkehr – Verkehrsregelung durch Lichtzeichenanlage mit Fußgängerquerung (Variante 1)

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 5 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 20 bis 30 m
- [ ] Zeichen: Z 123 in 50–70 m an jeder Zufahrt; Signalgeber mit Haltlinie 20–30 m vor dem Bezugspunkt
- [ ] Ausführung: Längsabsperrung auf dem Knotenpunktarm durch doppelseitige Leitbaken, max. 5 m. Kreisfahrbahn mind. 3,0 m; Befahrbarkeit mit Schleppkurven prüfen. Signalpläne beifügen.

### B I/17

Zweistreifige Fahrbahn mit Kreisverkehr – Verkehrsregelung durch Lichtzeichenanlage mit Fußgängerquerung (Variante 2)

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 5 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 20 bis 30 m
- [ ] Zeichen: Z 123 in 50–70 m an jeder Zufahrt; Signalgeber 20–30 m; Z 250; Z 357-51 an der vorgelagerten Kreuzung; Z 1000-12/-22
- [ ] Ausführung: Querabsperrung auf der Fahrbahn durch Absperrschrankengitter mit 5 roten Warnleuchten; Längsabsperrung doppelseitige Leitbaken mit Warnleuchten, max. 5 m. Gehweg-Querabsperrung mit mind. 2 gelben Warnleuchten.

### B I/18

Zweistreifige Fahrbahn mit halbseitiger Sperrung und Einmündung – Verkehrsregelung durch Lichtzeichenanlage

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 0 bis 10 m
- [ ] Signalgeber Gegenrichtung: 20 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen; Signalgeber 0–10 m bzw. 20 m; in der Einmündung Z 267, Z 125, Z 220; Z 357 an der vorgelagerten Kreuzung
- [ ] Ausführung: Querabsperrung vor der Einmündung: Absperrschrankengitter mit mind. 5 roten Warnleuchten und Leitbake mit gelber Warnleuchte. Querabsperrung der Fahrbahn: doppelseitige Leitbaken (längs 1–2 m, quer 0,6–1 m) mit Warnleuchten.

### B I/19

Zweistreifige Fahrbahn mit halbseitiger Sperrung und Einmündung – Verkehrsregelung durch Lichtzeichenanlage mit Fußgängerquerung

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 5 bis 10 m
- [ ] Signalgeber Gegenrichtung: 20 bis 30 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen; Signalgeber 5–10 m bzw. 20–30 m
- [ ] Ausführung: Gehweg-Querabsperrung: Absperrschrankengitter mit mind. 2 gelben Warnleuchten und Z 1000-12/-22. Signalpläne beifügen.

### B II/1

Paralleler Geh- und Radweg mit Sperrung des Radweges (Gehweg analog) – geringe Einengung der Fahrbahn

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 50–70 m
- [ ] Ausführung: Radweg mind. 1,50 m, Gehweg mind. 1,30 m, Wegbegrenzung gelb. Querabsperrung: Gitter mit mind. 3 gelben Warnleuchten und Leitbake. Auswahlfeld: geringe Verkehrsstärke 30–50 m, Richtungsfahrbahn 70–100 m.

### B II/2

Paralleler Geh- und Radweg mit Sperrung des Radweges (Gehweg analog) – geringe Einengung der Fahrbahn, gemeinsamer Geh- und Radweg

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 50–70 m; Z 240 am Beginn, Z 241-30 am Ende; Wahlfeld Z 138
- [ ] Ausführung: Gemeinsamer Geh- und Radweg mind. 2,50 m; bei anderen Radwegen Z 239 mit Zusatzzeichen 1022-10.

### B II/3

Nicht benutzungspflichtiger getrennter Geh- und Radweg mit Sperrung des Radweges – geringe Einengung der Fahrbahn

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen; Z 239 am Beginn
- [ ] Ausführung: Querabsperrung des Radweges: Absperrschranke mit 2 gelben Warnleuchten und einseitige Leitbake mit Warnleuchte. Überleitung auf die Fahrbahn: Fahrbahnbegrenzung mind. 1,00 m vom Bord.

### B II/4

Gehwegsperrung – Notweg auf der Fahrbahn – Straße mit geringer Verkehrsstärke oder in geschwindigkeitsreduziertem Bereich und mit geringer Einengung

- [ ] Z 123 eigene Richtung: 30 bis 50 m
- [ ] Z 123 Gegenrichtung: 30 bis 50 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Zeichen: Z 123 in 30–50 m, beide Richtungen
- [ ] Ausführung: Querabsperrung zur Fahrbahn: mind. 3 doppelseitige Leitbaken mit Warnleuchte (längs 1–2 m, quer 0,6–1 m). Podest und Rollstuhlrampen sind Voraussetzung, wenn der Bord höher als 3 cm ist.

### B II/5

Zweistreifige Fahrbahn mit halbseitiger Sperrung und teilweiser Sperrung eines Gehweges – Verkehrsregelung durch Lichtzeichenanlage

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 0 bis 10 m
- [ ] Signalgeber Gegenrichtung: 20 bis 30 m
- [ ] Zeichen: Z 123 in 50–70 m; Gegenrichtung 70–100 m; Signalgeber 0–10 m bzw. 20–30 m
- [ ] Ausführung: Querabsperrung: doppelseitige Leitbake und Absperrschrankengitter mit mind. 3 doppelseitigen gelben Warnleuchten. Signalpläne beifügen.

### B II/6

Zweistreifige Fahrbahn mit halbseitiger Sperrung – Verkehrsregelung durch Lichtzeichenanlage mit Fußgängerführung

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 0 bis 10 m
- [ ] Signalgeber Gegenrichtung: 20 bis 30 m
- [ ] Zeichen: Z 123 in 50–70 m; Gegenrichtung 70–100 m; Signalgeber 0–10 m bzw. 20–30 m
- [ ] Ausführung: Querabsperrung auf dem Gehweg durch Absperrschrankengitter mit Z 1000-12/-22. Signalpläne beifügen.

### B II/7

Sperrung des nicht benutzungspflichtigen getrennten Geh- und Radweges, Notweg über die Fahrbahn – Verschwenkung beider Fahrstreifen

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen; Z 239 am Beginn
- [ ] Ausführung: Notweg mind. 1,30 m, Fahrstreifen je mind. 3,00 m. Querabsperrung mind. 3 einseitige Leitbaken mit Warnleuchte. Podest/Rampe bei Bord über 3 cm.

### B II/8

Sperrung des getrennten Geh- und Radweges, Notweg über die Fahrbahn – halbseitige Sperrung, Verkehrsregelung durch Verkehrszeichen

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen; Z 239 mit Z 1022-10 am Beginn, Z 241-30 am Ende
- [ ] Ausführung: Notweg (Radverkehr frei) mind. 1,50 m; Engstelle max. 50 m; Restfahrbahn mind. 3,00 m; Podest/Rampe bei Bord über 3 cm.

### B II/9

Sperrung des Gehweges, Notweg über die Fahrbahn – Straße mit geringer Verkehrsstärke oder in geschwindigkeitsreduziertem Bereich und mit deutlicher Einengung

- [ ] Z 123 eigene Richtung: 30 bis 50 m
- [ ] Z 123 Gegenrichtung: 30 bis 50 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Zeichen: Z 123 in 30–50 m, beide Richtungen
- [ ] Ausführung: Querabsperrung zur Fahrbahn: doppelseitige Leitbake und doppelseitiges Absperrschrankengitter mit mind. 3 Warnleuchten. Engstelle max. 50 m. Außerhalb geschwindigkeitsreduzierter Bereiche: Z 121 in 30–50 m und Z 123 in 50–70 m.

### B II/10

Fußgängerschutztunnel und Baustelleneinrichtung

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen
- [ ] Ausführung: Querabsperrungen: Absperrschrankengitter mit mind. 3 gelben Warnleuchten und doppelseitige Leitbake. Engstelle max. 50 m, Restfahrbahn mind. 3,00 m.

### B III/1

Vierstreifige Fahrbahn mit Schienenbahn – Sperrung des Schienenbahnbereiches einer Fahrtrichtung

- [ ] Z 123 eigene Richtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Zeichen: Z 123 in 70–100 m; Z 531-20 mit Warnleuchte in 50–70 m
- [ ] Ausführung: Straßenbahnschranke mit mind. 3 gelben Warnleuchten und Leitbake; Signal Sh 2 nach Festlegung des Verkehrsbetriebs; Sperrfläche gelb (Empfehlung über 50 m). Fahrstreifen mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: dz m: Z 123; 60 m: Z 531-20

### B IV/1

Arbeitsstelle von kürzerer Dauer mit Einengung eines Fahrstreifens

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen
- [ ] Ausführung: Leitkegel mind. 0,50 m hoch, längs max. 9 m, Querabsperrung Leitkegelabstand 1 m. Auswahlfeld: geschwindigkeitsreduzierter Bereich bzw. geringe Verkehrsstärke 30–50 m.

### B IV/2

Arbeitsstelle von kürzerer Dauer auf Straßen mit Vzul ≤ 50 km/h

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Z 123 Gegenrichtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 9 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 in 50–70 m, beide Richtungen
- [ ] Ausführung: Querabsperrung mind. 3 Leitkegel (mind. 0,50 m) im Abstand von 1 m, längs max. 9 m. Engstelle max. 50 m, Restfahrbahn mind. 3,00 m.

### B IV/3

Arbeitsstelle von kürzerer Dauer mit Sperrung des Schienenbahnbereiches

- [ ] Z 123 eigene Richtung: 70 bis 100 m
- [ ] Z 123 Gegenrichtung: 70 bis 100 m
- [ ] Leitelemente längs höchstens: 6 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 in 70–100 m; Z 531-20 mit Warnleuchte in 50–70 m
- [ ] Ausführung: Querabsperrung 3 Leitkegel 1,00 m (Z 610-43) mit synchronem gelbem Blinklicht, Abstand 1 m; Längsabsperrung Leitkegel max. 6 m. Sh 2 nach Festlegung des Verkehrsbetriebs.
- [ ] Zeichenfolge eigene Richtung: dz m: Z 123; 60 m: Z 531-20
- [ ] Zeichenfolge Gegenrichtung: dz m: Z 123; 60 m: Z 531-20

### B IV/4

Zweistreifige Fahrbahn mit Kreisverkehr – Arbeitsstelle von kürzerer Dauer

- [ ] Z 123 eigene Richtung: 50 bis 70 m
- [ ] Leitelemente längs höchstens: 2 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 in 50–70 m an jeder Zufahrt
- [ ] Ausführung: Leitkegel längs max. 2 m; Kreisfahrbahn mind. 3,0 m; Befahrbarkeit mit Schleppkurven prüfen.

### C I/1

Arbeitsstelle bei befestigtem Seitenstreifen ohne Einengung der Fahrbahn

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Zeichen: Z 123 mit Z 274-70 in 400 m; Z 274-70 bei Arbeitsstellen über 1000 m alle 500 m wiederholen; dann Z 278-70 20 m hinter dem Ende
- [ ] Ausführung: Längsabsperrung durch doppelseitige Leitbaken, max. 12 m; Absperrschranken an den Enden.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123

### C I/2

Arbeitsstelle bei befestigtem Seitenstreifen ohne Einengung der Fahrbahn auf einen Fahrstreifen

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Zeichen: Z 123 mit Z 1004-30 (400 m) in 400 m, Z 276 in 200 m, Z 274-50 in 100 m; Gegenrichtung Z 123 mit Z 1004-30 in 400 m, Z 276 in 200 m; Z 282 bzw. Z 280 20 m hinter dem Ende
- [ ] Ausführung: Querabsperrung: mind. 3 doppelseitige Leitbaken, Verziehung ca. 1:3, quer max. 0,6 m, Warnleuchte auf jeder Leitbake; Längsabsperrung doppelseitige Leitbaken max. 12 m. Fahrstreifen mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 276; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 200 m: Z 276

### C I/3

Verkehrsführung über Behelfsfahrstreifen

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Zeichen: Z 123 mit Z 1004-30 (400 m) in 400 m, Z 276 in 200 m, Z 274-50 in 100 m; Gegenrichtung Z 123 in 400 m, Z 276 in 200 m; Z 282 bzw. Z 280 20 m hinter dem Ende
- [ ] Ausführung: Querabsperrung mind. 3 einseitige Leitbaken, Verziehung ca. 1:3, quer max. 0,6 m, Warnleuchte auf jeder Leitbake; Längsabsperrung einseitige Leitbaken max. 12 m. Fahrstreifen je mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 276; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 200 m: Z 276

### C I/4

Fahrbahn halbseitig gesperrt – Verkehrsregelung durch Verkehrszeichen

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Zeichen: Z 123 mit Z 1004-30 (400 m) in 400 m, Z 276 in 200 m, Z 274-50 in 100 m, beide Richtungen; Z 282 20 m hinter dem Ende
- [ ] Ausführung: Querabsperrung: mind. 3 doppelseitige Leitbaken, Verziehung ca. 1:3, quer max. 0,6 m, Warnleuchte auf jeder Leitbake; Längsabsperrung doppelseitige Leitbaken max. 12 m. Engstelle max. 50 m, Restfahrbahn mind. 3,00 m. Über 500 Kfz/h oder bei längerer bzw. unübersichtlicher Engstelle: Lichtzeichenanlage (C I/5).
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 276; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 200 m: Z 276; 100 m: Z 274-50

### C I/5

Fahrbahn halbseitig gesperrt – Verkehrsregelung durch Lichtzeichenanlage

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 20 m
- [ ] Zeichen: Z 123 mit Z 1004-30 (400 m) in 400 m, Z 274-50 mit Z 276 in 300 m, Z 131 in 200 m, Signalgeber mit Haltlinie 20 m vor dem Bezugspunkt, beide Richtungen; Z 282 20 m hinter dem Ende
- [ ] Ausführung: Querabsperrung: mind. 3 Leitbaken, Verziehung ca. 1:3, quer max. 0,6 m, Warnleuchte auf jeder Leitbake; Längsabsperrung einseitige Leitbaken max. 12 m. Signalpläne beifügen.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 300 m: Z 274-50; 200 m: Z 131
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 300 m: Z 274-50; 200 m: Z 131

### C I/6

Arbeitsstelle am Übergang vom Außer- in den Innerortsbereich – Fahrbahn halbseitig gesperrt

- [ ] Z 123 eigene Richtung: 30 bis 50 m
- [ ] Z 123 Gegenrichtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Zeichen: Von außerorts: Z 123 mit Z 1004-30 in 400 m, Z 276 in 200 m, Z 274-50 in 100 m; von innerorts: Z 123 in 30–50 m; Z 278-50 bzw. Z 280 20 m hinter dem Ende
- [ ] Ausführung: Längsabsperrung doppelseitige Leitbaken, max. 12 m, innerorts 9 m; Querabsperrung innerorts Leitbake mit Absperrschranke und mind. 3 gelben Warnleuchten. Engstelle max. 50 m. Ortstafeln Z 310/311 versetzen.
- [ ] Zeichenfolge eigene Richtung: dz m: Z 123
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 200 m: Z 276; 100 m: Z 274-50

### C I/7

Dreistreifige Fahrbahn – Sperrung des rechten Fahrstreifens der zweistreifigen Richtung

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 531-10 in 200 m, Z 274-50 in 100 m; Z 278-50 20 m hinter dem Ende
- [ ] Ausführung: Querabsperrung mind. 3 einseitige Leitbaken mit Warnleuchte, Verziehung ca. 1:3, quer max. 0,6 m; Längsabsperrung max. 12 m. Fahrstreifen mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 531-10; 100 m: Z 274-50

### C I/8

Dreistreifige Fahrbahn – Sperrung des linken Fahrstreifens der zweistreifigen Richtung

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 531-20 in 200 m, Z 274-50 in 100 m; Gegenrichtung Z 123 in 400 m, Z 274-50 in 100 m; Z 278-50 20 m hinter dem Ende
- [ ] Ausführung: Querabsperrung mind. 3 einseitige Leitbaken mit Warnleuchte, Verziehung ca. 1:3, quer max. 0,6 m. 70 km/h i. d. R. nur bei Fahrstreifen ab 3,25 m und über 1000 m zwischen den Verschwenkungen.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 531-20; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 100 m: Z 274-50

### C I/9

Dreistreifige Fahrbahn – Sperrung der einstreifigen Richtung

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 511-10 in 200 m, Z 274-50 in 100 m; Gegenrichtung Z 123 in 400 m, Z 531-20 in 200 m, Z 274-50 in 100 m; Z 278-50 20 m hinter dem Ende
- [ ] Ausführung: Verschwenkung und Rückverschwenkung ca. 1:10 mit einseitigen Leitbaken und Warnleuchten; Fahrstreifenbegrenzung gelb oder Leitschwellen. Fahrstreifen mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 511-10; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 200 m: Z 531-20; 100 m: Z 274-50

### C I/10

Arbeitsstellenumfahrung mit Behelfsfahrbahn

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 276 in 300 m, Z 514-20 bzw. Z 514-10 in 200 m, Z 274-50 in 100 m, beide Richtungen; Z 282 20 m hinter dem Ende
- [ ] Ausführung: Verschwenkungen ca. 1:10 mit einseitigen Leitbaken und Warnleuchten; Verschwenkungen mit Schleppkurven bemessen. Fahrstreifen je mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 300 m: Z 276; 200 m: Z 514-20; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 300 m: Z 276; 200 m: Z 514-10; 100 m: Z 274-50

### C I/11

Dreistreifige Fahrbahn – Sperrung des rechten Fahrstreifens der zweistreifigen Richtung unter Verschwenkung des Gegenverkehrs

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 532-10 in 200 m, Z 274-50 in 100 m; Gegenrichtung Z 123 in 400 m, Z 274-50 in 100 m; Z 278-50 20 m hinter dem Ende
- [ ] Ausführung: Querabsperrung mind. 3 einseitige Leitbaken mit Warnleuchte, Verziehung ca. 1:3; Fahrstreifenbegrenzung gelb, Leitschwellen oder Leitborde. Fahrstreifen mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 532-10; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 100 m: Z 274-50

### C I/12

Zweistreifige Fahrbahn mit Kreisverkehr – Verkehrsregelung durch Lichtzeichenanlage

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 20 m
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 274-50 in 300 m, Z 131 in 200 m an den betroffenen Zufahrten
- [ ] Ausführung: Längsabsperrung auf dem Knotenpunktarm doppelseitige Leitbaken max. 12 m, auf der Kreisfahrbahn einseitige Leitbaken max. 5 m. Signalgeber 20 m vor dem Bezugspunkt. Kreisfahrbahn mind. 3,00 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 300 m: Z 274-50; 200 m: Z 131

### C I/13

Zweistreifige Fahrbahn mit Kreisverkehr – Sperrung, Verkehrsregelung durch Lichtzeichenanlage

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 3 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 0 m
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 274-50 in 300 m, Z 131 in 200 m; Z 250 an der Sperrung; Z 357
- [ ] Ausführung: Längsabsperrung doppelseitige Leitbaken mit Warnleuchten, max. 3 m; Querabsperrung Absperrschranken mit 5 roten Warnleuchten. Z 357 an der vorgelagerten Kreuzung.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 300 m: Z 274-50; 200 m: Z 131

### C II/1

Arbeitsstelle von kürzerer Dauer mit Beschilderung auf Straßen mit geringer Verkehrsstärke

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 6,00 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 mit Z 1004-30 (400 m) in 400 m, beide Richtungen
- [ ] Ausführung: Leitkegel mind. 0,50 m, längs max. 12 m; Querabsperrung mind. 3 Leitkegel, quer max. 0,6 m, Verziehung 1:3. Restfahrbahn mind. 6,00 m. Wahlfeld: Leitkegel 0,75 m mit gelbem Blitzlicht als Vorwarneinrichtung in 200 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123

### C II/2

Arbeitsstelle von kürzerer Dauer mit fahrbarer Absperrtafel

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Engstelle höchstens: 50 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 616-31 am Bezugspunkt; Gegenrichtung Z 123 mit Z 1004-30 in 400 m
- [ ] Ausführung: Fahrbare Absperrtafel Z 616-31 am Bezugspunkt, nur mit Zugfahrzeug. Querabsperrung mind. 3 Leitkegel, Verziehung 1:3; Engstelle max. 50 m. Leitkegel 0,75 m mit Blitzlicht in 200 m nur, wenn die Tafel nicht aus 200 m erkennbar ist.
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123

### C II/3

Bewegliche Arbeitsstelle (nur bei Tageslicht und guten Sichtverhältnissen)

- [ ] Leitelemente längs höchstens: 12 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 616-31; Wahlfeld Z 123 mit Z 1001-30 in 400 m
- [ ] Ausführung: Fahrbare Absperrtafel Z 616-31; Bereich der beweglichen Arbeitsstelle max. 1000 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123

### C II/4

Arbeitsstelle von kürzerer Dauer – Fahrbahn halbseitig gesperrt, Verkehrsregelung durch Lichtzeichenanlage

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Restfahrbahn mindestens: 3,00 m
- [ ] Signalgeber eigene Richtung: 20 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 274-50 mit Z 276 in 300 m, Z 131 in 200 m, Signalgeber 20 m vor dem Bezugspunkt, beide Richtungen; Z 282 20 m hinter dem Ende
- [ ] Ausführung: Leitkegel mind. 0,50 m, längs max. 12 m; Querabsperrung mind. 3 Leitkegel, quer max. 0,5 m, Verziehung 1:3. Signalpläne beifügen.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 300 m: Z 274-50; 200 m: Z 131
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 300 m: Z 274-50; 200 m: Z 131

### C II/5

Arbeitsstelle von kürzerer Dauer, dreistreifige Fahrbahn – Sperrung der einstreifigen Richtung (Verschwenkung)

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 6 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 274-50 in 100 m, Z 616 in 100 m; Gegenrichtung Z 123 in 400 m, Z 274-50 in 100 m, Z 616 am Bezugspunkt; Z 278-50 20 m hinter dem Ende
- [ ] Ausführung: Fahrbare Absperrtafeln Z 616; Verschwenkung ca. 1:10 mit Leitkegeln, quer max. 0,6 m; Längsabsperrung Leitkegel max. 6 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 100 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 100 m: Z 274-50

### C II/6

Arbeitsstelle von kürzerer Dauer auf dreistreifiger Fahrbahn – Sperrung des linken (bzw. rechten) Fahrstreifens der zweistreifigen Richtung

- [ ] Z 123 Gegenrichtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 274-50 in 200 m, Z 616 am Bezugspunkt; Gegenrichtung Z 123 mit Z 1004-30 in 400 m; Z 278-50 20 m hinter dem Ende
- [ ] Ausführung: Fahrbare Absperrtafel Z 616; Längsabsperrung Leitkegel max. 12 m.
- [ ] Zeichenfolge eigene Richtung: 200 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123

### C II/7

Arbeitsstelle von kürzerer Dauer auf dreistreifiger Fahrbahn – Sperrung der einstreifigen Richtung

- [ ] Z 123 eigene Richtung: 400 m
- [ ] Leitelemente längs höchstens: 6 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 mit Z 1004-30 in 400 m, Z 274-50 in 200 m, Z 616 in 50 m, beide Richtungen; Z 278-50 20 m hinter dem Ende
- [ ] Ausführung: Fahrbare Absperrtafel Z 616; Längsabsperrung Leitkegel max. 6 m.
- [ ] Zeichenfolge eigene Richtung: 400 m: Z 123; 200 m: Z 274-50
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 200 m: Z 274-50

### C II/8

Arbeitsstelle von kürzerer Dauer auf zweistreifiger Fahrbahn mit Kreisverkehr

- [ ] Z 123 eigene Richtung: 200 m
- [ ] Leitelemente längs höchstens: 2 m
- [ ] Nur bei Tageslicht: ja
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 in 200 m an jeder Zufahrt
- [ ] Ausführung: Leitkegel längs max. 2 m; Kreisfahrbahn mind. 3,0 m; Befahrbarkeit mit Schleppkurven prüfen.

### C II/AmS 1

Arbeitsstelle mit nicht befahrbarer Fläche in Fahrbahnmitte und Arbeitsfahrzeug mit Sonderrechten

- [ ] Z 123 eigene Richtung: 200 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 mit Z 276 in 200 m; Gegenrichtung Z 123 mit Z 1001-31 in 200 m
- [ ] Ausführung: Leitkegel mind. 0,50 m, dem Arbeitsfortschritt entsprechend; max. 1000 m; Wartezeit max. 10 Minuten. Sicherheitskennzeichnung nach DIN 30710.
- [ ] Zeichenfolge eigene Richtung: 200 m: Z 123
- [ ] Zeichenfolge Gegenrichtung: 200 m: Z 123

### C II/AmS 2

Arbeitsstelle mit nicht befahrbarer Fläche in Fahrbahnmitte und Arbeitsfahrzeug mit Sonderrechten unter Anhalten einer Fahrtrichtung

- [ ] Z 123 eigene Richtung: 200 m
- [ ] Z 123 Gegenrichtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 mit Z 276 in 200 m; Gegenrichtung Z 123 in 400 m
- [ ] Ausführung: Z 267 am Sicherungsfahrzeug gegen die Fahrtrichtung; max. 1000 m; Wartezeit max. 10 Minuten.
- [ ] Zeichenfolge eigene Richtung: 200 m: Z 123
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123

### C II/AmS 3

Arbeitsstelle mit örtlich fortschreitenden Arbeiten am Fahrbahnrand

- [ ] Z 123 eigene Richtung: 200 m
- [ ] Z 123 Gegenrichtung: 400 m
- [ ] Leitelemente längs höchstens: 12 m
- [ ] Leitkegel statt Leitbaken: ja
- [ ] Zeichen: Z 123 mit Z 274-50 in 200 m; Gegenrichtung Z 123 in 400 m, Z 274-50 mit Z 276 in 100 m; Z 282 20 m hinter dem Ende
- [ ] Ausführung: Leitkegel mind. 0,30 m; Längsabsperrung und Beschilderung i. d. R. alle 1000 m anpassen.
- [ ] Zeichenfolge eigene Richtung: 200 m: Z 123
- [ ] Zeichenfolge Gegenrichtung: 400 m: Z 123; 100 m: Z 274-50
