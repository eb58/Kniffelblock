// Browsertest der Oberfläche mit dem installierten Chrome oder Edge, gesteuert über das DevTools-Protokoll.
const { test, before, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { existsSync, mkdtempSync, readFileSync, rmSync } = require('node:fs')
const http = require('node:http')
const { tmpdir } = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { kategorien } = require('./scores')

const browserpfad = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(pfad => pfad && existsSync(pfad))
const skip = browserpfad ? false : 'Chrome oder Edge nicht gefunden, Pfad über CHROME_PATH angeben'
const seite = pathToFileURL(path.join(__dirname, 'index.html')).href
const CHANCE = kategorien.length - 1

let browser, profil, socket
let nummer = 0
const antworten = new Map()
const seitenfehler = []
let geladen = () => {}

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    antworten.set(++nummer, { resolve, reject })
    socket.send(JSON.stringify({ id: nummer, method, params }))
  })
const empfange = ({ data }) => {
  const { id, method, params, result, error } = JSON.parse(data)
  if (method === 'Page.loadEventFired') geladen()
  if (method === 'Runtime.exceptionThrown') seitenfehler.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text)
  if (!id) return
  const { resolve, reject } = antworten.get(id)
  antworten.delete(id)
  if (error) reject(new Error(error.message))
  else resolve(result)
}
// Führt die Funktion in der Seite aus. Argumente müssen sich als JSON darstellen lassen.
const inSeite = async (fn, ...args) => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    expression: `(${fn})(...${JSON.stringify(args)})`,
    returnByValue: true,
  })
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
  return result.value
}
const ladeSeite = async (url = seite) => {
  const fertig = new Promise(resolve => (geladen = resolve))
  await send('Page.navigate', { url })
  await fertig
}
const ladeSpielstand = async spieler => {
  await inSeite(text => localStorage.setItem('kniffelblock.v1', text), JSON.stringify(spieler))
  await ladeSeite()
}

const klick = id => inSeite(id => document.getElementById(id).click(), id)
const wähle = async (feld, spalte, label) => {
  await klick(`feld-${feld}-${spalte}`)
  await inSeite(label => [...document.querySelectorAll('#options button')].find(b => (b.ariaLabel ?? b.textContent) === label).click(), String(label))
}
const lösche = async (feld, spalte) => {
  await klick(`feld-${feld}-${spalte}`)
  await klick('clear')
}
const istOffen = id => inSeite(id => document.getElementById(id).open, id)
const stand = () =>
  inSeite(() => {
    const namen = [...document.querySelectorAll('#board .names button')].map(b => b.textContent)
    return {
      namen,
      status: document.getElementById('status').textContent,
      runde: document.getElementById('runde').textContent,
      gesamt: [...document.querySelectorAll('#result td')].map(td => Number(td.lastChild.textContent)),
      frei: namen.map((_, j) => document.querySelectorAll(`.score td:nth-child(${j + 2}) button.empty:not(:disabled)`).length),
    }
  })
const prüfe = async erwartet => {
  const ist = await stand()
  assert.deepEqual(Object.fromEntries(Object.keys(erwartet).map(k => [k, ist[k]])), erwartet)
}

before(async () => {
  if (skip) return
  profil = mkdtempSync(path.join(tmpdir(), 'kniffelblock-'))
  browser = spawn(browserpfad, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', 'about:blank'])
  const port = await new Promise((resolve, reject) => {
    let ausgabe = ''
    browser.stderr.on('data', text => {
      ausgabe += text
      const treffer = ausgabe.match(/ws:\/\/127\.0\.0\.1:(\d+)/)
      if (treffer) resolve(treffer[1])
    })
    browser.on('error', reject)
    browser.on('exit', () => reject(new Error('Browser beendet: ' + ausgabe)))
  })
  const ziel = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
  socket = new WebSocket(ziel.webSocketDebuggerUrl)
  socket.onmessage = empfange
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = () => reject(new Error('Keine Verbindung zum Browser'))
  })
  await send('Page.enable')
  await send('Runtime.enable')
}, { timeout: 30000 })

after(async () => {
  if (browser && browser.exitCode === null) {
    const beendet = new Promise(resolve => browser.once('exit', resolve))
    if (socket?.readyState === WebSocket.OPEN) send('Browser.close')
    else browser.kill()
    await beendet
  }
  socket?.close()
  // Unter Windows gibt der Browser sein Profil erst kurz nach dem Beenden frei.
  if (profil) rmSync(profil, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 })
}, { timeout: 15000 })

beforeEach(async () => {
  if (skip) return
  await ladeSeite()
  await inSeite(() => localStorage.clear())
  await ladeSeite()
  seitenfehler.length = 0
})

const browsertest = (name, ablauf) =>
  test(name, { skip, timeout: 20000 }, async () => {
    await ablauf()
    assert.deepEqual(seitenfehler, [])
  })

browsertest('Nur wer am Zug ist, kann eintragen, Korrigieren und Löschen gehen immer', async () => {
  await prüfe({ status: 'Spieler 1 beginnt', frei: [13, 0] })
  await wähle(0, 0, 3)
  await prüfe({ status: 'Spieler 2 ist am Zug', frei: [0, 13], gesamt: [3, 0] })
  await klick('feld-1-0')
  assert.equal(await istOffen('picker'), false)
  await wähle(0, 0, 4)
  await prüfe({ status: 'Spieler 2 ist am Zug', gesamt: [4, 0] })
  await wähle(8, 1, 'Streichen')
  await prüfe({ status: 'Spieler 1 ist am Zug', runde: 'Runde 2 / 13', frei: [12, 0], gesamt: [4, 0] })
  await lösche(8, 1)
  await prüfe({ status: 'Spieler 2 ist am Zug', runde: 'Runde 1 / 13', frei: [0, 13] })
})

browsertest('Spielstand übersteht das Neuladen', async () => {
  await wähle(CHANCE, 0, 22)
  await wähle(0, 1, 'Streichen')
  await wähle(11, 0, '50 Punkte')
  const vorher = await stand()
  await ladeSeite()
  assert.deepEqual(await stand(), vorher)
  await prüfe({ status: 'Spieler 2 ist am Zug', gesamt: [72, 0], frei: [0, 12] })
})

browsertest('Spieler verschieben, auch vor dem ersten Eintrag', async () => {
  await klick('board-name-1')
  await klick('links')
  await prüfe({ namen: ['Spieler 2', 'Spieler 1'], status: 'Spieler 1 beginnt', frei: [0, 13] })
  await wähle(0, 1, 3)
  await klick('board-name-0')
  await klick('rechts')
  await prüfe({ namen: ['Spieler 1', 'Spieler 2'], status: 'Spieler 2 ist am Zug', frei: [0, 13], gesamt: [3, 0] })
})

browsertest('Enter schließt die Namensmaske und übernimmt den Namen', async () => {
  // Wie beim echten Antippen hat der Namensknopf den Fokus und bekommt ihn beim Schließen zurück.
  await inSeite(() => document.getElementById('board-name-0').focus())
  await klick('board-name-0')
  await send('Input.insertText', { text: 'Julius' })
  const enter = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }
  await send('Input.dispatchKeyEvent', { type: 'keyDown', text: '\r', ...enter })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...enter })
  await new Promise(resolve => setTimeout(resolve, 300))
  assert.equal(await istOffen('spalte'), false)
  await prüfe({ namen: ['Julius', 'Spieler 2'] })
})

browsertest('Spieler mitten im Spiel dazunehmen und entfernen', async () => {
  await wähle(0, 0, 1)
  await wähle(0, 1, 2)
  await wähle(1, 0, 4)
  await klick('add')
  await klick('fertig')
  await prüfe({ namen: ['Spieler 1', 'Spieler 2', 'Spieler 3'], status: 'Spieler 2 ist am Zug', frei: [0, 12, 0] })
  await wähle(1, 1, 6)
  await prüfe({ status: 'Spieler 3 ist am Zug', runde: 'Runde 2 / 13', frei: [0, 0, 13] })
  await klick('board-name-0')
  await klick('entfernen')
  assert.equal(await istOffen('entscheidung'), true)
  await klick('ausführen')
  await prüfe({ namen: ['Spieler 2', 'Spieler 3'], status: 'Spieler 3 ist am Zug', gesamt: [8, 0], frei: [0, 13] })
})

browsertest('Nach dem letzten Eintrag öffnet sich das Siegerblatt, danach beginnt ein neues Spiel', async () => {
  const fastVoll = [...Array(CHANCE).fill(0), null]
  await ladeSpielstand([{ name: 'Maya', scores: fastVoll, amZug: true }, { name: 'Erich', scores: fastVoll }])
  await wähle(CHANCE, 0, 20)
  assert.equal(await istOffen('finale'), false)
  await wähle(CHANCE, 1, 25)
  await prüfe({ status: 'Erich gewinnt!', runde: 'Spielende', gesamt: [20, 25] })
  while (!(await istOffen('finale'))) await new Promise(resolve => setTimeout(resolve, 50))
  await klick('nochmal')
  assert.equal(await istOffen('entscheidung'), false)
  await prüfe({ namen: ['Maya', 'Erich'], status: 'Erich beginnt', gesamt: [0, 0], frei: [0, 13] })
})

browsertest('Farbschema folgt dem Gerät, bis man umschaltet', async () => {
  const gerät = value => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] })
  const schema = () =>
    inSeite(() => [document.documentElement.dataset.farbschema, localStorage.getItem('kniffelblock.farbschema'), getComputedStyle(document.documentElement).colorScheme])
  await gerät('light')
  await ladeSeite()
  assert.deepEqual(await schema(), ['light', null, 'light'])
  await klick('farbschema')
  await ladeSeite()
  assert.deepEqual(await schema(), ['dark', 'dark', 'dark'])
  await klick('farbschema')
  assert.deepEqual(await schema(), ['light', null, 'light'])
  await gerät('dark')
  await ladeSeite()
  assert.deepEqual(await schema(), ['dark', null, 'dark'])
})

browsertest('Bauhaus-Stil umschalten, die Wahl und die Spielerfarben bleiben gespeichert', async () => {
  const ansicht = () =>
    inSeite(() => [
      document.documentElement.dataset.stil,
      getComputedStyle(document.querySelector('#board .names td')).getPropertyValue('--farbe'),
      JSON.parse(localStorage.getItem('kniffelblock.v1'))[0].farbe,
    ])
  await inSeite(() => localStorage.setItem('kniffelblock.farbschema', 'light'))
  await ladeSeite()
  assert.deepEqual(await ansicht(), ['klassisch', '#ed5939', '#ed5939'])
  await klick('stil')
  assert.deepEqual(await ansicht(), ['bauhaus', '#c92e20', '#ed5939'])
  await ladeSeite()
  assert.deepEqual(await ansicht(), ['bauhaus', '#c92e20', '#ed5939'])
  await klick('stil')
  assert.deepEqual(await ansicht(), ['klassisch', '#ed5939', '#ed5939'])
})

browsertest('Fertige Spiele stehen im Spielebuch, samt Korrektur, Rekord und Löschen', async () => {
  const buch = () =>
    inSeite(() => JSON.parse(localStorage.getItem('kniffelblock.spielebuch') ?? '[]').map(s => s.spieler.map(p => p.name + ' ' + p.gesamt).join(', ')))
  const fastVoll = [...Array(CHANCE).fill(0), null]
  await ladeSpielstand([{ name: 'Maya', scores: fastVoll, amZug: true }, { name: 'Erich', scores: fastVoll }])
  await wähle(CHANCE, 0, 20)
  assert.deepEqual(await buch(), [])
  await wähle(CHANCE, 1, 25)
  assert.deepEqual(await buch(), ['Maya 20, Erich 25'])
  await wähle(CHANCE, 1, 24)
  await ladeSeite()
  await wähle(CHANCE, 0, 21)
  assert.deepEqual(await buch(), ['Maya 21, Erich 24'])
  await lösche(CHANCE, 0)
  assert.deepEqual(await buch(), [])
  await wähle(CHANCE, 0, 22)
  await klick('siegerblatt')
  assert.equal(await inSeite(() => document.querySelectorAll('.rekord').length), 0)
  await klick('nochmal')
  assert.equal(await istOffen('entscheidung'), false)
  await ladeSpielstand([{ name: 'Maya', scores: fastVoll, amZug: true }, { name: 'Erich', scores: fastVoll }])
  await wähle(CHANCE, 0, 30)
  await wähle(CHANCE, 1, 29)
  assert.deepEqual(await buch(), ['Maya 22, Erich 24', 'Maya 30, Erich 29'])
  while (!(await istOffen('finale'))) await new Promise(resolve => setTimeout(resolve, 50))
  assert.equal(await inSeite(() => document.querySelector('.rekord + small').textContent), 'Neuer Rekord: höchstes Ergebnis und knappster Sieg')
  await klick('finalebuch')
  assert.equal(await inSeite(() => document.getElementById('spielezahl').textContent), '2 Spiele')
  await inSeite(() => document.querySelector('.spiele button').click())
  await klick('ausführen')
  assert.deepEqual(await buch(), ['Maya 22, Erich 24'])
  assert.equal(await inSeite(() => document.querySelectorAll('.spiele li').length), 1)
  await ladeSeite()
  await wähle(CHANCE, 0, 28)
  assert.deepEqual(await buch(), ['Maya 22, Erich 24'])
})

browsertest('Endet das Spiel durch Entfernen, kommt es ins Spielebuch, spätere Änderungen an der Runde nicht', async () => {
  const namen = () => inSeite(() => JSON.parse(localStorage.getItem('kniffelblock.spielebuch') ?? '[]').map(s => s.spieler.map(p => p.name)))
  await ladeSpielstand([{ name: 'Maya', scores: Array(13).fill(0) }, { name: 'Jo', scores: Array(13).fill(null), amZug: true }])
  await klick('board-name-1')
  await klick('entfernen')
  await klick('ausführen')
  assert.deepEqual(await namen(), [['Maya']])
  await klick('add')
  await klick('fertig')
  assert.deepEqual(await namen(), [['Maya']])
})

browsertest('Spielebuch sichern und wieder laden', async () => {
  await ladeSpielstand([{ name: 'Maya', scores: [...Array(CHANCE).fill(0), null], amZug: true }])
  await wähle(CHANCE, 0, 20)
  await klick('buchöffnen')
  await inSeite(() => {
    HTMLAnchorElement.prototype.click = () => {}
    URL.createObjectURL = datei => ((globalThis.sicherung = datei), 'blob:test')
  })
  await klick('buchsichern')
  const meldung = () => inSeite(() => document.getElementById('buchmeldung').textContent)
  assert.match(await meldung(), /^Gesichert als kniffelblock-spielebuch-\d{4}-\d\d-\d\d\.json$/)
  await inSeite(() => document.querySelector('.spiele button').click())
  await klick('ausführen')
  const lade = async inhalt => {
    await inSeite(inhalt => {
      document.getElementById('buchmeldung').textContent = ''
      const auswahl = new DataTransfer()
      auswahl.items.add(inhalt ? new File([inhalt], 'x.json') : globalThis.sicherung)
      const input = document.getElementById('buchdatei')
      input.files = auswahl.files
      input.dispatchEvent(new Event('change'))
    }, inhalt)
    while (!(await meldung())) await new Promise(resolve => setTimeout(resolve, 20))
    return meldung()
  }
  const anzahl = () => inSeite(() => JSON.parse(localStorage.getItem('kniffelblock.spielebuch')).length)
  assert.equal(await anzahl(), 0)
  assert.equal(await lade('{"spiele":[]}'), 'Diese Datei ist keine lesbare Sicherung des Spielebuchs.')
  assert.equal(await lade(), '1 Spiel ergänzt.')
  assert.equal(await lade(), 'Kein neues Spiel in der Sicherung.')
  assert.equal(await anzahl(), 1)
})

browsertest('Startet nach dem ersten Besuch auch ohne Netz, eine neue Fassung kommt nur als Ganzes', async () => {
  const typen = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
  const verbindungen = new Set()
  let titel = 'Kniffelblock'
  let version = 'eins'
  let fehlend = ''
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html'
    const datei = path.join(__dirname, name)
    if (!existsSync(datei) || name === fehlend) return res.writeHead(404).end()
    const inhalt = readFileSync(datei)
    res.writeHead(200, { 'Content-Type': typen[path.extname(name)] ?? 'application/octet-stream', 'Cache-Control': 'max-age=600' })
    if (name === 'index.html') return res.end(inhalt.toString().replace('<title>Kniffelblock', '<title>' + titel))
    res.end(name === 'sw.js' ? inhalt.toString().replace(/const version = '[^']*'/, `const version = '${version}'`) : inhalt)
  })
  server.on('connection', s => verbindungen.add(s))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const url = `http://kniffel.localhost:${server.address().port}/`
  const stoppe = () => {
    for (const s of verbindungen) s.destroy()
    return new Promise(resolve => server.close(resolve))
  }
  try {
    await ladeSeite(url)
    while (!(await inSeite(() => !!navigator.serviceWorker.controller))) await new Promise(resolve => setTimeout(resolve, 50))
    const geladen = await inSeite(() => performance.getEntriesByType('resource').map(r => r.name))
    const warte = ms => new Promise(resolve => setTimeout(resolve, ms))
    const seitentitel = () => inSeite(() => document.title)
    // Ohne neue Version und bei unvollständiger Fassung bleibt alles beim Alten.
    titel = 'Neue Fassung'
    await ladeSeite(url)
    assert.equal(await seitentitel(), 'Kniffelblock')
    version = 'zwei'
    fehlend = 'scores.js'
    await ladeSeite(url)
    await warte(500)
    await ladeSeite(url)
    assert.equal(await seitentitel(), 'Kniffelblock')
    fehlend = ''
    await ladeSeite(url)
    while ((await seitentitel().catch(() => '')) !== 'Neue Fassung') await warte(50)
    await warte(200)
    assert.deepEqual(await send('Runtime.evaluate', { expression: 'caches.keys()', awaitPromise: true, returnByValue: true }).then(r => r.result.value), ['kniffelblock-zwei'])
    await stoppe()
    for (const ziel of [url, url + 'index.html?x=1']) {
      await ladeSeite(ziel)
      await prüfe({ status: 'Spieler 1 beginnt', frei: [13, 0] })
    }
    const fehlt = await send('Runtime.evaluate', {
      expression: `(async () => { const c = await caches.open('kniffelblock-zwei'); const f = []; for (const u of ${JSON.stringify(geladen)}) if (!u.endsWith('/sw.js') && !(await c.match(u, { ignoreSearch: true }))) f.push(u); return f })()`,
      awaitPromise: true,
      returnByValue: true,
    })
    assert.deepEqual(fehlt.result.value, [])
  } finally {
    if (server.listening) await stoppe()
  }
})

browsertest('Startspieler bestimmen, nach fertigem Spiel reihum wechseln', async () => {
  const wechselSichtbar = () => inSeite(() => !document.getElementById('startwechsel').hidden)
  const neuesSpiel = async () => {
    await klick('reset')
    await klick('ausführen')
  }
  await klick('startwechsel')
  await prüfe({ namen: ['Spieler 2', 'Spieler 1'], status: 'Spieler 2 beginnt', frei: [13, 0] })
  await ladeSeite()
  await prüfe({ namen: ['Spieler 2', 'Spieler 1'], status: 'Spieler 2 beginnt', frei: [13, 0] })
  await wähle(0, 0, 3)
  assert.equal(await wechselSichtbar(), false)
  await prüfe({ status: 'Spieler 1 ist am Zug', frei: [0, 13] })
  await neuesSpiel()
  await prüfe({ status: 'Spieler 2 beginnt', frei: [13, 0] })
  await klick('startwechsel')
  await prüfe({ namen: ['Spieler 1', 'Spieler 2'], status: 'Spieler 1 beginnt', frei: [13, 0] })
  await ladeSpielstand(['Maya', 'Erich', 'Jo'].map((name, j) => ({ name, scores: Array(13).fill(0), beginnt: j === 2 })))
  await neuesSpiel()
  await prüfe({ status: 'Maya beginnt', frei: [13, 0, 0] })
  await klick('board-name-0')
  await klick('entfernen')
  await klick('ausführen')
  await prüfe({ namen: ['Erich', 'Jo'], status: 'Erich beginnt' })
})
