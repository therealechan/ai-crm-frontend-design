<script lang="ts" setup>
import type { OrderListItem, OrderStatus } from '@/types/order';
import { ORDER_STATUS_CONFIG } from '@/types/order';

defineProps<{
  row: OrderListItem;
  editingRowId: number | null;
  inlineLoading: boolean;
}>();

const emit = defineEmits<{
  toggle: [order: OrderListItem, event: MouseEvent];
  select: [order: OrderListItem, target: OrderStatus];
  close: [];
}>();

const ORDER_STATUS_FLOW: OrderStatus[] = ['已签单', '生产中', '发货/备料', '安装中', '已完工', '售后期'];
</script>

<template>
  <div class="relative inline-block" @click.stop>
    <!-- 状态标签（可点击触发浮层） -->
    <button
      class="group flex items-center gap-1 cursor-pointer rounded transition-opacity hover:opacity-80"
      title="点击快速修改状态"
      @click="emit('toggle', row, $event)"
    >
      <UiAppBadge :type="ORDER_STATUS_CONFIG[row.status as OrderStatus].type">
        {{ row.status }}
      </UiAppBadge>
      <i class="fa fa-pencil text-gray-300 text-xs opacity-0 group-hover:opacity-100 transition-opacity"></i>
    </button>

    <!-- 快捷编辑浮层 -->
    <Transition name="popup">
      <div
        v-if="editingRowId === row.id"
        class="absolute left-0 top-full mt-1.5 z-50 bg-white rounded-xl shadow-xl border border-gray-100 p-3 min-w-[180px]"
        @click.stop
      >
        <p class="text-xs text-gray-400 mb-2 font-medium">
          选择新状态
          <span class="text-gray-300 ml-1">（当前：{{ row.status }}）</span>
        </p>
        <div class="flex flex-col gap-1">
          <button
            v-for="status in ORDER_STATUS_FLOW"
            :key="status"
            class="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left w-full transition-colors"
            :class="[
              status === row.status
                ? 'bg-gray-50 pointer-events-none'
                : inlineLoading ? 'opacity-50 pointer-events-none' : 'hover:bg-gray-50 cursor-pointer',
            ]"
            @click.stop="emit('select', row, status as OrderStatus)"
          >
            <UiAppBadge :type="ORDER_STATUS_CONFIG[status as OrderStatus].type" class="pointer-events-none">
              {{ status }}
            </UiAppBadge>
            <i v-if="status === row.status" class="fa fa-check text-gray-400 text-xs"></i>
            <i v-else-if="inlineLoading" class="fa fa-spinner fa-spin text-gray-300 text-xs"></i>
          </button>
        </div>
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
