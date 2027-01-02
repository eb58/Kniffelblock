const test = require('node:test')
const assert = require('node:assert/strict')
const { kategorien, berechneSummen, rundenstand } = require('./scores')
test('Bonus erst ab 63 Augen', () => {
  assert.equal(berechneSummen([3, 6, 9, 12, 15, 17]).bonus, 0)
  assert.equal(berechneSummen([3, 6, 9, 12, 15, 18]).bonus, 35)
})
test('Gestrichene Felder zählen als ausgefüllt', () => {
  assert.equal(berechneSummen([null, 0]).ausgefüllt, 1)
})
test('Höchstpunktzahl mit 13 Kategorien', () => {
  const ergebnis = berechneSummen(kategorien.map(([, werte]) => werte.at(-1)))
  assert.equal(ergebnis.ausgefüllt, 13)
  assert.equal(ergebnis.gesamt, 375)
})

const freigabe = (...felder) => rundenstand(felder.map(berechneSummen))
test('Pro Runde nur ein Eintrag, auch beim Streichen', () => {
  assert.deepEqual(freigabe([5], [], []), [false, true, true])
  assert.deepEqual(freigabe([5], [0], []), [false, false, true])
  assert.deepEqual(freigabe([5], [0], [3]), [true, true, true])
})
test('Alte Spielstände und gelöschte Werte ausgleichen', () => {
  assert.deepEqual(freigabe([5, 25], [], []), [false, true, true])
  assert.deepEqual(freigabe([5, 25], [0], [3]), [false, true, true])
  assert.deepEqual(freigabe([5, null], [0], [3]), [true, true, true])
})
test('Solo und Spielende', () => {
  assert.deepEqual(freigabe([0]), [true])
  assert.deepEqual(freigabe(Array(kategorien.length).fill(0)), [false])
})

const { nächsterZug } = require('./scores')
test('Zugfolge überspringt belegte Spalten und läuft im Kreis', () => {
  assert.equal(nächsterZug([false, true, true, true], 1), 1)
  assert.equal(nächsterZug([false, true, false, false], 3), 1)
  assert.equal(nächsterZug([true, true, true, true], 4), 0)
  assert.equal(nächsterZug([true], 1), 0)
  assert.equal(nächsterZug([false, false]), -1)
})

const { auswahlwerte } = require('./scores')
test('Alles außer der Chance lässt sich streichen', () => {
  const streichbar = kategorien.filter(kategorie => auswahlwerte(kategorie).at(-1) === 0).map(([name]) => name)
  assert.deepEqual(streichbar, kategorien.map(([name]) => name).filter(name => name !== 'Chance'))
})

const { bestimmeZug } = require('./scores')
test('Vor dem ersten Eintrag beginnt der Startspieler, danach gilt die Zugfolge', () => {
  const zug = (anzahlen, amZug, einstiege = [], start) => bestimmeZug(anzahlen.map(ausgefüllt => ({ ausgefüllt })), einstiege, amZug, start)
  assert.equal(zug([0, 0, 0], 2), 0)
  assert.equal(zug([0, 0, 0], 0, [], 2), 2)
  assert.equal(zug([0, 0, 1], 3, [], 2), 0)
  assert.equal(zug([1, 0, 0], 1), 1)
  assert.equal(zug([1, 1, 1], 3), 0)
  assert.equal(zug([1, 2, 2], 0), 0)
  assert.equal(zug([1, 1, 0], 2, [0, 0, 1]), 2)
  assert.equal(zug([13, 13], 1), -1)
})

const { startIndex, setzeStart, entferneSpieler } = require('./scores')
test('Startspieler setzen und beim Entfernen weitergeben', () => {
  const runde = start => {
    const liste = ['A', 'B', 'C'].map(name => ({ name }))
    setzeStart(liste, start)
    return liste
  }
  const nach = (start, j, begonnen) => {
    const rest = entferneSpieler(runde(start), j, begonnen)
    return rest[startIndex(rest)].name
  }
  assert.equal(startIndex([{}, {}]), 0)
  assert.equal(startIndex(runde(2)), 2)
  assert.deepEqual([nach(1, 0, false), nach(1, 2, true)], ['B', 'B'])
  assert.deepEqual([nach(0, 0, false), nach(1, 1, false), nach(2, 2, false)], ['B', 'C', 'A'])
  assert.deepEqual([nach(0, 0, true), nach(1, 1, true), nach(2, 2, true)], ['C', 'A', 'B'])
})

const { verschiebeSpalte, rotiereSpalten } = require('./scores')
test('Spalten drehen, ohne die Reihenfolge am Tisch zu ändern', () => {
  const liste = ['Maya', 'Max', 'Mira', 'Julius']
  assert.deepEqual(rotiereSpalten(liste, 1), ['Max', 'Mira', 'Julius', 'Maya'])
  assert.deepEqual(rotiereSpalten(liste, 0), liste)
})
test('Spalte mit Punkten und Farbe in beide Richtungen verschieben', () => {
  const maya = { name: 'Maya', punkte: [2], farbe: 'rot' }
  const liste = [maya, { name: 'Erich' }, { name: 'Mira' }]
  const neu = verschiebeSpalte(liste, 0, 2)
  assert.equal(neu[2], maya)
  assert.deepEqual(neu.map(s => s.name), ['Erich', 'Mira', 'Maya'])
  assert.deepEqual(verschiebeSpalte(neu, 2, 0), liste)
})

const { leseSpielstand } = require('./scores')
test('Spielstand lesen, auch ohne Farbe und Zug', () => {
  const scores = [3, 0, ...Array(11).fill(null)]
  const stand = leseSpielstand(JSON.stringify([{ name: 'Maya', scores }, { name: 'Mira', scores, farbe: '#29877b', amZug: true }]))
  assert.deepEqual(stand.spieler[0], { name: 'Maya', punkte: scores, farbe: undefined, einstieg: 0, beginnt: false })
  assert.equal(stand.spieler[1].farbe, '#29877b')
  assert.equal(stand.amZug, 1)
  assert.equal(leseSpielstand(JSON.stringify([{ name: 'Maya', scores }])).amZug, 0)
})
test('Beschädigte Spielstände ablehnen', () => {
  const mit = scores => JSON.stringify([{ name: 'Maya', scores }])
  const falscherWert = [7, ...Array(12).fill(null)]
  for (const text of [null, '', '{kaputt', '[]', '{}', '[null]', '[{"name":"Maya"}]', mit([3]), mit(falscherWert)])
    assert.equal(leseSpielstand(text), null)
})

const { rangliste } = require('./scores')
test('Rangliste mit Gleichstand, bestem Wurf und Bonus', () => {
  const spieler = (name, ...punkte) => ({ name, punkte: [...punkte, ...Array(13 - punkte.length).fill(0)] })
  const liste = rangliste([
    spieler('Mira', 1),
    spieler('Maya', 3, 6, 9, 12, 15, 18),
    spieler('Erich', 0, 0, 0, 0, 0, 0, 0, 28, 0, 30, 40),
    spieler('Jo'),
  ])
  assert.deepEqual(liste.map(e => [e.spieler.name, e.rang, e.gesamt, e.besterWurf]), [
    ['Maya', 1, 98, 5],
    ['Erich', 1, 98, 10],
    ['Mira', 3, 1, 0],
    ['Jo', 4, 0, -1],
  ])
  assert.equal(liste[0].bonus, 35)
})

const { gespielteRunden, freierName } = require('./scores')
const mitEinträgen = (...anzahlen) => anzahlen.map(n => berechneSummen(Array.from({ length: 13 }, (_, i) => (i < n ? 0 : null))))
test('Späteinsteiger spielen mit, ohne andere zu sperren', () => {
  assert.equal(gespielteRunden(mitEinträgen(8, 7, 7)), 7)
  assert.deepEqual(rundenstand(mitEinträgen(7, 7, 0), [0, 0, 7]), [true, true, true])
  assert.deepEqual(rundenstand(mitEinträgen(8, 7, 1), [0, 0, 7]), [false, true, false])
})
test('Verpasste Felder werden am Ende nachgeholt', () => {
  assert.deepEqual(rundenstand(mitEinträgen(13, 13, 6), [0, 0, 7]), [false, false, true])
  assert.deepEqual(rundenstand(mitEinträgen(13, 13, 12), [0, 0, 7]), [false, false, true])
  assert.deepEqual(rundenstand(mitEinträgen(13, 13, 13), [0, 0, 7]), [false, false, false])
})
test('Einstiegsrunde lesen und ungültige Werte ignorieren', () => {
  const lese = einstieg => leseSpielstand(JSON.stringify([{ name: 'Jo', scores: Array(13).fill(null), einstieg }])).spieler[0].einstieg
  assert.deepEqual([7, undefined, -1, 1.5, 'x'].map(lese), [7, 0, 0, 0, 0])
})
test('Standardnamen sind eindeutig', () => {
  assert.equal(freierName(['Spieler 1', 'Spieler 2']), 'Spieler 3')
  assert.equal(freierName(['Spieler 2']), 'Spieler 3')
  assert.equal(freierName(['Maya']), 'Spieler 2')
})
