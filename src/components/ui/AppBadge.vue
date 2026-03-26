<script lang="ts" setup>
import { computed } from 'vue';

/**
 * 状态标签组件
 * 在整个 CRM 系统中统一展示各类状态，例如：
 * - 客户状态（潜客/意向/已成交/已流失等）
 * - 目标状态（进行中/已完成/已逾期等）
 * - 报价单状态（待审批/已审批/已驳回等）
 */
interface Props {
  /**
   * 标签类型（决定颜色风格）：
   * - default: 灰色（潜客、未填写、未完成）
   * - primary: 蓝色（意向、高意向、进行中、已审批）
   * - success: 绿色（已成交、已完成）
   * - warning: 橙色（已量尺、已报价、待审批）
   * - danger: 红色（已流失、已逾期、已驳回）
   * - purple: 紫色（已邀约）
   */
  type?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'purple';
  /** 是否使用实心风格（默认为浅色背景风格） */
  solid?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  solid: false,
});

/** 根据 type 返回对应的颜色类 */
const colorClasses = computed(() => {
  if (props.solid) {
    // 实心模式：深色背景 + 白字
    const solidMap: Record<string, string> = {
      default: 'bg-gray-500 text-white',
      primary: 'bg-primary text-white',
      success: 'bg-success text-white',
      warning: 'bg-warning text-white',
      danger: 'bg-danger text-white',
      purple: 'bg-purple text-white',
    };
    return solidMap[props.type];
  } else {
    // 浅色模式：轻色背景 + 深色文字（更柔和，适合列表中大量展示）
    const lightMap: Record<string, string> = {
      default: 'bg-gray-100 text-gray-600',
      primary: 'bg-primary/10 text-primary',
      success: 'bg-success/10 text-success',
      warning: 'bg-warning/10 text-warning',
      danger: 'bg-danger/10 text-danger',
      purple: 'bg-purple/10 text-purple',
    };
    return lightMap[props.type];
  }
});
</script>

<template>
  <span
    class="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
    :class="[
      colorClasses,
    ]"
  >
    <slot></slot>
  </span>
</template>
