import { afterEach, describe, expect, it, vi } from 'vitest'

/** Loads the module afresh over a fake browser holding `saved` as the stored theme. */
async function load(saved, { blocked = false } = {}) {
  const store = new Map(saved ? [['xrfa:theme', saved]] : [])
  const refuse = () => {
    throw new Error('blocked')
  }
  const root = { dataset: {} }
  const meta = { setAttribute: vi.fn() }
  vi.resetModules()
  vi.stubGlobal('localStorage', {
    getItem: blocked ? refuse : (key) => store.get(key) ?? null,
    setItem: blocked ? refuse : (key, value) => store.set(key, value),
  })
  vi.stubGlobal('document', { documentElement: root, querySelector: () => meta })
  return { ...(await import('./theme.js')), store, root, meta }
}

afterEach(() => vi.unstubAllGlobals())

describe('theme', () => {
  it('starts dark when nothing is saved', async () => {
    const { getTheme, root } = await load()
    expect(getTheme()).toBe('dark')
    expect(root.dataset.theme).toBe('dark')
  })

  it('restores a saved light theme', async () => {
    const { getTheme, root, meta, BAR_COLORS } = await load('light')
    expect(getTheme()).toBe('light')
    expect(root.dataset.theme).toBe('light')
    expect(meta.setAttribute).toHaveBeenLastCalledWith('content', BAR_COLORS.light)
  })

  it('toggles both ways and saves the choice', async () => {
    const { getTheme, toggleTheme, store, root } = await load()
    toggleTheme()
    expect([getTheme(), root.dataset.theme, store.get('xrfa:theme')]).toEqual(['light', 'light', 'light'])
    toggleTheme()
    expect([getTheme(), root.dataset.theme, store.get('xrfa:theme')]).toEqual(['dark', 'dark', 'dark'])
  })

  it('still toggles when storage is blocked', async () => {
    const { getTheme, toggleTheme } = await load(null, { blocked: true })
    toggleTheme()
    expect(getTheme()).toBe('light')
  })
})
