import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { readStored, writeStored, readStoredJson } from '../safeStorage.js'

describe('safeStorage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('round-trips a value', () => {
    expect(writeStored('k', '{"a":1}')).toBe(true)
    expect(readStored('k')).toBe('{"a":1}')
    expect(readStoredJson('k')).toEqual({ a: 1 })
  })

  it('answers null for a value that is absent or is not JSON', () => {
    expect(readStoredJson('k')).toBeNull()
    writeStored('k', '{broken')
    expect(readStoredJson('k')).toBeNull()
  })

  it('reports a refused write and a refused read instead of throwing', () => {
    const refuse = () => { throw new Error('refused') }
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse })
    expect(writeStored('k', 'v')).toBe(false)
    expect(readStored('k')).toBeNull()
    expect(readStoredJson('k')).toBeNull()
  })
})
