<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { TargetStatus } from '@/types/target';
import { computed, ref } from 'vue';
import { TARGET_STATUS_CONFIG } from '@/types/target';

interface MyTargetItem {
  id: number;
  target_name: string;
  target_value: number;
  achieved_value: number;
  achievement_rate: number;
  unit: string;
  start_date: string;
  end_date: string;
  status: TargetStatus;
  group_name?: string;
}

const mockMyTargets: MyTargetItem[] = [
  { id: 1, target_name: '3月门店业绩目标', target_value: 150, achieved_value: 112.5, achievement_rate: 75.0, unit: '万元', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中', group_name: '2026年Q1销售目标' },
  { id: 2, target_name: '3月新增客户目标', target_value: 30, achieved_value: 22, achievement_rate: 73.3, unit: '人', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中', group_name: '2026年3月执行目标' },
  { id: 3, target_name: '3月跟进次数目标', target_value: 80, achieved_value: 54, achievement_rate: 67.5, unit: '次', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 4, target_name: '2月门店业绩目标', target_value: 120, achieved_value: 126.8, achievement_rate: 105.7, unit: '万元', start_date: '2026-02-01', end_date: '2026-02-28', status: '已完成', group_name: '2026年Q1销售目标' },
  { id: 5, target_name: '1月季度库存周转目标', target_value: 85, achieved_value: 62, achievement_rate: 72.9, unit: '%', start_date: '2026-01-01', end_date: '2026-03-31', status: '进行中' },
];

const columns: TableColumn[] = [
  { key: 'target_name', title: '目标名称', width: '180px' },
  { key: 'group_name', title: '所属分组' },
  { key: 'unit', title: '单位' },
  { key: 'target_value', title: '目标数值' },
  { key: 'achieved_value', title: '已完成' },
  { key: 'achievement_rate', title: '完成率', width: '160px' },
  { key: 'date_range', title: '起止时间', width: '200px' },
  { key: 'status', title: '状态' },
  { key: 'actions', title: '操作', width: '120px', fixed: 'right' },
];

const myTargets = ref<MyTargetItem[]>([...mockMyTargets]);
const loading = ref(false);

function getStatusType(status: TargetStatus) {
  return TARGET_STATUS_CONFIG[status]?.type ?? 'default';
}

// ── 填写完成情况弹窗 ──
const showFillModal = ref(false);
const fillingTarget = ref<MyTargetItem | null>(null);
const fillForm = ref({ achieved_value: 0, remark: '' });
const fillLoading = ref(false);

function openFill(target: MyTargetItem) {
  fillingTarget.value = target;
  fillForm.value = { achieved_value: target.achieved_value, remark: '' };
  showFillModal.value = true;
}

async function handleSubmitFill() {
  fillLoading.value = true;
  await new Promise(r => setTimeout(r, 800));
  if (fillingTarget.value) {
    fillingTarget.value.achieved_value = fillForm.value.achieved_value;
    fillingTarget.value.achievement_rate = fillingTarget.value.target_value > 0
      ? Number(((fillForm.value.achieved_value / fillingTarget.value.target_value) * 100).toFixed(1))
      : 0;
  }
  fillLoading.value = false;
  showFillModal.value = false;
}

// ── 批量填写 ──
interface BatchFillRow {
  id: number;
  target_name: string;
  target_value: number;
  achieved_value: number;
  unit: string;
  new_value: number;
  remark: string;
}

const showBatchFillModal = ref(false);
const batchFillRows = ref<BatchFillRow[]>([]);
const batchFillLoading = ref(false);

const inProgressTargets = computed(() => myTargets.value.filter(t => t.status === '进行中'));

function openBatchFill() {
  batchFillRows.value = inProgressTargets.value.map(t => ({
    id: t.id,
    target_name: t.target_name,
    target_value: t.target_value,
    achieved_value: t.achieved_value,
    unit: t.unit,
    new_value: t.achieved_value,
    remark: '',
  }));
  showBatchFillModal.value = true;
}

const batchFillChanged = computed(() =>
  batchFillRows.value.filter(r => r.new_value !== r.achieved_value),
);

async function handleSubmitBatchFill() {
  if (batchFillChanged.value.length === 0) { return; }
  batchFillLoading.value = true;
  await new Promise(r => setTimeout(r, 800));
  for (const row of batchFillChanged.value) {
    const target = myTargets.value.find(t => t.id === row.id);
    if (target) {
      target.achieved_value = row.new_value;
      target.achievement_rate = target.target_value > 0
        ? Number(((row.new_value / target.target_value) * 100).toFixed(1))
        : 0;
    }
  }
  batchFillLoading.value = false;
  showBatchFillModal.value = false;
}
</script>

<template>
  <!-- 进行中的目标提示 -->
  <div class="mb-4 p-4 bg-blue-50 rounded-lg flex items-center gap-3">
    <i class="fa fa-bullseye text-primary text-lg"></i>
    <div class="flex-1">
      <p class="text-sm font-medium text-gray-800">
        您当前有 {{ inProgressTargets.length }} 个进行中的目标
      </p>
      <p class="text-xs text-gray-500 mt-0.5">
        请及时更新目标完成情况，帮助管理者了解整体进度
      </p>
    </div>
    <UiAppButton
      v-if="inProgressTargets.length > 0"
      variant="primary"
      size="sm"
      @click="openBatchFill"
    >
      <i class="fa fa-edit mr-1"></i>
      批量填写
    </UiAppButton>
  </div>

  <!-- 我的目标列表 -->
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
    <UiAppTable
      :columns="columns"
      :data="myTargets"
      :loading="loading"
      row-key="id"
      empty-text="暂无分配给您的目标"
    >
      <template #target_name="{ row }">
        <span class="font-semibold text-gray-900">{{ row.target_name }}</span>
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
          v-if="row.status === '进行中'"
          class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
          @click.stop="openFill(row)"
        >
          填写进度
        </button>
        <span v-else class="text-gray-400 text-sm">已结束</span>
      </template>
    </UiAppTable>
  </div>

  <!-- 填写完成情况弹窗 -->
  <UiAppModal
    v-model="showFillModal"
    :title="fillingTarget ? `更新进度：${fillingTarget.target_name}` : ''"
    width="480px"
    confirm-text="提交"
    :confirm-loading="fillLoading"
    @confirm="handleSubmitFill"
  >
    <div v-if="fillingTarget" class="space-y-4">
      <!-- 目标信息 -->
      <div class="p-3 bg-blue-50 rounded-lg text-sm">
        <div class="flex justify-between">
          <span class="text-gray-600">{{ fillingTarget.target_name }}</span>
          <UiAppBadge :type="getStatusType(fillingTarget.status)">
            {{ fillingTarget.status }}
          </UiAppBadge>
        </div>
        <div class="flex gap-4 mt-2 text-xs text-gray-500">
          <span>目标：{{ fillingTarget.target_value }}{{ fillingTarget.unit }}</span>
          <span>周期：{{ fillingTarget.start_date }} 至 {{ fillingTarget.end_date }}</span>
        </div>
      </div>

      <!-- 当前进度展示 -->
      <div class="p-3 bg-gray-50 rounded-lg">
        <p class="text-xs text-gray-500 mb-2">
          当前完成率
        </p>
        <UiAppProgress
          :percentage="fillingTarget.achievement_rate"
          color-rule="achievement"
          :show-text="true"
          :height="8"
        />
      </div>

      <!-- 填写字段 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          已完成数值（{{ fillingTarget.unit }}） <span class="text-danger">*</span>
        </label>
        <input
          v-model.number="fillForm.achieved_value"
          type="number"
          min="0"
          :placeholder="`请输入已完成数值（${fillingTarget.unit}）`"
          class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">备注说明</label>
        <textarea
          v-model="fillForm.remark"
          rows="3"
          placeholder="可补充说明完成情况、遇到的问题等..."
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        ></textarea>
      </div>
    </div>
  </UiAppModal>

  <!-- 批量填写弹窗 -->
  <UiAppModal
    v-model="showBatchFillModal"
    title="批量填写进度"
    width="720px"
    confirm-text="提交"
    :confirm-loading="batchFillLoading"
    :confirm-disabled="batchFillChanged.length === 0"
    @confirm="handleSubmitBatchFill"
  >
    <div class="space-y-4">
      <!-- 提示信息 -->
      <div class="p-3 bg-blue-50 rounded-lg text-sm text-gray-600 flex items-center gap-2">
        <i class="fa fa-info-circle text-primary"></i>
        修改需要更新的目标完成数值，未修改的目标不会被更新
        <span v-if="batchFillChanged.length > 0" class="ml-auto text-primary font-medium">
          {{ batchFillChanged.length }} 项已修改
        </span>
      </div>

      <!-- 批量填写表格 -->
      <div class="border border-gray-200 rounded-lg overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-3 py-2 text-left text-gray-600 font-medium">
                目标名称
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium w-24">
                目标值
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium w-24">
                当前完成
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium w-36">
                更新数值
              </th>
              <th class="px-3 py-2 text-left text-gray-600 font-medium">
                备注
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in batchFillRows"
              :key="row.id"
              class="border-b border-gray-100 last:border-0"
              :class="row.new_value !== row.achieved_value ? 'bg-primary/5' : ''"
            >
              <td class="px-3 py-2 font-medium text-gray-800">
                {{ row.target_name }}
              </td>
              <td class="px-3 py-2 text-gray-600">
                {{ row.target_value }}{{ row.unit }}
              </td>
              <td class="px-3 py-2 text-gray-600">
                {{ row.achieved_value }}{{ row.unit }}
              </td>
              <td class="px-3 py-2">
                <div class="flex items-center gap-1">
                  <input
                    v-model.number="row.new_value"
                    type="number"
                    min="0"
                    placeholder="请输入"
                    class="w-24 h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  />
                  <span class="text-xs text-gray-400">{{ row.unit }}</span>
                </div>
              </td>
              <td class="px-3 py-2">
                <input
                  v-model="row.remark"
                  type="text"
                  placeholder="选填"
                  class="w-full h-8 px-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </UiAppModal>
</template>
