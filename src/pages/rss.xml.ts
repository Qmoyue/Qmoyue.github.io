import rss from '@astrojs/rss'
import type { APIRoute } from 'astro'
import { getPosts } from '../lib/posts'
import { profile } from '../site'

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('请在 astro.config.mjs 中设置 site。')
  const posts = await getPosts()
  return rss({
    site,
    title: profile.name,
    description: profile.signature.join(''),
    items: posts.map(({ summary: { title, href, date, category, tags } }) => ({
      title,
      link: href,
      pubDate: date ? new Date(date) : undefined,
      categories: category ? [category, ...tags] : tags,
    })),
  })
}
