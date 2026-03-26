<script lang="ts" setup>
import { computed, onMounted, onUnmounted } from 'vue';

/**
 * 弹窗（Modal）组件
 * 通用的对话框，适用于：新增客户、编辑信息、审批操作、查看详情等所有弹窗场景
 *
 * 用法示例：
 * <AppModal v-model="showModal" title="新增客户" @confirm="handleSubmit">
 *   <!-- 弹窗内容 -->
 * </AppModal>
 */
interface Props {
  /** 控制显示/隐藏（配合 v-model 使用） */
  modelValue: boolean;
  /** 弹窗标题 */
  title?: string;
  /** 弹窗宽度（CSS 值，如 '600px'、'90vw'） */
  width?: string;
  /** 确认按钮文字 */
  confirmText?: string;
  /** 取消按钮文字 */
  cancelText?: string;
  /** 确认按钮是否加载中（防止重复提交） */
  confirmLoading?: boolean;
  /** 是否隐藏底部操作栏（自定义 footer slot 时使用） */
  hideFooter?: boolean;
  /** 点击遮罩层是否关闭弹窗 */
  closeOnClickOverlay?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  width: '600px',
  confirmText: '确认',
  cancelText: '取消',
  confirmLoading: false,
  hideFooter: false,
  closeOnClickOverlay: true,
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'confirm': [];
  'cancel': [];
}>();

const maxWidth = computed(() => props.width);

function close() {
  emit('update:modelValue', false);
  emit('cancel');
}

function handleOverlayClick() {
  if (props.closeOnClickOverlay) {
    close();
  }
}

function handleConfirm() {
  emit('confirm');
}

/** 按 ESC 键关闭弹窗 */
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
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <!-- 遮罩层 -->
        <div
          class="modal-overlay absolute inset-0 bg-black/45"
          @click="handleOverlayClick"
        ></div>

        <!-- 弹窗面板 -->
        <div
          class="modal-panel relative bg-white rounded-2xl shadow-2xl flex flex-col w-full max-h-[90vh]"
          :style="{ maxWidth }"
        >
          <!-- 标题栏 -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
            <h3 class="text-base font-semibold text-gray-900">
              {{ title }}
            </h3>
            <!-- 关闭按钮 -->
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
          <div class="flex-1 overflow-y-auto px-6 py-5 min-h-0">
            <slot></slot>
          </div>

          <!-- 底部操作栏 -->
          <div
            v-if="!hideFooter"
            class="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 flex-shrink-0"
          >
            <!-- 支持自定义 footer，如果没有就用默认的确认/取消按钮 -->
            <slot name="footer">
              <UiAppButton v-if="cancelText" variant="default" @click="close">
                {{ cancelText }}
              </UiAppButton>
              <UiAppButton
                variant="primary"
                :loading="confirmLoading"
                @click="handleConfirm"
              >
                {{ confirmText }}
              </UiAppButton>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 遮罩层淡入淡出 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* 面板弹出动画（向上浮出 + 轻微放大） */
.modal-enter-active .modal-panel {
  animation: modalIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-leave-active .modal-panel {
  animation: modalOut 0.15s ease-in;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.92) translateY(12px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes modalOut {
  from {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
  to {
    opacity: 0;
    transform: scale(0.95) translateY(8px);
  }
}
</style>
