// Läuft im Kopf der Seite, damit Farbschema und Stil schon beim ersten Zeichnen gelten.
const farbschemaKey = 'kniffelblock.farbschema'
const dunklesGerät = matchMedia('(prefers-color-scheme:dark)')
const geräteschema = () => (dunklesGerät.matches ? 'dark' : 'light')
// Ohne eigene Wahl gilt das Schema des Geräts.
let farbwahl = null
try {
  const text = localStorage.getItem(farbschemaKey)
  if (['dark', 'light'].includes(text)) farbwahl = text
} catch {}
const zeigeFarbschema = () => {
  const schema = farbwahl ?? geräteschema()
  document.documentElement.dataset.farbschema = schema
  const grund = getComputedStyle(document.documentElement).getPropertyValue('--grund').trim()
  document.querySelector('meta[name=theme-color]').content = grund
  const schalter = document.getElementById('farbschema')
  if (!schalter) return
  const label = schema === 'dark' ? 'Helles Farbschema einschalten' : 'Dunkles Farbschema einschalten'
  schalter.title = label
  schalter.setAttribute('aria-label', label)
}
const wechsleFarbschema = () => {
  const schema = document.documentElement.dataset.farbschema === 'dark' ? 'light' : 'dark'
  farbwahl = schema === geräteschema() ? null : schema
  try {
    if (farbwahl) localStorage.setItem(farbschemaKey, farbwahl)
    else localStorage.removeItem(farbschemaKey)
  } catch {}
  zeigeFarbschema()
}
const stilKey = 'kniffelblock.stil'
let stil = 'klassisch'
try {
  if (localStorage.getItem(stilKey) === 'bauhaus') stil = 'bauhaus'
} catch {}
const zeigeStil = () => {
  document.documentElement.dataset.stil = stil
  // Der Grundton hängt vom Stil ab.
  zeigeFarbschema()
  const schalter = document.getElementById('stil')
  if (!schalter) return
  const label = stil === 'bauhaus' ? 'Klassischen Stil einschalten' : 'Bauhaus-Stil einschalten'
  schalter.title = label
  schalter.setAttribute('aria-label', label)
}
const wechsleStil = () => {
  stil = stil === 'bauhaus' ? 'klassisch' : 'bauhaus'
  try {
    localStorage.setItem(stilKey, stil)
  } catch {}
  zeigeStil()
}
dunklesGerät.addEventListener('change', zeigeFarbschema)
zeigeStil()
