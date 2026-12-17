import { computed, ref } from 'vue'
import { snapshots } from '@/features/overview/demoSnapshots'

const HISTORY_SIZE = 31
const INTERVAL_SECONDS = 10

const elapsedSteps = ref(0)
const autoRefresh = ref(false)

const startTime = Date.parse(
  `2026-12-16T${snapshots[0]!.time}Z`,
)

function getSnapshot(step: number) {
  const index = step % snapshots.length

  const timestamp = new Date(
    startTime + step * INTERVAL_SECONDS * 1000,
  )

  return {
    ...snapshots[index]!,
    time: timestamp.toISOString().slice(11, 19),
  }
}

const snapshotHistory = computed(() =>
  Array.from(
    { length: HISTORY_SIZE },
    (_, index) => getSnapshot(elapsedSteps.value + index),
  ),
)

const snapshot = computed(() =>
  snapshotHistory.value.at(-1)!,
)

const displayTime = computed(() => snapshot.value.time)

function advanceSnapshot() {
  elapsedSteps.value++
}

export function useProxyState() {
  return {
    HISTORY_SIZE,
    snapshot,
    snapshotHistory,
    displayTime,
    autoRefresh,
    advanceSnapshot,
  }
}