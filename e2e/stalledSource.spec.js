// One upstream that accepts the connection and never answers.
//
// Not the same as one that *fails*: `Promise.allSettled` handles a rejection,
// but a request that never settles holds the whole load burst open, and every
// card on the page waits behind it. Browsers set no default `fetch` timeout.
import { test, expect } from '@playwright/test'
import { mockApis } from './mocks.js'

test('one source that never answers does not hold the other cards on their skeletons', async ({ page }) => {
  await mockApis(page)
  // Registered after `mockApis`, because Playwright matches routes in reverse
  // registration order. The handler neither fulfils nor aborts: a stall.
  await page.route('https://mempool.space/api/v1/lightning/statistics/latest', () => {})

  await page.goto('/')

  await expect(
    page.getByText(/^(Extreme Fear|Fear|Neutral|Greed|Extreme Greed)$/).first()
  ).toBeVisible({ timeout: 15_000 })
  await expect(page.getByTestId('card-btc-price').getByText(/^\$[\d,]+$/).first()).toBeVisible()
})
