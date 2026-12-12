<script setup lang="ts">
import OfflineBanner from '@/components/offline/OfflineBanner.vue'
import { useOfflineSync } from '@/offline/useOfflineSync'
import { useAuthStore } from '@/stores/auth'
import { useCycleStore } from '@/stores/cycle'
import { useSessionStore } from '@/stores/session'

const auth = useAuthStore()
const session = useSessionStore()
const cycle = useCycleStore()

// Giorni e coda dell'ultimo utente sono subito disponibili (anche offline); poi la sincronizzazione li allinea
cycle.restore()
useOfflineSync()

/** Logout: il dispositivo dimentica utente, giorni e coda. */
async function logout() {
  await auth.logout()
  session.forget()
  cycle.reset()
}
</script>

<template>
  <UApp>
    <OfflineBanner />
    <header class="bar">
      <RouterLink to="/" class="brand" data-testid="brand">Spando</RouterLink>
      <UButton
        v-if="auth.isAuthenticated"
        icon="i-lucide-log-out"
        variant="ghost"
        aria-label="Esci"
        data-testid="logout"
        @click="logout"
      />
    </header>
    <main>
      <RouterView />
    </main>
  </UApp>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem max(1rem, env(safe-area-inset-left));
  padding-top: max(0.5rem, env(safe-area-inset-top));
  border-bottom: 1px solid var(--ui-border);
}

.brand {
  font-weight: 700;
  color: var(--ui-primary);
  text-decoration: none;
}
</style>
