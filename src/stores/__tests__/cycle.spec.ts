import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { fetchDays, sendChanges } from '@/api/days'
import { online, setOnline } from '@/offline/network'
import { rememberUser, readJson, userKey } from '@/offline/storage'
import { useCycleStore } from '../cycle'

vi.mock('@/api/days', () => ({
  fetchDays: vi.fn<() => Promise<string[]>>(),
  sendChanges: vi.fn<(operations: unknown[]) => Promise<string[]>>(),
}))

const fetchMock = vi.mocked(fetchDays)
const sendMock = vi.mocked(sendChanges)

beforeEach(() => {
  localStorage.clear()
  vi.resetAllMocks()
  setActivePinia(createPinia())
  setOnline(true)
  rememberUser({ sub: 'u1', username: 'anna' })
})

describe('cycle store: toggling days', () => {
  it('given no days when touching a day then the day and the next four are marked and queued', async () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    // when
    store.toggle('2024-03-10')
    // then
    expect(store.days).toEqual([
      '2024-03-10',
      '2024-03-11',
      '2024-03-12',
      '2024-03-13',
      '2024-03-14',
    ])
    expect(store.pending).toBe(5)
  })

  it('given a registered day when touching it then only that day is removed', () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    store.toggle('2024-03-10')
    // when
    store.toggle('2024-03-12')
    // then
    expect(store.days).not.toContain('2024-03-12')
    expect(store.days).toHaveLength(4)
  })

  it('given offline changes when reading the storage then days and queue survive a reload', () => {
    // given
    setOnline(false)
    useCycleStore().toggle('2024-03-10')
    // when
    setActivePinia(createPinia())
    const reloaded = useCycleStore()
    reloaded.restore()
    // then
    expect(reloaded.days).toHaveLength(5)
    expect(reloaded.pending).toBe(5)
    expect(readJson(userKey('queue')!)).toHaveLength(5)
  })

  it('given a day added and removed offline when syncing then the queue keeps only the last change', () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    store.toggle('2024-03-10')
    store.toggle('2024-03-10')
    // then
    expect(store.pending).toBe(5)
  })
})

describe('cycle store: sync', () => {
  it('given queued changes when syncing online then they are sent and local state becomes the response', async () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    store.toggle('2024-03-10')
    setOnline(true)
    sendMock.mockResolvedValue(['2024-03-10', '2024-03-11'])
    // when
    await store.sync()
    // then
    expect(sendMock).toHaveBeenCalledOnce()
    expect(sendMock.mock.calls[0]![0]).toHaveLength(5)
    expect(store.days).toEqual(['2024-03-10', '2024-03-11'])
    expect(store.pending).toBe(0)
  })

  it('given an empty queue when syncing then the days are read from the backend', async () => {
    // given
    fetchMock.mockResolvedValue(['2024-01-01'])
    const store = useCycleStore()
    // when
    await store.sync()
    // then
    expect(sendMock).not.toHaveBeenCalled()
    expect(store.days).toEqual(['2024-01-01'])
  })

  it('given a network error when syncing then the queue is kept and the app goes offline', async () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    store.toggle('2024-03-10')
    setOnline(true)
    sendMock.mockRejectedValue(new TypeError('Failed to fetch'))
    // when
    await store.sync()
    // then
    expect(online.value).toBe(false)
    expect(store.pending).toBe(5)
    expect(store.days).toHaveLength(5)
  })

  it('given a rejected request when syncing then the queue is kept and the error is shown', async () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    store.toggle('2024-03-10')
    setOnline(true)
    sendMock.mockRejectedValue(new Error('400'))
    // when
    await store.sync()
    // then
    expect(store.pending).toBe(5)
    expect(store.syncError).toBe(true)
  })

  it('given a change made while syncing when the response arrives then the new change is kept on top of it', async () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    store.toggle('2024-03-10')
    setOnline(true)
    sendMock.mockImplementation(async () => {
      setOnline(false)
      store.toggle('2024-05-01')
      return ['2024-03-10', '2024-03-11', '2024-03-12', '2024-03-13', '2024-03-14']
    })
    // when
    await store.sync()
    // then
    expect(store.days).toContain('2024-05-01')
    expect(store.pending).toBe(5)
  })
})

describe('cycle store: derived data', () => {
  it('given two periods when reading the estimate then it follows the v1 formula', () => {
    // given
    setOnline(false)
    const store = useCycleStore()
    store.toggle('2024-01-01')
    store.toggle('2024-01-29')
    // then
    expect(store.periods).toHaveLength(2)
    expect(store.estimated[0]).toEqual({ from: '2024-02-26', to: '2024-03-01' })
  })
})
