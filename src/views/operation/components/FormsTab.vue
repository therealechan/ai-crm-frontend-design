<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

defineEmits<{
  openCreate: [];
}>();

const router = useRouter();

interface FormItem {
  id: number;
  form_name: string;
  fill_cycle: string;
  target_member_count: number;
  submitted: number;
  total: number;
  submit_rate: number;
  status: '启用' | '停用';
  created_at: string;
}

const mockForms: FormItem[] = [
  { id: 1, form_name: '每日运营日报', fill_cycle: '每日', target_member_count: 12, submitted: 28, total: 31, submit_rate: 90.3, status: '启用', created_at: '2026-01-15' },
  { id: 2, form_name: '每周销售周报', fill_cycle: '每周', target_member_count: 12, submitted: 10, total: 12, submit_rate: 83.3, status: '启用', created_at: '2026-02-01' },
  { id: 3, form_name: '月度经营分析', fill_cycle: '每月', target_member_count: 4, submitted: 3, total: 4, submit_rate: 75.0, status: '启用', created_at: '2026-02-15' },
  { id: 4, form_name: '3月促销活动反馈', fill_cycle: '单次', target_member_count: 8, submitted: 5, total: 8, submit_rate: 62.5, status: '停用', created_at: '2026-03-01' },
];

const columns: TableColumn[] = [
  { key: 'form_name', title: '任务名称', width: '200px' },
  { key: 'fill_cycle', title: '填写周期' },
  { key: 'target_member_count', title: '发送对象' },
  { key: 'submit_stats', title: '当前已提交' },
  { key: 'submit_rate', title: '当前提交率', width: '160px' },
  { key: 'status', title: '状态' },
  { key: 'created_at', title: '创建时间' },
  { key: 'actions', title: '操作', width: '180px', fixed: 'right' },
];

const forms = ref<FormItem[]>([...mockForms]);
const loading = ref(false);

function handleToggleStatus(form: FormItem) {
  form.status = form.status === '启用' ? '停用' : '启用';
}

function getRateColor(rate: number) {
  if (rate >= 80) { return 'text-success'; }
  if (rate >= 60) { return 'text-warning'; }
  return 'text-danger';
}
</script>

<template>
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
    <UiAppTable
      :columns="columns"
      :data="forms"
      :loading="loading"
      row-key="id"
      empty-text="暂无运营任务，点击「新建报表」创建第一个"
    >
      <template #form_name="{ row }">
        <span class="font-semibold text-gray-900">{{ row.form_name }}</span>
      </template>

      <template #fill_cycle="{ row }">
        <UiAppBadge :type="row.fill_cycle === '每日' ? 'primary' : row.fill_cycle === '每周' ? 'success' : 'default'">
          {{ row.fill_cycle }}
        </UiAppBadge>
      </template>

      <template #target_member_count="{ row }">
        {{ row.target_member_count }} 人
      </template>

      <template #submit_stats="{ row }">
        <span class="font-medium">{{ row.submitted }}</span>
        <span class="text-gray-400"> / {{ row.total }}</span>
      </template>

      <template #submit_rate="{ row }">
        <div class="flex items-center gap-2">
          <div class="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              :class="row.submit_rate >= 80 ? 'bg-success' : row.submit_rate >= 60 ? 'bg-warning' : 'bg-danger'"
              :style="{ width: `${Math.min(row.submit_rate, 100)}%` }"
            ></div>
          </div>
          <span class="text-xs font-medium" :class="getRateColor(row.submit_rate)">
            {{ row.submit_rate }}%
          </span>
        </div>
      </template>

      <template #status="{ row }">
        <UiAppBadge :type="row.status === '启用' ? 'success' : 'default'">
          {{ row.status }}
        </UiAppBadge>
      </template>

      <template #actions="{ row }">
        <div class="flex items-center gap-2">
          <button
            class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
            @click.stop="router.push(`/operation/${row.id}/edit`)"
          >
            编辑
          </button>
          <button
            class="text-gray-500 text-sm hover:text-gray-700 transition-colors cursor-pointer"
            @click.stop="router.push(`/operation/${row.id}`)"
          >
            查看数据
          </button>
          <button
            class="text-sm transition-colors cursor-pointer"
            :class="row.status === '启用' ? 'text-warning hover:text-warning/70' : 'text-success hover:text-success/70'"
            @click.stop="handleToggleStatus(row)"
          >
            {{ row.status === '启用' ? '停用' : '启用' }}
          </button>
        </div>
      </template>
    </UiAppTable>
  </div>
</template>
