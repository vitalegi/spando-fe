import type { DayChange } from './types'

/** Applica le modifiche, in ordine, a un elenco di giorni; restituisce l'elenco ordinato e senza doppioni. */
export function applyChanges(days: readonly string[], changes: readonly DayChange[]): string[] {
  const set = new Set(days)
  for (const change of changes) {
    if (change.type === 'ADD') set.add(change.date)
    else set.delete(change.date)
  }
  return [...set].sort()
}

/** Compatta una coda: per ogni giorno conta solo l'ultima modifica (come il backend), nell'ordine di arrivo. */
export function compactChanges(changes: readonly DayChange[]): DayChange[] {
  const last = new Map<string, DayChange>()
  for (const change of changes) {
    last.delete(change.date)
    last.set(change.date, change)
  }
  return [...last.values()]
}
