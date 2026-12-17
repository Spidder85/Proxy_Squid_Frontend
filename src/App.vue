<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from './layouts/AppHeader.vue'
import { useSnapshotRefresh } from '@/composables/useSnapshotRefresh'

useSnapshotRefresh()
</script>

<template>
  <AppHeader />
  <RouterView />
</template>