<script lang="ts" setup>
import type { CustomerStatus } from '@/types/customer';
import { ref } from 'vue';
import { CUSTOMER_STATUS_OPTIONS } from '@/types/customer';

const props = defineProps<{
  selectedCount: number;
}>();

const emit = defineEmits<{
  confirmed: [];
}>();

const visible = defineModel<boolean>({ required: true });

const SALES_OPTIONS = [
  { label: '张小明', value: 1 },
  { label: '李丽', value: 2 },
  { label: '赵倩', value: 3 },
  { label: '刘阳', value: 4 },
];

const batchType = ref<'sales' | 'status'>('sales');
const batchSalesId = ref<number | ''>('');
const batchStatus = ref<CustomerStatus | ''>('');

function open(type: 'sales' | 'status') {
  batchType.value = type;
  batchSalesId.value = '';
  batchStatus.value = '';
  visible.value = true;
}

async function handleConfirm() {
  await new Promise(r => setTimeout(r, 600));
  visible.value = false;
  emit('confirmed');
}

defineExpose({ open });
</script>

<template>
  <UiAppModal
    v-model="visible"
    :title="batchType === 'sales' ? '批量修改归属销售' : '批量修改客户状态'"
    width="440px"
    confirm-text="确认修改"
    @confirm="handleConfirm"
  >
    <div class="py-2">
      <p class="text-sm text-gray-500 mb-4">
        已选中 <span class="font-semibold text-gray-800">{{ props.selectedCount }}</span> 位客户，
        修改后将立即生效并记录操作日志。
      </p>

      <!-- 批量修改归属销售 -->
      <div v-if="batchType === 'sales'">
        <label class="block text-sm font-medium text-gray-700 mb-1.5">新归属销售</label>
        <select
          v-model="batchSalesId"
          class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
        >
          <option value="">
            请选择销售人员
          </option>
          <option v-for="s in SALES_OPTIONS" :key="s.value" :value="s.value">
            {{ s.label }}
          </option>
        </select>
      </div>

      <!-- 批量修改状态 -->
      <div v-else>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">新客户状态</label>
        <select
          v-model="batchStatus"
          class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
        >
          <option value="">
            请选择状态
          </option>
          <option
            v-for="opt in CUSTOMER_STATUS_OPTIONS"
            :key="opt.value"
            :value="opt.value"
            :disabled="opt.value === '已成交'"
          >
            {{ opt.label }}{{ opt.value === '已成交' ? '（不支持批量设置）' : '' }}
          </option>
        </select>

        <!-- 状态机规则提示 -->
        <div class="mt-3 space-y-1.5">
          <p class="text-xs text-gray-400 flex items-start gap-1.5">
            <i class="fa fa-lock text-warning mt-0.5 flex-shrink-0"></i>
            已成交客户不可修改状态，需由店长或以上角色单独操作。
          </p>
          <p class="text-xs text-gray-400 flex items-start gap-1.5">
            <i class="fa fa-info-circle text-primary mt-0.5 flex-shrink-0"></i>
            批量操作将跳过所有「已成交」状态的客户，其余客户会强制覆盖为所选状态，操作不可撤销。
          </p>
        </div>
      </div>
    </div>
  </UiAppModal>
</template>
