const $ = id => document.getElementById(id)

const colors = ['#ed5939', '#29877b', '#e6a233', '#8672b5', '#4886bf']
const erstelleSpieler = (name, farbe) => ({ name, farbe, punkte: Array(kategorien.length).fill(null) })
const key = 'kniffelblock.v1'
let spielerListe = [erstelleSpieler('Spieler 1', colors[0]), erstelleSpieler('Spieler 2', colors[1])]
let amZug = 0
// Das Speicherformat v1 verwendet weiterhin den Schlüssel „scores“.
try {
  const daten = JSON.parse(localStorage.getItem(key))
  if (daten?.length) {
    spielerListe = daten.map(({ name, scores, farbe }, j) => ({
      name, punkte: scores, farbe: farbe ?? colors[j % colors.length],
    }))
    amZug = Math.max(0, daten.findIndex(spieler => spieler.amZug))
  }
} catch {}
const save = () => {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(
        spielerListe.map(({ name, punkte, farbe }, j) => ({ name, farbe, scores: punkte, amZug: j === amZug })),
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
const öffneAuswahl = (spieler, i) => {
  const [name, werte, hinweis] = kategorien[i]
  $('title').textContent = name + ' · ' + spieler.name
  $('hint').textContent = hinweis
  const select = v => {
    const index = spielerListe.indexOf(spieler)
    if (spieler.punkte[i] == null) amZug = index + 1
    if (v == null) amZug = index
    spieler.punkte[i] = v
    $('picker').close()
    render()
  }
  $('options').replaceChildren(
    ...[0, ...werte].map(v => {
      const b = button(v === 0 ? 'Streichen' : v, () => select(v))
      if (spieler.punkte[i] === v) b.className = 'selected'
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

const umsortieren = (von, nach) => {
  if (von === nach) return
  const aktiv = spielerListe[amZug]
  spielerListe = verschiebeSpalte(spielerListe, von, nach)
  amZug = spielerListe.indexOf(aktiv)
  render()
}

const spaltenmenü = (spieler, j, tabelle) => {
  const dialog = $('spalte')
  $('spaltenname').textContent = spieler.name
  const verschieben = ziel => {
    dialog.close()
    umsortieren(j, ziel)
    tabelle.rows[0].cells[ziel + 1].querySelector('button').focus()
  }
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
        if (j < amZug) amZug--
        spielerListe.splice(j, 1)
      },
    )
  }
  dialog.showModal()
}
$('fertig').onclick = () => $('spalte').close()

const spaltengriff = (cell, spieler, j) => {
  const tabelle = cell.closest('table')
  const griff = button('', () => spaltenmenü(spieler, j, tabelle))
  griff.title = 'Zum Verschieben ziehen oder für Optionen antippen'
  griff.setAttribute('aria-label', 'Spalte ' + (j + 1) + ' verschieben oder entfernen')
  griff.setAttribute('aria-haspopup', 'dialog')
  griff.className = 'griff'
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
}

const render = () => {
  document.querySelector('main').style.setProperty('--spieler', spielerListe.length)
  let board = $('board')
  const summen = spielerListe.map(spieler => berechneSummen(spieler.punkte))
  board.replaceChildren()
  const darfEintragen = rundenstand(summen)
  amZug = nächsterZug(darfEintragen, Math.max(0, amZug))
  document.querySelector('main').style.setProperty('--zug', spielerListe[amZug]?.farbe || '#183d37')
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
      fill(cell, spieler, j)
    })
  }
  const zwischensumme = (label, prop) => {
    row(label, 'sum', (cell, spieler, j) => (cell.textContent = summen[j][prop]))
  }
  const names = label => {
    row(label, 'names', (cell, spieler, j) => {
      const input = document.createElement('input')
      input.value = spieler.name
      input.maxLength = 24
      input.setAttribute('aria-label', 'Name ' + (j + 1))
      input.oninput = () => {
        spieler.name = input.value.trim() || 'Spieler ' + (j + 1)
        save()
      }
      input.onkeydown = e => {
        if (e.key === 'Enter') input.blur()
      }
      input.onblur = () => {
        input.value = spieler.name
        document
          .querySelectorAll('.names input')
          .forEach((el, k) => (el.value = spielerListe[k % spielerListe.length].name))
        updateStatus()
      }
      cell.style.setProperty('--color', spieler.farbe)
      cell.append(input)
      if (spielerListe.length > 1) spaltengriff(cell, spieler, j)
    })
  }
  names('Augen')
  kategorien.forEach(([name], i) => {
    row(name, 'score', (cell, spieler, j) => {
      const v = spieler.punkte[i]
      const b = button(v === 0 ? '×' : v ?? '–', () => öffneAuswahl(spieler, i))
      b.setAttribute('aria-label', spieler.name + ', ' + name + ', ' + (v === 0 ? 'gestrichen' : v ?? 'leer'))
      b.className = v == null ? 'empty' : v === 0 ? 'strike' : ''
      b.disabled = v == null && !darfEintragen[j]
      if (b.disabled) b.title = 'Schon eingetragen – erst sind die anderen dran.'
      cell.append(b)
    })
    const th = board.rows[board.rows.length - 1].cells[0]
    const icon = document.createElement('span')
    icon.className = 'icon'
    if (i < 6) {
      for (const pos of ['5', '19', '159', '1379', '13579', '134679'][i]) {
        const dot = document.createElement('i')
        dot.style.gridArea = Math.ceil(pos / 3) + ' / ' + (((pos - 1) % 3) + 1)
        icon.append(dot)
      }
    } else {
      icon.classList.add('combo')
      icon.textContent = ['3×', '4×', '3+2', '↗4', '↗5', '★', '?'][i - 6]
    }
    th.prepend(icon)
    if (i >= 8 && i <= 11) {
      const punktwert = document.createElement('small')
      punktwert.textContent = kategorien[i][1][0]
      th.append(punktwert)
    }
    if (i === 5) {
      zwischensumme('Summe oben', 'oben')
      row('Bonus ab 63', 'sum', (cell, spieler, j) => {
        cell.textContent = summen[j].bonus ? '+35' : '–'
        const meter = document.createElement('progress')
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
}
const updateStatus = () => {
  const summen = spielerListe.map(spieler => berechneSummen(spieler.punkte))
  document
    .querySelectorAll('.total span')
    .forEach((el, j) => (el.textContent = spielerListe[j].name))
  const fortschritt = $('progress')
  fortschritt.max = kategorien.length * spielerListe.length
  fortschritt.value = summen.reduce((anzahl, stand) => anzahl + stand.ausgefüllt, 0)
  const status = $('status')
  if (fortschritt.value === fortschritt.max) {
    const höchstpunktzahl = Math.max(...summen.map(stand => stand.gesamt))
    const sieger = spielerListe.filter((_, j) => summen[j].gesamt === höchstpunktzahl)
    status.textContent =
      'Platz 1 · ' +
      sieger.map(spieler => spieler.name).join(' & ') +
      ' · ' +
      höchstpunktzahl +
      ' Punkte'
    $('runde').textContent = 'Spielende'
  } else {
    const runde = summen[amZug].ausgefüllt + 1
    status.textContent = spielerListe[amZug].name + ' ist am Zug'
    $('runde').textContent = 'Runde ' + runde + ' / ' + kategorien.length
  }
}
$('add').onclick = () => {
  const frei = colors.find(farbe => !spielerListe.some(spieler => spieler.farbe === farbe))
  const farbe = frei ?? colors[spielerListe.length % colors.length]
  spielerListe.push(erstelleSpieler('Spieler ' + (spielerListe.length + 1), farbe))
  render()
  const input = document.querySelector('.names td:last-child input')
  document.querySelectorAll('.sheet').forEach(el => (el.scrollLeft = el.scrollWidth))
  input.focus()
  input.select()
}
$('reset').onclick = () => {
  nachfragen(
    'Neue Runde starten?',
    'Alle Punkte werden gelöscht. Die Namen bleiben erhalten.',
    'Neu starten',
    () => {
      amZug = 0
      spielerListe = spielerListe.map(spieler => erstelleSpieler(spieler.name, spieler.farbe))
    },
  )
}
render()

