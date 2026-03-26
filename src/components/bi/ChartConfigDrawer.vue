<script lang="ts" setup>
import type {
  AggregationType,
  ChartConfig,
  ChartFilterConfig,
  ChartSize,
  ChartType,
  DataSourceKey,
  SelectedFieldConfig,
  SortOrder,
} from '@/types/bi';
import { computed, reactive, ref, watch } from 'vue';
import {
  AGGREGATION_OPTIONS,
  CHART_SIZE_OPTIONS,
  CHART_TYPE_OPTIONS,
  SORT_OPTIONS,
} from '@/types/bi';
import { DATA_SOURCES, getFilterDimensionsForSource } from './chart-config-data';

const props = defineProps<{
  modelValue: boolean;
  /** 编辑模式时传入已有配置 */
  editChart?: ChartConfig | null;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'confirm': [config: ChartConfig];
}>();

// ── 步骤控制 ──────────────────────────────────────────────────────────────────
const currentStep = ref(1);
const STEPS = [
  { num: 1, label: '选择数据源' },
  { num: 2, label: '选择字段' },
  { num: 3, label: '筛选条件' },
  { num: 4, label: '图表类型' },
  { num: 5, label: '图表配置' },
];

// ── 表单状态 ──────────────────────────────────────────────────────────────────
const form = reactive({
  dataSource: '' as DataSourceKey | '',
  selectedFields: [] as SelectedFieldConfig[],
  filters: [] as ChartFilterConfig[],
  chartType: 'bar' as ChartType,
  title: '',
  size: 'medium' as ChartSize,
  sortOrder: 'default' as SortOrder,
  topN: 0,
  showLegend: true,
  showDataLabel: false,
});

// ── 初始化 / 编辑模式 ─────────────────────────────────────────────────────────
watch(() => props.modelValue, (open) => {
  if (open) {
    if (props.editChart) {
      form.dataSource = props.editChart.dataSource;
      form.selectedFields = JSON.parse(JSON.stringify(props.editChart.fields));
      form.filters = JSON.parse(JSON.stringify(props.editChart.filters));
      form.chartType = props.editChart.chartType;
      form.title = props.editChart.title;
      form.size = props.editChart.size;
      form.sortOrder = props.editChart.sortOrder;
      form.topN = props.editChart.topN;
      form.showLegend = props.editChart.showLegend;
      form.showDataLabel = props.editChart.showDataLabel;
      currentStep.value = 1;
    } else {
      resetForm();
    }
  }
});

function resetForm() {
  form.dataSource = '';
  form.selectedFields = [];
  form.filters = [];
  form.chartType = 'bar';
  form.title = '';
  form.size = 'medium';
  form.sortOrder = 'default';
  form.topN = 0;
  form.showLegend = true;
  form.showDataLabel = false;
  currentStep.value = 1;
}

function close() {
  emit('update:modelValue', false);
}

// ── Step 1: 数据源 ────────────────────────────────────────────────────────────
function selectDataSource(key: DataSourceKey) {
  if (form.dataSource !== key) {
    form.dataSource = key;
    form.selectedFields = [];
    form.filters = [];
  }
}

const currentSource = computed(() =>
  DATA_SOURCES.find(s => s.key === form.dataSource),
);

// ── Step 2: 字段选择 ──────────────────────────────────────────────────────────
function isFieldSelected(fieldKey: string) {
  return form.selectedFields.some(f => f.fieldKey === fieldKey);
}

function toggleField(fieldKey: string) {
  const idx = form.selectedFields.findIndex(f => f.fieldKey === fieldKey);
  if (idx >= 0) {
    form.selectedFields.splice(idx, 1);
  } else {
    if (form.selectedFields.length >= 10) { return; }
    const field = currentSource.value?.fields.find(f => f.key === fieldKey);
    if (!field) { return; }
    form.selectedFields.push({
      fieldKey,
      role: field.fieldType === 'dimension' ? 'dimension' : 'measure',
      aggregation: field.fieldType === 'measure' ? 'sum' : undefined,
    });
  }
}

function setFieldRole(fieldKey: string, role: 'dimension' | 'measure') {
  const f = form.selectedFields.find(sf => sf.fieldKey === fieldKey);
  if (f) {
    f.role = role;
    if (role === 'measure' && !f.aggregation) { f.aggregation = 'sum'; }
    if (role === 'dimension') { f.aggregation = undefined; }
  }
}

function setAggregation(fieldKey: string, agg: AggregationType) {
  const f = form.selectedFields.find(sf => sf.fieldKey === fieldKey);
  if (f) { f.aggregation = agg; }
}

function getFieldLabel(fieldKey: string) {
  return currentSource.value?.fields.find(f => f.key === fieldKey)?.label || fieldKey;
}

function removeField(fieldKey: string) {
  form.selectedFields = form.selectedFields.filter(f => f.fieldKey !== fieldKey);
}

// ── Step 3: 筛选条件 ─────────────────────────────────────────────────────────
const availableFilters = computed(() => {
  if (!form.dataSource) { return []; }
  return getFilterDimensionsForSource(form.dataSource);
});

function isFilterSelected(key: string) {
  return form.filters.some(f => f.dimensionKey === key);
}

function toggleFilter(key: string) {
  const idx = form.filters.findIndex(f => f.dimensionKey === key);
  if (idx >= 0) {
    form.filters.splice(idx, 1);
  } else {
    const dim = availableFilters.value.find(d => d.key === key);
    if (!dim) { return; }
    form.filters.push({
      dimensionKey: dim.key,
      defaultValue: dim.controlType === 'single_select' ? (dim.options[0]?.value || '') : [],
    });
  }
}

function getFilterConfig(key: string) {
  return form.filters.find(f => f.dimensionKey === key);
}

// ── Step 4: 推荐图表类型 ─────────────────────────────────────────────────────
const recommendedTypes = computed<ChartType[]>(() => {
  const dims = form.selectedFields.filter(f => f.role === 'dimension');
  const measures = form.selectedFields.filter(f => f.role === 'measure');
  const hasDim = dims.length > 0;
  const dimField = hasDim ? currentSource.value?.fields.find(f => f.key === dims[0].fieldKey) : null;
  const isTime = dimField?.dataType === 'time';
  const isOrdered = dimField?.dataType === 'ordered_status';

  const types: ChartType[] = [];
  if (!hasDim && measures.length === 1) { types.push('kpi'); }
  if (isTime) { types.push('line'); }
  if (hasDim) { types.push('bar', 'horizontal_bar'); }
  if (hasDim && measures.length === 1) { types.push('pie'); }
  if (isOrdered) { types.push('funnel'); }
  if (form.selectedFields.length >= 3) { types.push('table'); }
  // fallback
  if (types.length === 0) { types.push('bar', 'line', 'table'); }
  return types;
});

// ── 自动生成标题 ──────────────────────────────────────────────────────────────
const autoTitle = computed(() => {
  const src = currentSource.value?.label || '';
  const measureLabels = form.selectedFields
    .filter(f => f.role === 'measure')
    .map(f => getFieldLabel(f.fieldKey))
    .slice(0, 2)
    .join('、');
  const typeLabel = CHART_TYPE_OPTIONS.find(t => t.key === form.chartType)?.label || '';
  return `${src}${measureLabels ? ` - ${measureLabels}` : ''} ${typeLabel}`;
});

// ── 步骤导航 ──────────────────────────────────────────────────────────────────
const canNext = computed(() => {
  switch (currentStep.value) {
    case 1: return !!form.dataSource;
    case 2: return form.selectedFields.length > 0;
    case 3: return true; // 筛选条件可选
    case 4: return !!form.chartType;
    case 5: return true;
    default: return false;
  }
});

function nextStep() {
  if (canNext.value && currentStep.value < 5) {
    currentStep.value++;
    // 进入第5步时自动填充标题
    if (currentStep.value === 5 && !form.title) {
      form.title = autoTitle.value;
    }
  }
}

function prevStep() {
  if (currentStep.value > 1) { currentStep.value--; }
}

function handleConfirm() {
  const config: ChartConfig = {
    id: props.editChart?.id || `chart-${Date.now()}`,
    title: form.title || autoTitle.value,
    dataSource: form.dataSource as DataSourceKey,
    fields: JSON.parse(JSON.stringify(form.selectedFields)),
    chartType: form.chartType,
    size: form.size,
    sortOrder: form.sortOrder,
    topN: form.topN,
    showLegend: form.showLegend,
    showDataLabel: form.showDataLabel,
    filters: JSON.parse(JSON.stringify(form.filters)),
  };
  emit('confirm', config);
  close();
}
</script>

<template>
  <UiAppDrawer
    :model-value="modelValue"
    :title="editChart ? '编辑图表' : '添加图表'"
    width="640px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <!-- 步骤指示器 -->
    <div class="flex items-center gap-1 mb-6 pb-4 border-b border-gray-100">
      <template v-for="(step, idx) in STEPS" :key="step.num">
        <div
          class="flex items-center gap-1.5 cursor-pointer"
          @click="step.num < currentStep ? currentStep = step.num : undefined"
        >
          <span
            class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-colors"
            :class="currentStep === step.num
              ? 'bg-primary text-white'
              : currentStep > step.num
                ? 'bg-primary/20 text-primary'
                : 'bg-gray-100 text-gray-400'"
          >
            {{ step.num }}
          </span>
          <span
            class="text-xs font-medium hidden sm:inline"
            :class="currentStep >= step.num ? 'text-gray-700' : 'text-gray-400'"
          >
            {{ step.label }}
          </span>
        </div>
        <div
          v-if="idx < STEPS.length - 1"
          class="flex-1 h-px mx-1"
          :class="currentStep > step.num ? 'bg-primary/30' : 'bg-gray-200'"
        ></div>
      </template>
    </div>

    <!-- Step 1: 选择数据源 -->
    <div v-if="currentStep === 1" class="space-y-3">
      <p class="text-sm text-gray-500 mb-4">
        选择要分析的业务模块数据
      </p>
      <div class="grid grid-cols-2 gap-3">
        <button
          v-for="source in DATA_SOURCES"
          :key="source.key"
          class="text-left p-4 rounded-xl border-2 transition-all"
          :class="form.dataSource === source.key
            ? 'border-primary bg-primary/5'
            : 'border-gray-100 hover:border-gray-200 bg-white'"
          @click="selectDataSource(source.key)"
        >
          <p class="text-sm font-semibold text-gray-700">
            {{ source.label }}
          </p>
          <p class="text-xs text-gray-400 mt-1">
            {{ source.description }}
          </p>
          <p class="text-xs text-gray-300 mt-1.5">
            {{ source.fields.length }} 个可选字段
          </p>
        </button>
      </div>
    </div>

    <!-- Step 2: 选择显示字段 -->
    <div v-else-if="currentStep === 2" class="space-y-4">
      <p class="text-sm text-gray-500">
        从「{{ currentSource?.label }}」中勾选要展示的字段
        <span class="text-gray-400">（已选 {{ form.selectedFields.length }}/10）</span>
      </p>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- 左侧：可选字段 -->
        <div>
          <h4 class="text-xs font-semibold text-gray-500 uppercase mb-2">
            可选字段
          </h4>
          <div class="space-y-1.5 max-h-80 overflow-y-auto">
            <label
              v-for="field in currentSource?.fields"
              :key="field.key"
              class="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer transition-colors"
              :class="isFieldSelected(field.key) ? 'bg-primary/5' : 'hover:bg-gray-50'"
            >
              <input
                type="checkbox"
                :checked="isFieldSelected(field.key)"
                :disabled="!isFieldSelected(field.key) && form.selectedFields.length >= 10"
                class="rounded border-gray-300 text-primary focus:ring-primary/40"
                @change="toggleField(field.key)"
              />
              <span class="text-sm text-gray-700 flex-1">{{ field.label }}</span>
              <span
                class="text-[10px] px-1.5 py-0.5 rounded-full"
                :class="field.fieldType === 'dimension'
                  ? 'bg-blue-50 text-blue-500'
                  : 'bg-green-50 text-green-500'"
              >
                {{ field.fieldType === 'dimension' ? '维度（横轴）' : '数值（纵轴）' }}
              </span>
            </label>
          </div>
        </div>

        <!-- 右侧：已选字段配置 -->
        <div>
          <h4 class="text-xs font-semibold text-gray-500 uppercase mb-2">
            已选字段
          </h4>
          <div v-if="form.selectedFields.length === 0" class="text-xs text-gray-400 py-6 text-center">
            从左侧勾选字段
          </div>
          <div v-else class="space-y-2 max-h-80 overflow-y-auto">
            <div
              v-for="sf in form.selectedFields"
              :key="sf.fieldKey"
              class="bg-white border border-gray-100 rounded-lg p-3"
            >
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium text-gray-700">{{ getFieldLabel(sf.fieldKey) }}</span>
                <button
                  class="text-gray-300 hover:text-danger text-xs"
                  @click="removeField(sf.fieldKey)"
                >
                  <i class="fa fa-times"></i>
                </button>
              </div>
              <!-- 角色切换 -->
              <div class="flex items-center gap-2 mb-1.5">
                <button
                  class="text-[11px] px-2 py-0.5 rounded-full transition-colors"
                  :class="sf.role === 'dimension' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'"
                  @click="setFieldRole(sf.fieldKey, 'dimension')"
                >
                  维度（横轴）
                </button>
                <button
                  class="text-[11px] px-2 py-0.5 rounded-full transition-colors"
                  :class="sf.role === 'measure' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'"
                  @click="setFieldRole(sf.fieldKey, 'measure')"
                >
                  数值（纵轴）
                </button>
              </div>
              <!-- 聚合方式（仅数值字段） -->
              <div v-if="sf.role === 'measure'" class="mt-1.5">
                <select
                  :value="sf.aggregation"
                  class="w-full text-xs border border-gray-200 rounded-md px-2 py-1 text-gray-600 focus:outline-none focus:border-primary"
                  @change="setAggregation(sf.fieldKey, ($event.target as HTMLSelectElement).value as AggregationType)"
                >
                  <option v-for="opt in AGGREGATION_OPTIONS" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Step 3: 配置筛选条件 -->
    <div v-else-if="currentStep === 3" class="space-y-4">
      <p class="text-sm text-gray-500">
        为该图表配置独立的筛选条件（可选）
      </p>

      <div class="space-y-3">
        <div
          v-for="dim in availableFilters"
          :key="dim.key"
          class="border rounded-xl p-4 transition-all"
          :class="isFilterSelected(dim.key) ? 'border-primary/40 bg-primary/3' : 'border-gray-100'"
        >
          <label class="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              :checked="isFilterSelected(dim.key)"
              class="rounded border-gray-300 text-primary focus:ring-primary/40"
              @change="toggleFilter(dim.key)"
            />
            <span class="text-sm font-medium text-gray-700">{{ dim.label }}</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-400">
              {{ dim.controlType === 'single_select' ? '单选' : '多选' }}
            </span>
          </label>

          <!-- 默认值设置 -->
          <div v-if="isFilterSelected(dim.key)" class="mt-3 ml-7">
            <label class="text-xs text-gray-400 mb-1 block">默认值</label>
            <!-- 单选 -->
            <select
              v-if="dim.controlType === 'single_select'"
              :value="getFilterConfig(dim.key)?.defaultValue"
              class="w-full text-xs border border-gray-200 rounded-md px-2 py-1.5 text-gray-600 focus:outline-none focus:border-primary"
              @change="getFilterConfig(dim.key)!.defaultValue = ($event.target as HTMLSelectElement).value"
            >
              <option v-for="opt in dim.options" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <!-- 多选 -->
            <div v-else class="flex flex-wrap gap-1.5">
              <label
                v-for="opt in dim.options"
                :key="opt.value"
                class="flex items-center gap-1 text-xs px-2 py-1 rounded-md cursor-pointer transition-colors"
                :class="(getFilterConfig(dim.key)?.defaultValue as string[])?.includes(opt.value)
                  ? 'bg-primary/10 text-primary'
                  : 'bg-gray-50 text-gray-500 hover:bg-gray-100'"
              >
                <input
                  type="checkbox"
                  :checked="(getFilterConfig(dim.key)?.defaultValue as string[])?.includes(opt.value)"
                  class="rounded border-gray-300 text-primary focus:ring-primary/40 w-3 h-3"
                  @change="() => {
                    const config = getFilterConfig(dim.key)!;
                    const arr = config.defaultValue as string[];
                    const idx = arr.indexOf(opt.value);
                    if (idx >= 0) arr.splice(idx, 1);
                    else arr.push(opt.value);
                  }"
                />
                {{ opt.label }}
              </label>
            </div>
          </div>
        </div>
      </div>

      <div v-if="availableFilters.length === 0" class="text-sm text-gray-400 text-center py-8">
        请先选择数据源
      </div>
    </div>

    <!-- Step 4: 选择图表类型 -->
    <div v-else-if="currentStep === 4" class="space-y-4">
      <p class="text-sm text-gray-500">
        选择图表展示方式
        <span v-if="recommendedTypes.length > 0" class="text-primary">（高亮为推荐类型）</span>
      </p>

      <div class="grid grid-cols-2 gap-3">
        <button
          v-for="type in CHART_TYPE_OPTIONS"
          :key="type.key"
          class="text-left p-4 rounded-xl border-2 transition-all relative"
          :class="form.chartType === type.key
            ? 'border-primary bg-primary/5'
            : recommendedTypes.includes(type.key)
              ? 'border-primary/20 bg-white hover:border-primary/40'
              : 'border-gray-100 bg-white hover:border-gray-200'"
          @click="form.chartType = type.key"
        >
          <span
            v-if="recommendedTypes.includes(type.key)"
            class="absolute top-2 right-2 text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full"
          >
            推荐
          </span>
          <div class="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
            <i :class="`fa ${type.icon} text-primary`"></i>
          </div>
          <p class="text-sm font-semibold text-gray-700">
            {{ type.label }}
          </p>
          <p class="text-xs text-gray-400 mt-0.5">
            {{ type.description }}
          </p>
        </button>
      </div>
    </div>

    <!-- Step 5: 图表配置 -->
    <div v-else-if="currentStep === 5" class="space-y-5">
      <p class="text-sm text-gray-500">
        设置图表的最终展示参数
      </p>

      <!-- 标题 -->
      <div>
        <label class="block text-xs font-medium text-gray-600 mb-1.5">图表标题</label>
        <input
          v-model="form.title"
          type="text"
          :placeholder="autoTitle"
          maxlength="50"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary"
        />
      </div>

      <!-- 图表尺寸 -->
      <div>
        <label class="block text-xs font-medium text-gray-600 mb-1.5">图表尺寸</label>
        <div class="flex gap-2">
          <button
            v-for="opt in CHART_SIZE_OPTIONS"
            :key="opt.value"
            class="flex-1 px-3 py-2 rounded-lg text-xs font-medium border-2 transition-all"
            :class="form.size === opt.value
              ? 'border-primary bg-primary/5 text-primary'
              : 'border-gray-100 text-gray-500 hover:border-gray-200'"
            @click="form.size = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- 排序方式 -->
      <div>
        <label class="block text-xs font-medium text-gray-600 mb-1.5">排序方式</label>
        <select
          v-model="form.sortOrder"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary"
        >
          <option v-for="opt in SORT_OPTIONS" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <!-- TOP N -->
      <div>
        <label class="block text-xs font-medium text-gray-600 mb-1.5">
          显示数量限制 <span class="text-gray-400 font-normal">（0 表示不限制）</span>
        </label>
        <input
          v-model.number="form.topN"
          type="number"
          min="0"
          max="100"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary"
        />
      </div>

      <!-- 开关项 -->
      <div class="flex items-center gap-6">
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            v-model="form.showLegend"
            type="checkbox"
            class="rounded border-gray-300 text-primary focus:ring-primary/40"
          />
          <span class="text-sm text-gray-600">显示图例</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            v-model="form.showDataLabel"
            type="checkbox"
            class="rounded border-gray-300 text-primary focus:ring-primary/40"
          />
          <span class="text-sm text-gray-600">显示数值标签</span>
        </label>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <template #footer>
      <UiAppButton v-if="currentStep > 1" variant="default" @click="prevStep">
        上一步
      </UiAppButton>
      <div class="flex-1"></div>
      <UiAppButton variant="default" @click="close">
        取消
      </UiAppButton>
      <UiAppButton
        v-if="currentStep < 5"
        variant="primary"
        :disabled="!canNext"
        @click="nextStep"
      >
        下一步
      </UiAppButton>
      <UiAppButton
        v-else
        variant="primary"
        @click="handleConfirm"
      >
        {{ editChart ? '保存修改' : '确认添加' }}
      </UiAppButton>
    </template>
  </UiAppDrawer>
</template>
