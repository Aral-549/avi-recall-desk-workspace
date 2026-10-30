import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

test('BUILD-01: production build avoids Turbopack on the mounted workspace', async () => {
  const packageJson = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'))

  assert.match(packageJson.scripts?.build ?? '', /next build --webpack/)
})
