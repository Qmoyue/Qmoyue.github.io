import { expect, test } from './site'

test('小屏友链环绕切换，签名与访问地址跟随当前朋友', async ({ origin, page }) => {
  await page.setViewportSize({ width: 497, height: 884 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(origin + '/friends/')
  const wheel = page.getByRole('list', { name: '友链' })
  const active = wheel.getByRole('link')
  const signature = page.getByText('越平静，越汹涌。')
  await expect(signature).toBeInViewport()
  await expect(page.getByRole('link', { name: '访问 Nick Chen' })).toHaveAttribute('href', 'https://www.nickchen.top/')
  await active.press('ArrowUp')
  await expect(active).toHaveAccessibleName('访问 AMOUR')
  await expect(active).toHaveAttribute('href', 'https://changee25.github.io/')
  await expect(page.getByText('雾失楼台，月迷津渡', { exact: true })).toBeInViewport()
  await expect(signature).toBeHidden()
  await active.press('ArrowUp')
  await expect(active).toContainText('Maxton')
  await expect(page.getByText('Attention Is All You Need.')).toBeVisible()
  const next = page.getByRole('button', { name: '下一位朋友' })
  await next.click()
  await expect(active).toContainText('AMOUR')
  await next.click()
  await expect(active).toContainText('Nick Chen')
  await page.getByRole('button', { name: '选择 wuye' }).click()
  await expect(page.getByRole('link', { name: '访问 wuye' })).toHaveAttribute('href', 'https://www.mgoyy.cn/')
  await active.hover()
  await page.mouse.wheel(0, 100)
  await expect(active).toContainText('jsnow')
  await expect(page.getByText('北美大豆包，超级基米王')).toBeVisible()
})

test('横屏手机能直接点相邻友链，当前朋友和签名都在屏内', async ({ origin, browser }) => {
  const page = await browser.newPage({
    viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  })
  await page.goto(origin + '/friends/')
  const wheel = page.getByRole('list', { name: '友链' })
  const next = wheel.getByRole('button', { name: '选择 wuye' })
  await expect(next).toBeInViewport({ ratio: 1 })
  await next.tap()
  await expect(wheel.getByRole('link', { name: '访问 wuye' })).toBeInViewport({ ratio: 1 })
  await expect(page.getByText('我能学一辈子网安吗')).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.close()
})

test('友链上短拖不打开外站，重播页眉签名保留当前选择', async ({ origin, page }) => {
  await page.goto(origin + '/friends/')
  await page.getByRole('button', { name: '选择 wuye' }).click()
  const active = page.getByRole('link', { name: '访问 wuye' })
  await expect(active).toBeInViewport()
  await active.hover()
  const box = (await active.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.down()
  await page.mouse.move(x, y + 15, { steps: 3 })
  await page.mouse.up()
  await expect(active).toBeInViewport()
  const replay = page.getByRole('button', { name: '重播 Moyue 签名动画' })
  await replay.click()
  await replay.press('Enter')
  await expect(page).toHaveURL(origin + '/friends/')
  await expect(active).toBeInViewport()
})

test('头像慢加载时只露出当前朋友的首字，下载完成再显示头像', async ({ origin, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(origin + '/friends/')
  const avatar = page.locator('main img')
  await avatar.evaluate((img: HTMLImageElement) => img.decode())

  // 只延后下一张真实图片的请求。加载时 currentSrc 可能为空，屏幕却还留着旧图。
  const download = Promise.withResolvers<void>()
  await page.route('**/_astro/wuye.*', async route => {
    await download.promise
    await route.continue()
  }, { times: 1 })

  const initial = page.getByText('w', { exact: true })
  try {
    await page.getByRole('button', { name: '选择 wuye' }).click()
    await expect(page.getByRole('link', { name: '访问 wuye' })).toBeVisible()
    await expect(initial).toBeVisible()
    const visible = await initial.screenshot()
    const uncovered = await initial.screenshot({ style: 'main img { visibility: hidden !important; }' })
    expect(visible.equals(uncovered), '新图未到时，首字应完全露出').toBe(true)
  } finally {
    download.resolve()
  }
  await avatar.evaluate((img: HTMLImageElement) => img.decode())
  await expect(avatar).toHaveAttribute('src', /\/wuye\./)
})
