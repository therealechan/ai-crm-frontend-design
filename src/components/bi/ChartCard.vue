<script lang="ts" setup>
/* eslint-disable no-alert */
import type { ChartConfig, ChartFilterValue } from '@/types/bi';
import { Chart, registerables } from 'chart.js';
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { CHART_SIZE_OPTIONS, CHART_TYPE_OPTIONS } from '@/types/bi';
import { DATA_SOURCES, FILTER_DIMENSIONS } from './chart-config-data';

const props = defineProps<{
  config: ChartConfig;
}>();

const emit = defineEmits<{
  edit: [];
  copy: [];
  delete: [];
}>();

Chart.register(...registerables);

// ── 操作菜单 ──────────────────────────────────────────────────────────────────
const showMenu = ref(false);

function handleMenuAction(action: 'edit' | 'copy' | 'delete') {
  showMenu.value = false;
  if (action === 'edit') {
    emit('edit');
  } else if (action === 'copy') {
    emit('copy');
  } else if (action === 'delete') {
    if (confirm('确定要删除此图表吗？')) { emit('delete'); }
  }
}

// ── 图表尺寸 CSS ──────────────────────────────────────────────────────────────
const sizeClass = computed(() =>
  CHART_SIZE_OPTIONS.find(s => s.value === props.config.size)?.colSpan || 'col-span-2',
);

// ── 筛选条件 ──────────────────────────────────────────────────────────────────
const filterValues = ref<ChartFilterValue[]>([]);

// 初始化筛选值
function initFilterValues() {
  filterValues.value = props.config.filters.map(f => ({
    dimensionKey: f.dimensionKey,
    value: Array.isArray(f.defaultValue) ? [...f.defaultValue] : f.defaultValue,
  }));
}

watch(() => props.config.filters, initFilterValues, { immediate: true, deep: true });

function getFilterDimension(key: string) {
  return FILTER_DIMENSIONS.find(d => d.key === key);
}

function getFilterValue(key: string) {
  return filterValues.value.find(f => f.dimensionKey === key);
}

// ── Chart.js 渲染 ─────────────────────────────────────────────────────────────
const canvasRef = ref<HTMLCanvasElement | null>(null);
const chartInstance = shallowRef<Chart | null>(null);

const chartTypeInfo = computed(() =>
  CHART_TYPE_OPTIONS.find(t => t.key === props.config.chartType),
);

const sourceName = computed(() =>
  DATA_SOURCES.find(s => s.key === props.config.dataSource)?.label || '',
);

// Mock 数据生成
function generateMockData() {
  const dims = props.config.fields.filter(f => f.role === 'dimension');
  const measures = props.config.fields.filter(f => f.role === 'measure');
  const source = DATA_SOURCES.find(s => s.key === props.config.dataSource);
  if (!source) { return { labels: [], datasets: [] }; }

  const dimField = dims[0];
  const dimDef = dimField ? source.fields.find(f => f.key === dimField.fieldKey) : null;

  // 生成维度标签
  let labels: string[] = [];
  if (dimDef?.dataType === 'time') {
    labels = ['1月', '2月', '3月', '4月', '5月', '6月'];
  } else if (dimDef) {
    const filterDim = FILTER_DIMENSIONS.find(d =>
      d.options.some(() => dimDef.label.includes(d.label.replace('所属', ''))),
    );
    if (filterDim) {
      labels = filterDim.options.filter(o => o.value).map(o => o.label).slice(0, 6);
    } else {
      labels = Array.from({ length: 5 }, (_, i) => `${dimDef.label}${i + 1}`);
    }
  } else {
    labels = ['汇总'];
  }

  // apply topN
  if (props.config.topN > 0 && labels.length > props.config.topN) {
    labels = labels.slice(0, props.config.topN);
  }

  const COLORS = [
    'rgba(59, 130, 246, 0.8)',
    'rgba(16, 185, 129, 0.8)',
    'rgba(245, 158, 11, 0.8)',
    'rgba(239, 68, 68, 0.8)',
    'rgba(139, 92, 246, 0.8)',
  ];

  const BG_COLORS = [
    'rgba(59, 130, 246, 0.6)',
    'rgba(16, 185, 129, 0.6)',
    'rgba(245, 158, 11, 0.6)',
    'rgba(239, 68, 68, 0.6)',
    'rgba(139, 92, 246, 0.6)',
    'rgba(236, 72, 153, 0.6)',
  ];

  const datasets = measures.map((m, idx) => {
    const fieldLabel = source.fields.find(f => f.key === m.fieldKey)?.label || m.fieldKey;
    const data = labels.map(() => Math.floor(Math.random() * 10000) + 500);
    // sort if needed
    if (props.config.sortOrder === 'desc') {
      data.sort((a, b) => b - a);
    } else if (props.config.sortOrder === 'asc') {
      data.sort((a, b) => a - b);
    }

    return {
      label: fieldLabel,
      data,
      backgroundColor: props.config.chartType === 'pie' ? BG_COLORS : COLORS[idx % COLORS.length],
      borderColor: COLORS[idx % COLORS.length],
      borderWidth: props.config.chartType === 'line' ? 2 : 1,
      tension: 0.3,
      fill: false,
    };
  });

  return { labels, datasets };
}

// KPI 模式数据
const kpiValue = computed(() => {
  const measures = props.config.fields.filter(f => f.role === 'measure');
  if (measures.length === 0) { return { value: '0', label: '' }; }
  const source = DATA_SOURCES.find(s => s.key === props.config.dataSource);
  const fieldLabel = source?.fields.find(f => f.key === measures[0].fieldKey)?.label || '';
  return {
    value: (Math.floor(Math.random() * 50000) + 1000).toLocaleString(),
    label: fieldLabel,
  };
});

// 表格模式数据
const tableData = computed(() => {
  const source = DATA_SOURCES.find(s => s.key === props.config.dataSource);
  if (!source) { return { headers: [], rows: [] }; }
  const headers = props.config.fields.map(f => ({
    key: f.fieldKey,
    label: source.fields.find(sf => sf.key === f.fieldKey)?.label || f.fieldKey,
  }));
  const rows = Array.from({ length: props.config.topN || 5 }, (_, i) =>
    Object.fromEntries(
      props.config.fields.map(f => [
        f.fieldKey,
        f.role === 'measure'
          ? (Math.floor(Math.random() * 10000) + 100).toLocaleString()
          : `${source.fields.find(sf => sf.key === f.fieldKey)?.label || ''}${i + 1}`,
      ]),
    ));
  return { headers, rows };
});

// 漏斗模式数据
const funnelData = computed(() => {
  const source = DATA_SOURCES.find(s => s.key === props.config.dataSource);
  const dimField = props.config.fields.find(f => f.role === 'dimension');
  if (!dimField || !source) { return []; }
  const filterDim = FILTER_DIMENSIONS.find(d => d.key === 'customer_status');
  const stages = filterDim?.options || [];
  let baseValue = 1000;
  return stages.map((s) => {
    const value = baseValue;
    baseValue = Math.floor(baseValue * (0.5 + Math.random() * 0.35));
    return { label: s.label, value };
  });
});

function renderChart() {
  if (!canvasRef.value) { return; }
  if (chartInstance.value) {
    chartInstance.value.destroy();
    chartInstance.value = null;
  }
  if (props.config.chartType === 'kpi' || props.config.chartType === 'table' || props.config.chartType === 'funnel') {
    return;
  }

  const { labels, datasets } = generateMockData();

  const typeMap: Record<string, string> = {
    line: 'line',
    bar: 'bar',
    horizontal_bar: 'bar',
    pie: 'doughnut',
  };

  const chartType = typeMap[props.config.chartType] || 'bar';
  const isHorizontal = props.config.chartType === 'horizontal_bar';

  chartInstance.value = new Chart(canvasRef.value, {
    type: chartType as any,
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: isHorizontal ? 'y' : 'x',
      plugins: {
        legend: { display: props.config.showLegend },
        datalabels: undefined,
      },
      scales: chartType === 'doughnut'
        ? {}
        : {
            x: { grid: { display: false } },
            y: { beginAtZero: true },
          },
    },
  });
}

function handleRefresh() {
  renderChart();
}

onMounted(renderChart);
watch(() => [props.config.chartType, props.config.fields, props.config.showLegend], renderChart, { deep: true });
onUnmounted(() => chartInstance.value?.destroy());
</script>

<template>
  <div
    class="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col group"
    :class="sizeClass"
  >
    <!-- 标题栏 -->
    <div class="flex items-center justify-between px-4 py-3 border-b border-gray-50">
      <div class="flex items-center gap-2 min-w-0">
        <i :class="`fa ${chartTypeInfo?.icon || 'fa-bar-chart'} text-primary text-sm`"></i>
        <h3 class="text-sm font-semibold text-gray-700 truncate">
          {{ config.title }}
        </h3>
        <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-50 text-gray-400 flex-shrink-0">
          {{ sourceName }}
        </span>
      </div>
      <!-- 操作菜单 -->
      <div class="relative">
        <button
          class="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          @click="showMenu = !showMenu"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="2.5" r="1.5" />
            <circle cx="8" cy="8" r="1.5" />
            <circle cx="8" cy="13.5" r="1.5" />
          </svg>
        </button>
        <Transition name="fade">
          <div
            v-if="showMenu"
            class="absolute right-0 top-8 z-10 bg-white rounded-lg shadow-lg border border-gray-100 py-1 w-28"
          >
            <button
              class="w-full text-left px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
              @click="handleMenuAction('edit')"
            >
              <svg
                class="w-3.5 h-3.5 mr-2 text-gray-400 inline-block"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              ><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>编辑
            </button>
            <button
              class="w-full text-left px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
              @click="handleMenuAction('copy')"
            >
              <svg
                class="w-3.5 h-3.5 mr-2 text-gray-400 inline-block"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              ><rect
                x="9"
                y="9"
                width="13"
                height="13"
                rx="2"
              /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>复制
            </button>
            <button
              class="w-full text-left px-3 py-1.5 text-sm text-danger hover:bg-danger/5"
              @click="handleMenuAction('delete')"
            >
              <svg
                class="w-3.5 h-3.5 mr-2 inline-block"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              ><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>删除
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <!-- 筛选条件栏 -->
    <div
      v-if="config.filters.length > 0"
      class="flex flex-wrap items-center gap-2 px-4 py-2 bg-gray-50/50 border-b border-gray-50"
    >
      <template v-for="filter in config.filters" :key="filter.dimensionKey">
        <div class="flex items-center gap-1">
          <span class="text-[10px] text-gray-400">{{ getFilterDimension(filter.dimensionKey)?.label }}:</span>
          <!-- 单选 -->
          <select
            v-if="getFilterDimension(filter.dimensionKey)?.controlType === 'single_select'"
            :value="getFilterValue(filter.dimensionKey)?.value"
            class="text-[11px] border border-gray-200 rounded px-1.5 py-0.5 text-gray-600 focus:outline-none focus:border-primary bg-white"
            @change="getFilterValue(filter.dimensionKey)!.value = ($event.target as HTMLSelectElement).value"
          >
            <option
              v-for="opt in getFilterDimension(filter.dimensionKey)?.options"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
          <!-- 多选：显示已选标签 -->
          <span
            v-else
            class="text-[11px] text-primary bg-primary/5 px-1.5 py-0.5 rounded"
          >
            {{ (getFilterValue(filter.dimensionKey)?.value as string[])?.length || 0 }}项
          </span>
        </div>
      </template>
      <button
        class="text-[10px] text-primary hover:text-primary/80 ml-auto"
        @click="handleRefresh"
      >
        <svg
          class="w-3 h-3 mr-0.5 inline-block"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
        ><path d="M4 4v5h5M20 20v-5h-5" /><path d="M20.49 9A9 9 0 005.64 5.64L4 9m16 6l-1.64 3.36A9 9 0 014.51 15" /></svg>刷新
      </button>
    </div>

    <!-- 图表内容区 -->
    <div class="flex-1 p-4 min-h-48">
      <!-- KPI 卡片 -->
      <div
        v-if="config.chartType === 'kpi'"
        class="flex flex-col items-center justify-center h-full"
      >
        <p class="text-sm text-gray-500 mb-2">
          {{ kpiValue.label }}
        </p>
        <p class="text-4xl font-bold text-gray-900">
          {{ kpiValue.value }}
        </p>
      </div>

      <!-- 漏斗图 -->
      <div
        v-else-if="config.chartType === 'funnel'"
        class="flex flex-col gap-1.5 h-full justify-center px-4"
      >
        <div
          v-for="(stage, idx) in funnelData"
          :key="idx"
          class="relative flex items-center"
        >
          <div
            class="h-8 rounded-md flex items-center px-3 transition-all"
            :style="{
              width: `${Math.max(20, (stage.value / (funnelData[0]?.value || 1)) * 100)}%`,
              backgroundColor: `hsl(${210 + idx * 18}, 70%, ${55 + idx * 5}%)`,
            }"
          >
            <span class="text-xs text-white font-medium truncate">{{ stage.label }}</span>
          </div>
          <span class="text-xs text-gray-500 ml-2">{{ stage.value }}</span>
        </div>
      </div>

      <!-- 排行榜表格 -->
      <div
        v-else-if="config.chartType === 'table'"
        class="overflow-auto h-full"
      >
        <table class="w-full text-xs">
          <thead>
            <tr class="border-b border-gray-100">
              <th class="text-left py-2 px-2 text-gray-500 font-medium w-8">
                #
              </th>
              <th
                v-for="h in tableData.headers"
                :key="h.key"
                class="text-left py-2 px-2 text-gray-500 font-medium"
              >
                {{ h.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, idx) in tableData.rows"
              :key="idx"
              class="border-b border-gray-50 hover:bg-gray-50/50"
            >
              <td class="py-1.5 px-2 text-gray-400">
                {{ idx + 1 }}
              </td>
              <td
                v-for="h in tableData.headers"
                :key="h.key"
                class="py-1.5 px-2 text-gray-700"
              >
                {{ row[h.key] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Chart.js 图表 -->
      <div v-else class="relative h-full">
        <canvas ref="canvasRef"></canvas>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
