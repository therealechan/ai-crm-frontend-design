<script lang="ts" setup>
import type { TargetStatus } from '@/types/target';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { TARGET_STATUS_CONFIG } from '@/types/target';

const route = useRoute();
const router = useRouter();
const targetId = computed(() => route.params.id as string);

function getStatusType(status: TargetStatus) {
  return TARGET_STATUS_CONFIG[status]?.type ?? 'default';
}

// ── Mock 目标数据（实际场景从 API 获取） ──
const target = ref({
  id: Number(targetId.value),
  target_name: '3月门店业绩目标',
  target_value: 500,
  achieved_value: 341.5,
  achievement_rate: 68.3,
  unit: '万元',
  target_scope: '全部门店',
  start_date: '2026-03-01',
  end_date: '2026-03-31',
  status: '进行中' as TargetStatus,
  group_name: '2026年Q1销售目标',
  description: '3月整体业绩目标，各门店需全力冲刺完成',
  created_at: '2026-03-01',
});

// ── 完成明细 Mock 数据 ──
interface MemberDetail {
  id: number;
  member_name: string;
  store_name: string;
  target_value: number;
  achieved_value: number;
  achievement_rate: number;
  status: TargetStatus;
}

const mockMembers: MemberDetail[] = [
  { id: 1, member_name: '张小明', store_name: '崂山旗舰店', target_value: 150, achieved_value: 112.5, achievement_rate: 75.0, status: '进行中' },
  { id: 2, member_name: '李丽', store_name: '崂山旗舰店', target_value: 120, achieved_value: 126.8, achievement_rate: 105.7, status: '已完成' },
  { id: 3, member_name: '赵倩', store_name: '黄岛直营店', target_value: 100, achieved_value: 48.2, achievement_rate: 48.2, status: '进行中' },
  { id: 4, member_name: '刘阳', store_name: '市北社区店', target_value: 80, achieved_value: 54.0, achievement_rate: 67.5, status: '进行中' },
  { id: 5, member_name: '王建国', store_name: '李沧加盟店', target_value: 50, achieved_value: 0, achievement_rate: 0, status: '未完成' },
];

const summaryStats = computed(() => {
  const totalTarget = mockMembers.reduce((sum, m) => sum + m.target_value, 0);
  const totalAchieved = mockMembers.reduce((sum, m) => sum + m.achieved_value, 0);
  const completedCount = mockMembers.filter(m => m.achievement_rate >= 100).length;
  return {
    totalTarget,
    totalAchieved,
    overallRate: totalTarget > 0 ? ((totalAchieved / totalTarget) * 100).toFixed(1) : '0',
    completedCount,
    totalCount: mockMembers.length,
  };
});

function getRateColor(rate: number) {
  if (rate >= 100) { return 'text-success'; }
  if (rate >= 60) { return 'text-primary'; }
  return 'text-danger';
}

function goBack() {
  router.push('/target');
}
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- 页面标题 -->
    <BusinessPageHeader :title="target.target_name" subtitle="目标完成情况统计">
      <template #actions>
        <UiAppButton variant="default" @click="goBack">
          <i class="fa fa-arrow-left mr-1"></i>
          返回列表
        </UiAppButton>
        <UiAppButton v-if="target.status === '进行中'" variant="primary" @click="goBack">
          <i class="fa fa-pencil mr-1"></i>
          编辑目标
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- 基本信息卡片 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
        <div>
          <p class="text-xs text-gray-400 mb-1">
            目标名称
          </p>
          <p class="text-sm font-semibold text-gray-800">
            {{ target.target_name }}
          </p>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            单位
          </p>
          <p class="text-sm text-gray-800">
            {{ target.unit }}
          </p>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            状态
          </p>
          <UiAppBadge :type="getStatusType(target.status)">
            {{ target.status }}
          </UiAppBadge>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            目标数值
          </p>
          <p class="text-sm font-semibold text-gray-800">
            {{ target.target_value }}{{ target.unit }}
          </p>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            起止时间
          </p>
          <p class="text-sm text-gray-800">
            {{ target.start_date }} 至 {{ target.end_date }}
          </p>
        </div>
        <div v-if="target.group_name">
          <p class="text-xs text-gray-400 mb-1">
            所属分组
          </p>
          <span class="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{{ target.group_name }}</span>
        </div>
        <div>
          <p class="text-xs text-gray-400 mb-1">
            下发对象
          </p>
          <p class="text-sm text-gray-800">
            {{ target.target_scope }}
          </p>
        </div>
      </div>
      <div v-if="target.description" class="mt-4 pt-4 border-t border-gray-100">
        <p class="text-xs text-gray-400 mb-1">
          目标说明
        </p>
        <p class="text-sm text-gray-700">
          {{ target.description }}
        </p>
      </div>
    </div>

    <!-- 完成情况汇总统计 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
        <p class="text-xs text-gray-400 mb-1">
          目标总值
        </p>
        <p class="text-2xl font-bold text-gray-800">
          {{ summaryStats.totalTarget }}<span class="text-sm text-gray-400 ml-0.5">{{ target.unit }}</span>
        </p>
      </div>
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
        <p class="text-xs text-gray-400 mb-1">
          已完成总值
        </p>
        <p class="text-2xl font-bold text-success">
          {{ summaryStats.totalAchieved }}<span class="text-sm text-gray-400 ml-0.5">{{ target.unit }}</span>
        </p>
      </div>
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
        <p class="text-xs text-gray-400 mb-1">
          整体完成率
        </p>
        <p class="text-2xl font-bold" :class="getRateColor(Number(summaryStats.overallRate))">
          {{ summaryStats.overallRate }}%
        </p>
      </div>
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
        <p class="text-xs text-gray-400 mb-1">
          完成人数
        </p>
        <p class="text-2xl font-bold text-warning">
          {{ summaryStats.completedCount }}<span class="text-sm text-gray-400">/{{ summaryStats.totalCount }}</span>
        </p>
      </div>
    </div>

    <!-- 下发对象完成明细表格 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <h3 class="text-base font-semibold text-gray-700 mb-4">
        <i class="fa fa-table mr-1.5 text-primary"></i>完成明细
      </h3>
      <div class="border border-gray-200 rounded-lg overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                人员
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                门店
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                目标值
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                已完成
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium w-48">
                完成率
              </th>
              <th class="px-4 py-3 text-left text-gray-600 font-medium">
                状态
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in mockMembers" :key="m.id" class="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
              <td class="px-4 py-3 font-medium text-gray-800">
                {{ m.member_name }}
              </td>
              <td class="px-4 py-3 text-gray-600">
                {{ m.store_name }}
              </td>
              <td class="px-4 py-3">
                {{ m.target_value }}{{ target.unit }}
              </td>
              <td class="px-4 py-3" :class="m.achievement_rate >= 100 ? 'text-success font-medium' : ''">
                {{ m.achieved_value }}{{ target.unit }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="m.achievement_rate >= 100 ? 'bg-success' : m.achievement_rate >= 60 ? 'bg-primary' : 'bg-danger'"
                      :style="{ width: `${Math.min(m.achievement_rate, 100)}%` }"
                    ></div>
                  </div>
                  <span class="text-xs font-medium w-12 text-right" :class="getRateColor(m.achievement_rate)">
                    {{ m.achievement_rate.toFixed(1) }}%
                  </span>
                </div>
              </td>
              <td class="px-4 py-3">
                <UiAppBadge :type="getStatusType(m.status)">
                  {{ m.status }}
                </UiAppBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
