<script lang="ts" setup>
/**
 * 加载状态组件
 * 两种使用方式：
 * 1. 内联模式（overlay=false）：在内容区域内部显示旋转图标
 * 2. 覆盖模式（overlay=true）：用半透明遮罩覆盖父容器，适合数据刷新时不清空内容
 *
 * 使用覆盖模式时，父容器需要设置 position: relative
 */
interface Props {
  /** 是否显示加载状态 */
  loading?: boolean;
  /** 加载图标大小 */
  size?: 'sm' | 'md' | 'lg';
  /** 提示文字 */
  text?: string;
  /** 是否覆盖父容器（半透明遮罩模式） */
  overlay?: boolean;
}

withDefaults(defineProps<Props>(), {
  loading: true,
  size: 'md',
  text: '',
  overlay: false,
});

const sizeMap: Record<string, string> = {
  sm: 'size-4',
  md: 'size-8',
  lg: 'size-12',
};
</script>

<template>
  <!-- 内联模式：直接显示在文档流中 -->
  <div
    v-if="!overlay && loading"
    class="flex flex-col items-center justify-center gap-2 py-8"
  >
    <svg
      class="animate-spin text-primary"
      :class="[sizeMap[size]]"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        class="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="4"
      />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
    <span v-if="text" class="text-sm text-gray-400">{{ text }}</span>
  </div>

  <!-- 覆盖模式：绝对定位遮罩层，不打断页面布局 -->
  <Transition name="fade">
    <div
      v-if="overlay && loading"
      class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white/70 backdrop-blur-sm rounded-xl"
    >
      <svg
        class="animate-spin text-primary"
        :class="[sizeMap[size]]"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      <span v-if="text" class="text-sm text-gray-500">{{ text }}</span>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
