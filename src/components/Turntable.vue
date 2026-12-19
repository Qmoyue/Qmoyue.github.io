<script setup lang="ts">
import type { Friend } from '../site/friends'

defineProps<{ name: string; avatar?: Friend['avatar']; angle: number }>()
</script>

<template>
  <div class="vinyl" aria-hidden="true">
    <svg class="print" viewBox="0 0 500 500">
      <defs>
        <pattern id="sleeve-dots" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.7" fill="currentColor"/>
        </pattern>
      </defs>
      <path fill="url(#sleeve-dots)" d="M-86 164 361-58 327 39 499 52 474 430 174 554 204 500-64 554 74 256Z"/>
      <path fill="var(--accent)" d="M-74 177 50 113 38 63 85 99 126 44 104 119 347 9 198 181Z M16 396-91 491 274 355-19 483 108 403 86 420Z"/>
      <path fill="currentColor" d="M-54 187 228 18 136 113ZM-28 496 143 368 201 409Z"/>
    </svg>
    <div class="grooves">
      <svg viewBox="0 0 500 500">
        <path fill="var(--accent)" d="M20 385 220 243 145 274 292 156 296 179 470 43 377 153 459 101 257 295 276 246 100 433 118 388 32 455Z"/>
        <path fill="url(#sleeve-dots)" color="#0b0b14" d="M31 400 261 170 180 280 468 22 340 222 252 256 301 190 75 435Z"/>
        <path fill="#fff9ed" d="M0 413 174 294 131 334 218 273 72 393 103 358ZM340 178 480 60 398 144 418 136 310 218Z"/>
        <path fill="var(--accent)" d="m45 84 72-42 57 78-63-54Zm285 310 107-80-43 45 35-4-110 91 55-68Z"/>
      </svg>
    </div>
    <div class="label">
      <span>{{ name[0] }}</span>
      <!-- 换人时只换图片节点，避免浏览器在新图到达前继续绘制上一张。 -->
      <picture v-if="avatar" :key="avatar.src">
        <source type="image/avif" sizes="(width < 44rem) 20vw, min(16vw, 12rem)" :srcset="avatar.avif" />
        <img width="208" height="208" alt="" :src="avatar.src" />
      </picture>
    </div>
    <svg class="deck" viewBox="0 0 500 500">
      <g fill="none" stroke="#fff">
        <circle cx="250" cy="250" r="242" opacity=".35" stroke-width="4" stroke-dasharray="1.4 6.2"/>
        <circle cx="250" cy="250" r="100" opacity=".4" stroke-width="1.2"/>
        <circle cx="250" cy="250" r="106" opacity=".4" stroke-dasharray="56 4 8 12"/>
        <path d="M46 221Q63 93 192 52M36 236Q38 187 65 139M281 462Q355 451 401 401" opacity=".65" stroke-width="2"/>
      </g>
      <g class="lever" transform="translate(500) scale(-1 1)">
      <g class="arm" :style="{transform: 'rotate(' + (angle) + 'deg)'}">
        <g stroke-linejoin="round">
          <path d="M477 49 492 193 439 280" stroke="#07070a" stroke-width="25" fill="none"/>
          <path d="M477 49 492 193 439 280" stroke="#f7f4ee" stroke-width="14" fill="none"/>
          <path d="M480 49 495 193 442 280" stroke="#a5a5aa" stroke-width="4" fill="none"/>
          <path d="M466 7 481 7 488 85 467 87 460 10Z" fill="#14141a" stroke="#f7f4ee" stroke-width="3"/>
          <path d="M465 19 482 18M466 25 483 24" stroke="#f7f4ee" stroke-width="3"/>
        </g>
        <g transform="translate(450 261) rotate(31)">
          <path d="M-11-14H11V2H-11ZM0 7 45 4V10L0 14" stroke="#101016" stroke-width="5" fill="#f7f4ee"/>
          <path d="M-18-4H18V37L10 54H-10L-18 37Z" fill="#101016" stroke="#f7f4ee" stroke-width="3"/>
          <path d="M-14 25H14V36L8 48H-8L-14 36Z" fill="var(--accent)"/>
          <circle r="4" cy="9" fill="#f7f4ee"/>
        </g>
      </g>
      <g transform="translate(477 49)">
        <circle r="32" fill="#101016" stroke="#101016" stroke-width="7"/>
        <circle r="30" fill="#101016" stroke="#f7f4ee" stroke-width="4"/>
        <circle r="22" fill="#f7f4ee"/>
        <circle r="17" fill="var(--accent)" stroke="#101016" stroke-width="4"/>
        <path d="M-8 3 8-3" stroke="#101016" stroke-width="4"/>
      </g>
      </g>
      <g transform="translate(234 487) rotate(-82)">
      <path fill="currentColor" stroke="var(--paper)" stroke-width="6" paint-order="stroke" d="M77 24 83 61 124 54 91 81 103 115 68 98 37 127 46 87 10 74 56 65Z"/>
      <path fill="var(--accent)" d="M73 48 78 71 100 65 80 81 90 99 68 88 49 108 57 83 33 75 63 73Z"/>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.vinyl {
  position: absolute;
  top: 50%;
  left: calc(var(--edge) - var(--disc));
  transform: translateY(-50%);
  isolation: isolate;
  width: var(--disc);
  pointer-events: none;
  aspect-ratio: 1;
  border-radius: 50%;
  box-shadow: 0 0 0 1px var(--rule), .8rem .85rem 0 -.42rem var(--accent);
  display: grid;
  place-items: center;
}
.print, .deck {
  position: absolute;
  inset: 0;
  width: 100%;
  overflow: visible;
  pointer-events: none;
}
.deck { z-index: 1; }
.print { z-index: -1; }
.arm {
  transform-origin: 477px 49px;
  transition: transform 360ms cubic-bezier(.18,.83,.22,1);
}
.grooves {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: .25em solid #101015;
  border-radius: 50%;
  background: conic-gradient(from -48deg, #111119, #242430 13%, #080811 25%, var(--accent) 26%, #161623 36%, #080911 55%, #282634 66%, #0a0b16 76%, var(--accent) 78%, #171824 89%, #111119);
  transform: rotate(var(--rotation));
  transition: transform 440ms cubic-bezier(.22,.84,.2,1);
}
.grooves svg { width: 100%; }
.grooves::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(closest-side, transparent 56%, #09091099 56.5% 57.2%, transparent 58% 72%, #08081099 73% 74%, transparent 75% 90%, #070713aa 91% 92%, transparent 92.5%),
    repeating-conic-gradient(from 48deg, transparent, #ffffff2d 22deg, transparent 34deg 90deg),
    repeating-radial-gradient(circle, #09091460 0 1.3px, #ffffff1f 1.8px, #10101b55 3.1px);
  border-radius: 50%;
  box-shadow: inset 0 0 0 .2em #f7f4ee45;
}
.label {
  position: relative;
  width: 38%;
  aspect-ratio: 1;
  padding: 1.4%;
  background: var(--accent);
  border-radius: 50%;
  box-shadow: 0 0 0 .22rem #f7f4ee, 0 0 0 .5rem #101015;
  display: grid;
  place-items: center;
  color: var(--on-accent);
  font: 700 2rem/1 var(--display);
  text-transform: uppercase;
}
.label > * { grid-area: 1 / 1; }
.label picture, .label img {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  object-fit: cover;
  border-radius: 50%;
}
@media (width < 44rem) {
  @media (orientation: portrait), (height > 32rem) { .lever { display: none; } }
  .grooves { border-width: 2px; }
  .vinyl { box-shadow: 0 0 0 1px var(--rule), .48rem .5rem 0 -.24rem var(--accent); }
}
</style>
