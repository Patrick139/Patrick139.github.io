# Queen-Tours-Werkzeuge

Kleine Programme für das Büro, zweisprachig (Koreanisch und Deutsch), ohne Server.
Adresse: https://patrick139.github.io/queentours/

| Ordner | Was es ist |
| --- | --- |
| `unterschreiben/` | PDFs und Fotos stempeln, unterschreiben, ausfüllen |
| `rechnung/` | Rechnungen schreiben, berichtigen, stornieren, Zahlungen eintragen, Excel-Liste |
| `einstellungen/` | Stempel, Unterschrift, Logo, Firma, Bank, Personen, Vorgaben, Sicherung |
| `gemeinsam/` | Gestaltung, Speicher, PDF, Excel und die freien Bibliotheken |
| `symbole/` | App-Zeichen |
| `tests/` | Prüfung in einem echten Chrome |

Die alte Adresse `/unterschreiben/` leitet hierher weiter. Stempel und Unterschrift, die dort auf dem Gerät lagen, werden übernommen.

## Wo die Daten liegen

Alles bleibt im Browser des Geräts (IndexedDB `queentours`). Die Seite darf durch ihre Sicherheitsregel (`Content-Security-Policy`) keine Verbindung zu anderen Servern aufbauen.
Auf ein anderes Gerät kommen die Daten mit „Sicherung speichern“ und „Sicherung laden“. Die Einrichtungsdatei hat dasselbe Format.
Ausgestellte Rechnungen tragen ihre Angaben zusätzlich unsichtbar im PDF und lassen sich mit „Aus PDF einlesen“ wiederherstellen. Zahlungen stehen nicht darin.

**Dieses Verzeichnis ist öffentlich.** Firmendaten, Bankverbindung, Kunden, Stempel, Unterschrift, Logo und echte Rechnungen gehören nicht hinein, auch nicht in Tests. Der Abschnitt `privates` der Prüfung achtet darauf.

## Beispiel ansehen

https://patrick139.github.io/queentours/?beispiel=ko (oder `=de`) zeigt alles mit erfundenen Daten, ohne dass etwas eingerichtet werden muss. Dafür gibt es eine eigene Ablage (`queentours-beispiel`), echte Daten auf demselben Gerät bleiben unberührt. Die PDFs tragen den Aufdruck SAMPLE. Das Beispiel gilt nur in dem Reiter, in dem es geöffnet wurde, und endet mit „Beenden“. Firma, Kunden, Rechnungen und Vertrag stehen in `gemeinsam/beispiel.js`.

## Etwas ändern

1. Datei ändern. Es gibt keinen Bauschritt.
2. `node tests/fassung.mjs` trägt in `sw.js` eine neue Fassung ein. Ohne diesen Schritt zeigen die Geräte weiter den alten Stand.
3. `node tests/pruefe.mjs` prüft alles, `node tests/pruefe.mjs rechnung` nur einen Teil. Nötig sind Node ab 22, Playwright und Chrome.

**Texte** stehen in jedem Ordner in `texte.js`, je Eintrag `[Koreanisch, Deutsch]`. Zum Korrekturlesen reichen diese fünf Dateien.

| Wo | Was darin steht |
| --- | --- |
| `gemeinsam/basis.js` | Sprache, Kopfzeile, Fenster, Meldungen, Dateien, neue Fassungen |
| `gemeinsam/daten.js` | Speicher, Sicherung |
| `unterschreiben/unterschreiben.js` | Ansicht, Werkzeuge, Einträge. `ausgabe.js` baut das fertige PDF, `stellen.js` sucht die Unterschriftsstelle, `hand.js` ist das Feld zum Unterschreiben |
| `rechnung/rechnung.js` | Einstieg und Wege. Je Ansicht eine Datei: `liste.js`, `kunden.js`, `formular.js`, `beleg.js`; dazu `ausstellen.js`, `vorschau.js`, `rechnung-pdf.js` und die Rechenregeln in `logik.js` |

Regeln für die Oberfläche: Auf jeder Ansicht gibt es einen roten Knopf für den nächsten Schritt. Was man selten braucht, ist eingeklappt (`details.mehr`). Gelöschtes lässt sich zurückholen oder wird vorher erfragt. Alles muss bei 360 Pixel Breite, auf einem Faltgerät und am PC passen.

## Ein weiteres Werkzeug

Neuer Ordner mit `index.html` und `texte.js` nach dem Muster von `rechnung/`, Kachel in `start.js`, Dateien in die Liste `KERN` in `sw.js`, Abschnitt in `tests/pruefe.mjs`. Fehlt eine Datei in `KERN`, meldet das die Prüfung.

## Unterschreiben

- Das Original bleibt erhalten, die Einträge kommen darauf. Trägt es eine digitale Signatur, wird nur angehängt.
- Ein PDF-Programm zeigt Formularfelder über der Seite. Unter einem Stempel oder Text werden sie deshalb fest in die Seite gedruckt.
- Nach dem Erzeugen öffnet das Programm das Ergebnis und vergleicht: Jeder Eintrag muss zu sehen sein. Sonst, und bei gesperrten PDFs, entsteht ein PDF aus Bildern der Seiten.

## Rechnungen

- Jede Nummer gibt es nur einmal. Das Muster steht beim Kunden, zum Beispiel `{JJJJ}-AB-{NN}`.
- Ausgestellte Rechnungen sind gesperrt. Berichtigungen behalten die Nummer und sind gekennzeichnet, Stornorechnungen bekommen eine eigene.
- Eine Rechnung kann in mehreren Zahlungen bezahlt werden. Fehlt ein kleiner Betrag, gilt das als Bankspesen und die Rechnung als bezahlt; bei einem größeren wartet das Programm auf den Rest. Beides lässt sich umstellen.
- Welcher Steuerhinweis auf die Rechnung gehört, legt die Steuerberatung fest. Er wird einmal in den Einstellungen gewählt. Ohne Auswahl druckt das Programm keinen und fragt auch nicht danach.
