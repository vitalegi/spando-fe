import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { setOnline } from '@/offline/network'
import { rememberedUser } from '@/offline/storage'
import { useAuthStore } from '../auth'
import { useSessionStore } from '../session'

vi.mock('../auth', () => ({ useAuthStore: vi.fn<() => unknown>() }))

function fakeAuth(user: { sub: string; username?: string | null } | null, authenticated: boolean) {
  const auth = { user, isAuthenticated: authenticated }
  vi.mocked(useAuthStore).mockReturnValue(auth as unknown as ReturnType<typeof useAuthStore>)
  return auth
}

beforeEach(() => {
  localStorage.clear()
  setOnline(true)
  setActivePinia(createPinia())
})

describe('session store', () => {
  it('given a user who signs in when the user is loaded then it is remembered for the offline mode', async () => {
    // given
    fakeAuth({ sub: 'u1', username: 'anna' }, true)
    // when
    const session = useSessionStore()
    await nextTick()
    // then
    expect(rememberedUser()).toEqual({ sub: 'u1', username: 'anna' })
    expect(session.canUse).toBe(true)
  })

  it('given a remembered user without a session when offline then the app is usable, online it is not', async () => {
    // given
    localStorage.setItem('spando.offline.user', JSON.stringify({ sub: 'u1', username: 'anna' }))
    fakeAuth(null, false)
    const session = useSessionStore()
    // when
    setOnline(false)
    const offline = session.offlineMode
    setOnline(true)
    // then
    expect(offline).toBe(true)
    expect(session.offlineMode).toBe(false)
    expect(session.canUse).toBe(false)
  })

  it('given a remembered user when signing out then the device forgets user and offline data', async () => {
    // given
    localStorage.setItem('spando.offline.user', JSON.stringify({ sub: 'u1', username: null }))
    localStorage.setItem('spando.offline.u1.queue', '[]')
    fakeAuth(null, false)
    const session = useSessionStore()
    // when
    session.forget()
    // then
    expect(rememberedUser()).toBeNull()
    expect(localStorage.getItem('spando.offline.u1.queue')).toBeNull()
    expect(session.remembered).toBeNull()
  })
})
