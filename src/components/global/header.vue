<script lang="ts" setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth-store';
import { datePeriodOptions, regionOptions, storeOptions, useFilterStore } from '@/stores/filter-store';
import { alovaInstance } from '@/utils';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const filterStore = useFilterStore();

// ==================== 通知中心 ====================
const showNotificationPanel = ref(false);

interface NotificationItem {
  id: number;
  type: 'loss_warning' | 'follow_reminder' | 'system';
  title: string;
  content: string;
  time: string;
  is_read: boolean;
  /** 关联路由（点击跳转） */
  link?: string;
}

const notifications = ref<NotificationItem[]>([
  {
    id: 1,
    type: 'loss_warning',
    title: '流失预警',
    content: '客户「刘先生」（意向）已 13 天未跟进，存在流失风险',
    time: '10分钟前',
    is_read: false,
    link: '/customer?tab=follow',
  },
  {
    id: 2,
    type: 'loss_warning',
    title: '流失预警',
    content: '客户「周女士」（高意向）已 5 天未跟进，存在流失风险',
    time: '30分钟前',
    is_read: false,
    link: '/customer?tab=follow',
  },
  {
    id: 3,
    type: 'follow_reminder',
    title: '跟进提醒',
    content: '您有 3 位客户的下次跟进时间为今天，请及时跟进',
    time: '1小时前',
    is_read: false,
    link: '/customer?tab=follow',
  },
  {
    id: 4,
    type: 'loss_warning',
    title: '流失预警',
    content: '客户「赵总」（已邀约）已 4 天未跟进，存在流失风险',
    time: '2小时前',
    is_read: true,
    link: '/customer?tab=follow',
  },
  {
    id: 5,
    type: 'system',
    title: '系统通知',
    content: '报价单 BJ-2026-0089 已通过审批',
    time: '昨天 16:30',
    is_read: true,
  },
]);

const unreadCount = computed(() => notifications.value.filter(n => !n.is_read).length);
const hasNotification = computed(() => unreadCount.value > 0);

function toggleNotificationPanel() {
  showNotificationPanel.value = !showNotificationPanel.value;
}

function handleNotificationClick(item: NotificationItem) {
  item.is_read = true;
  showNotificationPanel.value = false;
  if (item.link) {
    router.push(item.link);
  }
}

function markAllRead() {
  notifications.value.forEach((n) => { n.is_read = true; });
}

// 用户下拉菜单
const showUserDropdown = ref(false);

function toggleDropdown() {
  showUserDropdown.value = !showUserDropdown.value;
}

function closeDropdown(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (!target.closest('.user-dropdown-wrapper')) {
    showUserDropdown.value = false;
  }
  if (!target.closest('.notification-wrapper')) {
    showNotificationPanel.value = false;
  }
}

onMounted(() => document.addEventListener('click', closeDropdown));
onUnmounted(() => document.removeEventListener('click', closeDropdown));

// 修改密码弹窗
const showPasswordModal = ref(false);
const passwordForm = reactive({
  current_password: '',
  new_password: '',
  password_confirmation: '',
});
const passwordErrors = reactive<Record<string, string>>({});
const passwordLoading = ref(false);
const passwordSuccess = ref(false);

function openPasswordModal() {
  showUserDropdown.value = false;
  passwordForm.current_password = '';
  passwordForm.new_password = '';
  passwordForm.password_confirmation = '';
  Object.keys(passwordErrors).forEach((k) => { delete passwordErrors[k]; });
  passwordSuccess.value = false;
  showPasswordModal.value = true;
}

function validatePasswordForm(): boolean {
  Object.keys(passwordErrors).forEach((k) => { delete passwordErrors[k]; });

  if (!passwordForm.current_password) {
    passwordErrors.current_password = '请输入当前密码';
  }
  if (!passwordForm.new_password) {
    passwordErrors.new_password = '请输入新密码';
  } else if (passwordForm.new_password.length < 6) {
    passwordErrors.new_password = '新密码长度不能少于6位';
  }
  if (!passwordForm.password_confirmation) {
    passwordErrors.password_confirmation = '请再次输入新密码';
  } else if (passwordForm.new_password !== passwordForm.password_confirmation) {
    passwordErrors.password_confirmation = '两次输入的密码不一致';
  }

  return Object.keys(passwordErrors).length === 0;
}

async function submitPasswordChange() {
  if (!validatePasswordForm()) { return; }

  passwordLoading.value = true;
  try {
    await alovaInstance.Put('profile/password', {
      current_password: passwordForm.current_password,
      new_password: passwordForm.new_password,
      password_confirmation: passwordForm.password_confirmation,
    });
    passwordSuccess.value = true;
    setTimeout(() => {
      showPasswordModal.value = false;
    }, 1500);
  } catch (err: any) {
    if (err?.data?.errors?.current_password) {
      passwordErrors.current_password = '当前密码不正确';
    } else {
      passwordErrors.current_password = err?.message || '修改失败，请重试';
    }
  } finally {
    passwordLoading.value = false;
  }
}

function handleLogout() {
  showUserDropdown.value = false;
  authStore.signOut();
  router.push('/');
}

// 各路由对应的面包屑配置
const breadcrumbConfig: Record<string, string[]> = {
  home: ['经营总览'],
  customer: ['客户管理'],
  customerCreate: ['客户管理', '新增客户'],
  customerEdit: ['客户管理', '编辑客户'],
  customerDetail: ['客户管理', '客户详情'],
  target: ['目标与运营管理'],
  followCreate: ['客户管理', '新增跟进记录'],
  followDetail: ['客户管理', '跟进详情'],
  quoteCreate: ['报价管理', '新建报价单'],
  quoteHistory: ['报价管理', '历史报价单'],
  order: ['产品与订单管理'],
  knowledge: ['知识库与话术库'],
  config: ['系统配置中心'],
};

// 计算当前面包屑列表
const breadcrumbs = computed(() => {
  const name = route.name as string;
  return breadcrumbConfig[name] ?? [];
});
</script>

<template>
  <header class="h-16 bg-white border-b border-gray-200 fixed top-0 right-0 left-64 z-40 px-6 flex items-center justify-between shadow-sm">
    <!-- 面包屑导航 -->
    <nav class="flex items-center gap-1.5 text-sm">
      <span class="text-gray-400">首页</span>
      <template v-for="(crumb, index) in breadcrumbs" :key="index">
        <svg
          class="w-3.5 h-3.5 text-gray-300 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <span
          :class="index === breadcrumbs.length - 1 ? 'text-primary font-medium' : 'text-gray-400'"
        >
          {{ crumb }}
        </span>
      </template>
    </nav>

    <!-- 全局筛选 -->
    <div class="flex items-center gap-3">
      <div class="flex items-center gap-1.5">
        <span class="text-xs text-gray-400">时间</span>
        <select
          v-model="filterStore.datePeriod"
          class="h-8 px-2 rounded border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 min-w-[90px]"
        >
          <option value="">
            全部
          </option>
          <option
            v-for="opt in datePeriodOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
        <template v-if="filterStore.isCustomDate">
          <input
            v-model="filterStore.startDate"
            type="date"
            class="h-8 px-2 rounded border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
          />
          <span class="text-xs text-gray-400">至</span>
          <input
            v-model="filterStore.endDate"
            type="date"
            class="h-8 px-2 rounded border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
          />
        </template>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="text-xs text-gray-400">区域</span>
        <select
          v-model="filterStore.selectedRegion"
          class="h-8 px-2 rounded border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 min-w-[100px]"
        >
          <option
            v-for="opt in regionOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="text-xs text-gray-400">门店</span>
        <select
          v-model="filterStore.selectedStore"
          class="h-8 px-2 rounded border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 min-w-[110px]"
        >
          <option
            v-for="opt in storeOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <!-- 右侧操作区 -->
    <div class="flex items-center gap-4">
      <!-- 刷新按钮 -->
      <button
        class="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 hover:text-primary transition-colors"
        title="刷新当前页面"
        @click="router.go(0)"
      >
        <svg
          class="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
      </button>

      <!-- 通知铃铛 -->
      <div class="relative notification-wrapper">
        <button
          class="relative p-1.5 rounded-md text-gray-500 hover:bg-gray-100 hover:text-primary transition-colors"
          @click="toggleNotificationPanel"
        >
          <svg
            class="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <!-- 未读数量角标 -->
          <span
            v-if="hasNotification"
            class="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-white text-[10px] font-bold leading-none"
          >
            {{ unreadCount }}
          </span>
        </button>

        <!-- 通知面板 -->
        <Transition name="dropdown">
          <div
            v-if="showNotificationPanel"
            class="absolute right-0 top-full mt-1.5 w-96 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden"
          >
            <!-- 面板头部 -->
            <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h4 class="font-semibold text-gray-700 text-sm">
                系统通知
              </h4>
              <button
                v-if="unreadCount > 0"
                class="text-xs text-primary hover:text-primary/70 transition-colors cursor-pointer"
                @click="markAllRead"
              >
                全部已读
              </button>
            </div>

            <!-- 通知列表 -->
            <div class="max-h-80 overflow-y-auto">
              <div
                v-for="item in notifications"
                :key="item.id"
                class="flex items-start gap-3 px-4 py-3 border-b border-gray-50 cursor-pointer transition-colors"
                :class="item.is_read ? 'bg-white hover:bg-gray-50' : 'bg-primary/[0.02] hover:bg-primary/[0.05]'"
                @click="handleNotificationClick(item)"
              >
                <!-- 类型图标 -->
                <div
                  class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5"
                  :class="{
                    'bg-warning/10 text-warning': item.type === 'loss_warning',
                    'bg-primary/10 text-primary': item.type === 'follow_reminder',
                    'bg-gray-100 text-gray-400': item.type === 'system',
                  }"
                >
                  <i
                    class="fa text-xs"
                    :class="{
                      'fa-exclamation-triangle': item.type === 'loss_warning',
                      'fa-clock-o': item.type === 'follow_reminder',
                      'fa-bell': item.type === 'system',
                    }"
                  ></i>
                </div>
                <!-- 内容 -->
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span
                      v-if="!item.is_read"
                      class="w-1.5 h-1.5 rounded-full bg-danger flex-shrink-0"
                    ></span>
                    <span class="text-sm font-medium text-gray-700">{{ item.title }}</span>
                  </div>
                  <p class="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    {{ item.content }}
                  </p>
                  <span class="text-[10px] text-gray-400 mt-1 block">{{ item.time }}</span>
                </div>
              </div>

              <!-- 空状态 -->
              <div v-if="notifications.length === 0" class="py-10 text-center text-gray-400 text-sm">
                暂无通知
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- 分隔线 -->
      <div class="w-px h-5 bg-gray-200"></div>

      <!-- 用户信息（含下拉菜单） -->
      <div class="relative user-dropdown-wrapper">
        <div
          class="flex items-center gap-2 cursor-pointer group"
          @click="toggleDropdown"
        >
          <div class="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary font-semibold text-sm">
            管
          </div>
          <span class="text-sm font-medium text-gray-700 group-hover:text-primary transition-colors">管理员</span>
          <svg
            class="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors transition-transform"
            :class="showUserDropdown ? 'rotate-180' : ''"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>

        <!-- 下拉菜单 -->
        <Transition name="dropdown">
          <div
            v-if="showUserDropdown"
            class="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
          >
            <button
              class="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-primary transition-colors"
              @click="openPasswordModal"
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
                <rect
                  x="3"
                  y="11"
                  width="18"
                  height="11"
                  rx="2"
                  ry="2"
                />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              修改密码
            </button>
            <div class="border-t border-gray-100 my-1"></div>
            <button
              class="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-danger/5 hover:text-danger transition-colors"
              @click="handleLogout"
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
              退出登录
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <!-- 修改密码弹窗 -->
    <UiAppModal
      v-model="showPasswordModal"
      title="修改密码"
      width="460px"
      :confirm-text="passwordSuccess ? '修改成功' : '确认修改'"
      :confirm-loading="passwordLoading"
      @confirm="submitPasswordChange"
    >
      <!-- 成功提示 -->
      <div v-if="passwordSuccess" class="flex flex-col items-center py-6 gap-3">
        <div class="w-14 h-14 rounded-full bg-success/10 flex items-center justify-center">
          <svg
            class="w-7 h-7 text-success"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <p class="text-base font-medium text-gray-700">
          密码修改成功
        </p>
      </div>

      <!-- 表单 -->
      <div v-else class="space-y-5">
        <!-- 当前密码 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">当前密码 <span class="text-danger">*</span></label>
          <input
            v-model="passwordForm.current_password"
            type="password"
            placeholder="请输入当前密码"
            class="w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors"
            :class="passwordErrors.current_password ? 'border-danger focus:border-danger' : 'border-gray-200 focus:border-primary'"
          />
          <p v-if="passwordErrors.current_password" class="mt-1 text-xs text-danger">
            {{ passwordErrors.current_password }}
          </p>
        </div>

        <!-- 新密码 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">新密码 <span class="text-danger">*</span></label>
          <input
            v-model="passwordForm.new_password"
            type="password"
            placeholder="请输入新密码（至少6位）"
            class="w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors"
            :class="passwordErrors.new_password ? 'border-danger focus:border-danger' : 'border-gray-200 focus:border-primary'"
          />
          <p v-if="passwordErrors.new_password" class="mt-1 text-xs text-danger">
            {{ passwordErrors.new_password }}
          </p>
        </div>

        <!-- 确认新密码 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">确认新密码 <span class="text-danger">*</span></label>
          <input
            v-model="passwordForm.password_confirmation"
            type="password"
            placeholder="请再次输入新密码"
            class="w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors"
            :class="passwordErrors.password_confirmation ? 'border-danger focus:border-danger' : 'border-gray-200 focus:border-primary'"
          />
          <p v-if="passwordErrors.password_confirmation" class="mt-1 text-xs text-danger">
            {{ passwordErrors.password_confirmation }}
          </p>
        </div>
      </div>
    </UiAppModal>
  </header>
</template>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
