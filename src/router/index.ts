import { createRouter, createWebHistory, type RouterHistory } from 'vue-router'
import { installAuthGuard } from '@vitalegi/auth-cognito'
import HomeView from '../views/HomeView.vue'
import { useAuthStore } from '@/stores/auth'
import { useSessionStore } from '@/stores/session'

export function createAppRouter(
  history: RouterHistory = createWebHistory(import.meta.env.BASE_URL),
) {
  const router = createRouter({
    history,
    routes: [
      { path: '/', name: 'home', component: HomeView },
      { path: '/callback', name: 'callback', component: () => import('../views/CallbackView.vue') },
      {
        path: '/session-expired',
        name: 'session-expired',
        component: () => import('../views/SessionExpiredView.vue'),
      },
      {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: () => import('../views/NotFoundView.vue'),
      },
    ],
  })

  // Al primo ingresso ripristina la sessione dal cookie di refresh; senza rete vale la modalita' offline
  // dell'ultimo utente. La home mostra da sola l'accesso a chi non ha una sessione.
  installAuthGuard(router, () => {
    const auth = useAuthStore()
    const session = useSessionStore()
    return {
      get isAuthenticated() {
        return session.canUse
      },
      refresh: () => auth.refresh(),
    }
  })

  return router
}

const router = createAppRouter()

export default router
