<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const error = ref<string | null>(null)

onMounted(async () => {
  const code = route.query.code as string | undefined
  if (!code) {
    error.value = 'Codice di autorizzazione mancante'
    return
  }
  try {
    // lo state OAuth arriva dalla Hosted UI e viene verificato; restituisce la pagina da riaprire
    const redirect = await auth.handleCallback(code, route.query.state as string | null)
    auth.startProactiveRefresh()
    await router.replace(redirect ?? { name: 'home' })
  } catch {
    error.value = 'Accesso non riuscito, riprova'
  }
})
</script>

<template>
  <section class="centered" data-testid="callback-view">
    <div v-if="error" class="failed">
      <p role="alert">{{ error }}</p>
      <UButton
        label="Riprova: clicca qui per accedere di nuovo"
        icon="i-lucide-log-in"
        data-testid="retry-login"
        @click="auth.login()"
      />
      <RouterLink to="/" class="home-link" data-testid="back-home">Torna alla home</RouterLink>
    </div>
    <p v-else>Accesso in corso…</p>
  </section>
</template>

<style scoped>
.centered {
  display: flex;
  justify-content: center;
  padding-top: 4rem;
}

.failed {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
}

.home-link {
  color: var(--ui-primary);
  text-decoration: underline;
}
</style>
