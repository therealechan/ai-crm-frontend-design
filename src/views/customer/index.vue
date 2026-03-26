<script lang="ts" setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import CustomerListTab from './components/CustomerListTab.vue';
import FollowTab from './components/FollowTab.vue';

// ==================== Tab 切换 ====================
const route = useRoute();
const router = useRouter();

type TabKey = 'list' | 'pending' | 'records';
const activeTab = ref<TabKey>(
  route.query.tab === 'pending'
    ? 'pending'
    : route.query.tab === 'records'
      ? 'records'
      : route.query.tab === 'follow' ? 'pending' : 'list',
);

// ==================== 子组件引用 ====================
const customerListRef = ref<InstanceType<typeof CustomerListTab> | null>(null);

// ==================== 顶部操作按钮代理 ====================
function handleExport() {
  customerListRef.value?.handleExport();
}

function handleImport() {
  customerListRef.value?.openImportModal();
}

function handleAdd() {
  customerListRef.value?.openAddModal();
}
</script>

<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <!-- 页面标题 -->
    <BusinessPageHeader title="客户管理" subtitle="管理所有客户档案，查看客户全生命周期信息">
      <template #actions>
        <template v-if="activeTab === 'list'">
          <UiAppButton variant="default" @click="handleExport">
            <i class="fa fa-download mr-1"></i>
            批量导出
          </UiAppButton>
          <UiAppButton variant="default" @click="handleImport">
            <i class="fa fa-upload mr-1"></i>
            导入客户
          </UiAppButton>
          <UiAppButton variant="primary" @click="handleAdd">
            <i class="fa fa-plus mr-1"></i>
            新增客户
          </UiAppButton>
        </template>
        <template v-if="activeTab === 'pending' || activeTab === 'records'">
          <UiAppButton variant="default" @click="router.push('/knowledge')">
            <i class="fa fa-book mr-1.5"></i>
            话术库
          </UiAppButton>
          <UiAppButton variant="default" @click="router.push('/knowledge')">
            <i class="fa fa-database mr-1.5"></i>
            知识库
          </UiAppButton>
        </template>
      </template>
    </BusinessPageHeader>

    <!-- Tab 切换 -->
    <div class="flex items-center gap-1 bg-white rounded-xl border border-gray-100 p-1 mb-4 w-fit">
      <button
        class="px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer"
        :class="activeTab === 'list' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'"
        @click="activeTab = 'list'"
      >
        <i class="fa fa-users mr-1.5"></i>
        客户列表
      </button>
      <button
        class="px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer"
        :class="activeTab === 'pending' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'"
        @click="activeTab = 'pending'"
      >
        <i class="fa fa-clock-o mr-1.5"></i>
        待跟进客户
      </button>
      <button
        class="px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer"
        :class="activeTab === 'records' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'"
        @click="activeTab = 'records'"
      >
        <i class="fa fa-list-alt mr-1.5"></i>
        跟进记录
      </button>
    </div>

    <!-- 客户列表 Tab -->
    <CustomerListTab
      v-if="activeTab === 'list'"
      ref="customerListRef"
    />

    <!-- 智能跟进 Tab（待跟进 + 跟进记录共用筛选） -->
    <FollowTab
      v-if="activeTab === 'pending' || activeTab === 'records'"
      :active-tab="activeTab"
    />
  </div>
</template>
