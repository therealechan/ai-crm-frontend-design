<script lang="ts" setup>
/**
 * 页面标题栏组件
 * 每个功能页面顶部统一使用，包含：页面标题 + 可选副标题 + 右侧操作按钮区
 *
 * 用法示例：
 * <PageHeader title="客户管理" subtitle="管理所有客户档案">
 *   <template #actions>
 *     <AppButton variant="default">批量导出</AppButton>
 *     <AppButton variant="primary">新增客户</AppButton>
 *   </template>
 * </PageHeader>
 */
interface Props {
  /** 页面主标题 */
  title: string;
  /** 副标题（可选，描述页面功能） */
  subtitle?: string;
  /** 是否显示分割线 */
  showDivider?: boolean;
}

withDefaults(defineProps<Props>(), {
  subtitle: '',
  showDivider: true,
});
</script>

<template>
  <div class="pb-4" :class="[showDivider ? 'border-b border-gray-100 mb-5' : 'mb-4']">
    <div class="flex items-center justify-between gap-4">
      <!-- 左侧：标题区域 -->
      <div>
        <h1 class="text-xl font-bold text-gray-900">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="mt-0.5 text-sm text-gray-500">
          {{ subtitle }}
        </p>
      </div>

      <!-- 右侧：操作按钮区（通过 slot 传入按钮组合） -->
      <div
        v-if="$slots.actions"
        class="flex items-center gap-2 flex-shrink-0"
      >
        <slot name="actions"></slot>
      </div>
    </div>

    <!-- 面包屑导航（可选） -->
    <div v-if="$slots.breadcrumb" class="mt-2">
      <slot name="breadcrumb"></slot>
    </div>
  </div>
</template>
