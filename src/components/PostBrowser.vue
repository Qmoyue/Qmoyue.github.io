<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import type { PostSummary } from '../lib/posts'
import { savePosition, takePosition } from '../lib/readingPosition'
import { blogCategories } from '../site'
import PostCategories from './PostCategories.vue'
import PostList from './PostList.vue'

const { posts } = defineProps<{ posts: PostSummary[] }>()
const ready = ref(false)
const category = ref('')
const query = ref('')
const search = useTemplateRef<HTMLInputElement>('search')
const list = useTemplateRef('list')

const categories = computed(() => {
  const counts = new Map(blogCategories.map(name => [name, 0]))
  for (const post of posts) {
    const name = post.category ?? '未分类'
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  return [{ name: '', count: posts.length }, ...Array.from(counts, ([name, count]) => ({ name, count }))]
})
const searching = computed(() => Boolean(query.value.trim()))
// 第一次搜索时才建索引。输入下一字无需重新拼接全部标题和标签。
const index = computed(() => posts.map(post =>
  [post.title, post.category ?? '未分类', ...post.tags].join(' ').toLowerCase(),
))
const results = computed(() => {
  if (!searching.value) {
    if (!category.value) return posts
    return posts.filter(post => (post.category ?? '未分类') === category.value)
  }
  const terms = query.value.trim().toLowerCase().split(/\s+/)
  const text = index.value
  return posts.filter((_, i) => terms.every(term => text[i].includes(term)))
})

function toStart() {
  window.scrollTo(0, 0)
}

function choose(name: string) {
  category.value = name
  query.value = ''
  toStart()
}

function clearSearch() {
  query.value = ''
  search.value?.focus({ preventScroll: true })
  toStart()
}

function shortcut(event: KeyboardEvent) {
  if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
  if (event.target instanceof HTMLElement && event.target.closest('input[type="search"], textarea, [contenteditable]')) return
  event.preventDefault()
  toStart()
  search.value?.focus()
}

function exitResults(event: KeyboardEvent) {
  if (event.isComposing || !query.value) return
  event.preventDefault()
  clearSearch()
}

function navigate(event: KeyboardEvent) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowDown') list.value?.first()?.focus()
  else if (event.key === 'Enter') list.value?.first()?.click()
  else return
  event.preventDefault()
}

onMounted(async () => {
  ready.value = true
  document.addEventListener('keydown', shortcut)
  const saved = takePosition()
  if (!saved) return
  if (categories.value.some(item => item.name === saved.category)) category.value = saved.category
  query.value = saved.query
  await nextTick()
  window.scrollTo(0, saved.y)
  if (saved.keyboard) list.value?.focusArticle(saved.article)
})
onUnmounted(() => document.removeEventListener('keydown', shortcut))
</script>

<template>
  <div class="archive" @keydown.esc="exitResults">
    <div class="side">
      <div class="heading"><slot /></div>
      <PostCategories :items="categories" :ready="ready" :searching="searching" :selected="searching ? '' : category"
        @select="choose" @enter-list="list?.first()?.focus()" />
    </div>
    <div class="bar">
      <h2 aria-live="polite" aria-atomic="true">
        <svg viewBox="0 0 30 22" aria-hidden="true" fill="currentColor">
          <path d="M0 9h3v5H0zM6 4h3v14H6zM12 0h3v22H12zM18 6h3v10h-3zM24 3h3v16h-3z" />
        </svg>
        <span>{{ searching ? '搜索结果' : category || '全部文章' }}</span>
        <small>{{ results.length }} 篇</small>
      </h2>
      <div class="search requires-js" role="search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
          <circle cx="10" cy="10" r="7" /><path d="M15 15l6 6" />
        </svg>
        <input ref="search" v-model="query" :disabled="!ready" type="search" aria-keyshortcuts="/"
          aria-label="搜索全部文章" placeholder="搜索全部文章" @input="toStart" @keydown="navigate" />
        <button v-if="query" type="button" aria-label="清空搜索" @click="clearSearch">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m4 4 12 12m0-12L4 16" />
          </svg>
        </button>
        <kbd v-else aria-hidden="true">/</kbd>
      </div>
    </div>
    <div class="tracks">
      <PostList v-if="results.length" ref="list" :posts="results" :key="searching ? '' : category"
        :show-category="searching || !category" @open="savePosition($event, category, query)" @up="search?.focus()" />
      <p v-else class="empty">{{ searching ? '没有匹配的文章' : '还没有文章' }}</p>
    </div>
  </div>
</template>

<style scoped>
.archive {
  --space: clamp(1.4rem, 5.5svh, 5rem);
  display: grid;
  grid-template-columns: 32% minmax(0,1fr);
  grid-template-rows: auto 1fr;
  column-gap: 6.5%;
  align-items: start;
  width: min(80rem, 100% - 2 * var(--gutter));
  margin: var(--space) auto 12vh;
}
.side {
  grid-row: 1/3;
  display: grid;
  gap: clamp(1.4rem, 4.4svh, 3.5rem);
}
@media (min-height: 39rem) {
  .side { position: sticky; top: calc(var(--header) + var(--space)); }
}
.heading { width: min(95%, 51svh); }
.bar {
  position: sticky;
  top: var(--header);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  z-index: 1;
  background: var(--paper);
  padding: .65rem 0 1.05rem;
  border-bottom: 2px solid var(--ink);
}
h2 {
  display: flex;
  align-items: center;
  gap: .65rem;
  font-size: clamp(1.16rem, 1.6vw, 1.5rem);
  letter-spacing: -.025em;
}
h2 svg { width: 1.22em; transform: skew(-12deg); color: var(--accent); }
small {
  color: var(--muted);
  white-space: nowrap;
  font: .875rem var(--mono);
  margin-left: .15em;
}
.search {
  display: flex;
  align-items: center;
  position: relative;
  min-height: 2.75rem;
  min-width: 0;
  width: min(42%, 18rem);
  gap: .75rem;
  border-bottom: 1px solid var(--muted);
}
.search::after {
  content: '';
  position: absolute;
  inset: auto 0 -1px;
  height: 2px;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--snap);
}
.search:focus-within::after { transform: scaleX(1); }
.search:focus-within svg { color: var(--accent-text); }
.search:focus-within kbd { opacity: 0; }
@media (forced-colors: none) {
  input:focus { outline: none; }
}
input {
  width: 100%;
  min-width: 0;
  border: none;
  background: transparent;
  caret-color: var(--accent);
  padding: .45rem 0;
}
input::placeholder { color: var(--muted); }
input::-webkit-search-cancel-button { display: none; }
.search svg { width: 1.2rem; flex: none; }
button, kbd {
  flex: none;
  width: 2.75rem;
  margin-inline: -.75rem;
  display: grid;
  place-items: center;
}
button { height: 2.75rem; }
button:hover { color: var(--accent-text); }
kbd { color: var(--muted); font: 1rem var(--mono); }
.empty { padding: 2.5rem 0; color: var(--muted); text-align: center; }
@media (width < 56rem) {
  .archive {
    grid-template-columns: minmax(0, min(41%, 15rem)) minmax(0, 1fr);
    grid-template-rows: auto;
    column-gap: 5%;
    margin-top: clamp(.75rem, 1.5svh, 1.3rem);
    align-items: center;
  }
  .side, .bar { display: contents; }
  .heading { grid-area: 1/1; width: min(68%, 100% - 2.9rem); }
  .search { grid-area: 1/2; width: min(100%, 20rem); justify-self: end; }
  h2 { grid-area: 1/1; justify-self: end; letter-spacing: normal; }
  h2 svg { display: none; }
  h2 span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  small { margin: 0; font-size: .79rem; }
  .tracks { grid-column: 1/-1; }
}
@media (max-width: 31rem) {
  .search { gap: .5rem; }
}
@media (max-width: 31rem), (hover: none) {
  kbd { display: none; }
}
@media (width < 56rem) and (max-height: 32rem) and (orientation: landscape) {
  .archive { margin-top: .35rem; grid-template-columns: minmax(0, 10rem) minmax(0, 1fr); }
}
</style>
