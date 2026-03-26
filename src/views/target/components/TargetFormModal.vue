<script lang="ts" setup>
import type {
  TargetForm,
  TargetListItem,
} from '@/types/target';
import { computed, reactive, ref, watch } from 'vue';

const props = defineProps<{
  modelValue: boolean;
  mode: 'create' | 'edit';
  target?: TargetListItem | null;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'confirm': [];
}>();

const show = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v),
});

// ── 下发对象：级联数据（区域 → 门店 → 销售）──
const ALL_REGIONS = [
  { label: '崂山区', value: 'region_laoshan' },
  { label: '黄岛区', value: 'region_huangdao' },
  { label: '市北区', value: 'region_shibei' },
  { label: '李沧区', value: 'region_licang' },
];

const ALL_STORES = [
  { label: '崂山旗舰店', value: 'store_1', regionId: 'region_laoshan' },
  { label: '崂山社区店', value: 'store_5', regionId: 'region_laoshan' },
  { label: '黄岛直营店', value: 'store_2', regionId: 'region_huangdao' },
  { label: '市北社区店', value: 'store_3', regionId: 'region_shibei' },
  { label: '李沧加盟店', value: 'store_4', regionId: 'region_licang' },
];

const ALL_SALES = [
  { label: '张小明', value: 'sales_1', storeId: 'store_1' },
  { label: '李丽', value: 'sales_2', storeId: 'store_1' },
  { label: '赵倩', value: 'sales_3', storeId: 'store_2' },
  { label: '刘阳', value: 'sales_4', storeId: 'store_3' },
  { label: '王建国', value: 'sales_5', storeId: 'store_4' },
  { label: '陈晓燕', value: 'sales_6', storeId: 'store_4' },
  { label: '孙磊', value: 'sales_7', storeId: 'store_5' },
];

// 三层已选状态，用 reactive 对象存储避免模板中 ref 自动解包引发的类型问题
type ScopeDim = 'region' | 'store' | 'sales';
const scopeSelected = reactive<Record<ScopeDim, string[]>>({
  region: [],
  store: [],
  sales: [],
});

// 第二层可选门店：根据已选区域过滤（若选了"所有区域"或未选 → 显示全部）
const availableStores = computed(() => {
  if (!scopeSelected.region.length || scopeSelected.region.includes('all')) { return ALL_STORES; }
  return ALL_STORES.filter(s => scopeSelected.region.includes(s.regionId));
});

// 第三层可选销售：根据已选门店过滤
const availableSales = computed(() => {
  if (!scopeSelected.store.length || scopeSelected.store.includes('all')) {
    return ALL_SALES.filter(s => availableStores.value.some(st => st.value === s.storeId));
  }
  return ALL_SALES.filter(s => scopeSelected.store.includes(s.storeId));
});

// 切换某层选项（支持 'all' 全选值）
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
  syncTargetScope();
}

// 当上层选择变化时，清空下层中已不在可选范围内的项
watch(availableStores, () => {
  const valid = new Set(availableStores.value.map(s => s.value));
  scopeSelected.store = scopeSelected.store.filter(v => v === 'all' || valid.has(v));
  syncTargetScope();
});
watch(availableSales, () => {
  const valid = new Set(availableSales.value.map(s => s.value));
  scopeSelected.sales = scopeSelected.sales.filter(v => v === 'all' || valid.has(v));
  syncTargetScope();
});

function isChecked(arr: string[], value: string) {
  return arr.includes(value);
}

const loading = ref(false);

const form = reactive<TargetForm>({
  target_name: '',
  start_date: '',
  end_date: '',
  target_value: '',
  unit: '',
  target_scope: [],
  description: '',
});

// 将三层已选值同步回 form.target_scope
function syncTargetScope() {
  form.target_scope = [
    ...scopeSelected.region,
    ...scopeSelected.store,
    ...scopeSelected.sales,
  ];
}

function resetScopeByDimension() {
  scopeSelected.region = [];
  scopeSelected.store = [];
  scopeSelected.sales = [];
}

// 当弹窗打开时，如果是编辑模式则回填数据
watch(() => props.modelValue, (visible) => {
  if (!visible) { return; }
  resetScopeByDimension();
  if (props.mode === 'edit' && props.target) {
    Object.assign(form, {
      target_name: props.target.target_name,
      start_date: props.target.start_date,
      end_date: props.target.end_date,
      target_value: props.target.target_value,
      unit: props.target.unit,
      target_scope: [],
      description: props.target.description ?? '',
    });
  } else {
    Object.assign(form, {
      target_name: '',
      start_date: '',
      end_date: '',
      target_value: '',
      unit: '',
      target_scope: [],
      description: '',
    });
  }
});

async function handleConfirm() {
  loading.value = true;
  await new Promise(r => setTimeout(r, 800));
  loading.value = false;
  show.value = false;
  emit('confirm');
}
</script>

<template>
  <UiAppModal
    v-model="show"
    :title="mode === 'create' ? '下发目标' : '编辑目标'"
    width="580px"
    confirm-text="确认下发"
    :confirm-loading="loading"
    @confirm="handleConfirm"
  >
    <div class="space-y-4">
      <!-- 目标名称 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">
          目标名称 <span class="text-danger">*</span>
        </label>
        <input
          v-model="form.target_name"
          type="text"
          placeholder="如：3月门店业绩目标"
          class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <!-- 单位 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">
          单位 <span class="text-danger">*</span>
        </label>
        <input
          v-model="form.unit"
          type="text"
          placeholder="如：万元、人、次"
          class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <!-- 起止时间 -->
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            开始日期 <span class="text-danger">*</span>
          </label>
          <input
            v-model="form.start_date"
            type="date"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            结束日期 <span class="text-danger">*</span>
          </label>
          <input
            v-model="form.end_date"
            type="date"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>

      <!-- 目标数值 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">
          目标数值 <span class="text-danger">*</span>
        </label>
        <div class="flex items-center gap-2">
          <input
            v-model="form.target_value"
            type="number"
            min="0"
            placeholder="请输入数值"
            class="flex-1 h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
          <span v-if="form.unit" class="text-sm text-gray-500">{{ form.unit }}</span>
        </div>
      </div>

      <!-- 下发对象（级联：区域 → 门店 → 销售） -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          下发对象 <span class="text-danger">*</span>
        </label>

        <div class="border border-gray-200 rounded-xl overflow-hidden">
          <!-- ① 区域 -->
          <div class="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">1</span>
            <span class="text-xs font-semibold text-gray-600">区域</span>
          </div>
          <div class="px-3 py-2.5 flex flex-wrap gap-2 border-b border-gray-200">
            <!-- 所有区域 -->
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

          <!-- ② 门店 -->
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

          <!-- ③ 销售 -->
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

      <!-- 目标说明 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">目标说明（选填）</label>
        <textarea
          v-model="form.description"
          rows="3"
          placeholder="补充说明目标背景、考核要求等..."
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        ></textarea>
      </div>
    </div>
  </UiAppModal>
</template>
