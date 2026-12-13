import { test as base } from '@playwright/test'
import { preview } from 'astro'

export { expect } from '@playwright/test'

// 每个测试进程复用自己的静态预览，避免抢占开发端口。
export const test = base.extend<{}, { origin: string }>({
  origin: [async ({}, use) => {
    const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' })
    try {
      await use('http://127.0.0.1:' + server.port)
    } finally {
      await server.stop()
    }
  }, { scope: 'worker' }],
})
