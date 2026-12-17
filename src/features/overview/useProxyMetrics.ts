import { computed } from 'vue'
import { useProxyState } from '@/stores/useProxyState'

import type { Snapshot } from './demoSnapshots'

type Groups = Snapshot['connectionsByDomain']

function summarize(groups: Groups) {
  const users = new Set<string>()
  const computers = new Set<string>()
  let userConnections = 0
  let computerConnections = 0
  let domains = 0

  const byDomain = groups.map(group => {
  if (group.length) domains++

  const domainUsers = new Set<string>()
  const domainComputers = new Set<string>()

  let userCount = 0

  for (const client of group) {
    if (client.kind === 'user') {
      users.add(client.name)
      domainUsers.add(client.name)
      userCount++
    } else {
      computers.add(client.name)
      domainComputers.add(client.name)
    }
  }

  userConnections += userCount
  computerConnections += group.length - userCount

  return {
    users: userCount,
    computers: group.length - userCount,
    uniqueUsers: domainUsers.size,
    uniqueComputers: domainComputers.size,
  }
})

  return {
    users: users.size,
    computers: computers.size,
    domains,
    connections: userConnections + computerConnections,
    userConnections,
    computerConnections,
    byDomain,
  }
}

// The simulator reuses immutable groups across overlapping snapshot windows.
const cache = new WeakMap<Groups, ReturnType<typeof summarize>>()
const { snapshotHistory } = useProxyState()

const metricsHistory = computed(() =>
  snapshotHistory.value.map(({ time, connectionsByDomain }) => {
    let metrics = cache.get(connectionsByDomain)
    if (!metrics) {
      metrics = summarize(connectionsByDomain)
      cache.set(connectionsByDomain, metrics)
    }
    return { time, ...metrics }
  }),
)

const currentMetrics = computed(() => metricsHistory.value.at(-1)!)

export function useProxyMetrics() {
  return { metricsHistory, currentMetrics }
}
