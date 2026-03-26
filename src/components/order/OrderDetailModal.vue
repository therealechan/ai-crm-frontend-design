<script lang="ts" setup>
import type { OrderDetail } from '@/types/order';
import { ORDER_STATUS_CONFIG } from '@/types/order';

defineProps<{
  modelValue: boolean;
  detailData: OrderDetail | null;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

function formatAmount(amount: number) {
  return `${amount.toLocaleString('zh-CN')}元`;
}

function close() {
  emit('update:modelValue', false);
}
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    :title="`订单详情 · ${detailData?.order_no ?? ''}`"
    width="700px"
    confirm-text="关闭"
    cancel-text=""
    @update:model-value="emit('update:modelValue', $event)"
    @confirm="close"
  >
    <div v-if="detailData" class="space-y-4">
      <div class="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-xl text-sm">
        <div><span class="text-gray-400">订单编号：</span><span class="font-medium text-gray-700">{{ detailData.order_no }}</span></div>
        <div>
          <span class="text-gray-400">关联报价单：</span><button class="text-primary hover:underline">
            {{ detailData.quote_no }}
          </button>
        </div>
        <div><span class="text-gray-400">客户姓名：</span><span class="font-medium">{{ detailData.customer_name }}</span></div>
        <div><span class="text-gray-400">所属门店：</span><span>{{ detailData.store_name }}</span></div>
        <div><span class="text-gray-400">签单人：</span><span>{{ detailData.sales_name }}</span></div>
        <div>
          <span class="text-gray-400">订单状态：</span>
          <UiAppBadge :type="ORDER_STATUS_CONFIG[detailData.status].type">
            {{ detailData.status }}
          </UiAppBadge>
        </div>
        <div><span class="text-gray-400">订单金额：</span><span class="font-medium text-gray-700">{{ formatAmount(detailData.total_amount) }}</span></div>
        <div><span class="text-gray-400">已收款：</span><span class="font-medium text-success">{{ formatAmount(detailData.received_amount) }}</span></div>
        <div><span class="text-gray-400">签单时间：</span><span>{{ detailData.signed_at }}</span></div>
        <div><span class="text-gray-400">预计交付：</span><span>{{ detailData.expected_delivery }}</span></div>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-gray-700 mb-3">
          收款记录
        </h4>
        <div v-if="detailData.payment_records.length > 0" class="space-y-2">
          <div
            v-for="record in detailData.payment_records"
            :key="record.id"
            class="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
          >
            <div class="flex items-center gap-3">
              <UiAppBadge type="primary">
                {{ record.type }}
              </UiAppBadge>
              <span class="text-sm text-gray-500">{{ record.paid_at }}</span>
              <span class="text-sm text-gray-500">{{ record.method }}</span>
              <span class="text-sm text-gray-400">{{ record.receiver_name }} 收款</span>
            </div>
            <span class="font-semibold text-gray-700">{{ formatAmount(record.amount) }}</span>
          </div>
        </div>
        <UiAppEmpty v-else description="暂无收款记录" />
      </div>

      <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
        <span class="text-gray-500">待收款</span>
        <span class="font-semibold text-danger text-base">
          {{ formatAmount(detailData.total_amount - detailData.received_amount) }}
        </span>
      </div>

      <!-- 状态变更记录 -->
      <div>
        <h4 class="text-sm font-semibold text-gray-700 mb-3">
          状态变更记录
        </h4>
        <div v-if="detailData.status_records.length > 0" class="relative pl-4">
          <!-- 竖线 -->
          <div class="absolute left-[7px] top-2 bottom-2 w-px bg-gray-200"></div>
          <div class="space-y-3">
            <div
              v-for="(record, index) in detailData.status_records"
              :key="record.id"
              class="relative flex items-start gap-3"
            >
              <!-- 圆点 -->
              <div
                class="absolute -left-4 mt-1 w-3.5 h-3.5 rounded-full border-2 border-white flex-shrink-0 flex items-center justify-center"
                :class="index === 0 ? 'bg-primary' : 'bg-gray-300'"
              ></div>
              <div class="flex-1 min-w-0 pb-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <!-- 目标状态 -->
                  <UiAppBadge :type="ORDER_STATUS_CONFIG[record.to_status].type">
                    {{ record.to_status }}
                  </UiAppBadge>
                  <!-- 箭头 + 来源状态 -->
                  <template v-if="record.from_status">
                    <i class="fa fa-long-arrow-left text-gray-300 text-xs"></i>
                    <span class="text-xs text-gray-400">{{ record.from_status }}</span>
                  </template>
                  <span v-else class="text-xs text-gray-400">（创建订单）</span>
                </div>
                <div class="flex items-center gap-2 mt-0.5">
                  <span class="text-xs text-gray-400">{{ record.operated_at }}</span>
                  <span class="text-xs text-gray-300">·</span>
                  <span class="text-xs text-gray-400">{{ record.operator_name }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <UiAppEmpty v-else description="暂无状态变更记录" />
      </div>
    </div>
  </UiAppModal>
</template>
