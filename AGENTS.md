# AGENTS.md

## Arbeitsregeln

- In JavaScript moeglichst `const` und Arrow Functions verwenden.
- `let` nur nutzen, wenn eine erneute Zuweisung noetig ist.
- Schreibweise kompakt halten, ohne Lesbarkeit zu opfern.
- Änderungen eng am bestehenden Stil und an der vorhandenen Struktur halten.
- Textdateien in UTF-8 halten; keine ungepruefte Umcodierung und kein mojibake in neuem Text.
- Keep it simple, stupid -> KISS-Prinzip
- use globalThis not window
- bevorzuge ' gegenüber " in Stringliteralen
- nur auf Anforderung committen
- testbaren Code schreiben - und natürlich die Tests dazu anlegen
- Fachliche Begriffe auf deutsch, nicht versuchen englische Namen dafür zu finden. Aber nur fachliche Begriffe auf deutsch. Typische Informatikerbegriffe und einfache englische Wörter (create, get, put, read, edit, load, store, word, image, path, frame etc.) bleiben natürlich auf englisch. Die Trennlinie ist natürlich fließend, aber als Richtlinie: Begriffe der Anwendungsdomain bleiben deutsch und nur die.


- Keine Attribution in Commits oder PR-Beschreibungen.

## Projektwissen

- Statische Browser-App ohne Build. index.html direkt öffnen.
- Spiellogik ohne DOM in scores.js halten, Auswertung des Spielebuchs in spielebuch.js. app.js verwaltet Oberfläche und lokalen Spielstand. Beim Ändern der Datenstruktur vorhandene Spielstände berücksichtigen.
- Neue Dateien, die die Seite lädt, auch in der Liste in sw.js eintragen, sonst fehlen sie ohne Netz.
- Nach jeder Änderung an einer dort gelisteten Datei die Version in sw.js auf den Wert setzen, den sw.test.js nennt. Sonst bekommen die Geräte die Änderung nicht.

## Prüfen

- node --test für die Fachlogik (scores.test.js, spielebuch.test.js) und die Abläufe im Browser (app.test.js, braucht Chrome oder Edge).
- Änderungen an der Oberfläche breit und schmal (≤ 640 px) im Browser prüfen. Punkte eintragen, streichen, korrigieren und die Summen kontrollieren.

- Für Rückfragen und Meldungen eigene Oberflächen im Stil des Kniffelblocks verwenden. Keine Browserdialoge mit alert, confirm oder prompt.
