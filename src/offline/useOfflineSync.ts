import { watch } from 'vue'
import { online } from './network'
import { useAuthStore } from '@/stores/auth'
import { useCycleStore } from '@/stores/cycle'
import { useSessionStore } from '@/stores/session'

/**
 * Sincronizzazione delle modifiche offline, da usare una volta in App:
 * - quando torna la rete dopo la modalita' offline si rinnova la sessione dal cookie di refresh (se non si puo',
 *   il banner chiede di accedere);
 * - con rete e sessione attiva lo store del ciclo si allinea al backend (all'avvio, al ritorno della rete, dopo il
 *   login): invia la coda e rilegge i giorni.
 */
export function useOfflineSync() {
  const auth = useAuthStore()
  const cycle = useCycleStore()
  const session = useSessionStore()

  watch(online, (now, before) => {
    if (now && !before && !auth.isAuthenticated && session.remembered) void auth.refresh()
  })
  watch(
    [online, () => auth.isAuthenticated],
    () => {
      if (online.value && auth.isAuthenticated) void cycle.sync()
    },
    { immediate: true },
  )
}
