import { describe, expect, it } from 'vitest'
import { swipeDirection } from '../swipe'

describe('swipeDirection', () => {
  it('given a long drag to the left when classifying then it goes to the next one', () => {
    // given / when
    const result = swipeDirection(-120, 10)
    // then
    expect(result).toBe('next')
  })

  it('given a long drag to the right when classifying then it goes to the previous one', () => {
    // given / when
    const result = swipeDirection(120, -10)
    // then
    expect(result).toBe('previous')
  })

  it('given a short drag when classifying then it is not a swipe', () => {
    // given / when
    const result = swipeDirection(-30, 0)
    // then
    expect(result).toBeNull()
  })

  it('given a mostly vertical drag when classifying then it is a page scroll, not a swipe', () => {
    // given / when
    const result = swipeDirection(-80, 100)
    // then
    expect(result).toBeNull()
  })
})
