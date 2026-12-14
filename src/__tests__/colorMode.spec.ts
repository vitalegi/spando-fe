import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

const script = readFileSync(resolve(process.cwd(), 'public/color-mode.js'), 'utf8')

function run(systemDark: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: systemDark && query === '(prefers-color-scheme: dark)',
  }))
  new Function(script)()
}

const isDark = () => document.documentElement.classList.contains('dark')

describe('color mode script', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark')
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('given no saved preference when the system is dark then the dark class is set', () => {
    // given
    // when
    run(true)

    // then
    expect(isDark()).toBe(true)
  })

  it('given no saved preference when the system is light then the dark class is not set', () => {
    // given
    // when
    run(false)

    // then
    expect(isDark()).toBe(false)
  })

  it('given the saved preference light when the system is dark then the dark class is not set', () => {
    // given
    localStorage.setItem('vueuse-color-scheme', 'light')

    // when
    run(true)

    // then
    expect(isDark()).toBe(false)
  })

  it('given the saved preference dark when the system is light then the dark class is set', () => {
    // given
    localStorage.setItem('vueuse-color-scheme', 'dark')

    // when
    run(false)

    // then
    expect(isDark()).toBe(true)
  })
})
