import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { flushPromises, mount } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { createMemoryHistory, createRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import CallbackView from '../CallbackView.vue'

vi.mock('@/stores/auth', () => ({ useAuthStore: vi.fn<() => unknown>() }))

async function mountCallback(query: string, handleCallback: () => Promise<unknown>) {
  const login = vi.fn<() => void>()
  vi.mocked(useAuthStore).mockReturnValue({
    handleCallback,
    startProactiveRefresh: vi.fn<() => void>(),
    login,
  } as unknown as ReturnType<typeof useAuthStore>)
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: { template: '<div />' } },
      { path: '/callback', name: 'callback', component: CallbackView },
    ],
  })
  await router.push(`/callback${query}`)
  await router.isReady()
  const wrapper = mount(CallbackView, { global: { plugins: [pinia, ui, router] } })
  await flushPromises()
  return { wrapper, login, router }
}

beforeEach(() => vi.clearAllMocks())

describe('CallbackView', () => {
  it('given a failed login when the code exchange fails then it offers to retry', async () => {
    // given
    const { wrapper, login } = await mountCallback(
      '?code=abc&state=s',
      vi.fn<() => Promise<unknown>>().mockRejectedValue(new Error('boom')),
    )
    // when
    await wrapper.get('[data-testid="retry-login"]').trigger('click')
    // then
    expect(wrapper.get('[role="alert"]').text()).toContain('Accesso non riuscito')
    expect(login).toHaveBeenCalledOnce()
  })

  it('given a missing code when opening the page then it offers retry and a link to the home', async () => {
    // given / when
    const { wrapper } = await mountCallback('', vi.fn<() => Promise<unknown>>())
    // then
    expect(wrapper.find('[data-testid="retry-login"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="back-home"]').attributes('href')).toBe('/')
  })

  it('given a successful login when the code is exchanged then it goes to the home without errors', async () => {
    // given / when
    const { wrapper, router } = await mountCallback(
      '?code=abc&state=s',
      vi.fn<() => Promise<unknown>>().mockResolvedValue(undefined),
    )
    // then
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(router.currentRoute.value.name).toBe('home')
  })
})
