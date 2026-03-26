<script lang="ts" setup>
import type { TabItem } from '@/components/ui/AppTabs.vue';
import type { TargetListItem } from '@/types/target';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import GroupsTab from './components/GroupsTab.vue';
import MyTargetsTab from './components/MyTargetsTab.vue';
import TargetsTab from './components/TargetsTab.vue';

const router = useRouter();

const tabs: TabItem[] = [
  { key: 'targets', label: '目标列表' },
  { key: 'groups', label: '目标分组' },
  { key: 'mine', label: '我的目标' },
];
const activeTab = ref('targets');

// ── 下发目标：跳转独立页面 ──
function goToCreate() {
  router.push('/target/create');
}

// ── 查看详情：跳转独立页面 ──
function goToDetail(target: TargetListItem) {
  router.push(`/target/${target.id}`);
}

function handleExportData() { /* 实际场景调用 /app_api/v1/targets/export */ }
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- 页面标题 -->
    <BusinessPageHeader title="目标管理" subtitle="设定目标、下发分配、追踪执行进度，驱动团队业绩增长">
      <template #actions>
        <UiAppButton v-if="activeTab !== 'mine'" variant="default" @click="handleExportData">
          <i class="fa fa-download mr-1"></i>
          导出数据
        </UiAppButton>
        <UiAppButton v-if="activeTab === 'targets'" variant="primary" @click="goToCreate">
          <i class="fa fa-plus mr-1"></i>
          下发目标
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- Tab 切换 -->
    <div class="mb-6">
      <UiAppTabs v-model="activeTab" :tabs="tabs" />
    </div>

    <!-- Tab1：目标列表 -->
    <TargetsTab
      v-if="activeTab === 'targets'"
      @open-create="goToCreate"
      @open-detail="goToDetail"
    />

    <!-- Tab2：目标分组 -->
    <GroupsTab v-if="activeTab === 'groups'" />

    <!-- Tab3：我的目标 -->
    <MyTargetsTab v-if="activeTab === 'mine'" />
  </div>
</template>
