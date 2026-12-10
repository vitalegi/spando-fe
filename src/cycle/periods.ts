import { addDays } from './dates'
import type { Period } from './types'

/** Raggruppa i giorni registrati in periodi di giorni consecutivi, in ordine cronologico. */
export function groupPeriods(days: readonly string[]): Period[] {
  const periods: Period[] = []
  for (const day of [...new Set(days)].sort()) {
    const last = periods[periods.length - 1]
    if (last && addDays(last.to, 1) === day) {
      last.to = day
    } else {
      periods.push({ from: day, to: day })
    }
  }
  return periods
}
