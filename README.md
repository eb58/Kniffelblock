# Würfelblock

Ein digitaler Punkteblock für den Spieltisch. Ihr würfelt mit fünf echten Würfeln und tragt eure Ergebnisse auf einem gemeinsamen Gerät ein. Der Block berechnet Summen und Bonus und zeigt an, wer noch dran ist.

## Losspielen

**[Würfelblock im Browser öffnen](https://eb58.github.io/wuerfelblock/)**

Für das Spielen ohne Internet das Repository über **Code → Download ZIP** herunterladen, entpacken und [index.html](index.html) im Browser öffnen. Eine Installation oder ein Server ist nicht nötig.

1. Einen Namen im Tabellenkopf antippen, um ihn zu ändern oder die Person zu verschieben oder zu entfernen. Mit **＋ Spieler** fügt ihr Personen hinzu.
2. Nach dem Würfeln in der eigenen Spalte die gewünschte Kategorie wählen und die Punkte antippen. Wählt **Streichen**, wenn ihr für das Feld keine Punkte eintragen wollt.

## Sitzordnung ändern

Zieht einen Namen auf einen anderen Spaltenkopf. Auf dem Smartphone tippt ihr den Namen an und wählt **Links** oder **Rechts**. Die neue Reihenfolge gilt für beide Tabellen und die Gesamtwertung. Punkte, Farbe und aktueller Zug bleiben bei der jeweiligen Person.

## So funktioniert die Rundensperre

Pro Runde trägt jede Person genau einmal ein. Die Statuszeile und die eingefärbte Spalte zeigen, wer als Nächstes dran ist. Ihr könnt auch außer der Reihe eintragen. Sobald Maya eingetragen hat, sind ihre freien Felder schraffiert und gesperrt. Haben auch Erich und Mira eingetragen, beginnt die nächste Runde.

**Später einsteigen** geht auch. Wer mitten im Spiel dazukommt, spielt ab der laufenden Runde mit und holt die verpassten Felder am Ende nach. Die anderen müssen nicht warten.

**Korrigieren** geht jederzeit. Wählt ein belegtes Feld und ändert den Wert oder wählt **Eintrag löschen**. Ein gelöschtes Feld ist wieder offen. Ein gestrichenes Feld zählt als Spielzug.

## Wertung

| Kategorie | Punkte |
| --- | --- |
| Einser bis Sechser | Summe der Würfel mit der gewählten Augenzahl |
| Bonus | 35 Zusatzpunkte ab 63 Punkten im oberen Teil |
| Dreierpasch / Viererpasch | Summe aller Augen bei mindestens drei bzw. vier gleichen Würfeln |
| Full House | 25 für einen Drilling und ein Paar verschiedener Augenzahlen |
| Kleine Straße | 30 für vier aufeinanderfolgende Zahlen |
| Große Straße | 40 für fünf aufeinanderfolgende Zahlen |
| Fünferpasch | 50 für fünf gleiche Würfel |
| Chance | Summe aller Augen |

Sind alle 13 Kategorien pro Person ausgefüllt, öffnet sich das Siegerblatt mit Rangliste, Bonus und dem besten Wurf jeder Person, also dem Feld mit den meisten Punkten. Bei Gleichstand teilen sich alle denselben Rang. Über **Siegerblatt** in der Statuszeile lässt es sich wieder öffnen.

Ein Fünferpasch und der Bonus werden kurz animiert. Wer im Betriebssystem reduzierte Bewegung eingestellt hat, sieht keine Animationen.

## Anzeige

Der Block folgt dem hellen oder dunklen Farbschema des Geräts. Auf schmalen Bildschirmen bleibt das Gesamtergebnis beim Scrollen am unteren Rand sichtbar.

## Spielstand

Der Block speichert nach jeder Änderung automatisch im aktuellen Browser auf diesem Gerät. Öffnet den Block zum Weiterspielen im selben Browserprofil über denselben Link oder dieselbe Datei. Die Online-Fassung und die heruntergeladene Datei haben getrennte Spielstände. Beim Löschen der Browserdaten kann der Spielstand verloren gehen. Ist ein Spielstand beschädigt, beginnt ein neues Spiel und die unlesbaren Daten bleiben im Browserspeicher unter `wuerfelblock.v1.defekt` erhalten.

**Neues Spiel** setzt nach Bestätigung alle Punkte zurück und behält die Namen bei.

## Entwicklung

Die Oberfläche besteht aus [index.html](index.html), [style.css](style.css) und [app.js](app.js). Die Berechnung der Punkte und die Rundensperre liegen in [scores.js](scores.js) und lassen sich unabhängig vom Browser testen.

Die Handschrift ist [Caveat](https://github.com/googlefonts/caveat) und liegt unter [fonts](fonts) lokal bei ([Lizenz](fonts/OFL.txt)).

Die [Tests](scores.test.js) laufen mit Node.js. Führt im Projektordner diesen Befehl aus.

```sh
node --test
```
