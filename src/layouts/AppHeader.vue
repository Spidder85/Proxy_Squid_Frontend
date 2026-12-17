<script setup lang="ts">
import { RouterLink } from 'vue-router'

const navigation = [
  { name: 'overview', title: 'Обзор' },
  { name: 'activity', title: 'Текущая активность' },
]
</script>

<template>
  <header class="app-header">
    <div class="header-container">
      <RouterLink
        class="brand"
        :to="{ name: 'overview' }"
      >
        <span class="brand-icon" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </span>

        <span class="brand-name">
          EARC
        </span>

        <span class="brand-product">
          Прокси
        </span>
      </RouterLink>

      <nav aria-label="Основная навигация">
        <RouterLink
          v-for="item in navigation"
          :key="item.name"
          :to="{ name: item.name }"
          class="nav-link"
        >
          {{ item.title }}
        </RouterLink>
      </nav>

      <span class="environment">
        Демо-данные
      </span>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-card);
}

.header-container {
  display: flex;
  align-items: center;
  gap: 48px;
  max-width: var(--content-width);
  min-height: 76px;
  margin-inline: auto;
  padding-inline: var(--page-padding);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-primary);
  text-decoration: none;
}

.brand-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 3px;
  width: 40px;
  height: 40px;
  background: var(--color-primary);
  border-radius: 12px;
}

.brand-icon span {
  width: 4px;
  border-radius: 4px;
  background: #94beec;
}

.brand-icon span:nth-child(1) {
  height: 12px;
}

.brand-icon span:nth-child(2) {
  height: 24px;
  background: #fff;
}

.brand-icon span:nth-child(3) {
  height: 18px;
}

.brand-name {
  font-size: 22px;
  font-weight: 750;
  letter-spacing: -0.04em;
}

.brand-product {
  font-size: 16px;
  color: var(--color-text-secondary);
}

nav {
  display: flex;
  align-items: stretch;
  align-self: stretch;
  gap: 28px;
}

.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  color: var(--color-text-secondary);
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
  transition: color 180ms ease;
}

.nav-link::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--color-accent);
  border-radius: 3px 3px 0 0;
  transform: scaleX(0);
  transition: transform 200ms ease;
}

.nav-link:hover,
.nav-link.router-link-exact-active {
  color: var(--color-primary);
}

.nav-link.router-link-exact-active::after {
  transform: scaleX(1);
}

.environment {
  margin-left: auto;
  padding: 5px 12px;
  border-radius: 20px;
  background: #e5efff;
  color: #275394;
  font-size: 13px;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .header-container {
    flex-wrap: wrap;
    gap: 12px;
    padding-top: 12px;
  }

  nav {
    order: 3;
    width: 100%;
    min-height: 48px;
    gap: 20px;
  }

  .brand-product {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-link,
  .nav-link::after {
    transition: none;
  }
}
</style>