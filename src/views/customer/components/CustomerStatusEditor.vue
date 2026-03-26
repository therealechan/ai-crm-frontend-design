<script lang="ts" setup>
import type { CustomerListItem, CustomerStatus } from '@/types/customer';
import { nextTick, ref } from 'vue';
import { CUSTOMER_STATUS_CONFIG } from '@/types/customer';
import {
  canChangeStatus,
  getAllowedTargetStatuses,
  isReasonRequired,
} from '@/utils/customer-status';

const props = defineProps<{
  row: CustomerListItem;
  currentUserRole: '超级管理员' | '区域经理' | '店长' | '销售顾问';
}>();

const emit = defineEmits<{
  statusChanged: [row: CustomerListItem, target: CustomerStatus];
}>();

const editingOpen = ref(false);
const inlineStatusPending = ref<CustomerStatus | null>(null);
const inlineStatusReason = ref('');
const inlineStatusLoading = ref(false);

function getStatusType(status: CustomerStatus) {
  return CUSTOMER_STATUS_CONFIG[status]?.type ?? 'default';
}

function getRowAllowedStatuses() {
  return getAllowedTargetStatuses(props.row.customer_status, props.currentUserRole).map(status => ({
    value: status,
    type: CUSTOMER_STATUS_CONFIG[status]?.type ?? 'default',
    needReason: isReasonRequired(props.row.customer_status, status),
  }));
}

function openEdit(event: MouseEvent) {
  event.stopPropagation();
  if (editingOpen.value) {
    closeEdit();
    return;
  }
  editingOpen.value = true;
  inlineStatusPending.value = null;
  inlineStatusReason.value = '';
  nextTick(() => {
    document.addEventListener('click', handleClickOutside, { once: true });
  });
}

function closeEdit() {
  editingOpen.value = false;
  inlineStatusPending.value = null;
  inlineStatusReason.value = '';
}

function handleClickOutside() {
  closeEdit();
}

async function handleStatusSelect(target: CustomerStatus) {
  const check = canChangeStatus(props.row.customer_status, target, props.currentUserRole);
  if (!check.allowed) { return; }

  if (isReasonRequired(props.row.customer_status, target)) {
    inlineStatusPending.value = target;
    inlineStatusReason.value = '';
    document.removeEventListener('click', handleClickOutside);
    nextTick(() => {
      document.addEventListener('click', handleClickOutside, { once: true });
    });
    return;
  }

  await submitChange(target);
}

async function confirmDowngrade() {
  if (!inlineStatusPending.value) { return; }
  if (!inlineStatusReason.value.trim()) { return; }
  await submitChange(inlineStatusPending.value);
}

async function submitChange(target: CustomerStatus) {
  inlineStatusLoading.value = true;
  // 模拟接口请求
  await new Promise(r => setTimeout(r, 500));
  inlineStatusLoading.value = false;
  closeEdit();
  emit('statusChanged', props.row, target);
}
</script>

<template>
  <div class="relative inline-block" @click.stop>
    <!-- 状态标签（可点击触发浮层） -->
    <button
      class="group flex items-center gap-1 cursor-pointer rounded transition-opacity hover:opacity-80"
      :title="getRowAllowedStatuses().length > 0 ? '点击快速修改状态' : '当前状态不可修改'"
      @click="openEdit($event)"
    >
      <UiAppBadge :type="getStatusType(row.customer_status)">
        {{ row.customer_status }}
      </UiAppBadge>
      <i
        v-if="getRowAllowedStatuses().length > 0"
        class="fa fa-pencil text-gray-300 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
      ></i>
    </button>

    <!-- 快捷编辑浮层 -->
    <Transition name="popup">
      <div
        v-if="editingOpen"
        class="absolute left-0 top-full mt-1.5 z-50 bg-white rounded-xl shadow-xl border border-gray-100 p-3 min-w-[200px]"
        @click.stop
      >
        <!-- 标题 -->
        <p class="text-xs text-gray-400 mb-2 font-medium">
          选择新状态
          <span class="text-gray-300 ml-1">（当前：{{ row.customer_status }}）</span>
        </p>

        <!-- 无可用状态 -->
        <div
          v-if="getRowAllowedStatuses().length === 0"
          class="flex items-center gap-1.5 text-xs text-gray-400 py-1"
        >
          <i class="fa fa-lock text-warning"></i>
          已成交状态需由店长或以上角色操作
        </div>

        <!-- 状态选项列表 -->
        <template v-else>
          <!-- 步骤1：选择目标状态 -->
          <div v-if="!inlineStatusPending" class="flex flex-col gap-1">
            <button
              v-for="opt in getRowAllowedStatuses()"
              :key="opt.value"
              class="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left w-full transition-colors cursor-pointer"
              :class="[
                inlineStatusLoading ? 'opacity-50 pointer-events-none' : 'hover:bg-gray-50',
              ]"
              @click.stop="handleStatusSelect(opt.value)"
            >
              <div class="flex items-center gap-2">
                <i
                  v-if="opt.needReason"
                  class="fa fa-arrow-down text-warning w-3"
                ></i>
                <i v-else class="fa fa-arrow-up text-success w-3"></i>
                <UiAppBadge :type="opt.type" class="pointer-events-none">
                  {{ opt.value }}
                </UiAppBadge>
              </div>
              <i
                v-if="opt.needReason"
                class="fa fa-pencil-square-o text-gray-300 text-xs"
                title="降级需填写原因"
              ></i>
            </button>
          </div>

          <!-- 步骤2：降级填写原因 -->
          <div v-else class="space-y-2">
            <div class="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
              <i class="fa fa-arrow-down text-warning"></i>
              降级至
              <UiAppBadge :type="CUSTOMER_STATUS_CONFIG[inlineStatusPending]?.type ?? 'default'" class="pointer-events-none">
                {{ inlineStatusPending }}
              </UiAppBadge>
            </div>
            <input
              v-model="inlineStatusReason"
              type="text"
              placeholder="请填写降级原因…"
              class="w-full h-8 px-2.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              @click.stop
              @keyup.enter.stop="confirmDowngrade()"
            />
            <div class="flex items-center gap-1.5">
              <button
                class="flex-1 h-7 text-xs bg-primary text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                :class="inlineStatusReason.trim() ? 'hover:bg-primary/90' : 'opacity-40 pointer-events-none'"
                @click.stop="confirmDowngrade()"
              >
                <i v-if="inlineStatusLoading" class="fa fa-spinner fa-spin"></i>
                <span>确认</span>
              </button>
              <button
                class="h-7 px-2.5 text-xs text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                @click.stop="inlineStatusPending = null; inlineStatusReason = ''"
              >
                返回
              </button>
            </div>
          </div>
        </template>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.popup-enter-active,
.popup-leave-active {
  transition: all 0.15s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}
</style>
