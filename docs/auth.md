# Autenticazione

Cognito (Hosted UI + PKCE) tramite `@vitalegi/auth-cognito`; login, refresh e logout sono del servizio condiviso `auth`
(`/api/auth/*`). I token restano in memoria, la sessione si ripristina dal cookie di refresh httpOnly.

Dominio e client id non stanno nell'immagine: `stores/auth.ts` li legge all'avvio da `GET /api/auth/config` e li tiene
in localStorage per l'avvio senza rete. In sviluppo valgono `VITE_COGNITO_DOMAIN` / `VITE_COGNITO_CLIENT_ID`
(vedi `.env.example`). Il redirect è `<origine>/callback`.

Login simulato: con `VITE_SANDBOX_USER` e il backend in profilo `dev,sandbox` le chiamate portano l'header
`X-Sandbox-User`. L'immagine di produzione fallisce la build se la variabile è valorizzata.
