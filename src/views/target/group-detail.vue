<script lang="ts" setup>
import type { TargetStatus } from '@/types/target';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { TARGET_STATUS_CONFIG } from '@/types/target';

const route = useRoute();
const router = useRouter();
const groupId = computed(() => route.params.id as string);

function getStatusType(status: TargetStatus) {
  return TARGET_STATUS_CONFIG[status]?.type ?? 'default';
}

function getRateColor(rate: number) {
  if (rate >= 100) { return 'text-success'; }
  if (rate >= 60) { return 'text-primary'; }
  return 'text-danger';
}

// ── Mock 分组数据 ──
const group = ref({
  id: Number(groupId.value),
  group_name: '2026年Q1销售目标',
  description: '2026年第一季度整体销售目标，覆盖全部门店和销售人员',
  period_range: '2026-01-01 至 2026-03-31',
  creator: '管理员',
  created_at: '2026-01-02',
});

// ── 分组下的目标列表 ──
interface GroupTargetItem {
  id: number;
  target_name: string;
  target_type: string;
  period_type: string;
  target_value: number;
  achieved_value: number;
  achievement_rate: number;
  unit: string;
  target_scope: string;
  start_date: string;
  end_date: string;
  status: TargetStatus;
}

const mockTargets: GroupTargetItem[] = [
  { id: 1, target_name: '3月门店业绩目标', target_type: '成交金额', period_type: '月目标', target_value: 500, achieved_value: 341.5, achievement_rate: 68.3, unit: '万元', target_scope: '张小明', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 2, target_name: '3月门店业绩目标', target_type: '成交金额', period_type: '月目标', target_value: 400, achieved_value: 286, achievement_rate: 71.5, unit: '万元', target_scope: '李丽', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 7, target_name: '2月门店业绩目标', target_type: '成交金额', period_type: '月目标', target_value: 450, achieved_value: 478.2, achievement_rate: 106.3, unit: '万元', target_scope: '张小明', start_date: '2026-02-01', end_date: '2026-02-28', status: '已完成' },
  { id: 8, target_name: '2月门店业绩目标', target_type: '成交金额', period_type: '月目标', target_value: 380, achieved_value: 396.5, achievement_rate: 104.3, unit: '万元', target_scope: '李丽', start_date: '2026-02-01', end_date: '2026-02-28', status: '已完成' },
  { id: 9, target_name: '1月门店业绩目标', target_type: '成交金额', period_type: '月目标', target_value: 400, achieved_value: 426.8, achievement_rate: 106.7, unit: '万元', target_scope: '张小明', start_date: '2026-01-01', end_date: '2026-01-31', status: '已完成' },
  { id: 10, target_name: '1月门店业绩目标', target_type: '成交金额', period_type: '月目标', target_value: 350, achieved_value: 312, achievement_rate: 89.1, unit: '万元', target_scope: '赵倩', start_date: '2026-01-01', end_date: '2026-01-31', status: '未完成' },
];

// ── 顶部目标名称筛选（勾选） ──
const allTargetNames = computed(() => {
  const names: string[] = [];
  for (const t of mockTargets) {
    if (!names.includes(t.target_name)) { names.push(t.target_name); }
  }
  return names;
});

const selectedTargetNames = ref<Set<string>>(new Set());

const hasFilter = computed(() => selectedTargetNames.value.size > 0);

function toggleTargetName(name: string) {
  const next = new Set(selectedTargetNames.value);
  if (next.has(name)) {
    next.delete(name);
  } else {
    next.add(name);
  }
  selectedTargetNames.value = next;
}

function selectAllNames() {
  selectedTargetNames.value = new Set(allTargetNames.value);
}

function clearFilter() {
  selectedTargetNames.value = new Set();
}

// ── 根据筛选过滤后的目标列表（应用到整个页面） ──
const filteredTargets = computed(() => {
  if (!hasFilter.value) { return mockTargets; }
  return mockTargets.filter(t => selectedTargetNames.value.has(t.target_name));
});

// ── 汇总统计 ──
const summaryStats = computed(() => {
  const targets = filteredTargets.value;
  const totalTarget = targets.reduce((sum, t) => sum + t.target_value, 0);
  const totalAchieved = targets.reduce((sum, t) => sum + t.achieved_value, 0);
  const completedCount = targets.filter(t => t.status === '已完成').length;
  const inProgressCount = targets.filter(t => t.status === '进行中').length;
  const unit = targets.length > 0 ? targets[0].unit : '';
  return {
    totalTarget,
    totalAchieved,
    overallRate: totalTarget > 0 ? ((totalAchieved / totalTarget) * 100).toFixed(1) : '0',
    completedCount,
    inProgressCount,
    totalCount: targets.length,
    unit,
  };
});

// ── 视图模式：按目标 / 按人 ──
const viewMode = ref<'target' | 'person'>('target');

// ── 按人汇总 ──
interface PersonSummary {
  name: string;
  targetCount: number;
  totalTarget: number;
  totalAchieved: number;
  achievementRate: number;
  completedCount: number;
  inProgressCount: number;
  unit: string;
  targets: GroupTargetItem[];
}

const personSummaries = computed(() => {
  const targets = filteredTargets.value;
  const map = new Map<string, GroupTargetItem[]>();
  for (const t of targets) {
    const list = map.get(t.target_scope) || [];
    list.push(t);
    map.set(t.target_scope, list);
  }
  const result: PersonSummary[] = [];
  for (const [name, items] of map) {
    const totalTarget = items.reduce((s, t) => s + t.target_value, 0);
    const totalAchieved = items.reduce((s, t) => s + t.achieved_value, 0);
    result.push({
      name,
      targetCount: items.length,
      totalTarget,
      totalAchieved,
      achievementRate: totalTarget > 0 ? Number(((totalAchieved / totalTarget) * 100).toFixed(1)) : 0,
      completedCount: items.filter(t => t.status === '已完成').length,
      inProgressCount: items.filter(t => t.status === '进行中').length,
      unit: items[0].unit,
      targets: items,
    });
  }
  return result;
});

// ── 按人视图中展开的行 ──
const expandedPersons = ref<Set<string>>(new Set());

function togglePersonExpand(name: string) {
  const next = new Set(expandedPersons.value);
  if (next.has(name)) {
    next.delete(name);
  } else {
    next.add(name);
  }
  expandedPersons.value = next;
}

// ── 可选目标列表（mock 全部目标，包含分组内和分组外的） ──
interface AvailableTarget {
  id: number;
  target_name: string;
  target_scope: string;
  target_value: number;
  unit: string;
  start_date: string;
  end_date: string;
  status: string;
}

const ALL_TARGETS: AvailableTarget[] = [
  { id: 1, target_name: '3月门店业绩目标', target_scope: '张小明', target_value: 500, unit: '万元', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 2, target_name: '3月门店业绩目标', target_scope: '李丽', target_value: 400, unit: '万元', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 3, target_name: '3月新增客户目标', target_scope: '赵倩', target_value: 50, unit: '人', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 4, target_name: '2月门店业绩目标', target_scope: '张小明', target_value: 400, unit: '万元', start_date: '2026-02-01', end_date: '2026-02-28', status: '已完成' },
  { id: 5, target_name: '3月崂山店跟进次数目标', target_scope: '刘阳', target_value: 300, unit: '次', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 6, target_name: '1月季度库存周转目标', target_scope: '王建国', target_value: 85, unit: '%', start_date: '2026-01-01', end_date: '2026-03-31', status: '进行中' },
  { id: 7, target_name: '2月门店业绩目标', target_scope: '李丽', target_value: 380, unit: '万元', start_date: '2026-02-01', end_date: '2026-02-28', status: '已完成' },
  { id: 8, target_name: '1月门店业绩目标', target_scope: '张小明', target_value: 400, unit: '万元', start_date: '2026-01-01', end_date: '2026-01-31', status: '已完成' },
  { id: 9, target_name: '1月门店业绩目标', target_scope: '赵倩', target_value: 350, unit: '万元', start_date: '2026-01-01', end_date: '2026-01-31', status: '未完成' },
];

// ── 编辑分组弹窗 ──
const showEditModal = ref(false);
const editForm = ref({
  group_name: '',
  description: '',
  period_start: '',
  period_end: '',
});
const editLoading = ref(false);
const editSelectedTargetIds = ref<Set<number>>(new Set());
const editTargetSearchKeyword = ref('');

const editFilteredTargets = computed(() => {
  const kw = editTargetSearchKeyword.value.trim().toLowerCase();
  if (!kw) { return ALL_TARGETS; }
  return ALL_TARGETS.filter(t =>
    t.target_name.toLowerCase().includes(kw)
    || t.target_scope.toLowerCase().includes(kw),
  );
});

function toggleEditTarget(id: number) {
  const next = new Set(editSelectedTargetIds.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  editSelectedTargetIds.value = next;
}

function toggleAllEditTargets() {
  const visible = editFilteredTargets.value;
  const allChecked = visible.every(t => editSelectedTargetIds.value.has(t.id));
  const next = new Set(editSelectedTargetIds.value);
  if (allChecked) {
    visible.forEach(t => next.delete(t.id));
  } else {
    visible.forEach(t => next.add(t.id));
  }
  editSelectedTargetIds.value = next;
}

function openEditModal() {
  const [start, end] = group.value.period_range.split(' 至 ');
  editForm.value = {
    group_name: group.value.group_name,
    description: group.value.description,
    period_start: start,
    period_end: end,
  };
  // 模拟已选：当前分组内的目标
  editSelectedTargetIds.value = new Set(mockTargets.map(t => t.id));
  editTargetSearchKeyword.value = '';
  showEditModal.value = true;
}

async function handleEditConfirm() {
  editLoading.value = true;
  await new Promise(r => setTimeout(r, 600));
  group.value.group_name = editForm.value.group_name;
  group.value.description = editForm.value.description;
  group.value.period_range = `${editForm.value.period_start} 至 ${editForm.value.period_end}`;
  editLoading.value = false;
  showEditModal.value = false;
}

function goBack() {
  router.push('/target?tab=groups');
}

function goToTargetDetail(target: GroupTargetItem) {
  router.push(`/target/${target.id}`);
}
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- 页面标题 -->
    <BusinessPageHeader :title="group.group_name" subtitle="分组目标完成情况">
      <template #actions>
        <UiAppButton variant="default" @click="goBack">
          <i class="fa fa-arrow-left mr-1"></i>
          返回分组
        </UiAppButton>
        <UiAppButton variant="primary" @click="openEditModal">
          <i class="fa fa-edit mr-1"></i>
          编辑分组
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- 顶部目标筛选栏 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
      <div class="flex items-center gap-3">
        <span class="text-sm text-gray-500 shrink-0">
          <i class="fa fa-filter mr-1"></i>选择目标：
        </span>
        <div class="flex items-center gap-2 flex-wrap flex-1">
          <button
            v-for="name in allTargetNames"
            :key="name"
            class="px-3 py-1.5 text-sm rounded-full border transition-colors cursor-pointer"
            :class="
              !hasFilter || selectedTargetNames.has(name)
                ? 'bg-primary/10 border-primary/30 text-primary font-medium'
                : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600'
            "
            @click="toggleTargetName(name)"
          >
            <i
              class="fa mr-1 text-xs"
              :class="!hasFilter || selectedTargetNames.has(name) ? 'fa-check-circle' : 'fa-circle-o'"
            ></i>
            {{ name }}
          </button>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            v-if="hasFilter"
            class="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
            @click="clearFilter"
          >
            清除筛选
          </button>
          <button
            v-if="!hasFilter || selectedTargetNames.size < allTargetNames.length"
            class="text-xs text-primary hover:text-primary/70 cursor-pointer"
            @click="selectAllNames"
          >
            全选
          </button>
        </div>
      </div>
    </div>

    <!-- 分组基本信息 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
        <div>
          <p class="text-xs text-gray-400 mb-1">
            分组名称
          </p>
          <p class="text-sm font-semibold text-gray-800">
            {{ group.group_name }}
          </p>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            周期范围
          </p>
          <p class="text-sm text-gray-800">
            {{ group.period_range }}
          </p>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            创建人
          </p>
          <p class="text-sm text-gray-800">
            {{ group.creator }}
          </p>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            创建时间
          </p>
          <p class="text-sm text-gray-800">
            {{ group.created_at }}
          </p>
        </div>
      </div>
      <div v-if="group.description" class="mt-4 pt-4 border-t border-gray-100">
        <p class="text-xs text-gray-400 mb-1">
          分组说明
        </p>
        <p class="text-sm text-gray-700">
          {{ group.description }}
        </p>
      </div>
    </div>

    <!-- 汇总统计卡片 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-base font-semibold text-gray-700">
          <i class="fa fa-bar-chart mr-1.5 text-primary"></i>
          {{ hasFilter ? '已选目标汇总' : '全部目标汇总' }}
        </h3>
        <span class="text-xs text-gray-400">
          共 {{ summaryStats.totalCount }} 个目标
        </span>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="p-3 bg-gray-50 rounded-lg text-center">
          <p class="text-xs text-gray-400 mb-1">
            目标数量
          </p>
          <p class="text-xl font-bold text-gray-800">
            {{ summaryStats.totalCount }}
          </p>
        </div>
        <div class="p-3 bg-gray-50 rounded-lg text-center">
          <p class="text-xs text-gray-400 mb-1">
            目标总值
          </p>
          <p class="text-xl font-bold text-gray-800">
            {{ summaryStats.totalTarget }}<span class="text-sm font-normal text-gray-500">{{ summaryStats.unit }}</span>
          </p>
        </div>
        <div class="p-3 bg-gray-50 rounded-lg text-center">
          <p class="text-xs text-gray-400 mb-1">
            已完成总值
          </p>
          <p class="text-xl font-bold text-gray-800">
            {{ summaryStats.totalAchieved }}<span class="text-sm font-normal text-gray-500">{{ summaryStats.unit }}</span>
          </p>
        </div>
        <div class="p-3 bg-gray-50 rounded-lg text-center">
          <p class="text-xs text-gray-400 mb-1">
            整体完成率
          </p>
          <p class="text-xl font-bold" :class="getRateColor(Number(summaryStats.overallRate))">
            {{ summaryStats.overallRate }}%
          </p>
        </div>
        <div class="p-3 bg-gray-50 rounded-lg text-center">
          <p class="text-xs text-gray-400 mb-1">
            完成 / 进行中
          </p>
          <p class="text-xl font-bold">
            <span class="text-success">{{ summaryStats.completedCount }}</span>
            <span class="text-gray-300 mx-1">/</span>
            <span class="text-primary">{{ summaryStats.inProgressCount }}</span>
          </p>
        </div>
      </div>

      <!-- 整体进度条 -->
      <div class="mt-4">
        <UiAppProgress
          :percentage="Number(summaryStats.overallRate)"
          color-rule="achievement"
          :show-text="true"
          :height="8"
        />
      </div>
    </div>

    <!-- 目标列表区域 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <!-- 标题 + 视图切换 -->
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-base font-semibold text-gray-700">
          <i class="fa fa-list mr-1.5 text-primary"></i>包含目标（{{ filteredTargets.length }}）
        </h3>
        <div class="flex items-center bg-gray-100 rounded-lg p-0.5">
          <button
            class="px-3 py-1.5 text-sm rounded-md transition-colors cursor-pointer"
            :class="viewMode === 'target' ? 'bg-white text-primary font-medium shadow-sm' : 'text-gray-500 hover:text-gray-700'"
            @click="viewMode = 'target'"
          >
            <i class="fa fa-th-list mr-1"></i>按目标
          </button>
          <button
            class="px-3 py-1.5 text-sm rounded-md transition-colors cursor-pointer"
            :class="viewMode === 'person' ? 'bg-white text-primary font-medium shadow-sm' : 'text-gray-500 hover:text-gray-700'"
            @click="viewMode = 'person'"
          >
            <i class="fa fa-users mr-1"></i>按人员
          </button>
        </div>
      </div>

      <!-- 按目标视图 -->
      <div v-if="viewMode === 'target'" class="border border-gray-200 rounded-lg overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                目标名称
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                下发对象
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                目标值
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                已完成
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium w-44">
                完成率
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                起止时间
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                状态
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium w-20">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="t in filteredTargets"
              :key="t.id"
              class="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
            >
              <td class="px-4 py-3 font-medium text-gray-800">
                {{ t.target_name }}
              </td>
              <td class="px-4 py-3 text-gray-600">
                {{ t.target_scope }}
              </td>
              <td class="px-4 py-3">
                {{ t.target_value }}{{ t.unit }}
              </td>
              <td class="px-4 py-3" :class="t.achievement_rate >= 100 ? 'text-success font-medium' : ''">
                {{ t.achieved_value }}{{ t.unit }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="t.achievement_rate >= 100 ? 'bg-success' : t.achievement_rate >= 60 ? 'bg-primary' : 'bg-danger'"
                      :style="{ width: `${Math.min(t.achievement_rate, 100)}%` }"
                    ></div>
                  </div>
                  <span class="text-xs font-medium w-12 text-right" :class="getRateColor(t.achievement_rate)">
                    {{ t.achievement_rate.toFixed(1) }}%
                  </span>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-600 text-xs">
                {{ t.start_date }} 至 {{ t.end_date }}
              </td>
              <td class="px-4 py-3">
                <UiAppBadge :type="getStatusType(t.status)">
                  {{ t.status }}
                </UiAppBadge>
              </td>
              <td class="px-4 py-3">
                <button
                  class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
                  @click.stop="goToTargetDetail(t)"
                >
                  详情
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 按人员视图 -->
      <div v-if="viewMode === 'person'" class="border border-gray-200 rounded-lg overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-4 py-3 text-left text-gray-600 font-medium w-10"></th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                人员
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                目标数
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                目标总值
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                已完成总值
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium w-48">
                整体完成率
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                完成 / 进行中
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-for="person in personSummaries" :key="person.name">
              <!-- 人员汇总行 -->
              <tr
                class="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                @click="togglePersonExpand(person.name)"
              >
                <td class="px-4 py-3 text-gray-400">
                  <i
                    class="fa text-xs transition-transform"
                    :class="expandedPersons.has(person.name) ? 'fa-caret-down' : 'fa-caret-right'"
                  ></i>
                </td>
                <td class="px-4 py-3 font-semibold text-gray-800">
                  <i class="fa fa-user-circle text-gray-300 mr-1.5"></i>{{ person.name }}
                </td>
                <td class="px-4 py-3">
                  <span class="text-primary font-medium">{{ person.targetCount }}</span> 个
                </td>
                <td class="px-4 py-3 font-medium">
                  {{ person.totalTarget }}{{ person.unit }}
                </td>
                <td class="px-4 py-3" :class="person.achievementRate >= 100 ? 'text-success font-medium' : 'font-medium'">
                  {{ person.totalAchieved }}{{ person.unit }}
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        class="h-full rounded-full transition-all"
                        :class="person.achievementRate >= 100 ? 'bg-success' : person.achievementRate >= 60 ? 'bg-primary' : 'bg-danger'"
                        :style="{ width: `${Math.min(person.achievementRate, 100)}%` }"
                      ></div>
                    </div>
                    <span class="text-xs font-medium w-12 text-right" :class="getRateColor(person.achievementRate)">
                      {{ person.achievementRate }}%
                    </span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span class="text-success font-medium">{{ person.completedCount }}</span>
                  <span class="text-gray-300 mx-1">/</span>
                  <span class="text-primary font-medium">{{ person.inProgressCount }}</span>
                </td>
              </tr>
              <!-- 展开的子目标行 -->
              <template v-if="expandedPersons.has(person.name)">
                <tr
                  v-for="t in person.targets"
                  :key="t.id"
                  class="border-b border-gray-100 last:border-0 bg-gray-50/50"
                >
                  <td class="px-4 py-2"></td>
                  <td class="px-4 py-2 pl-10 text-gray-600 text-xs">
                    {{ t.target_name }}
                  </td>
                  <td class="px-4 py-2 text-xs text-gray-500">
                    {{ t.period_type }}
                  </td>
                  <td class="px-4 py-2 text-xs">
                    {{ t.target_value }}{{ t.unit }}
                  </td>
                  <td class="px-4 py-2 text-xs" :class="t.achievement_rate >= 100 ? 'text-success' : ''">
                    {{ t.achieved_value }}{{ t.unit }}
                  </td>
                  <td class="px-4 py-2">
                    <div class="flex items-center gap-2">
                      <div class="flex-1 bg-gray-200 rounded-full h-1 overflow-hidden">
                        <div
                          class="h-full rounded-full transition-all"
                          :class="t.achievement_rate >= 100 ? 'bg-success' : t.achievement_rate >= 60 ? 'bg-primary' : 'bg-danger'"
                          :style="{ width: `${Math.min(t.achievement_rate, 100)}%` }"
                        ></div>
                      </div>
                      <span class="text-[11px] font-medium w-12 text-right" :class="getRateColor(t.achievement_rate)">
                        {{ t.achievement_rate.toFixed(1) }}%
                      </span>
                    </div>
                  </td>
                  <td class="px-4 py-2">
                    <UiAppBadge :type="getStatusType(t.status)" size="sm">
                      {{ t.status }}
                    </UiAppBadge>
                  </td>
                </tr>
              </template>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 编辑分组弹窗 -->
    <UiAppModal
      v-model="showEditModal"
      title="编辑目标分组"
      width="720px"
      confirm-text="保存"
      :confirm-loading="editLoading"
      @confirm="handleEditConfirm"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            分组名称 <span class="text-danger">*</span>
          </label>
          <input
            v-model="editForm.group_name"
            type="text"
            placeholder="如：2026年Q1销售目标"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">分组说明</label>
          <textarea
            v-model="editForm.description"
            rows="2"
            placeholder="描述该分组的目的..."
            class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          ></textarea>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              开始日期 <span class="text-danger">*</span>
            </label>
            <input
              v-model="editForm.period_start"
              type="date"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              结束日期 <span class="text-danger">*</span>
            </label>
            <input
              v-model="editForm.period_end"
              type="date"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>

        <!-- 选择目标 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            选择目标 <span class="text-danger">*</span>
          </label>
          <div class="flex items-center gap-2 mb-2">
            <input
              v-model="editTargetSearchKeyword"
              type="text"
              placeholder="搜索目标名称或负责人..."
              class="flex-1 h-8 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
            />
            <span class="text-xs text-gray-400 shrink-0">
              已选 <span class="text-primary font-medium">{{ editSelectedTargetIds.size }}</span> 个
            </span>
          </div>
          <div class="border border-gray-200 rounded-lg overflow-hidden max-h-56 overflow-y-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 border-b border-gray-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2 text-left w-10">
                    <input
                      type="checkbox"
                      :checked="editFilteredTargets.length > 0 && editFilteredTargets.every(t => editSelectedTargetIds.has(t.id))"
                      class="cursor-pointer"
                      @change="toggleAllEditTargets"
                    />
                  </th>
                  <th class="px-3 py-2 text-left text-gray-600 font-medium">
                    目标名称
                  </th>
                  <th class="px-3 py-2 text-left text-gray-600 font-medium">
                    负责人
                  </th>
                  <th class="px-3 py-2 text-left text-gray-600 font-medium">
                    目标值
                  </th>
                  <th class="px-3 py-2 text-left text-gray-600 font-medium">
                    起止时间
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="t in editFilteredTargets"
                  :key="t.id"
                  class="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
                  :class="editSelectedTargetIds.has(t.id) ? 'bg-primary/5' : ''"
                  @click="toggleEditTarget(t.id)"
                >
                  <td class="px-3 py-2">
                    <input
                      type="checkbox"
                      :checked="editSelectedTargetIds.has(t.id)"
                      class="cursor-pointer"
                      @click.stop
                      @change="toggleEditTarget(t.id)"
                    />
                  </td>
                  <td class="px-3 py-2 text-gray-800">
                    {{ t.target_name }}
                  </td>
                  <td class="px-3 py-2 text-gray-600">
                    {{ t.target_scope }}
                  </td>
                  <td class="px-3 py-2 text-gray-600">
                    {{ t.target_value }}{{ t.unit }}
                  </td>
                  <td class="px-3 py-2 text-gray-500 text-xs">
                    {{ t.start_date }} 至 {{ t.end_date }}
                  </td>
                </tr>
                <tr v-if="editFilteredTargets.length === 0">
                  <td colspan="5" class="px-3 py-6 text-center text-gray-400 text-sm">
                    无匹配目标
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </UiAppModal>
  </div>
</template>
