import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from '@playwright/test'

// Run against the real local AVI server. These cases never submit archive changes.
// Long-content stress changes only the rendered DOM in an isolated browser context.
const baseURL = process.env.AVI_TEST_URL || 'http://127.0.0.1:3000'
let browser

before(async () => {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}),
  })
})
after(async () => { await browser?.close() })

async function openPage(width = 390, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, ...options })
  const page = await context.newPage()
  await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 120_000 })
  await page.locator('.sketchbook-app').waitFor({ timeout: 60_000 })
  return { context, page }
}

async function noPageOverflow(page, label) {
  const sizes = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }))
  assert.ok(sizes.document <= sizes.viewport + 1 && sizes.body <= sizes.viewport + 1,
    `${label}: horizontal overflow ${JSON.stringify(sizes)}`)
}

async function withinViewport(locator, label) {
  const box = await locator.boundingBox()
  assert.ok(box, `${label}: element must be visible`)
  const width = await locator.page().evaluate(() => innerWidth)
  assert.ok(box.x >= -1 && box.x + box.width <= width + 1,
    `${label}: outside viewport: ${JSON.stringify(box)}`)
}

async function readable(locator, label, { interfaceFont = false } = {}) {
  const records = await locator.evaluateAll(elements => elements.filter(element => element.getClientRects().length).map(element => {
    const css = getComputedStyle(element)
    return { text: element.textContent?.trim().slice(0, 70), size: parseFloat(css.fontSize), family: css.fontFamily,
      expected: getComputedStyle(document.documentElement).getPropertyValue('--font-interface').trim().split(',')[0].replaceAll('"', '').replaceAll("'", '') }
  }))
  assert.ok(records.length, `${label}: no visible matching elements`)
  for (const record of records) {
    assert.ok(record.size >= 16, `${label}: text below 16px: ${JSON.stringify(record)}`)
    if (interfaceFont) {
      const actual = record.family.split(',')[0].replaceAll('"', '').replaceAll("'", '').trim()
      assert.equal(actual, record.expected, `${label}: functional text uses a different font: ${JSON.stringify(record)}`)
    }
  }
}

async function targets(page, label) {
  const small = await page.locator('.sketchbook-app button, .sketchbook-app select, .sketchbook-app a').evaluateAll(elements =>
    elements.filter(element => element.getClientRects().length && !element.disabled).map(element => {
      const box = element.getBoundingClientRect()
      return { label: element.getAttribute('aria-label') || element.textContent?.trim().slice(0, 70), width: box.width, height: box.height }
    }).filter(box => box.width < 43.5 || box.height < 43.5))
  assert.deepEqual(small, [], `${label}: tap targets below 44px`)
}

for (const width of [320, 390, 768, 1440]) {
  test(`READ-01: real archive reflows through all four views at ${width}px`, async () => {
    const { context, page } = await openPage(width)
    try {
      await noPageOverflow(page, 'Desk')
      await readable(page.locator('.capture-text, .capture-why, .hero-description'), 'Desk reading text', { interfaceFont: true })
      await readable(page.locator('.nav-sketch'), 'Navigation', { interfaceFont: true })
      await targets(page, 'Desk')
      for (const [label, selector] of [['triage', '.review-page'], ['index', '.index-page'], ['ask avi', '.ask-page']]) {
        await page.locator('.sketch-nav button').filter({ hasText: label }).click()
        await page.locator(selector).waitFor()
        await noPageOverflow(page, label)
        await targets(page, label)
      }
      await readable(page.locator('.ask-prompts button, .ask-form input'), 'Ask controls', { interfaceFont: true })
    } finally { await context.close() }
  })
}

test('READ-02: menu metadata is readable and new-room dialog stays inside a narrow viewport', async () => {
  const { context, page } = await openPage(320)
  try {
    await page.locator('.room-select').click()
    await withinViewport(page.locator('.room-menu'), 'Room menu')
    await readable(page.locator('.room-menu .font-type'), 'Room menu metadata')
    await targets(page, 'Room menu')
    await page.getByRole('menuitem', { name: /new room/ }).click()
    await withinViewport(page.getByRole('dialog'), 'New-room dialog')
    await readable(page.getByRole('textbox', { name: 'Room name' }), 'Room name', { interfaceFont: true })
    await targets(page, 'New-room dialog')
    await page.getByRole('button', { name: 'Close', exact: true }).click()
    await page.locator('.tools-select').click()
    await withinViewport(page.locator('.tools-menu'), 'Tools menu')
    await readable(page.locator('.tools-menu .font-type'), 'Tools menu metadata')
    await noPageOverflow(page, 'Open menus')
  } finally { await context.close() }
})

test('READ-03: empty search instructions use the reading face and clear filters restores actual records', async () => {
  const { context, page } = await openPage()
  try {
    await page.locator('.sketch-nav button').filter({ hasText: 'index' }).click()
    const before = await page.locator('.index-row').count()
    await page.getByRole('textbox', { name: 'Search studies' }).fill('no-match-avi-regression-810fcffb')
    await page.locator('.index-empty').waitFor()
    await readable(page.locator('.index-empty, .detail-empty'), 'Empty-state instructions', { interfaceFont: true })
    await noPageOverflow(page, 'Empty search')
    await page.getByRole('button', { name: 'clear filters', exact: true }).click()
    assert.equal(await page.locator('.index-row').count(), before, 'Clearing filters must restore actual archive results')
  } finally { await context.close() }
})

test('READ-04: long unbroken content does not escape cards, menu, or detail (DOM-only stress)', async () => {
  const { context, page } = await openPage(320)
  try {
    const longText = 'https://example.test/' + 'long-unbroken-reference'.repeat(20)
    await page.locator('.study-tile h3, .tile-summary').first().evaluate((element, text) => { element.textContent = text }, longText)
    await noPageOverflow(page, 'Long card content')
    await page.locator('.room-select > span').evaluate((element, text) => { element.textContent = text }, longText)
    await noPageOverflow(page, 'Long selected room')
    await page.locator('.room-select').click()
    await page.getByRole('menuitem').first().evaluate((element, text) => { element.firstChild.textContent = text }, longText)
    await noPageOverflow(page, 'Long room menu item')
    await page.locator('.room-select').click()
    await page.locator('.sketch-nav button').filter({ hasText: 'index' }).click()
    const first = page.locator('.index-row').first()
    if (await first.count()) {
      await first.click()
      await page.locator('.detail-content p').first().evaluate((element, text) => { element.textContent = text }, longText)
      await noPageOverflow(page, 'Long detail content')
    }
  } finally { await context.close() }
})

test('READ-05: keyboard focus is visible and a 720px reflow viewport supports 200% of 1440px', async () => {
  const { context, page } = await openPage(720)
  try {
    await page.keyboard.press('Tab')
    const focused = await page.evaluate(() => {
      const element = document.activeElement
      const css = getComputedStyle(element)
      return { tag: element.tagName, outline: css.outlineStyle, width: parseFloat(css.outlineWidth) }
    })
    assert.notEqual(focused.tag, 'BODY', 'Tab must reach a control')
    assert.notEqual(focused.outline, 'none', 'Keyboard focus must remain visible')
    assert.ok(focused.width >= 2, 'Focus outline must be visible')
    await noPageOverflow(page, '200% reflow equivalent')
  } finally { await context.close() }
})

test('READ-06: reduced-motion preference suppresses control transitions', async () => {
  const { context, page } = await openPage(390, { reducedMotion: 'reduce' })
  try {
    const durations = await page.locator('.touch-box').evaluateAll(elements => elements.map(element => getComputedStyle(element).transitionDuration))
    for (const value of durations) {
      assert.ok(value.split(',').every(duration => parseFloat(duration) <= 0.001), `Reduced motion transition: ${value}`)
    }
  } finally { await context.close() }
})

test('READ-07: real archive survives navigation and reload without archive writes', async () => {
  const { context, page } = await openPage()
  try {
    const response = await page.request.get(`${baseURL}/api/data`)
    assert.ok(response.ok(), 'Real local archive API must be reachable')
    const before = await response.json()
    assert.ok(before.data?.items && typeof before.data.items === 'object', 'Archive must return actual item records')
    await page.locator('.sketch-nav button').filter({ hasText: 'index' }).click()
    const count = await page.locator('.index-row').count()
    assert.equal(count, Object.values(before.data.items).filter(item => !item.deletedAt).length)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.locator('.sketchbook-app').waitFor()
    const afterResponse = await page.request.get(`${baseURL}/api/data`)
    assert.deepEqual(await afterResponse.json(), before, 'Read-only UI navigation must not change archived records')
  } finally { await context.close() }
})

test('READ-08: new-room dialog receives focus, traps Tab, and Escape restores its trigger', async () => {
  const { context, page } = await openPage(390)
  try {
    for (const source of ['room', 'tools']) {
      const trigger = page.locator(source === 'room' ? '.room-select' : '.tools-select')
      await trigger.click()
      await page.getByRole(source === 'room' ? 'menuitem' : 'button', {
        name: source === 'room' ? /new room/ : 'new project room',
      }).click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      const name = page.getByRole('textbox', { name: 'Room name' })
      assert.ok(await name.evaluate(element => element === document.activeElement),
        `${source}: opening modal must focus the room-name input`)
      await name.fill('Keyboard regression (not submitted)')
      for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
        await page.keyboard.press(key)
        assert.ok(await dialog.evaluate(element => element.contains(document.activeElement)),
          `${source}: ${key} must keep focus inside the modal`)
      }
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.ok(await trigger.evaluate(element => element === document.activeElement),
        `${source}: Escape must restore focus to the menu trigger`)
    }
  } finally { await context.close() }
})
