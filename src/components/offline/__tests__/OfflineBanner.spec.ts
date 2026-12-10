import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { setOnline } from '@/offline/network'
import { useAuthStore } from '@/stores/auth'
import { useCycleStore } from '@/stores/cycle'
import OfflineBanner from '../OfflineBanner.vue'

vi.mock('@/stores/auth', () => ({ useAuthStore: vi.fn<() => unknown>() }))
vi.mock('@/api/days', () => ({
  fetchDays: vi.fn<() => Promise<string[]>>(),
  sendChanges: vi.fn<(operations: unknown[]) => Promise<string[]>>(),
}))

function setup(authenticated: boolean) {
  const login = vi.fn<() => void>()
  vi.mocked(useAuthStore).mockReturnValue({
    isAuthenticated: authenticated,
    user: null,
    login,
  } as unknown as ReturnType<typeof useAuthStore>)
  const pinia = createPinia()
  setActivePinia(pinia)
  return { pinia, login }
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('spando.offline.user', JSON.stringify({ sub: 'u1', username: null }))
  setOnline(true)
})

describe('OfflineBanner', () => {
  it('given the network is up and nothing is pending when rendering then no banner is shown', () => {
    // given
    const { pinia } = setup(true)
    // when
    const wrapper = mount(OfflineBanner, { global: { plugins: [pinia, ui] } })
    // then
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(false)
  })

  it('given no network and queued changes when rendering then the banner counts them', () => {
    // given
    const { pinia } = setup(true)
    setOnline(false)
    useCycleStore().toggle('2024-03-10')
    // when
    const wrapper = mount(OfflineBanner, { global: { plugins: [pinia, ui] } })
    // then
    expect(wrapper.get('[data-testid="offline-banner"]').text()).toContain('5 modifiche da inviare')
  })

  it('given the network is back without a session and queued changes when rendering then it asks to sign in', async () => {
    // given
    const { pinia, login } = setup(false)
    setOnline(false)
    useCycleStore().toggle('2024-03-10')
    setOnline(true)
    const wrapper = mount(OfflineBanner, { global: { plugins: [pinia, ui] } })
    // when
    await wrapper.get('[data-testid="offline-login"]').trigger('click')
    // then
    expect(login).toHaveBeenCalledOnce()
  })
})
