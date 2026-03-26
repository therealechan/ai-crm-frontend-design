<script lang="ts" setup>
import type { FilterItem } from '@/components/business/SearchFilter.vue';
import type { TableColumn } from '@/components/ui/AppTable.vue';

import type { OperationFillCycle, OperationFormField, OperationRecordStatus } from '@/types/operation';
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { OPERATION_RECORD_STATUS_CONFIG, OPERATION_RECORD_STATUS_OPTIONS } from '@/types/operation';

const route = useRoute();
const router = useRouter();
const taskId = computed(() => route.params.id as string);

// Mock 表单字段配置（实际从 API 获取）
const formFields = ref<OperationFormField[]>([
  { field_key: 'new_customers', name: '新增客户数', type: 'number', required: true, unit: '人' },
  { field_key: 'follow_count', name: '跟进次数', type: 'number', required: true, unit: '次' },
  { field_key: 'visit_count', name: '到店人数', type: 'number', required: true, unit: '人' },
  { field_key: 'deal_amount', name: '成交金额', type: 'number', required: true, unit: '元' },
]);

// Mock 任务基本信息（实际从 API 获取）
const taskInfo = ref({
  id: Number(taskId.value),
  form_name: '每日运营日报',
  fill_cycle: '每日' as OperationFillCycle,
  target_member_count: 12,
  status: '启用' as '启用' | '停用',
});

// ─────────────────────────────────────────────
// 周期导航
// ─────────────────────────────────────────────
const currentPeriodOffset = ref(0); // 0 = 当前周期，-1 = 上一期，1 = 下一期

function getToday() {
  return new Date('2026-03-19'); // mock 当天日期
}

/** 获取周一日期 */
function getMonday(d: Date): Date {
  const dt = new Date(d);
  const day = dt.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return dt;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatMonth(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/** 根据周期类型和偏移量计算当前周期的标签和日期范围 */
const currentPeriod = computed(() => {
  const today = getToday();
  const cycle = taskInfo.value.fill_cycle;
  const offset = currentPeriodOffset.value;

  if (cycle === '每日') {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    const label = formatDate(d);
    return { label, startDate: label, endDate: label };
  }

  if (cycle === '每周') {
    const monday = getMonday(today);
    monday.setDate(monday.getDate() + offset * 7);
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    const label = `${formatDate(monday)} ~ ${formatDate(sunday)}`;
    return { label, startDate: formatDate(monday), endDate: formatDate(sunday) };
  }

  if (cycle === '每月') {
    const d = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const label = formatMonth(d);
    return { label, startDate: formatDate(d), endDate: formatDate(lastDay) };
  }

  // 单次
  return { label: '全部', startDate: '', endDate: '' };
});

const isCurrentOrFuture = computed(() => currentPeriodOffset.value >= 0);

function prevPeriod() {
  currentPeriodOffset.value--;
  handleSearch();
}
function nextPeriod() {
  if (currentPeriodOffset.value < 0) {
    currentPeriodOffset.value++;
    handleSearch();
  }
}
function goToCurrentPeriod() {
  currentPeriodOffset.value = 0;
  handleSearch();
}

const STORE_OPTIONS = [
  { label: '崂山旗舰店', value: '1' },
  { label: '黄岛直营店', value: '2' },
  { label: '市北社区店', value: '3' },
  { label: '李沧加盟店', value: '4' },
];

interface RecordItem {
  id: number;
  period_label: string;
  store_name: string;
  reporter_name: string;
  field_values: Record<string, string | number | string[]>;
  submitted_at: string;
  status: OperationRecordStatus;
}

// Mock 各周期的数据
const allMockRecords: Record<string, RecordItem[]> = {
  '2026-03-19': [
    { id: 101, period_label: '2026-03-19', store_name: '崂山旗舰店', reporter_name: '王店长', field_values: { new_customers: 0, follow_count: 0, visit_count: 0, deal_amount: 0 }, submitted_at: '', status: '未提交' },
    { id: 102, period_label: '2026-03-19', store_name: '黄岛直营店', reporter_name: '李店长', field_values: { new_customers: 0, follow_count: 0, visit_count: 0, deal_amount: 0 }, submitted_at: '', status: '未提交' },
    { id: 103, period_label: '2026-03-19', store_name: '市北社区店', reporter_name: '赵店长', field_values: { new_customers: 0, follow_count: 0, visit_count: 0, deal_amount: 0 }, submitted_at: '', status: '未提交' },
    { id: 104, period_label: '2026-03-19', store_name: '李沧加盟店', reporter_name: '刘店长', field_values: { new_customers: 0, follow_count: 0, visit_count: 0, deal_amount: 0 }, submitted_at: '', status: '未提交' },
  ],
  '2026-03-18': [
    { id: 1, period_label: '2026-03-18', store_name: '崂山旗舰店', reporter_name: '王店长', field_values: { new_customers: 8, follow_count: 23, visit_count: 12, deal_amount: 86500 }, submitted_at: '2026-03-18 22:15', status: '已提交' },
    { id: 2, period_label: '2026-03-18', store_name: '黄岛直营店', reporter_name: '李店长', field_values: { new_customers: 5, follow_count: 18, visit_count: 7, deal_amount: 42000 }, submitted_at: '2026-03-18 21:30', status: '已提交' },
    { id: 3, period_label: '2026-03-18', store_name: '市北社区店', reporter_name: '赵店长', field_values: { new_customers: 0, follow_count: 0, visit_count: 0, deal_amount: 0 }, submitted_at: '', status: '未提交' },
    { id: 4, period_label: '2026-03-18', store_name: '李沧加盟店', reporter_name: '刘店长', field_values: { new_customers: 3, follow_count: 11, visit_count: 4, deal_amount: 28000 }, submitted_at: '2026-03-19 08:42', status: '逾期提交' },
  ],
  '2026-03-17': [
    { id: 5, period_label: '2026-03-17', store_name: '崂山旗舰店', reporter_name: '王店长', field_values: { new_customers: 11, follow_count: 28, visit_count: 15, deal_amount: 124000 }, submitted_at: '2026-03-17 22:05', status: '已提交' },
    { id: 6, period_label: '2026-03-17', store_name: '黄岛直营店', reporter_name: '李店长', field_values: { new_customers: 6, follow_count: 20, visit_count: 9, deal_amount: 55000 }, submitted_at: '2026-03-17 23:50', status: '已提交' },
    { id: 7, period_label: '2026-03-17', store_name: '市北社区店', reporter_name: '赵店长', field_values: { new_customers: 4, follow_count: 15, visit_count: 6, deal_amount: 35000 }, submitted_at: '2026-03-17 20:30', status: '已提交' },
    { id: 8, period_label: '2026-03-17', store_name: '李沧加盟店', reporter_name: '刘店长', field_values: { new_customers: 7, follow_count: 19, visit_count: 10, deal_amount: 67000 }, submitted_at: '2026-03-17 21:15', status: '已提交' },
  ],
};

// 根据当前周期获取对应数据
function getRecordsForPeriod(): RecordItem[] {
  const period = currentPeriod.value;
  if (taskInfo.value.fill_cycle === '每日') {
    return allMockRecords[period.startDate] || [];
  }
  // 每周/每月：合并日期范围内的所有数据
  const result: RecordItem[] = [];
  for (const [date, recs] of Object.entries(allMockRecords)) {
    if (date >= period.startDate && date <= period.endDate) {
      result.push(...recs);
    }
  }
  return result;
}

const filter = reactive({
  storeId: '',
  status: '',
});

const filterItems = computed<FilterItem[]>(() => {
  const items: FilterItem[] = [
    { key: 'storeId', label: '所属门店', type: 'select', options: STORE_OPTIONS },
    {
      key: 'status',
      label: '提交状态',
      type: 'select',
      options: OPERATION_RECORD_STATUS_OPTIONS.map(o => ({ label: o.label, value: o.value })),
    },
  ];
  return items;
});

// 动态生成表格列：固定列 + 表单字段列 + 操作列
const columns = computed<TableColumn[]>(() => {
  const fixedStart: TableColumn[] = [
    { key: 'store_name', title: '所属门店' },
    { key: 'reporter_name', title: '填写人' },
  ];

  // 每周/每月模式下，显示具体日期列，便于区分同一周期内不同日期
  if (taskInfo.value.fill_cycle === '每周' || taskInfo.value.fill_cycle === '每月') {
    fixedStart.push({ key: 'period_label', title: '日期' });
  }

  const fieldCols: TableColumn[] = formFields.value.map(f => ({
    key: `field_${f.field_key}`,
    title: f.unit ? `${f.name}（${f.unit}）` : f.name,
  }));

  const fixedEnd: TableColumn[] = [
    { key: 'submitted_at', title: '提交时间' },
    { key: 'status', title: '状态' },
    { key: 'actions', title: '操作', width: '130px', fixed: 'right' },
  ];

  return [...fixedStart, ...fieldCols, ...fixedEnd];
});

const records = ref<RecordItem[]>(getRecordsForPeriod());

// ─────────────────────────────────────────────
// 当前周期的统计概览（Mock）
// ─────────────────────────────────────────────
const periodStats = computed(() => {
  const filtered = records.value;
  const submitted = filtered.filter(r => r.status === '已提交' || r.status === '逾期提交').length;
  const total = filtered.length;
  const rate = total > 0 ? Math.round((submitted / total) * 1000) / 10 : 0;
  return { submitted, total, rate };
});

const loading = ref(false);
const total = computed(() => records.value.length);
const currentPage = ref(1);
const pageSize = ref(10);

// 将 field_values 展平到行数据中，供表格 slot 使用
type FlatRecord = RecordItem & Record<string, unknown>;
const tableData = computed<FlatRecord[]>(() =>
  records.value.map((r) => {
    const flat: FlatRecord = { ...r };
    for (const field of formFields.value) {
      flat[`field_${field.field_key}`] = r.field_values[field.field_key] ?? '—';
    }
    return flat;
  }),
);

const selectedIds = ref<number[]>([]);

function getStatusType(status: OperationRecordStatus) {
  return OPERATION_RECORD_STATUS_CONFIG[status].type;
}

function handleSearch() {
  loading.value = true;
  currentPage.value = 1;
  selectedIds.value = [];
  // 重新获取当前周期的数据
  records.value = getRecordsForPeriod();
  setTimeout(() => { loading.value = false; }, 600);
}
function handleReset() { handleSearch(); }
function handleRefresh() {
  loading.value = true;
  records.value = getRecordsForPeriod();
  setTimeout(() => { loading.value = false; }, 500);
}
function handlePageChange(page: number, size: number) {
  currentPage.value = page;
  pageSize.value = size;
  loading.value = true;
  setTimeout(() => { loading.value = false; }, 500);
}

function handleUrge(record: RecordItem) {
  void record; // TODO: POST /app_api/v1/operation-records/remind
}

function handleBatchUrge() {
  void selectedIds.value; // TODO: POST /app_api/v1/operation-records/batch-remind
}

function handleExportData() { /* TODO: /app_api/v1/operation-records/export */ }

function isAllSelected() {
  const unsubmitted = records.value.filter(r => r.status === '未提交');
  return unsubmitted.length > 0 && unsubmitted.every(r => selectedIds.value.includes(r.id));
}

function toggleSelectAll() {
  const unsubmitted = records.value.filter(r => r.status === '未提交');
  if (isAllSelected()) {
    selectedIds.value = [];
  } else {
    selectedIds.value = unsubmitted.map(r => r.id);
  }
}

function toggleSelect(id: number) {
  const idx = selectedIds.value.indexOf(id);
  if (idx >= 0) {
    selectedIds.value.splice(idx, 1);
  } else {
    selectedIds.value.push(id);
  }
}

function formatFieldValue(val: unknown): string {
  if (val === undefined || val === null || val === '') { return '—'; }
  if (typeof val === 'number') { return val > 0 ? val.toLocaleString() : '0'; }
  if (Array.isArray(val)) { return val.join('、'); }
  return String(val);
}

/** 周期类型中文 */
const cycleUnitLabel = computed(() => {
  const map: Record<OperationFillCycle, string> = {
    每日: '日',
    每周: '周',
    每月: '月',
    单次: '',
  };
  return map[taskInfo.value.fill_cycle] || '';
});
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <BusinessPageHeader
      :title="taskInfo.form_name"
      subtitle="查看任务提交数据"
      show-back
      @back="router.push('/operation')"
    >
      <template #actions>
        <UiAppButton variant="default" @click="handleExportData">
          <span class="mr-1">&#8595;</span>
          导出数据
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- 周期导航器 -->
    <div v-if="taskInfo.fill_cycle !== '单次'" class="mb-6 bg-white rounded-xl border border-gray-100 shadow-sm p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="text-sm text-gray-500 font-medium">当前周期</span>
          <div class="flex items-center gap-2">
            <button
              class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors cursor-pointer"
              @click="prevPeriod"
            >
              &#8249;
            </button>
            <span class="text-base font-semibold text-gray-800 min-w-[180px] text-center">
              {{ currentPeriod.label }}
            </span>
            <button
              class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 transition-colors cursor-pointer"
              :class="isCurrentOrFuture ? 'text-gray-300 border-gray-100 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'"
              :disabled="isCurrentOrFuture"
              @click="nextPeriod"
            >
              &#8250;
            </button>
          </div>
        </div>
        <button
          v-if="currentPeriodOffset !== 0"
          class="text-sm text-primary hover:text-primary/70 transition-colors cursor-pointer"
          @click="goToCurrentPeriod"
        >
          回到本{{ cycleUnitLabel }}
        </button>
      </div>
    </div>

    <!-- 任务概览 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <BusinessKpiCard title="填写周期" :value="taskInfo.fill_cycle" theme="primary" />
      <BusinessKpiCard
        title="发送对象"
        :value="taskInfo.target_member_count"
        unit="人"
        theme="primary"
      />
      <BusinessKpiCard title="已提交/应提交" :value="`${periodStats.submitted}/${periodStats.total}`" theme="success" />
      <BusinessKpiCard
        title="提交率"
        :value="periodStats.rate"
        unit="%"
        theme="warning"
      />
    </div>

    <!-- 筛选区 -->
    <BusinessSearchFilter
      v-model="filter"
      :filters="filterItems"
      :show-refresh="true"
      @search="handleSearch"
      @reset="handleReset"
      @refresh="handleRefresh"
    />

    <!-- 批量操作栏 -->
    <div v-if="selectedIds.length" class="mb-4 flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
      <span class="text-sm text-gray-600">已选 {{ selectedIds.length }} 条</span>
      <UiAppButton variant="default" size="sm" @click="handleBatchUrge">
        <span class="mr-1">&#9888;</span>
        批量催报
      </UiAppButton>
    </div>

    <!-- 数据列表 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
      <UiAppTable
        :columns="[{ key: 'checkbox', title: '', width: '40px' }, ...columns]"
        :data="tableData"
        :loading="loading"
        row-key="id"
        empty-text="暂无提交数据"
      >
        <!-- 全选 checkbox -->
        <template #checkbox-header>
          <input
            type="checkbox"
            class="cursor-pointer"
            :checked="isAllSelected()"
            @change="toggleSelectAll"
          />
        </template>
        <template #checkbox="{ row }">
          <input
            v-if="(row as FlatRecord).status === '未提交'"
            type="checkbox"
            class="cursor-pointer"
            :checked="selectedIds.includes((row as FlatRecord).id)"
            @change="toggleSelect((row as FlatRecord).id)"
          />
        </template>

        <!-- 动态字段列 -->
        <template v-for="field in formFields" :key="field.field_key" #[`field_${field.field_key}`]="{ row }">
          <span
            :class="field.type === 'number' && Number((row as FlatRecord)[`field_${field.field_key}`]) > 0
              ? 'text-gray-900 font-medium'
              : 'text-gray-400'"
          >
            {{ formatFieldValue((row as FlatRecord)[`field_${field.field_key}`]) }}
          </span>
        </template>

        <template #status="{ row }">
          <UiAppBadge :type="getStatusType((row as FlatRecord).status)">
            {{ (row as FlatRecord).status }}
          </UiAppBadge>
        </template>

        <template #submitted_at="{ row }">
          <span :class="(row as FlatRecord).status === '未提交' ? 'text-gray-300' : 'text-gray-600 text-sm'">
            {{ (row as FlatRecord).submitted_at || '—' }}
          </span>
        </template>

        <template #actions="{ row }">
          <div class="flex items-center gap-2">
            <button
              v-if="(row as FlatRecord).status !== '未提交'"
              class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
            >
              查看详情
            </button>
            <button
              v-if="(row as FlatRecord).status === '未提交'"
              class="text-warning text-sm hover:text-warning/70 transition-colors cursor-pointer"
              @click.stop="handleUrge(row as FlatRecord)"
            >
              催报
            </button>
          </div>
        </template>
      </UiAppTable>

      <div class="px-4 py-3 border-t border-gray-100">
        <UiAppPagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          @change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>
