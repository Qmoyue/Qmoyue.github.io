<script setup lang="ts">
import { trackNumber } from '../lib/track'

defineProps<{ index: number; total: number; unit: string; title?: string }>()
defineEmits<{ step: [direction: number] }>()
</script>

<template>
  <div class="transport requires-js">
    <button type="button" :aria-label="'上一' + unit" @click="$emit('step', -1)">
      <svg viewBox="0 0 28 22" aria-hidden="true"><path d="M3 2H7V20H3ZM24 2V20L8 11Z" /></svg>
    </button>
    <span class="sr-only" role="status">{{ index + 1 }} / {{ total }}　{{ title }}</span>
    <div class="count" aria-hidden="true">
      <b>{{ trackNumber(index + 1) }}</b><i></i>{{ trackNumber(total) }}
    </div>
    <button type="button" :aria-label="'下一' + unit" @click="$emit('step', 1)">
      <svg viewBox="0 0 28 22" aria-hidden="true"><path d="M25 2H21V20H25ZM4 2V20L20 11Z" /></svg>
    </button>
  </div>
</template>

<style scoped>
.transport {
  display: flex;
  align-items: center;
  gap: .75cqi;
  pointer-events: auto;
}
.transport button {
  width: max(2.75rem,4.7cqi);
  height: max(2.75rem,4.7cqi);
  display: grid;
  place-items: center;
  transform: skew(-8deg);
  transition: transform var(--snap);
}
.transport svg { fill: currentColor; width: 52%; }
.transport button:hover { color: var(--accent-text); }
.transport button:active { transform: skew(-8deg) scale(.84); }
.count {
  display: flex;
  align-items: baseline;
  gap: .34em;
  color: var(--muted);
  font: 700 max(1.2rem,2.3cqi)/1 var(--display);
  transform: skew(-8deg) rotate(-4deg);
}
.count b { font-size: 1.8em; color: var(--ink); }
.count i { width: .14em; height: 1.15em; background: var(--accent); transform: skew(-16deg); }
</style>
