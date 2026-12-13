// 一个物理滚轮刻度立即换一项。触控板一连串的小增量先累计，避免尾段惯性连跳。
export function wheelInput(step: (direction: number) => boolean, horizontal: () => boolean) {
  let distance = 0
  let lastInput = -Infinity
  let lastStep = -Infinity
  let pointer: number | undefined
  let start = 0
  let dragged = false
  let threshold = 36

  function wheel(event: WheelEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
    if (!delta) return
    const now = event.timeStamp
    if (now - lastInput > 120 || Math.sign(distance) !== Math.sign(delta)) distance = 0
    lastInput = now
    distance += delta
    const tick = event.deltaMode !== 0 || Math.abs(delta) >= 80
    if (!tick && (Math.abs(distance) < 38 || now - lastStep < 130)) {
      event.preventDefault()
      return
    }
    distance = 0
    if (step(Math.sign(delta))) {
      lastStep = now
      event.preventDefault()
    }
  }

  function pointerdown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return
    pointer = event.pointerId
    start = horizontal() ? event.clientX : event.clientY
    dragged = false
    threshold = 36
  }

  function pointermove(event: PointerEvent) {
    if (pointer !== event.pointerId || !event.buttons) return
    const position = horizontal() ? event.clientX : event.clientY
    const diff = start - position
    // 起滑后就取消点按。短拖动即使没到换项距离，也不能打开手指下的链接。
    if (!dragged && Math.abs(diff) >= 9) {
      const area = event.currentTarget as HTMLElement
      area.setPointerCapture(event.pointerId)
      dragged = true
    }
    if (Math.abs(diff) < threshold) return
    step(Math.sign(diff))
    start = position
    threshold = 74
  }

  function release() { pointer = undefined }
  function suppressDragClick(event: MouseEvent) {
    if (dragged && event.detail) {
      event.preventDefault()
      event.stopPropagation()
      dragged = false
    }
  }
  return { gestures: { wheel, pointerdown, pointermove, pointerup: release, pointercancel: release }, suppressDragClick }
}
