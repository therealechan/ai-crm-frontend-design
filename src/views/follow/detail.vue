<script lang="ts" setup>
import type { FollowRecordListItem } from '@/types/follow';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();

const recordId = route.params.id as string;

// ==================== 状态 ====================

const pageLoading = ref(true);
const record = ref<FollowRecordListItem | null>(null);

// ==================== 加载数据 ====================

onMounted(async () => {
  pageLoading.value = true;
  await new Promise(r => setTimeout(r, 400));

  const stateRecord = history.state?.record as FollowRecordListItem | undefined;

  if (stateRecord) {
    record.value = stateRecord;
  } else {
    record.value = {
      id: Number(recordId),
      follow_time: '2026-03-05 14:30',
      customer_id: 2,
      customer_name: '王先生',
      sales_name: '李丽',
      follow_method: '到店沟通',
      follow_summary: '客户确认方案，签订合同，支付定金5万元',
      follow_content:
        '客户来店确认最终方案，经过约1小时沟通，客户对整体设计方案表示满意，当场签订合同并支付定金5万元。下次安排上门量尺。',
      next_plan: '2026-03-10 上门量尺',
      created_at: '2026-03-05',
      updated_at: '2026-03-05',
    };
  }

  pageLoading.value = false;
});
</script>

<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <!-- 页头导航 -->
    <CustomerPageNav
      :crumbs="[{ label: '客户管理', onClick: () => router.push({ name: 'customer', query: { tab: 'follow' } }) }]"
      current="跟进记录详情"
      :title="record ? `跟进记录 #${record.id}` : '跟进记录详情'"
      subtitle="查看本次跟进的完整信息"
      @back="router.push({ name: 'customer', query: { tab: 'follow' } })"
    >
      <template v-if="record" #actions>
        <UiAppButton
          variant="default"
          @click="router.push({ name: 'customerDetail', params: { id: record.customer_id } })"
        >
          <i class="fa fa-user-o mr-1.5"></i>
          查看客户档案
        </UiAppButton>
        <UiAppButton
          variant="default"
          @click="router.push({ name: 'followEdit', params: { id: record.id }, state: { record } as any })"
        >
          <i class="fa fa-pencil mr-1.5"></i>
          编辑记录
        </UiAppButton>
        <UiAppButton
          variant="primary"
          @click="router.push({
            name: 'followCreate',
            query: { customerId: record.customer_id, customerName: record.customer_name },
          })"
        >
          <i class="fa fa-plus mr-1.5"></i>
          继续跟进此客户
        </UiAppButton>
      </template>
    </CustomerPageNav>

    <!-- 加载中 -->
    <div v-if="pageLoading" class="flex items-center justify-center py-40">
      <UiAppLoading :loading="true" />
    </div>

    <!-- 详情内容：左主内容 + 右侧边栏 -->
    <template v-else-if="record">
      <div class="flex gap-5 items-start">
        <!-- 左侧主内容区 -->
        <div class="flex-1 min-w-0 space-y-5">
          <!-- 基本信息 -->
          <CustomerSectionCard title="基本信息" color="primary">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div
                v-for="item in [
                  { label: '跟进时间', value: record.follow_time },
                  { label: '跟进方式', value: record.follow_method },
                  { label: '客户', value: record.customer_name, isCustomer: true },
                  { label: '跟进人', value: record.sales_name },
                ]"
                :key="item.label"
                class="bg-gray-50 rounded-lg px-3 py-2.5"
              >
                <p class="text-xs text-gray-400 mb-0.5">
                  {{ item.label }}
                </p>
                <button
                  v-if="item.isCustomer"
                  class="text-sm font-medium text-primary hover:underline cursor-pointer"
                  @click="router.push({ name: 'customerDetail', params: { id: record!.customer_id } })"
                >
                  {{ item.value }}
                </button>
                <p v-else class="text-sm font-medium text-gray-800 truncate">
                  {{ item.value }}
                </p>
              </div>
            </div>
          </CustomerSectionCard>

          <!-- 完整跟进内容 -->
          <CustomerSectionCard title="跟进内容" color="success">
            <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50 rounded-xl p-4 min-h-32">
              {{ record.follow_content }}
            </p>
          </CustomerSectionCard>
        </div>

        <!-- 右侧边栏 -->
        <div class="w-72 flex-shrink-0 space-y-5">
          <!-- 下次跟进计划 -->
          <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 class="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-4">
              <span class="w-1 h-4 rounded-full bg-warning inline-block"></span>
              下次跟进计划
            </h3>
            <div v-if="record.next_plan">
              <p class="text-sm text-gray-700 bg-warning/5 border border-warning/20 rounded-xl p-3 leading-relaxed">
                {{ record.next_plan }}
              </p>
            </div>
            <p v-else class="text-sm text-gray-400">
              未设置下次跟进计划
            </p>
          </div>

          <!-- 快捷操作 -->
          <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 class="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-4">
              <span class="w-1 h-4 rounded-full bg-primary inline-block"></span>
              快捷操作
            </h3>
            <div class="space-y-2">
              <UiAppButton
                variant="primary"
                class="w-full"
                @click="router.push({
                  name: 'followCreate',
                  query: { customerId: record.customer_id, customerName: record.customer_name },
                })"
              >
                <i class="fa fa-plus mr-1.5"></i>
                继续跟进此客户
              </UiAppButton>
              <UiAppButton
                variant="default"
                class="w-full"
                @click="router.push({ name: 'followEdit', params: { id: record.id }, state: { record } as any })"
              >
                <i class="fa fa-pencil mr-1.5"></i>
                编辑此记录
              </UiAppButton>
              <UiAppButton
                variant="default"
                class="w-full"
                @click="router.push({ name: 'customerDetail', params: { id: record.customer_id } })"
              >
                <i class="fa fa-user-o mr-1.5"></i>
                查看客户档案
              </UiAppButton>
              <UiAppButton
                variant="default"
                class="w-full"
                @click="router.push({ name: 'customer', query: { tab: 'follow' } })"
              >
                <i class="fa fa-list mr-1.5"></i>
                返回跟进列表
              </UiAppButton>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
