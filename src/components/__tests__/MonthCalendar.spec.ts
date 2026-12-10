import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import MonthCalendar from '../MonthCalendar.vue'

function render() {
  return mount(MonthCalendar, {
    props: {
      year: 2024,
      month: 4,
      marked: new Set(['2024-05-02']),
      estimated: new Set(['2024-05-10', '2024-05-02']),
      today: '2024-05-15',
    },
    global: { plugins: [ui] },
  })
}

describe('MonthCalendar', () => {
  it('given a month when rendering then every day is a button', () => {
    // given / when
    const wrapper = render()
    // then
    expect(wrapper.findAll('button.day')).toHaveLength(31)
  })

  it('given marked and estimated days when rendering then they are told apart without colour', () => {
    // given / when
    const wrapper = render()
    // then
    const marked = wrapper.get('[data-date="2024-05-02"]')
    const estimated = wrapper.get('[data-date="2024-05-10"]')
    expect(marked.attributes('aria-pressed')).toBe('true')
    expect(marked.attributes('aria-label')).toContain('registrato')
    expect(estimated.attributes('aria-label')).toContain('stimato')
    expect(estimated.classes()).toContain('estimated')
    expect(wrapper.get('[data-date="2024-05-15"]').attributes('aria-current')).toBe('date')
  })

  it('given a day when touching it then the date is emitted', async () => {
    // given
    const wrapper = render()
    // when
    await wrapper.get('[data-date="2024-05-20"]').trigger('click')
    // then
    expect(wrapper.emitted('toggle')).toEqual([['2024-05-20']])
  })
})
