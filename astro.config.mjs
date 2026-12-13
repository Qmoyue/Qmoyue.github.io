import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'

// 首页、归档和友链共用运行时与输入处理，避免小模块串行加载。
const codeSplitting = {
  groups: [
    { name: 'vue', test: /@vue\/|plugin-vue:export-helper/ },
    { name: 'controls', test: /src\/lib\/(menuFocus|track|wheelInput)\.ts$/ },
  ],
}

// 普通文字继承代码块的配色。任一主题有差异或带有其他属性就保留原标签。
const compactCode = {
  name: 'compact-code',
  preprocess() { this.options.mergeSameStyleTokens = true },
  line(line) {
    const defaults = this.pre.properties.style.toLowerCase().split(';')
    line.children = line.children.flatMap(token => {
      const style = token.properties?.style
      const plain = style && Object.keys(token.properties).length === 1
        && style.toLowerCase().split(';').every(rule => defaults.includes(rule))
      return plain ? token.children : token
    })
  },
}

export default defineConfig({
  site: 'https://qmoyue.github.io',
  output: 'static',
  trailingSlash: 'always',
  integrations: [vue({ features: { optionsAPI: false } })],
  prefetch: true,
  vite: {
    build: { rolldownOptions: { output: { codeSplitting } } },
  },
  redirects: {
    '/me': '/#verse',
    '/about': '/#verse',
    '/project': '/#outro',
  },
  prerenderConflictBehavior: 'error',
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      transformers: [compactCode],
    },
  },
})
