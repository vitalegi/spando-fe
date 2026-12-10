import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchDays, sendChanges } from '@/api/days'
import { applyChanges, compactChanges } from '@/cycle/apply'
import { estimate } from '@/cycle/estimate'
import { groupPeriods } from '@/cycle/periods'
import { toggleDay } from '@/cycle/toggle'
import type { DayChange } from '@/cycle/types'
import { isNetworkError, setOnline } from '@/offline/network'
import { readJson, userKey, writeJson } from '@/offline/storage'

/**
 * Giorni del ciclo dell'utente. Offline-first: le modifiche si applicano subito allo stato locale e si accodano; la
 * coda si invia al backend quando c'e' rete (`sync`) e lo stato locale diventa quello restituito dal backend, con
 * sopra le modifiche fatte nel frattempo. Giorni e coda restano in localStorage per l'uso offline.
 */
export const useCycleStore = defineStore('cycle', () => {
  const days = ref<string[]>([])
  const queue = ref<DayChange[]>([])
  const syncing = ref(false)
  const syncError = ref(false)
  const loaded = ref(false)

  const periods = computed(() => groupPeriods(days.value))
  const estimated = computed(() => estimate(periods.value))
  const pending = computed(() => queue.value.length)

  function persist() {
    const daysKey = userKey('days')
    const queueKey = userKey('queue')
    if (daysKey) writeJson(daysKey, days.value)
    if (queueKey) writeJson(queueKey, queue.value)
  }

  /** Carica da localStorage i giorni e la coda dell'ultimo utente (uso offline e primo disegno). */
  function restore() {
    const daysKey = userKey('days')
    const queueKey = userKey('queue')
    days.value = (daysKey && readJson<string[]>(daysKey)) || []
    queue.value = (queueKey && readJson<DayChange[]>(queueKey)) || []
  }

  /** Tocco su un giorno: registra o toglie (con la regola dei 5 giorni), poi accoda le modifiche. */
  function toggle(date: string) {
    const changes = toggleDay(days.value, date)
    days.value = applyChanges(days.value, changes)
    // durante un invio la coda non si compatta: le prime voci sono quelle in volo e si tolgono dalla testa
    const next = [...queue.value, ...changes]
    queue.value = syncing.value ? next : compactChanges(next)
    persist()
  }

  /** Invia la coda (o, se vuota, rilegge i giorni dal backend). Errori di rete: tutto resta in coda. */
  async function sync() {
    if (syncing.value) return
    syncing.value = true
    syncError.value = false
    const sent = queue.value.slice()
    try {
      const remote = sent.length > 0 ? await sendChanges(sent) : await fetchDays()
      setOnline(true)
      queue.value = queue.value.slice(sent.length)
      days.value = applyChanges(remote, queue.value)
      loaded.value = true
      persist()
    } catch (error) {
      if (isNetworkError(error)) setOnline(false)
      else syncError.value = true
    } finally {
      syncing.value = false
    }
  }

  function reset() {
    days.value = []
    queue.value = []
    loaded.value = false
    syncError.value = false
  }

  return {
    days,
    periods,
    estimated,
    pending,
    syncing,
    syncError,
    loaded,
    restore,
    toggle,
    sync,
    reset,
  }
})
