<script setup lang="ts">
import { useTemplateRef } from 'vue'
import type { PostSummary } from '../lib/posts'

defineProps<{ posts: PostSummary[]; showCategory?: boolean }>()
const emit = defineEmits<{ open: [event: MouseEvent]; up: [] }>()
const list = useTemplateRef('list')
defineExpose({
  first: () => list.value?.querySelector('a'),
  focusArticle(href: string) {
    const article = Array.from(list.value?.querySelectorAll('a') ?? []).find(link => link.href === href)
    article?.focus({ preventScroll: true })
  },
})

function move(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
  event.preventDefault()
  const row = (event.target as HTMLElement).closest('li')
  const up = event.key === 'ArrowUp'
  const next = up ? row?.previousElementSibling : row?.nextElementSibling
  if (!next && up) emit('up')
  else next?.querySelector('a')?.focus()
}
</script>

<template>
  <ol ref="list" @keydown="move">
    <li v-for="(post, i) in posts" :key="post.href">
      <a :href="post.href" @click.exact="emit('open', $event)">
        <span aria-hidden="true" class="number">{{ String(i + 1).padStart(2, '0') }}</span>
        <span class="title">{{ post.title }}</span>
        <span v-if="post.date || showCategory" class="meta">
          <span v-if="showCategory">{{ post.category ?? '未分类' }}</span>
          <time v-if="post.date" :datetime="post.date">{{ post.date.replaceAll('-', '.') }}</time>
        </span>
      </a>
    </li>
  </ol>
</template>

<style scoped>
ol { margin: 0; padding: 0; list-style: none; }
li { border-bottom: 1px solid var(--rule); }
a {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 2.4rem minmax(0, 1fr) auto;
  gap: .85rem;
  align-items: center;
  padding: 1rem .92rem;
  scroll-margin-block: 5rem .75rem;
  text-decoration: none;
  transition: color var(--color-fade, 100ms);
}
.number {
  text-align: center;
  font: 700 1.38rem var(--display);
  font-variant-numeric: tabular-nums;
  color: var(--muted);
  transform: skew(-9deg);
}
.title {
  font-size: clamp(1rem, 1.35vw, 1.23rem);
  font-weight: 700;
  letter-spacing: -.02em;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}
.meta {
  font: .84rem/1.45 var(--mono);
  display: flex;
  gap: 1.6rem;
  color: var(--muted);
}
a::before, a::after {
  content: '';
  position: absolute;
  inset: 4% -.4rem;
  clip-path: polygon(1.2% 4%,100% 0,98.9% 97%,0 100%);
  transform: scaleX(0);
  transform-origin: 0 50%;
  transition: transform var(--snap);
  z-index: -1;
  background: var(--ink);
}
a::before { background: var(--accent); z-index: -2; }
a:focus-visible, ol:not(:has(a:focus-visible)) a:hover {
  color: var(--paper);
  &::before { transform: translate(.32rem, .23rem); }
  &::after { transform: scaleX(1); }
  & .meta { color: inherit; }
  & .number { background: var(--accent); color: var(--on-accent); }
}
@media (hover: none) {
  ol:not(:has(a:focus-visible)) a:hover:not(:active) {
    color: inherit;
    &::before, &::after { transform: scaleX(0); }
    & .number { background: none; color: var(--muted); }
    & .meta { color: var(--muted); }
  }
}
@media (prefers-reduced-motion: no-preference) {
  ol { animation: arrive 165ms ease-out; }
  @keyframes arrive { from { opacity: .7; } }
}
@media (56rem <= width < 73rem) {
  .meta { display: grid; justify-items: end; gap: .1rem; }
}
@media (forced-colors: none) {
  a:focus-visible { outline: none; }
  a:focus-visible .title { text-decoration: underline; text-underline-offset: .24em; }
}
@media (max-width: 40rem) {
  a {
    grid-template-columns: 2rem minmax(0, 1fr);
    padding: .72rem .65rem;
    row-gap: .25rem;
  }
  .number { grid-row: 1/3; font-size: 1.2rem; }
  .title { grid-area: 1/2; }
  .meta { grid-area: 2/2; display: flex; flex-wrap: wrap; gap: .2rem .9rem; font-size: .78rem; }
}
@media (max-width: 23rem) {
  a { grid-template-columns: 1.7rem minmax(0, 1fr); column-gap: .55rem; padding-inline: .45rem; }
}
</style>
