<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { moveMenuFocus } from '../lib/menuFocus'
import type { profile } from '../site'

const { items } = defineProps<{ items: typeof profile.interests }>()
const selected = ref(0)
const current = computed(() => items[selected.value])
const ready = ref(false)
onMounted(() => { ready.value = true })
</script>

<template>
  <div class="mixtape">
    <slot name="bio" />
    <ol aria-label="兴趣" @keydown="moveMenuFocus">
      <li v-for="(item, i) of items" :key="item.name" :style="{ '--order': i }">
        <button :aria-pressed="selected === i" :disabled="!ready" type="button"
          @pointermove="e => { if (e.pointerType === 'mouse') selected = i }"
          @focus="selected = i" @click="selected = i">
          <span aria-hidden="true" class="index">A{{ i + 1 }}</span>
          <strong>{{ item.name }}</strong>
          <small lang="en">{{ item.label }}</small>
          <svg aria-hidden="true" viewBox="0 0 39 26" class="signal" stroke="currentColor" stroke-width="4">
            <path v-for="(height, n) of [9,19,12,24,14,7]" :key="n"
              :d="`M${3 + n*6} ${13 - height/2}v${height}`" :style="{ '--n': n }" />
          </svg>
        </button>
        <span v-if="!ready" class="static-detail">{{ item.detail }}</span>
      </li>
    </ol>
    <div class="sleeve" :style="{ '--reel': selected * 147 + 'deg' }">
      <div class="landscape"><slot name="horizon" /></div>
      <div class="tape"><slot name="tape" /></div>
      <svg class="sticker" viewBox="0 0 180 154" aria-hidden="true" :key="current.name"
        stroke="var(--black)" stroke-linejoin="round" stroke-width="5" fill="var(--milk)">
        <g v-if="current.sticker === 'book'" transform="rotate(-18 90 80)">
          <path fill="var(--accent)" d="M8 38Q52 32 90 56Q130 31 173 38V131Q124 122 96 143H83Q50 123 8 131Z"/>
          <path d="M17 24Q48 17 90 46Q133 19 164 24V119Q122 117 90 135Q55 116 17 119Z"/>
          <path d="M90 46V133M27 46Q55 44 77 60M27 64Q49 61 77 77M27 82Q50 81 65 90M105 78Q130 65 153 65M105 96Q130 83 149 84" fill="none"/>
          <path d="M119 15 148 11V60L132 48 119 65Z" fill="var(--accent)"/>
          <path d="M62 0 69 24 89 28 68 34 63 56 57 34 35 28 56 23Z" stroke-width="4"/>
        </g>
        <g v-else-if="current.sticker === 'pick'">
          <path d="M29 15 66 40 101 2 105 42 167 22 139 74 174 98 115 99 112 145 68 118 18 137 34 92 0 62 36 53Z"/>
          <g transform="rotate(14 88 75)">
            <path d="M54 35Q38 42 46 71T85 129Q94 135 101 124C121 100 149 60 128 42Q101 19 54 35Z" fill="var(--black)"/>
            <path d="M95 37 62 81 88 73 78 112 120 58 92 65 109 38Z" stroke="none" fill="var(--accent)"/>
          </g>
        </g>
        <g v-else-if="current.sticker === 'moon'">
          <path d="M113 7A69 69 0 1 0 162 96Q111 133 82 85T113 7Z"/>
          <path d="M82 27Q41 74 88 112 40 99 51 56Z" fill="var(--black)" stroke="none"/>
          <path d="M136 18 154 52 130 92 110 49Z" fill="var(--accent)"/>
          <path d="M113 49 129 55 136 19 138 53 154 52 136 57 130 92 129 55Z" stroke-width="2"/>
          <path d="M57 79 60 97 88 101 59 106 51 131 49 108 26 106 50 100Z" stroke-width="3"/>
        </g>
        <g v-else-if="current.sticker === 'film'" transform="rotate(-16 90 80)">
          <path d="M18 24H161V135H18Z"/>
          <path fill="var(--black)" d="M21 45H158V114H21Z"/>
          <path d="M23 35H158M23 124H158" fill="none" stroke-width="9" stroke-dasharray="14 9"/>
          <path fill="var(--accent)" stroke="var(--milk)" d="M72 52 119 80 72 106Z"/>
        </g>
        <g v-else-if="current.sticker === 'flag'" transform="rotate(15 90 80)">
          <path d="M34 144V11H47V144Z"/>
          <path d="M48 20Q79 -4 107 12T162 9V92Q138 112 106 94T48 101Z" fill="var(--black)" stroke="var(--milk)"/>
          <path d="M47 47Q78 24 105 40T162 35V68Q132 84 107 68T47 75Z" fill="var(--accent)" stroke="none"/>
          <path d="M68 30 92 46 68 64M101 70H132" stroke="var(--milk)" stroke-width="9" fill="none"/>
        </g>
      </svg>
      <div class="legend" aria-live="polite" aria-atomic="true">
        <b aria-hidden="true">A{{ selected + 1 }}</b>
        <span :key="current.name">{{ current.detail }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .mixtape {
    width: min(94%, 87rem);
    place-self: center;
    display: grid;
    grid-template: 'bio sleeve' auto 'menu sleeve' auto / 43% minmax(0,1fr);
    align-items: center;
    gap: min(4svh,3rem) 7%;
  }
  .sleeve {
    grid-area: sleeve;
    position: relative;
    justify-self: center;
    width: min(97%,71svh);
    isolation: isolate;
    padding-block: min(23%,13svh) min(7%,5svh);
  }
  .landscape {
    position: absolute;
    inset: 0 -14% auto -12%;
    z-index: -1;
  }
  .tape { rotate: calc(var(--reel) / -80); transition: rotate var(--beat) var(--attack); }
  .sticker {
    position: absolute;
    width: 32%;
    right: -3%;
    top: 7%;
    rotate: 8deg;
    overflow: visible;
  }
  .legend {
    position: absolute;
    bottom: 4%;
    left: 1%;
    display: flex;
    align-items: center;
    transform: rotate(-4deg);
    background: var(--black);
    color: var(--milk);
    box-shadow: 0 0 0 .1em var(--milk), .29em .31em 0 var(--accent);
    font-size: clamp(1rem, min(1.68vw, 3.08svh), 1.85rem);
    font-weight: 700;
    letter-spacing: .045em;
    line-height: 1.4;
    width: max-content;
    max-width: 112%;
    text-wrap: balance;
  }
  .legend span { padding: .32em .86em .32em .68em; }
  b {
    display: grid;
    place-content: center;
    align-self: stretch;
    padding: .15em .55em .15em .35em;
    font: italic 700 1.4em/1.2 var(--display);
    letter-spacing: 0;
    background: var(--milk);
    color: var(--black);
    clip-path: polygon(0 0,100% 0,84% 100%,0 100%);
  }
  ol { list-style: none; padding: 0; margin: 0; grid-area: menu; z-index: 1; }
  li { margin-inline: calc(var(--order) * -.25em) calc(var(--order) * .25em); }
  button {
    width: 100%;
    display: grid;
    align-items: center;
    text-align: left;
    grid-template-columns: 1.7em 1fr auto 1.4em;
    gap: .5em;
    isolation: isolate;
    position: relative;
    font: 700 clamp(1.18rem, min(2.48vw,4.25svh),2.5rem)/1.1 var(--display),sans-serif;
    padding: .33em .52em;
    min-height: 2.8rem;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  button:disabled { cursor: default; opacity: 1; }
  button::before {
    content: '';
    position: absolute;
    inset: .08em -.1em;
    z-index: -1;
    transform: skewX(-12deg) rotate(-1.6deg) scaleX(.84);
    background: var(--ink);
    box-shadow: .15em .14em var(--accent);
    opacity: 0;
    transition: transform var(--step) var(--attack);
  }
  .index {
    font-style: italic;
    color: var(--accent-text);
    text-align: center;
    transform: skewX(-7deg);
    font-size: .83em;
    padding-block: .04em;
  }
  small { font-size: max(.78rem, .52em); text-transform: uppercase; letter-spacing: .1em; }
  strong { font-weight: 700; transition: translate var(--snap); }
  .signal { visibility: hidden; transform: skewX(-9deg); color: var(--accent); }
  button[aria-pressed="true"] { color: var(--paper); }
  button[aria-pressed="true"]::before { opacity: 1; transform: skewX(-12deg) rotate(-1.6deg); }
  button[aria-pressed="true"] .index { background: var(--accent); color: var(--on-accent); }
  button[aria-pressed="true"] strong { translate: .16em; }
  button[aria-pressed="true"] .signal { visibility: visible; }
  button:active::before { scale: .97; }
  .static-detail { display: none; }
  @media (scripting: none) {
    .legend { display: none; }
    .static-detail { display: block; padding: .35em 0 .7em 1.15em; font-size: .92rem; }
    button[aria-pressed=true] { color: inherit; }
    button::before, button[aria-pressed=true] .signal { display: none; }
  }
  @media (prefers-reduced-motion: no-preference) {
    [data-playing] .tape { animation: swing var(--beat) var(--attack); }
    [data-playing] ol { animation: snap var(--half) var(--step) var(--attack) backwards; }
    .legend span { animation: snap var(--half) var(--attack); }
    [data-playing] .sticker { animation: stamp var(--beat) var(--attack); }
    @keyframes stamp {
      from { scale: .5; rotate: -18deg; }
      40% { scale: 1.18; rotate: 14deg; }
      72% { scale: .96; rotate: 6deg; }
    }
    button[aria-pressed="true"] path {
      transform-origin: center;
      animation: flick var(--beat) calc(var(--n) * var(--step) / 4) var(--attack);
    }
    @keyframes flick { from { scale: 1 .22; } 42% { scale: 1 1.45; } 72% { scale: 1 .7; } }
    @keyframes swing {
      from { translate: calc(-16% * var(--direction)) calc(5% * var(--direction)); rotate: 12deg; }
      57% { translate: 0 0; rotate: -3deg; }
    }
    @keyframes snap { from { translate: -8%; } 63% { translate: 2%; } }
  }
  @media (max-width:48rem) and (min-height:32.01rem), (max-aspect-ratio:4/5) {
    .mixtape { grid-template: 'bio' 'sleeve' 'menu' / minmax(0,1fr); width: min(93%,29rem); gap: min(1.6svh,1rem); }
    .sleeve { width: min(79%,30svh); padding-block: min(2.9svh,2rem) min(4.4svh,2.8rem); }
    .landscape { inset: 1% -31% auto -12%; }
    .sticker { top: 1%; right: -11%; }
    .legend { left: 50%; translate: -50%; bottom: 5%; max-width: min(81vw,26rem); font-size: clamp(.94rem,min(4.32vw,2.26svh),1.35rem); }
    button { font-size: clamp(1.08rem, 2.9svh,1.56rem); min-height: 2.8rem; }
  }
  @media (max-height:48.5rem) and (orientation:portrait) {
    .mixtape { row-gap: .55rem; }
    .sleeve { width: min(76%,24svh); padding-block: 2svh 3.7svh; }
    .legend { font-size: clamp(.89rem,4.22vw,1.12rem); }
    button { min-height: 2.55rem; font-size: 1.16rem; }
  }
  @media (max-height:42rem) {
    .mixtape { row-gap: .55rem; }
    button { min-height: 2.22rem; font-size: 1.12rem; }
  }
  @media (max-height:42rem) and (orientation:landscape) {
    .mixtape { grid-template-columns: 49% 1fr; column-gap: 5%; }
    .sleeve { width: min(93%,67svh); padding-block: 12% 5%; }
    .legend { font-size: clamp(.8rem,1.8vw,1rem); max-width: 39vw; }
  }
  @media (max-height:32rem) and (orientation:landscape) {
    .sleeve { width: min(85%,60svh); padding-block: 7% 4%; }
    .landscape { inset: -8% -21% auto -4%; }
    .legend { bottom: 1%; left: -8%; }
    li { margin-inline: 0; }
    .mixtape { row-gap: .5rem; }
    button { min-height: 1.7rem; padding-block: .24em; font-size: clamp(.91rem,3.9svh,1.12rem); }
  }
</style>
