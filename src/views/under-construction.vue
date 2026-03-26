<script lang="ts" setup>
import { useRoute } from 'vue-router';

const route = useRoute();

// 各模块的中文名映射
const moduleNames: Record<string, string> = {
  target: '目标与运营管理',
  follow: '客户智能跟进',
  order: '产品与订单管理',
  bi: '智能BI看板',
  knowledge: '知识库与话术库',
  config: '系统配置中心',
};

const moduleName = moduleNames[route.name as string] ?? '该功能';
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-[60vh] text-center">
    <!-- 图标 -->
    <div class="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
      <svg
        class="w-10 h-10 text-primary"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line
          x1="12"
          y1="8"
          x2="12"
          y2="12"
        />
        <line
          x1="12"
          y1="16"
          x2="12.01"
          y2="16"
        />
      </svg>
    </div>

    <h2 class="text-xl font-semibold text-gray-700 mb-2">
      {{ moduleName }}开发中
    </h2>
    <p class="text-sm text-gray-400 max-w-xs">
      该模块正在紧张开发中，敬请期待。您可以先使用已上线的其他功能。
    </p>
  </div>
</template>
