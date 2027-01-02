const test = require('node:test')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { existsSync, readFileSync } = require('node:fs')
const path = require('node:path')
const lies = name => readFileSync(path.join(__dirname, name), 'utf8')
const liste = lies('sw.js').match(/const dateien = \[([^\]]*)\]/)[1]
const dateien = [...liste.matchAll(/'([^']+)'/g)].map(([, name]) => name)

test('Alle Dateien der Seite liegen für den Start ohne Netz bereit', () => {
  for (const name of dateien) assert.ok(existsSync(path.join(__dirname, name)), name + ' fehlt')
  const gebraucht = [
    ...[...lies('index.html').matchAll(/<(?:link|script)[^>]* (?:href|src)="([^"]+)"/g)].map(([, name]) => name),
    ...[...(lies('style.css') + lies('bauhaus.css')).matchAll(/url\((fonts[^)]+)\)/g)].map(([, name]) => name),
    ...JSON.parse(lies('manifest.webmanifest')).icons.map(({ src }) => src),
  ]
  assert.ok(gebraucht.length > 8)
  assert.deepEqual(gebraucht.filter(name => !dateien.includes(name)), [])
})

test('Die Version passt zum Inhalt der Dateien', () => {
  const hash = createHash('sha256')
  for (const name of dateien.filter(name => name !== './')) hash.update(readFileSync(path.join(__dirname, name), 'latin1').replaceAll('\r\n', '\n'), 'latin1')
  const erwartet = hash.digest('hex').slice(0, 10)
  const [, version] = lies('sw.js').match(/const version = '([^']*)'/)
  assert.equal(version, erwartet, `Dateien geändert: in sw.js const version = '${erwartet}' eintragen`)
})
