# Queen-Tours-Werkzeuge

Kleine Programme für das Büro, zweisprachig (Koreanisch und Deutsch), ohne Server.
Adresse: https://patrick139.github.io/queentours/

| Ordner | Was es ist |
| --- | --- |
| `unterschreiben/` | PDFs und Fotos stempeln, unterschreiben, ausfüllen |
| `rechnung/` | Rechnungen schreiben, berichtigen, stornieren, Zahlungen eintragen, Excel-Liste |
| `einstellungen/` | Stempel, Unterschrift, Logo, Firma, Bank, Personen, Vorgaben, Sicherung |
| `gemeinsam/` | Gestaltung, Texte, Speicher, PDF, Excel und die freien Bibliotheken |
| `symbole/` | App-Zeichen |
| `tests/` | Prüfung in einem echten Chrome |

Die alte Adresse `/unterschreiben/` leitet hierher weiter. Stempel und Unterschrift, die dort auf dem Gerät lagen, werden übernommen.

## Wo die Daten liegen

Alles bleibt im Browser des Geräts (IndexedDB `queentours`). Die Seite darf durch ihre Sicherheitsregel (`Content-Security-Policy`) keine Verbindung zu anderen Servern aufbauen.
Auf ein anderes Gerät kommen die Daten mit „Sicherung speichern“ und „Sicherung laden“. Die Einrichtungsdatei hat dasselbe Format.
Ausgestellte Rechnungen tragen ihre Angaben zusätzlich unsichtbar im PDF und lassen sich mit „Aus PDF einlesen“ wiederherstellen.

**Dieses Verzeichnis ist öffentlich.** Firmendaten, Bankverbindung, Kunden, Stempel, Unterschrift, Logo und echte Rechnungen gehören nicht hinein, auch nicht in Tests. Der Abschnitt `privates` der Prüfung achtet darauf.

## Beispiel ansehen

https://patrick139.github.io/queentours/?beispiel=ko (oder `=de`) zeigt alles mit erfundenen Daten, ohne dass etwas eingerichtet werden muss. Dafür gibt es eine eigene Ablage (`queentours-beispiel`), echte Daten auf demselben Gerät bleiben unberührt. Die PDFs tragen den Aufdruck SAMPLE. Das Beispiel gilt nur in dem Reiter, in dem es geöffnet wurde, und endet mit „Beispiel beenden“. Firma, Kunden, Rechnungen und Vertrag stehen in `gemeinsam/beispiel.js`.

## Etwas ändern

1. Datei ändern. Es gibt keinen Bauschritt.
2. `node tests/fassung.mjs` trägt in `sw.js` eine neue Fassung ein. Ohne diesen Schritt zeigen die Geräte weiter den alten Stand.
3. `node tests/pruefe.mjs` prüft alles, `node tests/pruefe.mjs rechnung` nur einen Teil. Nötig sind Node ab 22, Playwright und Chrome.

Neue Texte kommen immer in beiden Sprachen in die Wörterliste (`woerter`) am Anfang der jeweiligen Datei.

## Ein weiteres Werkzeug

Neuer Ordner mit `index.html` nach dem Muster von `rechnung/`, Kachel in `start.js`, Dateien in die Liste `KERN` in `sw.js`, Abschnitt in `tests/pruefe.mjs`.

## Rechnungen

- Jede Nummer gibt es nur einmal. Das Muster steht beim Kunden, zum Beispiel `{JJJJ}-AB-{NN}`.
- Ausgestellte Rechnungen sind gesperrt. Berichtigungen behalten die Nummer und sind gekennzeichnet, Stornorechnungen bekommen eine eigene.
- Welcher Steuerhinweis auf die Rechnung gehört, legt die Steuerberatung fest. Bis dahin steht keiner darauf, und das Programm weist vor dem Ausstellen darauf hin.
