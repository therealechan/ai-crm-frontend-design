<script lang="ts" setup generic="T extends Record<string, any>">
import { computed, ref, watch } from 'vue';

/**
 * 通用数据表格组件
 * 适用于 CRM 系统所有列表页：客户列表、订单列表、日报列表等
 *
 * 核心特性：
 * - 支持自定义列渲染（通过 scoped slot：#列key="{ row, index }"）
 * - 支持复选框批量选择（selectable）
 * - 支持加载状态覆盖层
 * - 支持空数据状态
 * - 固定表头（内容滚动）
 *
 * 用法示例：
 * <AppTable :columns="columns" :data="customers" :loading="loading" selectable v-model:selected-keys="selectedKeys">
 *   <template #customer_status="{ row }">
 *     <AppBadge :type="getStatusType(row.customer_status)">{{ row.customer_status }}</AppBadge>
 *   </template>
 *   <template #actions="{ row }">
 *     <AppButton variant="link" @click="view(row)">查看</AppButton>
 *   </template>
 * </AppTable>
 */

export interface TableColumn {
  /** 列唯一标识（对应 data 中的字段名，也是 slot 名称） */
  key: string;
  /** 表头显示文字 */
  title: string;
  /** 列宽（CSS 值，如 '120px'） */
  width?: string;
  /** 内容对齐方式 */
  align?: 'left' | 'center' | 'right';
  /** 是否固定到右侧（通常用于操作列） */
  fixed?: 'right';
  /** 是否支持排序 */
  sortable?: boolean;
}

interface Props {
  /** 列配置 */
  columns: TableColumn[];
  /** 数据列表 */
  data: T[];
  /** 每行数据的唯一标识字段名 */
  rowKey?: string;
  /** 是否加载中 */
  loading?: boolean;
  /** 是否开启复选框批量选择 */
  selectable?: boolean;
  /** 已选中行的 key 集合（配合 v-model:selectedKeys 使用） */
  selectedKeys?: (string | number)[];
  /** 空数据提示文字 */
  emptyText?: string;
  /** 当前排序字段 */
  sortKey?: string;
  /** 当前排序方向 */
  sortOrder?: 'asc' | 'desc' | null;
}

const props = withDefaults(defineProps<Props>(), {
  rowKey: 'id',
  loading: false,
  selectable: false,
  selectedKeys: () => [],
  emptyText: '暂无数据',
  sortKey: '',
  sortOrder: null,
});

const emit = defineEmits<{
  'update:selectedKeys': [keys: (string | number)[]];
  'rowClick': [row: T, index: number];
  'sort': [key: string, order: 'asc' | 'desc' | null];
}>();

/** 内部维护选中 Set，提高查找性能 */
const selectedSet = ref(new Set<string | number>(props.selectedKeys));

watch(() => props.selectedKeys, (newKeys) => {
  selectedSet.value = new Set(newKeys);
});

/** 全选状态：全部选中 = true，全部未选 = false，部分选中 = 'indeterminate' */
const selectAllState = computed(() => {
  if (props.data.length === 0) { return false; }
  const allKeys = props.data.map(row => row[props.rowKey!]);
  const selectedCount = allKeys.filter(k => selectedSet.value.has(k)).length;
  if (selectedCount === 0) { return false; }
  if (selectedCount === allKeys.length) { return true; }
  return 'indeterminate';
});

function toggleRow(row: T) {
  const key = row[props.rowKey!];
  const newSet = new Set(selectedSet.value);
  if (newSet.has(key)) {
    newSet.delete(key);
  } else {
    newSet.add(key);
  }
  selectedSet.value = newSet;
  emit('update:selectedKeys', [...newSet]);
}

function toggleAll() {
  if (selectAllState.value === true) {
    // 已全选 → 取消全选
    selectedSet.value = new Set();
    emit('update:selectedKeys', []);
  } else {
    // 未全选 → 全选当前页
    const allKeys = props.data.map(row => row[props.rowKey!]);
    selectedSet.value = new Set(allKeys);
    emit('update:selectedKeys', allKeys);
  }
}

function handleSort(col: TableColumn) {
  if (!col.sortable) { return; }
  let newOrder: 'asc' | 'desc' | null;
  if (props.sortKey !== col.key) {
    newOrder = 'asc';
  } else if (props.sortOrder === 'asc') {
    newOrder = 'desc';
  } else {
    newOrder = null;
  }
  emit('sort', col.key, newOrder);
}

function getAlignment(align?: string): string {
  const map: Record<string, string> = {
    center: 'text-center',
    right: 'text-right',
    left: 'text-left',
  };
  return map[align ?? 'left'] ?? 'text-left';
}
</script>

<template>
  <div class="relative overflow-hidden">
    <!-- 加载覆盖层 -->
    <UiAppLoading :loading="loading" overlay />

    <!-- 表格横向可滚动容器 -->
    <div class="overflow-x-auto">
      <table class="w-full min-w-full text-sm">
        <!-- 表头 -->
        <thead>
          <tr class="border-b border-gray-100 bg-gray-50">
            <!-- 复选框列 -->
            <th
              v-if="selectable"
              class="w-10 px-4 py-3 text-left"
            >
              <input
                type="checkbox"
                :checked="selectAllState === true"
                :indeterminate="selectAllState === 'indeterminate'"
                class="size-4 rounded border-gray-300 text-primary cursor-pointer accent-primary"
                @change="toggleAll"
              />
            </th>
            <!-- 数据列表头 -->
            <th
              v-for="col in columns"
              :key="col.key"
              class="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
              :class="[
                getAlignment(col.align),
                col.fixed === 'right' ? 'sticky right-0 bg-gray-50 shadow-[-4px_0_8px_rgba(0,0,0,0.04)]' : '',
                col.sortable ? 'cursor-pointer select-none hover:text-gray-700' : '',
              ]"
              :style="col.width ? { width: col.width, minWidth: col.width } : {}"
              @click="handleSort(col)"
            >
              <span class="inline-flex items-center gap-1">
                {{ col.title }}
                <span v-if="col.sortable" class="inline-flex flex-col items-center justify-center ml-1 gap-[1px]">
                  <svg viewBox="0 0 12 8" class="w-3 h-2 transition-colors" :class="sortKey === col.key && sortOrder === 'asc' ? 'text-primary' : 'text-gray-300'">
                    <path
                      d="M2 6L6 2l4 4"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <svg viewBox="0 0 12 8" class="w-3 h-2 transition-colors" :class="sortKey === col.key && sortOrder === 'desc' ? 'text-primary' : 'text-gray-300'">
                    <path
                      d="M2 2l4 4 4-4"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </span>
              </span>
            </th>
          </tr>
        </thead>

        <!-- 表体 -->
        <tbody class="divide-y divide-gray-50">
          <template v-if="data.length > 0">
            <tr
              v-for="(row, rowIndex) in data"
              :key="row[rowKey]"
              class="hover:bg-gray-50/70 transition-colors duration-100 cursor-pointer"
              @click="emit('rowClick', row, rowIndex)"
            >
              <!-- 复选框单元格 -->
              <td
                v-if="selectable"
                class="px-4 py-3.5"
                @click.stop
              >
                <input
                  type="checkbox"
                  :checked="selectedSet.has(row[rowKey])"
                  class="size-4 rounded border-gray-300 cursor-pointer accent-primary"
                  @change="toggleRow(row)"
                />
              </td>
              <!-- 数据单元格 -->
              <td
                v-for="col in columns"
                :key="col.key"
                class="px-4 py-3.5 text-gray-700"
                :class="[
                  getAlignment(col.align),
                  col.fixed === 'right' ? 'sticky right-0 bg-white shadow-[-4px_0_8px_rgba(0,0,0,0.04)]' : '',
                ]"
              >
                <!-- 优先使用具名 slot 进行自定义渲染，否则直接显示字段值 -->
                <slot :name="col.key" :row="row" :index="rowIndex">
                  <span>{{ row[col.key] ?? '—' }}</span>
                </slot>
              </td>
            </tr>
          </template>

          <!-- 空数据状态 -->
          <tr v-else-if="!loading">
            <td
              :colspan="selectable ? columns.length + 1 : columns.length"
              class="px-4 py-2"
            >
              <UiAppEmpty :description="emptyText" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
