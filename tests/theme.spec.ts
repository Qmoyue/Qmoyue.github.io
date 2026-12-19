import { expect, test } from './site'
import type { Page } from '@playwright/test'

// 拉长本来只有几百毫秒的切换，确保第二次输入确实发生在转场中。
const hold = { content: ':root[data-rippling] { --ripple-time: 30s !important; }' }

async function waitForRipple(page: Page) {
  await page.waitForFunction(() => document.getAnimations().some(animation =>
    animation.effect instanceof KeyframeEffect && animation.effect.pseudoElement === '::view-transition-old(root)'
  ))
}

test('截图前唱片已排版，日月两面都不露在旧页面上', async ({ origin, page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.goto(origin)
  // 临时允许命中 SVG，区分被裁掉的图案与看得见但不能点击的图案。
  await page.addStyleTag({ content: 'theme-ripple svg { pointer-events: all; }' })
  const snapshot = await page.evaluate(() => {
    // 和点击处于同一个任务里，赶在浏览器截图及主题更新之前检查。
    document.querySelector<HTMLButtonElement>('#theme-switch')!.click()
    const { x, y, width, height } = document.querySelector('theme-ripple .night')!.getBoundingClientRect()
    const stack = document.elementsFromPoint(x + width / 2, y + height / 2)
    return { width, exposed: stack.some(node => node.closest('theme-ripple')) }
  })
  expect(snapshot.width).toBeGreaterThan(0)
  expect(snapshot.exposed).toBe(false)
})

test('手机唱片正反面各有停顿，翻完才从圆心换色', async ({ origin, browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: 'light',
  })
  await page.goto(origin)
  await page.addStyleTag({ content: `
    html[data-rippling]::view-transition-group(*),
    html[data-rippling]::view-transition-image-pair(*),
    html[data-rippling]::view-transition-old(*) { animation-play-state: paused !important; }
  ` })
  const button = page.getByRole('button', { name: '夜间模式' })
  for (const [front, back] of [['day', 'night'], ['night', 'day']]) {
    await button.tap()
    await waitForRipple(page)
    // 在动画时间轴上取样，不依赖截图速度或设备帧率。
    const { frames, mask, corner } = await page.evaluate(() => {
      const animations = document.getAnimations().filter(a =>
        a.effect instanceof KeyframeEffect && a.effect.pseudoElement?.startsWith('::view-transition-'))
      const style = (part: string) => getComputedStyle(document.documentElement, '::view-transition-' + part)
      const frames = [0, 40, 120, 185, 236, 302.5, 357.5, 420, 485, 590, 714].map(ms => {
        for (const animation of animations) animation.currentTime = ms
        const day = style('old(record-day)')
        const pair = style('image-pair(record-day)')
        const radius = style('group(root)').getPropertyValue('--ripple-radius')
        return {
          face: day.opacity === '1' ? 'day' : 'night',
          opacity: Number(day.opacity) + Number(style('old(record-night)').opacity),
          visibility: Number(pair.opacity),
          scale: parseFloat(pair.scale),
          angle: new DOMMatrix(day.transform).m11,
          blur: style('old(root)').filter,
          radius: parseFloat(radius),
        }
      })
      return { frames, mask: style('group(root)').maskImage, corner: Math.hypot(innerWidth, innerHeight) / 2 }
    })
    const [start, entering, first, before, windup, edge, strike, after, rest, expanding, end] = frames
    expect(start.visibility).toBe(0)
    expect(entering.visibility).toBeGreaterThan(0)
    expect(entering.face).toBe(front)
    expect(first).toEqual(before)
    expect(before.face).toBe(front)
    expect(before.opacity).toBe(1)
    expect(before.blur).toContain('blur(')
    expect(windup.scale).toBeLessThan(before.scale)
    expect(Math.abs(edge.angle)).toBeLessThan(.01)
    expect(strike.face).toBe(back)
    expect(strike.scale).toBeGreaterThan(after.scale)
    expect(after).toEqual(rest)
    expect(rest.face).toBe(back)
    expect(rest.opacity).toBe(1)
    expect(rest.radius).toBe(0)
    expect(mask).toContain('radial-gradient')
    expect(expanding.radius).toBeGreaterThan(0)
    expect(end.radius).toBeGreaterThan(corner)
    await page.keyboard.press('Escape')
    await expect(page.locator('html[data-rippling]')).toHaveCount(0)
  }
  await page.close()
})

test('手机友链转场中横屏，保留选中的朋友并结束转场', async ({ origin, browser }) => {
  const phone = { width: 390, height: 664 }
  const page = await browser.newPage({ viewport: phone, hasTouch: true, isMobile: true, colorScheme: 'light' })
  await page.goto(origin + '/friends/')
  // 先让唱机完成进场，再单独验证转场中选人和横竖屏切换。
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  await page.getByRole('main').evaluate(async main => {
    await document.fonts.ready
    await Promise.allSettled(main.getAnimations({ subtree: true }).map(animation => animation.finished))
  })
  await page.addStyleTag(hold)
  const chosen = page.getByRole('link', { name: '访问 wuye' })
  const button = page.getByRole('button', { name: '夜间模式' })
  await button.tap()
  await waitForRipple(page)
  await page.getByRole('button', { name: '选择 wuye' }).tap()
  await expect(chosen).toBeVisible()
  await expect(page.locator('html[data-rippling]')).toHaveCount(0)
  await button.tap()
  await waitForRipple(page)
  await page.setViewportSize({ width: phone.height, height: phone.width })
  await expect(page.locator('html[data-rippling]')).toHaveCount(0)
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(chosen).toBeInViewport()
  await page.setViewportSize(phone)
  await expect(chosen).toBeInViewport()
  await page.close()
})

test('首帧前连按不会覆盖最后一次选择，减少动效时直接切换', async ({ origin, page }) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto(origin)
  const button = page.getByRole('button', { name: '夜间模式' })
  await button.evaluate(async element => {
    const key = element as HTMLButtonElement
    key.click()
    const pending = document.activeViewTransition
    key.click()
    await pending?.finished
  })
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('body')).toHaveCSS('color-scheme', 'light')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await button.press('Enter')
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => document.activeViewTransition == null)).toBe(true)
  expect(errors).toEqual([])
})

test('键盘换色时可立即反向，选曲也能打断转场', async ({ origin, page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.goto(origin + '/friends/')
  await page.addStyleTag(hold)
  const button = page.getByRole('button', { name: '夜间模式' })
  const transition = page.locator('html[data-rippling]')
  const active = page.getByRole('list', { name: '友链' }).getByRole('link')
  await active.press('ArrowUp')
  await expect(active).toHaveAccessibleName('访问 AMOUR')

  await button.press('Enter')
  await waitForRipple(page)
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await button.press('Enter')
  await expect(transition).toHaveCount(0)
  await expect(page.locator('body')).toHaveCSS('color-scheme', 'light')
  await expect(button).toBeFocused()
  await expect(active).toHaveAccessibleName('访问 AMOUR')

  await button.press('Enter')
  await waitForRipple(page)
  await page.getByRole('button', { name: '下一位朋友' }).click()
  await expect(transition).toHaveCount(0)
  await expect(active).toHaveAccessibleName('访问 Nick Chen')
  await page.reload()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(transition).toHaveCount(0)
})

test('手机归档换色保留搜索，正文在原位直接换色', async ({ origin, browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: 'dark',
  })
  await page.goto(origin + '/blog/')
  await page.addStyleTag(hold)
  const button = page.getByRole('button', { name: '夜间模式' })
  const search = page.getByRole('searchbox')
  await search.fill('SUCTF2026')
  await button.tap()
  await waitForRipple(page)
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(search).toHaveValue('SUCTF2026')
  const result = page.getByRole('main').getByRole('link')
  // 等点击重试到动画结束也会打开文章。先确认指尖下的元素就是这行链接。
  expect(await result.evaluate(link => {
    const { x, y, width, height } = link.getBoundingClientRect()
    return link.contains(document.elementFromPoint(x + width / 2, y + height / 2))
  })).toBe(true)
  await result.tap()
  await expect(page.getByRole('article')).toBeVisible()
  await expect(page.locator('theme-ripple')).toHaveCount(0)
  await page.evaluate(() => window.scrollTo(0, 600))
  const position = await page.evaluate(() => scrollY)
  expect(position).toBeGreaterThan(0)
  await button.tap()
  await expect(page.locator('body')).toHaveCSS('color-scheme', 'dark')
  expect(await page.evaluate(() => scrollY)).toBe(position)
  await page.close()
})
