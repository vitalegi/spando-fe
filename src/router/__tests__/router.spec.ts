import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, type Router } from 'vue-router'
import { createAppRouter } from '../index'

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ isAuthenticated: false, refresh: async () => false }),
}))

describe('router', () => {
  let router: Router

  beforeEach(() => {
    setActivePinia(createPinia())
    router = createAppRouter(createMemoryHistory())
  })

  it('given the root path when navigating then the home route is resolved', async () => {
    // given / when
    await router.push('/')
    // then
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('given an unknown path when navigating then the not-found route is resolved', async () => {
    // given / when
    await router.push('/non-esiste')
    // then
    expect(router.currentRoute.value.name).toBe('not-found')
  })
})
