import { describe, it, expect } from 'vitest'
import { cleanVolumeHistory, recordVolume, VOLUME_HISTORY_DAYS } from '../volumeHistory.js'

const day = (n, volume = n) => ({ date: `2026-12-${String(n).padStart(2, '0')}`, volume })

describe('cleanVolumeHistory', () => {
  it('answers an empty list for anything that is not a list', () => {
    for (const bad of [null, undefined, {}, 'x', 7]) expect(cleanVolumeHistory(bad)).toEqual([])
  })

  it('keeps the usable entries and drops the rest', () => {
    expect(cleanVolumeHistory([null, day(1), { date: '2026-12-02' }, { volume: 3 }, 7, { date: '2026-12-03', volume: '9' }]))
      .toEqual([day(1)])
  })
})

describe('recordVolume', () => {
  it('adds a new day', () => {
    expect(recordVolume([day(1)], '2026-12-02', 5)).toEqual([day(1), day(2, 5)])
  })

  it('replaces the figure for a day already recorded, without mutating', () => {
    const history = [day(1), day(2)]
    expect(recordVolume(history, '2026-12-02', 9)).toEqual([day(1), day(2, 9)])
    expect(history).toEqual([day(1), day(2)])
  })

  it('keeps only the most recent days', () => {
    const full = Array.from({ length: VOLUME_HISTORY_DAYS }, (_, i) => day(i + 1))
    const next = recordVolume(full, '2026-12-08', 8)
    expect(next).toHaveLength(VOLUME_HISTORY_DAYS)
    expect(next[0]).toEqual(day(2))
    expect(next.at(-1)).toEqual(day(8))
  })
})
