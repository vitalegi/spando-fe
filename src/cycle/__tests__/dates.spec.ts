import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, toIso, today } from '../dates'

describe('given ISO dates', () => {
  describe('when adding days', () => {
    it('then the month and year roll over', () => {
      expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    })

    it('then a leap day is counted', () => {
      expect(addDays('2028-02-28', 2)).toBe('2028-03-01')
    })

    it('then negative offsets go back in time', () => {
      expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    })

    it('then the daylight saving change does not shift the day', () => {
      // in Europa l'ora legale inizia il 2026-03-29 e finisce il 2026-10-25
      expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
      expect(addDays('2026-10-24', 2)).toBe('2026-10-26')
    })
  })

  describe('when computing the distance in days', () => {
    it('then it is signed', () => {
      expect(daysBetween('2026-01-01', '2026-01-04')).toBe(3)
      expect(daysBetween('2026-01-04', '2026-01-01')).toBe(-3)
    })

    it('then it is exact across the daylight saving change', () => {
      expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
      expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2)
    })
  })

  describe('when formatting a Date', () => {
    it('then the local calendar day is used, zero padded', () => {
      expect(toIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    })

    it('then today is the local calendar day', () => {
      expect(today(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31')
    })
  })
})
