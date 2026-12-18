<script setup lang="ts">
import { useProxyState } from '@/stores/useProxyState'

const {
  autoRefresh,
  displayTime,
  advanceSnapshot,
} = useProxyState()
</script>

<template>
  <div class="refresh-control">

  </div>
</template>

<style scoped>

</style>