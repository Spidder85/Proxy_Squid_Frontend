<script setup lang="ts">
const search = defineModel<string>('search', {
  required: true,
})

const kind = defineModel<string>('kind', {
  required: true,
})

const protocol = defineModel<string>('protocol', {
  required: true,
})

const duration = defineModel<string>('duration', {
  required: true,
})

defineProps<{
  hasFilters: boolean
}>()

const emit = defineEmits<{
  reset: []
}>()
</script>

<template>
  <section class="filters" aria-label="Фильтры соединений">
    <label class="search-field">
      Поиск

      <input
          v-model="search"
          type="search"
          placeholder="Пользователь, ПК, IP, домен или порт"
      />
    </label>

    <label>
      Тип клиента

      <select v-model="kind">
        <option value="">Все клиенты</option>
        <option value="user">Пользователи</option>
        <option value="pc">Компьютеры</option>
      </select>
    </label>

    <label>
      Протокол

      <select v-model="protocol">
        <option value="">Все протоколы</option>
        <option value="HTTP">HTTP</option>
        <option value="HTTPS CONNECT">HTTPS CONNECT</option>
      </select>
    </label>

    <label>
      Длительность

      <select v-model="duration">
        <option value="">Любая</option>
        <option value="60">От 1 минуты</option>
        <option value="300">От 5 минут</option>
        <option value="900">От 15 минут</option>
        <option value="1800">От 30 минут</option>
        <option value="3600">От 1 часа</option>
      </select>
    </label>

    <button
        type="button"
        :disabled="!hasFilters"
        @click="emit('reset')"
    >
      Сбросить
    </button>
  </section>
</template>

<style scoped>
.filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;

  margin-top: 24px;
  padding: 20px;

  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);
}

label {
  display: flex;
  flex-direction: column;
  gap: 7px;

  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.search-field {
  flex: 1 1 300px;
  min-width: 0;
}

input,
select,
button {
  height: 42px;
  padding-inline: 14px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);

  background: var(--color-surface);
  color: var(--color-text);

  font-size: 14px;

  transition:
    border-color 180ms ease,
    box-shadow 180ms ease;
}

input:hover,
select:hover {
  border-color: #94b4d0;
}

input:focus,
select:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgb(57 118 173 / 15%);
}

button {
  background: var(--color-background);
  color: var(--color-primary);
  font-weight: 500;
}

button:hover:not(:disabled) {
  background: #dce9f3;
}

button:disabled {
  opacity: 0.5;
  cursor: default;
}

@media (max-width: 700px) {
  label,
  .search-field {
    flex: 1 1 100%;
  }

  button {
    width: 100%;
  }
}
</style>