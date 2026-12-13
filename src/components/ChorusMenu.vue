<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { moveMenuFocus } from '../lib/menuFocus'
import type { Favorite } from '../site/home'
import ChorusPoster from './ChorusPoster.vue'

defineProps<{ items: Favorite[] }>()
const ready = ref(false)
const pinned = shallowRef<Favorite>()
const preview = shallowRef<Favorite>()
const shown = computed(() => preview.value ?? pinned.value)
onMounted(() => { ready.value = true })

function inspect(item: Favorite, event: PointerEvent | FocusEvent) {
  // 滚动到封套下方时不抢走默认海报。只响应鼠标的实际移动和键盘焦点。
  const browsing = 'pointerType' in event
    ? event.pointerType === 'mouse'
    : (event.target as HTMLElement).matches(':focus-visible')
  if (browsing) preview.value = item
}

function pin(item: Favorite) {
  pinned.value = pinned.value === item ? undefined : item
  preview.value = undefined
}

function reset() {
  pinned.value = preview.value = undefined
}
</script>

<template>
  <div class="poster" @pointerleave="preview = undefined">
    <ChorusPoster :items="items" :shown="shown">
      <template #burst><slot name="burst" /></template>
      <template #guitar><slot name="guitar" /></template>
    </ChorusPoster>

    <ol aria-label="我所热爱的" @keydown="moveMenuFocus" @keydown.esc="reset" @focusout="preview = undefined">
      <li v-for="(item, index) in items" :key="item.art" :style="{ '--order': index }">
        <button :disabled="!ready" :class="{ current: shown === item }"
          :aria-pressed="pinned === item" :aria-label="item.name" type="button"
          @pointermove="inspect(item, $event)" @focus="inspect(item, $event)" @click="pin(item)">
          <span class="sleeve">
            <span class="label">
              <i aria-hidden="true">0{{ index + 1 }}</i>
              <svg viewBox="0 0 500 400" aria-hidden="true"><use :href="'#sleeve-' + item.art" /></svg>
            </span>
            <strong>{{ item.shortName ?? item.name }}</strong>
          </span>
        </button>
        <p v-if="!ready" class="static-note">{{ item.note }}</p>
      </li>
    </ol>
  </div>
</template>

<style scoped>
  .poster {
    width: min(96%, 91rem);
    place-self: center;
    display: grid;
    gap: clamp(1.7rem, 4.5svh, 3.75rem);
    isolation: isolate;
  }
  .poster::before, .poster::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
  }
  .poster::before {
    background: radial-gradient(circle, var(--black) 1.3px, transparent 1.6px) 0/7px 7px;
    mask-image: linear-gradient(130deg,#0009,transparent 28% 68%,#000b);
  }
  .poster::after {
    clip-path: polygon(0 70%,83% 40%,46% 62%,100% 49%,100% 55%,69% 61%,100% 58%,100% 73%,0 95%,0 88%,21% 81%,0 82%);
    background: var(--black);
  }

  /* 只有纸套抬起，鼠标和手指下面的按钮保持原位。 */
  ol {
    --count: 7;
    display: flex;
    list-style: none;
    margin: 0 auto;
    padding: 0;
    width: min(99%, 144svh);
    container-type: inline-size;
    position: relative;
    z-index: 2;
    justify-content: center;
  }
  li {
    --lean: calc((var(--order) - 3) * 2.4deg);
    width: calc(100% / var(--count));
    position: relative;
    min-width: 0;
    display: grid;
  }
  li:nth-child(1), li:last-child { --fall: 9%; }
  li:nth-child(3), li:nth-child(5) { --fall: -7%; }
  li:nth-child(4) { --fall: -10%; }
  li:has(.current), li:focus-within { z-index: 1; }
  button {
    position: relative;
    width: 100%;
    display: block;
    align-self: start;
    touch-action: manipulation;
    aspect-ratio: 1.12;
    font: 700 clamp(.9rem,1.7cqw,1.65rem)/1.1 var(--display),sans-serif;
    -webkit-tap-highlight-color: transparent;
  }
  .sleeve {
    position: absolute;
    inset: 0 -.8%;
    display: grid;
    grid-template-rows: 1fr auto;
    padding: 4%;
    background: var(--black);
    color: var(--milk);
    border: max(2px,.17cqw) solid var(--milk);
    box-shadow: .26em .22em 0 var(--black);
    rotate: var(--lean);
    translate: 0 var(--fall, 0);
    transform-origin: center bottom;
    transition: translate var(--half) var(--attack), rotate var(--half) var(--attack), scale var(--half) var(--attack);
    pointer-events: none;
  }
  .label {
    display: grid;
    place-items: center;
    position: relative;
    background: var(--milk);
    overflow: clip;
  }
  .label::before, .label::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--accent);
    clip-path: polygon(0 70%,75% 10%,49% 44%,100% 0,100% 29%,4% 100%,25% 73%,0 82%);
  }
  li:nth-child(even) .label { background: var(--accent); }
  li:nth-child(even) .label::before { background: var(--milk); transform: scaleX(-1); }
  .label::after {
    background: radial-gradient(var(--black) 1px,transparent 1.4px) 0/5px 5px;
    clip-path: polygon(0 100%,0 53%,100% 8%,100% 100%,91% 100%,96% 40%);
  }
  .label svg { display: block; overflow: visible; position: absolute; z-index: 1; width: 72%; max-height: 94%; }
  .label i {
    z-index: 1;
    position: absolute;
    top: 0;
    left: 0;
    background: var(--black);
    font-size: max(.75rem,.72em);
    color: var(--milk);
    padding: .07em .5em .17em .25em;
    clip-path: polygon(0 0,100% 0,82% 100%,0 100%);
  }
  strong { white-space: nowrap; margin: .25em 0 .02em; }
  .current .sleeve {
    background: var(--milk);
    border-color: var(--black);
    color: var(--black);
    translate: 0 calc(var(--fall,0%) - 15%);
    scale: 1.09;
    rotate: -4deg;
  }
  .current .label { background: var(--black); }
  .current .label i { color: var(--black); background: var(--milk); }
  button:active .sleeve { scale: .96; }
  button:focus-visible { outline: none; }
  button:focus-visible .sleeve { outline: 3px solid var(--milk); outline-offset: 4px; }
  button:disabled { cursor: default; opacity: 1; }
  .static-note { display: none; }

  @media (max-aspect-ratio: 5/4), (max-width:48rem) and (min-height:32.01rem) {
    .poster { gap: min(6svh,3.5rem); }
    ol {
      --count: 4;
      width: min(92%, 61svh);
      flex-wrap: wrap;
      row-gap: 2svh;
    }
    li:nth-child(n) { --fall: 0%; --lean: calc((var(--order) - 1.5) * 3deg); }
    li:nth-child(n+5) { --lean: calc((var(--order) - 5) * 4deg); }
    button { aspect-ratio: 1.25; font-size: clamp(.9rem,3.6cqw,1.35rem); }
    .current .sleeve { translate: 0 -6%; scale: 1.03; rotate: -2deg; }
    li:nth-child(n+5) .current .sleeve { translate: 0 4%; }
  }
  @media (max-width:48rem) and (min-height:32.01rem), (max-aspect-ratio:4/5) {
    .poster { width: 100%; gap: min(4svh,2.3rem); }
    .poster::after { clip-path: polygon(0 80%,100% 57%,73% 67%,100% 64%,100% 90%,0 98%,0 96%,10% 91%,0 94%); }
    ol { width: min(97%,54svh); }
    button { font-size: clamp(.71rem,3.65cqw,1.28rem); aspect-ratio: 1.12; }
    .sleeve { inset: 0; padding-inline: 2%; }
    .label i { font-size: .78em; }
  }
  @media (max-height:48.5rem) and (orientation:portrait) {
    .poster { gap: 3svh; }
    ol { width: min(97%,54svh); }
    button { aspect-ratio: 1.14; }
  }
  @media (max-height:42rem) and (orientation: landscape) {
    .poster { gap: 4svh; }
    ol { width: 100%; max-width: 145svh; }
    button { font-size: min(1.8cqw, 1rem); }
  }
  @media (max-height:32rem) and (orientation: landscape) {
    button { aspect-ratio: 1.35; font-size: max(.65rem,2cqw); }
    .label i { display: none; }
  }
  @media (scripting: none) {
    ol { width: 100%; max-width: none; display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,17rem),1fr)); gap: 1rem; }
    li:nth-child(n) { width: auto; grid-template-columns: 28% 1fr; align-items: center; background: var(--black); padding: .8rem; }
    .static-note { display: block; padding-left: 1em; color: var(--milk); text-wrap: balance; }
    .sleeve { translate: none; rotate: none; }
    button { font-size: .75rem; aspect-ratio: 1; align-self: center; }
  }
  @media (prefers-reduced-motion:no-preference) {
    [data-playing] ol { animation: deal var(--half) var(--step) var(--attack) backwards; }
    @keyframes deal { from { translate: calc(-3% * var(--direction)) calc(8% * var(--direction)); rotate: -2deg; } }
  }
</style>
