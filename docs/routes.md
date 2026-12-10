# Rotte e viste

| Rotta | Vista | Note |
| --- | --- | --- |
| `/` | `HomeView` | Calendario del mese e prossimo inizio stimato; senza sessione offre l'accesso |
| `/callback` | `CallbackView` | Ritorno dalla Hosted UI di Cognito: scambia il codice e torna alla home |
| `/session-expired` | `SessionExpiredView` | Sessione scaduta: invito ad accedere di nuovo |
| `/:pathMatch(.*)*` | `NotFoundView` | Pagina non trovata |

Nessuna rotta ha `requiresAuth`: la home gestisce da sola l'assenza di sessione. La guard del kit ripristina la sessione
dal cookie di refresh al primo ingresso; senza rete vale la modalità offline dell'ultimo utente.

## Calendario

`MonthCalendar` mostra un mese con le settimane da lunedì (`it-IT`), una cella da almeno 44 px per giorno.
- tocco su un giorno: lo registra o lo toglie (regola in [cycle.md](cycle.md));
- giorno registrato: cerchio pieno con spunta; giorno stimato: contorno tratteggiato; oggi: grassetto e sottolineato.
  Lo stato è anche nell'`aria-label` e in `aria-pressed`, non solo nel colore.
