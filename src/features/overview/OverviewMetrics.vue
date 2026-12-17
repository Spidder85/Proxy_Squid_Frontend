<script setup lang="ts">
import { computed } from 'vue'
import MetricCard from '@/components/metrics/MetricCard.vue'
import { useProxyMetrics } from './useProxyMetrics'

const {
  metricsHistory,
  currentMetrics,
} = useProxyMetrics()

defineProps<{
  activeMetric: string | null
}>()

const emit = defineEmits<{
  select: [key: string]
}>()

const cards = computed(() => [
  {
    key: 'users',
    title: 'Пользователи',
    description: 'Уникальные учётные записи',
    color: '#8465ce',
    value: currentMetrics.value.users,
    history: metricsHistory.value.map(item => item.users),
  },
  {
    key: 'computers',
    title: 'Компьютеры',
    description: 'Подтверждённые ПК',
    color: '#169b91',
    value: currentMetrics.value.computers,
    history: metricsHistory.value.map(item => item.computers),
  },
  {
    key: 'domains',
    title: 'Активные домены',
    description: 'С открытыми соединениями',
    color: '#5083a2',
    value: currentMetrics.value.domains,
    history: metricsHistory.value.map(item => item.domains),
  },
  {
    key: 'connections',
    title: 'Соединения',
    description: 'Открытые соединения',
    color: '#3976ad',
    value: currentMetrics.value.connections,
    history: metricsHistory.value.map(item => item.connections),
  },
])
</script>

<template>
  <section class="metrics" aria-label="Сводные показатели">
    <MetricCard
      v-for="card in cards"
      :key="card.key"
      :title="card.title"
      :value="card.value"
      :history="card.history"
      :description="card.description"
      :color="card.color"
      :active="activeMetric === card.key"
      @select="emit('select', card.key)"
    />
  </section>
</template>

<style scoped>
.metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

@media (max-width: 1150px) {
  .metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .metrics {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>