import { describe, expect, it } from 'vitest'
import { toggleDay } from '../toggle'

describe('given a day to toggle', () => {
  describe('when it is already registered', () => {
    it('then only that day is removed', () => {
      const days = ['2026-12-01', '2026-12-02', '2026-12-03']

      expect(toggleDay(days, '2026-12-02')).toEqual([{ type: 'REMOVE', date: '2026-12-02' }])
    })
  })

  describe('when no registered day is within four days', () => {
    it('then it starts a new period of five days', () => {
      const days = ['2026-11-01', '2026-11-02']

      expect(toggleDay(days, '2026-12-01')).toEqual([
        { type: 'ADD', date: '2026-12-01' },
        { type: 'ADD', date: '2026-12-02' },
        { type: 'ADD', date: '2026-12-03' },
        { type: 'ADD', date: '2026-12-04' },
        { type: 'ADD', date: '2026-12-05' },
      ])
    })

    it('then the first period of a new user is five days too', () => {
      expect(toggleDay([], '2026-12-30').map((change) => change.date)).toEqual([
        '2026-12-30',
        '2026-12-31',
        '2027-01-01',
        '2027-01-02',
        '2027-01-03',
      ])
    })

    it('then a registered day exactly five days away does not count as near', () => {
      const days = ['2026-12-06']

      expect(toggleDay(days, '2026-12-01')).toHaveLength(5)
    })
  })

  describe('when a registered day is within four days', () => {
    it('then only that day is added (before)', () => {
      const days = ['2026-12-01']

      expect(toggleDay(days, '2026-12-05')).toEqual([{ type: 'ADD', date: '2026-12-05' }])
    })

    it('then only that day is added (after)', () => {
      const days = ['2026-12-05']

      expect(toggleDay(days, '2026-12-01')).toEqual([{ type: 'ADD', date: '2026-12-01' }])
    })

    it('then a gap inside a period can be filled with one day', () => {
      const days = ['2026-12-01', '2026-12-03']

      expect(toggleDay(days, '2026-12-02')).toEqual([{ type: 'ADD', date: '2026-12-02' }])
    })
  })
})
