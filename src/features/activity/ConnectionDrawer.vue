<script setup lang="ts">
import { ref } from 'vue'
import type { ActiveConnection } from './activity.types'
import { formatDuration } from '@/utils/formatDuration'

const dialog = ref<HTMLDialogElement | null>(null)
const connection = ref<ActiveConnection | null>(null)

function open(item: ActiveConnection) {
  connection.value = item
  dialog.value?.showModal()
}

function close() {
  dialog.value?.close()
}

defineExpose({ open })
</script>

<template>
     <dialog
        ref="dialog"
        class="drawer"
        aria-labelledby="drawer-title"
        @click.self="close"
    >
        <div v-if="connection" class="drawer-content">
            <header>
                <h2 id="drawer-title">Детали соединения</h2>

                <button
                    type="button"
                    aria-label="Закрыть"
                    @click="close"
                >
                    x
                </button>
            </header>

            <section class="resource">
                <span>Ресурс</span>
                <strong>{{ connection.domain }}</strong>
            </section>

            <dl>
                <dt>Клиент</dt>
                <dd>{{ connection.clientName }}</dd>

                <dt>Тип клиента</dt>
                <dd>
                    {{ connection.clientKind === 'pc'
                       ? 'Подтверждённый ПК'
                       : 'Пользователь' }}
                </dd>

                <dt>IP-адрес</dt>
                <dd>{{ connection.clientIp }}</dd>

                <dt>Порт клиента</dt>
                <dd>{{ connection.clientPort }}</dd>

                <dt>Тип соединения</dt>
                <dd>{{ connection.connectionType }}</dd>

                <dt>Длительность соединения</dt>
                <dd>{{ formatDuration(connection.durationSeconds) }}</dd>
            </dl>
        </div>
    </dialog>
</template>

<style scoped>
.drawer {
    position:fixed;
    inset: 0 0 0 auto;
    margin: 0;
    padding: 0;
    border: none;
    width: min(440px, 100%);
    max-width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    background: #fff;
    color: #182535;
    box-shadow: -12px 0 50px rgb(15 35 55 / 18%);
}

.drawer[open] {
    animation: slide-in 250ms ease-out;
}

.drawer::backdrop {
    background: rgb(15 35 55 / 35%);
    backdrop-filter: blur(3px);
}

.drawer-content {
    box-sizing: border-box;
    min-height: 100%;
    padding: 28px;
}

header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 28px;
}

h2 {
    margin: 0;
    font-size: 22px;
}

button {
    width: 38px;
    height: 38px;
    border: none;
    border-radius: 10px;
    background: #edf3f7;
    font-size: 24px;
    color: #182535;
    cursor: pointer;
}

button:hover {
    background: #dce9f3;
}

.resource {
    display: grid;
    gap: 6px;
    padding: 20px;
    background: linear-gradient(135deg, #122a40, #294f6f);
    border-radius: 14px;
    color: #fff;
}

.resource span {
    color: #bed3e6;
    font-size: 14px;
}

.resource strong {
    font-size: 20px;
    overflow-wrap: anywhere;
}

dl {
    margin-top: 28px;
}

dt {
    font-size: 13px;
    color: #526574;
}

dd {
    margin: 4px 0 18px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e5ebf0;
    font-weight: 500;
    overflow-wrap: anywhere;
}

@keyframes slide-in {
    from {
        transform: translateX(100%);
    }

    to {
        transform: translateX(0);
    }
}

@media (prefers-reduced-motion: reduce) {
    .drawer[open] {
        animation: none;
    }
}
</style>