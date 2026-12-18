<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { ActiveConnection } from './activity.types'
import { formatDuration } from '@/utils/formatDuration'
import { usePagination } from '@/composables/usePagination'
import TablePagination from '@/components/table/TablePagination.vue'

const props = defineProps<{
    connections: readonly ActiveConnection[]
    hasFilters?: boolean
}>()

const emit = defineEmits<{
  'open-connection': [connection: ActiveConnection]
}>()
type SortField = keyof Omit<ActiveConnection, 'id'>
type SortDirection = 'ascending' | 'descending'
const columns: { field: SortField; title: string }[] = [
  { field: 'clientName', title: 'Клиент' },
  { field: 'clientKind', title: 'Тип клиента' },
  { field: 'clientIp', title: 'IP-адрес' },
  { field: 'clientPort', title: 'Порт' },
  { field: 'domain', title: 'Ресурс' },
  { field: 'connectionType', title: 'Соединение' },
  { field: 'durationSeconds', title: 'Длительность' },
]

const sortField = ref<SortField | null>(null)
const sortDirection = ref<SortDirection>('ascending')

const collator = new Intl.Collator('ru', {
    numeric: true,
    sensitivity: 'base',
})

function toggleSort(field: SortField) {
    if (sortField.value === field) {
        sortDirection.value =
          sortDirection.value === 'ascending'
            ? 'descending'
            : 'ascending'
    } else {
        sortField.value = field
        sortDirection.value = 'ascending'
    }
}

function sortIcon(field: SortField) {
  if (sortField.value !== field) return '↕'

  return sortDirection.value === 'ascending' ? '↑' : '↓'
}

const sortedConnections = computed(() => {
  const field = sortField.value

  if (!field) return props.connections

  const direction = sortDirection.value === 'ascending' ? 1 : -1

  return [...props.connections].sort((a, b) => {
    const first = a[field]
    const second = b[field]

    if (typeof first === 'number' && typeof second === 'number') {
        return (first - second) * direction
    }

    return collator.compare(String(first), String(second)) * direction
    })
})

const route = useRoute()

const tableContainer = ref<HTMLElement | null>(null)

const {
  currentPage,
  pageSize,
  totalPages,
  startIndex,
  endIndex,
  paginatedItems,
  firstPage,
  previousPage,
  nextPage,
  lastPage,
} = usePagination<ActiveConnection>(sortedConnections)

watch(
    [sortField, sortDirection, () => route.query],
    firstPage,
)

watch(
    [currentPage, pageSize, sortField, sortDirection, () => route.query],
    () => {
      if (tableContainer.value) {
        tableContainer.value.scrollTop = 0
      }
    },
    { flush: 'post' },
)
</script>

<template>
  <div ref="tableContainer" class="table-container">
    <table>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.field"
            scope="col"
            :aria-sort="
              sortField === column.field
                ? sortDirection
                : undefined
            "
          >
            <button
              class="sort-button"
              type="button"
              @click="toggleSort(column.field)"
            >
              {{ column.title }}

              <span aria-hidden="true">
                {{ sortIcon(column.field) }}
              </span>
            </button>
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="connection in paginatedItems"
          :key="connection.id"
        >
          <td class="client">
            <button
                type="button"
                class="client-link"
                aria-haspopup="dialog"
                @click="emit('open-connection', connection)"
            >
                {{ connection.clientName }}
            </button>
          </td>

          <td>
            <span
              class="client-kind"
              :class="connection.clientKind"
            >
              {{ connection.clientKind === 'pc'
                ? 'Подтверждённый ПК'
                : 'Пользователь' }}
            </span>
          </td>

          <td class="technical">
            {{ connection.clientIp }}
          </td>

          <td class="technical">
            {{ connection.clientPort }}
          </td>

          <td>
            {{ connection.domain }}
          </td>

          <td class="technical">
            {{ connection.connectionType }}
          </td>

          <td class="technical">
            {{ formatDuration(connection.durationSeconds) }}
          </td>
        </tr>

        <tr v-if="connections.length === 0">
          <td :colspan="columns.length" class="empty">
            {{ hasFilters
              ? 'По заданным фильтрам ничего не найдено'
              : 'Активных соединений нет' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <TablePagination
      v-model:page-size="pageSize"
      :current-page="currentPage"
      :total-pages="totalPages"
      :total-items="connections.length"
      :start-index="startIndex"
      :end-index="endIndex"
      @first="firstPage"
      @previous="previousPage"
      @next="nextPage"
      @last="lastPage"
  />
</template>

<style scoped>
.table-container {
  max-height: 60vh;
  overflow-x: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);

  scrollbar-width: thin;
  scrollbar-color: #b5c8d9 transparent;
}

table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  text-align: left;
}

th {
  position: sticky;
  top: 0;
  z-index: 2;

  background: #f4f7fa;
  color: #526574;
  font-size: 14px;
  font-weight: 600;

  box-shadow: 0 1px 0 var(--color-border);
}

th, td {
    padding: 14px 20px;
    border-bottom: 1px solid #e5ebf0;
}

tbody tr:last-child td {
    border-bottom: 0;
}

tbody tr:hover {
    background: #f0f5fa;
}

.client {
    font-weight: 600;
}

.client-kind {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 13px;
    white-space: nowrap;
}

.user {
    background: #e5efff;
    color: #275394;
}

.pc {
    background: #e0f3f0;
    color: #065e64;
}

.empty {
    text-align: center;
    padding: 40px;
    color:#526574;
}

.sort-button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 0;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition: color 180ms ease;
}

.sort-button:hover {
    color: #185a91;
}

.sort-button span {
    color: #71869a;
    font-size: 16px;
}

th[aria-sort] .sort-button,
th[aria-sort] .sort-button span {
    color: #185a91
}

.sort-button:focus-visible {
    outline: 2px solid #3976ad;
    outline-offset: 4px;
    border-radius: 3px;
}

.technical {
    font-family: Consolas, monospace;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}


th, td {
    padding: 12px 14px;
}

.sort-button {
    white-space: nowrap;
}

.client-link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #185a91;
    font: inherit;
    cursor: pointer;
}

.client-link:hover {
    text-decoration: underline;
}
</style>