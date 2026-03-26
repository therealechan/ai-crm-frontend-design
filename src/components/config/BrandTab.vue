<script lang="ts" setup>
import type {
  BrandInfo,
} from '@/types/config';
import { reactive, ref } from 'vue';

// ── 品牌基础信息 ──────────────────────────────────────────
const brandInfo = reactive<BrandInfo>({
  brand_name: '智店云CRM',
  brand_logo: '',
  brand_website: 'https://www.zhidianyun.com',
  contact_phone: '400-888-8888',
});
const brandSaving = ref(false);

function saveBrandInfo() {
  brandSaving.value = true;
  setTimeout(() => { brandSaving.value = false; }, 1200);
}

// ── 主题定制 ──────────────────────────────────────────
const themeColors = reactive({
  primary: '#165DFF',
  success: '#00B42A',
  warning: '#FF7D00',
  danger: '#F53F3F',
});
const themeFile = ref<File | null>(null);
const themeSaving = ref(false);

function handleThemeFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    themeFile.value = target.files[0];
  }
}

function saveTheme() {
  themeSaving.value = true;
  setTimeout(() => { themeSaving.value = false; }, 1200);
}
</script>

<template>
  <div class="space-y-6">
    <!-- ── 品牌基础信息 ────────────────────────────────────── -->
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h3 class="text-base font-semibold text-gray-700 mb-6 flex items-center gap-2">
        <span class="w-1 h-4 bg-primary rounded-full inline-block"></span>
        品牌基础信息
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
        <div>
          <label class="block text-sm text-gray-500 mb-1">品牌名称 <span class="text-danger">*</span></label>
          <input
            v-model="brandInfo.brand_name"
            type="text"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">联系电话</label>
          <input
            v-model="brandInfo.contact_phone"
            type="text"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">品牌官网</label>
          <input
            v-model="brandInfo.brand_website"
            type="url"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm text-gray-500 mb-1">品牌 Logo</label>
          <div class="flex items-center gap-4">
            <div class="w-20 h-20 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center bg-gray-50">
              <i class="fa fa-image text-2xl text-gray-300"></i>
            </div>
            <div>
              <UiAppButton variant="default" size="sm">
                <i class="fa fa-upload mr-1"></i>上传图片
              </UiAppButton>
              <p class="text-xs text-gray-400 mt-1">
                建议 PNG 格式，最小 200x200px
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-6 flex gap-3">
        <UiAppButton
          variant="primary"
          size="sm"
          :loading="brandSaving"
          @click="saveBrandInfo"
        >
          保存配置
        </UiAppButton>
      </div>
    </div>

    <!-- ── 主题定制 ────────────────────────────────────── -->
    <div class="bg-white rounded-xl shadow-sm p-6">
      <h3 class="text-base font-semibold text-gray-700 mb-6 flex items-center gap-2">
        <span class="w-1 h-4 bg-purple rounded-full inline-block"></span>
        主题定制
      </h3>

      <!-- 颜色配置 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mb-6">
        <div>
          <label class="block text-sm text-gray-500 mb-1.5">主色调</label>
          <div class="flex items-center gap-2">
            <input v-model="themeColors.primary" type="color" class="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" />
            <input v-model="themeColors.primary" type="text" class="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-primary font-mono" />
          </div>
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1.5">成功色</label>
          <div class="flex items-center gap-2">
            <input v-model="themeColors.success" type="color" class="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" />
            <input v-model="themeColors.success" type="text" class="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-primary font-mono" />
          </div>
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1.5">警告色</label>
          <div class="flex items-center gap-2">
            <input v-model="themeColors.warning" type="color" class="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" />
            <input v-model="themeColors.warning" type="text" class="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-primary font-mono" />
          </div>
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1.5">危险色</label>
          <div class="flex items-center gap-2">
            <input v-model="themeColors.danger" type="color" class="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" />
            <input v-model="themeColors.danger" type="text" class="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-primary font-mono" />
          </div>
        </div>
      </div>

      <!-- 颜色预览 -->
      <div class="mb-6">
        <p class="text-sm text-gray-500 mb-2">
          颜色预览
        </p>
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg" :style="{ backgroundColor: themeColors.primary }"></span>
            <span class="text-xs text-gray-500">主色调</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg" :style="{ backgroundColor: themeColors.success }"></span>
            <span class="text-xs text-gray-500">成功</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg" :style="{ backgroundColor: themeColors.warning }"></span>
            <span class="text-xs text-gray-500">警告</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg" :style="{ backgroundColor: themeColors.danger }"></span>
            <span class="text-xs text-gray-500">危险</span>
          </div>
        </div>
      </div>

      <!-- 自定义主题文件上传 -->
      <div class="mb-6 max-w-md">
        <p class="text-sm text-gray-500 mb-1.5">
          自定义主题文件（可选）
        </p>
        <label
          class="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl cursor-pointer transition-colors"
          :class="themeFile ? 'border-primary bg-primary/5' : 'border-gray-200 bg-gray-50 hover:border-primary hover:bg-primary/5'"
        >
          <template v-if="themeFile">
            <i class="fa fa-file-code-o text-xl text-primary mb-1"></i>
            <p class="text-sm font-medium text-primary">{{ themeFile.name }}</p>
            <p class="text-xs text-gray-400">点击重新选择</p>
          </template>
          <template v-else>
            <i class="fa fa-cloud-upload text-xl text-gray-300 mb-1"></i>
            <p class="text-sm text-gray-500">上传自定义 CSS 主题文件</p>
            <p class="text-xs text-gray-400">.css 格式</p>
          </template>
          <input
            type="file"
            accept=".css"
            class="hidden"
            @change="handleThemeFileChange"
          />
        </label>
      </div>

      <div class="flex gap-3">
        <UiAppButton
          variant="primary"
          size="sm"
          :loading="themeSaving"
          @click="saveTheme"
        >
          保存主题配置
        </UiAppButton>
        <UiAppButton variant="default" size="sm" @click="themeColors.primary = '#165DFF'; themeColors.success = '#00B42A'; themeColors.warning = '#FF7D00'; themeColors.danger = '#F53F3F'; themeFile = null">
          恢复默认
        </UiAppButton>
      </div>
    </div>
  </div>
</template>
