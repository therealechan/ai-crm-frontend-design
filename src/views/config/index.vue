<script lang="ts" setup>
// 系统配置中心 — 布局容器
// 子页面通过 router-view 渲染，侧边栏子菜单导航
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <BusinessPageHeader
      title="系统配置中心"
      subtitle="配置品牌信息、字段库、角色权限、审批流程、产品基础数据与AI提示词"
    />

    <div class="p-6">
      <router-view />
    </div>
  </div>
</template>
