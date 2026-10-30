import assert from 'node:assert/strict'
import { before, after, test } from 'node:test'
import { chromium } from '@playwright/test'

// Read-only integration against the real captured daily-use plan. This suite
// never creates fixtures or writes the archive; unexpected writes are blocked.
const baseURL = process.env.AVI_TEST_URL || 'http://127.0.0.1:3001'
const marker = 'AVI daily-use integration'
let browser

before(async () => {
  browser = await chromium.launch({ headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) })
})
after(async () => { await browser?.close() })

async function openPage(width) {
  const context = await browser.newContext({ viewport: { width, height: 900 } })
  const writes = []
  await context.route('**/api/**', route => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) {
      writes.push(`${route.request().method()} ${route.request().url()}`)
      return route.abort()
    }
    return route.continue()
  })
  const page = await context.newPage()
  await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.locator('.sketchbook-app').waitFor({ timeout: 60_000 })
  const response = await page.request.get(`${baseURL}/api/data`)
  assert.ok(response.ok(), 'Actual local archive must be available')
  const archive = await response.json()
  const item = Object.values(archive.data.items).find(record => !record.deletedAt && record.rawContent?.startsWith(marker))
  assert.ok(item && item.rawContent.length > 3000,
    'Retain the real captured daily-use document in the disposable preview before running this regression')
  // Existing store hydration autosaves the loaded data once. Isolate that
  // lifecycle request from disclosure actions while still blocking its write.
  await page.waitForLoadState('networkidle')
  writes.length = 0
  return { context, page, writes, archive, item }
}

async function compact(content, label, lines = 4) {
  const metrics = await content.evaluate(element => ({
    height: element.clientHeight, fullHeight: element.scrollHeight,
    lineHeight: parseFloat(getComputedStyle(element).lineHeight),
  }))
  assert.ok(metrics.height > 0 && metrics.height <= metrics.lineHeight * lines + 1,
    `${label} must occupy at most ${lines} lines: ${JSON.stringify(metrics)}`)
  return metrics
}

async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'Long text must not create page-level horizontal overflow')
}

async function toggleDisclosure(disclosure, expanded, key) {
  const button = disclosure.locator('.text-disclosure-toggle')
  await button.waitFor()
  if (key) {
    await button.focus()
    await button.press(key)
  } else await button.click()
  await button.page().waitForFunction(({ id, state }) =>
    document.querySelector(`button[aria-controls="${CSS.escape(id)}"]`)?.getAttribute('aria-expanded') === state,
  { id: await button.getAttribute('aria-controls'), state: String(expanded) })
  assert.equal(await button.getAttribute('aria-expanded'), String(expanded))
  return button
}

for (const width of [320, 390, 1440]) {
  test(`NOTE-01: actual long note expands inline and collapses at ${width}px without writes`, { timeout: 120_000 }, async () => {
    const { context, page, writes, archive, item } = await openPage(width)
    try {
      const card = page.locator('.study-tile').filter({ hasText: marker }).first()
      const disclosure = card.locator('.expandable-text').filter({ hasText: marker })
      const content = disclosure.locator('.expandable-text-content')
      const button = disclosure.locator('.text-disclosure-toggle')
      await button.waitFor()
      assert.equal(await button.getAttribute('aria-expanded'), 'false')
      assert.equal(await button.getAttribute('aria-controls'), await content.getAttribute('id'),
        'The disclosure control must identify its own text')
      await compact(content, 'Collapsed card')
      const buttonBox = await button.boundingBox()
      assert.ok(buttonBox.width >= 44 && buttonBox.height >= 44, 'Disclosure must meet the phone tap-target contract')
      const url = page.url()
      const pageCount = context.pages().length
      await toggleDisclosure(disclosure, true, 'Enter')
      assert.equal(await content.textContent(), item.rawContent, 'Expansion must preserve every character of the saved note')
      const expandedMetrics = await content.evaluate(element => ({ height: element.clientHeight, fullHeight: element.scrollHeight }))
      assert.ok(expandedMetrics.height >= expandedMetrics.fullHeight - 1, 'Expanded text must not remain visually clipped')
      assert.equal(page.url(), url, 'Expansion must remain on the current page')
      assert.equal(context.pages().length, pageCount, 'Expansion must not open another page')
      await noOverflow(page)
      await toggleDisclosure(disclosure, false, 'Space')
      await compact(content, 'Collapsed card after keyboard activation')
      assert.ok(await button.evaluate(element => document.activeElement === element), 'Keyboard focus must remain on the toggle')
      await page.waitForFunction(element => {
        const bounds = element.getBoundingClientRect()
        return bounds.top >= -1 && bounds.bottom <= innerHeight + 1
      }, await button.elementHandle())
      assert.deepEqual(writes, [], 'Opening or closing text must not issue archive writes')
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.locator('.sketchbook-app').waitFor()
      await page.locator('.study-tile').filter({ hasText: marker }).first().locator('.text-disclosure-toggle').first().waitFor()
      const afterResponse = await page.request.get(`${baseURL}/api/data`)
      assert.deepEqual(await afterResponse.json(), archive, 'Disclosure and reload must not alter the archive')
    } finally { await context.close() }
  })
}

test('NOTE-02: short text stays plain and expanding a long note survives resize', { timeout: 120_000 }, async () => {
  const { context, page, writes } = await openPage(1440)
  try {
    const shortCard = page.locator('.study-tile').filter({ hasText: 'Oryzo ai' }).first()
    await shortCard.waitFor()
    assert.equal(await shortCard.locator('.text-disclosure-toggle').count(), 0, 'Short text must not show a redundant disclosure')
    const disclosure = page.locator('.study-tile').filter({ hasText: marker }).first().locator('.expandable-text').filter({ hasText: marker })
    await toggleDisclosure(disclosure, true)
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const content = disclosure.locator('.expandable-text-content')
      await page.waitForFunction(element => element.clientHeight >= element.scrollHeight - 1, await content.elementHandle())
      assert.equal(await disclosure.locator('.text-disclosure-toggle').getAttribute('aria-expanded'), 'true',
        'Resizing must not strand expanded text without its collapse control')
      await noOverflow(page)
    }
    await toggleDisclosure(disclosure, false)
    await compact(disclosure.locator('.expandable-text-content'), 'Card after resize and collapse')
    await page.waitForFunction(element => {
      const bounds = element.getBoundingClientRect()
      return bounds.top >= -1 && bounds.bottom <= innerHeight + 1
    }, await disclosure.locator('.text-disclosure-toggle').elementHandle())
    assert.deepEqual(writes, [])
  } finally { await context.close() }
})

for (const width of [320, 1440]) {
  test(`NOTE-03: Library keeps a compact row and the complete note in adjacent details at ${width}px`, { timeout: 120_000 }, async () => {
    const { context, page, writes, item } = await openPage(width)
    try {
      await page.locator('.sketch-nav button').filter({ hasText: 'index' }).click()
      await page.getByRole('textbox', { name: 'Search studies' }).fill(marker)
      const row = page.locator('.index-row').filter({ hasText: marker }).first()
      await row.waitFor()
      const summary = row.locator('span.font-hand')
      await compact(summary, 'Library result preview', 3)
      assert.equal(await row.locator('button').count(), 0, 'Library row buttons must not contain nested disclosure buttons')
      await row.click()
      const disclosure = page.locator('.detail-content .expandable-text').filter({ hasText: marker })
      await compact(disclosure.locator('.expandable-text-content'), 'Initial detail preview')
      const url = page.url()
      await toggleDisclosure(disclosure, true)
      assert.equal(await disclosure.locator('.expandable-text-content').textContent(), item.rawContent)
      assert.equal(page.url(), url, 'Full note belongs in the existing detail panel')
      await toggleDisclosure(disclosure, false)
      await compact(disclosure.locator('.expandable-text-content'), 'Detail after collapse')
      await noOverflow(page)
      assert.deepEqual(writes, [])
    } finally { await context.close() }
  })
}
