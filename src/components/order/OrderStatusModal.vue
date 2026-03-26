<script lang="ts" setup>
import type { OrderListItem, OrderStatus } from '@/types/order';
import { ORDER_STATUS_CONFIG } from '@/types/order';

defineProps<{
  modelValue: boolean;
  target: OrderListItem | null;
  newStatus: OrderStatus;
  loading: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'update:newStatus': [value: OrderStatus];
  'submit': [];
}>();

const ORDER_STATUS_FLOW: OrderStatus[] = ['已签单', '生产中', '发货/备料', '安装中', '已完工', '售后期'];
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    title="更新订单状态"
    width="480px"
    confirm-text="确认更新"
    :confirm-loading="loading"
    @update:model-value="emit('update:modelValue', $event)"
    @confirm="emit('submit')"
  >
    <div v-if="target" class="space-y-4">
      <div class="p-3 bg-gray-50 rounded-lg text-sm">
        <p class="text-gray-500">
          订单：<span class="font-medium text-gray-700">{{ target.order_no }}</span>
        </p>
        <p class="text-gray-500 mt-1">
          当前状态：
          <UiAppBadge :type="ORDER_STATUS_CONFIG[target.status].type">
            {{ target.status }}
          </UiAppBadge>
        </p>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">更新为</label>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="status in ORDER_STATUS_FLOW"
            :key="status"
            class="px-3 py-2 rounded-lg border text-sm transition-all"
            :class="newStatus === status
              ? 'border-primary bg-primary/10 text-primary font-medium'
              : 'border-gray-200 text-gray-500 hover:border-gray-300'"
            @click="emit('update:newStatus', status)"
          >
            {{ status }}
          </button>
        </div>
      </div>
    </div>
  </UiAppModal>
</template>
