// 触屏保留原生滑动。鼠标滚轮按一串同向事件计一次，反向可以立刻打断。
function wheelGesture() {
  let last = -Infinity
  let fired = -Infinity
  let previous = 0
  let distance = 0
  let direction = 0

  return (event: WheelEvent) => {
    const unit = event.deltaMode === 0 ? 1 : event.deltaMode === 1 ? 16 : innerHeight
    const delta = event.deltaY * unit
    const now = event.timeStamp
    const amount = Math.abs(delta)
    const gap = now - last
    // 浏览器忙时，同一次滑动的惯性尾段也可能间隔较久。只要力度仍在下降，就不算新手势。
    const fading = gap < 420 && amount < previous
    if (Math.sign(delta) !== direction || (gap > 150 && !fading)) {
      distance = 0
      fired = -Infinity
    }
    direction = Math.sign(delta)
    last = now
    previous = amount
    distance += amount
    // 连续滚轮允许持续翻动，小幅衰减的触控板惯性不追加一页。
    if (distance < 26 || (fired > -Infinity && (now - fired < 420 || amount < 70 || fading))) return 0
    fired = now
    distance = 0
    return direction
  }
}

export function bindPaging(links: HTMLAnchorElement[], control: HTMLButtonElement) {
  const root = document.documentElement
  const sections = links.map(link => document.getElementById(link.hash.slice(1))!)
  const header = document.querySelector<HTMLElement>('body > header')!
  const status = control.querySelector('span')!
  const step = wheelGesture()
  let active = -1
  let enabled: boolean | undefined
  let preferred = true
  try { preferred = localStorage.getItem('home-scroll') !== 'free' } catch { /* 私密模式 */ }

  function highlight(index: number, focus = false) {
    const next = sections[index]
    if (!next) return
    const previous = sections[active]
    if (focus || previous?.contains(document.activeElement)) next.focus({ preventScroll: true })
    if (previous === next) return
    if (previous) {
      previous.removeAttribute('data-playing')
      previous.removeAttribute('data-direction')
      links[active].removeAttribute('aria-current')
      if (enabled) next.dataset.direction = index > active ? 'down' : 'up'
    }
    active = index
    links[index].setAttribute('aria-current', 'location')
    next.setAttribute('data-playing', '')
  }

  // 只有尺寸变化时才读布局。滚动中比较页中线经过的位置，留出一小段防抖距离。
  let boundaries: number[] = []
  let margin = 0
  function sync() {
    const y = scrollY
    if (active >= 0 && y >= (boundaries[active - 1] ?? -Infinity) - margin && y < boundaries[active] + margin) return
    highlight(boundaries.findIndex(end => end > y))
  }

  function measure() {
    const height = header.offsetHeight
    const offset = scrollY - (height + innerHeight) / 2
    const bounds = sections.map(section => section.getBoundingClientRect())
    boundaries = bounds.map(rect => rect.bottom + offset)
    margin = Math.min(28, innerHeight * .035)
    const fits = bounds.every(rect => rect.height <= innerHeight - height + 2)
    control.hidden = !fits
    const next = fits && preferred
    if (next !== enabled) {
      enabled = next
      if (enabled) window.addEventListener('wheel', wheel, { passive: false })
      else {
        window.removeEventListener('wheel', wheel)
        sections[active]?.removeAttribute('data-direction')
      }
      root.toggleAttribute('data-paged', enabled)
      control.setAttribute('aria-pressed', String(enabled))
      control.title = enabled ? '切换为连续滚动' : '切换为逐屏浏览'
      status.textContent = enabled ? '逐屏' : '连续'
    }
    sync()
  }

  function go(index: number, focus = false) {
    const target = sections[index]
    if (!target) return
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    highlight(index, focus)
  }

  function wheel(event: WheelEvent) {
    if (!event.cancelable || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    event.preventDefault()
    const delta = step(event)
    if (delta) go(active + delta)
  }

  function keys(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const target = event.target as HTMLElement
    if (target.isContentEditable || target.closest('input, select, textarea')) return
    // 首次按键可能早于 ResizeObserver。只在这次输入需要翻页时提前测量。
    if (enabled === undefined && ['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown'].includes(event.key)) measure()
    if (!enabled) return
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      go(event.key === 'Home' ? 0 : sections.length - 1, true)
    } else if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.preventDefault()
      go(active + (event.key === 'PageDown' ? 1 : -1), true)
    } else if (!target.closest('a,button') && ['ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault()
      go(active + (event.key === 'ArrowDown' ? 1 : -1), true)
    }
  }

  control.addEventListener('click', () => {
    preferred = !preferred
    try { localStorage.setItem('home-scroll', preferred ? 'pages' : 'free') } catch { /* 只保留本页选择 */ }
    measure()
    if (enabled) go(active)
  })

  // 首次测量也交给 ResizeObserver，避免脚本执行时强制布局。历史缓存恢复时再同步。
  const observer = new ResizeObserver(measure)
  for (const element of [header, ...sections]) observer.observe(element)
  window.addEventListener('resize', measure)
  window.addEventListener('pageshow', event => { if (event.persisted) measure() })
  document.addEventListener('scroll', sync, { passive: true })
  document.addEventListener('keydown', keys)
}
