// The cards hold live data; localStorage only holds a fallback copy of it. So
// storage that is full, blocked or corrupt must never stop the page drawing.
//
// `App.jsx` has no unit test, so only this can show that its load path survives
// a failed write. All of these left the cards on their skeletons, or took the
// page down, before v1.24.4.
import { test, expect } from '@playwright/test'
import { mockApis } from './mocks.js'

const CASES = {
  'storage is full': () => {
    Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') }
  },
  'storage is blocked': () => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('denied', 'SecurityError') },
    })
  },
  'the stored volume history is null': () => localStorage.setItem('btc-vol-history', 'null'),
  'the stored volume history is not a list': () => localStorage.setItem('btc-vol-history', '{}'),
  'the stored volume history holds broken entries': () =>
    localStorage.setItem('btc-vol-history', '[null, {"date":"2026-12-01"}, 7]'),
}

for (const [name, init] of Object.entries(CASES)) {
  test(`the cards still load when ${name}`, async ({ page }) => {
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await mockApis(page)
    await page.addInitScript(init)
    await page.goto('/')

    await expect(
      page.getByText(/^(Extreme Fear|Fear|Neutral|Greed|Extreme Greed)$/).first()
    ).toBeVisible()
    await expect(page.getByTestId('card-btc-price').getByText(/^\$[\d,]+$/).first()).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('the newsletter prompt can be dismissed when storage is full', async ({ page }) => {
  await mockApis(page)
  await page.addInitScript(CASES['storage is full'])
  await page.goto('/')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible({ timeout: 10_000 })
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})
