import { api } from '@/apiClient'
import type { DayChange } from '@/cycle/types'

interface DaysResponse {
  days: string[]
}

/** Giorni registrati dell'utente, in ordine cronologico. */
export async function fetchDays(): Promise<string[]> {
  return (await api.json<DaysResponse>('/days')).days
}

/** Invia le modifiche accodate (in ordine, atomiche, idempotenti) e restituisce i giorni risultanti. */
export async function sendChanges(operations: DayChange[]): Promise<string[]> {
  const response = await api.json<DaysResponse>('/days/changes', {
    method: 'POST',
    body: { operations },
  })
  return response.days
}
