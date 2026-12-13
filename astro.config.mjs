import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'

// 首页、归档和友链共用运行时与输入处理，避免小模块串行加载。
const codeSplitting = {
  groups: [
    { name: 'vue', test: /@vue\/|@astrojs\/vue\/dist\/client\.js|plugin-vue:export-helper/ },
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
    build: {
      // 签名和目录跨页面复用。只在单页用的小脚本仍由 Astro 决定是否内联。
      assetsInlineLimit: file => /(?:Autograph|ArticleOutline)\.astro/.test(file) ? false : undefined,
      rolldownOptions: { output: { codeSplitting } },
    },
    // 允许 Vue 渲染入口直接导出运行时，省去一次串行请求。
    plugins: [{
      name: 'shared-renderer',
      apply: 'build',
      applyToEnvironment: environment => environment.name === 'client',
      options: options => ({ ...options, preserveEntrySignatures: 'allow-extension' }),
    }],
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
