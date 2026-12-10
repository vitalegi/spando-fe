# spando-fe

## Pacchetti `@vitalegi/*`

I pacchetti condivisi (vue-kit) arrivano da GitHub Packages. Il `.npmrc` del progetto indica solo il registry: il
token sta nella configurazione utente, perché pnpm 12 ignora le credenziali con variabili nei file versionati.

- PC: in `~/.npmrc` (Windows: `C:\Users\<utente>\.npmrc`) la riga
  `//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}`, con un token GitHub _classic_ con scope `read:packages`.
- CI: `actions/setup-node` con `registry-url: https://npm.pkg.github.com`, `scope: '@vitalegi'` e
  `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`, più `permissions: packages: read` nella workflow.

Dettagli nel README di `vitalegi/vue-kit`.

## Sviluppo

Vedi [`CLAUDE.md`](CLAUDE.md) per i comandi e [`docs/`](docs/README.md) per rotte, store e flusso offline.
