import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { chromium } from '@playwright/test'

// Explicit opt-in is required. Use only a disposable copy of the real archive.
// Run separately from the read-only suite so concurrent mutation cannot affect it.
const writesEnabled = process.env.AVI_ALLOW_TEST_WRITES === '1'
const configuredURL = process.env.AVI_TEST_URL

test('READ-09: real project note capture, search, reload, review/undo, and JSON export', {
  skip: !writesEnabled ? 'Set AVI_ALLOW_TEST_WRITES=1 and AVI_TEST_URL for a disposable archive preview' : false,
  timeout: 120_000,
}, async () => {
  assert.ok(configuredURL, 'A disposable preview URL must be explicitly provided')
  const url = new URL(configuredURL)
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname) && url.port === '3001',
    'Mutation integration is restricted to the disposable loopback preview on port 3001')
  const documentText = await readFile(new URL('../../DAILY-USE-PLAN.md', import.meta.url), 'utf8')
  const marker = `AVI daily-use integration ${Date.now()}`
  const content = `${marker}\n\n${documentText}`
  const why = 'Keep the actual daily-use plan available while improving AVI.'
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}),
  })
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, acceptDownloads: true })
  const page = await context.newPage()
  const getArchive = async () => {
    const response = await page.request.get(`${url.origin}/api/data`)
    assert.ok(response.ok(), 'Real archive API must return success')
    const body = await response.json()
    assert.ok(body.ok && body.data?.items, 'Real archive API must contain items')
    return body.data
  }
  const waitForArchive = async (predicate, description) => {
    for (let attempt = 0; attempt < 80; attempt++) {
      const data = await getArchive()
      if (predicate(data)) return data
      await new Promise(resolve => setTimeout(resolve, 250))
    }
    assert.fail(description)
  }

  try {
    await page.goto(url.origin, { waitUntil: 'domcontentloaded', timeout: 120_000 })
    await page.locator('.sketchbook-app').waitFor({ timeout: 60_000 })
    const before = await getArchive()
    await page.getByRole('textbox', { name: 'Link or note content' }).fill(content)
    await page.getByRole('textbox', { name: 'Why are you saving this?' }).fill(why)
    await page.locator('.pin-submit').click()
    const saved = await waitForArchive(data => Object.values(data.items).some(item => item.rawContent === content),
      'The actual document must persist in SQLite after capture')
    const item = Object.values(saved.items).find(record => record.rawContent === content)
    assert.equal(item.whyISavedThis, why)
    assert.equal(Object.keys(saved.items).length, Object.keys(before.items).length + 1)

    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.locator('.sketchbook-app').waitFor()
    await page.locator('.sketch-nav button').filter({ hasText: 'index' }).click()
    await page.getByRole('textbox', { name: 'Search studies' }).fill(marker)
    assert.equal(await page.locator('.index-row').count(), 1, 'Search must retrieve the actual saved note after reload')
    await page.locator('.index-row').click()
    assert.ok((await page.locator('.detail-content').textContent()).includes(why), 'Saved context must remain readable after reload')
    const afterReload = await getArchive()
    assert.equal(afterReload.items[item.id].rawContent, content)
    assert.equal(afterReload.items[item.id].whyISavedThis, why)

    // Existing sample suggestions are real archive data and use the local review path.
    const reviewItem = Object.values(afterReload.items).find(record =>
      !record.deletedAt && record.origin === 'seed' && Object.values(record.fields).some(field => field?.state === 'suggested'))
    assert.ok(reviewItem, 'Disposable real archive must contain a sample suggestion for review/undo integration')
    await page.getByRole('textbox', { name: 'Search studies' }).fill(reviewItem.title || reviewItem.url || '')
    const candidate = page.locator('.index-row').filter({ hasText: reviewItem.title || new URL(reviewItem.url).hostname }).first()
    await candidate.click()
    await page.getByRole('button', { name: 'stamp study', exact: true }).click()
    await waitForArchive(data => Object.values(data.items[reviewItem.id].fields).every(field => field?.state !== 'suggested'),
      'Review confirmation must persist in SQLite')
    await page.locator('.footer-undo').click()
    const restored = await waitForArchive(data => JSON.stringify(data.items[reviewItem.id].fields) === JSON.stringify(reviewItem.fields),
      'Undo must restore the exact previous suggestion fields')
    assert.deepEqual(restored.items[reviewItem.id].fields, reviewItem.fields)

    await page.locator('.tools-select').click()
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'export archive JSON', exact: true }).click()
    const download = await downloadPromise
    assert.equal(await download.failure(), null, 'Archive export must download successfully')
    const exportPath = await download.path()
    const exported = JSON.parse(await readFile(exportPath, 'utf8'))
    assert.equal(exported.app, 'avi')
    assert.ok(exported.items.some(record => record.id === item.id && record.rawContent === content),
      'JSON export must contain the actual captured document')
    assert.ok(exported.items.some(record => record.id === reviewItem.id), 'Reviewed item must remain in the export')
  } finally {
    await context.close()
    await browser.close()
  }
})
