<script lang="ts" setup>
import { ref } from 'vue';

const emit = defineEmits<{
  (e: 'confirm', items: { title: string; content: string }[]): void;
}>();

const visible = defineModel<boolean>({ required: true });

const uploadedFiles = ref<File[]>([]);
const uploadPreview = ref<{ name: string; title: string; content: string }[]>([]);
const uploadLoading = ref(false);

function resetState() {
  uploadedFiles.value = [];
  uploadPreview.value = [];
  uploadLoading.value = false;
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  if (input.files) {
    uploadedFiles.value = Array.from(input.files);
    uploadLoading.value = true;
    setTimeout(() => {
      uploadPreview.value = uploadedFiles.value.map(f => ({
        name: f.name,
        title: f.name.replace(/\.[^.]+$/, ''),
        content: `（此处为 ${f.name} 解析出的内容预览，实际部署时由AI自动提取）`,
      }));
      uploadLoading.value = false;
    }, 1500);
  }
}

function confirmUpload() {
  emit('confirm', uploadPreview.value.map(p => ({ title: p.title, content: p.content })));
  visible.value = false;
}

defineExpose({ resetState });
</script>

<template>
  <UiAppModal v-model="visible" title="批量上传案例文件" width="560px">
    <div class="space-y-4">
      <!-- 上传区 -->
      <div class="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-primary transition-colors">
        <i class="fa fa-cloud-upload text-4xl text-gray-300 mb-3"></i>
        <p class="text-sm text-gray-500 mb-3">
          支持 Word / PDF / Markdown，单文件 ≤ 20MB
        </p>
        <label class="inline-block px-4 py-2 bg-primary text-white text-sm rounded-lg cursor-pointer hover:bg-primary/90">
          选择文件
          <input
            type="file"
            accept=".doc,.docx,.pdf,.md"
            multiple
            class="hidden"
            @change="handleFileSelect"
          />
        </label>
      </div>

      <!-- 解析预览 -->
      <div v-if="uploadLoading" class="text-center py-4">
        <UiAppLoading message="正在解析文件内容..." />
      </div>
      <div v-else-if="uploadPreview.length > 0">
        <h4 class="text-sm font-medium text-gray-700 mb-2">
          解析结果预览（可修改标题后再保存）
        </h4>
        <div class="space-y-2">
          <div
            v-for="(item, idx) in uploadPreview"
            :key="idx"
            class="border border-gray-200 rounded-lg p-3"
          >
            <div class="flex items-center gap-2 mb-1">
              <i class="fa fa-file-text-o text-primary"></i>
              <input
                v-model="item.title"
                class="flex-1 text-sm font-medium border-b border-transparent hover:border-gray-300 focus:border-primary focus:outline-none"
              />
            </div>
            <p class="text-xs text-gray-400">
              {{ item.content }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="visible = false">
        取消
      </UiAppButton>
      <UiAppButton variant="primary" :disabled="uploadPreview.length === 0" @click="confirmUpload">
        确认导入 {{ uploadPreview.length > 0 ? `(${uploadPreview.length}条)` : '' }}
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
