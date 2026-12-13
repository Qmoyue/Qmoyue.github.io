import type { APIRoute } from 'astro'
import { navigation } from '../site'
import { getPosts } from '../lib/posts'

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts()
  const paths = [...navigation.map(item => item.href), ...posts.map(post => post.summary.href)]
  const urls = paths.map(path => `<url><loc>${new URL(path, site).href.replaceAll('&', '&amp;')}</loc></url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } })
}
