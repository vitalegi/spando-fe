import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { mount, flushPromises } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { setOnline } from '@/offline/network'
import { rememberUser } from '@/offline/storage'
import { useAuthStore } from '@/stores/auth'
import { useCycleStore } from '@/stores/cycle'
import HomeView from '../HomeView.vue'

vi.mock('@/stores/auth', () => ({ useAuthStore: vi.fn<() => unknown>() }))
vi.mock('@/api/days', () => ({
  fetchDays: vi.fn<() => Promise<string[]>>(),
  sendChanges: vi.fn<(operations: unknown[]) => Promise<string[]>>(),
}))

function mountHome(authenticated: boolean) {
  const login = vi.fn<() => void>()
  vi.mocked(useAuthStore).mockReturnValue({
    isAuthenticated: authenticated,
    user: authenticated ? { sub: 'u1' } : null,
    login,
  } as unknown as ReturnType<typeof useAuthStore>)
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(HomeView, { global: { plugins: [pinia, ui] } })
  return { wrapper, login }
}

beforeEach(() => {
  localStorage.clear()
  setOnline(false)
  rememberUser({ sub: 'u1', username: null })
})

describe('HomeView', () => {
  it('given no session when opening then it offers the sign in', async () => {
    // given
    localStorage.clear()
    setOnline(true)
    const { wrapper, login } = mountHome(false)
    // when
    await wrapper.get('[data-testid="login"]').trigger('click')
    // then
    expect(login).toHaveBeenCalledOnce()
    expect(wrapper.find('[data-testid="month-calendar"]').exists()).toBe(false)
  })

  it('given a session and no days when opening then it invites to mark the first days', () => {
    // given / when
    const { wrapper } = mountHome(true)
    // then
    expect(wrapper.find('[data-testid="no-estimate"]').exists()).toBe(true)
  })

  it('given a touched day when the period starts then five days are marked and the next start is estimated', async () => {
    // given
    const { wrapper } = mountHome(true)
    const day = wrapper.findAll('button.day')[9]!
    // when
    await day.trigger('click')
    await flushPromises()
    // then
    expect(wrapper.findAll('button.day.marked')).toHaveLength(5)
    expect(useCycleStore().pending).toBe(5)
  })

  it('given the calendar when moving to the next month then the title changes', async () => {
    // given
    const { wrapper } = mountHome(true)
    const before = wrapper.get('[data-testid="month-title"]').text()
    // when
    await wrapper.get('[data-testid="next-month"]').trigger('click')
    // then
    expect(wrapper.get('[data-testid="month-title"]').text()).not.toBe(before)
  })
})

describe('HomeView swipe', () => {
  async function drag(wrapper: ReturnType<typeof mountHome>['wrapper'], dx: number, dy = 0) {
    const area = wrapper.get('[data-testid="calendar-area"]')
    await area.trigger('touchstart', { touches: [{ clientX: 200, clientY: 300 }] })
    await area.trigger('touchend', { changedTouches: [{ clientX: 200 + dx, clientY: 300 + dy }] })
  }

  it('given the calendar when swiping left then the next month is shown', async () => {
    // given
    const { wrapper } = mountHome(true)
    const before = wrapper.get('[data-testid="month-title"]').text()
    await wrapper.get('[data-testid="next-month"]').trigger('click')
    const next = wrapper.get('[data-testid="month-title"]').text()
    await wrapper.get('[data-testid="prev-month"]').trigger('click')
    // when
    await drag(wrapper, -120)
    // then
    expect(before).not.toBe(next)
    expect(wrapper.get('[data-testid="month-title"]').text()).toBe(next)
  })

  it('given the calendar when swiping right then the previous month is shown', async () => {
    // given
    const { wrapper } = mountHome(true)
    const before = wrapper.get('[data-testid="month-title"]').text()
    // when
    await drag(wrapper, 120)
    // then
    expect(wrapper.get('[data-testid="month-title"]').text()).not.toBe(before)
  })

  it('given the calendar when dragging vertically then the month does not change', async () => {
    // given
    const { wrapper } = mountHome(true)
    const before = wrapper.get('[data-testid="month-title"]').text()
    // when
    await drag(wrapper, -60, 150)
    // then
    expect(wrapper.get('[data-testid="month-title"]').text()).toBe(before)
  })
})
