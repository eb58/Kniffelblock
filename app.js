const $ = id => document.getElementById(id)

const colors = ['#ed5939', '#29877b', '#e6a233', '#8672b5', '#4886bf']
// Ein Stil darf die gespeicherte Farbe durch einen eigenen Ton ersetzen.
const farbton = farbe => `var(--f-${farbe.slice(1).toLowerCase()},${farbe})`
const erstelleSpieler = (name, farbe, einstieg = 0) => ({ name, farbe, einstieg, punkte: Array(kategorien.length).fill(null) })
const key = 'kniffelblock.v1'
let spielerListe = [erstelleSpieler('Spieler 1', colors[0]), erstelleSpieler('Spieler 2', colors[1])]
let amZug = 0
// Das Speicherformat v1 verwendet weiterhin den Schlüssel „scores“.
let ladehinweis = ''
try {
  const text = localStorage.getItem(key)
  const stand = leseSpielstand(text)
  if (stand) {
    spielerListe = stand.spieler.map((spieler, j) => ({ ...spieler, farbe: spieler.farbe ?? colors[j % colors.length] }))
    amZug = stand.amZug
  } else if (text) {
    localStorage.setItem(key + '.defekt', text)
    ladehinweis = 'Der alte Spielstand war nicht lesbar. Eine Kopie ist gesichert.'
  }
} catch {}
const save = () => {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(
        spielerListe.map(({ name, punkte, farbe, einstieg, beginnt }, j) => ({ name, farbe, einstieg, beginnt, scores: punkte, amZug: j === amZug })),
      ),
    )
    $('save').textContent = '✓ Lokal gespeichert'
  } catch {
    $('save').textContent = 'Speichern nicht möglich. Bitte diese Seite geöffnet lassen.'
  }
}
const button = (label, action) => {
  const b = document.createElement('button')
  b.textContent = label
  b.onclick = action
  return b
}
const element = (tag, klasse, text = '') => {
  const el = document.createElement(tag)
  el.className = klasse
  el.textContent = text
  return el
}
// 0 steht für einen beliebigen Würfel ohne Augen.
const würfelbilder = [
  ...[1, 2, 3, 4, 5, 6].map(augen => [augen, 0, 0, 0, 0]),
  [4, 4, 4, 0, 0],
  [5, 5, 5, 5, 0],
  [3, 3, 3, 6, 6],
  [2, 3, 4, 5, 0],
  [2, 3, 4, 5, 6],
  [6, 6, 6, 6, 6],
  [0, 0, 0, 0, 0],
]
const augenpositionen = ['', '5', '19', '159', '1379', '13579', '134679']
const zeichneWürfel = augen => {
  const punkte = [...augenpositionen[augen]].map(
    pos => `<circle cx="${6 + ((pos - 1) % 3) * 6}" cy="${6 * Math.ceil(pos / 3)}" r="2.6"/>`,
  )
  return `<svg viewBox="0 0 24 24"${augen ? '' : ' class="beliebig"'}><rect x="1" y="1" width="22" height="22" rx="5"/>${punkte.join('')}</svg>`
}
const KNIFFEL = 11
const erstelleStempel = (text = '+35') => element('span', 'stempel', text)
$('auftritt').querySelector('.wurf').innerHTML = würfelbilder[KNIFFEL].map(zeichneWürfel).join('')
const strich = '<svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path d="M10 37C31 33 62 22 91 11"/></svg>'

const buchKey = 'kniffelblock.spielebuch'
const spielKey = 'kniffelblock.spiel'
// Kennung des laufenden Spiels. Leer, wenn es aus dem Spielebuch gelöscht wurde.
let spielId = null
const beginneSpiel = (id = new Date().toISOString()) => {
  spielId = id
  try {
    localStorage.setItem(spielKey, id)
  } catch {}
}
const ladeBuch = () => {
  try {
    const text = localStorage.getItem(buchKey)
    const { buch, vollständig } = leseBuch(text)
    if (!vollständig) localStorage.setItem(buchKey + '.defekt', text)
    return buch
  } catch {
    return []
  }
}
const stehtImBuch = () => ladeBuch().some(spiel => spiel.id === spielId)
const speichereBuch = buch => {
  try {
    localStorage.setItem(buchKey, JSON.stringify(buch))
  } catch {
    $('save').textContent = 'Das Spielebuch konnte nicht gespeichert werden.'
  }
}
// lief: ob das Spiel vor der Änderung noch lief. Umbenennen oder Dazukommen nach dem Ende ändert das Buch nicht.
const führeBuch = lief => {
  if (!spielId) return
  if (amZug < 0) {
    const spieler = spielerListe.map(({ name, farbe, punkte }) => ({
      name,
      farbe,
      gesamt: berechneSummen(punkte).gesamt,
      kniffel: punkte[KNIFFEL] > 0,
    }))
    speichereBuch(trageSpielEin(ladeBuch(), { id: spielId, datum: new Date().toISOString(), spieler }))
  } else if (!lief) speichereBuch(streicheSpiel(ladeBuch(), spielId))
}
const haken = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.5 5.5L20 6"/></svg>'

const öffneAuswahl = (spieler, i) => {
  const [name, werte, hinweis] = kategorien[i]
  $('title').textContent = name + ' · ' + spieler.name
  $('hint').textContent = hinweis
  const select = v => {
    const index = spielerListe.indexOf(spieler)
    const lief = amZug >= 0
    const hatteBonus = berechneSummen(spieler.punkte).bonus
    const kniffel = i === KNIFFEL && v && spieler.punkte[i] !== v && matchMedia('(prefers-reduced-motion:no-preference)').matches
    if (spieler.punkte[i] == null) amZug = index + 1
    if (v == null) amZug = index
    spieler.punkte[i] = v
    $('picker').close()
    render()
    führeBuch(lief)
    if (v != null) $('feld-' + i + '-' + index).classList.add('frisch')
    if (!hatteBonus) $('bonus-' + index)?.classList.add('gestempelt')
    if (kniffel) {
      $('auftritt').style.setProperty('--farbe', farbton(spieler.farbe))
      $('auftritt').hidden = false
      setTimeout(() => ($('auftritt').hidden = true), 2200)
    }
    if (lief && amZug < 0) setTimeout(öffneFinale, kniffel ? 2300 : 600)
  }
  $('options').replaceChildren(
    ...auswahlwerte(kategorien[i]).map(v => {
      const b = button(v === 0 ? 'Streichen' : v, () => select(v))
      b.classList.toggle('streichen', v === 0)
      if (v && werte.length === 1) {
        b.className = 'haken'
        b.innerHTML = haken
        b.setAttribute('aria-label', v + ' Punkte')
      }
      b.classList.toggle('selected', spieler.punkte[i] === v)
      return b
    }),
  )
  $('clear').disabled = spieler.punkte[i] == null
  $('clear').onclick = () => select(null)
  $('picker').showModal()
}
$('close').onclick = () => $('picker').close()
const nachfragen = (frage, folge, aktion, ausführen) => {
  const dialog = $('entscheidung')
  $('frage').textContent = frage
  $('folge').textContent = folge
  $('ausführen').textContent = aktion
  $('abbrechen').onclick = () => dialog.close()
  $('ausführen').onclick = () => {
    dialog.close()
    ausführen()
    render()
  }
  dialog.showModal()
}

const siegertext = liste => {
  const sieger = liste.filter(eintrag => eintrag.rang === 1).map(eintrag => eintrag.spieler.name)
  if (liste.length === 1) return sieger[0] + ' hat’s geschafft!'
  return sieger.join(' & ') + (sieger.length > 1 ? ' gewinnen!' : ' gewinnt!')
}
const wurfbild = (i, punkte) =>
  i < 6 ? Array.from({ length: 5 }, (_, k) => (k < punkte / (i + 1) ? i + 1 : 0)) : würfelbilder[i]
const öffneFinale = () => {
  if (amZug >= 0 || document.querySelector('dialog[open]')) return
  const liste = rangliste(spielerListe)
  const rekorde = neueRekorde(ladeBuch(), spielId)
  $('sieger').textContent = siegertext(liste)
  $('sieger').style.setProperty('--farbe', farbton(liste[0].spieler.farbe))
  $('finale').style.setProperty('--takt', Math.min(0.24, 1.2 / liste.length) + 's')
  $('finale').style.setProperty('--anzahl', liste.length)
  $('rangliste').replaceChildren(
    ...liste.map(({ spieler, rang, gesamt, bonus, besterWurf }, k) => {
      const zeile = element('li', rang === 1 ? 'tinte erster' : 'tinte')
      zeile.style.setProperty('--farbe', farbton(spieler.farbe))
      zeile.style.setProperty('--von-hinten', liste.length - 1 - k)
      const person = element('div', 'person')
      person.append(element('strong', '', spieler.name))
      if (bonus) person.append(erstelleStempel())
      const gefallen = rang > 1 ? [] : [rekorde.höchstes && 'höchstes Ergebnis', rekorde.knappster && 'knappster Sieg'].filter(Boolean)
      if (gefallen.length) {
        const stempel = erstelleStempel('Rekord!')
        stempel.classList.add('rekord')
        person.append(stempel, element('small', '', 'Neuer Rekord: ' + gefallen.join(' und ')))
      }
      if (besterWurf >= 0) {
        const punkte = spieler.punkte[besterWurf]
        const bild = element('span', 'wurf')
        bild.setAttribute('aria-hidden', 'true')
        bild.innerHTML = wurfbild(besterWurf, punkte).map(zeichneWürfel).join('')
        person.append(element('small', '', 'Bester Wurf: ' + kategorien[besterWurf][0] + ' · ' + punkte), bild)
      }
      zeile.append(element('span', 'rang', rang + '.'), person, element('b', '', gesamt))
      return zeile
    }),
  )
  $('finale').showModal()
}
$('siegerblatt').onclick = öffneFinale
$('finaleschließen').onclick = () => $('finale').close()
$('nochmal').onclick = () => {
  $('finale').close()
  // Steht das Spiel im Spielebuch, geht nichts verloren.
  if (!stehtImBuch()) return $('reset').click()
  starteNeuesSpiel()
  render()
}

// Je fünf Siege ein Bündel, der fünfte Strich geht quer.
const zeichneStriche = anzahl =>
  Array.from({ length: Math.ceil(anzahl / 5) }, (_, k) => {
    const striche = ['M5 4L4 25', 'M12 3L12 24', 'M19 5L18 26', 'M26 3L26 24', 'M1 21L31 8'].slice(0, anzahl - k * 5)
    return `<svg viewBox="0 0 32 28" aria-hidden="true"><path d="${striche.join('')}"/></svg>`
  }).join('')
const formatiereDatum = text => {
  const datum = new Date(text)
  const jahr = datum.getFullYear() === new Date().getFullYear() ? undefined : 'numeric'
  return datum.toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: jahr })
}
const zahl = (n, einzahl, mehrzahl) => n + ' ' + (n === 1 ? einzahl : mehrzahl)
const zeichneBuch = () => {
  const buch = ladeBuch()
  $('buchsichern').disabled = !buch.length
  const { siege, höchstes, knappster, kniffel } = werteBuchAus(buch)
  $('spielezahl').textContent = buch.length ? zahl(buch.length, 'Spiel', 'Spiele') : ''
  if (!buch.length) return $('seiten').replaceChildren(element('p', 'leer', 'Noch leer. Das erste fertige Spiel steht hier von selbst.'))
  const strichliste = element('ul', 'strichliste')
  strichliste.append(
    ...siege.map(({ name, farbe, siege }) => {
      const zeile = element('li', 'tinte')
      zeile.style.setProperty('--farbe', farbton(farbe))
      const striche = element('span', 'striche')
      striche.innerHTML = zeichneStriche(siege)
      zeile.append(element('strong', '', name), striche, element('small', '', zahl(siege, 'Sieg', 'Siege')))
      return zeile
    }),
  )
  const rekordliste = element('dl', 'rekordliste')
  const rekord = (titel, eintrag, vorsatz = '') => {
    if (!eintrag) return
    const wert = element('dd', '')
    wert.append(element('span', '', eintrag.name), element('b', '', vorsatz + eintrag.wert))
    if (eintrag.datum) wert.append(element('small', '', formatiereDatum(eintrag.datum)))
    rekordliste.append(element('dt', '', titel), wert)
  }
  rekord('Höchstes Ergebnis', höchstes)
  rekord('Knappster Sieg', knappster, '+')
  rekord('Meiste Kniffel', kniffel)
  const spiele = element('ol', 'spiele')
  spiele.append(
    ...buch.toReversed().map(({ id, datum, spieler }) => {
      const zeile = element('li', '')
      const ergebnisse = element('div', 'ergebnisse')
      ergebnisse.append(
        ...spieler.toSorted((a, b) => b.gesamt - a.gesamt).map(({ name, farbe, gesamt }) => {
          const person = element('span', 'tinte', name + ' ' + gesamt)
          person.style.setProperty('--farbe', farbton(farbe))
          return person
        }),
      )
      const löschen = button('×', () =>
        nachfragen('Spiel löschen?', 'Das Spiel vom ' + formatiereDatum(datum) + ' verschwindet aus dem Spielebuch und zählt nicht mehr mit.', 'Löschen', () => {
          speichereBuch(streicheSpiel(ladeBuch(), id))
          if (id === spielId) beginneSpiel('')
          zeichneBuch()
          $('seiten').focus()
        }),
      )
      löschen.setAttribute('aria-label', 'Spiel vom ' + formatiereDatum(datum) + ' löschen')
      zeile.append(element('time', '', formatiereDatum(datum)), ergebnisse, löschen)
      return zeile
    }),
  )
  $('seiten').replaceChildren(strichliste, rekordliste, spiele)
}
const öffneBuch = () => {
  zeichneBuch()
  $('buchmeldung').textContent = ''
  $('buch').showModal()
  $('seiten').scrollTop = 0
}
$('buchöffnen').onclick = öffneBuch
$('finalebuch').onclick = öffneBuch
// Auf Touchgeräten über das Teilen-Menü, sonst als Download.
$('buchsichern').onclick = async () => {
  const name = 'kniffelblock-spielebuch-' + new Date().toLocaleDateString('sv-SE') + '.json'
  const datei = new File([erstelleSicherung(ladeBuch())], name, { type: 'application/json' })
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [datei] })) {
    try {
      return await navigator.share({ files: [datei] })
    } catch (fehler) {
      if (fehler.name === 'AbortError') return
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(datei)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  $('buchmeldung').textContent = 'Gesichert als ' + name
}
$('buchladen').onclick = () => $('buchdatei').click()
$('buchdatei').onchange = async () => {
  const [datei] = $('buchdatei').files
  if (!datei) return
  const spiele = leseSicherung(await datei.text().catch(() => ''))
  $('buchdatei').value = ''
  if (!spiele) return ($('buchmeldung').textContent = 'Diese Datei ist keine lesbare Sicherung des Spielebuchs.')
  const vorher = ladeBuch()
  speichereBuch(ergänzeBuch(vorher, spiele))
  const anzahl = ladeBuch().length - vorher.length
  zeichneBuch()
  $('buchmeldung').textContent = anzahl ? zahl(anzahl, 'Spiel', 'Spiele') + ' ergänzt.' : 'Kein neues Spiel in der Sicherung.'
}
$('buchschließen').onclick = () => $('buch').close()

const umsortieren = (von, nach) => {
  if (von === nach) return
  const aktiv = spielerListe[amZug]
  spielerListe = verschiebeSpalte(spielerListe, von, nach)
  amZug = spielerListe.indexOf(aktiv)
  render()
}

const spaltenmenü = (spieler, j, tabelle) => {
  const dialog = $('spalte')
  const input = $('name')
  input.value = spieler.name
  input.oninput = () => {
    spieler.name = input.value.trim() || freierName(spielerListe.filter(s => s !== spieler).map(s => s.name))
    save()
  }
  input.onkeydown = e => {
    if (e.key !== 'Enter') return
    // Sonst löst dasselbe Enter den wieder fokussierten Namensknopf aus und öffnet die Maske erneut.
    e.preventDefault()
    dialog.close()
  }
  const verschieben = ziel => {
    dialog.close()
    umsortieren(j, ziel)
    tabelle.rows[0].cells[ziel + 1].querySelector('button').focus()
  }
  const { einstieg } = spieler
  $('einstieg').textContent = einstieg
    ? 'Ab Runde ' + (einstieg + 1) + ' dabei. ' + (einstieg === 1 ? 'Das verpasste Feld wird' : 'Die ' + einstieg + ' verpassten Felder werden') + ' am Ende nachgeholt.'
    : ''
  $('entfernen').disabled = spielerListe.length === 1
  $('links').disabled = j === 0
  $('rechts').disabled = j === spielerListe.length - 1
  $('links').onclick = () => verschieben(j - 1)
  $('rechts').onclick = () => verschieben(j + 1)
  $('entfernen').onclick = () => {
    dialog.close()
    nachfragen(
      spieler.name + ' entfernen?',
      'Alle Einträge von ' + spieler.name + ' gehen verloren. Die anderen spielen weiter.',
      'Entfernen',
      () => {
        const lief = amZug >= 0
        if (j < amZug) amZug--
        spielerListe = entferneSpieler(spielerListe, j, istBegonnen(spielerListe.map(s => berechneSummen(s.punkte))))
        render()
        if (lief && amZug < 0) führeBuch(lief)
      },
    )
  }
  dialog.showModal()
  input.select()
}
$('fertig').onclick = () => $('spalte').close()
$('spalte').onclose = () => render()

// Wer am Zug ist, wird wie mit dem Stift eingekreist.
const kreis = '<svg class="kreis" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path d="M62 4C34 -1 3 6 3 26C3 44 30 49 54 48C80 47 98 39 97 23C96 8 72 1 40 7"/></svg>'
const spaltenkopf = (cell, spieler, j) => {
  const tabelle = cell.closest('table')
  const griff = button(spieler.name, () => spaltenmenü(spieler, j, tabelle))
  griff.id = tabelle.id + '-name-' + j
  griff.title = spieler.name + ' – antippen zum Bearbeiten, ziehen zum Verschieben'
  griff.setAttribute('aria-label', spieler.name + ' bearbeiten')
  griff.setAttribute('aria-haspopup', 'dialog')
  griff.className = 'name'
  griff.draggable = true
  griff.ondragstart = event => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setDragImage(cell, cell.offsetWidth / 2, 20)
    tabelle.dataset.von = j
  }
  const aufräumen = () => {
    delete tabelle.dataset.von
    tabelle.querySelector('.ziel')?.classList.remove('ziel')
  }
  griff.ondragend = aufräumen
  cell.ondragover = event => {
    if (tabelle.dataset.von == null) return
    event.preventDefault()
    cell.classList.add('ziel')
  }
  cell.ondragleave = event => {
    if (!cell.contains(event.relatedTarget)) cell.classList.remove('ziel')
  }
  cell.ondrop = event => {
    if (tabelle.dataset.von == null) return
    event.preventDefault()
    const von = Number(tabelle.dataset.von)
    aufräumen()
    umsortieren(von, j)
  }
  cell.append(griff)
  if (j === amZug) {
    cell.insertAdjacentHTML('beforeend', kreis)
    cell.lastChild.style.setProperty('--zeichen', spieler.name.length)
  }
}

const render = () => {
  document.querySelector('main').style.setProperty('--spieler', spielerListe.length)
  let board = $('board')
  const fokus = document.activeElement?.id
  const summen = spielerListe.map(spieler => berechneSummen(spieler.punkte))
  board.replaceChildren()
  amZug = bestimmeZug(summen, spielerListe.map(spieler => spieler.einstieg), amZug, startIndex(spielerListe))
  document.querySelector('main').style.setProperty('--zug', amZug < 0 ? 'var(--akzent)' : farbton(spielerListe[amZug].farbe))
  save()
  const row = (label, style, fill) => {
    const tr = board.insertRow()
    tr.className = style
    const th = document.createElement('th')
    th.textContent = label
    tr.append(th)
    spielerListe.forEach((spieler, j) => {
      const cell = tr.insertCell()
      if (j === amZug) cell.classList.add('am-zug')
      cell.style.setProperty('--farbe', farbton(spieler.farbe))
      fill(cell, spieler, j)
    })
  }
  const zwischensumme = (label, prop) => {
    row(label, 'sum', (cell, spieler, j) => (cell.textContent = summen[j][prop]))
  }
  const names = label => {
    row(label, 'names', spaltenkopf)
  }
  names('Augen')
  kategorien.forEach(([name], i) => {
    row(name, 'score', (cell, spieler, j) => {
      const v = spieler.punkte[i]
      const b = button('', () => öffneAuswahl(spieler, i))
      if (v === 0) b.innerHTML = strich
      else if (v != null) {
        const zahl = document.createElement('span')
        zahl.textContent = v
        b.append(zahl)
      }
      b.id = 'feld-' + i + '-' + j
      b.style.setProperty('--neigung', ((i * 5 + j * 3) % 7) - 3 + 'deg')
      b.setAttribute('aria-label', spieler.name + ', ' + name + ', ' + (v === 0 ? 'gestrichen' : v ?? 'leer'))
      b.className = v == null ? 'empty' : v === 0 ? 'strike' : ''
      b.disabled = v == null && j !== amZug
      if (b.disabled) b.title = spielerListe[amZug].name + ' ist am Zug.'
      cell.append(b)
    })
    const th = board.rows[board.rows.length - 1].cells[0]
    const bild = document.createElement('span')
    bild.className = 'wurf'
    bild.setAttribute('aria-hidden', 'true')
    bild.innerHTML = würfelbilder[i].map(zeichneWürfel).join('')
    th.append(bild)
    if (i >= 8 && i <= 11) {
      const punktwert = document.createElement('small')
      punktwert.textContent = kategorien[i][1][0]
      th.append(punktwert)
    }
    if (i === 5) {
      zwischensumme('Summe oben', 'oben')
      row('Bonus ab 63', 'sum', (cell, spieler, j) => {
        if (summen[j].bonus) {
          const stempel = erstelleStempel()
          stempel.id = 'bonus-' + j
          return cell.append(stempel)
        }
        const fehlt = 63 - summen[j].oben
        const fertig = spieler.punkte.slice(0, 6).every(wert => wert != null)
        cell.classList.add('bonusstand')
        cell.textContent = fertig ? '0' : 'Noch ' + fehlt
        const meter = document.createElement('progress')
        meter.setAttribute('aria-label', 'Bonuspunkte sammeln · ' + spieler.name)
        meter.max = 63
        meter.value = summen[j].oben
        cell.append(meter)
      })
      board = $('lower')
      board.replaceChildren()
      names('Kombinationen')
    }
  })
  zwischensumme('Summe unten', 'unten')
  board = $('result')
  board.replaceChildren()
  row('Gesamt', 'total', (cell, spieler, j) => {
    const label = document.createElement('span')
    label.textContent = spieler.name
    cell.append(label, summen[j].gesamt)
  })
  updateStatus()
  if (fokus) $(fokus)?.focus({ preventScroll: true })
}
const updateStatus = () => {
  const summen = spielerListe.map(spieler => berechneSummen(spieler.punkte))
  const fortschritt = $('progress')
  fortschritt.max = kategorien.length * spielerListe.length
  fortschritt.value = summen.reduce((anzahl, stand) => anzahl + stand.ausgefüllt, 0)
  const status = $('status')
  const vorStart = !istBegonnen(summen)
  $('siegerblatt').hidden = amZug >= 0
  $('startwechsel').hidden = !vorStart || spielerListe.length < 2
  if (amZug < 0) {
    status.textContent = siegertext(rangliste(spielerListe))
    $('runde').textContent = 'Spielende'
  } else {
    const runde = summen[amZug].ausgefüllt + spielerListe[amZug].einstieg + 1
    status.textContent = spielerListe[amZug].name + (vorStart ? ' beginnt' : ' ist am Zug')
    $('runde').textContent = runde > kategorien.length ? 'Nachholen' : 'Runde ' + runde + ' / ' + kategorien.length
  }
}
// Gleich breite Tabellen scrollen gemeinsam, damit die Spalten übereinander bleiben.
const sheets = [...document.querySelectorAll('.sheet')]
for (const sheet of sheets) sheet.onscroll = () => {
  for (const andere of sheets) if (andere.scrollWidth === sheet.scrollWidth) andere.scrollLeft = sheet.scrollLeft
}
$('farbschema').onclick = wechsleFarbschema
$('stil').onclick = wechsleStil
zeigeStil()
$('add').onclick = () => {
  const frei = colors.find(farbe => !spielerListe.some(spieler => spieler.farbe === farbe))
  const farbe = frei ?? colors[spielerListe.length % colors.length]
  const runden = gespielteRunden(
    spielerListe.map(spieler => berechneSummen(spieler.punkte)),
    spielerListe.map(spieler => spieler.einstieg),
  )
  const einstieg = runden < kategorien.length ? runden : 0
  spielerListe.push(erstelleSpieler(freierName(spielerListe.map(spieler => spieler.name)), farbe, einstieg))
  render()
  document.querySelectorAll('.sheet').forEach(el => (el.scrollLeft = el.scrollWidth))
  $('board').querySelector('.names td:last-child button').click()
}
const starteNeuesSpiel = () => {
  // Nach einem fertigen Spiel beginnt die nächste Person, nach einem Abbruch noch einmal dieselbe.
  const start = startIndex(spielerListe) + (amZug < 0 || stehtImBuch())
  amZug = 0
  beginneSpiel()
  spielerListe = spielerListe.map(spieler => erstelleSpieler(spieler.name, spieler.farbe))
  setzeStart(spielerListe, start % spielerListe.length)
}
$('startwechsel').onclick = () => {
  spielerListe = rotiereSpalten(spielerListe, (startIndex(spielerListe) + 1) % spielerListe.length)
  setzeStart(spielerListe, 0)
  render()
}
$('reset').onclick = () => {
  nachfragen(
    'Neues Spiel starten?',
    'Alle Punkte werden gelöscht. Die Namen bleiben erhalten.',
    'Neu starten',
    starteNeuesSpiel,
  )
}
// Der Browser gibt die Sperre beim Verlassen der Seite frei. Manche erlauben sie erst nach einem Antippen.
let displaysperre = null
const haltDisplayWach = async () => {
  if (document.hidden || (displaysperre && !displaysperre.released)) return
  try {
    displaysperre = await navigator.wakeLock?.request('screen')
  } catch {}
}
document.addEventListener('visibilitychange', haltDisplayWach)
document.addEventListener('click', haltDisplayWach)
haltDisplayWach()
setzeStart(spielerListe, startIndex(spielerListe))
render()
try {
  spielId = localStorage.getItem(spielKey)
} catch {}
if (spielId === null) {
  beginneSpiel()
  if (amZug < 0) führeBuch(false)
}
if (ladehinweis) $('save').textContent = ladehinweis
// Als Datei geöffnet gibt es keinen Service Worker, dann liegt ohnehin alles auf dem Gerät.
// Beim Entwickeln auf dem eigenen Rechner würde er geänderte Dateien verdecken.
const { serviceWorker } = navigator
if (['localhost', '127.0.0.1'].includes(location.hostname)) serviceWorker?.getRegistration().then(r => r?.unregister()).catch(() => {})
else if (location.protocol.startsWith('http') && serviceWorker) {
  const warAktiv = !!serviceWorker.controller
  // Eine neue Fassung gilt sofort, außer jemand trägt gerade etwas ein. Dann gilt sie beim nächsten Öffnen.
  serviceWorker.addEventListener('controllerchange', () => {
    if (warAktiv && !document.querySelector('dialog[open]')) location.reload()
  })
  serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {})
}
// Vom Startbildschirm geöffnet darf der Browser die Daten nicht von selbst aufräumen.
if (matchMedia('(display-mode:standalone)').matches) navigator.storage?.persist?.().catch(() => {})
