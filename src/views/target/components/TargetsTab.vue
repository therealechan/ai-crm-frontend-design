<script lang="ts" setup>
import type { FilterItem } from '@/components/business/SearchFilter.vue';
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { TargetListItem, TargetStatus } from '@/types/target';
import { reactive, ref } from 'vue';
import {
  TARGET_STATUS_CONFIG,
  TARGET_STATUS_OPTIONS,
} from '@/types/target';

const emit = defineEmits<{
  openCreate: [];
  openDetail: [target: TargetListItem];
}>();

const STORE_OPTIONS = [
  { label: '崂山旗舰店', value: '1' },
  { label: '黄岛直营店', value: '2' },
  { label: '市北社区店', value: '3' },
  { label: '李沧加盟店', value: '4' },
];

const GROUP_OPTIONS = [
  { label: '2026年Q1销售目标', value: '1' },
  { label: '2026年3月执行目标', value: '2' },
];

const mockTargets: TargetListItem[] = [
  {
    id: 1,
    target_name: '3月门店业绩目标',
    target_value: 500,
    achieved_value: 341.5,
    achievement_rate: 68.3,
    unit: '万元',
    target_scope: '张小明',
    start_date: '2026-03-01',
    end_date: '2026-03-31',
    status: '进行中',
    group_name: '2026年Q1销售目标',
    created_at: '2026-03-01',
  },
  {
    id: 2,
    target_name: '3月门店业绩目标',
    target_value: 400,
    achieved_value: 286,
    achievement_rate: 71.5,
    unit: '万元',
    target_scope: '李丽',
    start_date: '2026-03-01',
    end_date: '2026-03-31',
    status: '进行中',
    group_name: '2026年Q1销售目标',
    created_at: '2026-03-01',
  },
  {
    id: 3,
    target_name: '3月新增客户目标',
    target_value: 50,
    achieved_value: 38,
    achievement_rate: 76.0,
    unit: '人',
    target_scope: '赵倩',
    start_date: '2026-03-01',
    end_date: '2026-03-31',
    status: '进行中',
    group_name: '2026年3月执行目标',
    created_at: '2026-03-01',
  },
  {
    id: 4,
    target_name: '2月门店业绩目标',
    target_value: 400,
    achieved_value: 426.8,
    achievement_rate: 106.7,
    unit: '万元',
    target_scope: '张小明',
    start_date: '2026-02-01',
    end_date: '2026-02-28',
    status: '已完成',
    created_at: '2026-02-01',
  },
  {
    id: 5,
    target_name: '3月崂山店跟进次数目标',
    target_value: 300,
    achieved_value: 148,
    achievement_rate: 49.3,
    unit: '次',
    target_scope: '刘阳',
    start_date: '2026-03-01',
    end_date: '2026-03-31',
    status: '进行中',
    created_at: '2026-03-01',
  },
  {
    id: 6,
    target_name: '1月季度库存周转目标',
    target_value: 85,
    achieved_value: 62,
    achievement_rate: 72.9,
    unit: '%',
    target_scope: '王建国',
    start_date: '2026-01-01',
    end_date: '2026-03-31',
    status: '进行中',
    created_at: '2026-01-01',
  },
];

const filter = reactive({
  groupId: '',
  storeId: '',
  status: '',
});

const filterItems: FilterItem[] = [
  {
    key: 'groupId',
    label: '所属分组',
    type: 'select',
    options: GROUP_OPTIONS,
  },
  {
    key: 'storeId',
    label: '所属门店',
    type: 'select',
    options: STORE_OPTIONS,
  },
  {
    key: 'status',
    label: '目标状态',
    type: 'select',
    options: TARGET_STATUS_OPTIONS as unknown as { label: string; value: string | number | boolean }[],
  },
];

const columns: TableColumn[] = [
  { key: 'target_name', title: '目标名称', width: '180px' },
  { key: 'group_name', title: '所属分组' },
  { key: 'unit', title: '单位' },
  { key: 'target_value', title: '目标数值' },
  { key: 'achieved_value', title: '已完成' },
  { key: 'achievement_rate', title: '完成率', width: '160px' },
  { key: 'target_scope', title: '下发对象' },
  { key: 'date_range', title: '起止时间', width: '200px' },
  { key: 'status', title: '状态' },
  { key: 'actions', title: '操作', width: '140px', fixed: 'right' },
];

const targets = ref<TargetListItem[]>([...mockTargets]);
const loading = ref(false);
const total = ref(36);
const currentPage = ref(1);
const pageSize = ref(10);

function handleSearch() {
  loading.value = true;
  currentPage.value = 1;
  setTimeout(() => { loading.value = false; }, 600);
}
function handleReset() { handleSearch(); }
function handleRefresh() {
  loading.value = true;
  setTimeout(() => { loading.value = false; }, 500);
}
function handlePageChange(page: number, size: number) {
  currentPage.value = page;
  pageSize.value = size;
  loading.value = true;
  setTimeout(() => { loading.value = false; }, 500);
}

function getStatusType(status: TargetStatus) {
  return TARGET_STATUS_CONFIG[status]?.type ?? 'default';
}

defineExpose({ handleRefresh });
</script>

<template>
  <!-- 筛选区 -->
  <BusinessSearchFilter
    v-model="filter"
    :filters="filterItems"
    :show-refresh="true"
    @search="handleSearch"
    @reset="handleReset"
    @refresh="handleRefresh"
  />

  <!-- 目标列表 -->
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
    <UiAppTable
      :columns="columns"
      :data="targets"
      :loading="loading"
      row-key="id"
      empty-text="暂无目标数据，点击右上角「下发目标」创建第一个目标"
    >
      <template #target_name="{ row }">
        <button
          class="font-semibold text-gray-900 hover:text-primary transition-colors text-left"
          @click="emit('openDetail', row)"
        >
          {{ row.target_name }}
        </button>
      </template>

      <template #group_name="{ row }">
        <span v-if="row.group_name" class="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
          {{ row.group_name }}
        </span>
        <span v-else class="text-gray-300">—</span>
      </template>

      <template #target_value="{ row }">
        {{ row.target_value }}{{ row.unit }}
      </template>

      <template #achieved_value="{ row }">
        {{ row.achieved_value }}{{ row.unit }}
      </template>

      <template #achievement_rate="{ row }">
        <UiAppProgress
          :percentage="row.achievement_rate"
          color-rule="achievement"
          :show-text="true"
          :height="6"
        />
      </template>

      <template #date_range="{ row }">
        <span class="text-sm text-gray-600">{{ row.start_date }} 至 {{ row.end_date }}</span>
      </template>

      <template #status="{ row }">
        <UiAppBadge :type="getStatusType(row.status)">
          {{ row.status }}
        </UiAppBadge>
      </template>

      <template #actions="{ row }">
        <button
          class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
          @click.stop="emit('openDetail', row)"
        >
          查看详情
        </button>
      </template>
    </UiAppTable>

    <!-- 分页 -->
    <div class="px-4 py-3 border-t border-gray-100">
      <UiAppPagination
        v-model:current="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        @change="handlePageChange"
      />
    </div>
  </div>
</template>
