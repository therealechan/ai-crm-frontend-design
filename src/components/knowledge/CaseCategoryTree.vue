<script lang="ts" setup>
import type { CaseArticle, CaseCategory } from '@/types/knowledge';
import { ref } from 'vue';

defineProps<{
  categories: CaseCategory[];
  selectedCategoryId: number | null;
  cases: CaseArticle[];
}>();

const emit = defineEmits<{
  (e: 'select', id: number | null): void;
  (e: 'addCategory', name: string): void;
}>();

// ── 新增分类弹窗 ───────────────────────────────────────────
const showAddCategoryModal = ref(false);
const newCategoryName = ref('');

function openAddCategory() {
  newCategoryName.value = '';
  showAddCategoryModal.value = true;
}

function confirmAddCategory() {
  if (!newCategoryName.value.trim()) { return; }
  emit('addCategory', newCategoryName.value.trim());
  showAddCategoryModal.value = false;
}
</script>

<template>
  <div class="lg:col-span-1">
    <div class="bg-white rounded-xl shadow-sm p-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="font-bold text-gray-700">
          案例分类
        </h3>
        <button class="text-primary text-sm hover:underline" @click="openAddCategory">
          新增分类
        </button>
      </div>
      <ul class="space-y-1">
        <!-- 全部 -->
        <li
          class="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors"
          :class="selectedCategoryId === null ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-100'"
          @click="emit('select', null)"
        >
          <i class="fa fa-folder-open w-4 text-center"></i>
          全部案例
          <span class="ml-auto text-xs text-gray-400">{{ cases.length }}</span>
        </li>
        <!-- 分类列表 -->
        <li
          v-for="cat in categories"
          :key="cat.id"
          class="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors"
          :class="selectedCategoryId === cat.id ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-100'"
          @click="emit('select', cat.id)"
        >
          <i
            class="fa w-4 text-center"
            :class="selectedCategoryId === cat.id ? 'fa-folder-open' : 'fa-folder'"
          ></i>
          {{ cat.name }}
          <span class="ml-auto text-xs text-gray-400">
            {{ cases.filter(a => a.category_id === cat.id).length }}
          </span>
        </li>
      </ul>
    </div>
  </div>

  <!-- 新增分类弹窗 -->
  <UiAppModal v-model="showAddCategoryModal" title="新增案例分类" width="400px">
    <div class="py-2">
      <label class="block text-sm text-gray-600 mb-1">分类名称 <span class="text-danger">*</span></label>
      <input
        v-model="newCategoryName"
        type="text"
        placeholder="请输入分类名称"
        class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
      />
    </div>
    <template #footer>
      <UiAppButton variant="default" @click="showAddCategoryModal = false">
        取消
      </UiAppButton>
      <UiAppButton variant="primary" @click="confirmAddCategory">
        确认新增
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
