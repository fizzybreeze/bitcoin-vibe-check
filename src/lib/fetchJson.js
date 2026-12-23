// `fetch` + JSON parsing with a deadline.
//
// Browsers apply no default `fetch` timeout, and `loadData` waits for all ten
// of its sources with `Promise.allSettled`. That copes with a source that
// *fails*, but one that accepts the connection and never answers would hold
// every card on its skeleton for as long as it stalled.
//
// Eight seconds: longer than the service worker's 5s `networkTimeoutSeconds`,
// so a returning visitor still gets that source's cached answer first, and well
// inside the 60-second refresh that retries it.
export const SOURCE_TIMEOUT_MS = 8_000

/**
 * Fetch `url` and parse the body as JSON. Rejects on a transport failure, an
 * unparseable body, or no complete response within `SOURCE_TIMEOUT_MS`.
 *
 * The HTTP status is deliberately not checked, which is how these calls have
 * always behaved: `mergeMarketData` decides what an unusable body means.
 */
export async function fetchJson(url) {
  // A controller rather than `AbortSignal.timeout`, for the reasons given in
  // `ohlc.js`: the timer is cleared on success and works under fake timers.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), SOURCE_TIMEOUT_MS)
  try {
    const res = await fetch(url, { signal: controller.signal })
    // Awaited inside the `try` so the deadline covers a body that stalls too.
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}
