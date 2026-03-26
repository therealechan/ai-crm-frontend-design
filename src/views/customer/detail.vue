<script lang="ts" setup>
import type { TimelineRecord } from '@/components/business/Timeline.vue';
import type {
  CustomerDetail,
  CustomerListItem,
  CustomerStatus,
  FollowRecord,
  StatusChangeLog,
} from '@/types/customer';
import type { UserRole } from '@/utils/customer-status';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { CUSTOMER_STATUS_CONFIG } from '@/types/customer';
import { canChangeStatus, getAllowedTargetStatuses, isReasonRequired } from '@/utils/customer-status';

// ==================== 模拟数据 ====================
const mockFollowRecords: FollowRecord[] = [
  { id: 1, time: '2026-03-05 14:30', person: '张小明', method: '微信', content: '给客户发送同户型案例，客户对方案比较满意，邀约周末到店看实物效果。客户表示这周末有时间，下周一可以来店里看看。', status_change: { from: '意向', to: '高意向', trigger_type: '跟进记录联动' }, next_follow_time: '2026-03-08', next_plan: '跟进到店情况，推进报价' },
  { id: 2, time: '2026-03-02 10:20', person: '张小明', method: '电话', content: '电话回访，了解装修进度，客户说水电已经完工，下周开始泥瓦施工。预计2个月后开始主材采购。', next_follow_time: '2026-03-05', next_plan: '微信推送案例图片' },
  { id: 3, time: '2026-02-20 16:00', person: '张小明', method: '到店沟通', content: '客户首次到店，介绍了全屋定制方案，客户比较感兴趣，要求提供几个参考案例。', status_change: { from: '潜客', to: '意向', trigger_type: '手动修改' } },
];

const mockStatusChangeLogs: StatusChangeLog[] = [
  { id: 3, changed_at: '2026-03-05 14:30', operator_name: '张小明', operator_role: '销售顾问', from_status: '意向', to_status: '高意向', trigger_type: '跟进记录联动' },
  { id: 2, changed_at: '2026-03-02 10:00', operator_name: '张小明', operator_role: '销售顾问', from_status: '潜客', to_status: '意向', trigger_type: '跟进记录联动' },
  { id: 1, changed_at: '2026-02-01 09:00', operator_name: '张小明', operator_role: '销售顾问', from_status: '潜客', to_status: '潜客', trigger_type: '系统自动触发' },
];

const route = useRoute();
const router = useRouter();

const customerId = route.params.id as string;

// ==================== 当前登录角色（模拟，实际应从 auth store 获取） ====================
const currentUserRole = ref<UserRole>('销售顾问');

// ==================== 状态 ====================
const pageLoading = ref(true);
const customerDetail = ref<CustomerDetail | null>(null);

// ==================== 状态变更弹窗 ====================
const showStatusModal = ref(false);
const statusChangeTarget = ref<CustomerStatus | ''>('');
const statusChangeReason = ref('');
const statusChangeLoading = ref(false);
const statusChangeError = ref('');

// ==================== 加载详情 ====================
onMounted(async () => {
  pageLoading.value = true;
  await new Promise(r => setTimeout(r, 600));

  const base: Partial<CustomerListItem> = history.state?.customer ?? {};

  customerDetail.value = {
    id: Number(customerId),
    customer_name: base.customer_name ?? '李姐',
    customer_phone: base.customer_phone ?? '138****1234',
    customer_phone_full: (base.customer_phone ?? '138****1234').replace(/\*{4}/, '8888'),
    community_name: base.community_name ?? '崂山花园',
    decoration_stage: base.decoration_stage ?? '水电',
    budget_range: base.budget_range ?? '20-25万',
    sales_name: base.sales_name ?? '张小明',
    sales_id: base.sales_id ?? 1,
    store_name: base.store_name ?? '崂山旗舰店',
    store_id: base.store_id ?? 1,
    customer_status: (base.customer_status ?? '高意向') as CustomerStatus,
    last_follow_time: base.last_follow_time ?? '2026-03-05',
    created_at: base.created_at ?? '2026-02-01',
    updated_at: base.updated_at ?? '2026-03-05',
    gender: '女',
    age: 38,
    house_area: 120,
    intent_categories: ['全屋定制', '衣柜'],
    move_in_date: '2026-06-01',
    follow_records: mockFollowRecords,
    status_change_logs: mockStatusChangeLogs,
    quotations: [
      { id: 1, quotation_no: 'BJ20260306001', total_amount: 228600, status: '已成交', created_at: '2026-03-06' },
    ],
    orders: [],
  };

  pageLoading.value = false;
});

// ==================== 状态机：状态变更逻辑 ====================

/**
 * 当前客户状态下可以选择的合法目标状态列表
 * 就像路口的指示牌，只显示"此路可通"的方向
 */
const allowedStatusOptions = computed(() => {
  if (!customerDetail.value) { return []; }
  return getAllowedTargetStatuses(customerDetail.value.customer_status, currentUserRole.value)
    .map(status => ({
      label: status,
      value: status,
      type: CUSTOMER_STATUS_CONFIG[status]?.type ?? 'default',
    }));
});

/** 此次状态变更是否需要填写原因 */
const statusChangeNeedReason = computed(() => {
  if (!customerDetail.value || !statusChangeTarget.value) { return false; }
  return isReasonRequired(customerDetail.value.customer_status, statusChangeTarget.value as CustomerStatus);
});

/** 打开状态变更弹窗 */
function openStatusModal() {
  statusChangeTarget.value = '';
  statusChangeReason.value = '';
  statusChangeError.value = '';
  showStatusModal.value = true;
}

/** 提交状态变更 */
async function handleStatusChange() {
  if (!customerDetail.value || !statusChangeTarget.value) {
    statusChangeError.value = '请选择目标状态';
    return;
  }

  const check = canChangeStatus(
    customerDetail.value.customer_status,
    statusChangeTarget.value as CustomerStatus,
    currentUserRole.value,
  );

  if (!check.allowed) {
    statusChangeError.value = check.message ?? '该状态变更不被允许';
    return;
  }

  if (statusChangeNeedReason.value && !statusChangeReason.value.trim()) {
    statusChangeError.value = '状态降级或回退时，请填写变更原因';
    return;
  }

  statusChangeLoading.value = true;
  await new Promise(r => setTimeout(r, 700));

  // 更新本地数据（实际应调用接口 PUT /app_api/v1/customers/:id/status）
  const newLog: StatusChangeLog = {
    id: Date.now(),
    changed_at: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
    operator_name: '当前用户',
    operator_role: currentUserRole.value,
    from_status: customerDetail.value.customer_status,
    to_status: statusChangeTarget.value as CustomerStatus,
    reason: statusChangeReason.value || undefined,
    trigger_type: '手动修改',
  };
  customerDetail.value.status_change_logs.unshift(newLog);
  customerDetail.value.customer_status = statusChangeTarget.value as CustomerStatus;

  statusChangeLoading.value = false;
  showStatusModal.value = false;
}

/** 跳转到跟进页面 */
function goToFollowCreate() {
  router.push({
    name: 'followCreate',
    query: { customerId: customerDetail.value?.id, customerName: customerDetail.value?.customer_name },
  });
}

// ==================== Timeline 格式转换 ====================
const timelineRecords = computed<TimelineRecord[]>(() => {
  if (!customerDetail.value) { return []; }
  return customerDetail.value.follow_records.map(r => ({
    id: r.id,
    time: r.time,
    person: r.person,
    method: r.method,
    content: r.content,
    statusChange: r.status_change
      ? { from: r.status_change.from, to: r.status_change.to }
      : undefined,
    nextPlan: r.next_plan,
    nextFollowTime: r.next_follow_time,
  }));
});

function getStatusType(status: CustomerStatus) {
  return CUSTOMER_STATUS_CONFIG[status]?.type ?? 'default';
}

function goEdit() {
  if (!customerDetail.value) { return; }
  router.push({
    name: 'customerEdit',
    params: { id: customerId },
    state: { customer: customerDetail.value } as any,
  });
}
</script>

<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <!-- 加载中 -->
    <div v-if="pageLoading" class="flex items-center justify-center py-40">
      <UiAppLoading :loading="true" />
    </div>

    <template v-else-if="customerDetail">
      <!-- 页头导航 -->
      <CustomerPageNav
        :crumbs="[{ label: '客户管理', onClick: () => router.push({ name: 'customer' }) }]"
        current="客户档案"
        :title="customerDetail.customer_name"
        :subtitle="`${customerDetail.store_name} · 归属销售：${customerDetail.sales_name} · 最近跟进：${customerDetail.last_follow_time || '暂无'}`"
        @back="router.back()"
      >
        <template #title-after>
          <UiAppBadge :type="getStatusType(customerDetail.customer_status)">
            {{ customerDetail.customer_status }}
          </UiAppBadge>
        </template>
        <template #actions>
          <UiAppButton
            v-if="allowedStatusOptions.length > 0"
            variant="default"
            @click="openStatusModal"
          >
            <i class="fa fa-exchange mr-1.5"></i>
            变更状态
          </UiAppButton>
          <UiAppButton
            v-if="customerDetail.customer_status !== '已成交'"
            variant="warning"
            @click="goToFollowCreate"
          >
            <i class="fa fa-headphones mr-1.5"></i>
            新增跟进
          </UiAppButton>
          <UiAppButton variant="default" @click="goEdit">
            <i class="fa fa-pencil mr-1.5"></i>
            编辑信息
          </UiAppButton>
        </template>
      </CustomerPageNav>

      <!-- 主内容：左侧信息 + 右侧跟进记录 -->
      <div class="flex gap-6 items-start">
        <!-- 左侧 -->
        <div class="flex-1 min-w-0 space-y-5">
          <!-- 基础信息 -->
          <CustomerSectionCard title="基础信息" color="primary">
            <div class="grid grid-cols-3 gap-3">
              <div
                v-for="item in [
                  { label: '客户姓名', value: customerDetail.customer_name },
                  { label: '手机号', value: customerDetail.customer_phone_full },
                  { label: '性别', value: customerDetail.gender || '—' },
                  { label: '年龄', value: customerDetail.age ? `${customerDetail.age} 岁` : '—' },
                  { label: '归属销售', value: customerDetail.sales_name },
                  { label: '所属门店', value: customerDetail.store_name },
                  { label: '创建时间', value: customerDetail.created_at },
                  { label: '最近更新', value: customerDetail.updated_at },
                ]"
                :key="item.label"
                class="bg-gray-50 rounded-lg px-3 py-2.5"
              >
                <p class="text-xs text-gray-400 mb-0.5">
                  {{ item.label }}
                </p>
                <p class="text-sm font-medium text-gray-800 truncate">
                  {{ item.value }}
                </p>
              </div>
            </div>
          </CustomerSectionCard>

          <!-- 需求画像 -->
          <CustomerSectionCard title="需求画像" color="warning">
            <div class="grid grid-cols-3 gap-3">
              <div class="bg-gray-50 rounded-lg px-3 py-2.5">
                <p class="text-xs text-gray-400 mb-0.5">
                  装修进度
                </p>
                <p class="text-sm font-medium text-gray-800">
                  {{ customerDetail.decoration_stage || '—' }}
                </p>
              </div>
              <div class="bg-gray-50 rounded-lg px-3 py-2.5">
                <p class="text-xs text-gray-400 mb-0.5">
                  预算范围
                </p>
                <p class="text-sm font-medium text-gray-800">
                  {{ customerDetail.budget_range || '—' }}
                </p>
              </div>
              <div class="bg-gray-50 rounded-lg px-3 py-2.5">
                <p class="text-xs text-gray-400 mb-0.5">
                  房屋面积
                </p>
                <p class="text-sm font-medium text-gray-800">
                  {{ customerDetail.house_area ? `${customerDetail.house_area} ㎡` : '—' }}
                </p>
              </div>
              <div class="bg-gray-50 rounded-lg px-3 py-2.5">
                <p class="text-xs text-gray-400 mb-0.5">
                  所在小区
                </p>
                <p class="text-sm font-medium text-gray-800">
                  {{ customerDetail.community_name || '—' }}
                </p>
              </div>
              <div class="bg-gray-50 rounded-lg px-3 py-2.5">
                <p class="text-xs text-gray-400 mb-0.5">
                  入住时间
                </p>
                <p class="text-sm font-medium text-gray-800">
                  {{ customerDetail.move_in_date || '—' }}
                </p>
              </div>
              <div class="bg-gray-50 rounded-lg px-3 py-2.5">
                <p class="text-xs text-gray-400 mb-1">
                  意向品类
                </p>
                <div class="flex flex-wrap gap-1">
                  <template v-if="customerDetail.intent_categories?.length">
                    <span
                      v-for="cat in customerDetail.intent_categories"
                      :key="cat"
                      class="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs"
                    >
                      {{ cat }}
                    </span>
                  </template>
                  <span v-else class="text-sm text-gray-400">—</span>
                </div>
              </div>
            </div>
          </CustomerSectionCard>

          <!-- 状态变更日志 -->
          <CustomerSectionCard
            v-if="customerDetail.status_change_logs?.length"
            title="状态变更历史"
            color="primary"
          >
            <div class="space-y-2">
              <div
                v-for="log in customerDetail.status_change_logs"
                :key="log.id"
                class="flex items-start gap-3 px-3 py-2.5 bg-gray-50 rounded-lg"
              >
                <!-- 时间线圆点 -->
                <div class="flex-shrink-0 mt-1 w-2 h-2 rounded-full bg-gray-300"></div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <!-- 变更前后状态 -->
                    <UiAppBadge :type="CUSTOMER_STATUS_CONFIG[log.from_status]?.type ?? 'default'" class="text-xs">
                      {{ log.from_status }}
                    </UiAppBadge>
                    <i class="fa fa-long-arrow-right text-gray-400 text-xs"></i>
                    <UiAppBadge :type="CUSTOMER_STATUS_CONFIG[log.to_status]?.type ?? 'default'" class="text-xs">
                      {{ log.to_status }}
                    </UiAppBadge>
                    <!-- 触发来源标签 -->
                    <span
                      class="px-1.5 py-0.5 text-xs rounded"
                      :class="{
                        'bg-blue-50 text-blue-500': log.trigger_type === '跟进记录联动',
                        'bg-orange-50 text-orange-500': log.trigger_type === '系统自动触发',
                        'bg-gray-100 text-gray-500': log.trigger_type === '手动修改',
                      }"
                    >
                      {{ log.trigger_type }}
                    </span>
                  </div>
                  <div class="flex items-center gap-2 mt-1 text-xs text-gray-400">
                    <span>{{ log.changed_at }}</span>
                    <span>{{ log.operator_name }}（{{ log.operator_role }}）</span>
                  </div>
                  <p v-if="log.reason" class="mt-1 text-xs text-gray-500 italic">
                    原因：{{ log.reason }}
                  </p>
                </div>
              </div>
            </div>
          </CustomerSectionCard>

          <!-- 报价单 -->
          <CustomerSectionCard v-if="customerDetail.quotations?.length" title="报价单" color="purple">
            <div class="space-y-2">
              <div
                v-for="q in customerDetail.quotations"
                :key="q.id"
                class="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-primary/30 transition-colors cursor-pointer"
              >
                <div>
                  <p class="text-sm font-medium text-gray-800">
                    {{ q.quotation_no }}
                  </p>
                  <p class="text-xs text-gray-400 mt-0.5">
                    {{ q.created_at }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-semibold text-gray-800">
                    ¥ {{ q.total_amount.toLocaleString() }}
                  </p>
                  <UiAppBadge type="success" class="mt-0.5">
                    {{ q.status }}
                  </UiAppBadge>
                </div>
              </div>
            </div>
          </CustomerSectionCard>
        </div>

        <!-- 右侧：跟进记录 -->
        <div class="w-96 flex-shrink-0 sticky top-6">
          <CustomerSectionCard title="跟进记录" color="success">
            <template #header-right>
              <div class="flex items-center gap-2">
                <span class="text-xs text-gray-400">共 {{ timelineRecords.length }} 条</span>
                <UiAppButton
                  v-if="customerDetail.customer_status !== '已成交'"
                  size="sm"
                  variant="outline"
                  @click="goToFollowCreate"
                >
                  <i class="fa fa-plus mr-1"></i>
                  新增
                </UiAppButton>
              </div>
            </template>
            <BusinessTimeline :records="timelineRecords" />
          </CustomerSectionCard>
        </div>
      </div>
    </template>

    <!-- 404 兜底 -->
    <div v-else class="flex flex-col items-center justify-center py-40 text-gray-400">
      <i class="fa fa-user-times text-5xl mb-4"></i>
      <p class="text-base font-medium">
        未找到该客户档案
      </p>
      <UiAppButton class="mt-4" variant="default" @click="router.push({ name: 'customer' })">
        返回客户列表
      </UiAppButton>
    </div>

    <!-- 状态变更弹窗 -->
    <UiAppModal
      v-model="showStatusModal"
      title="变更客户状态"
      width="480px"
      confirm-text="确认变更"
      :confirm-loading="statusChangeLoading"
      @confirm="handleStatusChange"
    >
      <div class="space-y-4 py-1">
        <!-- 当前状态提示 -->
        <div class="flex items-center gap-2 text-sm text-gray-500">
          <span>当前状态：</span>
          <UiAppBadge :type="getStatusType(customerDetail?.customer_status ?? '潜客')">
            {{ customerDetail?.customer_status }}
          </UiAppBadge>
        </div>

        <!-- 目标状态选择 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">选择目标状态</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="opt in allowedStatusOptions"
              :key="opt.value"
              class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer flex items-center gap-1"
              :class="[
                statusChangeTarget === opt.value
                  ? 'bg-primary border-primary text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-primary hover:text-primary',
              ]"
              @click="statusChangeTarget = opt.value; statusChangeError = ''"
            >
              <i
                v-if="customerDetail && isReasonRequired(customerDetail.customer_status, opt.value as CustomerStatus)"
                class="fa fa-arrow-down text-warning"
              ></i>
              {{ opt.label }}
            </button>
          </div>
          <p v-if="statusChangeError" class="mt-1.5 text-xs text-danger">
            {{ statusChangeError }}
          </p>
        </div>

        <!-- 降级/回退时强制填写原因 -->
        <Transition name="fade-slide">
          <div v-if="statusChangeNeedReason">
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              变更原因 <span class="text-danger">*</span>
              <span class="text-xs font-normal text-gray-400 ml-1">（降级时必填）</span>
            </label>
            <input
              v-model="statusChangeReason"
              type="text"
              placeholder="例如：客户暂缓装修计划，资金原因"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </Transition>

        <p class="text-xs text-gray-400">
          <i class="fa fa-info-circle mr-1"></i>
          状态变更将自动记录操作日志，可在「状态变更历史」中查看。
          带 <i class="fa fa-arrow-down text-warning mx-0.5"></i> 图标的为降级操作，需填写原因。
        </p>
      </div>
    </UiAppModal>
  </div>
</template>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
