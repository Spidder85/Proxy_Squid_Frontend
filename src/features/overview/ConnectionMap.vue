<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  userConnections: number
  pcConnections: number
  domainCounts: ReadonlyArray<{
    domain: string
    count: number
    mapY: number
  }>
  selectedDomain: number | null
}>()

const emit = defineEmits<{
  'select-domain': [index: number]
}>()

const MIN_LINE_WIDTH = 2
const MAX_LINE_WIDTH = 20

const maxConnections = computed(() =>
  Math.max(
    1,
    props.userConnections,
    props.pcConnections,
    ...props.domainCounts.map(item => item.count),
  ),
)

function getLineWidth(count: number): number {
  if (count <= 0) return 0

  const ratio = count / maxConnections.value

  return Math.max(
    MIN_LINE_WIDTH,
    ratio * MAX_LINE_WIDTH,
  )
}

function getFlowStyle(count: number) {
  const width = getLineWidth(count)

  const dashLength = width * 1.2
  const dashGap = 40 - dashLength

  return {
    strokeWidth: width * 0.4,
    strokeDasharray: `${dashLength} ${dashGap}`,
    opacity: count > 0 ? 1 : 0,
  }
}
</script>

<template>
    <div class="connection-map">
        <h2>Карта соединений</h2>
        <div class="map-layout">
            <svg
              class="map-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <!-- Пользователи -->
              <path
                d="M 29 25 C 39 25, 39 50, 50 50"
                :style="{
                  strokeWidth: getLineWidth(userConnections),
                  opacity: userConnections > 0 ? 0.85 : 0,
                }"
              />

              <!-- Компьютеры -->
              <path
                d="M 29 75 C 39 75, 39 50, 50 50"
                :style="{
                  strokeWidth: getLineWidth(pcConnections),
                  opacity: pcConnections > 0 ? 0.85 : 0,
                }"
              />

              <!-- Домены -->
              <path
                v-for="(item, index) in domainCounts"
                :key="item.domain"
                :d="`M 50 50 C 61 50, 61 ${item.mapY}, 71 ${item.mapY}`"
                :class="{ 'selected-line': selectedDomain === index }"
                :style="{
                  strokeWidth: getLineWidth(item.count),
                  opacity: item.count > 0 ? 0.85 : 0,
                }"
              />

              <!-- Световые потоки -->
              <g class="flow-animation">
                <path
                  d="M 29 25 C 39 25, 39 50, 50 50"
                  :style="getFlowStyle(userConnections)"
                />

                <path
                  d="M 29 75 C 39 75, 39 50, 50 50"
                  :style="getFlowStyle(pcConnections)"
                />

                <path
                  v-for="item in domainCounts"
                  :key="item.domain"
                  :d="`M 50 50 C 61 50, 61 ${item.mapY}, 71 ${item.mapY}`"
                  :style="getFlowStyle(item.count)"
                />
              </g>
            </svg>

            <div class="map-sources">
            <div class="map-node">
                <span>Пользователи</span>
                <strong :aria-label="`${userConnections} соединений`">{{  userConnections }}</strong>
            </div>
            <div class="map-node">
                <span>Подтверждённые ПК</span>
                <strong :aria-label="`${pcConnections} соединений`">{{  pcConnections }}</strong>
            </div>
            </div>

            <div class="map-proxy"><strong>Squid</strong></div>

            <ul class="map-targets" aria-label="Открытые соединения по доменам">
            <li v-for="(item, index) in domainCounts" :key="item.domain">
                <button
                class="map-node domain-button"
                type="button"
                :aria-pressed="selectedDomain === index"
                @click="emit('select-domain', index)"
                >
                <span>{{ item.domain }}</span>
                <strong>{{ item.count }}</strong>
                </button>
            </li>
            </ul>
        </div>
        </div>
</template>

<style scoped>
.connection-map {
  grid-column: 1 / -1;
  padding-top: 16px;
  border-top: 1px solid #52718b;
}

.map-layout {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 29fr) minmax(0, 42fr) minmax(0, 29fr);
  align-items: center;
  min-height: 220px;
  margin-top: 12px;
}

.map-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.map-lines path {
  fill: none;
  stroke: #94beec;
  vector-effect: non-scaling-stroke;
  transition:
    stroke-width 800ms ease-in-out,
    opacity 500ms ease;
}

.map-sources,
.map-proxy,
.map-targets {
  position: relative;
}

.map-sources,
.map-targets {
  display: grid;
  align-items: center;
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.map-sources {
  grid-template-rows: repeat(2, 1fr);
  padding-block: 0;
  box-sizing: border-box;
}

.map-targets {
  grid-template-rows: repeat(4, 1fr);
}

.map-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 1px solid#52718b;
  border-radius: 8px;
  background: #1c3a54;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.map-node strong {
  font-variant-numeric: tabular-nums;
}

.map-proxy {
  display: grid;
  place-items: center;
}

.map-proxy strong {
  display: grid;
  place-items: center;
  position: relative;
  width: clamp(64px, 9vw, 96px);
  aspect-ratio: 1;
  border: 2px solid #94beec;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    #294f6f,
    #122a40
  );
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  box-shadow:
    0 0 0 7px rgb(148 190 236 / 12%),
    0 0 28px rgb(100 175 255 / 25%);
}

@media (max-width: 540px) {
  .map-layout {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .map-lines {
    display: none;
  }

  .map-sources,
  .map-targets {
    gap: 6px;
    padding: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .map-lines path {
    transition: none;
  }
}

.domain-button {
  width: 100%;
  margin: 0;
  color: inherit;
  font: inherit;
  text-align: left;
}

.connection-map h2 { margin: 0; }

.domain-button[aria-pressed='true'] {
  border-color: #9de1db;
  background: #26505c;
}

.map-lines path.selected-line {
  stroke: #9de1db
}

.map-lines .flow-animation path {
  fill: none;
  stroke: #f0f8ff;
  stroke-linecap: round;
  stroke-dashoffset: 0;

  filter: drop-shadow(0 0 2px #80c5ff);

  animation: connection-flow 1.75s linear infinite;

  transition:
    stroke-width 800ms ease-in-out,
    stroke-dasharray 800ms ease-in-out,
    opacity 500ms ease;
}

@keyframes connection-flow {
  from {
    stroke-dashoffset: 0;
  }

  to {
    stroke-dashoffset: -120;
  }
}

@media (prefers-reduced-motion: reduce) {
  .map-lines .flow-animation path {
    animation: none;
  }
}
</style>