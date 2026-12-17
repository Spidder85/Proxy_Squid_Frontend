import { onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useProxyState } from '@/stores/useProxyState'

const REFRESH_INTERVAL = 10_000

export function useSnapshotRefresh() {
  const route = useRoute()

  const {
    autoRefresh,
    advanceSnapshot,
  } = useProxyState()

  const pageVisible = ref(false)

  function syncVisibility() {
    pageVisible.value = document.visibilityState === 'visible'
  }

  onMounted(() => {
    syncVisibility()

    document.addEventListener(
      'visibilitychange',
      syncVisibility,
    )
  })

  onUnmounted(() => {
    document.removeEventListener(
      'visibilitychange',
      syncVisibility,
    )
  })

  watchEffect((onCleanup) => {
    const monitoringPage =
      route.name === 'overview' ||
      route.name === 'activity'

    if (
      !autoRefresh.value ||
      !pageVisible.value ||
      !monitoringPage
    ) {
      return
    }

    const timer = window.setInterval(
      advanceSnapshot,
      REFRESH_INTERVAL,
    )

    onCleanup(() => window.clearInterval(timer))
  })
}