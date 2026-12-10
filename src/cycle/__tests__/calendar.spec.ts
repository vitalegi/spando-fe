import { describe, expect, it } from 'vitest'
import { expandPeriods, monthGrid } from '../calendar'

describe('monthGrid', () => {
  it('given a month starting on a wednesday when building the grid then weeks start on monday', () => {
    // given / when (maggio 2024 inizia di mercoledi')
    const weeks = monthGrid(2024, 4)
    // then
    expect(weeks[0]).toEqual([
      null,
      null,
      '2024-05-01',
      '2024-05-02',
      '2024-05-03',
      '2024-05-04',
      '2024-05-05',
    ])
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(weeks.at(-1)!.filter(Boolean).at(-1)).toBe('2024-05-31')
  })

  it('given a month starting on a monday when building the grid then the first week is full', () => {
    // given / when (aprile 2024 inizia di lunedi')
    const weeks = monthGrid(2024, 3)
    // then
    expect(weeks[0]![0]).toBe('2024-04-01')
    expect(weeks).toHaveLength(5)
  })

  it('given february of a leap year when building the grid then it has 29 days', () => {
    // given / when
    const days = monthGrid(2024, 1).flat().filter(Boolean)
    // then
    expect(days).toHaveLength(29)
  })
})

describe('expandPeriods', () => {
  it('given periods when expanding then every covered day is included', () => {
    // given / when
    const days = expandPeriods([
      { from: '2024-01-30', to: '2024-02-01' },
      { from: '2024-03-01', to: '2024-03-01' },
    ])
    // then
    expect([...days]).toEqual(['2024-01-30', '2024-01-31', '2024-02-01', '2024-03-01'])
  })
})
