<script setup lang="ts">
interface LegendItem {
  key: string
  label: string
  color: string
  dashed?: boolean
}

defineProps<{
  items: readonly LegendItem[]
}>()

const visible = defineModel<string[]>({
  required: true,
})

function toggleSeries(key: string) {
  if (visible.value.includes(key)) {
    if (visible.value.length === 1) return

    visible.value = visible.value.filter(item => item !== key)
  } else {
    visible.value = [...visible.value, key]
  }
}
</script>

<template>
    <div class="legend" role="group" aria-label="Серии графика">
        <button
            v-for="item in items"
            :key="item.key"
            type="button"
            class="legend-item"
            :aria-pressed="visible.includes(item.key)"
            :disabled="visible.length === 1 && visible.includes(item.key)"
            @click="toggleSeries(item.key)"
        >
            <span 
                class="legend-marker"
                :class="{ dashed: item.dashed }"
                :style="{ borderColor: item.color }"
            />
            {{ item.label }}
        </button>
    </div>
</template>

<style scoped>
.legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 20px;
}

.legend-item {
    display: inline-flex;
    align-items: center;
    gap: 8px;

    padding: 6px 10px;
    border: 1px solid transparent;
    border-radius: 8px;

    background: transparent;
    color: -var(--color-text);

    font-size: 13px;
    font-weight: 500;

    transition:
        background-color 180ms ease,
        opacity 180ms ease;
}

.legend-item:hover {
  background: var(--color-background);
}

.legend-item[aria-pressed="false"] {
  opacity: 0.55;
  text-decoration: line-through;
}

.legend-item:disabled {
  cursor: default;
}

.legend-marker {
    width: 22px;
    border-top: 3px solid;
    border-radius: 2px;
}

.legend-marker.dashed {
    border-top-style: dashed;
}
</style>