# Logica del ciclo e stima

Il backend conserva solo i giorni registrati (date, senza ora). Il resto si calcola in `src/cycle/`, in funzioni pure,
con la stessa formula della v1 (`cosucce`).

- **Periodi** (`groupPeriods`): giorni ordinati, senza doppioni, con i consecutivi uniti in `{from, to}`.
- **Durata del ciclo** (`cycleLength`): con al più un periodo 28; altrimenti, sugli ultimi 5 periodi, la media intera
  (troncata) delle distanze tra gli inizi consecutivi.
- **Durata del periodo** (`activeLength`): con al più un periodo 5; altrimenti, sugli ultimi 5, la media intera
  (troncata) delle lunghezze.
- **Stima** (`estimate`): vuota senza periodi; altrimenti 60 occorrenze a partire dall'ultimo inizio registrato,
  ciascuna `ciclo` giorni dopo la precedente.
- **Tocco su un giorno** (`toggleDay`): se è registrato si toglie solo quello; altrimenti si aggiunge e, se nessun
  giorno registrato dista meno di 5 giorni (esattamente 5 non conta come vicino), si aggiungono anche i 4 successivi.

Le date sono stringhe `YYYY-MM-DD`; i calcoli passano da UTC e sono esatti anche nei giorni del cambio d'ora.
