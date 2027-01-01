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
