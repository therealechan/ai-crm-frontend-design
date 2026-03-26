<script lang="ts" setup>
import type { TabItem } from '@/components/ui/AppTabs.vue';
import { computed, ref } from 'vue';

// ── Tab 配置 ──────────────────────────────────────────────
const tabs: TabItem[] = [
  { key: 'knowledge', label: '知识库' },
  { key: 'cases', label: '案例库' },
  { key: 'scripts', label: '话术库' },
];
const activeTab = ref('knowledge');

// ── 子组件引用 ─────────────────────────────────────────────
const knowledgeTabRef = ref<InstanceType<typeof import('@/components/knowledge/KnowledgeTab.vue').default> | null>(null);
const casesTabRef = ref<InstanceType<typeof import('@/components/knowledge/CasesTab.vue').default> | null>(null);
const scriptsTabRef = ref<InstanceType<typeof import('@/components/knowledge/ScriptsTab.vue').default> | null>(null);

// ── 当前 Tab 的头部按钮配置 ─────────────────────────────
const showUploadBtn = computed(() => activeTab.value === 'knowledge' || activeTab.value === 'cases');
const primaryBtnLabel = computed(() => {
  if (activeTab.value === 'knowledge') { return '新增知识'; }
  if (activeTab.value === 'cases') { return '新增案例'; }
  if (activeTab.value === 'scripts') { return '新增话术'; }
  return null;
});

function handlePrimaryAction() {
  if (activeTab.value === 'knowledge') {
    knowledgeTabRef.value?.openCreate();
  } else if (activeTab.value === 'cases') {
    casesTabRef.value?.openCreate();
  } else if (activeTab.value === 'scripts') {
    scriptsTabRef.value?.openCreate();
  }
}

function handleUpload() {
  if (activeTab.value === 'knowledge') {
    knowledgeTabRef.value?.openUpload();
  } else if (activeTab.value === 'cases') {
    casesTabRef.value?.openUpload();
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <!-- 页面标题栏 -->
    <BusinessPageHeader
      title="知识库与话术库"
      subtitle="沉淀品牌知识与销售话术，销售随时查阅，AI跟进建议自动调取"
    >
      <template #actions>
        <UiAppButton
          v-if="showUploadBtn"
          variant="default"
          size="sm"
          @click="handleUpload"
        >
          <i class="fa fa-upload mr-1"></i>批量上传
        </UiAppButton>
        <UiAppButton
          v-if="primaryBtnLabel"
          variant="primary"
          size="sm"
          @click="handlePrimaryAction"
        >
          <i class="fa fa-plus mr-1"></i>{{ primaryBtnLabel }}
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <div class="p-6">
      <!-- Tab 切换 -->
      <div class="bg-white rounded-xl shadow-sm mb-6 px-6">
        <UiAppTabs v-model="activeTab" :tabs="tabs" />
      </div>

      <!-- Tab 内容 -->
      <KnowledgeKnowledgeTab
        v-if="activeTab === 'knowledge'"
        ref="knowledgeTabRef"
      />
      <KnowledgeCasesTab
        v-else-if="activeTab === 'cases'"
        ref="casesTabRef"
      />
      <KnowledgeScriptsTab
        v-else-if="activeTab === 'scripts'"
        ref="scriptsTabRef"
      />
    </div>
  </div>
</template>
