<script lang="ts" setup>
import type { RegionNode } from '@/components/business/MemberTreeSelect.vue';
import type { OperationDeadlineConfig, OperationFillCycle, OperationFormField } from '@/types/operation';
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { OPERATION_FIELD_TYPE_OPTIONS, OPERATION_FILL_CYCLE_OPTIONS } from '@/types/operation';

const router = useRouter();
const route = useRoute();
const isEdit = computed(() => !!route.params.id);
const loading = ref(false);
const step = ref(1); // 1: 基本信息 + 字段设计, 2: 指派人员, 3: 确认

// ── 第一步：基本信息 ──

const baseForm = reactive({
  form_name: '',
  description: '',
  fill_cycle: '' as OperationFillCycle | '',
});

// ── 截止时间配置 ──
const deadlineConfig = reactive<OperationDeadlineConfig>({
  time: '23:59',
  day_of_week: 7,
  day_of_month: 1,
  deadline_date: '',
});

const WEEK_DAY_OPTIONS = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 7 },
];

const DAY_OF_MONTH_OPTIONS = Array.from({ length: 28 }, (_, i) => ({
  label: `${i + 1}号`,
  value: i + 1,
}));

// ── 任务字段设计 ──

const fields = ref<OperationFormField[]>([]);

let fieldCounter = 0;
function addField() {
  fieldCounter++;
  fields.value.push({
    field_key: `field_${fieldCounter}`,
    name: '',
    type: 'text',
    required: false,
    placeholder: '',
    unit: '',
    options: [],
  });
}

function removeField(index: number) {
  fields.value.splice(index, 1);
}

function moveField(index: number, direction: 'up' | 'down') {
  const newIndex = direction === 'up' ? index - 1 : index + 1;
  if (newIndex < 0 || newIndex >= fields.value.length) { return; }
  const temp = fields.value[index];
  fields.value[index] = fields.value[newIndex];
  fields.value[newIndex] = temp;
}

function addOption(field: OperationFormField) {
  if (!field.options) { field.options = []; }
  field.options.push('');
}

function removeOption(field: OperationFormField, optIndex: number) {
  field.options?.splice(optIndex, 1);
}

function isSelectType(type: string) {
  return type === 'select' || type === 'multi_select';
}

function getFieldTypeLabel(value: string) {
  return OPERATION_FIELD_TYPE_OPTIONS.find(t => t.value === value)?.label ?? value;
}

function getCycleLabel(value: string) {
  return OPERATION_FILL_CYCLE_OPTIONS.find(c => c.value === value)?.label ?? value;
}

function getDeadlineDescription(): string {
  const cycle = baseForm.fill_cycle;
  if (!cycle) { return ''; }
  if (cycle === '每日') {
    return `每天 ${deadlineConfig.time} 前提交`;
  }
  if (cycle === '每周') {
    const dayLabel = WEEK_DAY_OPTIONS.find(d => d.value === deadlineConfig.day_of_week)?.label ?? '';
    return `每${dayLabel} ${deadlineConfig.time} 前提交`;
  }
  if (cycle === '每月') {
    return `每月 ${deadlineConfig.day_of_month} 号 ${deadlineConfig.time} 前提交`;
  }
  if (cycle === '单次') {
    return deadlineConfig.deadline_date
      ? `${deadlineConfig.deadline_date} ${deadlineConfig.time} 前提交`
      : '请设置截止日期';
  }
  return '';
}

// ── 第二步：指派人员（树形选择） ──
const memberTreeData: RegionNode[] = [
  {
    id: 'region_1',
    name: '青岛区域',
    stores: [
      {
        id: 'store_1',
        name: '崂山旗舰店',
        members: [
          { id: '1', name: '张小明', role: '销售顾问' },
          { id: '2', name: '李丽', role: '销售顾问' },
          { id: '3', name: '王店长', role: '店长' },
        ],
      },
      {
        id: 'store_2',
        name: '黄岛直营店',
        members: [
          { id: '4', name: '赵倩', role: '销售顾问' },
          { id: '5', name: '李店长', role: '店长' },
        ],
      },
      {
        id: 'store_3',
        name: '市北社区店',
        members: [
          { id: '6', name: '刘阳', role: '销售顾问' },
          { id: '7', name: '赵店长', role: '店长' },
        ],
      },
    ],
  },
  {
    id: 'region_2',
    name: '济南区域',
    stores: [
      {
        id: 'store_4',
        name: '李沧加盟店',
        members: [
          { id: '8', name: '王建国', role: '销售顾问' },
          { id: '9', name: '陈晓燕', role: '销售顾问' },
          { id: '10', name: '刘店长', role: '店长' },
        ],
      },
    ],
  },
];

const selectedMemberIds = ref<string[]>([]);

// 从树形数据中找到已选人员的详细信息（用于确认页展示）
const selectedMembersDetail = computed(() => {
  const set = new Set(selectedMemberIds.value);
  const result: { id: string; name: string; role?: string; storeName: string; regionName: string }[] = [];
  for (const region of memberTreeData) {
    for (const store of region.stores) {
      for (const member of store.members) {
        if (set.has(member.id)) {
          result.push({ ...member, storeName: store.name, regionName: region.name });
        }
      }
    }
  }
  return result;
});

// ── 校验 ──
const stepError = ref('');

function validateStep1(): boolean {
  if (!baseForm.form_name.trim()) {
    stepError.value = '请填写任务名称';
    return false;
  }
  if (!baseForm.fill_cycle) {
    stepError.value = '请选择填写周期';
    return false;
  }
  if (baseForm.fill_cycle === '单次' && !deadlineConfig.deadline_date) {
    stepError.value = '请设置截止日期';
    return false;
  }
  if (fields.value.length === 0) {
    stepError.value = '请至少添加一个任务字段';
    return false;
  }
  const emptyField = fields.value.find(f => !f.name.trim());
  if (emptyField) {
    stepError.value = '请填写所有字段名称';
    return false;
  }
  const emptyOptions = fields.value.find(f => isSelectType(f.type) && (!f.options || f.options.length === 0));
  if (emptyOptions) {
    stepError.value = `字段「${emptyOptions.name}」请至少添加一个选项`;
    return false;
  }
  stepError.value = '';
  return true;
}

function validateStep2(): boolean {
  if (selectedMemberIds.value.length === 0) {
    stepError.value = '请至少选择一名指派人员';
    return false;
  }
  stepError.value = '';
  return true;
}

// ── 步骤控制 ──
function nextStep() {
  if (step.value === 1 && !validateStep1()) { return; }
  if (step.value === 2 && !validateStep2()) { return; }
  if (step.value < 3) { step.value++; }
}
function prevStep() {
  if (step.value > 1) { step.value--; }
}

function goBack() {
  router.push('/operation');
}

async function handleConfirm() {
  loading.value = true;
  // TODO: POST /app_api/v1/operation-forms
  await new Promise(r => setTimeout(r, 800));
  loading.value = false;
  router.push('/operation');
}
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- 页面标题 -->
    <BusinessPageHeader :title="isEdit ? '编辑运营任务' : '新建运营任务'" subtitle="配置任务信息、设计填写字段，并指派给相关人员">
      <template #actions>
        <UiAppButton variant="default" @click="goBack">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4 mr-1 inline"
            viewBox="0 0 20 20"
            fill="currentColor"
          ><path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd" /></svg>
          返回列表
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- 步骤指示器 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
      <div class="flex items-center gap-2">
        <template v-for="(s, i) in ['基本信息 & 字段设计', '指派人员', '确认提交']" :key="i">
          <div
            class="flex items-center gap-1.5 text-sm"
            :class="step > i + 1 ? 'text-success' : step === i + 1 ? 'text-primary font-semibold' : 'text-gray-400'"
          >
            <span
              class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
              :class="step > i + 1 ? 'bg-success text-white' : step === i + 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'"
            >
              <svg
                v-if="step > i + 1"
                xmlns="http://www.w3.org/2000/svg"
                class="w-3 h-3"
                viewBox="0 0 20 20"
                fill="currentColor"
              ><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>
              <span v-else>{{ i + 1 }}</span>
            </span>
            {{ s }}
          </div>
          <div v-if="i < 2" class="flex-1 h-px bg-gray-200"></div>
        </template>
      </div>
    </div>

    <!-- Step 1: 基本信息 + 字段设计 -->
    <div v-if="step === 1" class="space-y-6">
      <!-- 基本信息 -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h4 class="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <span class="w-1 h-4 bg-primary rounded-full inline-block"></span>
          基本信息
        </h4>
        <div class="max-w-2xl space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              任务名称 <span class="text-danger">*</span>
            </label>
            <input
              v-model="baseForm.form_name"
              type="text"
              placeholder="如：每日运营日报、每周销售周报"
              class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">任务说明</label>
            <textarea
              v-model="baseForm.description"
              rows="2"
              placeholder="向填写人展示的说明文字..."
              class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              填写周期 <span class="text-danger">*</span>
            </label>
            <div class="flex gap-2">
              <button
                v-for="c in OPERATION_FILL_CYCLE_OPTIONS"
                :key="c.value"
                class="px-4 py-2 text-sm rounded-lg border transition-all cursor-pointer"
                :class="baseForm.fill_cycle === c.value
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'"
                @click="baseForm.fill_cycle = c.value"
              >
                {{ c.label }}
              </button>
            </div>
          </div>

          <!-- 截止时间配置 -->
          <div v-if="baseForm.fill_cycle">
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              截止时间 <span class="text-danger">*</span>
            </label>
            <div class="flex items-center gap-3 flex-wrap">
              <!-- 每周：选择周几 -->
              <template v-if="baseForm.fill_cycle === '每周'">
                <select
                  v-model.number="deadlineConfig.day_of_week"
                  class="h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary appearance-none cursor-pointer"
                >
                  <option v-for="d in WEEK_DAY_OPTIONS" :key="d.value" :value="d.value">
                    {{ d.label }}
                  </option>
                </select>
              </template>

              <!-- 每月：选择几号 -->
              <template v-if="baseForm.fill_cycle === '每月'">
                <select
                  v-model.number="deadlineConfig.day_of_month"
                  class="h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary appearance-none cursor-pointer"
                >
                  <option v-for="d in DAY_OF_MONTH_OPTIONS" :key="d.value" :value="d.value">
                    {{ d.label }}
                  </option>
                </select>
              </template>

              <!-- 单次：选择具体日期 -->
              <template v-if="baseForm.fill_cycle === '单次'">
                <input
                  v-model="deadlineConfig.deadline_date"
                  type="date"
                  class="h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                />
              </template>

              <!-- 所有周期：选择时间 -->
              <input
                v-model="deadlineConfig.time"
                type="time"
                class="h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
              />

              <span class="text-sm text-gray-500">{{ getDeadlineDescription() }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 任务字段设计 -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div class="flex items-center justify-between mb-4">
          <h4 class="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <span class="w-1 h-4 bg-success rounded-full inline-block"></span>
            任务字段
          </h4>
          <UiAppButton variant="default" size="sm" @click="addField">
            + 添加字段
          </UiAppButton>
        </div>

        <!-- 空状态 -->
        <div v-if="!fields.length" class="text-center py-10 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
          <p class="text-gray-400 text-sm mb-2">
            还没有配置任务字段
          </p>
          <p class="text-gray-400 text-xs">
            点击「添加字段」开始配置
          </p>
        </div>

        <!-- 字段列表 -->
        <div v-else class="space-y-3">
          <div
            v-for="(field, index) in fields"
            :key="field.field_key"
            class="border border-gray-200 rounded-lg p-3 bg-white hover:border-primary/30 transition-colors"
          >
            <div class="flex items-start gap-3">
              <!-- 排序按钮 -->
              <div class="flex flex-col gap-0.5 pt-1">
                <button
                  class="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer disabled:opacity-30 leading-none"
                  :disabled="index === 0"
                  @click="moveField(index, 'up')"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-3 h-3"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  ><path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd" /></svg>
                </button>
                <button
                  class="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer disabled:opacity-30 leading-none"
                  :disabled="index === fields.length - 1"
                  @click="moveField(index, 'down')"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-3 h-3"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  ><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>
                </button>
              </div>

              <!-- 字段配置 -->
              <div class="flex-1 grid grid-cols-3 gap-2">
                <div>
                  <input
                    v-model="field.name"
                    type="text"
                    placeholder="字段名称"
                    class="w-full h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <select
                    v-model="field.type"
                    class="w-full h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary appearance-none cursor-pointer"
                  >
                    <option v-for="t in OPERATION_FIELD_TYPE_OPTIONS" :key="t.value" :value="t.value">
                      {{ t.label }}
                    </option>
                  </select>
                </div>
                <div class="flex items-center gap-2">
                  <input
                    v-if="field.type === 'number'"
                    v-model="field.unit"
                    type="text"
                    placeholder="单位"
                    class="w-16 h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  />
                  <label class="flex items-center gap-1 text-xs text-gray-500 cursor-pointer whitespace-nowrap">
                    <input v-model="field.required" type="checkbox" class="cursor-pointer" />
                    必填
                  </label>
                </div>
              </div>

              <!-- 删除 -->
              <button
                class="text-gray-400 hover:text-danger transition-colors cursor-pointer p-1 shrink-0"
                title="删除字段"
                @click="removeField(index)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="w-4 h-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                ><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>
              </button>
            </div>

            <!-- 选项管理（单选/多选） -->
            <div v-if="isSelectType(field.type)" class="mt-2 ml-8 p-3 bg-gray-50 rounded-lg">
              <div class="text-xs text-gray-500 mb-2">
                选项列表
              </div>
              <div class="space-y-1.5">
                <div v-for="(_, optIndex) in field.options" :key="optIndex" class="flex items-center gap-2">
                  <span class="text-xs text-gray-400 w-5 text-right shrink-0">{{ optIndex + 1 }}.</span>
                  <input
                    v-model="field.options![optIndex]"
                    type="text"
                    :placeholder="`选项 ${optIndex + 1}`"
                    class="flex-1 h-7 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  />
                  <button
                    class="text-gray-400 hover:text-danger transition-colors cursor-pointer shrink-0"
                    @click="removeOption(field, optIndex)"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="w-3.5 h-3.5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    ><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>
                  </button>
                </div>
              </div>
              <button
                class="mt-2 text-xs text-primary hover:text-primary/70 transition-colors cursor-pointer"
                @click="addOption(field)"
              >
                + 添加选项
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Step 2: 指派人员 -->
    <div v-if="step === 2" class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <h4 class="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <span class="w-1 h-4 bg-primary rounded-full inline-block"></span>
        选择指派人员
      </h4>
      <BusinessMemberTreeSelect
        v-model="selectedMemberIds"
        :data="memberTreeData"
      />
    </div>

    <!-- Step 3: 确认 -->
    <div v-if="step === 3" class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <div class="space-y-6">
        <!-- 基本信息 -->
        <div class="p-4 bg-gray-50 rounded-xl">
          <h4 class="text-sm font-semibold text-gray-700 mb-3">
            基本信息
          </h4>
          <div class="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <div><span class="text-gray-400">任务名称：</span>{{ baseForm.form_name }}</div>
            <div><span class="text-gray-400">填写周期：</span>{{ getCycleLabel(baseForm.fill_cycle) }}</div>
            <div><span class="text-gray-400">截止时间：</span>{{ getDeadlineDescription() }}</div>
            <div v-if="baseForm.description" class="col-span-2">
              <span class="text-gray-400">任务说明：</span>{{ baseForm.description }}
            </div>
          </div>
        </div>

        <!-- 任务字段 -->
        <div class="p-4 bg-gray-50 rounded-xl">
          <h4 class="text-sm font-semibold text-gray-700 mb-3">
            任务字段（{{ fields.length }} 个）
          </h4>
          <div class="space-y-1.5">
            <div v-for="field in fields" :key="field.field_key" class="text-sm">
              <div class="flex items-center gap-3">
                <span class="text-gray-700">{{ field.name }}</span>
                <UiAppBadge type="default">
                  {{ getFieldTypeLabel(field.type) }}
                </UiAppBadge>
                <span v-if="field.unit" class="text-gray-400">{{ field.unit }}</span>
                <span v-if="field.required" class="text-danger text-xs">必填</span>
              </div>
              <div v-if="isSelectType(field.type) && field.options?.length" class="ml-4 mt-1 flex flex-wrap gap-1.5">
                <span v-for="(opt, oi) in field.options" :key="oi" class="px-2 py-0.5 bg-white border border-gray-200 rounded text-xs text-gray-600">
                  {{ opt || `选项 ${oi + 1}` }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 指派人员 -->
        <div>
          <h4 class="text-sm font-semibold text-gray-700 mb-3">
            指派人员（{{ selectedMembersDetail.length }} 人）
          </h4>
          <div class="border border-gray-200 rounded-lg overflow-hidden">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th class="px-4 py-3 text-left text-gray-600 font-medium">
                    姓名
                  </th>
                  <th class="px-4 py-3 text-left text-gray-600 font-medium">
                    所属区域
                  </th>
                  <th class="px-4 py-3 text-left text-gray-600 font-medium">
                    所属门店
                  </th>
                  <th class="px-4 py-3 text-left text-gray-600 font-medium">
                    角色
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in selectedMembersDetail" :key="row.id" class="border-b border-gray-100 last:border-0">
                  <td class="px-4 py-3 font-medium">
                    {{ row.name }}
                  </td>
                  <td class="px-4 py-3 text-gray-600">
                    {{ row.regionName }}
                  </td>
                  <td class="px-4 py-3 text-gray-600">
                    {{ row.storeName }}
                  </td>
                  <td class="px-4 py-3">
                    <UiAppBadge :type="row.role === '店长' ? 'primary' : 'default'">
                      {{ row.role }}
                    </UiAppBadge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mt-6 flex items-center justify-between">
      <UiAppButton variant="default" @click="step === 1 ? goBack() : prevStep()">
        {{ step === 1 ? '取消' : '< 上一步' }}
      </UiAppButton>
      <span v-if="stepError" class="text-sm text-danger">{{ stepError }}</span>
      <UiAppButton
        variant="primary"
        :loading="loading"
        @click="step === 3 ? handleConfirm() : nextStep()"
      >
        {{ step === 3 ? '确认提交' : '下一步 >' }}
      </UiAppButton>
    </div>
  </div>
</template>
