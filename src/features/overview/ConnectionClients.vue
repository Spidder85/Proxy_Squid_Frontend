<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router'
import type { DemoClient } from './demoSnapshots';

const props = defineProps<{
    label: string
    connections: readonly DemoClient[]
}>()

const clients = computed(() => {
    const grouped = new Map<string, DemoClient & { count: number }>()

    for (const client of props.connections) {
        const key = `${client.kind}:${client.name}`
        const existing = grouped.get(key)

        if (existing) {
            existing.count += 1
        } else {
            grouped.set(key, { ...client, count: 1 })
        }
    }

    return [...grouped.values()].sort(
        (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    )
})
</script>

<template>
    <section class="clients" aria-labelledby="client-heading">
        <h2 id='client-heading'>Клиенты</h2>
        <p>{{ label }}</p>

        <p v-if="clients.length === 0" class="empty">
            В этом снимке открытых соединений нет.
        </p>

        <ul v-else>
            <li v-for="client in clients" :key="`${client.kind}:${client.name}`">
                <div>
                    <RouterLink
                        class="client-link"
                        :to="{
                            name: 'activity',
                            query: {
                            client: client.name,
                            kind: client.kind,
                            },
                        }"
                        >
                        {{ client.name }}
                        </RouterLink>
                    <small>{{ client.kind === 'pc' ? 'Подтверждённый ПК' : 'Пользователь'}}</small>
                </div>
                <span :aria-label="`Открытых соеднений: ${client.count}`">{{ client.count }}</span>
            </li>
        </ul>
    </section>
</template>

<style scoped>
.clients {
    padding: clamp(14px, 3vw, 24px);
    border: 1px solid #d7e1e9;
    border-radius: 12px;
    background: #fff
}

h2, p, ul {
    margin: 0;
}

h2 {
    font-size: 18px;
}

p, small {
    color: #526574;
}

.empty, ul {
    margin-top: 10px;
}

ul {
    padding: 0;
    list-style: none;
}

li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-block: 8px;
    border-bottom: 1px solid #d7e1e9;
}

li:last-child {
    border-bottom: 0;
}

small {
    display: block;
}

li > span {
    font-variant-numeric: tabular-nums;
}

.client-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--color-primery);
    font-weight: 600;
    text-decoration: none;
    transition: color 180ms ease;
}

.client-link::after {
    content: '↗';
    font-size: 13px;
    opacity: 0;
    transform: translate(-3p, 3px);
    transition:
        opacity 180ms ease,
        transform 180ms ease;
}

.client-link:hover,
.client-link:focus-visible {
  color: var(--color-accent);
}

.client-link:hover::after,
.client-link:focus-visible::after {
  opacity: 1;
  transform: translate(0, 0);
}
</style>