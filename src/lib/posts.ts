import { getCollection, render, type CollectionEntry } from 'astro:content'

async function readPost(entry: CollectionEntry<'blog'>) {
  const path = entry.id.split('/')
  const name = path.pop()!
  const slug = name.normalize('NFC').toLowerCase().replace(/\s+/g, '-')
  const { Content, headings } = await render(entry)
  const titles = headings.filter(h => h.depth === 1)
  if (titles.length > 1 || (titles.length && headings[0].depth !== 1)) {
    throw new Error(`${entry.filePath} 只在开头写一个一级标题，正文小节从 ## 开始。`)
  }
  const summary = {
    title: titles[0]?.text ?? name,
    href: `/blog/${encodeURIComponent(slug)}/`,
    category: path.at(0),
    date: entry.data.date,
    tags: entry.data.tags ?? [],
  }
  return {
    slug, summary, Content,
    sections: headings.filter(heading => heading.depth > 1),
    hasTitle: titles.length === 1,
    source: entry.filePath ?? entry.id,
  }
}

export type PostSummary = Awaited<ReturnType<typeof readPost>>['summary']

// 静态构建时，归档、RSS 和正文共享同一轮渲染。开发服务器始终读取最新文件。
let built: ReturnType<typeof collectPosts> | undefined
export function getPosts() {
  if (import.meta.env.DEV) return collectPosts()
  return built ??= collectPosts()
}

async function collectPosts() {
  const posts = await Promise.all((await getCollection('blog')).map(readPost))
  const paths = new Map<string, string>()
  for (const { slug, source } of posts) {
    if (paths.has(slug)) {
      throw new Error(`文章链接重复。请重命名 ${paths.get(slug)} 或 ${source} 其中之一。`)
    }
    paths.set(slug, source)
  }
  // 同日和无日期的文章按固定路径排序，避免构建顺序影响列表。
  return posts.sort((a, b) =>
    (b.summary.date ?? '').localeCompare(a.summary.date ?? '') || a.slug.localeCompare(b.slug, 'zh-CN'),
  )
}
