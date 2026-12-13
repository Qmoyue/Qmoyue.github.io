import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'

export default defineConfig({
  site: 'https://qmoyue.github.io',
  output: 'static',
  trailingSlash: 'always',
  integrations: [vue()],
  redirects: {
    '/me': '/#verse',
    '/about': '/#verse',
    '/project': '/#outro',
  },
  prerenderConflictBehavior: 'error',
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
})
