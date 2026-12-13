<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { menuDirection } from '../lib/menuFocus'
import { loop, trackNumber } from '../lib/track'
import type { Project } from '../site/home'
import ProjectPedal from './ProjectPedal.vue'
import TrackControls from './TrackControls.vue'

const { items } = defineProps<{ items: Project[] }>()
const list = useTemplateRef('list')
const current = ref(0)
const selected = computed(() => items[current.value])

// 矮屏只放一个项目。旋转手机或翻组时，序号仍是它在完整名单中的位置。
const groupSize = ref(2)
let compact: MediaQueryList
function measure() { groupSize.value = compact.matches ? 1 : 2 }
onMounted(() => {
  compact = matchMedia('(max-height: 38rem)')
  measure()
  compact.addEventListener('change', measure)
})
onUnmounted(() => compact.removeEventListener('change', measure))

const group = computed(() => Math.floor(current.value / groupSize.value))
const groups = computed(() => Math.ceil(items.length / groupSize.value))
function changeGroup(step: number) {
  current.value = loop(group.value + step, groups.value) * groupSize.value
}
async function move(event: KeyboardEvent) {
  const step = menuDirection(event)
  if (!step) return
  event.preventDefault()
  current.value = loop(current.value + step, items.length)
  await nextTick()
  const target = event.target instanceof HTMLButtonElement ? 'button' : 'a'
  list.value?.querySelector<HTMLElement>('.selected ' + target)?.focus()
}
</script>

<template>
  <div class="rack">
    <h2 id="outro-title" class="section-title">Projects</h2>
    <div class="gear">
      <div class="horizon"><slot /></div>
      <ProjectPedal v-if="selected" :track="current" :name="selected.name" :language="selected.language" />
    </div>
    <ul ref="list" aria-label="项目仓库" @keydown="move">
      <li v-for="(project, i) in items" :key="project.repo"
        :class="{ offpage: Math.floor(i / groupSize) !== group, selected: current === i }"
        @pointermove="e => { if (e.pointerType === 'mouse') current = i }" @focusin="current = i">
        <button class="preview requires-js" type="button" :aria-label="'预览 ' + project.name"
          :aria-pressed="current === i" @click="current = i"></button>
        <div class="label">
          <em>{{ trackNumber(i + 1) }}</em>
          <strong>{{ project.name }}</strong>
          <a :href="'https://github.com/' + project.repo" :aria-label="'访问 ' + project.name + ' 的 GitHub 仓库'"
            :aria-current="current === i ? 'true' : undefined">
            <span class="jack" aria-hidden="true"></span>
            <span class="visit" aria-hidden="true">GitHub ↗</span>
          </a>
        </div>
        <p>{{ project.summary }}</p>
        <div class="info">
          <span>{{ project.tags.join(' · ') }}</span>
          <span>{{ project.license }}</span>
        </div>
      </li>
    </ul>
    <footer>
      <TrackControls v-if="groups > 1" :index="group" :total="groups" unit="组项目"
        :title="selected.name" @step="changeGroup" />
      <a class="rewind" href="#intro" aria-label="倒带，回到首页开头">
        <svg viewBox="0 0 48 30" aria-hidden="true" fill="currentColor">
          <path d="M1 15 24 1 20 29ZM22 15 47 1 43 29Z"/>
        </svg>
        Rewind
      </a>
    </footer>
  </div>
</template>

<style scoped>
  .rack {
    display: grid;
    width: min(96%, 88rem);
    place-self: center;
    grid-template: 'box title' auto 'box list' auto 'box rewind' auto / 46% 47%;
    gap: clamp(1.15rem,3.6svh,3rem) 7%;
    align-items: center;
  }
  .horizon {
    position: absolute;
    z-index: -1;
    inset: -11% -1% auto -44%;
    transform: scaleX(-1);
    pointer-events: none;
  }
  @media (scripting: enabled) { .offpage { display: none; } }
  footer {
    grid-area: rewind;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    container-type: inline-size;
  }
  .rewind {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: .54em;
    padding-inline: .2em;
    min-height: 2.75rem;
    color: var(--ink);
    text-decoration: none;
    font: italic 700 clamp(1rem,min(1.8vw,3.1svh),1.55rem)/1 var(--display);
    text-transform: uppercase;
    letter-spacing: .06em;
  }
  .rewind svg { width: 1.48em; color: var(--accent); transition: translate var(--half) var(--attack); }
  .rewind:is(:hover,:focus-visible) { color: var(--accent-text); }
  .rewind:is(:hover,:focus-visible) svg { translate: -.35em 0; }
  .rewind:active { scale: .95; }
  .section-title { grid-area: title; z-index: 1; font-size: clamp(4.1rem,min(10.45vw,14svh),10rem); }
  .gear { grid-area: box; place-self: center; position: relative; isolation: isolate; width: min(91%,59svh); }
  ul { grid-area: list; min-width: 0; overflow-wrap: anywhere; list-style: none; padding: 0; margin: 0; }
  li {
    border-bottom: 1px solid var(--rule);
    position: relative;
    isolation: isolate;
    padding: clamp(.85rem, 2.45svh, 1.85rem) 5%;
    text-decoration: none;
  }
  li::before {
    content: '';
    z-index: -1;
    position: absolute;
    inset: .25rem -.35rem;
    background: var(--ink);
    box-shadow: .36rem .38rem var(--accent);
    transform: skewX(-7deg) rotate(-1deg) scale(.91,.94);
    opacity: 0;
    transition: transform var(--step) var(--attack);
  }
  .label { display: flex; align-items: center; gap: 5%; }
  em { color: var(--accent-text); font: italic 700 clamp(1.25rem,2.4vw,2.35rem)/1.2 var(--display); }
  .label > :not(strong) { flex-shrink: 0; }
  strong { min-width: 0; font: 700 clamp(2rem,min(4.9vw,7.7svh),5.1rem)/1 var(--display); letter-spacing: -.025em; }
  p { margin-top: .6rem; font-size: clamp(.95rem,min(1.45vw,2.75svh),1.35rem); font-weight: 600; }
  .info {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: .2em;
    margin-top: .65rem;
    font: 600 clamp(.72rem,1.12vw,1.02rem)/1.4 var(--mono);
    color: var(--muted);
  }
  .preview, .visit { display: none; }
  li a { margin-left: auto; display: grid; place-items: center; text-decoration: none; }
  li a::after, .preview { position: absolute; inset: 0; }
  li a::after { content: ''; }
  .jack {
    width: clamp(1rem,2.2vw,2.2rem);
    aspect-ratio: 1;
    background: radial-gradient(circle, var(--lamp, var(--paper)) 0 24%, currentColor 26% 45%, transparent 47% 55%, currentColor 57%);
    clip-path: polygon(24% 3%,76% 3%,100% 50%,76% 97%,24% 97%,0 50%);
    transition: rotate var(--half) var(--attack);
  }
  li.selected { color: var(--paper); --lamp: var(--accent); }
  .selected::before { opacity: 1; transform: skewX(-7deg) rotate(-1deg); }
  .selected .info, .selected em { color: inherit; }
  [aria-current] .jack { rotate: 60deg; }
  li:has(:focus-visible) { outline: 3px solid var(--accent-text); outline-offset: .45rem; }
  /* 触屏点卡片只换效果器。独立链接留在已选项目右侧，不占用第二次点按。 */
  @media (any-pointer: coarse) and (scripting: enabled), (hover: none) and (scripting: enabled) {
    .preview { display: block; width: 100%; height: 100%; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
    li a::after { content: none; }
    li:not(.selected) a { visibility: hidden; }
    li a { position: relative; min-height: 2.75rem; margin-block: -.55rem; }
    .visit {
      display: block;
      padding: .35em .65em;
      font: 700 clamp(.9rem, 1.28vw, 1.2rem)/1.2 var(--display);
      letter-spacing: .04em;
      color: var(--on-accent);
      background: var(--accent);
      transform: skew(-8deg) rotate(-2deg);
    }
    li a:active .visit { scale: .95; }
    .jack { display: none; }
  }
  @media (prefers-reduced-motion: no-preference) {
    [data-playing] .section-title { animation: title var(--beat) var(--attack); }
    [data-playing] .jack { animation: settle var(--beat) var(--attack); }
    [data-playing] li + li .jack { animation-delay: var(--step); }
    @keyframes title { from { translate: 11% 0; } }
    @keyframes settle { 32% { scale: 1.25; } 75% { scale: .9; } }
  }
  @media (max-width: 48rem) and (min-height: 32.01rem), (max-aspect-ratio: 4/5) {
    .rack { width: min(93%,27rem); grid-template: 'title' 'box' 'list' 'rewind' / 100%; gap: 1.4svh; }
    .horizon { inset: 1% -11% auto -43%; }
    .section-title { font-size: min(17vw,9.4svh); }
    .gear { width: min(76%,28svh); }
    li { padding-block: min(2svh,1.32rem); }
    strong { font-size: clamp(1.75rem,min(10vw,4.65svh),3.65rem); }
    .info { font-size: clamp(.72rem, 3.15vw, .94rem); }
    .info, p { margin-top: .38rem; }
  }
  @media (max-height: 48.5rem) and (orientation: portrait) {
    .rack { row-gap: .55rem; }
    .gear { width: min(65%,24svh); }
    li { padding-block: .63rem; }
  }
  @media (max-height: 42rem) {
    .rack { row-gap: .48rem; }
    .section-title { font-size: min(12vw,10.8svh); }
    .info, p { margin-top: .26rem; }
    li { padding-block: .68rem; }
    strong { font-size: min(8vw,6.6svh); }
    p { font-size: .86rem; }
  }
  @media (width < 23rem) {
    .label { gap: 3%; }
    .rewind { font-size: .86rem; }
    .rewind svg { display: none; }
  }
  @media (max-height: 29rem) and (orientation: landscape) {
    .rack { row-gap: .68rem; }
    .rack:not(:has(.transport)) { grid-template: 'box title' auto 'box list' auto / 46% 47%; }
    footer:not(:has(.transport)) { grid-area: title; }
    .rewind { min-height: 2rem; }
    .section-title { font-size: 12svh; }
    .gear { width: 56svh; }
    li { padding-block: .45rem; }
    .info { font-size: .67rem; }
    p { font-size: .8rem; }
    strong { font-size: 7.5svh; }
    .info, p { margin-top: .12rem; }
  }
</style>
