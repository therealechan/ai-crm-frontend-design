<script lang="ts" setup>
/**
 * 选项卡组件
 * 用于页面内多子模块切换，例如：
 * - 目标与运营管理（目标管理 / 运营流水 / 运营看板）
 * - 产品与订单管理（产品库 / 报价单 / 订单管理）
 * - 知识库与话术库（知识库 / 话术库 / 提示词库）
 *
 * 用法示例：
 * <AppTabs v-model="activeTab" :tabs="tabs" />
 * const tabs = [
 *   { key: 'target', label: '目标管理' },
 *   { key: 'daily', label: '运营流水' },
 *   { key: 'stats', label: '运营看板' },
 * ]
 */

export interface TabItem {
  /** 唯一标识符，作为 v-model 的值 */
  key: string;
  /** 显示文字 */
  label: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 角标数字（如：待处理数量） */
  badge?: number;
}

interface Props {
  /** 当前激活的 tab key（配合 v-model 使用） */
  modelValue: string;
  /** tab 列表配置 */
  tabs: TabItem[];
  /** 样式类型：line=下划线风格（默认）, card=卡片风格 */
  type?: 'line' | 'card';
}

withDefaults(defineProps<Props>(), {
  type: 'line',
});

const emit = defineEmits<{
  'update:modelValue': [key: string];
  'change': [key: string];
}>();

function selectTab(tab: TabItem) {
  if (tab.disabled) { return; }
  emit('update:modelValue', tab.key);
  emit('change', tab.key);
}
</script>

<template>
  <!-- 下划线风格（常用于页面主导航） -->
  <div
    v-if="type === 'line'"
    class="flex items-center border-b border-gray-200"
  >
    <button
      v-for="tab in tabs"
      :key="tab.key"
      :disabled="tab.disabled"
      class="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      :class="[
        modelValue === tab.key
          ? 'text-primary'
          : 'text-gray-500 hover:text-gray-700',
      ]"
      @click="selectTab(tab)"
    >
      {{ tab.label }}
      <!-- 角标 -->
      <span
        v-if="tab.badge && tab.badge > 0"
        class="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold rounded-full bg-danger text-white"
      >
        {{ tab.badge > 99 ? '99+' : tab.badge }}
      </span>
      <!-- 激活状态下划线 -->
      <span
        v-if="modelValue === tab.key"
        class="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"
      ></span>
    </button>
  </div>

  <!-- 卡片风格（常用于次级导航，背景色区分） -->
  <div
    v-else-if="type === 'card'"
    class="flex items-center gap-1 p-1 bg-gray-100 rounded-xl w-fit"
  >
    <button
      v-for="tab in tabs"
      :key="tab.key"
      :disabled="tab.disabled"
      class="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      :class="[
        modelValue === tab.key
          ? 'bg-white text-gray-900 shadow-sm'
          : 'text-gray-500 hover:text-gray-700',
      ]"
      @click="selectTab(tab)"
    >
      {{ tab.label }}
      <span
        v-if="tab.badge && tab.badge > 0"
        class="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold rounded-full bg-danger text-white"
      >
        {{ tab.badge > 99 ? '99+' : tab.badge }}
      </span>
    </button>
  </div>
</template>
