import path from 'path'
import { setup } from '@nuxt/test-utils/e2e'
import { vi, describe, test, expect } from 'vitest'
import type { ModuleOptions } from '../src/build/options'
import { createPageWithoutHydration, sleep } from './__helpers__'
import purgeAll from './__helpers__/purgeAll'
import getRouteCacheItems from './__helpers__/getRouteCacheItems'
import purgeTags from './__helpers__/purgeTags'
import waitForRouteCacheItems from './__helpers__/waitForRouteCacheItems'

vi.mock('#nuxt-multi-cache/config', () => {
  return {
    get isServer() {
      return true
    },
    debug: false,
    isTestMode: true,
  }
})

const multiCache: ModuleOptions = {
  route: {
    enabled: true,
  },
  data: {
    enabled: true,
  },
  api: {
    enabled: true,
    authorization: false,
    cacheTagInvalidationDelay: 10,
  },
}

const nuxtConfig: any = {
  multiCache,
}

await setup({
  server: true,
  logLevel: 0,
  runner: 'vitest',
  build: true,
  browser: false,
  rootDir: path.resolve(__dirname, './../playground-disk'),
  nuxtConfig,
})

describe('Caching with the file system driver', () => {
  test('loads the server options from the server dir', async () => {
    await purgeAll()
    await createPageWithoutHydration('/cachedPageFromDisk', 'de')
    const items = await waitForRouteCacheItems(1)

    // The cache key prefix is defined in the server options. The playground
    // has no app directory, so this also covers the "classic" folder structure.
    expect(items[0]?.key).toMatch(/^de--/)
  })

  test('correctly serves a cached page', async () => {
    await purgeAll()
    const page1 = await createPageWithoutHydration('/cachedPageFromDisk', 'en')
    const text1 = await page1.locator('#random-number').innerText()
    await waitForRouteCacheItems(1)
    const page2 = await createPageWithoutHydration('/cachedPageFromDisk', 'en')
    const text2 = await page2.locator('#random-number').innerText()

    expect(text1).toEqual(text2)

    await purgeAll()

    const page3 = await createPageWithoutHydration('/cachedPageFromDisk', 'en')
    const text3 = await page3.locator('#random-number').innerText()
    expect(text3).to.not.equal(text1)

    // So that the route isn't stored during the next test, after its purge.
    await waitForRouteCacheItems(1)
  })

  test('correctly returns a cached component', async () => {
    await purgeAll()

    const page1 = await createPageWithoutHydration('/cachedComponent', 'en')
    const text1 = await page1.locator('#cached-component-number').innerText()
    const page2 = await createPageWithoutHydration('/cachedComponent', 'en')
    const text2 = await page2.locator('#cached-component-number').innerText()

    expect(text1).toEqual(text2)

    await purgeAll()

    const page3 = await createPageWithoutHydration('/cachedComponent', 'en')
    const text3 = await page3.locator('#cached-component-number').innerText()
    expect(text3).to.not.equal(text1)
  })

  test('correctly invalidates by tag for FS cache items', async () => {
    await purgeAll()
    await createPageWithoutHydration('/cachedPageFromDisk', 'en')
    await waitForRouteCacheItems(1)
    await purgeTags('test_tag')
    await sleep(1000)

    const data2 = await getRouteCacheItems()
    expect(data2).toHaveLength(0)
  })
})
