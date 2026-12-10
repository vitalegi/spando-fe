import { describe, expect, it } from 'vitest'
import { groupPeriods } from '../periods'

describe('given the registered days', () => {
  describe('when there are none', () => {
    it('then there are no periods', () => {
      expect(groupPeriods([])).toEqual([])
    })
  })

  describe('when there is one', () => {
    it('then it is a period of one day', () => {
      expect(groupPeriods(['2023-01-01'])).toEqual([{ from: '2023-01-01', to: '2023-01-01' }])
    })
  })

  describe('when two days are consecutive', () => {
    it('then they are one period', () => {
      expect(groupPeriods(['2023-01-02', '2023-01-01'])).toEqual([
        { from: '2023-01-01', to: '2023-01-02' },
      ])
    })
  })

  describe('when there are several groups', () => {
    it('then every group of adjacent days is a period', () => {
      expect(
        groupPeriods([
          '2023-01-01',
          '2023-01-02',
          '2023-01-03',
          '2023-01-05',
          '2023-02-01',
          '2023-02-02',
          '2023-03-01',
        ]),
      ).toEqual([
        { from: '2023-01-01', to: '2023-01-03' },
        { from: '2023-01-05', to: '2023-01-05' },
        { from: '2023-02-01', to: '2023-02-02' },
        { from: '2023-03-01', to: '2023-03-01' },
      ])
    })
  })

  describe('when they are not sorted', () => {
    it('then the periods are sorted anyway', () => {
      expect(groupPeriods(['2023-01-03', '2023-01-02', '2023-01-01'])).toEqual([
        { from: '2023-01-01', to: '2023-01-03' },
      ])
    })
  })

  describe('when a day is repeated', () => {
    it('then it counts once', () => {
      expect(groupPeriods(['2023-01-01', '2023-01-01', '2023-01-02'])).toEqual([
        { from: '2023-01-01', to: '2023-01-02' },
      ])
    })
  })

  describe('when the days cross a year end', () => {
    it('then they stay in one period', () => {
      expect(groupPeriods(['2022-12-31', '2023-01-01'])).toEqual([
        { from: '2022-12-31', to: '2023-01-01' },
      ])
    })
  })
})
