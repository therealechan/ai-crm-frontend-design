<script lang="ts" setup>
/**
 * 客户模块页面顶部导航栏
 * 统一封装：面包屑导航 + 返回按钮 + 页面标题 + 副标题 + 右侧操作按钮区
 *
 * 用法示例（新增/编辑页）：
 * <CustomerPageNav
 *   :crumbs="[{ label: '客户管理', onClick: () => router.push('/customer') }]"
 *   current="新增客户"
 *   title="新增客户"
 *   subtitle="填写以下信息，快速录入一位新客户"
 *   @back="router.back()"
 * >
 *   <template #actions>
 *     <UiAppButton variant="primary">保存</UiAppButton>
 *   </template>
 * </CustomerPageNav>
 *
 * 用法示例（详情页，含标题后缀 Badge）：
 * <CustomerPageNav ...>
 *   <template #title-after>
 *     <UiAppBadge type="success">高意向</UiAppBadge>
 *   </template>
 *   <template #actions>...</template>
 * </CustomerPageNav>
 */

interface Crumb {
  /** 显示文字 */
  label: string;
  /** 点击回调（最后一项即当前页不需要） */
  onClick?: () => void;
}

interface Props {
  /** 面包屑路径（不含当前页） */
  crumbs: Crumb[];
  /** 当前页面名称，显示在面包屑末尾（灰色加粗） */
  current: string;
  /** 页面主标题 */
  title: string;
  /** 副标题描述（可选） */
  subtitle?: string;
}

defineProps<Props>();
defineEmits<{ back: [] }>();
</script>

<template>
  <div class="mb-6">
    <!-- 面包屑导航 -->
    <nav class="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
      <template v-for="(crumb, idx) in crumbs" :key="idx">
        <button
          class="hover:text-primary transition-colors cursor-pointer"
          @click="crumb.onClick?.()"
        >
          {{ crumb.label }}
        </button>
        <i class="fa fa-chevron-right text-[10px]"></i>
      </template>
      <span class="text-gray-600 font-medium">{{ current }}</span>
    </nav>

    <!-- 标题行 -->
    <div class="flex items-start justify-between gap-4">
      <div class="flex items-center gap-3">
        <!-- 返回按钮 -->
        <button
          class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-primary hover:border-primary transition-colors cursor-pointer shadow-sm flex-shrink-0"
          @click="$emit('back')"
        >
          <i class="fa fa-arrow-left text-sm"></i>
        </button>
        <!-- 标题 + 副标题 -->
        <div>
          <div class="flex items-center gap-2.5">
            <h1 class="text-xl font-bold text-gray-900">
              {{ title }}
            </h1>
            <!-- 标题后缀（如 Badge），通过 slot 传入 -->
            <slot name="title-after"></slot>
          </div>
          <p v-if="subtitle" class="text-sm text-gray-400 mt-0.5">
            {{ subtitle }}
          </p>
        </div>
      </div>

      <!-- 右侧操作按钮区 -->
      <div v-if="$slots.actions" class="flex items-center gap-2 flex-shrink-0">
        <slot name="actions"></slot>
      </div>
    </div>
  </div>
</template>
