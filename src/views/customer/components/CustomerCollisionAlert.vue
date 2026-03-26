<script lang="ts" setup>
import type { CustomerListItem, CustomerStatus } from '@/types/customer';
import { ref } from 'vue';
import { CUSTOMER_STATUS_CONFIG } from '@/types/customer';

interface CollisionGroup {
  phone: string;
  customers: CustomerListItem[];
}

defineProps<{
  groups: CollisionGroup[];
}>();

const emit = defineEmits<{
  viewDetail: [customer: CustomerListItem];
}>();

const showSection = ref(true);

function getStatusType(status: CustomerStatus) {
  return CUSTOMER_STATUS_CONFIG[status]?.type ?? 'default';
}

defineExpose({ showSection });
</script>

<template>
  <!-- 收起状态按钮 -->
  <div
    v-if="groups.length > 0 && !showSection"
    class="mb-4"
  >
    <button
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warning/10 text-warning text-xs font-medium hover:bg-warning/20 transition-colors cursor-pointer"
      @click="showSection = true"
    >
      <i class="fa fa-exclamation-triangle text-[10px]"></i>
      撞单提醒（{{ groups.length }} 组）
      <i class="fa fa-angle-down ml-0.5"></i>
    </button>
  </div>

  <!-- 展开的撞单提醒模块 -->
  <div
    v-if="groups.length > 0 && showSection"
    class="mb-4 bg-white rounded-xl border border-warning/30 shadow-sm overflow-hidden"
  >
    <!-- 标题栏 -->
    <div class="flex items-center justify-between px-5 py-3 bg-warning/5 border-b border-warning/20">
      <div class="flex items-center gap-2">
        <i class="fa fa-exclamation-triangle text-warning"></i>
        <h3 class="text-sm font-semibold text-gray-800">
          撞单提醒
        </h3>
        <span class="text-xs text-gray-400">
          发现 {{ groups.length }} 组手机号重复客户，分属不同销售，请核实处理
        </span>
      </div>
      <button
        class="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer text-xs flex items-center gap-1"
        @click="showSection = false"
      >
        <i class="fa fa-times"></i>
        关闭
      </button>
    </div>

    <!-- 撞单分组列表 -->
    <div class="p-4 space-y-3">
      <div
        v-for="(group, idx) in groups"
        :key="group.phone"
        class="border border-gray-100 rounded-lg overflow-hidden"
      >
        <div class="px-3 py-2 bg-gray-50 text-xs font-medium text-gray-500 flex items-center gap-2">
          <span class="w-5 h-5 rounded-full bg-warning/10 text-warning text-[10px] flex items-center justify-center font-bold shrink-0">
            {{ idx + 1 }}
          </span>
          手机号：{{ group.customers[0]?.customer_phone }}
          <span class="text-gray-300">·</span>
          <span class="text-warning">{{ group.customers.length }} 位客户重复</span>
        </div>
        <div class="divide-y divide-gray-50">
          <div
            v-for="c in group.customers"
            :key="c.id"
            class="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50/50 transition-colors"
          >
            <div class="flex items-center gap-4">
              <button
                class="text-sm font-medium text-gray-800 hover:text-primary transition-colors cursor-pointer"
                @click="emit('viewDetail', c)"
              >
                {{ c.customer_name }}
              </button>
              <span class="text-xs text-gray-400">
                归属销售：{{ c.sales_name }}
              </span>
              <span class="text-xs text-gray-400">
                {{ c.store_name }}
              </span>
            </div>
            <UiAppBadge :type="getStatusType(c.customer_status)">
              {{ c.customer_status }}
            </UiAppBadge>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
