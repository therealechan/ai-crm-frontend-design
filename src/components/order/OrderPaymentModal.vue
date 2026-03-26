<script lang="ts" setup>
import type { OrderListItem, PaymentForm } from '@/types/order';

defineProps<{
  modelValue: boolean;
  target: OrderListItem | null;
  loading: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'submit': [];
}>();

const form = defineModel<PaymentForm>('form', { required: true });

function formatAmount(amount: number) {
  return `${amount.toLocaleString('zh-CN')}元`;
}
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    title="记录收款"
    width="480px"
    confirm-text="确认收款"
    :confirm-loading="loading"
    @update:model-value="emit('update:modelValue', $event)"
    @confirm="emit('submit')"
  >
    <div v-if="target" class="space-y-4">
      <div class="p-3 bg-gray-50 rounded-lg text-sm space-y-1">
        <p class="text-gray-500">
          客户：<span class="font-medium text-gray-700">{{ target.customer_name }}</span>
        </p>
        <p class="text-gray-500">
          订单金额：<span class="font-medium text-gray-700">{{ formatAmount(target.total_amount) }}</span>
        </p>
        <p class="text-gray-500">
          已收款：<span class="font-medium text-success">{{ formatAmount(target.received_amount) }}</span>
        </p>
        <p class="text-gray-500">
          待收款：<span class="font-medium text-danger">{{ formatAmount(target.total_amount - target.received_amount) }}</span>
        </p>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">收款类型 <span class="text-danger">*</span></label>
          <select v-model="form.type" class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary">
            <option value="">
              请选择
            </option>
            <option value="定金">
              定金
            </option>
            <option value="中间款">
              中间款
            </option>
            <option value="尾款">
              尾款
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">收款方式 <span class="text-danger">*</span></label>
          <select v-model="form.method" class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary">
            <option value="">
              请选择
            </option>
            <option value="现金">
              现金
            </option>
            <option value="转账">
              转账
            </option>
            <option value="刷卡">
              刷卡
            </option>
            <option value="按揭">
              按揭
            </option>
          </select>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">收款金额（元） <span class="text-danger">*</span></label>
        <input
          v-model.number="form.amount"
          type="number"
          min="0"
          placeholder="请输入收款金额"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">收款时间</label>
          <input v-model="form.paid_at" type="date" class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">收款人</label>
          <input
            v-model="form.receiver_name"
            type="text"
            placeholder="请输入收款人姓名"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>
      </div>
    </div>
  </UiAppModal>
</template>
