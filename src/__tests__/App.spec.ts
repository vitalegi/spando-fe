import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { flushPromises, mount } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { createMemoryHistory, createRouter } from 'vue-router'
import { setOnline } from '@/offline/network'
import { useAuthStore } from '@/stores/auth'
import App from '../App.vue'

vi.mock('@/stores/auth', () => ({ useAuthStore: vi.fn<() => unknown>() }))
vi.mock('@/api/days', () => ({
  fetchDays: vi.fn<() => Promise<string[]>>(),
  sendChanges: vi.fn<(operations: unknown[]) => Promise<string[]>>(),
}))

beforeEach(() => {
  localStorage.clear()
  setOnline(true)
})

describe('App', () => {
  it('given any page when clicking the Spando title then it goes back to the home', async () => {
    // given
    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
      user: null,
      login: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof useAuthStore>)
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<p>home</p>' } },
        { path: '/callback', name: 'callback', component: { template: '<p>errore</p>' } },
      ],
    })
    await router.push('/callback')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [pinia, ui, router] } })
    // when
    await wrapper.get('[data-testid="brand"]').trigger('click')
    await flushPromises()
    // then
    expect(wrapper.get('[data-testid="brand"]').attributes('href')).toBe('/')
    expect(router.currentRoute.value.name).toBe('home')
  })
})
