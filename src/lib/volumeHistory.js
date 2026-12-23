// The last seven days of 24h volume, as kept in localStorage.
//
// Stored data can be anything, including valid JSON of the wrong shape. `null`
// parses without error and then throws on `.length`, which stopped every card
// loading until v1.24.4. So the shape is checked, not only the parse.

export const VOLUME_HISTORY_DAYS = 7

/** Only the usable entries of whatever was stored. */
export function cleanVolumeHistory(stored) {
  if (!Array.isArray(stored)) return []
  return stored.filter(e => typeof e?.date === 'string' && Number.isFinite(e.volume))
}

/** `history` with today's volume added or replaced, newest last. Does not mutate. */
export function recordVolume(history, date, volume) {
  const earlier = history.at(-1)?.date === date ? history.slice(0, -1) : history
  return [...earlier, { date, volume }].slice(-VOLUME_HISTORY_DAYS)
}
