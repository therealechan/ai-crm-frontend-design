<script lang="ts" setup>
import { computed } from 'vue';

/**
 * 分页控件
 * 根据 PRD-02 客户管理规格设计：
 * - 每页显示条数：默认 10 条，可选 20/50/100
 * - 显示信息：共 X 条，当前第 X/X 页
 * - 翻页：上一页 / 页码（最多5个） / 下一页
 *
 * 用法示例：
 * <AppPagination
 *   :total="total"
 *   v-model:current="page"
 *   v-model:page-size="pageSize"
 * />
 */
interface Props {
  /** 数据总条数 */
  total: number;
  /** 当前页码（从1开始） */
  current: number;
  /** 每页条数 */
  pageSize: number;
  /** 可选的每页条数列表 */
  pageSizes?: number[];
  /** 是否显示每页条数切换 */
  showSizeChanger?: boolean;
  /** 是否显示总条数信息 */
  showTotal?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  pageSizes: () => [10, 20, 50, 100],
  showSizeChanger: true,
  showTotal: true,
});

const emit = defineEmits<{
  'update:current': [page: number];
  'update:pageSize': [size: number];
  'change': [page: number, pageSize: number];
}>();

/** 总页数 */
const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));

/** 根据当前页和总页数，计算要显示的页码列表（最多5个，含省略号逻辑） */
const pageNumbers = computed(() => {
  const total = totalPages.value;
  const current = props.current;
  const pages: (number | '...')[] = [];

  if (total <= 7) {
    // 总页数少则全显示
    for (let i = 1; i <= total; i++) { pages.push(i); }
  } else {
    pages.push(1);
    if (current > 3) { pages.push('...'); }

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i++) { pages.push(i); }

    if (current < total - 2) { pages.push('...'); }
    pages.push(total);
  }

  return pages;
});

function goTo(page: number) {
  if (page < 1 || page > totalPages.value || page === props.current) { return; }
  emit('update:current', page);
  emit('change', page, props.pageSize);
}

function changePageSize(e: Event) {
  const size = Number((e.target as HTMLSelectElement).value);
  emit('update:pageSize', size);
  // 切换每页条数后回到第一页，避免当前页超出范围
  emit('update:current', 1);
  emit('change', 1, size);
}
</script>

<template>
  <div class="flex items-center justify-between flex-wrap gap-3 px-1 py-2">
    <!-- 左侧：总条数信息 + 每页条数切换 -->
    <div class="flex items-center gap-4 text-sm text-gray-500">
      <span v-if="showTotal">
        共 <span class="font-medium text-gray-700">{{ total }}</span> 条记录，
        当前第 <span class="font-medium text-gray-700">{{ current }}</span> / {{ totalPages }} 页
      </span>

      <div v-if="showSizeChanger" class="flex items-center gap-1.5">
        <span>每页</span>
        <select
          :value="pageSize"
          class="h-7 px-2 text-sm border border-gray-200 rounded-md bg-white text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          @change="changePageSize"
        >
          <option
            v-for="size in pageSizes"
            :key="size"
            :value="size"
          >
            {{ size }} 条
          </option>
        </select>
      </div>
    </div>

    <!-- 右侧：翻页按钮 -->
    <div class="flex items-center gap-1">
      <!-- 上一页按钮 -->
      <button
        :disabled="current <= 1"
        class="flex items-center justify-center size-8 rounded-lg text-sm border transition-colors"
        :class="[
          current <= 1
            ? 'text-gray-300 border-gray-100 cursor-not-allowed'
            : 'text-gray-600 border-gray-200 hover:border-primary hover:text-primary cursor-pointer',
        ]"
        @click="goTo(current - 1)"
      >
        <svg
          class="size-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <!-- 页码按钮 -->
      <template v-for="(page, i) in pageNumbers" :key="i">
        <button
          v-if="page !== '...'"
          class="flex items-center justify-center size-8 rounded-lg text-sm border transition-colors cursor-pointer"
          :class="[
            page === current
              ? 'bg-primary text-white border-primary font-medium'
              : 'text-gray-600 border-gray-200 hover:border-primary hover:text-primary',
          ]"
          @click="goTo(page as number)"
        >
          {{ page }}
        </button>
        <!-- 省略号 -->
        <span
          v-else
          class="flex items-center justify-center size-8 text-gray-400 text-sm"
        >
          ···
        </span>
      </template>

      <!-- 下一页按钮 -->
      <button
        :disabled="current >= totalPages"
        class="flex items-center justify-center size-8 rounded-lg text-sm border transition-colors"
        :class="[
          current >= totalPages
            ? 'text-gray-300 border-gray-100 cursor-not-allowed'
            : 'text-gray-600 border-gray-200 hover:border-primary hover:text-primary cursor-pointer',
        ]"
        @click="goTo(current + 1)"
      >
        <svg
          class="size-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>
    </div>
  </div>
</template>
