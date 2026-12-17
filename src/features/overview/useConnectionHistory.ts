import { computed, ref } from 'vue'
import type { Ref } from 'vue'
import type { TrendMode, TrendSample } from './demoHistory'
import { useProxyState } from '@/stores/useProxyState'
import { useProxyMetrics } from './useProxyMetrics'

export function useConnectionHistory(
  selectedDomain: Ref<number | null>,
) {
  const { HISTORY_SIZE } = useProxyState()
  const { metricsHistory } = useProxyMetrics()

  const trendMode = ref<TrendMode>('connections')

  const trendSamples = computed<TrendSample[]>(() => {
    const index = selectedDomain.value
    const isClients = trendMode.value === 'clients'

    return metricsHistory.value.map(metrics => {
      let users: number
      let computers: number

      if (index === null) {
        users = isClients
          ? metrics.users
          : metrics.userConnections

        computers = isClients
          ? metrics.computers
          : metrics.computerConnections
      } else {
        const domain = metrics.byDomain[index]

        users = isClients
          ? (domain?.uniqueUsers ?? 0)
          : (domain?.users ?? 0)

        computers = isClients
          ? (domain?.uniqueComputers ?? 0)
          : (domain?.computers ?? 0)
      }

      return {
        time: metrics.time,
        count: users + computers,
        users,
        computers,
      }
    })
  })

  const maxTotal = computed(() => {
    const maximum = Math.max(
      1,
      ...trendSamples.value.map(item =>
        trendMode.value === 'clients'
          ? Math.max(item.users, item.computers)
          : item.count,
      ),
    )

    return Math.ceil(maximum / 4) * 4
  })

  return {
    HISTORY_SIZE,
    trendSamples,
    trendMode,
    maxTotal,
  }
}