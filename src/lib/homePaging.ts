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
  let enabled = false
  let preferred = true
  try { preferred = localStorage.getItem('home-scroll') !== 'free' } catch { /* 私密模式 */ }

  function highlight(index: number) {
    if (index < 0 || active === index) return
    const next = sections[index]
    const previous = sections[active]
    if (previous) {
      previous.removeAttribute('data-playing')
      previous.removeAttribute('data-direction')
      links[active].removeAttribute('aria-current')
      if (enabled) next.dataset.direction = index > active ? 'down' : 'up'
      if (previous.contains(document.activeElement)) next.focus({ preventScroll: true })
    }
    active = index
    links[index].setAttribute('aria-current', 'location')
    next.setAttribute('data-playing', '')
  }

  function sync() {
    const middle = (header.clientHeight + innerHeight) / 2
    const bounds = sections[active]?.getBoundingClientRect()
    const margin = Math.min(28, innerHeight * .035)
    if (bounds && bounds.top < middle + margin && bounds.bottom > middle - margin) return
    highlight(sections.findIndex(section => section.getBoundingClientRect().bottom > middle))
  }

  function measure() {
    // 正文放不下一屏时恢复整页滚动，放大字号、横屏和旋转设备也能读完。
    const available = innerHeight - header.offsetHeight + 2
    const fits = sections.every(section => section.offsetHeight <= available)
    control.hidden = !fits
    const next = fits && preferred
    if (next !== enabled) {
      if (next) window.addEventListener('wheel', wheel, { passive: false })
      else window.removeEventListener('wheel', wheel)
      enabled = next
    }
    if (!enabled) sections[active]?.removeAttribute('data-direction')
    root.toggleAttribute('data-paged', enabled)
    control.setAttribute('aria-pressed', String(enabled))
    control.title = enabled ? '切换为连续滚动' : '切换为逐屏浏览'
    status.textContent = enabled ? '逐屏' : '连续'
    sync()
  }

  function go(index: number, focus = false) {
    const target = sections[index]
    if (!target) return
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    highlight(index)
    if (focus) target.focus({ preventScroll: true })
  }

  function wheel(event: WheelEvent) {
    if (!enabled || !event.cancelable || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    event.preventDefault()
    const delta = step(event)
    if (delta) go(active + delta)
  }

  function keys(event: KeyboardEvent) {
    if (!enabled || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const target = event.target as HTMLElement
    if (target.isContentEditable || target.closest('input, select, textarea')) return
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

  const observer = new ResizeObserver(measure)
  function start() {
    measure()
    sections.forEach(section => observer.observe(section))
    observer.observe(header)
    window.addEventListener('resize', measure)
    document.addEventListener('scroll', sync, { passive: true })
    document.addEventListener('keydown', keys)
  }

  window.addEventListener('pageshow', event => { if (event.persisted) start() })
  window.addEventListener('pagehide', () => {
    observer.disconnect()
    enabled = false
    window.removeEventListener('resize', measure)
    document.removeEventListener('scroll', sync)
    document.removeEventListener('keydown', keys)
    window.removeEventListener('wheel', wheel)
  })
  start()
}
