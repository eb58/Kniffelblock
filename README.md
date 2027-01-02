# Kniffelblock

Ein digitaler Punkteblock für den Spieltisch. Ihr würfelt mit fünf echten Würfeln und tragt eure Ergebnisse auf einem gemeinsamen Gerät ein. Der Block berechnet Summen und Bonus und zeigt an, wer noch dran ist.

## Losspielen

**[Kniffelblock im Browser öffnen](https://eb58.github.io/kniffelblock/)**

Am besten legt ihr den Block auf den Startbildschirm. Auf dem iPhone in Safari über **Teilen → Zum Home-Bildschirm**, auf Android in Chrome über das Menü **⋮ → Zum Startbildschirm hinzufügen**. Er öffnet sich dann wie eine App, startet auch ohne Internet, und eure Daten sind besser vor dem Aufräumen durch den Browser geschützt.

Wer lieber eine Kopie auf dem Rechner hat, kann das Repository über **Code → Download ZIP** herunterladen, entpacken und [index.html](index.html) im Browser öffnen. Eine Installation oder ein Server ist nicht nötig.

1. Einen Namen im Tabellenkopf antippen, um ihn zu ändern oder die Person zu verschieben oder zu entfernen. Mit **＋ Spieler** fügt ihr Personen hinzu.
2. Nach dem Würfeln in der eigenen Spalte die gewünschte Kategorie wählen und die Punkte antippen. Bei festen Punktzahlen wie beim Full House genügt der grüne Haken. Wählt **Streichen**, wenn ihr für das Feld keine Punkte eintragen wollt. Nur die Chance lässt sich nicht streichen, denn sie bringt immer Punkte.

## Sitzordnung ändern

Zieht einen Namen auf einen anderen Spaltenkopf. Auf dem Smartphone tippt ihr den Namen an und wählt **Links** oder **Rechts**. Die neue Reihenfolge gilt für beide Tabellen und die Gesamtwertung. Punkte, Farbe und aktueller Zug bleiben bei der jeweiligen Person.

## So funktioniert die Rundensperre

Pro Runde trägt jede Person genau einmal ein. Die Statuszeile und die eingefärbte Spalte zeigen, wer als Nächstes dran ist. Nur diese Person kann ein freies Feld ausfüllen. Die freien Felder der anderen sind schraffiert und gesperrt. Haben alle eingetragen, beginnt die nächste Runde.

**Wer anfängt**, steht vor dem ersten Eintrag in der Statuszeile. Mit **Wechseln** bestimmt ihr die nächste Person. Die Spalten rotieren mit, sodass sie links steht. Danach geht es der Reihe nach von links nach rechts weiter. Nach einem fertigen Spiel beginnt beim nächsten Mal automatisch die Person rechts daneben, nach einem abgebrochenen noch einmal dieselbe.

**Später einsteigen** geht auch. Wer mitten im Spiel dazukommt, spielt ab der laufenden Runde mit und holt die verpassten Felder am Ende nach. Die anderen müssen nicht warten.

**Korrigieren** geht jederzeit. Wählt ein belegtes Feld und ändert den Wert oder wählt **Eintrag löschen**. Ein gelöschtes Feld ist wieder offen und die Person ist noch einmal am Zug. Ein gestrichenes Feld zählt als Spielzug.

## Wertung

| Kategorie | Punkte |
| --- | --- |
| Einser bis Sechser | Summe der Würfel mit der gewählten Augenzahl |
| Bonus | 35 Zusatzpunkte ab 63 Punkten im oberen Teil |
| Dreierpasch / Viererpasch | Summe aller Augen bei mindestens drei bzw. vier gleichen Würfeln |
| Full House | 25 für einen Drilling und ein Paar verschiedener Augenzahlen |
| Kleine Straße | 30 für vier aufeinanderfolgende Zahlen |
| Große Straße | 40 für fünf aufeinanderfolgende Zahlen |
| Kniffel | 50 für fünf gleiche Würfel |
| Chance | Summe aller Augen |

Sind alle 13 Kategorien pro Person ausgefüllt, öffnet sich das Siegerblatt mit Rangliste, Bonus und dem besten Wurf jeder Person, also dem Feld mit den meisten Punkten. Bei Gleichstand teilen sich alle denselben Rang. Über **Siegerblatt** in der Statuszeile lässt es sich wieder öffnen.

Ein Kniffel und der Bonus werden kurz animiert. Wer im Betriebssystem reduzierte Bewegung eingestellt hat, sieht keine Animationen.

## Spielebuch

Jedes fertige Spiel kommt von selbst ins Spielebuch. Ihr öffnet es über das Buchsymbol oben oder auf dem Siegerblatt. Es zeigt die Siege als Strichliste, das höchste Ergebnis, den knappsten Sieg, die meisten Kniffel aus allen Spielen und darunter jedes einzelne Spiel. Übertrifft ein Spiel das höchste Ergebnis oder den knappsten Sieg, gibt es auf dem Siegerblatt den Stempel **Rekord!**.

- Personen werden am Namen erkannt. Schreibt ihn also immer gleich und ändert ihn vor dem Spielende.
- Korrigiert ihr nach dem Spielende noch Punkte, ändert sich der Eintrag mit.
- Spiele allein zählen nicht als Sieg, aber für die anderen Rekorde. Bei Gleichstand bekommen alle Ersten einen Sieg.
- Mit **×** löscht ihr ein einzelnes Spiel, zum Beispiel eine Testrunde.

Das Spielebuch liegt wie der Spielstand nur im aktuellen Browser auf diesem Gerät und geht mit den Browserdaten verloren. Safari löscht die Daten von Webseiten nach etwa sieben Tagen Nutzung ohne Besuch, wenn sie nicht auf dem Home-Bildschirm liegen.

**Sichern** legt das Buch als Datei ab, **Laden** ergänzt es daraus. Spiele, die schon im Buch stehen, bleiben unverändert. So zieht das Buch auch auf ein neues Gerät um. Auf dem iPhone hat der Block auf dem Home-Bildschirm einen eigenen Speicher. Sichert ein vorhandenes Buch also in Safari und ladet es danach dort.

## Anzeige

Der Block folgt dem hellen oder dunklen Farbschema des Geräts. Mit dem Mond- oder Sonnensymbol oben schaltet ihr um. Die Wahl bleibt im Browser gespeichert. Schaltet ihr zurück auf das Schema des Geräts, folgt der Block wieder dem Gerät.

Mit dem Symbol aus Quadrat, Kreis und Dreieck wechselt ihr zwischen dem klassischen Stil und dem Bauhaus-Stil. Beide gibt es hell und dunkel, auch diese Wahl bleibt gespeichert.

Auf schmalen Bildschirmen bleibt das Gesamtergebnis beim Scrollen am unteren Rand sichtbar.

Solange der Block im Vordergrund geöffnet ist, bleibt das Display an. Das braucht einen aktuellen Browser (auf dem iPhone ab iOS 16.4) und kann im Energiesparmodus ausbleiben.

## Spielstand

Der Block speichert nach jeder Änderung automatisch im aktuellen Browser auf diesem Gerät. Öffnet den Block zum Weiterspielen im selben Browserprofil über denselben Link oder dieselbe Datei. Die Online-Fassung und die heruntergeladene Datei haben getrennte Spielstände. Beim Löschen der Browserdaten kann der Spielstand verloren gehen. Ist ein Spielstand beschädigt, beginnt ein neues Spiel und die unlesbaren Daten bleiben im Browserspeicher unter `kniffelblock.v1.defekt` erhalten.

**Neues Spiel** setzt nach Bestätigung alle Punkte zurück und behält die Namen und das Spielebuch bei. Auf dem Siegerblatt geht es ohne Nachfrage weiter, weil das Spiel dann schon im Spielebuch steht.

## Entwicklung

Die Oberfläche besteht aus [index.html](index.html), [style.css](style.css) und [app.js](app.js). Die Berechnung der Punkte und die Rundensperre liegen in [scores.js](scores.js) und lassen sich unabhängig vom Browser testen. Das gilt auch für die Auswertung des Spielebuchs in [spielebuch.js](spielebuch.js). [bauhaus.css](bauhaus.css) enthält den Bauhaus-Stil. [farbschema.js](farbschema.js) wählt Farbschema und Stil, bevor die Seite gezeichnet wird. [sw.js](sw.js) hält alle Dateien einer Fassung gemeinsam für den Start ohne Netz bereit. Eine neue Fassung wird im Hintergrund vollständig geladen und erst dann verwendet. Nach jeder Änderung muss dort die Version angepasst werden, [sw.test.js](sw.test.js) nennt den passenden Wert. Auf `localhost` ist das abgeschaltet. [manifest.webmanifest](manifest.webmanifest) und [icons](icons) beschreiben die App auf dem Startbildschirm.

Die Handschrift ist [Caveat](https://github.com/googlefonts/caveat) und liegt unter [fonts](fonts) lokal bei ([Lizenz](fonts/OFL.txt)). Der Bauhaus-Stil verwendet [Jost](https://github.com/indestructible-type/Jost), ebenfalls lokal ([Lizenz](fonts/OFL-Jost.txt)).

Die Tests laufen mit Node.js ab Version 22 und brauchen keine weiteren Pakete. [scores.test.js](scores.test.js) prüft die Spielregeln, [spielebuch.test.js](spielebuch.test.js) das Spielebuch, [sw.test.js](sw.test.js) die Dateiliste für den Start ohne Netz, [app.test.js](app.test.js) spielt die wichtigsten Abläufe im installierten Chrome oder Edge durch. Liegt der Browser an einem ungewöhnlichen Ort, gebt den Pfad in der Umgebungsvariable `CHROME_PATH` an. Ohne Browser werden diese Abläufe übersprungen. Führt im Projektordner diesen Befehl aus.

```sh
node --test
```
