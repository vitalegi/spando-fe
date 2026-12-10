import { describe, expect, it } from 'vitest'
import { applyChanges, compactChanges } from '../apply'

describe('applyChanges', () => {
  it('given some days when adding and removing then the result is sorted without duplicates', () => {
    // given
    const days = ['2024-01-03', '2024-01-01']
    // when
    const result = applyChanges(days, [
      { type: 'ADD', date: '2024-01-02' },
      { type: 'ADD', date: '2024-01-03' },
      { type: 'REMOVE', date: '2024-01-01' },
    ])
    // then
    expect(result).toEqual(['2024-01-02', '2024-01-03'])
  })

  it('given a remove of an unknown day when applying then nothing changes', () => {
    // given
    const days = ['2024-01-01']
    // when
    const result = applyChanges(days, [{ type: 'REMOVE', date: '2024-02-01' }])
    // then
    expect(result).toEqual(['2024-01-01'])
  })
})

describe('compactChanges', () => {
  it('given several changes on the same day when compacting then only the last one stays', () => {
    // given
    const changes = [
      { type: 'ADD', date: '2024-01-01' },
      { type: 'ADD', date: '2024-01-02' },
      { type: 'REMOVE', date: '2024-01-01' },
    ] as const
    // when
    const result = compactChanges(changes)
    // then
    expect(result).toEqual([
      { type: 'ADD', date: '2024-01-02' },
      { type: 'REMOVE', date: '2024-01-01' },
    ])
  })
})
