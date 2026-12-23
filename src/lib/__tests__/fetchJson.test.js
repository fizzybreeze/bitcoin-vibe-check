import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchJson, SOURCE_TIMEOUT_MS } from '../fetchJson.js'
import { runtimeCaching } from '../runtimeCaching.js'

const abortable = (signal) => new Promise((_, reject) => {
  signal.addEventListener('abort', () => reject(new Error('aborted')))
})

describe('fetchJson', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

  it('resolves to the parsed body and leaves no timer pending', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ a: 1 }) })))
    await expect(fetchJson('https://x.test/')).resolves.toEqual({ a: 1 })
    expect(vi.getTimerCount()).toBe(0)
  })

  it('rejects when the server never answers', async () => {
    vi.stubGlobal('fetch', vi.fn((_, { signal }) => abortable(signal)))
    const assertion = expect(fetchJson('https://x.test/')).rejects.toThrow('aborted')
    await vi.advanceTimersByTimeAsync(SOURCE_TIMEOUT_MS)
    await assertion
  })

  it('rejects when the headers arrive and the body stalls', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_, { signal }) => ({ json: () => abortable(signal) })))
    const assertion = expect(fetchJson('https://x.test/')).rejects.toThrow('aborted')
    await vi.advanceTimersByTimeAsync(SOURCE_TIMEOUT_MS)
    await assertion
  })

  it('waits longer than the service worker does before serving its cache', () => {
    for (const { options } of runtimeCaching) {
      expect(SOURCE_TIMEOUT_MS).toBeGreaterThan(options.networkTimeoutSeconds * 1000)
    }
  })
})
