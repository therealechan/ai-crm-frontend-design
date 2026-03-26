<script lang="ts" setup>
import { computed } from 'vue';

/**
 * 进度条组件
 * 主要用于：
 * 1. 目标完成率展示（colorRule: 'achievement'）
 * 2. 日报提交率等完成度展示（colorRule: 'completion'）
 */
interface Props {
  /** 当前百分比数值（0~100+，超出100也能显示但进度条满格） */
  percentage: number;
  /**
   * 颜色规则：
   * - achievement（目标达成规则）: ≥100% 绿色, 60~99% 蓝色, <60% 红色
   * - completion（完成度规则）:  ≥90%  绿色, 60~89% 橙色, <60% 红色
   * - default: 始终蓝色
   */
  colorRule?: 'achievement' | 'completion' | 'default';
  /** 是否显示右侧百分比文字 */
  showText?: boolean;
  /** 进度条高度（px，转换后为 vw，但用 style 绑定以避免被 postcss 处理） */
  height?: number;
}

const props = withDefaults(defineProps<Props>(), {
  colorRule: 'default',
  showText: true,
  height: 6,
});

/** 计算实际显示的进度宽度（最大100%） */
const barWidth = computed(() => `${Math.min(props.percentage, 100)}%`);

/** 根据百分比和颜色规则计算颜色类 */
const colorClass = computed(() => {
  const pct = props.percentage;

  if (props.colorRule === 'achievement') {
    if (pct >= 100) { return 'bg-success'; }
    if (pct >= 60) { return 'bg-primary'; }
    return 'bg-danger';
  }

  if (props.colorRule === 'completion') {
    if (pct >= 90) { return 'bg-success'; }
    if (pct >= 60) { return 'bg-warning'; }
    return 'bg-danger';
  }

  return 'bg-primary';
});

/** 根据百分比和颜色规则计算文字颜色类 */
const textColorClass = computed(() => {
  const pct = props.percentage;

  if (props.colorRule === 'achievement') {
    if (pct >= 100) { return 'text-success'; }
    if (pct >= 60) { return 'text-primary'; }
    return 'text-danger';
  }

  if (props.colorRule === 'completion') {
    if (pct >= 90) { return 'text-success'; }
    if (pct >= 60) { return 'text-warning'; }
    return 'text-danger';
  }

  return 'text-primary';
});
</script>

<template>
  <div class="flex items-center gap-2">
    <!-- 进度条轨道 -->
    <div
      class="flex-1 bg-gray-100 rounded-full overflow-hidden"
      :style="{ height: `${height}px` }"
    >
      <!-- 进度条填充 -->
      <div
        class="h-full rounded-full transition-all duration-500"
        :class="[colorClass]"
        :style="{ width: barWidth }"
      ></div>
    </div>
    <!-- 百分比文字 -->
    <span
      v-if="showText"
      class="text-xs font-medium min-w-[3rem] text-right"
      :class="[textColorClass]"
    >
      {{ percentage.toFixed(1) }}%
    </span>
  </div>
</template>
