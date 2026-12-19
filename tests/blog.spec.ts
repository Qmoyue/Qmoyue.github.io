import { expect, test } from './site'

test('从首页用键盘找题解，进入正文后能回到列表', async ({ origin, page }) => {
  await page.goto(origin)
  await page.getByRole('navigation').getByRole('link', { name: /blog/i }).click()
  const search = page.getByRole('searchbox')
  await expect(search).toBeEnabled()
  await page.keyboard.press('/')
  await expect(search).toBeFocused()
  await search.fill('SUCTF2026')
  const result = page.getByRole('main').getByRole('link', { name: /SUCTF2026/ })
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(1)
  await search.press('ArrowDown')
  await expect(result).toBeFocused()
  await result.press('Enter')
  await expect(page).toHaveURL(origin + '/blog/wp/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('SUCTF2026 Web 解出汇总')
  await page.getByRole('link', { name: '返回 Blog' }).click()
  await expect(page).toHaveURL(origin + '/blog/')
  await expect(search).toHaveValue('SUCTF2026')
  await expect(result).toBeInViewport()
  await expect(result).toBeFocused()
})

test('在全部文章和单个分类间切换，跨分类搜索后能回到原选择', async ({ origin, page }) => {
  await page.goto(origin + '/blog/')
  const main = page.getByRole('main')
  const search = main.getByRole('searchbox')
  const category = (name: string) => main.getByRole('radio', { name })
  const article = main.getByRole('link', { name: /数据库识别/ })
  const other = main.getByRole('link', { name: /React2shell/i })
  await expect(category('全部文章')).toBeChecked()
  await expect(article).toBeVisible()
  await expect(other).toBeVisible()

  await category('CTF').check()
  await expect(article).toHaveCount(0)
  await page.keyboard.press('ArrowDown')
  await expect(category('基础漏洞学习')).toBeChecked()
  await expect(article).toBeVisible()
  await expect(other).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(main.getByRole('link').first()).toBeFocused()

  await page.keyboard.press('/')
  await search.fill('CVE React')
  await expect(other).toBeVisible()
  await search.press('ArrowDown')
  await expect(other).toBeFocused()
  await other.press('Escape')
  await expect(search).toBeFocused()
  await expect(category('基础漏洞学习')).toBeChecked()
  await expect(article).toBeVisible()
  await expect(other).toHaveCount(0)

  await category('Daily').check()
  await expect(main.getByText('还没有文章')).toBeVisible()
  await expect(main.getByRole('link')).toHaveCount(0)
  await category('全部文章').check()
  await expect(other).toBeVisible()
})

test('从长列表打开文章，后退和正文返回都能接着浏览原分类', async ({ origin, page }) => {
  await page.setViewportSize({ width: 390, height: 740 })
  await page.goto(origin + '/blog/')
  const topic = page.getByRole('radio', { name: '基础漏洞学习' })
  await topic.check()
  const link = page.getByRole('main').getByRole('link').last()
  await link.scrollIntoViewIfNeeded()
  const position = await page.evaluate(() => window.scrollY)
  expect(position).toBeGreaterThan(0)
  for (const back of ['browser', 'article']) {
    await link.click()
    await expect(page.getByRole('article')).toBeVisible()
    if (back === 'browser') await page.goBack()
    else await page.getByRole('link', { name: '返回 Blog' }).click()
    await expect(topic).toBeChecked()
    await expect(link).toBeInViewport()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(position, 0)
  }
})

test('手机切换昼夜后保留查询，打开长文时页面宽度稳定', async ({ origin, browser }) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true,
    reducedMotion: 'reduce', colorScheme: 'light',
  })
  await page.goto(origin + '/blog/')
  const search = page.getByRole('searchbox')
  await search.fill('Q CTF2025')
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(1)
  await page.getByRole('button', { name: '夜间模式' }).tap()
  await expect(search).toHaveValue('Q CTF2025')
  await page.getByRole('link', { name: /Q CTF2025/ }).tap()
  await expect(page.getByRole('article')).toBeVisible()
  await expect(page.locator('body')).toHaveCSS('color-scheme', 'dark')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.close()
})

test('关闭 JavaScript 后，仍能通过订阅中的链接或列表阅读同一篇文章', async ({ origin, browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto(origin + '/blog/')
  const link = page.getByRole('link', { name: /moectf2025/i })
  const feed = await page.request.get(origin + '/rss.xml')
  await link.click()
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
  expect(await feed.text()).toContain('<link>' + canonical + '</link>')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('moectf2025 Web 题解汇总')
  await expect(page.getByRole('article').getByRole('heading', { level: 2 }).first()).toBeVisible()
  await page.close()
})

test('用目录跳到四级标题，刷新或后退后仍能找到对应的小节', async ({ origin, page }) => {
  await page.goto(origin + '/blog/moectf2025-web-writeup/')
  const outline = page.getByRole('navigation', { name: '文章目录' })
  const subheading = page.getByRole('heading', { level: 4 }).first()
  const id = await subheading.getAttribute('id')
  const link = outline.getByRole('link', { name: await subheading.innerText(), exact: true })
  await link.press('Enter')
  await expect(link).toHaveAttribute('aria-current', 'location')
  expect(await page.evaluate(() => decodeURIComponent(location.hash.slice(1)))).toBe(id)
  await expect(subheading).toBeInViewport()
  const header = page.getByRole('banner')
  expect((await subheading.boundingBox())!.y).toBeGreaterThanOrEqual((await header.boundingBox())!.height)

  await page.reload()
  await expect(subheading).toBeInViewport()
  const last = outline.getByRole('link').last()
  await last.click()
  await expect(last).toHaveAttribute('aria-current', 'location')
  await page.goBack()
  await expect(link).toHaveAttribute('aria-current', 'location')
  await expect(link).toBeInViewport()
})

test('手机目录按需展开，选择小节后收起并露出正文', async ({ origin, page }) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto(origin + '/blog/wp/')
  const outline = page.getByRole('navigation', { name: '文章目录' })
  await expect(outline).toBeHidden()
  await page.getByText('目录', { exact: true }).click()
  await outline.getByRole('link').last().click()
  await expect(outline).toBeHidden()
  await expect(page.getByRole('heading', { level: 2 }).last()).toBeInViewport()
})

test('手机读到中段可再开目录，复制小节和折行都不打断当前位置', async ({ origin, browser }) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (url: string) => { document.body.dataset.copied = url } },
    })
  })
  await page.goto(origin + '/blog/moectf2025-web-writeup/')
  const summary = page.getByText('目录', { exact: true })
  const outline = page.getByRole('navigation', { name: '文章目录' })
  await summary.tap()
  const sixth = outline.getByRole('link').nth(5)
  await sixth.tap()
  await expect(outline).toBeHidden()
  await expect(summary).toBeInViewport()
  const target = page.locator('.reading :target')
  await expect(target).toBeInViewport({ ratio: 1 })
  const position = await page.evaluate(() => scrollY)
  await target.getByRole('link', { name: /复制小节链接/ }).tap()
  await expect(page.getByRole('status')).toHaveText('已复制小节链接')
  await expect(page.locator('body')).toHaveAttribute('data-copied', page.url())
  expect(await page.evaluate(() => scrollY)).toBe(position)

  const frame = page.locator('.reading :target ~ .code-frame').first()
  const wrap = frame.getByRole('button')
  await expect(wrap).toBeInViewport()
  await wrap.tap()
  await expect(wrap).toHaveAttribute('aria-pressed', 'true')
  expect(await frame.locator('pre').evaluate(pre => pre.scrollWidth <= pre.clientWidth + 1)).toBe(true)
  await wrap.tap()
  await expect(wrap).toHaveAttribute('aria-pressed', 'false')
  await summary.tap()
  await expect(sixth).toHaveAttribute('aria-current', 'location')
  await expect(sixth).toBeInViewport()
  const menu = page.getByRole('button', { name: '站点菜单' })
  await menu.tap()
  await expect(outline).toBeHidden()
  await expect(page.getByRole('navigation', { name: '主导航' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await page.getByRole('link', { name: '返回 Blog' }).tap()
  await expect(page).toHaveURL(origin + '/blog/')
  await page.close()
})

test('手机分类放得下时短划切换，放不下时横滑浏览、点按选中', async ({ origin, browser, browserName }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  })
  await page.goto(origin + '/blog/')
  const group = page.getByRole('radiogroup')
  const categories = group.getByRole('radio')
  const first = categories.first()
  const last = categories.last()
  await expect(first).toBeEnabled()
  const touch = browserName === 'chromium' ? await page.context().newCDPSession(page) : null
  async function swipe(distance: number) {
    const box = (await group.boundingBox())!
    const point = (dx: number) => [{ x: box.x + box.width - 30 - dx, y: box.y + box.height - 24 }]
    // Playwright 的移动 WebKit 只能模拟点按。短拖走指针事件，溢出时让浏览器横滚同一条分类栏。
    if (!touch) {
      const strip = group.locator('.strip')
      if (await strip.evaluate(rail => rail.scrollWidth > rail.clientWidth + 1)) {
        await expect(strip).toHaveCSS('overflow-x', 'auto')
        await strip.evaluate((rail, left) => rail.scrollBy({ left }), distance)
      } else {
        const [{ x, y }] = point(0)
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x - distance, y, { steps: 6 })
        await page.mouse.up()
      }
      return
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(0) })
    for (let i = 1; i <= 6; ++i) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(distance * i / 6) })
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  // 以后新增栏目可能默认就溢出。当前全放得下时，先验证短划，再模拟更宽的栏目。
  if (await group.locator('.strip').evaluate(rail => rail.scrollWidth <= rail.clientWidth + 1)) {
    await swipe(55)
    await expect(categories.nth(1)).toBeChecked()
    await first.tap()
    await expect(first).toBeChecked()
  }
  await page.addStyleTag({ content: '.strip label { min-width: 6.5rem !important }' })
  await expect(group).toHaveClass(/moreRight/)
  await swipe(240)
  await expect(group).toHaveClass(/moreLeft/)
  await expect(first).not.toBeInViewport()
  await expect(first).toBeChecked()
  await last.tap()
  await expect(last).toBeChecked()
  await expect(last).toBeInViewport({ ratio: 1 })
  await last.press('ArrowRight')
  await expect(first).toBeChecked()
  await expect(first).toBeInViewport({ ratio: 1 })
  await page.close()
})

test('大屏手机横放时，竖排分类换位不会误选移到指尖下的下一项', async ({ origin, browser }) => {
  const page = await browser.newPage({
    viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  })
  await page.goto(origin + '/blog/')
  const topic = page.getByRole('radio', { name: '基础漏洞学习' })
  await topic.tap()
  await expect(page.getByRole('link', { name: /数据库识别/ })).toBeVisible()
  await page.setViewportSize({ width: 412, height: 915 })
  await expect(topic).toBeChecked()
  await expect(topic).toBeInViewport({ ratio: 1 })
  await page.close()
})

test('分类转轮可用滚轮到达首屏外的栏目，移到列表后恢复普通滚动', async ({ origin, page }) => {
  await page.setViewportSize({ width: 1024, height: 570 })
  await page.goto(origin + '/blog/')
  const wheel = page.getByRole('radiogroup')
  await expect(page.getByRole('searchbox')).toBeEnabled()
  await wheel.hover()
  const categories = await wheel.getByRole('radio').all()
  for (const category of categories.slice(1)) {
    await page.mouse.wheel(0, 100)
    await expect(category).toBeChecked()
  }
  await categories.at(-1)!.press('ArrowRight')
  await expect(page.getByRole('radio', { name: '全部文章' })).toBeChecked()
  await page.getByRole('main').getByRole('link').first().hover()
  await page.mouse.wheel(0, 260)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
})
