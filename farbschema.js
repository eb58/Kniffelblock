// Läuft im Kopf der Seite, damit das gewählte Farbschema schon beim ersten Zeichnen gilt.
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
dunklesGerät.addEventListener('change', zeigeFarbschema)
zeigeFarbschema()
