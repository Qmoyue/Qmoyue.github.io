type Position = { article: string; keyboard: boolean; category: string; query: string; y: number }

// 后退读取这一条浏览历史。正文里的「返回 Blog」新开列表，从同一标签页取一次。
const key = 'anon-article-return'
export function savePosition(event: MouseEvent, category: string, query: string) {
  const article = (event.currentTarget as HTMLAnchorElement).href
  const archive: Position = { article, keyboard: event.detail === 0, category, query, y: window.scrollY }
  history.replaceState({ ...history.state, archive }, '')
  try {
    sessionStorage.setItem(key, JSON.stringify(archive))
  } catch { /* 隐私模式下仍可用浏览器后退。 */ }
}

export function takePosition(): Position | undefined {
  const saved = history.state?.archive
  try {
    const last = sessionStorage.getItem(key)
    sessionStorage.removeItem(key)
    if (saved || !last) return saved
    const position: Position = JSON.parse(last)
    if (position.article === document.referrer) return position
  } catch { /* 站点存储不可用。 */ }
  return saved
}
