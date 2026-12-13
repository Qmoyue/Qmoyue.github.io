<script setup lang="ts">
import { computed } from 'vue'
import type { Favorite } from '../site/home'

const { items, shown } = defineProps<{ items: Favorite[]; shown?: Favorite }>()
const title = computed(() => shown?.lines ?? ['My', 'Picks'])
const anime = computed(() => items.filter(item => item.kind === 'Anime').length)
</script>

<template>
  <div class="lead">
    <h2 id="chorus-title" class="title" aria-label="My Picks">
      <svg viewBox="0 0 570 290" aria-hidden="true" :key="shown?.art">
        <text v-for="(line, i) in title" :key="i" :x="i * 42" :y="i ? 286 : 127"
          :textLength="line.length < 3 ? 291 : line.length < 5 ? 366 : 506" lengthAdjust="spacingAndGlyphs">{{ line }}</text>
        <g v-if="!shown" transform="translate(390 65) rotate(20)">
          <path d="M-64-39C-53-75 56-78 65-36C72-7 31 59 5 74C-21 79-75-5-64-39Z" fill="var(--black)" stroke="var(--milk)" stroke-width="8"/>
          <path d="M2-49 35-47 8-9 31-12-14 50-4 6-28 10Z" fill="var(--accent)"/>
        </g>
      </svg>
    </h2>
    <div class="stage" aria-hidden="true">
      <div class="rays"><slot name="burst" /></div>
      <div class="print" :key="shown?.art">
        <svg v-if="shown" viewBox="0 0 500 400">
          <use :href="'#sleeve-' + shown.art" />
        </svg>
        <slot v-else name="guitar" />
      </div>
    </div>
    <div class="liner" aria-live="polite" aria-atomic="true">
      <div :key="shown?.art" class="caption">
        <template v-if="shown">
          <div class="credit">
            <b>{{ shown.shortName ?? shown.name }}</b><span>{{ shown.kind }}</span><time>{{ shown.year }}</time>
          </div>
          <p>{{ shown.note }}</p>
        </template>
        <div v-else class="tally" lang="en"><b>{{ anime }} Anime</b><b>{{ items.length - anime }} Games</b></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .lead {
    display: grid;
    grid-template: 'title art' auto 'liner art' auto / 45% 55%;
    align-items: center;
    row-gap: min(3.3svh,2rem);
  }
  .title {
    grid-area: title;
    width: min(94%,54svh);
    position: relative;
    z-index: 1;
    align-self: end;
    margin-left: 3%;
  }
  .title svg {
    width: 100%;
    overflow: visible;
    display: block;
    transform: rotate(-7deg) skewX(-15deg);
  }
  text {
    font: 700 192px var(--display);
    text-transform: uppercase;
    letter-spacing: -5px;
    word-spacing: .085em;
    fill: var(--milk);
    stroke: var(--black);
    stroke-width: 17;
    stroke-linejoin: round;
    paint-order: stroke fill;
    text-shadow: -7px 11px var(--black);
  }
  text + text {
    fill: var(--black);
    stroke: var(--milk);
    font-size: 203px;
    text-shadow: -6px 7px var(--milk);
  }
  .stage {
    grid-area: art;
    position: relative;
    width: min(87%, 52svh);
    aspect-ratio: 5 / 4;
    justify-self: center;
    isolation: isolate;
    pointer-events: none;
  }
  .rays { position: absolute; inset: 0; }
  .print { position: absolute; inset: 1% -4% auto -6%; }
  .print svg { display: block; width: 84%; margin: 3% auto 0; overflow: visible; }
  .liner { grid-area: liner; position: relative; z-index: 1; align-self: start; width: 115%; }
  .caption {
    font-size: clamp(1rem, min(1.82vw,2.9svh), 1.72rem);
    display: grid;
    justify-items: start;
    min-height: 4.25em;
    align-content: center;
    margin-left: 6%;
    color: var(--black);
  }
  .credit {
    display: flex;
    align-items: center;
    gap: .68em;
    background: var(--black);
    color: var(--milk);
    font: 700 max(.85rem,.83em)/1.3 var(--display), sans-serif;
    padding: .2em .85em;
    text-transform: uppercase;
    letter-spacing: .04em;
    transform: skewX(-10deg) rotate(-2deg);
    transform-origin: bottom left;
  }
  .credit b { border-right: 1px solid; padding-right: .7em; }
  .caption p {
    position: relative;
    isolation: isolate;
    font-weight: 800;
    line-height: 1.4;
    padding: .34em .94em;
    transform: rotate(-1.6deg);
    margin-left: -.34em;
  }
  .caption p::before {
    content: '';
    position: absolute;
    inset: -.18em -.1em 0;
    z-index: -1;
    background: var(--milk);
    transform: skewX(-9deg);
    box-shadow: .25em .25em var(--black);
  }
  .tally {
    display: flex;
    color: var(--black);
    font: italic 700 1.23em/1 var(--display);
    letter-spacing: .03em;
    text-transform: uppercase;
    box-shadow: .14em .11em var(--milk);
    transform: rotate(-4deg) skewX(-7deg);
  }
  .tally b { background: var(--milk); padding: .3em .7em .4em; }
  .tally b + b { background: var(--black); color: var(--milk); }

  @media (max-width:48rem) and (min-height:32.01rem), (max-aspect-ratio:4/5) {
    .lead { width: min(100%,62svh); justify-self: center; grid-template: 'hero' auto 'liner' auto / 100%; row-gap: 0; }
    .title { grid-area: hero; width: min(64%, 32svh); align-self: start; margin: 3% 0 0 4%; }
    .stage { grid-area: hero; width: min(59%, 32svh); justify-self: end; margin: min(21vw,12svh) 2.5% 0 0; }
    .liner { width: 100%; margin: -3% 0 0; }
    .caption { font-size: clamp(.92rem,min(4.35vw,2.3svh),1.28rem); margin-left: 5%; }
  }
  @media (max-height:48.5rem) and (orientation:portrait) {
    .stage { width: min(60%,30svh); margin-top: min(16vw,10svh); }
    .title { width: min(61%,30svh); }
  }
  @media (max-height:42rem) and (orientation: landscape) {
    .title { width: min(80%,52svh); }
    .caption { font-size: clamp(.81rem, 2.6svh, .98rem); }
    .stage { width: min(76%,55svh); }
    .credit { font-size: .86em; }
    .lead { row-gap: 2svh; grid-template-columns: 52% 48%; }
  }
  @media (max-height:32rem) and (orientation: landscape) {
    .title { width: min(67%,42svh); }
    .stage { width: 44svh; }
    .caption { font-size: .84rem; margin-left: 1%; min-height: 3.55em; }
    .caption p { padding: .13em .6em; line-height: 1.35; }
  }
  @media (scripting: none) {
    .lead { margin-top: 3svh; }
  }
  @media (prefers-reduced-motion:no-preference) {
    [data-playing] .stage { animation: land var(--beat) var(--attack); }
    [data-playing] .rays { animation: strike var(--beat) var(--step) var(--attack); }
    [data-playing] .print { animation: punch var(--half) var(--attack); }
    [data-playing] text { animation: slash var(--half) var(--attack); }
    [data-playing] text + text { animation-delay: calc(var(--step) / 2); }
    [data-playing] .caption { animation: label var(--half) var(--attack); }
    @keyframes label { from { translate: -4% 0; } }
    @keyframes land {
      from { translate: calc(-27% * var(--direction)) calc(15% * var(--direction)); rotate: -9deg; }
      60% { translate: 3% -2%; rotate: 2deg; }
    }
    @keyframes strike { 30% { scale: 1.1; rotate: -4deg; } 67% { scale: .98; } }
    @keyframes punch { from { scale: .75; rotate: -9deg; } 64% { scale: 1.07; } }
    @keyframes slash { from { translate: -10% 0; } 60% { translate: 2% 0; } }
  }
</style>
