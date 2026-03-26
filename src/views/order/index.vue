<script lang="ts" setup>
import type { TabItem } from '@/components/ui/AppTabs.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const tabs: TabItem[] = [
  { key: 'products', label: '产品库管理' },
  { key: 'quotes', label: '报价单管理' },
  { key: 'orders', label: '订单管理' },
];
const activeTab = ref('products');

// 通过 ref 拿到子组件实例，调用其暴露的打开弹窗方法
const productsTabRef = ref<InstanceType<typeof import('@/components/order/ProductsTab.vue').default> | null>(null);
const ordersTabRef = ref<InstanceType<typeof import('@/components/order/OrdersTab.vue').default> | null>(null);
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <!-- 页面标题栏 -->
    <BusinessPageHeader title="产品与订单管理" subtitle="管理产品库、生成报价单、跟踪订单状态">
      <template #actions>
        <template v-if="activeTab === 'products'">
          <UiAppButton variant="default" size="sm" @click="productsTabRef?.openImport()">
            <i class="fa fa-upload mr-1"></i>导入产品
          </UiAppButton>
          <UiAppButton variant="primary" size="sm" @click="productsTabRef?.openCreate()">
            <i class="fa fa-plus mr-1"></i>新增产品
          </UiAppButton>
        </template>
        <template v-else-if="activeTab === 'quotes'">
          <UiAppButton variant="default" size="sm">
            <i class="fa fa-download mr-1"></i>批量导出
          </UiAppButton>
          <UiAppButton variant="primary" size="sm" @click="router.push({ name: 'quoteCreate' })">
            <i class="fa fa-plus mr-1"></i>生成报价单
          </UiAppButton>
        </template>
        <template v-else-if="activeTab === 'orders'">
          <UiAppButton variant="default" size="sm" @click="ordersTabRef?.openImport()">
            <i class="fa fa-upload mr-1"></i>导入订单
          </UiAppButton>
          <UiAppButton variant="primary" size="sm" @click="ordersTabRef?.openCreate()">
            <i class="fa fa-plus mr-1"></i>生成订单
          </UiAppButton>
        </template>
      </template>
    </BusinessPageHeader>

    <div class="p-6">
      <!-- Tab 切换 -->
      <div class="bg-white rounded-xl shadow-sm mb-4 px-6">
        <UiAppTabs v-model="activeTab" :tabs="tabs" />
      </div>

      <!-- Tab 内容 -->
      <OrderProductsTab v-if="activeTab === 'products'" ref="productsTabRef" />
      <OrderQuotesTab v-else-if="activeTab === 'quotes'" />
      <OrderOrdersTab v-else-if="activeTab === 'orders'" ref="ordersTabRef" />
    </div>
  </div>
</template>
