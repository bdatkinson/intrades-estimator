import { describe, it, expect } from 'vitest'
import { color, border, font, spacing } from '../tokens'

describe('tokens', () => {
  it('hivis is the correct green', () => {
    expect(color.hivis).toBe('#00E676')
  })
  it('concreteDark is the bg color', () => {
    expect(color.concreteDark).toBe('#121212')
  })
  it('structural border is 3px', () => {
    expect(border.structural).toContain('3px')
  })
  it('mono font references IBM Plex Mono', () => {
    expect(font.mono).toContain('IBM Plex Mono')
  })
  it('cell spacing is 16px', () => {
    expect(spacing.cell).toBe('16px')
  })
})
