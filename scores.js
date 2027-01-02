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
// 0 steht für Streichen. Die Chance bringt immer Punkte und lässt sich nicht streichen.
const auswahlwerte = ([name, werte]) => (name === 'Chance' ? werte : [...werte, 0])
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
// Bei Gleichstand teilen sich alle den besseren Rang, danach wird übersprungen (1, 1, 3).
const rangliste = spielerListe => {
  const liste = spielerListe.map(spieler => {
    const höchster = Math.max(...spieler.punkte)
    return {
      spieler,
      ...berechneSummen(spieler.punkte),
      besterWurf: höchster > 0 ? spieler.punkte.indexOf(höchster) : -1,
    }
  })
  return liste
    .map(eintrag => ({ ...eintrag, rang: 1 + liste.filter(e => e.gesamt > eintrag.gesamt).length }))
    .sort((a, b) => a.rang - b.rang)
}
// einstiege: Anzahl der Runden, die jemand beim späteren Dazukommen verpasst hat.
// Liefert die Zahl der abgeschlossenen Runden. Wer fertig ist, hält niemanden mehr auf.
const gespielteRunden = (summen, einstiege = []) => {
  const offen = summen.map((s, j) => (s.ausgefüllt < kategorien.length ? s.ausgefüllt + (einstiege[j] ?? 0) : Infinity))
  return Math.min(...offen)
}
const rundenstand = (summen, einstiege = []) => {
  const runden = gespielteRunden(summen, einstiege)
  return summen.map((s, j) => s.ausgefüllt < kategorien.length && s.ausgefüllt + (einstiege[j] ?? 0) === runden)
}
const freierName = namen => {
  let nummer = namen.length + 1
  while (namen.includes('Spieler ' + nummer)) nummer++
  return 'Spieler ' + nummer
}

const nächsterZug = (offen, start = 0) => {
  for (let schritt = 0; schritt < offen.length; schritt++) {
    const index = (start + schritt) % offen.length
    if (offen[index]) return index
  }
  return -1
}

const istBegonnen = summen => summen.some(s => s.ausgefüllt > 0)
// Vor dem ersten Eintrag ist immer der Startspieler am Zug.
const bestimmeZug = (summen, einstiege, amZug, start = 0) =>
  nächsterZug(rundenstand(summen, einstiege), istBegonnen(summen) ? Math.max(0, amZug) : start)
// Ohne Angabe, wie in älteren Spielständen, beginnt die linke Spalte.
const startIndex = spielerListe => Math.max(0, spielerListe.findIndex(spieler => spieler.beginnt))
const setzeStart = (spielerListe, index) => spielerListe.forEach((spieler, j) => (spieler.beginnt = j === index))
// Geht der Startspieler vor dem Spiel, beginnt die nächste Person. Geht er später, ist sie im nächsten Spiel dran.
const entferneSpieler = (spielerListe, j, begonnen) => {
  const start = startIndex(spielerListe)
  const rest = spielerListe.filter((_, k) => k !== j)
  const neu = j < start || (j === start && begonnen) ? start - 1 : start
  setzeStart(rest, (neu + rest.length) % rest.length)
  return rest
}

const verschiebeSpalte = (liste, von, nach) => {
  const neu = [...liste]
  const [spieler] = neu.splice(von, 1)
  neu.splice(nach, 0, spieler)
  return neu
}
// Dreht die Reihe, bis die Spalte start links steht. Die Reihenfolge am Tisch bleibt gleich.
const rotiereSpalten = (liste, start) => [...liste.slice(start), ...liste.slice(0, start)]

// Liefert null, wenn der gespeicherte Text kein vollständiger Spielstand ist.
const leseSpielstand = text => {
  const gültig = (v, i) => v === null || v === 0 || kategorien[i][1].includes(v)
  try {
    const daten = JSON.parse(text)
    if (!Array.isArray(daten) || !daten.length) return null
    const spieler = daten.map(({ name, scores, farbe, einstieg, beginnt }) => {
      if (typeof name !== 'string' || scores.length !== kategorien.length || !scores.every(gültig)) throw new Error()
      return {
        name,
        punkte: scores,
        farbe: /^#[0-9a-f]{6}$/i.test(farbe) ? farbe : undefined,
        einstieg: Number.isInteger(einstieg) && einstieg > 0 ? einstieg : 0,
        beginnt: beginnt === true,
      }
    })
    return { spieler, amZug: Math.max(0, daten.findIndex(d => d.amZug)) }
  } catch {
    return null
  }
}

if (typeof module !== 'undefined') module.exports = { kategorien, auswahlwerte, berechneSummen, rangliste, gespielteRunden, rundenstand, freierName, nächsterZug, istBegonnen, bestimmeZug, startIndex, setzeStart, entferneSpieler, verschiebeSpalte, rotiereSpalten, leseSpielstand }
