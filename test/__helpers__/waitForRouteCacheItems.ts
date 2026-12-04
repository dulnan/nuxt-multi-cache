import { vi } from 'vitest'
import getRouteCacheItems from './getRouteCacheItems'

type RouteCacheItems = Awaited<ReturnType<typeof getRouteCacheItems>>

/**
 * Get the route cache items once the cache contains the given number of them.
 *
 * A route is stored in the afterResponse hook, when the response has already
 * been sent. A test that reads the cache right after a request can therefore
 * be faster than the storage, especially with the file system driver.
 */
export default function (count: number): Promise<RouteCacheItems> {
  return vi.waitFor(
    async () => {
      const items = await getRouteCacheItems()
      if (items.length !== count) {
        throw new Error(
          `Expected ${count} route cache items, but got ${items.length}.`,
        )
      }
      return items
    },
    { timeout: 5000, interval: 50 },
  )
}
