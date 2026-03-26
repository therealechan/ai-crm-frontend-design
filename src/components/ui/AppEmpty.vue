<script lang="ts" setup>
/**
 * 空状态组件
 * 当列表/表格没有数据时展示，避免用户看到空白区域感到困惑
 */
interface Props {
  /** 提示文字（默认：暂无数据） */
  description?: string;
  /** 图标类型：'data'=无数据, 'search'=搜索无结果, 'error'=加载失败 */
  iconType?: 'data' | 'search' | 'error';
}

withDefaults(defineProps<Props>(), {
  description: '暂无数据',
  iconType: 'data',
});
</script>

<template>
  <div class="flex flex-col items-center justify-center py-16 gap-3">
    <!-- 空状态插画图标 -->
    <svg
      v-if="iconType === 'data'"
      class="size-16 text-gray-300"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="8"
        y="16"
        width="48"
        height="36"
        rx="4"
        fill="currentColor"
        opacity="0.3"
      />
      <rect
        x="14"
        y="24"
        width="36"
        height="4"
        rx="2"
        fill="currentColor"
        opacity="0.5"
      />
      <rect
        x="14"
        y="32"
        width="24"
        height="4"
        rx="2"
        fill="currentColor"
        opacity="0.4"
      />
      <rect
        x="14"
        y="40"
        width="16"
        height="4"
        rx="2"
        fill="currentColor"
        opacity="0.3"
      />
      <circle
        cx="32"
        cy="11"
        r="5"
        fill="currentColor"
        opacity="0.4"
      />
    </svg>

    <svg
      v-else-if="iconType === 'search'"
      class="size-16 text-gray-300"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="28"
        cy="28"
        r="18"
        stroke="currentColor"
        stroke-width="4"
        opacity="0.5"
      />
      <line
        x1="41"
        y1="41"
        x2="56"
        y2="56"
        stroke="currentColor"
        stroke-width="4"
        stroke-linecap="round"
        opacity="0.5"
      />
      <line
        x1="22"
        y1="28"
        x2="34"
        y2="28"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        opacity="0.6"
      />
      <line
        x1="28"
        y1="22"
        x2="28"
        y2="34"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        opacity="0.4"
      />
    </svg>

    <svg
      v-else-if="iconType === 'error'"
      class="size-16 text-gray-300"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="32"
        cy="32"
        r="24"
        stroke="currentColor"
        stroke-width="4"
        opacity="0.5"
      />
      <line
        x1="22"
        y1="22"
        x2="42"
        y2="42"
        stroke="currentColor"
        stroke-width="4"
        stroke-linecap="round"
        opacity="0.5"
      />
      <line
        x1="42"
        y1="22"
        x2="22"
        y2="42"
        stroke="currentColor"
        stroke-width="4"
        stroke-linecap="round"
        opacity="0.4"
      />
    </svg>

    <!-- 描述文字 -->
    <p class="text-sm text-gray-400">
      {{ description }}
    </p>

    <!-- 自定义操作区（如：重试按钮、去添加按钮等） -->
    <slot></slot>
  </div>
</template>
