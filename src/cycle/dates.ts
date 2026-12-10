/**
 * Date come stringhe ISO `YYYY-MM-DD` (giorni di calendario, senza ora ne' fuso). I calcoli passano da UTC: sono
 * esatti anche nei giorni del cambio d'ora.
 */
const MS_PER_DAY = 86_400_000

function utc(iso: string): number {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

function fromUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

export function addDays(iso: string, days: number): string {
  return fromUtc(utc(iso) + days * MS_PER_DAY)
}

/** Giorni da `from` a `to`, con segno. */
export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / MS_PER_DAY)
}

/** Giorno di calendario locale di una Date (quello che l'utente vede sul telefono). */
export function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function today(now: Date = new Date()): string {
  return toIso(now)
}
