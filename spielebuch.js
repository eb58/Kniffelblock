// Ein Spiel im Buch: { id, datum, spieler: [{ name, farbe, gesamt, kniffel }] }, datum als ISO-Text.
const istSpiel = spiel =>
  typeof spiel?.id === 'string' &&
  !Number.isNaN(Date.parse(spiel.datum)) &&
  Array.isArray(spiel.spieler) &&
  spiel.spieler.length > 0 &&
  spiel.spieler.every(
    s => typeof s?.name === 'string' && /^#[0-9a-f]{6}$/i.test(s.farbe) && Number.isInteger(s.gesamt) && s.gesamt >= 0 && typeof s.kniffel === 'boolean',
  )
// Unlesbare Einträge fallen weg. vollständig zeigt an, ob das passiert ist.
const leseBuch = text => {
  if (!text) return { buch: [], vollständig: true }
  try {
    const daten = JSON.parse(text)
    const buch = daten.filter(istSpiel)
    return { buch, vollständig: buch.length === daten.length }
  } catch {
    return { buch: [], vollständig: false }
  }
}
// Ein schon eingetragenes Spiel wird ersetzt und behält Platz und Datum.
const trageSpielEin = (buch, spiel) =>
  buch.some(s => s.id === spiel.id) ? buch.map(s => (s.id === spiel.id ? { ...spiel, datum: s.datum } : s)) : [...buch, spiel]
const streicheSpiel = (buch, id) => buch.filter(s => s.id !== id)

// Allein gibt es keinen Sieg. Bei Gleichstand gewinnen alle mit dem höchsten Ergebnis.
const siegerVon = ({ spieler }) => {
  const höchstes = Math.max(...spieler.map(s => s.gesamt))
  return spieler.length > 1 ? spieler.filter(s => s.gesamt === höchstes) : []
}
const abstandVon = ({ spieler }) => {
  const [erster, zweiter] = spieler.map(s => s.gesamt).sort((a, b) => b - a)
  return erster - zweiter
}
// Bei gleichen Werten bleibt der ältere Rekord stehen.
const werteBuchAus = buch => {
  const personen = new Map()
  let höchstes = null
  let knappster = null
  for (const spiel of buch) {
    const { datum } = spiel
    const sieger = siegerVon(spiel)
    for (const s of spiel.spieler) {
      const bisher = personen.get(s.name) ?? { siege: 0, kniffel: 0 }
      personen.set(s.name, {
        name: s.name,
        farbe: s.farbe,
        siege: bisher.siege + sieger.includes(s),
        kniffel: bisher.kniffel + s.kniffel,
      })
      if (!höchstes || s.gesamt > höchstes.wert) höchstes = { name: s.name, wert: s.gesamt, datum }
    }
    const abstand = abstandVon(spiel)
    if (sieger.length === 1 && (!knappster || abstand < knappster.wert)) knappster = { name: sieger[0].name, wert: abstand, datum }
  }
  const liste = [...personen.values()]
  const meiste = Math.max(0, ...liste.map(p => p.kniffel))
  return {
    siege: liste.filter(p => p.siege).sort((a, b) => b.siege - a.siege),
    höchstes,
    knappster,
    kniffel: meiste ? { name: liste.filter(p => p.kniffel === meiste).map(p => p.name).join(' & '), wert: meiste } : null,
  }
}
// Ein Rekord fällt nur, wenn frühere Spiele schon einen gesetzt haben.
const neueRekorde = (buch, id) => {
  const spiel = buch.find(s => s.id === id)
  if (!spiel) return { höchstes: false, knappster: false }
  const alt = werteBuchAus(streicheSpiel(buch, id))
  return {
    höchstes: !!alt.höchstes && Math.max(...spiel.spieler.map(s => s.gesamt)) > alt.höchstes.wert,
    knappster: !!alt.knappster && siegerVon(spiel).length === 1 && abstandVon(spiel) < alt.knappster.wert,
  }
}

const erstelleSicherung = buch => JSON.stringify({ art: 'kniffelblock-spielebuch', spiele: buch }, null, 1)
// Liefert null, wenn die Datei keine vollständig lesbare Sicherung ist.
const leseSicherung = text => {
  try {
    const { art, spiele } = JSON.parse(text)
    return art === 'kniffelblock-spielebuch' && Array.isArray(spiele) && spiele.every(istSpiel) ? spiele : null
  } catch {
    return null
  }
}
// Spiele, die schon im Buch stehen, bleiben unverändert.
const ergänzeBuch = (buch, spiele) => {
  const neu = new Map([...spiele, ...buch].map(spiel => [spiel.id, spiel]))
  return [...neu.values()].sort((a, b) => Date.parse(a.datum) - Date.parse(b.datum))
}

if (typeof module !== 'undefined') module.exports = { leseBuch, trageSpielEin, streicheSpiel, werteBuchAus, neueRekorde, erstelleSicherung, leseSicherung, ergänzeBuch }
