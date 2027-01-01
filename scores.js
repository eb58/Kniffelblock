const range = (n, start = 1) => Array.from({ length: n }, (_, i) => start + i)
const kategorien = [
  ...['Einser', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'].map((name, i) => [
    name,
    range(5).map(k => k * (i + 1)),
    'Nur die passenden Augen zählen.',
  ]),
  ['Dreierpasch', range(26, 5), 'Mindestens drei gleiche Würfel. Alle Augen zählen.'],
  ['Viererpasch', range(26, 5), 'Mindestens vier gleiche Würfel. Alle Augen zählen.'],
  ['Full House', [25], 'Drei gleiche und zwei weitere gleiche Würfel.'],
  ['Kleine Straße', [30], 'Vier aufeinanderfolgende Zahlen.'],
  ['Große Straße', [40], 'Fünf aufeinanderfolgende Zahlen.'],
  ['Kniffel', [50], 'Fünf gleiche Würfel.'],
  ['Chance', range(26, 5), 'Alle Augen zählen.'],
]
const berechneSummen = punkte => {
  const sum = a => a.reduce((s, v) => s + (v ?? 0), 0)
  const oben = sum(punkte.slice(0, 6)),
    unten = sum(punkte.slice(6))
  const bonus = oben >= 63 ? 35 : 0
  return {
    oben,
    bonus,
    unten,
    gesamt: oben + bonus + unten,
    ausgefüllt: punkte.filter(v => v != null).length,
  }
}
const rundenstand = summen => {
  const minimum = Math.min(...summen.map(s => s.ausgefüllt))
  return summen.map(s => s.ausgefüllt === minimum && minimum < kategorien.length)
}

const nächsterZug = (offen, start = 0) => {
  for (let schritt = 0; schritt < offen.length; schritt++) {
    const index = (start + schritt) % offen.length
    if (offen[index]) return index
  }
  return -1
}

const verschiebeSpalte = (liste, von, nach) => {
  const neu = [...liste]
  const [spieler] = neu.splice(von, 1)
  neu.splice(nach, 0, spieler)
  return neu
}

if (typeof module !== 'undefined') module.exports = { kategorien, berechneSummen, rundenstand, nächsterZug, verschiebeSpalte }
