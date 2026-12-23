// localStorage access that cannot throw.
//
// Writes throw when storage is full, and in some privacy modes merely naming
// `localStorage` throws. Nothing kept there is worth losing the page over: it is
// a copy of data already in memory, or a preference that can be asked for again.

/** The stored string, or `null` when it is absent or cannot be read. */
export function readStored(key) {
  try { return localStorage.getItem(key) } catch { return null }
}

/** Store a string. Returns whether it was kept. */
export function writeStored(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

/** The stored value parsed as JSON, or `null` when absent or unparseable. */
export function readStoredJson(key) {
  try { return JSON.parse(readStored(key)) } catch { return null }
}
