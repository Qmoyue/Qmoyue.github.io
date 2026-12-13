import { loop } from './track'

export function menuDirection(event: KeyboardEvent) {
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.defaultPrevented) return 0
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') return 1
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') return -1
  return 0
}

export function moveMenuFocus(event: KeyboardEvent) {
  const step = menuDirection(event)
  if (!step) return
  const group = event.currentTarget as HTMLElement
  const items = Array.from(group.querySelectorAll<HTMLElement>('button:enabled, a[href]'))
  const index = items.indexOf(event.target as HTMLElement)
  if (index === -1) return
  event.preventDefault()
  items[loop(index + step, items.length)].focus()
}
