import { addDays, daysBetween } from './dates'
import type { Period } from './types'

/**
 * Stima delle prossime occorrenze: la stessa formula della v1 (cosucce), calcolata qui per funzionare anche offline.
 * - ciclo = media (intera) delle distanze tra gli inizi degli ultimi `MAX_PERIODS` periodi;
 * - durata = media (intera) delle lunghezze degli ultimi `MAX_PERIODS` periodi;
 * - con meno di due periodi si usano i valori di default;
 * - si proiettano `ESTIMATED_PERIODS` cicli a partire dall'ultimo inizio registrato.
 */
export const MAX_PERIODS = 5
export const DEFAULT_PERIOD = 28
export const DEFAULT_ACTIVE_PERIOD = 5
export const ESTIMATED_PERIODS = 12 * 5

function recent(periods: readonly Period[]): readonly Period[] {
  return periods.length > MAX_PERIODS ? periods.slice(periods.length - MAX_PERIODS) : periods
}

/** Durata media di un periodo, in giorni (estremi inclusi). */
export function activeLength(periods: readonly Period[]): number {
  if (periods.length <= 1) return DEFAULT_ACTIVE_PERIOD
  const used = recent(periods)
  const total = used.reduce((sum, period) => sum + daysBetween(period.from, period.to) + 1, 0)
  return Math.trunc(total / used.length)
}

/** Durata media di un ciclo, in giorni: distanza tra gli inizi di due periodi consecutivi. */
export function cycleLength(periods: readonly Period[]): number {
  if (periods.length <= 1) return DEFAULT_PERIOD
  const used = recent(periods)
  let total = 0
  for (let i = 1; i < used.length; i++) {
    total += daysBetween(used[i - 1]!.from, used[i]!.from)
  }
  return Math.trunc(total / (used.length - 1))
}

export function estimate(periods: readonly Period[]): Period[] {
  const last = periods[periods.length - 1]
  if (!last) return []
  const cycle = cycleLength(periods)
  const length = activeLength(periods)
  const estimates: Period[] = []
  let start = last.from
  for (let i = 0; i < ESTIMATED_PERIODS; i++) {
    start = addDays(start, cycle)
    estimates.push({ from: start, to: addDays(start, length - 1) })
  }
  return estimates
}
