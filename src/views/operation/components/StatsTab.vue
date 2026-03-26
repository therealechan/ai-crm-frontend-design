<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { OperationFillCycle, OperationFormField } from '@/types/operation';
import { ref } from 'vue';

// KPI 汇总
const statsSummary = ref({
  total_new_customers: 198,
  total_follow_count: 632,
  total_visit_count: 284,
  total_deal_amount: 3415000,
  total_deal_orders: 89,
});

// ─────────────────────────────────────────────
// 每个报表的数据结构
// ─────────────────────────────────────────────
interface MemberRow {
  id: number;
  store_name: string;
  member_name: string;
  field_values: Record<string, number>;
  submitted: number;
  total: number;
  submit_rate: number;
}

interface FormSection {
  form_id: number;
  form_name: string;
  fill_cycle: OperationFillCycle;
  fields: OperationFormField[];
  members: MemberRow[];
}

// Mock：每个在用报表及其员工汇总数据
const formSections = ref<FormSection[]>([
  {
    form_id: 1,
    form_name: '每日运营日报',
    fill_cycle: '每日',
    fields: [
      { field_key: 'new_customers', name: '新增客户数', type: 'number', required: true, unit: '人' },
      { field_key: 'follow_count', name: '跟进次数', type: 'number', required: true, unit: '次' },
      { field_key: 'visit_count', name: '到店人数', type: 'number', required: true, unit: '人' },
      { field_key: 'deal_amount', name: '成交金额', type: 'number', required: true, unit: '元' },
    ],
    members: [
      { id: 1, store_name: '崂山旗舰店', member_name: '王店长', field_values: { new_customers: 52, follow_count: 168, visit_count: 78, deal_amount: 865000 }, submitted: 18, total: 19, submit_rate: 94.7 },
      { id: 2, store_name: '崂山旗舰店', member_name: '张小明', field_values: { new_customers: 31, follow_count: 95, visit_count: 42, deal_amount: 320000 }, submitted: 16, total: 19, submit_rate: 84.2 },
      { id: 3, store_name: '黄岛直营店', member_name: '李店长', field_values: { new_customers: 38, follow_count: 122, visit_count: 56, deal_amount: 520000 }, submitted: 17, total: 19, submit_rate: 89.5 },
      { id: 4, store_name: '黄岛直营店', member_name: '李丽', field_values: { new_customers: 22, follow_count: 78, visit_count: 35, deal_amount: 285000 }, submitted: 14, total: 19, submit_rate: 73.7 },
      { id: 5, store_name: '市北社区店', member_name: '赵店长', field_values: { new_customers: 28, follow_count: 88, visit_count: 38, deal_amount: 350000 }, submitted: 15, total: 19, submit_rate: 78.9 },
      { id: 6, store_name: '李沧加盟店', member_name: '刘店长', field_values: { new_customers: 27, follow_count: 81, visit_count: 35, deal_amount: 275000 }, submitted: 15, total: 19, submit_rate: 78.9 },
    ],
  },
  {
    form_id: 2,
    form_name: '每周销售周报',
    fill_cycle: '每周',
    fields: [
      { field_key: 'weekly_sales', name: '周销售额', type: 'number', required: true, unit: '元' },
      { field_key: 'weekly_orders', name: '周订单数', type: 'number', required: true, unit: '单' },
      { field_key: 'weekly_new_customers', name: '周新增客户', type: 'number', required: true, unit: '人' },
    ],
    members: [
      { id: 7, store_name: '崂山旗舰店', member_name: '王店长', field_values: { weekly_sales: 245000, weekly_orders: 8, weekly_new_customers: 15 }, submitted: 3, total: 3, submit_rate: 100 },
      { id: 8, store_name: '黄岛直营店', member_name: '李店长', field_values: { weekly_sales: 186000, weekly_orders: 6, weekly_new_customers: 11 }, submitted: 3, total: 3, submit_rate: 100 },
      { id: 9, store_name: '市北社区店', member_name: '赵店长', field_values: { weekly_sales: 125000, weekly_orders: 4, weekly_new_customers: 8 }, submitted: 2, total: 3, submit_rate: 66.7 },
      { id: 10, store_name: '李沧加盟店', member_name: '刘店长', field_values: { weekly_sales: 98000, weekly_orders: 3, weekly_new_customers: 6 }, submitted: 3, total: 3, submit_rate: 100 },
    ],
  },
  {
    form_id: 3,
    form_name: '月度经营分析',
    fill_cycle: '每月',
    fields: [
      { field_key: 'monthly_revenue', name: '月营收', type: 'number', required: true, unit: '元' },
      { field_key: 'monthly_cost', name: '月成本', type: 'number', required: true, unit: '元' },
      { field_key: 'monthly_profit', name: '月利润', type: 'number', required: true, unit: '元' },
    ],
    members: [
      { id: 11, store_name: '崂山旗舰店', member_name: '王店长', field_values: { monthly_revenue: 980000, monthly_cost: 650000, monthly_profit: 330000 }, submitted: 1, total: 1, submit_rate: 100 },
      { id: 12, store_name: '黄岛直营店', member_name: '李店长', field_values: { monthly_revenue: 720000, monthly_cost: 480000, monthly_profit: 240000 }, submitted: 1, total: 1, submit_rate: 100 },
      { id: 13, store_name: '市北社区店', member_name: '赵店长', field_values: { monthly_revenue: 530000, monthly_cost: 380000, monthly_profit: 150000 }, submitted: 0, total: 1, submit_rate: 0 },
      { id: 14, store_name: '李沧加盟店', member_name: '刘店长', field_values: { monthly_revenue: 410000, monthly_cost: 290000, monthly_profit: 120000 }, submitted: 1, total: 1, submit_rate: 100 },
    ],
  },
]);

/** 为每个报表动态生成表格列 */
function getColumnsForForm(section: FormSection): TableColumn[] {
  const fixedStart: TableColumn[] = [
    { key: 'store_name', title: '所属门店' },
    { key: 'member_name', title: '员工姓名' },
  ];

  const fieldCols: TableColumn[] = section.fields.map(f => ({
    key: `field_${f.field_key}`,
    title: f.unit ? `${f.name}（${f.unit}）` : f.name,
  }));

  return [...fixedStart, ...fieldCols];
}

/** 将 field_values 展平到行数据 */
type FlatMemberRow = MemberRow & Record<string, unknown>;
function flattenRows(section: FormSection): FlatMemberRow[] {
  return section.members.map((m) => {
    const flat: FlatMemberRow = { ...m };
    for (const field of section.fields) {
      const val = m.field_values[field.field_key];
      flat[`field_${field.field_key}`] = val !== undefined ? val : 0;
    }
    return flat;
  });
}

function formatNumber(val: unknown): string {
  if (typeof val === 'number') { return val.toLocaleString(); }
  return String(val ?? '—');
}

const loading = ref(false);
</script>

<template>
  <!-- KPI 汇总卡片 -->
  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
    <BusinessKpiCard
      title="新增客户"
      :value="statsSummary.total_new_customers"
      unit="人"
      theme="primary"
    />
    <BusinessKpiCard
      title="跟进次数"
      :value="statsSummary.total_follow_count"
      unit="次"
      theme="success"
    />
    <BusinessKpiCard
      title="到店人数"
      :value="statsSummary.total_visit_count"
      unit="人"
      theme="warning"
    />
    <BusinessKpiCard
      title="成交金额"
      :value="statsSummary.total_deal_amount.toLocaleString()"
      unit="元"
      theme="success"
    />
    <BusinessKpiCard
      title="成交订单"
      :value="statsSummary.total_deal_orders"
      unit="单"
      theme="primary"
    />
  </div>

  <!-- 每个报表一个表格 -->
  <div v-for="section in formSections" :key="section.form_id" class="bg-white rounded-xl border border-gray-100 shadow-sm mb-6">
    <!-- 表格标题 -->
    <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <h3 class="font-semibold text-gray-800">
          {{ section.form_name }}
        </h3>
        <UiAppBadge type="primary">
          {{ section.fill_cycle }}
        </UiAppBadge>
      </div>
      <button
        class="text-sm text-primary hover:text-primary/70 transition-colors cursor-pointer"
        @click="$router.push(`/operation/${section.form_id}`)"
      >
        查看详情 &#8250;
      </button>
    </div>

    <UiAppTable
      :columns="getColumnsForForm(section)"
      :data="flattenRows(section)"
      :loading="loading"
      row-key="id"
      empty-text="暂无数据"
    >
      <template #member_name="{ row }">
        <span class="font-medium text-gray-800">{{ (row as FlatMemberRow).member_name }}</span>
      </template>

      <!-- 动态字段列：数字格式化 -->
      <template v-for="field in section.fields" :key="field.field_key" #[`field_${field.field_key}`]="{ row }">
        <span class="font-medium">
          {{ formatNumber((row as FlatMemberRow)[`field_${field.field_key}`]) }}
        </span>
      </template>
    </UiAppTable>
  </div>
</template>
