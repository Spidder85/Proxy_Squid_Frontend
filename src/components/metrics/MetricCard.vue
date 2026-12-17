<script setup lang="ts">
import { computed } from 'vue'
import Sparkline from '@/components/charts/Sparkline.vue'

const props = defineProps<{
  title: string
  value: number
  description: string
  color: string
  history: readonly number[]
  active?: boolean
}>()

const emit = defineEmits<{
  select: []
}>()

const difference = computed(() => {
  const previous = props.history.at(-2)

  if (previous === undefined) return null

  return props.value - previous
})
</script>

<template>
    <article
        class="metric-card"
        :class="{ 'is-active': active }"
        :style="{ '--metric-color': color }"
    >
        <header>
            <span class="indicator"></span>
           
            <button
                type="button"
                class="metric-action"
                :aria-pressed="active"
                @click="emit('select')"
            >
                {{  title }}
            </button>
            <span class="metric-arrow" aria-hidden="true">↗</span>
        </header>

        <div class="metric-body">
            <div class="metric-value">
                <Transition name="number" mode="out-in">
                    <strong :key="value">{{ value }}</strong>
                </Transition>

                <span
                  v-if="difference !== null && difference !== 0"
                  class="difference"
                  :class="difference > 0 ? 'increase' : 'decrease'"
                  :aria-label="`Изменение к предыдущему снимку: ${difference}`"
                >
                    {{ difference > 0 ? '↑' : '↓' }}
                    {{ Math.abs(difference) }}
                </span>
            </div>

            <div class="sparkline-container">
                <Sparkline
                :values="history"
                :color="color"
                />
            </div>
        </div>

        <p>{{ description }}</p>
    </article>
</template>

<style scoped>
.metric-card {
    position: relative;
    overflow: hidden;
    padding: 22px 24px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    box-shadow: var(--shadow-card);
}

header {
    display: flex;
    align-items: center;
    gap: 9px;
    color: var(--color-text-secondary);
    font-size: 15px;
    font-weight: 500;
}

.indicator {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--metric-color);
}

.metric-value {
    display: flex;
    align-items: center;
    min-height: 64px;
}

.metric-value strong {
    font-size: 42px;
    font-weight: 650;
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
    color: var(--color-primary);
}

p {
    margin: 0;
    color: var(--color-text-secondary);
    font-size: 13px;
}

.number-enter-active,
.number-leave-active {
  transition: opacity 150ms ease, transform 150ms ease;
}

.number-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.number-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (prefers-reduced-motion: reduce) {
  .number-enter-active,
  .number-leave-active {
    transition: none;
  }
}

.metric-body {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
}

.metric-value {
    gap: 12px;
}

.sparkline-container {
  width: 42%;
  min-width: 0;
}

.difference {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 3px 7px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
}

.increase {
    color: #285e91;
    background: #e5efff;
}

.decrease {
    color: #72509e;
    background: #f0eafa;
}

.metric-card {
    transition:
        transform 220ms ease,
        box-shadow 220ms ease,
        border-color 220ms ease;
}

.metric-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgb(28 58 84 / 10%);
  border-color: var(--metric-color);
}

.metric-action {
  appearance: none;
  padding: 0;
  margin: 0;
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.metric-action:after {
  content: "";
  position: absolute;
  inset: 0;
}

.metric-card:focus-within {
  outline: 2px solid var(--metric-color);
  outline-offset: 3px;
}

.metric-action:focus-visible {
  outline: none;
}

.metric-arrow {
    margin-left: auto;
    font-size: 19px;
    color: var(--metric-color);
    opacity: 0.45;
    transition: transform 220ms ease, opacity 220ms ease;
}

.metric-card:hover .metric-arrow {
  opacity: 1;
  transform: translate(2px, -2px);
}

@media (prefers-reduced-motion: reduce) {
  .metric-card,
  .metric-arrow {
    transition: none;
  }

  .metric-card:hover {
    transform: none;
  }
}

.metric-card.is-active {
    border-color: var(--metric-color);

    background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--metric-color) 7%, white),
        white 80%
    );

    box-shadow:
        0 4px 16px rgb(28 58 84 / 8%),
        inset 0 3px 0 var(--metric-color);
}

.metric-card.is-active .metric-action {
  color: var(--metric-color);
  font-weight: 600;
}

.metric-card.is-active .metric-arrow {
  opacity: 1;
}

.metric-card.is-active .indicator {
  box-shadow:
    0 0 0 4px
    color-mix(in srgb, var(--metric-color) 15%, transparent);
}
</style>