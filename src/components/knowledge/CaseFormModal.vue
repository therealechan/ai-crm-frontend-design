<script lang="ts" setup>
import type {
  CaseArticle,
  CaseArticleForm,
  CaseCategory,
  ScopeDim,
} from '@/types/knowledge';
import { computed, reactive, ref, watch } from 'vue';
import {
  ALL_REGIONS,
  ALL_SALES,
  ALL_STORES,
  DEFAULT_CASE_FORM,
} from '@/types/knowledge';

defineProps<{
  categories: CaseCategory[];
}>();

const emit = defineEmits<{
  (e: 'submit', payload: { form: CaseArticleForm; isEdit: boolean; editingId: number | null }): void;
}>();

const visible = defineModel<boolean>({ required: true });

const isEditMode = ref(false);
const editingId = ref<number | null>(null);
const form = reactive<CaseArticleForm>(DEFAULT_CASE_FORM());
const tagsInput = ref('');

// ── 可见范围：级联数据（区域 → 门店 → 销售）──
const scopeSelected = reactive<Record<ScopeDim, string[]>>({
  region: [],
  store: [],
  sales: [],
});

const availableStores = computed(() => {
  if (!scopeSelected.region.length || scopeSelected.region.includes('all')) { return ALL_STORES; }
  return ALL_STORES.filter(s => scopeSelected.region.includes(s.regionId!));
});

const availableSales = computed(() => {
  if (!scopeSelected.store.length || scopeSelected.store.includes('all')) {
    return ALL_SALES.filter(s => availableStores.value.some(st => st.value === s.storeId));
  }
  return ALL_SALES.filter(s => scopeSelected.store.includes(s.storeId!));
});

function toggleLevel(dim: ScopeDim, value: string, allItems: { value: string }[]) {
  const arr = scopeSelected[dim];
  if (value === 'all') {
    scopeSelected[dim] = arr.includes('all') ? [] : ['all', ...allItems.map(i => i.value)];
  } else {
    const idx = arr.indexOf(value);
    if (idx >= 0) {
      arr.splice(idx, 1);
      const allIdx = arr.indexOf('all');
      if (allIdx >= 0) { arr.splice(allIdx, 1); }
    } else {
      arr.push(value);
      if (allItems.every(i => arr.includes(i.value))) { arr.push('all'); }
    }
  }
  syncVisibility();
}

watch(availableStores, () => {
  const valid = new Set(availableStores.value.map(s => s.value));
  scopeSelected.store = scopeSelected.store.filter(v => v === 'all' || valid.has(v));
  syncVisibility();
});
watch(availableSales, () => {
  const valid = new Set(availableSales.value.map(s => s.value));
  scopeSelected.sales = scopeSelected.sales.filter(v => v === 'all' || valid.has(v));
  syncVisibility();
});

function isChecked(arr: string[], value: string) {
  return arr.includes(value);
}

function syncVisibility() {
  form.visibility = [
    ...scopeSelected.region,
    ...scopeSelected.store,
    ...scopeSelected.sales,
  ];
}

function resetScope() {
  scopeSelected.region = [];
  scopeSelected.store = [];
  scopeSelected.sales = [];
}

function restoreScopeFromVisibility(visibility: string[]) {
  resetScope();
  for (const v of visibility) {
    if (v === 'all') { continue; }
    if (ALL_REGIONS.some(r => r.value === v)) {
      scopeSelected.region.push(v);
    } else if (ALL_STORES.some(s => s.value === v)) {
      scopeSelected.store.push(v);
    } else if (ALL_SALES.some(s => s.value === v)) {
      scopeSelected.sales.push(v);
    }
  }
  if (ALL_REGIONS.every(r => scopeSelected.region.includes(r.value))) { scopeSelected.region.push('all'); }
  if (availableStores.value.length && availableStores.value.every(s => scopeSelected.store.includes(s.value))) { scopeSelected.store.push('all'); }
  if (availableSales.value.length && availableSales.value.every(s => scopeSelected.sales.includes(s.value))) { scopeSelected.sales.push('all'); }
}

function openCreate() {
  isEditMode.value = false;
  editingId.value = null;
  Object.assign(form, DEFAULT_CASE_FORM());
  tagsInput.value = '';
  resetScope();
  visible.value = true;
}

function openEdit(article: CaseArticle) {
  isEditMode.value = true;
  editingId.value = article.id;
  Object.assign(form, {
    title: article.title,
    category_id: article.category_id,
    content: article.content,
    tags: [...article.tags],
    visibility: [...article.visibility],
    ai_training: article.ai_training,
  });
  tagsInput.value = article.tags.join('、');
  restoreScopeFromVisibility(article.visibility);
  visible.value = true;
}

function addTagFromInput() {
  const raw = tagsInput.value.split(/[,，、\s]+/).map(t => t.trim()).filter(Boolean);
  form.tags = [...new Set(raw)];
}

function removeTag(tag: string) {
  form.tags = form.tags.filter(t => t !== tag);
  tagsInput.value = form.tags.join('、');
}

function submitForm() {
  if (!form.title.trim() || form.category_id === null || !form.content.trim()) { return; }
  addTagFromInput();
  emit('submit', {
    form: {
      title: form.title,
      category_id: form.category_id,
      content: form.content,
      tags: [...form.tags],
      visibility: [...form.visibility],
      ai_training: form.ai_training,
    },
    isEdit: isEditMode.value,
    editingId: editingId.value,
  });
  visible.value = false;
}

defineExpose({ openCreate, openEdit });
</script>

<template>
  <UiAppModal
    v-model="visible"
    :title="isEditMode ? '编辑案例内容' : '新增案例内容'"
    width="720px"
  >
    <div class="space-y-4 py-1">
      <!-- 案例标题 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          案例标题 <span class="text-danger">*</span>
        </label>
        <input
          v-model="form.title"
          type="text"
          placeholder="请输入案例标题"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        />
      </div>

      <!-- 所属分类 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          所属分类 <span class="text-danger">*</span>
        </label>
        <select
          v-model="form.category_id"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        >
          <option :value="null" disabled>
            请选择分类
          </option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>
      </div>

      <!-- 正文内容 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          案例正文 <span class="text-danger">*</span>
        </label>
        <UiAppRichEditor
          v-model="form.content"
          placeholder="在这里写案例内容，建议包含：客户背景、跟进过程、关键转折点、经验总结、成交数据..."
          height="300px"
          mode="default"
        />
      </div>

      <!-- 标签 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          标签
          <span class="text-xs text-gray-400 font-normal ml-1">（用于快速搜索，用逗号分隔）</span>
        </label>
        <input
          v-model="tagsInput"
          type="text"
          placeholder="如：成交案例、价格异议、全屋定制"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          @blur="addTagFromInput"
        />
        <div v-if="form.tags.length > 0" class="flex flex-wrap gap-1.5 mt-2">
          <span
            v-for="tag in form.tags"
            :key="tag"
            class="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full"
          >
            # {{ tag }}
            <button class="hover:text-danger" @click="removeTag(tag)">
              <i class="fa fa-times text-xs"></i>
            </button>
          </span>
        </div>
      </div>

      <!-- 可见范围（级联：区域 → 门店 → 销售） -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-2">
          可见范围 <span class="text-danger">*</span>
        </label>

        <div class="border border-gray-200 rounded-xl overflow-hidden">
          <!-- 区域 -->
          <div class="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">1</span>
            <span class="text-xs font-semibold text-gray-600">区域</span>
          </div>
          <div class="px-3 py-2.5 flex flex-wrap gap-2 border-b border-gray-200">
            <button
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.region, 'all')
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('region', 'all', ALL_REGIONS)"
            >
              <i v-if="isChecked(scopeSelected.region, 'all')" class="fa fa-check text-[9px]"></i>
              所有区域
            </button>
            <button
              v-for="r in ALL_REGIONS"
              :key="r.value"
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.region, r.value)
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('region', r.value, ALL_REGIONS)"
            >
              <i v-if="isChecked(scopeSelected.region, r.value)" class="fa fa-check text-[9px]"></i>
              {{ r.label }}
            </button>
          </div>

          <!-- 连接箭头 -->
          <div class="flex items-center justify-center py-1 bg-white border-b border-gray-200">
            <i class="fa fa-chevron-down text-gray-300 text-[10px]"></i>
          </div>

          <!-- 门店 -->
          <div class="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">2</span>
            <span class="text-xs font-semibold text-gray-600">门店</span>
            <span class="text-xs text-gray-400 ml-auto">
              {{ scopeSelected.region.length ? '已按区域过滤' : '显示全部门店' }}
            </span>
          </div>
          <div class="px-3 py-2.5 flex flex-wrap gap-2 border-b border-gray-200">
            <button
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.store, 'all')
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('store', 'all', availableStores)"
            >
              <i v-if="isChecked(scopeSelected.store, 'all')" class="fa fa-check text-[9px]"></i>
              所有门店
            </button>
            <button
              v-for="s in availableStores"
              :key="s.value"
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.store, s.value)
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('store', s.value, availableStores)"
            >
              <i v-if="isChecked(scopeSelected.store, s.value)" class="fa fa-check text-[9px]"></i>
              {{ s.label }}
            </button>
          </div>

          <!-- 连接箭头 -->
          <div class="flex items-center justify-center py-1 bg-white border-b border-gray-200">
            <i class="fa fa-chevron-down text-gray-300 text-[10px]"></i>
          </div>

          <!-- 销售 -->
          <div class="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">3</span>
            <span class="text-xs font-semibold text-gray-600">销售</span>
            <span class="text-xs text-gray-400 ml-auto">
              {{ scopeSelected.store.length ? '已按门店过滤' : '显示全部销售' }}
            </span>
          </div>
          <div class="px-3 py-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.sales, 'all')
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('sales', 'all', availableSales)"
            >
              <i v-if="isChecked(scopeSelected.sales, 'all')" class="fa fa-check text-[9px]"></i>
              所有销售
            </button>
            <button
              v-for="p in availableSales"
              :key="p.value"
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.sales, p.value)
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('sales', p.value, availableSales)"
            >
              <i v-if="isChecked(scopeSelected.sales, p.value)" class="fa fa-check text-[9px]"></i>
              {{ p.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- 纳入AI参考 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">纳入AI参考</label>
        <div class="flex items-center gap-3 mt-2">
          <button
            class="relative inline-flex h-6 w-11 rounded-full transition-colors"
            :class="form.ai_training ? 'bg-primary' : 'bg-gray-300'"
            @click="form.ai_training = !form.ai_training"
          >
            <span
              class="inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5"
              :class="form.ai_training ? 'translate-x-5' : 'translate-x-0.5'"
            ></span>
          </button>
          <span class="text-sm" :class="form.ai_training ? 'text-primary' : 'text-gray-400'">
            {{ form.ai_training ? '已开启' : '已关闭' }}
          </span>
        </div>
        <p class="text-xs text-gray-400 mt-1">
          开启后AI生成跟进建议时会参考这篇案例
        </p>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="visible = false">
        取消
      </UiAppButton>
      <UiAppButton variant="primary" @click="submitForm">
        {{ isEditMode ? '保存修改' : '确认新增' }}
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
