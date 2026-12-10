import { addDays } from './dates'
import type { Period } from './types'

/** Celle di un mese in settimane da lunedi' a domenica; `null` per i giorni fuori dal mese. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const pad = (n: number) => String(n).padStart(2, '0')
  const first = `${year}-${pad(month + 1)}-01`
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const weekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7 // 0 = lunedi'
  const cells: (string | null)[] = Array<string | null>(weekday).fill(null)
  for (let i = 0; i < daysInMonth; i++) cells.push(addDays(first, i))
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

/** Tutti i giorni coperti dai periodi, come insieme di date ISO. */
export function expandPeriods(periods: readonly Period[]): Set<string> {
  const days = new Set<string>()
  for (const period of periods) {
    for (let day = period.from; day <= period.to; day = addDays(day, 1)) days.add(day)
  }
  return days
}
