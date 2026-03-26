<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'confirm': [];
}>();

const show = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v),
});

const loading = ref(false);
const step = ref(1); // 1: 基本信息, 2: 选择人员+设定目标值, 3: 确认

// ── 第一步：基本信息 ──
const baseForm = reactive({
  target_name: '',
  unit: '',
  start_date: '',
  end_date: '',
  description: '',
  group_id: '',
});

const GROUP_OPTIONS = [
  { label: '2026年Q1销售目标', value: '1' },
  { label: '2026年3月执行目标', value: '2' },
];

// ── 第二步：批量设定目标值 ──
interface BatchRow {
  member_id: string;
  member_name: string;
  store_name: string;
  target_value: number | '';
  description: string;
  selected: boolean;
}

const ALL_MEMBERS: BatchRow[] = [
  { member_id: 'sales_1', member_name: '张小明', store_name: '崂山旗舰店', target_value: '', description: '', selected: false },
  { member_id: 'sales_2', member_name: '李丽', store_name: '崂山旗舰店', target_value: '', description: '', selected: false },
  { member_id: 'sales_3', member_name: '赵倩', store_name: '黄岛直营店', target_value: '', description: '', selected: false },
  { member_id: 'sales_4', member_name: '刘阳', store_name: '市北社区店', target_value: '', description: '', selected: false },
  { member_id: 'sales_5', member_name: '王建国', store_name: '李沧加盟店', target_value: '', description: '', selected: false },
  { member_id: 'sales_6', member_name: '陈晓燕', store_name: '李沧加盟店', target_value: '', description: '', selected: false },
  { member_id: 'sales_7', member_name: '孙磊', store_name: '崂山社区店', target_value: '', description: '', selected: false },
];

const batchRows = ref<BatchRow[]>(ALL_MEMBERS.map(m => ({ ...m })));
const uniformValue = ref<number | ''>('');

const selectedRows = computed(() => batchRows.value.filter(r => r.selected));

function toggleSelectAll() {
  const allSelected = batchRows.value.every(r => r.selected);
  batchRows.value.forEach((r) => { r.selected = !allSelected; });
}

function applyUniformValue() {
  if (uniformValue.value === '') { return; }
  batchRows.value.forEach((r) => {
    if (r.selected) {
      r.target_value = uniformValue.value;
    }
  });
}

// ── 步骤控制 ──
function nextStep() {
  if (step.value < 3) { step.value++; }
}
function prevStep() {
  if (step.value > 1) { step.value--; }
}

// 弹窗打开重置
watch(() => props.modelValue, (visible) => {
  if (!visible) { return; }
  step.value = 1;
  Object.assign(baseForm, {
    target_name: '',
    unit: '',
    start_date: '',
    end_date: '',
    description: '',
    group_id: '',
  });
  batchRows.value = ALL_MEMBERS.map(m => ({ ...m }));
  uniformValue.value = '';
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
    title="批量下发目标"
    width="720px"
    :confirm-text="step === 3 ? '确认下发' : '下一步'"
    :cancel-text="step === 1 ? '取消' : '上一步'"
    :confirm-loading="loading"
    @confirm="step === 3 ? handleConfirm() : nextStep()"
    @cancel="step === 1 ? (show = false) : prevStep()"
  >
    <!-- 步骤指示器 -->
    <div class="flex items-center gap-2 mb-6">
      <template v-for="(s, i) in ['基本信息', '选择人员 & 设定目标值', '确认下发']" :key="i">
        <div
          class="flex items-center gap-1.5 text-sm"
          :class="step > i + 1 ? 'text-success' : step === i + 1 ? 'text-primary font-semibold' : 'text-gray-400'"
        >
          <span
            class="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
            :class="step > i + 1 ? 'bg-success text-white' : step === i + 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'"
          >
            <i v-if="step > i + 1" class="fa fa-check text-[9px]"></i>
            <span v-else>{{ i + 1 }}</span>
          </span>
          {{ s }}
        </div>
        <div v-if="i < 2" class="flex-1 h-px bg-gray-200"></div>
      </template>
    </div>

    <!-- Step 1: 基本信息 -->
    <div v-if="step === 1" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">
          目标名称 <span class="text-danger">*</span>
        </label>
        <input
          v-model="baseForm.target_name"
          type="text"
          placeholder="如：3月门店业绩目标"
          class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            单位 <span class="text-danger">*</span>
          </label>
          <input
            v-model="baseForm.unit"
            type="text"
            placeholder="如：万元、人、次"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">所属分组</label>
          <select
            v-model="baseForm.group_id"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none cursor-pointer"
          >
            <option value="">
              不指定分组
            </option>
            <option v-for="g in GROUP_OPTIONS" :key="g.value" :value="g.value">
              {{ g.label }}
            </option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">开始日期</label>
          <input v-model="baseForm.start_date" type="date" class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">结束日期</label>
          <input v-model="baseForm.end_date" type="date" class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">目标说明（选填）</label>
        <textarea
          v-model="baseForm.description"
          rows="2"
          placeholder="补充说明..."
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        ></textarea>
      </div>
    </div>

    <!-- Step 2: 选择人员 + 设定目标值 -->
    <div v-if="step === 2" class="space-y-4">
      <!-- 统一设置 -->
      <div class="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
        <span class="text-sm text-gray-600">统一设置目标值：</span>
        <input
          v-model="uniformValue"
          type="number"
          min="0"
          placeholder="输入统一值"
          class="w-32 h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
        />
        <span v-if="baseForm.unit" class="text-sm text-gray-500">{{ baseForm.unit }}</span>
        <UiAppButton variant="primary" size="sm" @click="applyUniformValue">
          应用到已选
        </UiAppButton>
        <span class="text-xs text-gray-400 ml-auto">已选 {{ selectedRows.length }} 人</span>
      </div>

      <!-- 人员表格 -->
      <div class="border border-gray-200 rounded-lg overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-3 py-2 text-left w-10">
                <input
                  type="checkbox"
                  :checked="batchRows.every(r => r.selected)"
                  class="cursor-pointer"
                  @change="toggleSelectAll"
                />
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium">
                人员
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium">
                所属门店
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium w-40">
                目标数值{{ baseForm.unit ? `（${baseForm.unit}）` : '' }}
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium">
                备注
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in batchRows" :key="row.member_id" class="border-b border-gray-100 last:border-0">
              <td class="px-3 py-2">
                <input v-model="row.selected" type="checkbox" class="cursor-pointer" />
              </td>
              <td class="px-3 py-2 font-medium text-gray-800">
                {{ row.member_name }}
              </td>
              <td class="px-3 py-2 text-gray-600">
                {{ row.store_name }}
              </td>
              <td class="px-3 py-2">
                <input
                  v-model="row.target_value"
                  type="number"
                  min="0"
                  placeholder="请输入"
                  class="w-full h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  :disabled="!row.selected"
                />
              </td>
              <td class="px-3 py-2">
                <input
                  v-model="row.description"
                  type="text"
                  placeholder="选填"
                  class="w-full h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  :disabled="!row.selected"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Step 3: 确认 -->
    <div v-if="step === 3" class="space-y-4">
      <div class="p-4 bg-gray-50 rounded-xl">
        <h4 class="text-sm font-semibold text-gray-700 mb-3">
          基本信息
        </h4>
        <div class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div><span class="text-gray-400">目标名称：</span>{{ baseForm.target_name }}</div>
          <div><span class="text-gray-400">单位：</span>{{ baseForm.unit }}</div>
          <div><span class="text-gray-400">起止时间：</span>{{ baseForm.start_date }} 至 {{ baseForm.end_date }}</div>
        </div>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-gray-700 mb-2">
          下发对象（{{ selectedRows.length }} 人）
        </h4>
        <div class="border border-gray-200 rounded-lg overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="px-3 py-2 text-left text-gray-600 font-medium">
                  人员
                </th>
                <th class="px-3 py-2 text-left text-gray-600 font-medium">
                  门店
                </th>
                <th class="px-3 py-2 text-left text-gray-600 font-medium">
                  目标值
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in selectedRows" :key="row.member_id" class="border-b border-gray-100 last:border-0">
                <td class="px-3 py-2 font-medium">
                  {{ row.member_name }}
                </td>
                <td class="px-3 py-2 text-gray-600">
                  {{ row.store_name }}
                </td>
                <td class="px-3 py-2 text-primary font-semibold">
                  {{ row.target_value }}{{ baseForm.unit }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </UiAppModal>
</template>
