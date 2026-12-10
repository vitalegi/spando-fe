import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ACTIVE_PERIOD,
  DEFAULT_PERIOD,
  ESTIMATED_PERIODS,
  activeLength,
  cycleLength,
  estimate,
} from '../estimate'
import type { Period } from '../types'

const period = (from: string, to: string): Period => ({ from, to })

// Gli stessi casi di SpandoServiceTests di cosucce: la formula e' la stessa della v1.
describe('given the registered periods', () => {
  describe('when computing the length of a period', () => {
    it('then it counts both ends', () => {
      expect(activeLength([period('2023-01-01', '2023-01-01')])).toBe(DEFAULT_ACTIVE_PERIOD)
    })

    it('then two periods are averaged', () => {
      expect(
        activeLength([period('2023-03-01', '2023-03-02'), period('2023-03-04', '2023-03-09')]),
      ).toBe(4)
    })

    it('then three periods are averaged', () => {
      expect(
        activeLength([
          period('2023-03-01', '2023-03-02'),
          period('2023-03-04', '2023-03-05'),
          period('2023-03-09', '2023-03-10'),
        ]),
      ).toBe(2)
    })

    it('then only the last five periods count', () => {
      expect(
        activeLength([
          period('2023-02-01', '2023-02-25'),
          period('2023-03-01', '2023-03-02'),
          period('2023-03-04', '2023-03-05'),
          period('2023-03-07', '2023-03-08'),
          period('2023-03-10', '2023-03-11'),
          period('2023-03-13', '2023-03-14'),
        ]),
      ).toBe(2)
    })

    it('then the average is truncated', () => {
      // lunghezze 3 e 2: media 2,5 -> 2 (divisione intera come in Java)
      expect(
        activeLength([period('2023-03-01', '2023-03-03'), period('2023-04-01', '2023-04-02')]),
      ).toBe(2)
    })

    it('then a default is used with fewer than two periods', () => {
      expect(activeLength([])).toBe(DEFAULT_ACTIVE_PERIOD)
      expect(activeLength([period('2023-03-01', '2023-03-08')])).toBe(DEFAULT_ACTIVE_PERIOD)
    })
  })

  describe('when computing the length of a cycle', () => {
    it('then it is the distance between two starts', () => {
      expect(
        cycleLength([period('2023-03-01', '2023-03-05'), period('2023-03-07', '2023-03-10')]),
      ).toBe(6)
    })

    it('then two periods give their distance', () => {
      expect(
        cycleLength([period('2023-03-01', '2023-03-02'), period('2023-03-04', '2023-03-05')]),
      ).toBe(3)
    })

    it('then three periods are averaged', () => {
      expect(
        cycleLength([
          period('2023-03-01', '2023-03-02'),
          period('2023-03-04', '2023-03-05'),
          period('2023-03-09', '2023-03-10'),
        ]),
      ).toBe(4)
    })

    it('then only the last five periods count', () => {
      expect(
        cycleLength([
          period('2023-02-01', '2023-02-25'),
          period('2023-03-01', '2023-03-02'),
          period('2023-03-04', '2023-03-05'),
          period('2023-03-07', '2023-03-08'),
          period('2023-03-10', '2023-03-11'),
          period('2023-03-13', '2023-03-14'),
        ]),
      ).toBe(3)
    })

    it('then a default is used with fewer than two periods', () => {
      expect(cycleLength([])).toBe(DEFAULT_PERIOD)
      expect(cycleLength([period('2023-03-01', '2023-03-02')])).toBe(DEFAULT_PERIOD)
    })
  })

  describe('when estimating the next occurrences', () => {
    it('then there is nothing to estimate without periods', () => {
      expect(estimate([])).toEqual([])
    })

    it('then a single period uses the defaults', () => {
      const result = estimate([period('2023-01-01', '2023-01-03')])

      expect(result).toHaveLength(ESTIMATED_PERIODS)
      expect(result[0]).toEqual({ from: '2023-01-29', to: '2023-02-02' })
      expect(result[1]).toEqual({ from: '2023-02-26', to: '2023-03-02' })
    })

    it('then the cycle and the length come from the recent periods', () => {
      // inizi 2023-03-01, 03-04, 03-09: cicli 3 e 5 -> 4; lunghezze 2, 2, 2 -> 2
      const result = estimate([
        period('2023-03-01', '2023-03-02'),
        period('2023-03-04', '2023-03-05'),
        period('2023-03-09', '2023-03-10'),
      ])

      expect(result[0]).toEqual({ from: '2023-03-13', to: '2023-03-14' })
      expect(result[1]).toEqual({ from: '2023-03-17', to: '2023-03-18' })
    })

    it('then it projects sixty periods ahead, each one cycle after the previous', () => {
      const result = estimate([
        period('2023-01-01', '2023-01-05'),
        period('2023-01-29', '2023-02-02'),
      ])

      expect(result).toHaveLength(60)
      expect(result[59]).toEqual({ from: '2027-09-05', to: '2027-09-09' })
    })

    it('then the estimate starts from the last registered period', () => {
      const result = estimate([
        period('2023-01-01', '2023-01-05'),
        period('2023-01-29', '2023-02-02'),
      ])

      expect(result[0]?.from).toBe('2023-02-26')
    })
  })
})
