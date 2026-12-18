import { computed } from 'vue'
import type { Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { ActiveConnection } from './activity.types'

export function useActivityFilters(
    connections: Ref<readonly ActiveConnection[]>,
) {
  const route = useRoute()
  const router = useRouter()

  function queryField(key: string) {
    return computed({
      get() {
        const value = route.query[key]

        return typeof value === 'string' ? value : ''
      },

      set(value: string) {
        router.replace({
          query: {
            ...route.query,
            [key]: value || undefined,
          },
        })
      },
    })
  }

  const search = queryField('search')
  const selectedClient = queryField('client')
  const selectedKind = queryField('kind')
  const protocol = queryField('protocol')
  const duration = queryField('duration')

  const hasFilters = computed(() =>
      Boolean(
          search.value.trim() ||
          selectedClient.value ||
          selectedKind.value ||
          protocol.value ||
          duration.value,
      ),
  )

  const filteredConnections = computed(() => {
    const query = search.value.trim().toLowerCase()
    const minimumDuration = Number(duration.value) || 0

    return connections.value.filter(connection => {
      if (
          selectedClient.value &&
          connection.clientName !== selectedClient.value
      ) {
        return false
      }

      if (
          selectedKind.value &&
          connection.clientKind !== selectedKind.value
      ) {
        return false
      }

      if (
          protocol.value &&
          connection.connectionType !== protocol.value
      ) {
        return false
      }

      if (connection.durationSeconds < minimumDuration) {
        return false
      }

      if (query) {
        const fields = [
          connection.clientName,
          connection.clientIp,
          String(connection.clientPort),
          connection.domain,
        ]

        return fields.some(field =>
            field.toLowerCase().includes(query),
        )
      }

      return true
    })
  })

  function resetFilters() {
    return router.replace({
      query: {
        ...route.query,
        search: undefined,
        client: undefined,
        kind: undefined,
        protocol: undefined,
        duration: undefined,
      },
    })
  }

  return {
    search,
    selectedClient,
    selectedKind,
    protocol,
    duration,
    hasFilters,
    filteredConnections,
    resetFilters,
  }
}