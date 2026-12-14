# Tema chiaro e scuro

L'app segue il tema del sistema operativo (`colorMode: true` in `vite.config.ts`). Nuxt UI mette la classe `dark` su
`<html>`; la preferenza sta in localStorage (`vueuse-color-scheme`, valore `auto` = sistema).

- `public/color-mode.js`, caricato da `index.html` prima dell'app, applica la stessa regola per evitare il lampo di tema
  chiaro all'avvio. È uno script esterno e non inline perché il CSP ha `script-src 'self'`; finisce nella precache del
  service worker come ogni file di `public/`.
- `main.css`: `html.dark { color-scheme: dark }` (controlli nativi e barre di scorrimento) e `background: var(--ui-bg)`
  su `body`.
- `index.html`: due `theme-color`, per il tema chiaro (rosa dell'app) e per quello scuro.
- **Colori solo dal tema**: variabili `--ui-*` di Nuxt UI (`--ui-bg`, `--ui-text`, `--ui-border`, ...) o colori semantici
  (`primary`, `neutral`), mai valori fissi; fanno eccezione le ombre.
