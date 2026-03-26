<script lang="ts" setup>
import { onMounted, onUnmounted } from 'vue';

/**
 * 侧滑抽屉组件
 * 适用于：客户详情侧滑面板、筛选面板等不需要打断主页面操作流的场景
 * 与 AppModal 的区别：Drawer 从侧边滑入，内容更多，不会遮挡全屏
 *
 * 用法示例：
 * <AppDrawer v-model="showDrawer" title="客户详情">
 *   <!-- 抽屉内容 -->
 * </AppDrawer>
 */
interface Props {
  /** 控制显示/隐藏（配合 v-model 使用） */
  modelValue: boolean;
  /** 抽屉标题 */
  title?: string;
  /** 抽屉宽度（从右侧滑入的宽度） */
  width?: string;
  /** 是否显示遮罩层 */
  showOverlay?: boolean;
  /** 点击遮罩是否关闭 */
  closeOnClickOverlay?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  width: '520px',
  showOverlay: true,
  closeOnClickOverlay: true,
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'close': [];
}>();

function close() {
  emit('update:modelValue', false);
  emit('close');
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue) {
    close();
  }
}

onMounted(() => window.addEventListener('keydown', handleKeyDown));
onUnmounted(() => window.removeEventListener('keydown', handleKeyDown));
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex justify-end"
      >
        <!-- 遮罩层 -->
        <div
          v-if="showOverlay"
          class="absolute inset-0 bg-black/40"
          @click="closeOnClickOverlay && close()"
        ></div>

        <!-- 抽屉面板（从右侧滑入） -->
        <div
          class="drawer-panel relative bg-white h-full shadow-2xl flex flex-col"
          :style="{ width }"
        >
          <!-- 标题栏 -->
          <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
            <h3 class="text-base font-semibold text-gray-900">
              {{ title }}
            </h3>
            <button
              class="size-7 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              @click="close"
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- 内容区（可滚动） -->
          <div class="flex-1 overflow-y-auto p-5 min-h-0">
            <slot></slot>
          </div>

          <!-- 底部操作栏（可选） -->
          <div
            v-if="$slots.footer"
            class="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-100 flex-shrink-0"
          >
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 遮罩层淡入淡出 */
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.25s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

/* 面板从右侧滑入动画 */
.drawer-enter-active .drawer-panel {
  animation: slideInRight 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-leave-active .drawer-panel {
  animation: slideOutRight 0.2s ease-in;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(100%);
  }
}
</style>
