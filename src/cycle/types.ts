/** Periodo: giorni consecutivi registrati (o stimati), estremi inclusi, date ISO `YYYY-MM-DD`. */
export interface Period {
  from: string
  to: string
}

export type ChangeType = 'ADD' | 'REMOVE'

/** Modifica di un giorno, come si accoda offline e si invia al backend (`POST /days/changes`). */
export interface DayChange {
  type: ChangeType
  date: string
}
