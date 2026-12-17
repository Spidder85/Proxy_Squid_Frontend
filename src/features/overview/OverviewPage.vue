<script setup lang="ts">
import ConnectionMap from './ConnectionMap.vue'
import ConnectionTrend from './ConnectionTrend.vue'
import ConnectionClients from './ConnectionClients.vue'
import OverviewMetrics from './OverviewMetrics.vue'

import { domains, snapshots } from './demoSnapshots'
import { useConnectionHistory } from './useConnectionHistory'

import { useProxyMetrics } from './useProxyMetrics'
import { computed, ref, nextTick } from 'vue'
import { useProxyState } from '@/stores/useProxyState'


const {
  snapshot,
  displayTime,
  autoRefresh,
  advanceSnapshot,
} = useProxyState()

const connections = computed(() => snapshot.value.connectionsByDomain.flat())
const { currentMetrics } = useProxyMetrics()

const maxDomainCount = Math.max(
  ...snapshots.flatMap(({ connectionsByDomain }) =>
    connectionsByDomain.map((items) => items.length),
  ),
)

const domainCounts = computed(() =>
  domains.map((domain, index) => {
    const count = snapshot.value.connectionsByDomain[index]?.length ?? 0

    return {
      domain,
      count,
      width: `${(count / maxDomainCount) * 100}%`,
      mapY: 12.5 + index * 25,
    }
  }),
)

const selectedDomain = ref<number | null>(null)
const trendChart = ref<
  InstanceType<typeof ConnectionTrend> | null
>(null)

const chartSection = ref<HTMLElement | null>(null)
const mapSection = ref<HTMLElement | null>(null)

const activeMetric = computed(() => {
  if (selectedDomain.value !== null) {
    return 'domains'
  }

  return trendChart.value?.activeMetric ?? null
})

const trendLabel = computed(() => {
  const index = selectedDomain.value
  return index === null ? 'Все домены' : (domains[index] ?? 'Все домены')
})

const {
  HISTORY_SIZE,
  trendSamples,
  trendMode,
  maxTotal,
} = useConnectionHistory(selectedDomain)

const visibleConnections = computed(() => {
  const index = selectedDomain.value

  return index === null
    ? connections.value
    : (snapshot.value.connectionsByDomain[index] ?? [])
})

function toggleDomain(index: number) {
  selectedDomain.value = selectedDomain.value === index ? null : index
}

async function handleMetricSelect(key: string) {
  selectedDomain.value = null

  const behavior = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches ? 'instant' : 'smooth'

  if (key === 'domains') {
    mapSection.value?.scrollIntoView({
      behavior,
      block: 'nearest',
    })

    return
  }

  if (
    key === 'users' ||
    key === 'computers' ||
    key === 'connections'
  ) {
    trendChart.value?.selectSeries(key)

    await nextTick()

    chartSection.value?.scrollIntoView({
      behavior,
      block: 'nearest',
    })
  }
}
</script>

<template>
  <main class="page-container">
    <header class="page-header">
      <h1 class="page-title">Обзор прокси</h1>
    </header>
  
    <OverviewMetrics
      :active-metric="activeMetric"
      @select="handleMetricSelect"
    />

    <section
      ref="mapSection"
      class="activity"
      aria-labelledby="activity-heading"
    >
      <div class="summary">
        <h2 id="activity-heading">Открытые соединения</h2>
        <output class="total">{{ currentMetrics.connections }}</output>
        <p>Снимок в {{ displayTime }}</p>
        <button type="button" @click="advanceSnapshot">Следующий снимок</button>
        <button
          type="button"
          :aria-pressed="autoRefresh"
          @click="autoRefresh = !autoRefresh"
        >
          {{ autoRefresh ? 'Остановить автообновление' : 'Включить автообновление' }}
        </button>
      </div>

      <ul class="domains" aria-label="Соединения по доменам">
        <li v-for="item in domainCounts" :key="item.domain">
          <span>{{ item.domain }}</span>
          <span class="track" aria-hidden="true">
            <span class="bar" :style="{ width: item.width }"></span>
          </span>
          <strong>{{ item.count }}</strong>
        </li>
      </ul>

      <ConnectionMap
        :user-connections="currentMetrics.userConnections"
        :pc-connections="currentMetrics.computerConnections"
        :domain-counts="domainCounts"
        :selected-domain="selectedDomain"
        @select-domain="toggleDomain"
        />
    </section>

    <div ref="chartSection" class="overview-insights">
      <ConnectionTrend
        ref="trendChart"
        v-model:mode="trendMode"
        :trend-label="trendLabel"
        :samples="trendSamples"
        :max-total="maxTotal"
        :snapshot-count="HISTORY_SIZE"
      />
      <ConnectionClients
        :label="trendLabel"
        :connections="visibleConnections"
      />
    </div>
  </main>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

h1, h2, p {
  margin: 0;
}

.activity {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.7fr);
  align-items: center;
  gap: 24px;
  padding: clamp(16px, 4vw, 32px);
  border-radius: 16px;
  background: radial-gradient(ellipse at 70% 35%, #294f6f, #122a40 75%);
  color: #f3f8fc;
}

.summary h2 {
  font-size: 16px;
  font-weight: 500;
}

.total {
  display: block;
  font-size: 64px;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.summary p {
  color: #bed3e6;
}

button {
  margin-top: 12px;
  padding: 8px 12 px;
  border: 1px solid #7794ae;
  border-radius: 8px;
  background: #1c3a54;
  color: inherit;
  font: inherit;
}

.domains {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.domains li {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(30px, 1fr) 5ch;
  align-items: center;
  gap: 12px;
}

.domains li > span:first-child {
  overflow-wrap: anywhere;
}

.domains li strong {
  white-space: nowrap;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.track,
.bar {
  display: block;
  height: 8px;
  border-radius: 999px;
}

.track {
  background: #395269;
}

.bar {
  background: #94beec;
  transition: width 350ms ease;
}

@media (max-width: 640px) {
  .activity {
    grid-template-columns: 1fr;
  }
}
@media (prefers-reduced-motion: reduce) {
  .bar {
    transition: none;
  }
}

.summary button {
  padding: 9px 14px;
  margin-right: 8px;
  margin-bottom: 8px;
  transition:
    background-color 180ms ease,
    border-color 180ms ease;
}

.summary button:hover {
  background: #315878;
  border-color: #94beec;
}

.overview-insights {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 20px;
  margin-top: 20px;
}

@media (max-width: 800px) {
  .overview-insights {
    grid-template-columns: 1fr;
  }
}

.activity,
.overview-insights {
  scroll-margin-block: 20px;
}
</style>