<script setup lang="ts">
import { computed, ref } from 'vue'
import ActivityTable from './ActivityTable.vue'
import ConnectionDrawer from './ConnectionDrawer.vue'
import type { ActiveConnection } from './activity.types'
import { domains } from '../overview/demoSnapshots'
import { useProxyState } from '@/stores/useProxyState'

const {
  snapshot,
  displayTime,
  advanceSnapshot,
} = useProxyState()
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
</script>

<template>
  <main class="page-container">
    <header>
      <div>
        <h1 class="page-title">Текущая активность</h1>
        <p>Снимок в {{ displayTime }}</p>
      </div>

      <button type="button" @click="advanceSnapshot">
        Следующий снимок
      </button>
    </header>

    <p class="counter">
        Открытых соединений — {{ connections.length }}
    </p>

    <ActivityTable
      :connections="connections"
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
</style>