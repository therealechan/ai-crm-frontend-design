<script lang="ts" setup>
import type { OrderForm } from '@/types/order';
import { STORE_OPTIONS } from '@/types/order';

defineProps<{
  modelValue: boolean;
  loading: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'submit': [];
  'quoteChange': [quoteId: number | null];
}>();

const form = defineModel<OrderForm>('form', { required: true });

const APPROVED_QUOTES = [
  { id: 4, quote_no: 'BJ20260303004', customer_name: '王先生', store_id: '1', store_name: '崂山旗舰店', sales_name: '张小明', total_amount: 156000 },
  { id: 8, quote_no: 'BJ20260310008', customer_name: '陈女士', store_id: '2', store_name: '黄岛直营店', sales_name: '李丽', total_amount: 98000 },
];

function onQuoteChange(quoteId: number | null) {
  if (!quoteId) {
    emit('quoteChange', null);
    return;
  }
  emit('quoteChange', quoteId);
}
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    title="生成订单"
    width="680px"
    confirm-text="确认创建"
    :confirm-loading="loading"
    @update:model-value="emit('update:modelValue', $event)"
    @confirm="emit('submit')"
  >
    <div class="space-y-5">
      <!-- 关联报价单 -->
      <div class="p-4 bg-blue-50 rounded-xl">
        <p class="text-xs text-primary font-medium mb-2.5">
          <i class="fa fa-link mr-1"></i>关联已审批报价单（可选，选择后自动填入客户信息）
        </p>
        <select
          v-model="form.quote_id"
          class="w-full border border-blue-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary bg-white"
          @change="onQuoteChange(form.quote_id)"
        >
          <option :value="null">
            不关联报价单（手动填写）
          </option>
          <option v-for="q in APPROVED_QUOTES" :key="q.id" :value="q.id">
            {{ q.quote_no }} · {{ q.customer_name }} · ¥{{ q.total_amount.toLocaleString() }}
          </option>
        </select>
      </div>

      <!-- 客户 & 门店 & 签单人 -->
      <div class="grid grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            客户姓名 <span class="text-danger">*</span>
          </label>
          <input
            v-model="form.customer_name"
            type="text"
            placeholder="请输入客户姓名"
            :readonly="!!form.quote_id"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
            :class="form.quote_id ? 'bg-gray-50 text-gray-500' : 'bg-white'"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            所属门店 <span class="text-danger">*</span>
          </label>
          <select
            v-model="form.store_id"
            :disabled="!!form.quote_id"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
            :class="form.quote_id ? 'bg-gray-50 text-gray-500' : 'bg-white'"
          >
            <option value="">
              请选择门店
            </option>
            <option v-for="s in STORE_OPTIONS" :key="s.value" :value="s.value">
              {{ s.label }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">签单人</label>
          <input
            v-model="form.sales_name"
            type="text"
            placeholder="请输入签单人"
            :readonly="!!form.quote_id"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
            :class="form.quote_id ? 'bg-gray-50 text-gray-500' : 'bg-white'"
          />
        </div>
      </div>

      <!-- 金额 -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            订单金额（元） <span class="text-danger">*</span>
          </label>
          <input
            v-model.number="form.total_amount"
            type="number"
            min="0"
            placeholder="请输入订单金额"
            :readonly="!!form.quote_id"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
            :class="form.quote_id ? 'bg-gray-50 text-gray-500' : 'bg-white'"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">定金金额（元）</label>
          <input
            v-model.number="form.deposit_amount"
            type="number"
            min="0"
            placeholder="请输入定金金额（可选）"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary bg-white"
          />
        </div>
      </div>

      <!-- 时间 -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            签单时间 <span class="text-danger">*</span>
          </label>
          <input
            v-model="form.signed_at"
            type="date"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary bg-white"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">预计交付时间</label>
          <input
            v-model="form.expected_delivery"
            type="date"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary bg-white"
          />
        </div>
      </div>

      <!-- 备注 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
        <textarea
          v-model="form.remark"
          rows="2"
          placeholder="可填写签单备注、特殊约定等（可选）"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none bg-white"
        ></textarea>
      </div>
    </div>
  </UiAppModal>
</template>
