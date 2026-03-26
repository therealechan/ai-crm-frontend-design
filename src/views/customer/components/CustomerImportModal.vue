<script lang="ts" setup>
import { ref } from 'vue';

const emit = defineEmits<{
  imported: [];
}>();

const visible = defineModel<boolean>({ required: true });

const importFile = ref<File | null>(null);
const importLoading = ref(false);

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    importFile.value = target.files[0];
  }
}

async function handleSubmit() {
  if (!importFile.value) { return; }
  importLoading.value = true;
  // 实际场景调用接口 POST /app_api/v1/customers/import
  await new Promise(r => setTimeout(r, 1200));
  importLoading.value = false;
  visible.value = false;
  importFile.value = null;
  emit('imported');
}

function resetOnOpen() {
  importFile.value = null;
}

defineExpose({ resetOnOpen });
</script>

<template>
  <UiAppModal
    v-model="visible"
    title="导入客户"
    width="480px"
    confirm-text="开始导入"
    :confirm-loading="importLoading"
    :confirm-disabled="!importFile"
    @confirm="handleSubmit"
  >
    <div class="space-y-4">
      <div class="p-4 bg-blue-50 rounded-xl flex items-start gap-3">
        <i class="fa fa-info-circle text-primary mt-0.5 shrink-0"></i>
        <div class="text-sm text-gray-600 leading-relaxed">
          请下载模板文件，按照格式填写客户数据后上传。支持
          <span class="font-medium">.xlsx</span>、<span class="font-medium">.xls</span> 格式，
          单次最多导入 <span class="font-medium">500</span> 条记录。
        </div>
      </div>

      <div>
        <a
          href="#"
          class="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          @click.prevent
        >
          <i class="fa fa-download"></i>下载导入模板
        </a>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">选择文件</label>
        <label
          class="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors"
          :class="importFile ? 'border-primary bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-primary hover:bg-blue-50'"
        >
          <template v-if="importFile">
            <i class="fa fa-file-excel-o text-2xl text-primary mb-2"></i>
            <p class="text-sm font-medium text-primary">{{ importFile.name }}</p>
            <p class="text-xs text-gray-400 mt-0.5">点击重新选择</p>
          </template>
          <template v-else>
            <i class="fa fa-cloud-upload text-2xl text-gray-300 mb-2"></i>
            <p class="text-sm text-gray-500">点击或拖拽文件到此处上传</p>
            <p class="text-xs text-gray-400 mt-0.5">支持 .xlsx、.xls 格式</p>
          </template>
          <input
            type="file"
            accept=".xlsx,.xls"
            class="hidden"
            @change="handleFileChange"
          />
        </label>
      </div>
    </div>
  </UiAppModal>
</template>
