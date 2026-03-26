<script lang="ts" setup>
import { reactive, watch } from 'vue';

/**
 * 通用筛选栏组件
 * 根据 PRD 各模块筛选区规格设计，支持以下控件类型：
 * - input: 文本输入框（关键词搜索）
 * - select: 单选下拉（门店、状态、周期等）
 * - date: 单日期选择
 * - date-range: 日期区间选择（开始日期 + 结束日期）
 *
 * 用法示例：
 * const filters = [
 *   { key: 'keyword', label: '关键词', type: 'input', placeholder: '输入客户姓名/手机号' },
 *   { key: 'status', label: '客户状态', type: 'select', options: statusOptions },
 *   { key: 'dateRange', label: '日期范围', type: 'date-range' },
 * ]
 * <SearchFilter v-model="filterValues" :filters="filters" @search="handleSearch" @reset="handleReset" />
 */

export interface FilterOption {
  label: string;
  value: string | number | boolean;
}

export interface FilterItem {
  /** 表单字段的 key，对应 modelValue 中的属性名 */
  key: string;
  /** 字段标签文字 */
  label: string;
  /** 控件类型 */
  type: 'input' | 'select' | 'date' | 'date-range';
  /** select 类型的选项列表 */
  options?: FilterOption[];
  /** 输入框占位文字 */
  placeholder?: string;
  /** 是否禁用（如：店长不可修改所属门店） */
  disabled?: boolean;
  /**
   * 日期区间时，startKey 和 endKey 分别对应 modelValue 中的两个 key
   * 如果不传，默认用 key + 'Start' 和 key + 'End'
   */
  startKey?: string;
  endKey?: string;
}

interface Props {
  /** 当前筛选值（配合 v-model 使用） */
  modelValue: Record<string, any>;
  /** 筛选项配置列表 */
  filters: FilterItem[];
  /** 是否显示"刷新列表"按钮 */
  showRefresh?: boolean;
  /** 是否展开/折叠（用于筛选项较多时的折叠功能，暂未启用） */
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showRefresh: false,
  loading: false,
});

const emit = defineEmits<{
  'update:modelValue': [val: Record<string, any>];
  'search': [];
  'reset': [];
  'refresh': [];
}>();

/** 内部维护表单数据，不直接修改父组件的 modelValue */
const form = reactive<Record<string, any>>({ ...props.modelValue });

watch(() => props.modelValue, (newVal) => {
  Object.assign(form, newVal);
}, { deep: true });

function updateField(key: string, value: any) {
  form[key] = value;
  emit('update:modelValue', { ...form });
}

/** 点击「筛选」按钮 */
function handleSearch() {
  emit('update:modelValue', { ...form });
  emit('search');
}

/** 点击「重置」按钮：清空所有字段，重置回初始空值 */
function handleReset() {
  for (const filter of props.filters) {
    if (filter.type === 'date-range') {
      form[filter.startKey ?? `${filter.key}Start`] = '';
      form[filter.endKey ?? `${filter.key}End`] = '';
    } else {
      form[filter.key] = '';
    }
  }
  emit('update:modelValue', { ...form });
  emit('reset');
}

/** 获取日期区间的 startKey */
function getStartKey(filter: FilterItem): string {
  return filter.startKey ?? `${filter.key}Start`;
}

/** 获取日期区间的 endKey */
function getEndKey(filter: FilterItem): string {
  return filter.endKey ?? `${filter.key}End`;
}

/** 通用 input class */
const inputClass = 'h-9 px-3 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed';
</script>

<template>
  <div class="bg-white rounded-xl border border-gray-100 p-4 mb-4">
    <div class="flex flex-wrap items-end gap-3">
      <!-- 动态渲染各筛选项 -->
      <div
        v-for="filter in filters"
        :key="filter.key"
        class="flex flex-col gap-1"
      >
        <label class="text-xs font-medium text-gray-500">{{ filter.label }}</label>

        <!-- 文本输入框 -->
        <input
          v-if="filter.type === 'input'"
          :value="form[filter.key] ?? ''"
          :placeholder="filter.placeholder ?? `请输入${filter.label}`"
          :disabled="filter.disabled"
          type="text"
          class="min-w-[180px]"
          :class="[inputClass]"
          @input="updateField(filter.key, ($event.target as HTMLInputElement).value)"
          @keyup.enter="handleSearch"
        />

        <!-- 下拉选择框 -->
        <select
          v-else-if="filter.type === 'select'"
          :value="form[filter.key] ?? ''"
          :disabled="filter.disabled"
          class="min-w-[140px] pr-8 appearance-none cursor-pointer"
          :class="[inputClass]"
          @change="updateField(filter.key, ($event.target as HTMLSelectElement).value)"
        >
          <option value="">
            全部{{ filter.label }}
          </option>
          <option
            v-for="opt in filter.options"
            :key="String(opt.value)"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>

        <!-- 单日期 -->
        <input
          v-else-if="filter.type === 'date'"
          :value="form[filter.key] ?? ''"
          :disabled="filter.disabled"
          type="date"
          class="min-w-[160px]"
          :class="[inputClass]"
          @change="updateField(filter.key, ($event.target as HTMLInputElement).value)"
        />

        <!-- 日期区间：开始日期 ~ 结束日期 -->
        <div
          v-else-if="filter.type === 'date-range'"
          class="flex items-center gap-1.5"
        >
          <input
            :value="form[getStartKey(filter)] ?? ''"
            type="date"
            class="w-[148px]"
            :class="[inputClass]"
            @change="updateField(getStartKey(filter), ($event.target as HTMLInputElement).value)"
          />
          <span class="text-gray-400 text-sm">至</span>
          <input
            :value="form[getEndKey(filter)] ?? ''"
            type="date"
            class="w-[148px]"
            :class="[inputClass]"
            @change="updateField(getEndKey(filter), ($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>

      <!-- 操作按钮区 -->
      <div class="flex items-center gap-2 ml-auto">
        <!-- 自定义额外操作（如：流失预警快捷按钮） -->
        <slot name="extra"></slot>

        <UiAppButton variant="default" @click="handleReset">
          重置
        </UiAppButton>
        <UiAppButton variant="primary" :loading="loading" @click="handleSearch">
          <svg
            class="size-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          筛选
        </UiAppButton>
        <UiAppButton v-if="showRefresh" variant="default" @click="$emit('refresh')">
          <svg
            class="size-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          刷新列表
        </UiAppButton>
      </div>
    </div>
  </div>
</template>
