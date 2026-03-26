<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';

const props = defineProps<{
  modelValue: boolean;
  mode: 'create' | 'edit';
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

// ── 基本信息 ──
const baseForm = reactive({
  form_name: '',
  description: '',
  fill_cycle: '' as '' | '每日' | '每周' | '每月' | '单次',
  deadline_hour: '23',
  deadline_minute: '59',
});

const CYCLE_OPTIONS = [
  { label: '每日', value: '每日' },
  { label: '每周', value: '每周' },
  { label: '每月', value: '每月' },
  { label: '单次', value: '单次' },
];

// ── 任务字段设计 ──
interface FormField {
  id: string;
  field_name: string;
  field_type: string;
  required: boolean;
  placeholder: string;
  unit: string;
  options: string[];
}

const FIELD_TYPE_OPTIONS = [
  { label: '文本', value: 'text' },
  { label: '多行文本', value: 'textarea' },
  { label: '数字', value: 'number' },
  { label: '单选', value: 'select' },
  { label: '多选', value: 'multi-select' },
  { label: '日期', value: 'date' },
  { label: '时间', value: 'time' },
  { label: '附件', value: 'attachment' },
  { label: '图片', value: 'image' },
  { label: '评分', value: 'rating' },
];

const fields = ref<FormField[]>([]);

let fieldCounter = 0;
function addField() {
  fieldCounter++;
  fields.value.push({
    id: `field_${fieldCounter}`,
    field_name: '',
    field_type: 'text',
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

// 快速添加预置日报模板字段
function addDailyReportPreset() {
  const presets: Omit<FormField, 'id'>[] = [
    { field_name: '今日新增客户数', field_type: 'number', required: true, placeholder: '0', unit: '人', options: [] },
    { field_name: '今日跟进次数', field_type: 'number', required: true, placeholder: '0', unit: '次', options: [] },
    { field_name: '今日邀约到店人数', field_type: 'number', required: true, placeholder: '0', unit: '人', options: [] },
    { field_name: '今日量尺次数', field_type: 'number', required: true, placeholder: '0', unit: '次', options: [] },
    { field_name: '今日成交金额', field_type: 'number', required: true, placeholder: '0', unit: '元', options: [] },
    { field_name: '今日成交订单量', field_type: 'number', required: true, placeholder: '0', unit: '单', options: [] },
    { field_name: '今日主要工作内容', field_type: 'textarea', required: true, placeholder: '描述今天主要做了哪些工作...', unit: '', options: [] },
    { field_name: '明日工作计划', field_type: 'textarea', required: true, placeholder: '明天计划做什么...', unit: '', options: [] },
    { field_name: '遇到的问题/需要支持的资源', field_type: 'textarea', required: false, placeholder: '选填', unit: '', options: [] },
  ];
  fields.value = presets.map((p, i) => ({ ...p, id: `preset_${i}` }));
}

// 弹窗打开重置
watch(() => props.modelValue, (visible) => {
  if (!visible) { return; }
  if (props.mode === 'create') {
    Object.assign(baseForm, { form_name: '', description: '', fill_cycle: '', deadline_hour: '23', deadline_minute: '59' });
    fields.value = [];
    fieldCounter = 0;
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
    :title="mode === 'create' ? '新建运营任务' : '编辑运营任务'"
    width="680px"
    :confirm-text="mode === 'create' ? '创建任务' : '保存'"
    :confirm-loading="loading"
    @confirm="handleConfirm"
  >
    <div class="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
      <!-- 基本信息 -->
      <div>
        <h4 class="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <span class="w-1 h-4 bg-primary rounded-full inline-block"></span>
          基本信息
        </h4>
        <div class="space-y-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              任务名称 <span class="text-danger">*</span>
            </label>
            <input
              v-model="baseForm.form_name"
              type="text"
              placeholder="如：每日运营日报、每周销售周报"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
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

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">
                填写周期 <span class="text-danger">*</span>
              </label>
              <div class="flex gap-2">
                <button
                  v-for="c in CYCLE_OPTIONS"
                  :key="c.value"
                  class="px-3 py-1.5 text-sm rounded-lg border transition-all cursor-pointer"
                  :class="baseForm.fill_cycle === c.value
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'"
                  @click="baseForm.fill_cycle = c.value as typeof baseForm.fill_cycle"
                >
                  {{ c.label }}
                </button>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">截止时间</label>
              <div class="flex items-center gap-1">
                <input
                  v-model="baseForm.deadline_hour"
                  type="number"
                  min="0"
                  max="23"
                  class="w-16 h-9 px-2 text-sm text-center border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                />
                <span class="text-gray-400">:</span>
                <input
                  v-model="baseForm.deadline_minute"
                  type="number"
                  min="0"
                  max="59"
                  class="w-16 h-9 px-2 text-sm text-center border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 任务字段设计器 -->
      <div>
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <span class="w-1 h-4 bg-success rounded-full inline-block"></span>
            任务字段
          </h4>
          <div class="flex gap-2">
            <button
              class="text-xs text-primary hover:text-primary/70 transition-colors cursor-pointer"
              @click="addDailyReportPreset"
            >
              <i class="fa fa-magic mr-1"></i>使用日报模板
            </button>
            <UiAppButton variant="default" size="sm" @click="addField">
              <i class="fa fa-plus mr-1"></i>添加字段
            </UiAppButton>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="!fields.length" class="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
          <p class="text-gray-400 text-sm mb-2">
            还没有配置任务字段
          </p>
          <p class="text-gray-400 text-xs">
            点击「添加字段」自定义，或点击「使用日报模板」快速填充
          </p>
        </div>

        <!-- 字段列表 -->
        <div v-else class="space-y-3">
          <div
            v-for="(field, index) in fields"
            :key="field.id"
            class="border border-gray-200 rounded-lg p-3 bg-white hover:border-primary/30 transition-colors"
          >
            <div class="flex items-start gap-3">
              <!-- 排序按钮 -->
              <div class="flex flex-col gap-0.5 pt-1">
                <button
                  class="text-gray-300 hover:text-gray-500 transition-colors cursor-pointer disabled:opacity-30"
                  :disabled="index === 0"
                  @click="moveField(index, 'up')"
                >
                  <i class="fa fa-chevron-up text-xs"></i>
                </button>
                <button
                  class="text-gray-300 hover:text-gray-500 transition-colors cursor-pointer disabled:opacity-30"
                  :disabled="index === fields.length - 1"
                  @click="moveField(index, 'down')"
                >
                  <i class="fa fa-chevron-down text-xs"></i>
                </button>
              </div>

              <!-- 字段配置 -->
              <div class="flex-1 grid grid-cols-3 gap-2">
                <div>
                  <input
                    v-model="field.field_name"
                    type="text"
                    placeholder="字段名称"
                    class="w-full h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <select
                    v-model="field.field_type"
                    class="w-full h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary appearance-none cursor-pointer"
                  >
                    <option v-for="t in FIELD_TYPE_OPTIONS" :key="t.value" :value="t.value">
                      {{ t.label }}
                    </option>
                  </select>
                </div>
                <div class="flex items-center gap-2">
                  <input
                    v-if="field.field_type === 'number'"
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
                class="text-gray-300 hover:text-danger transition-colors cursor-pointer p-1"
                @click="removeField(index)"
              >
                <i class="fa fa-trash-o text-sm"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </UiAppModal>
</template>
