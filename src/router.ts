import { createRouter, createWebHistory } from "vue-router";
import ActivityPage from "./features/activity/ActivityPage.vue";
import OverviewPage from "./features/overview/OverviewPage.vue";

export const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/', name: 'overview', component: OverviewPage },
        { path: '/activity', name: 'activity', component: ActivityPage },
    ],
})