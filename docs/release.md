# Rilascio

Versione unica per backend e frontend: il tag `vX.Y.Z` si crea in entrambi i repository (script
`deploy/script/bump-version.ps1` del backend o workflow *Bump version*). Il tag avvia la workflow di rilascio, che
costruisce l'immagine (nginx unprivileged, statici della build) e la pubblica su GHCR. Il dominio non è nell'immagine:
nginx lo riceve a runtime (`APP_DOMAIN`, template in `docker/nginx.conf.template`, CSP su una sola riga).
Dettagli dell'infrastruttura: repository privato `platform-3`.

Il token di GitHub Packages per installare i pacchetti `@vitalegi/*` entra nella build come secret BuildKit
(`github_packages_token`), mai come argomento.
