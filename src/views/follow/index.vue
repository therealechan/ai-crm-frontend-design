<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { CustomerStatus } from '@/types/customer';
import type {
  FollowRecordListItem,
  PendingFollowCustomer,
} from '@/types/follow';
import dayjs from 'dayjs';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { CUSTOMER_STATUS_CONFIG } from '@/types/customer';
import { FOLLOW_STATUS_OPTIONS, SALES_OPTIONS } from '@/types/follow';

const router = useRouter();

// ==================== 模拟数据 ====================

const mockPendingCustomers: PendingFollowCustomer[] = [
  {
    id: 1,
    customer_name: '李姐',
    customer_phone: '138****1234',
    community_name: '崂山花园',
    house_area: 120,
    budget_range: '20-25万',
    decoration_stage: '水电完工',
    sales_name: '张小明',
    sales_id: 1,
    customer_status: '高意向',
    is_loss_warning: false,
    last_follow_time: '2026-03-05',
    next_follow_time: dayjs().format('YYYY-MM-DD'),
    created_at: '2026-02-01',
    updated_at: '2026-03-05',
  },
  {
    id: 3,
    customer_name: '张女士',
    customer_phone: '136****9012',
    community_name: '市北新都心',
    house_area: 95,
    budget_range: '15-20万',
    decoration_stage: '木工阶段',
    sales_name: '赵倩',
    sales_id: 3,
    customer_status: '已报价',
    is_loss_warning: false,
    last_follow_time: '2026-03-03',
    next_follow_time: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    created_at: '2026-01-20',
    updated_at: '2026-03-03',
  },
  {
    id: 4,
    customer_name: '刘先生',
    customer_phone: '139****3456',
    community_name: '城阳万象汇',
    house_area: 140,
    budget_range: '30-35万',
    decoration_stage: '毛坯',
    sales_name: '刘阳',
    sales_id: 4,
    customer_status: '意向',
    is_loss_warning: true,
    last_follow_time: '2026-02-28',
    next_follow_time: dayjs().subtract(3, 'day').format('YYYY-MM-DD'),
    created_at: '2026-02-10',
    updated_at: '2026-02-28',
  },
  {
    id: 5,
    customer_name: '陈阿姨',
    customer_phone: '137****7890',
    community_name: '李沧万科里',
    house_area: 88,
    budget_range: '10-15万',
    decoration_stage: '泥瓦阶段',
    sales_name: '张小明',
    sales_id: 1,
    customer_status: '已邀约',
    is_loss_warning: false,
    last_follow_time: '2026-03-06',
    next_follow_time: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    created_at: '2026-02-20',
    updated_at: '2026-03-06',
  },
];

const mockFollowRecords: FollowRecordListItem[] = [
  {
    id: 101,
    follow_time: '2026-03-05 14:30',
    customer_id: 2,
    customer_name: '王先生',
    sales_name: '李丽',
    follow_method: '到店沟通',
    follow_summary: '客户确认方案，签订合同，支付定金5万元',
    follow_content: '客户来店确认最终方案，经过约1小时沟通，客户对整体设计方案表示满意，当场签订合同并支付定金5万元。下次安排上门量尺。',
    next_plan: '2026-03-10 上门量尺',
    created_at: '2026-03-05',
    updated_at: '2026-03-05',
  },
  {
    id: 102,
    follow_time: '2026-03-04 10:20',
    customer_id: 1,
    customer_name: '李姐',
    sales_name: '张小明',
    follow_method: '微信',
    follow_summary: '给客户发送同户型案例，客户对方案比较满意，邀约周末到店体验展厅效果',
    follow_content: '给客户发送了3个同户型案例图，客户对其中2个方案表示很感兴趣，尤其喜欢现代简约风格的方案。沟通中客户提到正在考虑品牌选择，已邀约本周六下午来店体验。',
    next_plan: '2026-03-06 电话确认到店时间',
    created_at: '2026-03-04',
    updated_at: '2026-03-04',
  },
  {
    id: 103,
    follow_time: '2026-03-03 16:45',
    customer_id: 3,
    customer_name: '张女士',
    sales_name: '赵倩',
    follow_method: '电话',
    follow_summary: '电话沟通报价单明细，客户对主材价格存在疑虑，需要提供比价方案',
    follow_content: '电话沟通约15分钟，客户对之前发送的报价单中主材部分有疑问，认为价格偏高。承诺明天提供详细的产品对比资料和品牌背书说明。',
    next_plan: '2026-03-05 发送比价资料',
    created_at: '2026-03-03',
    updated_at: '2026-03-03',
  },
  {
    id: 104,
    follow_time: '2026-03-02 09:00',
    customer_id: 6,
    customer_name: '赵总',
    sales_name: '李丽',
    follow_method: '上门拜访',
    follow_summary: '上门实地测量，确认户型图，客户对设计师专业度非常认可',
    follow_content: '带设计师上门实地测量，历时约2小时完成全屋测量并拍照记录。客户家为滨海豪苑大平层，需求高端定制。设计师当场给出初步设计思路，客户非常认可，表示会在本月内做出品牌选择。',
    next_plan: '2026-03-09 出具初步设计方案',
    created_at: '2026-03-02',
    updated_at: '2026-03-02',
  },
];

// ==================== 状态 ====================

/** 筛选条件 */
const filterValues = reactive({
  startDate: '',
  endDate: '',
  salesId: '' as number | '',
  status: '' as CustomerStatus | '',
  keyword: '',
});

/** 待跟进列表 */
const pendingCustomers = ref<PendingFollowCustomer[]>([...mockPendingCustomers]);
const pendingLoading = ref(false);

/** 跟进记录列表 */
const followRecords = ref<FollowRecordListItem[]>([...mockFollowRecords]);
const recordsLoading = ref(false);
const recordsTotal = ref(156);
const recordsCurrentPage = ref(1);
const recordsPageSize = ref(10);

// ==================== AI 建议弹窗（由 FollowAISuggestionModal 组件处理） ====================

const showAIModal = ref(false);
/** 当前触发 AI 建议的客户 */
const aiTargetCustomer = ref<PendingFollowCustomer | null>(null);

function openAISuggestion(customer: PendingFollowCustomer) {
  aiTargetCustomer.value = customer;
  showAIModal.value = true;
}

/** AI 弹窗 goCreate 事件：跳转新增跟进页 */
function handleAIGoCreate() {
  if (!aiTargetCustomer.value) { return; }
  goToFollowCreate(aiTargetCustomer.value);
}

// ==================== 跳转：新增跟进记录页 ====================

function goToFollowCreate(customer: PendingFollowCustomer) {
  router.push({
    name: 'followCreate',
    query: { customerId: customer.id, customerName: customer.customer_name },
  });
}

// ==================== 跳转：跟进记录详情页 ====================

function goToRecordDetail(record: FollowRecordListItem) {
  router.push({
    name: 'followDetail',
    params: { id: record.id },
    state: { record } as any,
  });
}

// ==================== 跳转：编辑跟进记录 ====================

function goToRecordEdit(record: FollowRecordListItem) {
  router.push({
    name: 'followEdit',
    params: { id: record.id },
    state: { record } as any,
  });
}

// ==================== 筛选操作 ====================

function handleSearch() {
  pendingLoading.value = true;
  recordsLoading.value = true;
  setTimeout(() => {
    pendingLoading.value = false;
    recordsLoading.value = false;
  }, 600);
}

function handleReset() {
  filterValues.startDate = '';
  filterValues.endDate = '';
  filterValues.salesId = '';
  filterValues.status = '';
  filterValues.keyword = '';
  handleSearch();
}

function handleRecordsPageChange(page: number, size: number) {
  recordsCurrentPage.value = page;
  recordsPageSize.value = size;
  recordsLoading.value = true;
  setTimeout(() => { recordsLoading.value = false; }, 500);
}

// ==================== 工具函数 ====================

/** 拼接客户画像一行展示 */
function getProfileText(c: PendingFollowCustomer): string {
  const parts: string[] = [];
  if (c.community_name) { parts.push(c.community_name); }
  if (c.house_area) { parts.push(`${c.house_area}㎡`); }
  if (c.budget_range) { parts.push(`预算${c.budget_range}`); }
  if (c.decoration_stage) { parts.push(c.decoration_stage); }
  return parts.join(' · ');
}

/** 获取客户状态对应的 Badge 类型 */
function getStatusType(status: CustomerStatus) {
  return CUSTOMER_STATUS_CONFIG[status]?.type ?? 'default';
}

/** 跟进内容摘要截断 */
function truncateSummary(text: string, len: number = 40): string {
  return text.length > len ? `${text.slice(0, len)}...` : text;
}

// ==================== 表格列配置 ====================

const pendingColumns: TableColumn[] = [
  { key: 'customer_name', title: '客户姓名', width: '90px' },
  { key: 'customer_phone', title: '手机号', width: '120px' },
  { key: 'profile', title: '客户画像' },
  { key: 'sales_name', title: '归属销售', width: '80px' },
  { key: 'customer_status', title: '客户状态', width: '110px' },
  { key: 'last_follow_time', title: '上次跟进时间', width: '120px' },
  { key: 'next_follow_time', title: '下次跟进时间', width: '120px' },
  { key: 'actions', title: '操作', width: '180px', fixed: 'right' },
];

const recordsColumns: TableColumn[] = [
  { key: 'follow_time', title: '跟进时间', width: '150px' },
  { key: 'customer_name', title: '客户姓名', width: '90px' },
  { key: 'sales_name', title: '跟进人', width: '80px' },
  { key: 'follow_method', title: '跟进方式', width: '90px' },
  { key: 'follow_summary', title: '跟进内容摘要' },
  { key: 'next_plan', title: '下次跟进计划', width: '160px' },
  { key: 'actions', title: '操作', width: '140px', fixed: 'right' },
];
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- 页面标题栏 -->
    <BusinessPageHeader title="客户智能跟进" subtitle="AI 自动分析跟进时机，及时提醒待跟进客户，减少流失">
      <template #actions>
        <UiAppButton variant="default" @click="router.push('/knowledge')">
          <i class="fa fa-book mr-1.5"></i>
          话术库
        </UiAppButton>
        <UiAppButton variant="default" @click="router.push('/knowledge')">
          <i class="fa fa-database mr-1.5"></i>
          知识库
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- ==================== 筛选区域 ==================== -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <!-- 跟进时间 -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">跟进时间（下次）</label>
          <div class="flex items-center gap-1.5">
            <input
              v-model="filterValues.startDate"
              type="date"
              class="flex-1 min-w-0 h-8 px-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
            <span class="text-gray-400 text-xs flex-shrink-0">至</span>
            <input
              v-model="filterValues.endDate"
              type="date"
              class="flex-1 min-w-0 h-8 px-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>

        <!-- 归属销售 -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">归属销售</label>
          <select
            v-model="filterValues.salesId"
            class="w-full h-8 px-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer bg-white"
          >
            <option value="">
              全部销售
            </option>
            <option v-for="s in SALES_OPTIONS" :key="s.value" :value="s.value">
              {{ s.label }}
            </option>
          </select>
        </div>

        <!-- 客户状态 -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">客户状态</label>
          <select
            v-model="filterValues.status"
            class="w-full h-8 px-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer bg-white"
          >
            <option value="">
              全部状态
            </option>
            <option v-for="opt in FOLLOW_STATUS_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>

        <!-- 关键词搜索 -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">关键词搜索</label>
          <div class="relative">
            <i class="fa fa-search absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-300 text-xs"></i>
            <input
              v-model="filterValues.keyword"
              type="text"
              placeholder="客户姓名 / 手机号"
              class="w-full h-8 pl-7 pr-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="flex items-center gap-2 flex-wrap">
        <UiAppButton size="sm" variant="primary" @click="handleSearch">
          <i class="fa fa-search mr-1"></i>筛选
        </UiAppButton>
        <UiAppButton size="sm" variant="default" @click="handleReset">
          <i class="fa fa-refresh mr-1"></i>重置
        </UiAppButton>
      </div>
    </div>

    <!-- ==================== 待跟进客户列表 ==================== -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm mb-5">
      <!-- 列表标题 -->
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
        <div class="flex items-center gap-2">
          <span class="w-1 h-4 rounded-full bg-primary inline-block"></span>
          <h3 class="font-semibold text-gray-700">
            待跟进客户
          </h3>
          <span class="text-xs text-gray-400 ml-1">（下次跟进时间在今天及今天之前，或近期需要跟进）</span>
        </div>
        <span class="text-sm text-gray-400">共 {{ pendingCustomers.length }} 位</span>
      </div>

      <UiAppTable
        :columns="pendingColumns"
        :data="pendingCustomers"
        :loading="pendingLoading"
        row-key="id"
        empty-text="暂无待跟进客户，太棒了！所有客户都已按时跟进 🎉"
      >
        <!-- 客户姓名 -->
        <template #customer_name="{ row }">
          <button
            class="font-semibold text-gray-900 hover:text-primary transition-colors cursor-pointer"
            @click="router.push({ name: 'customerDetail', params: { id: row.id } })"
          >
            {{ row.customer_name }}
          </button>
        </template>

        <!-- 客户画像 -->
        <template #profile="{ row }">
          <span class="text-gray-500 text-sm">{{ getProfileText(row) }}</span>
        </template>

        <!-- 客户状态 -->
        <template #customer_status="{ row }">
          <div class="flex items-center gap-1.5 flex-wrap">
            <UiAppBadge :type="getStatusType(row.customer_status)">
              {{ row.customer_status }}
            </UiAppBadge>
            <span
              v-if="row.is_loss_warning"
              class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-danger/10 text-danger text-[10px] font-medium"
            >
              <i class="fa fa-exclamation-triangle text-[9px]"></i>
              流失预警
            </span>
          </div>
        </template>

        <!-- 上次跟进时间 -->
        <template #last_follow_time="{ row }">
          <span class="text-gray-500 text-sm">{{ row.last_follow_time || '—' }}</span>
        </template>

        <!-- 下次跟进时间（带颜色规则，由 FollowNextTimeTag 处理） -->
        <template #next_follow_time="{ row }">
          <FollowNextTimeTag :date="row.next_follow_time" />
        </template>

        <!-- 操作列 -->
        <template #actions="{ row }">
          <div class="flex items-center gap-2">
            <button
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors cursor-pointer"
              @click="openAISuggestion(row)"
            >
              <i class="fa fa-magic text-[10px]"></i>
              AI跟进建议
            </button>
            <button
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-success/10 text-success text-xs font-medium hover:bg-success/20 transition-colors cursor-pointer"
              @click="goToFollowCreate(row)"
            >
              <i class="fa fa-pencil text-[10px]"></i>
              立即跟进
            </button>
          </div>
        </template>
      </UiAppTable>
    </div>

    <!-- ==================== 最近跟进记录列表 ==================== -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
      <!-- 列表标题 -->
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
        <div class="flex items-center gap-2">
          <span class="w-1 h-4 rounded-full bg-success inline-block"></span>
          <h3 class="font-semibold text-gray-700">
            最近跟进记录
          </h3>
        </div>
        <span class="text-sm text-gray-400">共 {{ recordsTotal }} 条</span>
      </div>

      <UiAppTable
        :columns="recordsColumns"
        :data="followRecords"
        :loading="recordsLoading"
        row-key="id"
        empty-text="暂无跟进记录"
      >
        <!-- 跟进时间 -->
        <template #follow_time="{ row }">
          <span class="text-gray-500 text-sm">{{ row.follow_time }}</span>
        </template>

        <!-- 客户姓名 -->
        <template #customer_name="{ row }">
          <button
            class="font-semibold text-gray-900 hover:text-primary transition-colors cursor-pointer"
            @click="router.push({ name: 'customerDetail', params: { id: row.customer_id } })"
          >
            {{ row.customer_name }}
          </button>
        </template>

        <!-- 跟进方式 -->
        <template #follow_method="{ row }">
          <span class="text-sm text-gray-600">{{ row.follow_method }}</span>
        </template>

        <!-- 跟进内容摘要 -->
        <template #follow_summary="{ row }">
          <span class="text-sm text-gray-600">{{ truncateSummary(row.follow_summary) }}</span>
        </template>

        <!-- 下次跟进计划 -->
        <template #next_plan="{ row }">
          <span class="text-sm text-gray-500">{{ row.next_plan || '—' }}</span>
        </template>

        <!-- 操作 -->
        <template #actions="{ row }">
          <div class="flex items-center gap-2">
            <button
              class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
              @click="goToRecordDetail(row)"
            >
              查看详情
            </button>
            <span class="text-gray-200">|</span>
            <button
              class="text-gray-500 text-sm hover:text-gray-700 transition-colors cursor-pointer"
              @click="goToRecordEdit(row)"
            >
              编辑
            </button>
          </div>
        </template>
      </UiAppTable>

      <!-- 分页 -->
      <div class="px-5 py-3 border-t border-gray-100">
        <UiAppPagination
          v-model:current="recordsCurrentPage"
          v-model:page-size="recordsPageSize"
          :total="recordsTotal"
          @change="handleRecordsPageChange"
        />
      </div>
    </div>

    <!-- ==================== AI 跟进建议弹窗 ==================== -->
    <FollowAISuggestionModal
      v-if="aiTargetCustomer"
      v-model="showAIModal"
      :customer-id="aiTargetCustomer.id"
      :customer-name="aiTargetCustomer.customer_name"
      @go-create="handleAIGoCreate"
    />
  </div>
</template>
