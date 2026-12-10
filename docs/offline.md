# Uso offline e sincronizzazione

## Eccezione allo stack comune
Lo stack standard non prevede il service worker. Spando deve funzionare senza rete (apertura dell'app, calendario,
stima, aggiunta e rimozione di giorni), quindi ha un'eccezione, con lo stesso schema di spesucce-fe:
- service worker generato nella build (`build/serviceWorker.ts`, `build/service-worker.js`) con la cache dell'app;
- dati e coda in localStorage, per utente (`spando.offline.<sub>.*`);
- modalità offline dell'ultimo utente che ha fatto l'accesso (i token restano in memoria e offline non si rinnovano).

## Flusso
1. Un tocco su un giorno si applica subito allo stato locale (`stores/cycle.ts`) e le modifiche (`ADD`/`REMOVE`) si
   accodano; giorni e coda si salvano in localStorage. Non si tenta il backend: vale anche con la rete presente.
2. Con rete e sessione attiva (`offline/useOfflineSync.ts`: all'avvio, al ritorno della rete, dopo l'accesso) la coda
   si invia con `POST /days/changes` (in ordine, atomica, idempotente; per ogni giorno conta l'ultima modifica).
3. La risposta contiene i giorni del backend: diventano lo stato locale, con sopra le modifiche fatte durante l'invio.
   Con la coda vuota si rilegge `GET /days`.
4. Errore di rete: la coda resta e l'app si considera offline. Rifiuto del server (4xx/5xx): la coda resta e la home
   mostra un avviso.

## Stato della rete
`offline/network.ts`: parte da `navigator.onLine`, segue gli eventi `online`/`offline` e si corregge con gli errori di
rete (`TypeError` di `fetch`). Il banner (`OfflineBanner`) avvisa quando si è offline e quante modifiche attendono; con
la rete ma senza sessione chiede di accedere.

## Logout
Il dispositivo dimentica utente, giorni e coda (`session.forget()`): le modifiche non inviate si perdono.

## Limiti noti
- Su più dispositivi vince l'ultima sincronizzazione per ogni giorno.
- Se localStorage non è disponibile l'app funziona solo online.
