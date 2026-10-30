import assert from 'node:assert/strict'
import { access, readFile, stat } from 'node:fs/promises'
import { test } from 'node:test'

const expectedFonts = [
  'Figtree-wght.ttf',
  'CabinSketch-Regular.ttf',
  'CabinSketch-Bold.ttf',
  'ReenieBeanie-Regular.ttf',
  'CutiveMono-Regular.ttf',
]

test('FONT-01: production fonts are self-hosted and need no build-time network access', async () => {
  const layout = await readFile(new URL('../../app/layout.tsx', import.meta.url), 'utf8')

  assert.doesNotMatch(layout, /next\/font\/google|fonts\.(?:googleapis|gstatic)\.com/)
  assert.match(layout, /next\/font\/local/)

  for (const fileName of expectedFonts) {
    const fontUrl = new URL(`../../app/fonts/${fileName}`, import.meta.url)
    await access(fontUrl)
    assert.ok((await stat(fontUrl)).size > 0, `${fileName} must contain a local font`)
    assert.match(layout, new RegExp(fileName.replace('.', '\\.')))
  }
})
