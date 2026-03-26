<script lang="ts" setup>
const keepAliveRouteName: string[] = [];
</script>

<template>
  <!-- 整体布局：左侧固定侧边栏 + 右侧内容区（顶部导航 + 页面内容） -->
  <div class="min-h-screen bg-gray-100">
    <!-- 侧边菜单栏（固定在左侧，宽 256px） -->
    <global-sidebar />

    <!-- 顶部导航栏（固定在右侧顶部，左边距与侧边栏等宽） -->
    <global-header />

    <!-- 主内容区：左侧偏移 256px 避开侧边栏，顶部偏移 64px 避开导航栏 -->
    <main class="ml-64 pt-16 min-h-screen">
      <div class="p-6">
        <router-view v-slot="{ Component }">
          <keep-alive :include="keepAliveRouteName">
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </div>
    </main>
  </div>
</template>
