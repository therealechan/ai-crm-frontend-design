<script lang="ts" setup>
import type { TabItem } from '@/components/ui/AppTabs.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import FormsTab from './components/FormsTab.vue';
import MyTasksTab from './components/MyTasksTab.vue';
import StatsTab from './components/StatsTab.vue';

const router = useRouter();

const tabs: TabItem[] = [
  { key: 'forms', label: '报表管理' },
  { key: 'my-tasks', label: '我的报表' },
  { key: 'stats', label: '运营看板' },
];

const activeTab = ref('forms');

function goToCreate() {
  router.push('/operation/create');
}
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- 页面标题 -->
    <BusinessPageHeader title="运营管理" subtitle="自定义运营任务，跟踪团队日常执行情况，数据驱动运营决策">
      <template #actions>
        <UiAppButton v-if="activeTab === 'forms'" variant="primary" @click="goToCreate">
          <i class="fa fa-plus mr-1"></i>
          新建报表
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- Tab 切换 -->
    <div class="mb-6">
      <UiAppTabs v-model="activeTab" :tabs="tabs" />
    </div>

    <FormsTab
      v-if="activeTab === 'forms'"
      @open-create="goToCreate"
    />
    <MyTasksTab v-if="activeTab === 'my-tasks'" />
    <StatsTab v-if="activeTab === 'stats'" />
  </div>
</template>
