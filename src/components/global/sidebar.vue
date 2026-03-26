<script lang="ts" setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth-store';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

interface MenuItem {
  key: string;
  label: string;
  path: string;
  icon: string;
  exact?: boolean;
  dividerBefore?: boolean;
  children?: { key: string; label: string; path: string }[];
}

// SVG 图标内容（Lucide 风格，viewBox="0 0 24 24"）
const menuItems: MenuItem[] = [
  {
    key: 'home',
    label: '经营总览',
    path: '/',
    exact: true,
    icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  },
  {
    key: 'customer',
    label: '客户管理',
    path: '/customer',
    icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  },
  {
    key: 'target',
    label: '目标管理',
    path: '/target',
    icon: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  },
  {
    key: 'operation',
    label: '运营管理',
    path: '/operation',
    icon: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/>',
    children: [],
  },
  {
    key: 'order',
    label: '产品与订单管理',
    path: '/order',
    icon: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  },
  {
    key: 'knowledge',
    label: '知识库与话术库',
    path: '/knowledge',
    icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  },
  {
    key: 'config',
    label: '系统配置中心',
    path: '/config',
    dividerBefore: true,
    icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    children: [
      { key: 'configBrand', label: '品牌个性化配置', path: '/config/brand' },
      { key: 'configFields', label: '字段基准库配置', path: '/config/fields' },
      { key: 'configRoles', label: '组织与人员管理', path: '/config/roles' },
      { key: 'configApproval', label: '审批流程配置', path: '/config/approval' },
      { key: 'configProduct', label: '产品库配置', path: '/config/product' },
      { key: 'configPrompts', label: 'AI提示词配置', path: '/config/prompts' },
    ],
  },
];

const expandedKeys = ref<Set<string>>(new Set());

function isActive(item: MenuItem): boolean {
  if (item.exact) {
    return route.path === item.path;
  }
  return route.path === item.path || route.path.startsWith(`${item.path}/`);
}

function isChildActive(child: { path: string }): boolean {
  return route.path === child.path;
}

function isExpanded(item: MenuItem): boolean {
  return expandedKeys.value.has(item.key);
}

function toggleExpand(item: MenuItem): void {
  if (expandedKeys.value.has(item.key)) {
    expandedKeys.value.delete(item.key);
  } else {
    expandedKeys.value.add(item.key);
  }
}

// Auto-expand parent if a child route is active
function autoExpandActive(): void {
  for (const item of menuItems) {
    if (item.children && isActive(item)) {
      expandedKeys.value.add(item.key);
    }
  }
}
autoExpandActive();
watch(() => route.path, autoExpandActive);

function navigate(path: string): void {
  router.push(path);
}

function handleMenuClick(item: MenuItem): void {
  if (item.children?.length) {
    toggleExpand(item);
    // If not yet on a child route, navigate to the first child
    if (!isActive(item)) {
      navigate(item.children[0].path);
    }
  } else {
    navigate(item.path);
  }
}

function logout(): void {
  authStore.signOut();
  router.push('/');
}
</script>

<template>
  <aside class="w-64 bg-white h-screen fixed left-0 top-0 border-r border-gray-200 flex flex-col z-50">
    <!-- Logo 区域 -->
    <div class="h-16 flex items-center px-5 border-b border-gray-200 shrink-0">
      <div class="flex items-center gap-2 text-primary font-bold text-lg">
        <svg
          class="w-6 h-6 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        </svg>
        <span>智店云 CRM</span>
      </div>
    </div>

    <!-- 导航菜单 -->
    <nav class="flex-1 overflow-y-auto py-3">
      <ul class="space-y-0.5 px-3">
        <template v-for="item in menuItems" :key="item.key">
          <!-- 分隔线 -->
          <li v-if="item.dividerBefore" class="pt-2 pb-1">
            <div class="border-t border-gray-200"></div>
          </li>

          <li>
            <button
              class="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 text-left cursor-pointer"
              :class="
                isActive(item)
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              "
              @click="handleMenuClick(item)"
            >
              <!-- 激活状态左侧色条 -->
              <span
                class="absolute left-0 w-0.5 h-7 rounded-r-full transition-opacity duration-150"
                :class="isActive(item) && !item.children ? 'bg-primary opacity-100' : 'opacity-0'"
              ></span>

              <!-- 图标 -->
              <svg
                class="w-[18px] h-[18px] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                v-html="item.icon"
              />

              <!-- 文字 -->
              <span class="truncate flex-1">{{ item.label }}</span>

              <!-- 展开/收起箭头 -->
              <svg
                v-if="item.children?.length"
                class="w-4 h-4 shrink-0 transition-transform duration-200"
                :class="isExpanded(item) ? 'rotate-90' : ''"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            <!-- 子菜单 -->
            <ul v-if="item.children?.length && isExpanded(item)" class="mt-0.5 space-y-0.5">
              <li v-for="child in item.children" :key="child.key">
                <button
                  class="w-full flex items-center gap-2 pl-10 pr-3 py-2 rounded-md text-sm transition-all duration-150 text-left cursor-pointer"
                  :class="
                    isChildActive(child)
                      ? 'text-primary font-medium bg-primary/5'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  "
                  @click="navigate(child.path)"
                >
                  <span
                    class="absolute left-0 w-0.5 h-5 rounded-r-full transition-opacity duration-150"
                    :class="isChildActive(child) ? 'bg-primary opacity-100' : 'opacity-0'"
                  ></span>
                  <span class="truncate">{{ child.label }}</span>
                </button>
              </li>
            </ul>
          </li>
        </template>
      </ul>
    </nav>

    <!-- 底部用户信息 -->
    <div class="border-t border-gray-200 px-4 py-3 shrink-0">
      <div class="flex items-center gap-3">
        <!-- 头像（首字母占位） -->
        <div class="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
          管
        </div>

        <!-- 用户名 & 角色 -->
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-700 truncate">
            管理员
          </p>
          <p class="text-xs text-gray-400 truncate">
            超级管理员
          </p>
        </div>

        <!-- 退出按钮 -->
        <button
          class="p-1 rounded text-gray-400 hover:text-danger hover:bg-danger/10 transition-colors shrink-0"
          title="退出登录"
          @click="logout"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line
              x1="21"
              y1="12"
              x2="9"
              y2="12"
            />
          </svg>
        </button>
      </div>
    </div>
  </aside>
</template>

<style lang="scss" scoped>
/* 菜单按钮需要 relative 定位才能放置左侧色条 */
button {
  position: relative;
}
</style>
