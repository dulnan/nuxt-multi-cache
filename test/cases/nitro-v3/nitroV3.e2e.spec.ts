import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import { setup, $fetch, useTestContext } from '@nuxt/test-utils/e2e'
import { describe, expect, test } from 'vitest'

// Needs Nuxt 4.7 or higher and the nitro package (Nitro v3), which are not in
// the lockfile. CI installs them in a separate job that sets this variable.
const enabled = !!process.env.TEST_NITRO_V3

const rootDir = path.resolve(__dirname, './nuxt')

if (enabled) {
  await setup({
    server: true,
    logLevel: 0,
    runner: 'vitest',
    build: true,
    rootDir,
  })
}

function getValue(html: string, id: string): string | undefined {
  return html.match(new RegExp(`<div id="${id}">([^<]+)</div>`))?.[1]
}

describe.skipIf(!enabled)('With Nitro v3', () => {
  test('the server is built with Nitro v3', async () => {
    const outputDir = useTestContext().nuxt!.options.nitro.output!.dir!
    const nitroJson = JSON.parse(
      await readFile(path.resolve(outputDir, 'nitro.json'), 'utf-8'),
    )
    expect(nitroJson.versions.nitro).toMatch(/^3\./)
  })

  test('the module does not set Nitro config options that Nitro v3 does not support', async () => {
    const { stdout, stderr } = await promisify(execFile)(
      'npx',
      ['nuxi', 'prepare', rootDir],
      { env: { ...process.env, NO_COLOR: '1' } },
    )
    const output = stdout + stderr

    // Makes sure that the output contains the warnings.
    expect(output).toContain('Types generated')
    expect(output).not.toContain('NUXT_B9001')
    expect(output).not.toContain('no longer supported by Nitro v3')
  })

  test('the data cache and the component cache return cached items', async () => {
    const first = await $fetch<string>('/')
    const second = await $fetch<string>('/')

    for (const id of ['data', 'component']) {
      const value = getValue(first, id)
      expect(value).toMatch(/^0\.\d+$/)
      expect(getValue(second, id)).toEqual(value)
    }
  })
})
