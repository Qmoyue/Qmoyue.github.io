<script setup lang="ts">
import { trackNumber } from '../lib/track'

defineProps<{ name: string; language: string; track: number }>()
const knobs = ['LEVEL','TONE','DRIVE']
</script>

<template>
  <svg class="pedal" viewBox="0 0 600 600" aria-hidden="true" stroke="#101016" stroke-width="6" fill="#f8f5ed" stroke-linejoin="round">
    <defs>
      <pattern id="grip" width="9" height="9" patternUnits="userSpaceOnUse">
        <path d="M0 0L9 9M9 0 0 9" stroke="#f8f5ed" stroke-width="1.6" opacity=".46"/>
      </pattern>
      <pattern id="pedal-halftone" width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.75" stroke="none" fill="#101016"/>
      </pattern>
      <path id="patch" d="M-1150 455C-235 694-30 350-97 284S-134 391 45 331 M545 224C710 188 682 457 560 518S382 471 454 478 321 710-113 535S-596 625-1080 615"/>
    </defs>
    <use href="#patch" fill="none" stroke="#f8f5ed" stroke-width="21"/>
    <use href="#patch" class="cord" fill="none" stroke-width="13"/>
    <g transform="rotate(-12 300 300)">
      <g v-for="direction in [-1,1]" :key="direction"
        :transform="'translate(300 277) scale(' + direction + ' 1)'">
        <rect x="127" y="-17" width="115" height="34" rx="5" />
        <path d="M170-17V17M188-17V17M230-16V16M242-10H265V10H242" fill="#101016"/>
      </g>
      <rect x="106" y="47" width="385" height="534" rx="28" fill="#101016" stroke="#f8f5ed" stroke-width="13"/>
      <rect x="108" y="36" width="381" height="529" rx="22" fill="var(--accent)" stroke-width="10"/>
      <rect x="117" y="41" width="361" height="500" rx="16" fill="#f8f5ed"/>
      <rect x="128" y="51" width="339" height="479" rx="11" fill="none" stroke-width="2.5"/>
      <path d="M130 200H466V361H130Z" fill="var(--accent)" stroke-width="4"/>
      <path d="M130 332 466 224V282L130 365Z" fill="url(#pedal-halftone)" stroke="none"/>
      <g v-for="(label, i) of knobs" :key="label" :transform="'translate(' + (191 + i * 107) + ' 127)'">
        <circle r="49" stroke-width="6" stroke-dasharray="3 10" fill="none"/>
        <circle r="40" fill="#101016"/>
        <circle r="34" stroke="#f8f5ed" stroke-width="2.5" fill="none"/>
        <circle r="25" fill="url(#grip)" stroke="none"/>
        <g class="dial" :style="{ transform: 'rotate(' + ((i - 1) * 42 + track * (i === 1 ? -93 : 86)) + 'deg)' }">
          <path d="M-6-41H6L4-8H-4Z" stroke="none"/>
        </g>
        <text y="62" class="knob-label">{{ label }}</text>
      </g>
      <g class="lettering">
        <path d="M118 245 479 210 459 296 103 321Z" fill="#101016" stroke="none"/>
        <text :key="name" class="name" transform="translate(150 303) rotate(-5) skewX(-9)" textLength="286" lengthAdjust="spacingAndGlyphs">{{ name.length > 14 ? name.slice(0, 13) + '…' : name }}</text>
        <path d="M143 322H334L315 354H135Z" stroke="none"/>
        <text class="code" x="152" y="347" :textLength="language.length > 9 ? 157 : undefined"
          lengthAdjust="spacingAndGlyphs">{{ language }} / {{ trackNumber(track + 1) }}</text>
        <path d="M340 350 366 321H383L357 350ZM372 350 398 321H415L389 350ZM404 350 430 321H447L421 350Z" fill="#101016" stroke="none"/>
      </g>
      <rect x="142" y="379" width="311" height="135" rx="8" fill="#101016"/>
      <rect x="145" y="382" width="305" height="129" rx="8" fill="url(#grip)"/>
      <circle cx="194" cy="451" r="19" fill="#101016" stroke="#f8f5ed" stroke-width="3"/>
      <circle :key="language" class="led" cx="194" cy="451" r="12" stroke="none" fill="var(--accent)"/>
      <g class="switch" transform="translate(300 448)">
        <path d="M-56 0-29-48H29L56 0 29 48H-29Z" stroke-width="3"/>
        <circle r="40" fill="#101016"/>
        <circle r="31" fill="#a9acb4" stroke="#f8f5ed" stroke-width="5"/>
        <circle cy="-6" r="26" stroke-width="3"/>
        <path d="M-15-12Q-8-23 8-19" fill="none" stroke-width="3"/>
      </g>
      <g v-for="x in [149,446]" :key="x" :transform="'translate(' + x + ' 71)'">
        <circle r="8" stroke-width="2"/><path d="M-5 0H5M0-5V5" stroke-width="2"/>
      </g>
    </g>
    <path d="M440 92 457 4 484 16ZM471 87 545 4 563 34ZM501 97 570 65 573 90Z" fill="var(--accent)" stroke-width="3"/>
  </svg>
</template>

<style scoped>
  .pedal { width: 100%; display: block; overflow: visible; }
  text { font: 700 21px var(--display); stroke: none; fill: #101016; letter-spacing: 1px; }
  .knob-label { text-anchor: middle; }
  .name { font-size: 86px; letter-spacing: -2px; fill: #f8f5ed; text-transform: uppercase; }
  .code { font-size: 24px; }
  .dial { transition: transform var(--beat) var(--attack); }
  @media (prefers-reduced-motion: no-preference) {
    [data-playing] .pedal { animation: plug calc(var(--beat) * 1.3) var(--attack); }
    .name { animation: press var(--half) var(--attack); transform-box: fill-box; transform-origin: center; }
    .led { animation: ignite var(--beat) ease-out; }
    @keyframes plug { from { translate: calc(-24% * var(--direction)) 4%; rotate: -10deg; } 60% { translate: 1.8% 0; rotate: 2deg; } }
    @keyframes press { from { scale: 1 .68; } 60% { scale: 1 1.08; } }
    @keyframes ignite { 18% { fill: #fff; } }
  }
</style>
