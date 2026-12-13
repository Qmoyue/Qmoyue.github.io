<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { wheelInput } from '../lib/wheelInput'

const { items, selected, ready } = defineProps<{
  items: { name: string; count: number }[]
  selected: string
  ready: boolean
}>()
const emit = defineEmits<{ select: [category: string]; enterList: [] }>()
const star = 'M39 7 47 25 72 18 54 36 63 57 41 47 21 65 25 43 4 36 29 29Z'
const across = ref(false)
const compact = ref(false)

function measure() {
  across.value = matchMedia('(width < 56rem)').matches
  compact.value = matchMedia('(width < 28rem), (width >= 56rem) and (height < 39rem)').matches
}
onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
})
onUnmounted(() => window.removeEventListener('resize', measure))

const current = computed(() => items.findIndex(item => item.name === selected))
const size = computed(() => Math.min(items.length, compact.value ? 3 : 5))
// 中间跟着滚动，两端停稳。序号和顺序始终对应同一分类。
const start = computed(() => Math.max(0, Math.min(
  items.length - size.value, current.value - Math.floor(size.value / 2),
)))
function position(index: number) {
  const slot = index - start.value
  const distance = slot - (size.value - 1) / 2
  return {
    '--slot': slot, '--bend': Math.min(12, distance * distance * 2.85) + '%',
    '--curve': (10 - distance * distance * 4.2) + '%',
  }
}

const { gestures, suppressDragClick } = wheelInput(direction => {
  const next = items[current.value + direction]
  if (!next) return false
  emit('select', next.name)
  return true
}, () => across.value)
</script>

<template>
  <div class="selector requires-js" role="radiogroup" aria-label="文章分类"
    :style="{ '--size': size }" v-on="gestures" @click.capture="suppressDragClick"
    @keydown.enter.prevent="emit('enterList')">
    <i v-if="items.length > size" aria-hidden="true" class="position"
      :style="{ '--count': items.length, '--current': current }" />
    <svg aria-hidden="true" class="strings" :key="selected" viewBox="0 0 400 400" preserveAspectRatio="none">
      <path class="upright" v-for="n in 6" :key="n" :style="{ '--n': n }"
        :d="`M-65 -25 C${220 - n*18} 55 ${-80 + n*21} 132 ${12 + n*7} 242 C${49 + n*10} 341 ${224 - n*16} 358 ${-60 + n*61} 423`" />
      <path class="across" v-for="n in 6" :key="'m'+n" :style="{ '--n': n }"
        :d="`M-10 ${210 - n*25} Q89 ${90+n*20} 171 233 T412 ${47+n*33}`" />
    </svg>
    <label v-for="({ name, count }, i) of items" :key="name" :style="position(i)"
      :class="{ chosen: selected === name, outside: i < start || i >= start + size }">
      <input type="radio" name="category" :value="name" :checked="selected === name" :aria-description="`${count} 篇`"
        :aria-label="name || '全部文章'" :disabled="!ready" @click="emit('select', name)" />
      <span class="cut" aria-hidden="true">
        <span class="numeral">
          <b v-if="i" :data-number="String(i).padStart(2, '0')">{{ String(i).padStart(2, '0') }}</b>
          <svg v-else viewBox="0 0 80 72" class="star" stroke-linejoin="miter">
            <path v-if="selected === name" :d="star" stroke="var(--ink)" stroke-width="13" />
            <path :d="star" />
            <path d="M40 23 29 40 39 37 34 48 51 30 41 33 46 23Z" stroke="none" fill="var(--paper)" />
          </svg>
        </span>
        <strong v-if="name" :lang="/^[a-z]+$/i.test(name) ? 'en' : 'zh-CN'">{{ name }}</strong>
        <strong v-else lang="en">All<span> Posts</span></strong>
        <small>{{ String(count).padStart(2, '0') }}</small>
      </span>
    </label>
  </div>
</template>

<style scoped>
.selector {
  position: relative;
  container-type: inline-size;
  isolation: isolate;
  touch-action: pan-x pinch-zoom;
  --row: clamp(3.55rem, min(6.7vw, 10.2svh), 5.7rem);
  height: calc(var(--size) * var(--row));
  overflow: clip;
  overflow-clip-margin: 7rem;
  user-select: none;
}
.strings {
  position: absolute;
  inset: -9% auto auto -8%;
  width: 120%;
  height: 126%;
  z-index: -2;
  overflow: visible;
  fill: none;
  stroke: var(--ink);
  mask-image: linear-gradient(transparent,black 21% 72%,transparent);
}
.strings path {
  opacity: .175;
  vector-effect: non-scaling-stroke;
  transform-origin: 15% 50%;
  animation: ring 315ms calc(var(--n) * 10ms) ease-out;
}
.strings path:nth-child(6n+4) { stroke: var(--accent); opacity: .68; }
.across { display: none; }
label {
  display: grid;
  position: absolute;
  inset: 0 auto auto 0;
  transition: transform 235ms cubic-bezier(.17,.78,.18,1), opacity 135ms;
  align-items: center;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  font: 700 clamp(1.15rem, min(7.8cqi, 4svh), 2.15rem)/1 var(--display), 'Microsoft YaHei', sans-serif;
}
label.outside {
  opacity: 0;
  pointer-events: none;
}
.position {
  position: absolute;
  left: -6%;
  height: calc(100% / var(--count));
  width: 3px;
  background: var(--accent);
  transform: translateY(calc(var(--current) * 100%));
  transition: transform var(--snap);
}
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; z-index: 2; }
.cut {
  position: relative;
  display: flex;
  align-items: center;
  isolation: isolate;
  transition: transform var(--snap);
  pointer-events: none;
}
.cut::before, .cut::after { content: ''; position: absolute; z-index: -1; }
.numeral {
  display: grid;
  place-items: center;
  font-size: 1.76em;
  letter-spacing: -.045em;
  transform: skew(-9deg);
  paint-order: stroke fill;
  -webkit-text-stroke: .14em var(--paper);
}
.numeral b { position: relative; font-weight: inherit; }
.chosen b::before {
  position: absolute;
  inset: 0;
  content: attr(data-number);
  z-index: -1;
  color: var(--ink);
  -webkit-text-stroke: .205em;
  transform: translate(-.013em, .015em);
}
.star {
  width: .94em;
  height: .85em;
  overflow: visible;
  stroke: var(--paper);
  stroke-width: 7;
  fill: currentColor;
  paint-order: stroke;
}
strong { font-weight: 700; text-transform: uppercase; }
small { font: 600 clamp(.8rem, 4.1cqi, 1rem) var(--mono); color: var(--muted); }
.chosen .numeral {
  color: var(--accent);
  -webkit-text-stroke-width: .112em;
}
input:focus-visible + .cut { outline: 2px dashed var(--accent-text); outline-offset: .2rem; }
@media (hover:hover) {
  label:not(.chosen):hover .numeral { color: var(--accent-text); }
}
@media (min-width: 56rem) {
  label {
    height: var(--row);
    transform: translate(var(--bend), calc(var(--slot) * 100%));
    width: 86%;
    margin-left: 1%;
  }
  .cut {
    min-height: 1.9em;
    transform: rotate(-4deg);
    padding: .2em 7% .2em 28%;
    gap: .3em;
  }
  .numeral { position: absolute; left: -1%; width: 26%; }
  small { margin-left: auto; }
  strong { overflow-wrap: anywhere; text-wrap: balance; }
  .chosen { z-index: 1; }
  .chosen .cut {
    color: var(--paper);
    transform: translateX(6%) rotate(-5deg) scale(1.06);
    animation: strike 245ms cubic-bezier(.18,.8,.25,1);
  }
  .chosen small { color: inherit; }
  .chosen .star { rotate: 1deg; }
  .chosen .numeral {
    font-size: 2.47em;
    left: -4%;
    transform: skew(-8deg) rotate(1deg);
  }
  .chosen::before {
    content: '';
    position: absolute;
    inset: -25% 30% -33% -28%;
    background: radial-gradient(circle, var(--ink) 1px, transparent 1.3px) 0/5px 5px;
    clip-path: polygon(0 73%, 82% 4%, 61% 35%, 97% 25%, 26% 94%, 45% 69%);
    mask-image: linear-gradient(105deg, transparent, black 40%, transparent);
    animation: sweep 220ms ease-out;
    opacity: .55;
  }
  .chosen .cut::before {
    inset: -22% -11% -24% -34%;
    animation: sweep 185ms cubic-bezier(.17,.81,.25,1);
    background: var(--accent);
    clip-path: polygon(0 56%,25% 32%,14% 42%,36% 6%,37% 19%,98% 4%,93% 26%,100% 19%,87% 79%,39% 82%,26% 95%,32% 81%,1% 95%,24% 64%);
  }
  .chosen .cut::after {
    inset: -3% -2% -2% 0;
    background: var(--ink);
    clip-path: polygon(1% 14%, 99% 3%, 94% 94%, 12% 98%, 15% 78%, -3% 100%);
  }
  @media (hover:hover) {
    label:not(.chosen):hover .cut { transform: translateX(.28em) rotate(-4deg); }
  }
  label:not(.chosen):focus-within .cut { transform: translateX(.28em) rotate(-4deg); }
}
@keyframes sweep {
  from { transform: translateX(-12%) scaleX(.56); }
  70% { transform: translateX(2%) scaleX(1.035); }
}
@keyframes strike {
  from { transform: translateX(-3%) rotate(-4deg) scale(.94); }
  55% { transform: translateX(8%) rotate(-6deg) scale(1.09); }
}
@keyframes ring {
  22% { transform: skewX(2.6deg); }
  48% { transform: skewX(-1.4deg); }
  72% { transform: skewX(.6deg); }
}

@media (width < 56rem) {
  .selector {
    grid-column: 1/-1;
    --art: clamp(4.7rem, 20vw, 6.6rem);
    position: sticky;
    top: calc(var(--header) - var(--art));
    z-index: 2;
    overflow: clip;
    overflow-clip-margin: .6rem;
    height: calc(var(--art) + 3.1rem);
    touch-action: pan-y pinch-zoom;
    background: var(--paper);
    padding-bottom: .25rem;
    border-bottom: 1px solid var(--rule);
  }
  .strings {
    width: 100%;
    height: var(--art);
    inset: 0 auto auto 0;
    mask-image: linear-gradient(90deg, transparent, black 14% 85%, transparent);
  }
  .position {
    height: 2px;
    width: calc(100% / var(--count));
    bottom: 0;
    left: 0;
    transform: translateX(calc(var(--current) * 100%));
  }
  .across { display: block; }
  .upright { display: none; }
  label {
    transform: translateX(calc(var(--slot) * 100%));
    width: calc(100% / var(--size));
    font-size: clamp(.805rem, 3.14cqi, 1.15rem);
    justify-items: center;
    padding: 0;
  }
  /* 收成窄条时，单选框的中心仍在露出的分类名上。上方的编号也属于 label。 */
  input { top: auto; height: 2.75rem; }
  .cut { flex-direction: column; min-width: 0; max-width: calc(100% + .7em); }
  .numeral {
    height: var(--art);
    display: flex;
    align-items: center;
    font-size: clamp(2.15rem, 11.5cqi, 3.2rem);
    transform: translateY(var(--curve, 4%)) skew(-10deg) rotate(-7deg);
  }
  .chosen .star { width: .87em; height: .78em; }
  .chosen .numeral::after {
    position: absolute;
    content: '';
    z-index: -2;
    width: 1.36em;
    height: .94em;
    background: var(--accent);
    clip-path: polygon(2% 86%, 46% 35%, 99% 12%, 78% 41%, 92% 36%, 13% 88%, 35% 66%);
    animation: sweep 210ms ease-out;
  }
  .chosen .numeral {
    transform: translateY(var(--curve, 4%)) skew(-8deg) rotate(-7deg) scale(1.36);
    animation: pop 225ms cubic-bezier(.2,.8,.2,1);
  }
  strong {
    position: relative;
    display: grid;
    place-items: center;
    height: 2.75rem;
    max-width: 100%;
    text-align: center;
    overflow-wrap: anywhere;
    transform: rotate(-3deg);
    letter-spacing: -.02em;
  }
  strong span, small { display: none; }
  strong:lang(en) { font-size: 1.22em; }
  strong { text-wrap: balance; }
  .chosen strong { color: var(--paper); }
  .chosen strong::before, .chosen strong::after {
    content: '';
    position: absolute;
    inset: .32rem -.43em;
    transform: skewX(-9deg);
    background: var(--ink);
    z-index: -1;
  }
  .chosen strong::before { background: var(--accent); transform: translate(.16em, .15em) skewX(-9deg); }
  input:focus-visible + .cut { outline: none; }
  input:focus-visible + .cut strong { outline: 2px dashed var(--accent-text); outline-offset: .15rem; }
  @keyframes pop {
    from { scale: .75; }
    56% { scale: 1.11; }
  }
}
@media (forced-colors: active) {
  input { opacity: 1; width: 1rem; height: 1rem; }
  .chosen .cut { color: Highlight; }
}
</style>
