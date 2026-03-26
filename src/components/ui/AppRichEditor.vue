<script lang="ts" setup>
import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor';

import { Editor, Toolbar } from '@wangeditor/editor-for-vue';
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import '@wangeditor/editor/dist/css/style.css';

const props = withDefaults(defineProps<{
  placeholder?: string;
  height?: string;
  mode?: 'default' | 'simple';
}>(), {
  placeholder: '请输入内容...',
  height: '300px',
  mode: 'default',
});

const modelValue = defineModel<string>({ default: '' });

const editorRef = shallowRef<IDomEditor>();
const isSourceMode = ref(false);
const sourceCode = ref('');

// 只保留必要的工具栏按钮
const toolbarConfig: Partial<IToolbarConfig> = {
  toolbarKeys: [
    'headerSelect',
    '|',
    'bold',
    'italic',
    'underline',
    '|',
    'bulletedList',
    'numberedList',
    '|',
    'insertLink',
    'insertTable',
    '|',
    'undo',
    'redo',
  ],
};

const editorConfig: Partial<IEditorConfig> = {
  placeholder: props.placeholder,
};

function handleCreated(editor: IDomEditor) {
  editorRef.value = editor;
}

function handleChange(editor: IDomEditor) {
  if (!isSourceMode.value) {
    modelValue.value = editor.getHtml();
  }
}

// 切换源码模式
function toggleSourceMode() {
  const editor = editorRef.value;
  if (!editor) { return; }

  if (isSourceMode.value) {
    // 源码 → 可视化：将编辑后的源码写回编辑器
    modelValue.value = sourceCode.value;
    editor.setHtml(sourceCode.value);
    isSourceMode.value = false;
  } else {
    // 可视化 → 源码：读取当前 HTML
    sourceCode.value = editor.getHtml();
    isSourceMode.value = true;
  }
}

// 源码编辑时同步
function handleSourceInput(e: Event) {
  const target = e.target as HTMLTextAreaElement;
  sourceCode.value = target.value;
  modelValue.value = target.value;
}

// Sync external value changes to editor
watch(modelValue, (val) => {
  const editor = editorRef.value;
  if (editor && !isSourceMode.value && editor.getHtml() !== val) {
    editor.setHtml(val || '');
  }
});

onBeforeUnmount(() => {
  const editor = editorRef.value;
  if (editor == null) { return; }
  editor.destroy();
});

defineExpose({
  getEditor: () => editorRef.value,
});
</script>

<template>
  <div class="app-rich-editor border border-gray-200 rounded-lg overflow-hidden">
    <!-- 工具栏 + 源码切换按钮 -->
    <div class="flex items-center border-b border-gray-200">
      <Toolbar
        v-show="!isSourceMode"
        class="flex-1"
        :editor="editorRef"
        :default-config="toolbarConfig"
        :mode="mode"
      />
      <div
        v-show="isSourceMode"
        class="flex-1 px-3 py-2 text-sm text-gray-500 bg-gray-50"
      >
        HTML 源码编辑
      </div>
      <button
        type="button"
        class="flex-shrink-0 px-3 py-2 text-xs border-l border-gray-200 transition-colors"
        :class="isSourceMode ? 'bg-primary text-white' : 'bg-gray-50 text-gray-500 hover:text-primary'"
        title="切换源码模式"
        @click="toggleSourceMode"
      >
        &lt;/&gt;
      </button>
    </div>

    <!-- 可视化编辑器 -->
    <Editor
      v-show="!isSourceMode"
      :style="{ height, overflowY: 'hidden' }"
      :model-value="modelValue"
      :default-config="editorConfig"
      :mode="mode"
      @on-created="handleCreated"
      @on-change="handleChange"
    />

    <!-- 源码编辑器 -->
    <textarea
      v-show="isSourceMode"
      :value="sourceCode"
      :style="{ height }"
      class="w-full px-4 py-3 text-sm font-mono text-gray-700 leading-relaxed resize-none focus:outline-none"
      @input="handleSourceInput"
    ></textarea>
  </div>
</template>

<style scoped>
.app-rich-editor :deep(.w-e-toolbar) {
  background-color: #f9fafb;
}

.app-rich-editor :deep(.w-e-text-container) {
  font-size: 14px;
  line-height: 1.75;
}
</style>
