import { defineNuxtConfig } from 'nuxt/config'
import NuxtMultiCache from './../../../../src/module'

// Nuxt builds the server with Nitro v3 because the package.json of this app
// lists the nitro package.
export default defineNuxtConfig({
  modules: [NuxtMultiCache],

  multiCache: {
    component: {
      enabled: true,
    },
    data: {
      enabled: true,
    },
  },

  compatibilityDate: '2025-04-27',
})
