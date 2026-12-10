import { addDays, daysBetween } from './dates'
import type { DayChange } from './types'

/** Un giorno registrato a meno di questa distanza fa parte dello stesso periodo. */
const NEW_PERIOD_DISTANCE = 5
/** Giorni aggiunti dopo il primo di un nuovo periodo (in tutto cinque). */
const AUTO_DAYS = 4

/**
 * Cosa succede toccando un giorno (regola della v1):
 * - se e' registrato, si toglie solo quello;
 * - altrimenti si aggiunge e, se nessun giorno registrato e' a meno di 5 giorni (prima o dopo), e' l'inizio di un
 *   nuovo periodo e si aggiungono anche i 4 giorni successivi.
 * Restituisce le modifiche da applicare, nell'ordine.
 */
export function toggleDay(days: readonly string[], date: string): DayChange[] {
  if (days.includes(date)) return [{ type: 'REMOVE', date }]
  const newPeriod = days.every((day) => Math.abs(daysBetween(day, date)) >= NEW_PERIOD_DISTANCE)
  const changes: DayChange[] = [{ type: 'ADD', date }]
  if (newPeriod) {
    for (let i = 1; i <= AUTO_DAYS; i++) changes.push({ type: 'ADD', date: addDays(date, i) })
  }
  return changes
}
