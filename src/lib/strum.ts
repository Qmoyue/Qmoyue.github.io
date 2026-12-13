type PointerSample = { x: number; y: number; time: number; inside: boolean }
type StringState = {
  points: DOMPoint[]
  rate: number
  rest: string
  path: SVGPathElement
  bar: HTMLElement
  offsets: Float32Array
  waves: { start: number; strength: number; delay: Float32Array; gain: Float32Array }[]
}

function crossing(points: DOMPoint[], from: PointerSample, to: PointerSample, tolerance: number) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const dt = Math.max(8, to.time - from.time)
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    if (b.x < Math.min(from.x, to.x)) continue
    if (a.x > Math.max(from.x, to.x)) break
    const slope = (b.y - a.y) / (b.x - a.x)
    const gap = a.y + slope * (from.x - a.x) - from.y
    if (tolerance) {
      if (!to.inside && Math.abs(gap) <= tolerance) return { x: to.x, strength: 10, delay: 0 }
      return
    }
    const cross = dy - slope * dx
    if (!cross) continue
    const fraction = gap / cross
    const hit = from.x + dx * fraction
    if (fraction <= 0 || fraction > 1 || hit < a.x || hit > b.x) continue
    const force = 6 + Math.min(9, Math.abs(cross) * 4 / dt)
    return { x: hit, strength: Math.sign(cross) * force, delay: (fraction - 1) * Math.min(dt, 16) }
  }
}

function vibration(line: StringState, now: number) {
  // 拨弦点先动，波向两侧衰减。反扫叠加在上一拨的余振上。
  const { offsets, points } = line
  offsets.fill(0)
  let energy = 0
  for (const wave of line.waves) {
    const age = now - wave.start
    if (age < 0) continue
    const amplitude = wave.strength * Math.exp(-age / 88)
    energy = Math.max(energy, Math.abs(amplitude))
    for (let i = 0; i < points.length; i++) {
      const phase = (age - wave.delay[i]) * line.rate
      if (phase > 0) offsets[i] += amplitude * Math.sin(phase) * wave.gain[i]
    }
  }

  // 以相邻点的中点拼接二次曲线，密集扫弦时平滑限制振幅。
  const height = (i: number) => points[i].y + 13 * Math.tanh(offsets[i] / 13)
  let y = height(0)
  let d = `M${points[0].x} ${y} Q`
  for (let i = 1; i < points.length; i++) {
    const next = height(i)
    const x = points[i - 1].x
    d += `${x.toFixed(1)} ${y.toFixed(1)} ${((x + points[i].x) / 2).toFixed(1)} ${((y + next) / 2).toFixed(1)} `
    y = next
  }
  return {
    curve: d + `L${points.at(-1)!.x} ${y}`,
    gain: Math.min(1, energy / 16),
  }
}

type Instrument = {
  surface: HTMLElement
  artwork: Element
  svg: SVGSVGElement
  bars: NodeListOf<HTMLElement>
}

export function bindStrum({ surface, artwork, svg, bars }: Instrument) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // 始终对静止曲线做碰撞检测，避免回弹的弦再次拨到停着的指针。
  let strings: StringState[] | undefined
  function sample(): StringState[] {
    return Array.from(svg.querySelectorAll('path'), (path, index) => {
      const length = path.getTotalLength()
      const points = Array.from({ length: 57 }, (_, i) => path.getPointAtLength(length * i / 56))
      return {
        path, bar: bars[index], points, rest: path.getAttribute('d')!, rate: .032 + index * .002,
        offsets: new Float32Array(points.length), waves: [],
      }
    })
  }
  let previous: PointerSample | undefined
  let frame = 0

  function pluck(line: StringState, x: number, strength: number, delay = 0) {
    // 同一次拨弦的传播距离和衰减只算一次，余振期间复用。
    const travel = new Float32Array(line.points.length)
    const gain = new Float32Array(line.points.length)
    line.points.forEach((point, i) => {
      const distance = Math.hypot(point.x - x, 56) - 56
      travel[i] = distance * .15
      gain[i] = Math.exp(-distance / 340)
    })
    line.waves.push({ start: performance.now() + delay, strength, delay: travel, gain })
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function reset(line: StringState) {
    line.waves.length = 0
    line.path.setAttribute('d', line.rest)
    line.path.style.removeProperty('--energy')
    line.bar.style.removeProperty('transform')
  }

  function draw() {
    const now = performance.now()
    frame = 0
    if (!strings) return
    for (const line of strings) {
      if (!line.waves.length) continue
      while (line.waves.length && now - line.waves[0].start >= 460) line.waves.shift()
      if (!line.waves.length) {
        reset(line)
        continue
      }

      const { curve, gain } = vibration(line, now)
      line.path.setAttribute('d', curve)
      line.path.style.setProperty('--energy', gain.toFixed(3))
      // 同一次拨弦驱动对应的节拍线，余振结束后不再重绘。
      line.bar.style.transform = `scaleY(${1 + gain * 2.8})`
      if (!frame) frame = requestAnimationFrame(draw)
    }
  }

  function position(event: PointerEvent): PointerSample {
    const box = svg.getBoundingClientRect()
    const { width, height } = svg.viewBox.baseVal
    return {
      x: (event.clientX - box.left) * width / box.width,
      y: (event.clientY - box.top) * height / box.height,
      time: event.timeStamp,
      inside: artwork.contains(event.target as Node),
    }
  }

  // 检查整段指针轨迹。按下时给细弦多留一点触摸空间，不拦截页面滚动。
  function sweep(event: PointerEvent) {
    if (reduced.matches || !event.isPrimary) return
    strings ??= sample()
    const press = event.type === 'pointerdown'
    const to = position(event)
    const from = press ? to : previous ?? to
    const entering = to.inside && !previous?.inside
    previous = to
    const tolerance = press ? (event.pointerType === 'touch' ? 13 : 5) : 0
    for (const line of strings) {
      const hit = crossing(line.points, from, to, tolerance)
      if (hit) pluck(line, hit.x, hit.strength, hit.delay)
    }

    // 掠过头像或字标时轻扫一次。若刚拨到弦，保留实际的力度和方向。
    if (!entering) return
    const now = performance.now()
    if (strings.some(line => line.waves.some(wave => now - wave.start < 140))) return
    const last = strings.length - 1
    const left = to.x < 526
    const up = to.y < from.y
    strings.forEach((line, i) => {
      const order = left !== up ? i : last - i
      pluck(line, left ? 228 : 920, up ? -8 : 8, order * 14)
    })
  }

  surface.addEventListener('pointermove', sweep, { passive: true })
  surface.addEventListener('pointerdown', sweep, { passive: true })
  surface.addEventListener('pointerleave', () => { previous = undefined })
  surface.addEventListener('pointercancel', () => { previous = undefined })

  reduced.addEventListener('change', () => {
    previous = undefined
    cancelAnimationFrame(frame)
    frame = 0
    strings?.forEach(reset)
  })
}
