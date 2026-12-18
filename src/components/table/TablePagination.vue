<script setup lang="ts">
defineProps<{
  currentPage: number
  totalPages: number
  totalItems: number
  startIndex: number
  endIndex: number
}>()

const pageSize = defineModel<number>('pageSize', {
  required: true,
})

const emit = defineEmits<{
  first: []
  previous: []
  next: []
  last: []
}>()

const sizes = [10, 25, 50, 100]
</script>

<template>
  <nav class="pagination" aria-label="Страницы таблицы">
    <div class="pagination-info">
      <label>
        Строк на странице

        <select v-model.number="pageSize">
          <option
              v-for="size in sizes"
              :key="size"
              :value="size"
          >
            {{ size }}
          </option>
        </select>
      </label>

      <span aria-live="polite">
        {{ totalItems ? startIndex + 1 : 0 }}–{{ endIndex }}
        из {{ totalItems }}
      </span>
    </div>

    <div class="pagination-controls">
      <button
          type="button"
          aria-label="Первая страница"
          :disabled="currentPage === 1"
          @click="emit('first')"
      >
        «
      </button>

      <button
          type="button"
          aria-label="Предыдущая страница"
          :disabled="currentPage === 1"
          @click="emit('previous')"
      >
        ‹
      </button>

      <span class="page-number">
        {{ currentPage }} / {{ totalPages }}
      </span>

      <button
          type="button"
          aria-label="Следующая страница"
          :disabled="currentPage === totalPages"
          @click="emit('next')"
      >
        ›
      </button>

      <button
          type="button"
          aria-label="Последняя страница"
          :disabled="currentPage === totalPages"
          @click="emit('last')"
      >
        »
      </button>
    </div>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px 20px;

  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);

  margin-top: 12px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.pagination-info,
.pagination-controls,
label {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-info {
  flex-wrap: wrap;
  gap: 24px;
}

.pagination-controls {
  gap: 6px;
}

select,
button {
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-primary);
}

select {
  padding-inline: 10px;
  cursor: pointer;
}

button {
  width: 36px;
  font-size: 20px;
  transition: background-color 180ms ease;
}

button:hover:not(:disabled) {
  background: #e5efff;
}

button:disabled {
  opacity: 0.35;
  cursor: default;
}

.page-number {
  min-width: 68px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

@media (max-width: 600px) {
  .pagination {
    justify-content: center;
  }

  .pagination-info {
    justify-content: center;
  }
}
</style>