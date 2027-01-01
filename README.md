# Kniffelblock

Ein digitaler Punkteblock für den Spieltisch. Ihr würfelt mit fünf echten Würfeln und tragt eure Ergebnisse auf einem gemeinsamen Gerät ein. Der Block berechnet Summen und Bonus und zeigt an, wer noch dran ist.

## Losspielen

1. Das Repository über **Code → Download ZIP** herunterladen und entpacken.
2. [index.html](index.html) aus dem entpackten Ordner im Browser öffnen. Die App läuft offline, ohne Installation oder Server.
3. Die Namen direkt im Tabellenkopf ändern. Mit **＋ Spieler** fügt ihr Personen hinzu, über den Griff neben dem Namen könnt ihr sie verschieben oder entfernen.
4. Nach dem Würfeln in der eigenen Spalte die gewünschte Kategorie wählen und die Punkte antippen. Wählt **Streichen**, wenn ihr für das Feld keine Punkte eintragen wollt.

## Sitzordnung ändern

Zieht den Sechs-Punkte-Griff auf einen anderen Spaltenkopf. Auf dem Smartphone tippt ihr den Griff an und wählt **Links** oder **Rechts**. Die neue Reihenfolge gilt für beide Tabellen und die Gesamtwertung. Punkte, Farbe und aktueller Zug bleiben bei der jeweiligen Person.

## So funktioniert die Rundensperre

Pro Runde trägt jede Person genau einmal ein. Der kleine Würfel markiert in beiden Tabellen, wer als Nächstes dran ist. Ihr könnt auch außer der Reihe eintragen. Sobald Maya eingetragen hat, sind ihre freien Felder schraffiert und gesperrt. Haben auch Erich und Mira eingetragen, beginnt die nächste Runde.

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
| Kniffel | 50 für fünf gleiche Würfel |
| Chance | Summe aller Augen |

Sind alle 13 Kategorien pro Person ausgefüllt, zeigt der Block den ersten Platz an. Bei Gleichstand nennt er alle mit der höchsten Punktzahl.

## Spielstand

Der Block speichert nach jeder Änderung automatisch im aktuellen Browser auf diesem Gerät. Öffnet die Datei zum Weiterspielen im selben Browserprofil am selben Speicherort. Beim Löschen der Browserdaten kann der Spielstand verloren gehen.

**Neue Runde** setzt nach Bestätigung alle Punkte zurück und behält die Namen bei.

## Entwicklung

Die Oberfläche besteht aus [index.html](index.html), [style.css](style.css) und [app.js](app.js). Die Berechnung der Punkte und die Rundensperre liegen in [scores.js](scores.js) und lassen sich unabhängig vom Browser testen.

Die [Tests](scores.test.js) laufen mit Node.js. Führt im Projektordner diesen Befehl aus.

```sh
node --test
```
