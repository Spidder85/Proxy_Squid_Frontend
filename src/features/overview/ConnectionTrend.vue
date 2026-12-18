<script setup lang="ts">
import {
  computed,
  ref,
  watch,
  onDeactivated,
} from 'vue'
import type { TrendMode, TrendSample } from './demoHistory'
import ChartLegend from '@/components/charts/ChartLegend.vue'

const props = defineProps<{
  trendLabel: string
  samples: readonly TrendSample[]
  maxTotal: number
  snapshotCount: number
}>()

const mode = defineModel<TrendMode>('mode', {
  required: true,
})

const allSeries = [
  {
    key: 'count',
    label: 'Все соединения',
    color: '#3976ad',
  },
  {
    key: 'users',
    label: 'Пользователи',
    color: '#8465ce',
  },
  {
    key: 'computers',
    label: 'Компьютеры',
    color: '#169b91',
    dashed: true,
  },
] as const

const series = computed(() =>
  mode.value === 'clients'
    ? allSeries.filter(item => item.key !== 'count')
    : allSeries,
)

const visibility = ref<Record<TrendMode, string[]>>({
  clients: ['users', 'computers'],
  connections: ['count', 'users', 'computers'],
})

const visibleSeries = computed({
  get: () => visibility.value[mode.value],

  set: (value: string[]) => {
    visibility.value[mode.value] = value
  },
})

const enabledSeries = computed(() =>
  series.value.filter(item =>
    visibleSeries.value.includes(item.key),
  ),
)

const chartTitle = computed(() =>
  mode.value === 'clients'
    ? 'Динамика клиентов'
    : 'Динамика соединений',
)

const activeIndex = ref<number | null>(null)
const chartSeries = ref<SVGGElement | null>(null)

const scaleMax = computed(() => Math.max(1, props.maxTotal))

const trendPoints = computed(() =>
  props.samples.map((sample, index) => ({
    ...sample,
    x: 36 + (index / Math.max(1, props.snapshotCount - 1)) * 264,
    y: 112 - (sample.count / scaleMax.value) * 86,
  })),
)

const trendLine = computed(() =>
  trendPoints.value
    .map(({ x, y }) => `${x},${y}`)
    .join(' '),
)

function buildSeries(field: 'users' | 'computers') {
  return trendPoints.value
    .map(point => {
      const y = 112 - (point[field] / scaleMax.value) * 86

      return `${point.x},${y}`
    })
    .join(' ')
}

const usersLine = computed(() => buildSeries('users'))

const computersLine = computed(() => buildSeries('computers'))

const trendArea = computed(() => {
  const first = trendPoints.value[0]
  const last = trendPoints.value.at(-1)

  if (!first || !last) return ''

  return `${first.x},112 ${trendLine.value} ${last.x},112`
})

const activePoint = computed(() => {
  if (activeIndex.value === null) return null

  return trendPoints.value[activeIndex.value] ?? null
})

const ticks = computed(() =>
  Array.from(
    { length: 5 },
    (_, index) => (scaleMax.value / 4) * index,
  ),
)

function showPoint(index: number) {
  activeIndex.value = index
}

function hidePoint() {
  activeIndex.value = null
}

onDeactivated(() => {
  hidePoint()

  chartSeries.value
    ?.getAnimations()
    .forEach(animation => animation.cancel())
})

onDeactivated(() => {
  hidePoint()

  chartSeries.value
    ?.getAnimations()
    .forEach(animation => animation.cancel())
})

function handlePointerMove(event: PointerEvent) {
  const svg = event.currentTarget as SVGSVGElement
  const matrix = svg.getScreenCTM()

  if (!matrix) return

  const position = new DOMPoint(
    event.clientX,
    event.clientY,
  ).matrixTransform(matrix.inverse())

  const chartStart = 36
  const chartWidth = 264

  const relativeX = position.x - chartStart

  if (
    relativeX < 0 ||
    relativeX > chartWidth ||
    position.y < 15 ||
    position.y > 116
  ) {
    hidePoint()
    return
  }

  const index = Math.round(
    (relativeX / chartWidth) * (props.snapshotCount - 1),
  )

  if (index < trendPoints.value.length) {
    showPoint(index)
  } else {
    hidePoint()
  }
}

watch(
  () => props.samples.at(-1)?.time,
  () => {
    const series = chartSeries.value

    if (!series?.isConnected) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const step = 264 / Math.max(1, props.snapshotCount - 1)

    series.animate(
      [
        { transform: `translateX(${step}px)` },
        { transform: 'translateX(0)' },
      ],
      {
        duration: 450,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    )
  },
  { flush: 'post' },
)

function selectSeries(
  key: 'users' | 'computers' | 'connections',
) {
  if (key === 'connections') {
    mode.value = 'connections'

    visibility.value.connections = [
      'count',
      'users',
      'computers',
    ]
  } else {
    mode.value = 'clients'

    visibility.value.clients = [key]
  }

  activeIndex.value = null
}

const activeMetric = computed(() => {
  if (mode.value === 'connections') {
    return visibleSeries.value.includes('count')
      ? 'connections'
      : null
  }

  if (visibleSeries.value.length === 1) {
    return visibleSeries.value[0] ?? null
  }

  return null
})

defineExpose({
  selectSeries,
  activeMetric,
})
</script>

<template>
  <section class="trend" aria-labelledby="trend-heading">
    <header>
      <div>
        <h2 id="trend-heading">{{ chartTitle }}</h2>
        <p>{{  trendLabel }}</p>
      </div>

      <div
        class="mode-switch"
        role="group"
        aria-label="Режим графика"
      >
        <button
          type="button"
          :aria-pressed="mode === 'clients'"
          @click="mode = 'connections'"
        >
          Соединения
        </button>
      </div>
    </header>

    <ChartLegend
      v-model="visibleSeries"
      :items="series"
    />

    <div class="chart-container">
      <svg
        class="trend-chart"
        viewBox="0 0 336 140"
        :aria-label="chartTitle"
        @pointermove="handlePointerMove"
        @pointerleave="hidePoint"
      >
        <defs>
          <linearGradient
            id="trend-gradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop 
              offset="0%"
              stop-color="#438fd4"
              stop-opacity="0.35"
            />
            <stop 
              offset="100%"
              stop-color="#438fd4"
              stop-opacity="0.02"
            />
        </linearGradient>
        </defs>

        <!-- Горизонтальная сетка -->
        <g v-for="tick in ticks" :key="tick">
            <line
              x1="36"
              x2="300"
              :y1="112 - (tick / scaleMax) * 86"
              :y2="112 - (tick / scaleMax) * 86"
              class="grid-line"
            />

            <text
              x="26"
              :y="116 - (tick / scaleMax) * 86"
              text-anchor="end"
            >
              {{ tick }}
            </text>
        </g>

        <g ref="chartSeries">
          <!-- Градиентная заливка -->
          <polygon
            v-if="trendPoints.length > 1 && visibleSeries.includes('count')"
            :points="trendArea"
            fill="url(#trend-gradient)"
          />

          <!-- Все соединения -->
          <polyline
            v-if="visibleSeries.includes('count')"
            :points="trendLine"
            class="trend-line"
          />

          <!-- Пользователи -->
          <polyline
            v-if="visibleSeries.includes('users')"
            :points="usersLine"
            class="series-line users-line"
          />

          <!-- Компьютеры -->
          <polyline
            v-if="visibleSeries.includes('computers')"
            :points="computersLine"
            class="series-line computers-line"
          />

          <!-- Вертикальный указатель -->
          <line
            v-if="activePoint"
            :x1="activePoint.x"
            :x2="activePoint.x"
            y1="20"
            y2="112"
            class="pointer-line"
          />

          <!-- Интерактивные точки -->
          <g
            v-for="(point, index) in trendPoints"
            :key="point.time"
            class="point-group"
            tabindex="0"
            role="button"
            :aria-label="[
              point.time,
              ...enabledSeries.map(item => `${item.label}: ${point[item.key]}`)
            ].join(', ')"
            @focus="showPoint(index)"
            @blur="hidePoint"
            @click="showPoint(index)"
            @keydown.enter="showPoint(index)"
            @keydown.space.prevent="showPoint(index)"
            @keydown.esc="hidePoint"
          >
          <g
            v-for="item in enabledSeries"
            :key="item.key"
          >
            <circle
              v-if="activeIndex === index"
              :cx="point.x"
              :cy="112 - (point[item.key] / scaleMax) * 86"
              r="6"
              :fill="item.color"
              opacity="0.16"
            />

            <circle
              :cx="point.x"
              :cy="112 - (point[item.key] / scaleMax) * 86"
              :r="activeIndex === index ? 3 : 1.5"
              :stroke="item.color"
              :fill="activeIndex === index ? item.color : '#fff'"
              stroke-width="1.3"
              class="series-point"
            />
          </g>

          <text
            v-if="index % 6 === 0"
            :x="point.x"
            y="132"
            text-anchor="middle"
          >
            {{ point.time.slice(0, 5) }}
          </text>
          </g>
        </g>
        <!-- Всплывающая подсказка -->
        
      </svg>
      <Transition name="tooltip">
        <div
          v-if="activePoint"
          class="chart-tooltip"
          :class="{ 'tooltip-left': activePoint.x > 168 }"
          :style="{
            left: `${(activePoint.x / 336) * 100}%`,
          }"
        >
          <div class="tooltip-time">
            {{ activePoint.time }}
          </div>

          <div
            v-for="item in enabledSeries"
            :key="item.key"
            class="tooltip-row"
          >
            <span
              class="tooltip-dot"
              :style="{ backgroundColor: item.color }"
            />

            <span>{{ item.label }}</span>

            <strong>{{ activePoint[item.key] }}</strong>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.trend {
  min-width: 0;
  padding: 24px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

h2 {
  margin: 0;
  font-size: 19px;
  font-weight: 600;
}

p {
  margin: 4px 0 0;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.chart-container {
  position: relative;
  margin-top: 16px;
}

.trend-chart {
  display: block;
  width: 100%;
  overflow: visible;
}

.grid-line {
  stroke: #d7e1e9;
  stroke-width: 0.7;
  stroke-dasharray: 3 3;
}

.trend-chart text {
  fill: #526574;
  font-size: 9px;
  font-variant-numeric: tabular-nums;
}

.trend-line {
  fill: none;
  stroke: #3976ad;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.point-group {
  cursor: pointer;
  outline: none;
}

.point-group:focus,
.point-group:focus-visible {
  outline: none;
}

.point-group:focus-visible .point {
  stroke: #185a91;
  stroke-width: 2.5;
  fill: #3976ad;
}

.point-group:focus-visible .point-halo {
  opacity: 0.25;
}

.point {
  fill: #fff;
  stroke: #3976ad;
  stroke-width: 1.5;
  transition: r 150ms ease, fill 150ms ease;
}

.point-group:hover .point,
.point-group:focus-visible .point {
  fill: #3976ad;
}

.pointer-line {
  stroke: #3976ad;
  stroke-width: 1;
  stroke-dasharray: 3 3;
  opacity: 0.7;
}

.chart-tooltip {
  position: absolute;
  top: 8px;
  z-index: 2;

  width: 190px;
  max-width: 90%;
  padding: 12px 14px;

  background: rgb(255 255 255 / 97%);
  border: 1px solid var(--color-border);
  border-radius: 12px;

  box-shadow: 0 6px 24px rgb(28 58 84 / 12%);

  transform: translateX(16px);
  transition: left 100ms ease-out;

  pointer-events: none;
}

.chart-tooltip.tooltip-left {
  transform: translateX(calc(-100% - 16px));
}

.tooltip-time {
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: 13px;
  font-weight: 500;
}

.tooltip-row {
  display: grid;
  grid-template-columns: 8px 1fr auto;
  align-items: center;
  gap: 8px;
  padding-block: 3px;
  font-size: 13px;
}

.tooltip-row strong {
  color: car(--color-text);
  font-variant-numeric: tabular-nums;
}

.tooltip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.series-point {
  transition: r 150ms ease;
}

@media (max-width: 540px) {
  .chart-tooltip,
  .chart-tooltip.tooltip-left {
    left: 50% !important;
    top: 0;
    transform: translate(-50%, -100%);
  }
}

.point-halo {
  fill: #3976ad;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms ease;
}

.point-halo.active {
  opacity: 0.16;
}

.tooltip-enter-active {
  transition:
    opacity 350ms ease-out,
    scale 350ms cubic-bezier(0.22, 1, 0.36, 1),
    translate 350ms ease-out;
}

.tooltip-leave-active {
  transition: opacity 150ms ease-in;
}

.tooltip-enter-from {
  opacity: 0;
  scale: 0.85;
  translate: 0 8px;
}

.tooltip-enter-to {
  opacity: 1;
  scale: 1;
  translate: 0 0;
}

.tooltip-leave-to {
  opacity: 0;
}

.pointer-line {
  animation: pointer-appear 180ms ease;
}

@keyframes pointer-appear {
  from {
    opacity: 0;
  }

  to {
    opacity: 0.7;
  }
}

@media (prefers-reduced-motion: reduce) {
  .point,
  .point-halo,
  .tooltip-enter-active,
  .tooltip-leave-active {
    transition: none;
  }

  .pointer-line {
    animation: none;
  }
}

.series-line {
  fill: none;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}

.users-line {
  stroke: #8465ce;
}

.computers-line {
  stroke: #169b91;
  stroke-dasharray: 5 3;
}

.mode-switch {
  display: inline-flex;
  align-items: center;
  gap: 3px;

  padding: 4px;
  background: #edf3f7;
  border-radius: 10px;
}
  
.mode-switch button {
  border: none;
  border-radius: 7px;
  padding: 8px 14px;

  background: transparent;
  color: var(--color-text-secondary);

  font-size: 13px;
  font-weight: 500;

  transition:
    background-color 200ms ease,
    color 200ms ease,
    box-shadow 200ms ease;
}

.mode-switch button:hover {
  color: var(--color-primary);
}

.mode-switch button[aria-pressed="true"] {
  background:#fff;
  color: var(--color-primary);
  box-shadow: 0 2px 6px rgb(28 58 84 / 12%);
}

@media (max-width: 600px) {
  header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>