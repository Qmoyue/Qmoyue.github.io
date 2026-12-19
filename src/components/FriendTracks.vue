<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Friend } from '../site/friends'
import { loop, trackNumber } from '../lib/track'

const { friends, selected } = defineProps<{ friends: Friend[]; selected: number }>()
const emit = defineEmits<{ turn: [step: number] }>()
const ready = ref(false)
const wheel = useTemplateRef('wheel')
const hostname = computed(() => new URL(friends[selected].url).hostname)
onMounted(() => { ready.value = true })

// 只取唱针附近的五个位置。名单变长时，切歌的工作量保持不变。
const tracks = computed(() => {
  const count = Math.min(5, friends.length)
  const first = -Math.floor((count - 1) / 2)
  return Array.from({ length: count }, (_, i) => {
    const slot = first + i
    const index = loop(selected + slot, friends.length)
    return { friend: friends[index], index, slot }
  })
})

watch(() => selected, async () => {
  if (!wheel.value?.contains(document.activeElement)) return
  await nextTick()
  wheel.value?.querySelector('a')?.focus({ preventScroll: true })
})

function move(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  switch (event.key) {
    case 'ArrowDown': case 'ArrowRight': emit('turn', 1); break
    case 'ArrowUp': case 'ArrowLeft': emit('turn', -1); break
    case 'Home': emit('turn', -selected); break
    case 'End': emit('turn', friends.length - 1 - selected); break
    default: return
  }
  event.preventDefault()
}
</script>

<template>
  <ol class="requires-js" ref="wheel" aria-label="友链" @keydown="move">
    <li v-for="{ friend, index, slot } in tracks" :key="friend.url"
      :aria-posinset="index+1" :aria-setsize="friends.length" :class="{ far: Math.abs(slot) > 1 }"
      :style="{ '--slot': slot, '--distance': Math.abs(slot) }">
      <button v-if="slot" type="button" :aria-label="'选择 ' + friend.name" @click="emit('turn', slot)">
        <span class="number" aria-hidden="true">{{ trackNumber(index + 1) }}</span>
        <strong>{{ friend.name }}</strong>
      </button>
      <a v-else :href="friend.url" :aria-label="'访问 ' + friend.name" aria-current="true" :aria-description="hostname">
        <span class="number" aria-hidden="true">{{ trackNumber(index + 1) }}</span>
        <span class="identity">
          <strong>{{ friend.name }}</strong>
          <small>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="m9 14 6-4M11 8l3-2a5 5 0 0 1 6 8l-3 2M13 16l-3 2a5 5 0 0 1-6-8l3-2"/>
            </svg>
            {{ hostname.replace(/^www\./, '') }}
          </small>
        </span>
        <svg class="level" data-theme-pulse aria-hidden="true" viewBox="0 0 29 22">
          <rect v-for="(h, i) in [7, 15, 22, 10, 17]" :key="i" :x="i * 6" :y="(22 - h) / 2"
            width="3.5" :height="h" :style="{ animationDelay: (i * 27) + 'ms' }" />
        </svg>
      </a>
    </li>
  </ol>
  <ul v-if="!ready" class="plain" aria-label="友链">
    <li v-for="friend in friends" :key="friend.url"><a :href="friend.url">{{ friend.name }}</a></li>
  </ul>
</template>

<style scoped>
ol, .plain {
  position: absolute;
  inset: 0 0 0 var(--edge);
  margin: 0;
  padding: 0;
  list-style: none;
}
.plain { overflow: auto; padding-left: 8cqi; font-size: 1.25rem; line-height: 2.3; }
ol li {
  --inset: calc(6cqi - var(--distance) * var(--distance) * 2.28cqi);
  --tilt: calc(var(--slot) * 3.5deg);
  cursor: pointer;
  position: absolute;
  width: 85%;
  top: 50%;
  color: var(--ink);
  transform-origin: left center;
  transform: translate(var(--inset),calc(-50% + var(--slot) * var(--step))) rotate(var(--tilt));
  transition: transform 260ms cubic-bezier(.17,.79,.23,1), color var(--color-fade, 120ms);
  font: 700 3.24cqi/1.08 var(--display), sans-serif;
}
ol :is(a,button) {
  width: 100%;
  text-decoration: none;
  display: grid;
  grid-template-columns: 1.9em minmax(0,1fr) 1.14em;
  gap: .54em;
  align-items: center;
  padding: .27em .68em;
  min-height: max(2.75rem, 7.5cqi);
  text-align: left;
}
ol :focus-visible { outline-offset: .1em; }
.identity { display: grid; gap: .12em; }
.identity small {
  display: flex;
  align-items: center;
  gap: .38em;
  font: 500 clamp(.8rem, 1.42cqi, .98rem)/1.22 var(--mono);
  overflow-wrap: anywhere;
  color: color-mix(in srgb, var(--paper) 83%, var(--ink));
}
.identity small svg {
  width: 1.16em;
  flex: none;
  color: var(--accent);
  transition: rotate var(--snap);
}
a:is(:hover,:focus-visible) small { color: var(--paper); }
a:is(:hover,:focus-visible) small svg { rotate: -18deg; }
@media (scripting: enabled) { .plain { display: none; } }
strong {
  font-weight: 700;
  overflow-wrap: anywhere;
  font-size: calc(1em - var(--distance) * .085em);
  transition: font-size var(--snap);
}
.number { color: var(--accent-text); font-size: .84em; transform: skew(-9deg); text-align: center; }
@media (hover:hover) {
  ol button:hover { color: var(--accent-text); }
}
ol li:has(a) { color: var(--paper); --tilt: -2deg; z-index: 1; }
ol a::before, ol a::after {
  content: '';
  position: absolute;
  background: var(--ink);
  inset: 0;
  z-index: -1;
  clip-path: polygon(2.7% 5%,100% 0,97% 97%,0 100%);
  animation: hit 225ms cubic-bezier(.18,.76,.22,1);
}
ol a::before {
  z-index: -2;
  background: var(--accent);
  inset: 0 -3% -7% -9%;
  clip-path: polygon(0 43%, 23% 12%, 94% 7%,100% 0,97% 98%, 5% 100%,10% 75%);
}
ol a .number { color: var(--on-accent); background: var(--accent); padding-block: .07em; }
.level { width: 100%; fill: var(--accent); transform: skew(-9deg); }
.level rect { transform-origin: center; transform-box: fill-box; animation: sound 270ms ease-out backwards; }
@keyframes hit { from { scale: .72 1; } 60% { scale: 1.04 1; } }
@keyframes sound { 0% { transform: scaleY(.25); } 42% { transform: scaleY(1.3); } 72% { transform: scaleY(.65); } }
@media (width < 44rem) {
  ol li {
    width: 96%;
    font-size: max(1.1rem, 5.35cqi);
    --inset: calc(5cqi - var(--distance) * var(--distance) * 2.6cqi);
  }
  ol :is(button, a) {
    min-height: max(3.05rem, 12.2cqi);
    grid-template-columns: 1.44em minmax(0,1fr);
    padding: .24em .4em;
    gap: .38em;
  }
  .identity small { font: 500 clamp(.72rem, 3cqi, .93rem)/1.2 'Segoe UI', sans-serif; }
  .level { display: none; }
  .plain { font-size: 1.05rem; }
}
@media (width < 22rem) {
  ol :is(button, a) {
    padding-inline: .32em;
    grid-template-columns: 1.23em minmax(0,1fr);
    gap: .27em;
  }
  .identity small { letter-spacing: -.02em; }
}
@media (orientation: landscape) and (max-height: 32rem) {
  .far, .level { display: none; }
  ol li { font-size: clamp(1.1rem, 3.7cqi, 1.6rem); width: 92%; --inset: 4.8cqi; }
  ol :is(button, a) {
    min-height: 2.75rem;
    padding: .16rem .5em;
    grid-template-columns: 1.6em minmax(0,1fr);
  }
  .identity small { font-size: .81rem; }
}
</style>
