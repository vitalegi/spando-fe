# spando-fe

Frontend di Spando (tracker del ciclo mestruale), PWA. Backend: `vitalegi/spando-be`.
Rifacimento del modulo `spando` di `vitalegi/cosucce` sullo stack standard. La **stima delle occorrenze si calcola qui**
(`src/cycle/`, stessa formula della v1) e funziona anche offline: il backend conserva solo i giorni registrati.

Documentazione: [`docs/`](docs/README.md) (rotte, store, flusso offline, rilascio).
La generalizzazione in "misure" (epic #1 del backend) è la **fase 2**; il lavoro attuale è l'epic #12 del backend.

## Stack
Stack standard del frontend in `vitalegi/platform-3` (`docs/frontend-stack.md`): sintesi operativa.
- Vue 3 `<script setup>` + TypeScript strict, Vite, pnpm, Pinia, Vue Router
- Nuxt UI v4 (modalità Vue) + Tailwind v4, icone Lucide incluse nella build (`i-lucide-*`)
- `@vitalegi/api-client` e `@vitalegi/auth-cognito` da GitHub Packages (token: vedi README)
- Vitest + test-utils + jsdom; ESLint + oxlint + Prettier + vue-tsc
- Codice per funzionalità: `cycle/` (logica pura), `stores/`, `api/`, `offline/`, `views/`, `components/`

<!-- standard:inizio — copia di platform-3/docs/claude-md-standard.md: modificare lì, non qui -->
## Regole comuni

**Richieste**
- Richieste non chiare: **fermarsi e chiedere prima di lavorare**, con una domanda breve e le opzioni, anche se una
  lettura sembra la più probabile. Sui dettagli con una scelta ovvia si procede e si dice quale scelta è stata fatta.
  Le attività automatiche (es. l'aggiornamento delle librerie) non hanno nessuno a cui chiedere: scelgono l'opzione
  più prudente e la segnalano nel riepilogo.

**Git**
- Prima di staccare un branch: `git fetch` e allineare a `origin/main`. Un branch già mergiato non si riusa: si riparte da `main`.
- Prima di aprire una PR: `git fetch` e controllare di essere allineati a `origin/main` (rebase o merge), poi rilanciare i controlli.
- Preferire **un solo argomento per PR**; la PR segue il template del repository. Il merge lo fa il proprietario.
- Messaggi di commit in inglese.

**Test**
- **TDD**: prima il test che fallisce, poi il codice.
- Un test verifica un **effetto** del codice (risposta, stato del database, calcolo, chiamata con parametri calcolati,
  gestione di un errore), con asserzioni sensate; mai solo i dati preparati dal test, mai scritto per alzare la coverage.
  Ogni test ha almeno un'asserzione.
- Mai saltare, disabilitare o mettere in quarantena un test per avere la CI verde: si corregge il test o il codice.
- Prima di ogni commit si eseguono i controlli locali del repository (comandi in questo file).

**Dipendenze, documentazione, segreti**
- Nuove librerie o estensioni: **chiedere prima** (licenza MIT o Apache-2.0, nessuna chiave di licenza).
- La documentazione di una funzionalità va nello stesso commit.
- Mai segreti nei file. Nei repository pubblici nessuna informazione sull'infrastruttura (host, domini, ID, percorsi).
- Date in UTC; gli orari dati al proprietario sono in Europe/Rome (con CET/CEST).
<!-- standard:fine -->

## Regole specifiche
- Test: `describe`/`it` con nomi `given … when … then …` e corpo diviso in `// given`, `// when`, `// then`.
- La logica del ciclo (`src/cycle/`) è pura (niente Vue, niente rete) e si testa senza montare componenti.
- Il frontend non conosce host o domini: Cognito si configura a runtime da `/api/auth/config` (vedi `docs/`).
- **Eccezione allo stack comune**: service worker generato nella build (`build/`) e dati in localStorage per l'uso
  offline, come spesucce-fe. Motivazione e limiti in `docs/offline.md`.
- Ogni funzionalità si documenta in `docs/` nello stesso commit.
- Branch principale: `main`. Ogni attività ha una issue; il commit che la completa termina con `Closes #<n>`.
- Comunicare con l'utente in italiano.

## Comandi
- `pnpm install`, `pnpm dev` (proxy `/api` verso `localhost:8080`), `pnpm build`
- Controlli prima di ogni commit: `pnpm exec oxlint . && pnpm exec eslint . && pnpm exec prettier --check --experimental-cli src/ && pnpm exec vitest run && pnpm build`
- Sviluppo con login simulato: `VITE_SANDBOX_USER=anna pnpm dev` insieme al backend in profilo `dev,sandbox`

## Deploy
Versione unica per backend e frontend (tag `vX.Y.Z` in entrambi, vedi `docs/release.md`).
