import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const blog = defineCollection({
  loader: glob({
    base: './src/content/blog',
    pattern: '**/*.md',
    // 保留原始目录名和文件名的大小写，公开链接单独生成。
    generateId: ({ entry }) => entry.slice(0, -'.md'.length),
  }),
  schema: z.strictObject({
    date: z.union([z.iso.date(), z.date().transform(day => day.toISOString().slice(0, 10))]).optional(),
    tags: z.array(z.string().trim().min(1)).optional(),
  }),
})

export const collections = { blog }
