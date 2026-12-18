<script setup lang="ts">
import { computed, ref } from 'vue'
import ActivityTable from './ActivityTable.vue'
import ActivityFilters from "./ActivityFilters.vue";
import ConnectionDrawer from './ConnectionDrawer.vue'
import RefreshControl from '@/components/monitoring/RefreshControl.vue'
import type { ActiveConnection } from './activity.types'
import { domains } from '../overview/demoSnapshots'
import { useProxyState } from '@/stores/useProxyState'
import { useActivityFilters } from './useActivityFilters'

const { snapshot } = useProxyState()
const drawer = ref<InstanceType<typeof ConnectionDrawer> | null>(null)

const connections = computed<ActiveConnection[]>(() =>
  snapshot.value.connectionsByDomain.flatMap(
    (clients, domainIndex) =>
      clients.map((client, clientIndex) => ({
        id: `${snapshot.value.time}-${domainIndex}-${clientIndex}`,
        clientName: client.name,
        clientKind: client.kind,
        clientIp: client.ip,
        clientPort: client.port,
        domain: domains[domainIndex]!,
        connectionType: client.connectionType,
        durationSeconds: client.durationSeconds,
      })),
  ),
)

const {
  search,
  selectedClient,
  selectedKind,
  protocol,
  duration,
  hasFilters,
  filteredConnections,
  resetFilters,
} = useActivityFilters(connections)
</script>

<template>
  <main class="page-container">
    <header>
      <h1 class="page-title">Текущая активность</h1>

      <RefreshControl />
    </header>

    <ActivityFilters
        v-model:search="search"
        v-model:kind="selectedKind"
        v-model:protocol="protocol"
        v-model:duration="duration"
        :has-filters="hasFilters"
        @reset="resetFilters"
    />

    <div v-if="selectedClient" class="active-filters">
      <span class="filter-label">
        Выбранный клиент
      </span>

      <span class="filter-chip">
        {{ selectedClient }}
      </span>

      <button
          class="reset-filters"
          type="button"
          @click="selectedClient = ''"
      >
        Убрать клиента
      </button>
    </div>

    <p class="counter" aria-live="polite">
      Показано {{ filteredConnections.length }}
      из {{ connections.length }} соединений
    </p>

    <ActivityTable
      :connections="filteredConnections"
      :has-filters="hasFilters"
      @open-connection="drawer?.open($event)"
    />

    <ConnectionDrawer ref="drawer" />
  </main>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
}

header p, .counter {
    color: #526574;
}

button {
    padding: 10px 16px;
    background: #1c3a54;
    color: #fff;
    border: 0;
    border-radius: 8px;
    font: inherit;
    cursor: pointer;
}

button:hover {
    background: #294f6f;
}

.active-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;

  margin-top: 20px;
  padding: 14px 18px;

  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
}

.filter-label {
  color: var(--color-text-secondary);
  font-size: 14px;
}

.filter-chip {
  padding: 5px 12px;
  border-radius: 8px;
  background: #e5efff;
  color: #285e91;
  font-size: 14px;
  font-weight: 500;
}

.reset-filters {
  margin-left: auto;
  padding: 6px 12px;
  background: transparent;
  color: var(--color-accent);
  font-size: 14px;
}

.reset-filters:hover {
  background: #edf3f7;
}
</style>