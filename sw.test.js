const test = require('node:test')
const assert = require('node:assert/strict')
const { existsSync, readFileSync } = require('node:fs')
const path = require('node:path')
const lies = name => readFileSync(path.join(__dirname, name), 'utf8')

test('Alle Dateien der Seite liegen für den Start ohne Netz bereit', () => {
  const liste = lies('sw.js').match(/const dateien = \[([^\]]*)\]/)[1]
  const dateien = [...liste.matchAll(/'([^']+)'/g)].map(([, name]) => name)
  for (const name of dateien) assert.ok(existsSync(path.join(__dirname, name)), name + ' fehlt')
  const gebraucht = [
    ...[...lies('index.html').matchAll(/<(?:link|script)[^>]* (?:href|src)="([^"]+)"/g)].map(([, name]) => name),
    ...[...lies('style.css').matchAll(/url\((fonts[^)]+)\)/g)].map(([, name]) => name),
    ...JSON.parse(lies('manifest.webmanifest')).icons.map(({ src }) => src),
  ]
  assert.ok(gebraucht.length > 8)
  assert.deepEqual(gebraucht.filter(name => !dateien.includes(name)), [])
})
