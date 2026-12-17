<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  values: readonly number[]
  color: string
}>()

const points = computed(() => {
  const max = Math.max(1, ...props.values)
  const steps = Math.max(1, props.values.length - 1)

  return props.values.map((value, index) => ({
    x: 4 + (index / steps) * 112,
    y: 36 - (value / max) * 30,
  }))
})

const line = computed(() =>
  points.value.map(point => `${point.x},${point.y}`).join(' '),
)

const area = computed(() => `4,40 ${line.value} 116,40`)

const lastPoint = computed(() => points.value.at(-1))
</script>

<template>
    <svg
      v-if="values.length > 1"
      class="sparkline"
      viewBox="0 0 120 44"
      aria-hidden="true"
    >
        <polygon 
          :points="area"
          :fill="color"
          opacity="0.1"
        />

        <polyline 
            :points="line"
            :stroke="color"
            fill="none"
            strike-width="2"
            strike-linecap="round"
            stroke-linejoin="round"
        />

        <circle 
            v-if="lastPoint"
            :cx="lastPoint.x"
            :cy="lastPoint.y"
            r="3"
            :fill="color"
        />
    </svg>
</template>

<style scoped>
.sparkline {
    display: block;
    width: 100%;
    max-width: 140px;
    overflow: visible;
    animation: appear 350ms ease-out;
}

@keyframes appear {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sparkline {
    animation: none;
  }
}
</style>