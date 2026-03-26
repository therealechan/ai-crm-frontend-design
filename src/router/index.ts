import type { RouteRecordRaw } from 'vue-router';
import { createRouter, createWebHistory } from 'vue-router';
import NotFound from '@/views/404.vue';
import HomeVue from '@/views/home.vue';

const routes: Array<RouteRecordRaw> = [
  // ── 已实现模块 ──────────────────────────────────────
  {
    path: '/',
    name: 'home',
    component: HomeVue,
  },
  {
    path: '/customer',
    name: 'customer',
    component: () => import('@/views/customer/index.vue'),
  },
  {
    path: '/customer/create',
    name: 'customerCreate',
    component: () => import('@/views/customer/form.vue'),
  },
  {
    path: '/customer/edit/:id',
    name: 'customerEdit',
    component: () => import('@/views/customer/form.vue'),
  },
  {
    path: '/customer/:id',
    name: 'customerDetail',
    component: () => import('@/views/customer/detail.vue'),
  },

  // ── 开发中模块（占位，后续逐步实现） ─────────────────
  {
    path: '/target',
    name: 'target',
    component: () => import('@/views/target/index.vue'),
  },
  {
    path: '/target/create',
    name: 'targetCreate',
    component: () => import('@/views/target/create.vue'),
  },
  {
    path: '/target/group/:id',
    name: 'targetGroupDetail',
    component: () => import('@/views/target/group-detail.vue'),
  },
  {
    path: '/target/:id',
    name: 'targetDetail',
    component: () => import('@/views/target/detail.vue'),
  },
  {
    path: '/operation',
    name: 'operation',
    component: () => import('@/views/operation/index.vue'),
  },
  {
    path: '/operation/create',
    name: 'operationCreate',
    component: () => import('@/views/operation/create.vue'),
  },
  {
    path: '/operation/:id/edit',
    name: 'operationEdit',
    component: () => import('@/views/operation/create.vue'),
  },
  {
    path: '/operation/:id',
    name: 'operationDetail',
    component: () => import('@/views/operation/detail.vue'),
  },
  {
    path: '/follow',
    redirect: '/customer?tab=follow',
  },
  {
    path: '/customer/follow/create',
    name: 'followCreate',
    component: () => import('@/views/follow/form.vue'),
  },
  {
    path: '/customer/follow/edit/:id',
    name: 'followEdit',
    component: () => import('@/views/follow/form.vue'),
  },
  {
    path: '/customer/follow/:id',
    name: 'followDetail',
    component: () => import('@/views/follow/detail.vue'),
  },
  {
    path: '/quote/create',
    name: 'quoteCreate',
    component: () => import('@/views/quote/create.vue'),
  },
  {
    path: '/quote-history',
    name: 'quoteHistory',
    component: () => import('@/views/quote-history/index.vue'),
  },
  {
    path: '/order',
    name: 'order',
    component: () => import('@/views/order/index.vue'),
  },
  {
    path: '/knowledge',
    name: 'knowledge',
    component: () => import('@/views/knowledge/index.vue'),
  },
  {
    path: '/config',
    component: () => import('@/views/config/index.vue'),
    redirect: '/config/brand',
    children: [
      { path: 'brand', name: 'configBrand', component: () => import('@/views/config/brand.vue') },
      { path: 'fields', name: 'configFields', component: () => import('@/views/config/fields.vue') },
      { path: 'roles', name: 'configRoles', component: () => import('@/views/config/roles.vue') },
      { path: 'approval', name: 'configApproval', component: () => import('@/views/config/approval.vue') },
      { path: 'product', name: 'configProduct', component: () => import('@/views/config/product.vue') },
      { path: 'prompts', name: 'configPrompts', component: () => import('@/views/config/prompts.vue') },
    ],
  },

  // ── 兜底 404 ────────────────────────────────────────
  {
    path: '/:pathMatch(.*)',
    name: '404',
    component: NotFound,
  },
].filter(Boolean) as Array<RouteRecordRaw>;

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_ROUTER_BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

export default router;
