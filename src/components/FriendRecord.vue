<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Friend } from '../site/friends'
import { loop } from '../lib/track'
import { wheelInput } from '../lib/wheelInput'
import TrackControls from './TrackControls.vue'
import Turntable from './Turntable.vue'
import FriendTracks from './FriendTracks.vue'

const { friends } = defineProps<{ friends: Friend[] }>()
const playhead = ref(0)
const selected = computed(() => friends.length ? loop(playhead.value, friends.length) : 0)
const current = computed(() => friends[selected.value])

function turn(step: number) {
  if (friends.length < 2) return false
  playhead.value += step
  return true
}
const { gestures, suppressDragClick } = wheelInput(turn, () => false)
</script>

<template>
  <section class="sleeve" data-settle-before-theme>
    <header>
      <h1 class="section-title" aria-label="Friend">
        <span aria-hidden="true">Frien</span><svg viewBox="0 0 82 100" aria-hidden="true" fill="currentColor">
          <path d="M2 1H24C56 1 74 21 74 50S55 99 23 99H2Z"/>
          <g fill="none" stroke="var(--paper)" stroke-width="2.2">
            <path d="M29 10A40 40 0 0 1 69 50M69 54Q66 83 34 90M26 19A31 31 0 0 1 56 39M55 64Q45 82 25 82"/>
          </g>
          <path d="M24 25A25 25 0 0 1 24 75Z" fill="var(--paper)"/>
          <path d="M24 34A16 16 0 0 1 24 66Z" fill="var(--accent)"/>
          <circle cx="24" cy="50" r="4"/>
          <path fill="var(--accent)" d="M65 19 79-9 86-2ZM73 24 102 5 107 15ZM78 30 101 27 100 34Z"/>
        </svg>
      </h1>
      <TrackControls v-if="friends.length > 1" :index="selected" :total="friends.length"
        unit="位朋友" :title="current.name" @step="turn" />
    </header>
    <template v-if="current">
      <div class="stage" v-on="gestures" @dragstart.prevent @click.capture="suppressDragClick">
        <Turntable :name="current.name" :avatar="current.avatar"
          :angle="selected * 16 / Math.max(1, friends.length - 1)" :style="{ '--rotation': playhead * 17 + 'deg' }" />
        <svg class="orbit" aria-hidden="true" viewBox="0 0 500 500" preserveAspectRatio="none">
          <path d="M269-14A265 265 0 0 1 269 514" />
          <path class="ticks" d="M269-21A272 272 0 0 1 269 521" />
          <circle v-for="slot in [-2,-1,1,2]" :key="slot"
            :cx="250 + Math.sqrt(265 ** 2 - (100 * slot) ** 2)" :cy="250 + slot*100" r="5" />
          <path class="needle" d="M505 250H556" />
        </svg>
        <FriendTracks :friends="friends" :selected="selected" @turn="turn" />
      </div>
      <footer class="requires-js">
        <div :key="current.url" class="notes" aria-live="polite">
          <p v-if="current.signature">{{ current.signature }}</p>
          <span v-for="tag in current.tags" :key="tag">{{ tag }}</span>
        </div>
      </footer>
    </template>
  </section>
</template>

<style scoped>
.sleeve {
  width: min(90%, 71rem, max(49rem, 120svh));
  min-height: calc(100svh - var(--header));
  margin: auto;
  display: grid;
  align-content: center;
  container-type: inline-size;
  padding: 2.2rem 0;
}
header, footer { display: flex; align-items: center; justify-content: space-between; }
header { position: relative; z-index: 1; pointer-events: none; }
h1 {
  font-size: 9.6cqi;
  -webkit-text-stroke: .1em var(--paper);
  paint-order: stroke fill;
}
h1 svg {
  width: .59em;
  height: .714em;
  margin-left: .018em;
  overflow: visible;
}
h1 span::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--paper);
  clip-path: polygon(9% 73%, 29% 52%, 21% 58%, 26% 51%, 14% 65%, 58% 43%, 81% 23%, 69% 35%, 73% 30%, 58% 43%, 14% 65%);
}
h1.section-title::after {
  inset: 94% 8% -5% -4%;
  clip-path: polygon(0 35%, 58% 0, 46% 36%, 100% 11%, 34% 98%, 41% 65%, 3% 100%);
}
.stage {
  --disc: 47cqi;
  --edge: 49cqi;
  --step: 9.7cqi;
  position: relative;
  height: var(--disc);
  margin: 1.4cqi 0 1.8cqi;
  user-select: none;
  touch-action: pan-x pinch-zoom;
  -webkit-tap-highlight-color: transparent;
}
.orbit {
  fill: none;
  stroke: var(--muted);
  width: var(--disc);
  height: calc(5 * var(--step));
  position: absolute;
  left: calc(var(--edge) - var(--disc));
  top: 50%;
  transform: translateY(-50%);
  overflow: visible;
  pointer-events: none;
}
.orbit path { opacity: .5; }
.orbit circle { fill: var(--ink); stroke: var(--paper); stroke-width: 3px; }
.orbit .ticks { stroke-dasharray: 1 7; stroke-width: 5px; }
.orbit .needle { opacity: 1; stroke-width: 3px; stroke: var(--accent); }
footer {
  min-height: max(3.8rem,6cqi);
  margin-top: 2.4cqi;
  position: relative;
  padding: .5rem 1.5cqi;
  gap: 1rem;
}
.notes { animation: note 210ms ease-out; overflow-wrap: anywhere; }
.notes p {
  font: 600 clamp(1.05rem, 2cqi, 1.42rem)/1.7 'Songti SC','SimSun',serif;
  letter-spacing: .075em;
  padding-inline-start: 1.4em;
  text-wrap: balance;
}
.notes p::before {
  content: '';
  display: inline-block;
  width: .7em;
  height: .74em;
  margin: 0 .7em 0 -1.4em;
  background: linear-gradient(90deg,var(--accent) 38%,transparent 38% 62%,var(--accent) 62%);
  transform: skew(-15deg);
}
.notes span { font-size: .875rem; color: var(--muted); margin-right: 1em; }
@keyframes note { from { transform: translateY(.28em); opacity: .35; } }
@media (width < 44rem) {
  .sleeve { padding-block: 1.5rem; }
  h1 { font-size: 17cqi; }
  .stage {
    --edge: 42cqi;
    --disc: 60cqi;
    --step: max(3.5rem, 15cqi);
    margin: 7cqi 0 4cqi;
    height: calc(5 * var(--step));
  }
  .orbit .ticks { stroke-width: 6px; }
  .orbit circle { r: 7px; }
  footer { flex-direction: column; align-items: flex-start; gap: .4rem; padding-top: 1.1rem; }
  .notes { min-height: 1.75rem; }
}
@media (width < 25rem) { footer { min-height: 5.2rem; } }
@media (width < 22rem) { h1 { font-size: 15.8cqi; } }
/* 横屏时唱片区域会接收竖划换曲，先让当前项、上下邻项和签名都留在屏内。 */
@media (orientation: landscape) and (max-height: 32rem) {
  .sleeve { width: min(92%, 45rem); padding: 0; }
  h1 { font-size: min(8cqi, 13svh); }
  .stage {
    --edge: 45cqi;
    --disc: min(47svh, 34cqi);
    --step: clamp(3.2rem, 15.4svh, 4rem);
    height: calc(3 * var(--step));
    margin: .25rem 0 .4rem;
  }
  .orbit { height: calc(3.3 * var(--step)); }
  .orbit circle { display: none; }
  footer { min-height: 2.25rem; margin: 0; padding: 0 0 0 50%; align-items: start; }
  .notes p { font-size: clamp(.82rem, 2.4cqi, 1rem); line-height: 1.4; }
}
</style>
