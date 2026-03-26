<script lang="ts" setup>
/**
 * 客户模块通用分区卡片
 * 统一封装白色卡片容器 + 左色条标题 + 可选右侧操作区
 *
 * 用法示例：
 * <CustomerSectionCard title="基础信息" color="primary">
 *   <template #header-right>
 *     <button>配置字段 →</button>
 *   </template>
 *   <!-- 卡片内容 -->
 * </CustomerSectionCard>
 */

interface Props {
  /** 分区标题文字 */
  title: string;
  /** 左侧色条颜色，对应 Tailwind 主题色 */
  color?: 'primary' | 'warning' | 'success' | 'purple';
}

withDefaults(defineProps<Props>(), {
  color: 'primary',
});

const colorMap: Record<string, string> = {
  primary: 'bg-primary',
  warning: 'bg-warning',
  success: 'bg-success',
  purple: 'bg-purple',
};
</script>

<template>
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
    <!-- 卡片头 -->
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-semibold text-gray-700 flex items-center gap-2">
        <span class="w-1 h-4 rounded-full inline-block" :class="colorMap[color]"></span>
        {{ title }}
      </h3>
      <!-- 右侧可选操作区（传入则显示） -->
      <div v-if="$slots['header-right']">
        <slot name="header-right"></slot>
      </div>
    </div>
    <!-- 卡片主体内容 -->
    <slot></slot>
  </div>
</template>
