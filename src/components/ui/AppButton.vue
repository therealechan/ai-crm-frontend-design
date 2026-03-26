<script lang="ts" setup>
import { computed } from 'vue';

interface Props {
  /** 按钮风格：primary=蓝色实心, success=绿色, warning=橙色, danger=红色, default=白色边框, link=文字链接, outline=蓝色边框 */
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'default' | 'link' | 'outline';
  /** 按钮尺寸 */
  size?: 'sm' | 'md' | 'lg';
  /** 是否加载中（显示旋转图标，禁止点击） */
  loading?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否撑满父容器宽度 */
  block?: boolean;
  /** 按钮类型（HTML attribute） */
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
  loading: false,
  disabled: false,
  block: false,
  type: 'button',
});

const emit = defineEmits<{
  click: [e: MouseEvent];
}>();

/** 根据 variant 映射对应的 Tailwind 颜色类 */
const variantClasses = computed(() => {
  const map: Record<string, string> = {
    primary: 'bg-primary text-white hover:bg-primary/85 border border-transparent',
    success: 'bg-success text-white hover:bg-success/85 border border-transparent',
    warning: 'bg-warning text-white hover:bg-warning/85 border border-transparent',
    danger: 'bg-danger text-white hover:bg-danger/85 border border-transparent',
    default: 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200',
    link: 'bg-transparent text-primary hover:text-primary/75 border border-transparent underline-offset-2',
    outline: 'bg-transparent text-primary hover:bg-primary/5 border border-primary',
  };
  return map[props.variant];
});

/** 根据 size 映射尺寸类 */
const sizeClasses = computed(() => {
  const map: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs h-7 rounded-md',
    md: 'px-4 py-2 text-sm h-9 rounded-lg',
    lg: 'px-5 py-2.5 text-base h-11 rounded-lg',
  };
  return map[props.size];
});

const isDisabled = computed(() => props.disabled || props.loading);

function handleClick(e: MouseEvent) {
  if (!isDisabled.value) {
    emit('click', e);
  }
}
</script>

<template>
  <button
    :type="type"
    :disabled="isDisabled"
    class="inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
    :class="[
      variantClasses,
      sizeClasses,
      block ? 'w-full' : '',
    ]"
    @click="handleClick"
  >
    <!-- 加载中旋转图标 -->
    <svg
      v-if="loading"
      class="animate-spin"
      :class="size === 'sm' ? 'size-3' : 'size-4'"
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
    <slot></slot>
  </button>
</template>
