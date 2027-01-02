const test = require('node:test')
const assert = require('node:assert/strict')
const { leseBuch, trageSpielEin, streicheSpiel, werteBuchAus, neueRekorde, erstelleSicherung, leseSicherung, ergänzeBuch } = require('./spielebuch')

const spiel = (id, ergebnisse, kniffel = []) => ({
  id,
  datum: `2027-01-0${id}T20:00:00.000Z`,
  spieler: Object.entries(ergebnisse).map(([name, gesamt]) => ({ name, farbe: '#29877b', gesamt, kniffel: kniffel.includes(name) })),
})
const buch = [
  spiel('1', { Erich: 231, Mira: 230 }, ['Mira']),
  spiel('2', { Erich: 200, Mira: 312, Maya: 198 }, ['Mira', 'Maya']),
  spiel('3', { Erich: 250, Mira: 250 }),
  spiel('4', { Maya: 312 }, ['Maya']),
]

test('Siege, Rekorde und Kniffel auswerten', () => {
  const { siege, höchstes, knappster, kniffel } = werteBuchAus(buch)
  assert.deepEqual(siege.map(p => [p.name, p.siege]), [['Erich', 2], ['Mira', 2]])
  assert.deepEqual(höchstes, { name: 'Mira', wert: 312, datum: buch[1].datum })
  assert.deepEqual(knappster, { name: 'Erich', wert: 1, datum: buch[0].datum })
  assert.deepEqual(kniffel, { name: 'Mira & Maya', wert: 2 })
})
test('Leeres Buch und Spiele ohne Sieg und Kniffel', () => {
  assert.deepEqual(werteBuchAus([]), { siege: [], höchstes: null, knappster: null, kniffel: null })
  const solo = werteBuchAus([spiel('1', { Maya: 180 })])
  assert.deepEqual([solo.siege, solo.knappster, solo.kniffel, solo.höchstes.wert], [[], null, null, 180])
})
test('Spiel eintragen, bei Korrektur ersetzen und streichen', () => {
  const neu = trageSpielEin(buch, spiel('5', { Jo: 100 }))
  assert.equal(neu.length, 5)
  const korrigiert = trageSpielEin(buch, { ...spiel('2', { Mira: 300 }), datum: '2027-02-01T20:00:00.000Z' })
  assert.deepEqual(korrigiert.map(s => s.id), ['1', '2', '3', '4'])
  assert.equal(korrigiert[1].spieler[0].gesamt, 300)
  assert.equal(korrigiert[1].datum, buch[1].datum)
  assert.deepEqual(streicheSpiel(buch, '2').map(s => s.id), ['1', '3', '4'])
})
test('Rekorde fallen nur, wenn ein früherer Wert übertroffen wird', () => {
  const rekorde = (...spiele) => neueRekorde(spiele, spiele.at(-1).id)
  const erstes = spiel('1', { Erich: 210, Mira: 200 })
  assert.deepEqual(rekorde(erstes), { höchstes: false, knappster: false })
  assert.deepEqual(rekorde(erstes, spiel('2', { Erich: 211, Mira: 202 })), { höchstes: true, knappster: true })
  assert.deepEqual(rekorde(erstes, spiel('2', { Erich: 210, Mira: 200 })), { höchstes: false, knappster: false })
  assert.deepEqual(rekorde(erstes, spiel('2', { Erich: 200, Mira: 200 })), { höchstes: false, knappster: false })
  assert.deepEqual(rekorde(erstes, spiel('2', { Maya: 220 })), { höchstes: true, knappster: false })
  assert.deepEqual(neueRekorde([erstes], 'fehlt'), { höchstes: false, knappster: false })
})
test('Buch lesen und unlesbare Einträge melden', () => {
  assert.deepEqual(leseBuch(null), { buch: [], vollständig: true })
  assert.deepEqual(leseBuch(JSON.stringify(buch)), { buch, vollständig: true })
  for (const text of ['{kaputt', '{}', 'null']) assert.deepEqual(leseBuch(text), { buch: [], vollständig: false })
  const falsch = [null, {}, { ...buch[0], datum: 'x' }, { ...buch[0], spieler: [] }, { ...buch[0], spieler: [{ name: 'Jo', gesamt: '3' }] }]
  assert.deepEqual(leseBuch(JSON.stringify([...falsch, buch[0]])), { buch: [buch[0]], vollständig: false })
})
test('Sicherung lesen und fremde Dateien ablehnen', () => {
  assert.deepEqual(leseSicherung(erstelleSicherung(buch)), buch)
  assert.deepEqual(leseSicherung(erstelleSicherung([])), [])
  for (const text of ['', 'null', '{}', '[]', JSON.stringify({ spiele: buch }), erstelleSicherung([...buch, {}])]) assert.equal(leseSicherung(text), null)
})
test('Sicherung ergänzt das Buch nach Datum, ohne Spiele zu verdoppeln oder zu ändern', () => {
  const geändert = { ...spiel('2', { Mira: 1 }) }
  assert.deepEqual(ergänzeBuch([buch[1], buch[3]], [buch[0], geändert, buch[2]]), buch)
  assert.deepEqual(ergänzeBuch([], buch), buch)
  assert.deepEqual(ergänzeBuch(buch, []), buch)
})
