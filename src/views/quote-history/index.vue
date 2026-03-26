<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

// 从 query 获取客户 ID（可选筛选）
const customerId = computed(() => route.query.customerId as string | undefined);

// 筛选条件
const filterValues = reactive({
  keyword: '',
  status: '',
});

// 模拟报价单数据
const quotes = ref([
  { id: 1, quote_no: 'BJ-2026-0089', customer_name: '李姐', customer_id: 1, total_amount: '12.8万', status: '已审批', created_at: '2026-03-05', sales_name: '张小明', items_count: 8 },
  { id: 2, quote_no: 'BJ-2026-0088', customer_name: '王先生', customer_id: 2, total_amount: '28.5万', status: '已审批', created_at: '2026-03-04', sales_name: '李丽', items_count: 15 },
  { id: 3, quote_no: 'BJ-2026-0087', customer_name: '张女士', customer_id: 3, total_amount: '16.2万', status: '待审批', created_at: '2026-03-03', sales_name: '赵倩', items_count: 6 },
  { id: 4, quote_no: 'BJ-2026-0086', customer_name: '赵总', customer_id: 6, total_amount: '45.8万', status: '已审批', created_at: '2026-03-01', sales_name: '李丽', items_count: 22 },
  { id: 5, quote_no: 'BJ-2026-0085', customer_name: '刘先生', customer_id: 4, total_amount: '8.6万', status: '草稿', created_at: '2026-02-28', sales_name: '刘阳', items_count: 4 },
  { id: 6, quote_no: 'BJ-2026-0084', customer_name: '李姐', customer_id: 1, total_amount: '11.2万', status: '已驳回', created_at: '2026-02-25', sales_name: '张小明', items_count: 7 },
]);

const filteredQuotes = computed(() => {
  let result = quotes.value;
  if (customerId.value) {
    result = result.filter(q => String(q.customer_id) === customerId.value);
  }
  if (filterValues.keyword) {
    const kw = filterValues.keyword.toLowerCase();
    result = result.filter(q => q.customer_name.toLowerCase().includes(kw) || q.quote_no.toLowerCase().includes(kw));
  }
  if (filterValues.status) {
    result = result.filter(q => q.status === filterValues.status);
  }
  return result;
});

const tableLoading = ref(false);
const total = ref(48);
const currentPage = ref(1);
const pageSize = ref(10);

const tableColumns: TableColumn[] = [
  { key: 'quote_no', title: '报价单号', width: '150px' },
  { key: 'customer_name', title: '客户姓名', width: '100px' },
  { key: 'total_amount', title: '报价总额', width: '120px' },
  { key: 'items_count', title: '产品数', width: '80px' },
  { key: 'sales_name', title: '销售人员', width: '100px' },
  { key: 'status', title: '状态', width: '100px' },
  { key: 'created_at', title: '创建时间', width: '120px' },
  { key: 'actions', title: '操作', width: '160px', fixed: 'right' },
];

function getStatusType(status: string): 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'purple' {
  const map: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'purple'> = {
    已审批: 'success',
    待审批: 'warning',
    草稿: 'default',
    已驳回: 'danger',
  };
  return map[status] ?? 'default';
}

// 去成交 - 直接创建订单
const showCreateOrderModal = ref(false);
const orderFromQuote = ref<any>(null);
const orderForm = reactive({
  deposit_amount: '',
  signed_at: '',
  expected_delivery: '',
  remark: '',
});
const orderSubmitting = ref(false);

function goToDeal(quote: any) {
  orderFromQuote.value = quote;
  orderForm.deposit_amount = '';
  orderForm.signed_at = new Date().toISOString().slice(0, 10);
  orderForm.expected_delivery = '';
  orderForm.remark = '';
  showCreateOrderModal.value = true;
}

async function submitOrder() {
  orderSubmitting.value = true;
  await new Promise(r => setTimeout(r, 800));
  orderSubmitting.value = false;
  showCreateOrderModal.value = false;
  // 更新报价单状态
  if (orderFromQuote.value) {
    orderFromQuote.value.status = '已成交';
  }
}

function handlePageChange(page: number, size: number) {
  currentPage.value = page;
  pageSize.value = size;
}
</script>

<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <BusinessPageHeader title="历史报价单" subtitle="查看所有报价记录，快速推进客户成交">
      <template #actions>
        <UiAppButton variant="primary" @click="router.push({ name: 'quoteCreate' })">
          <i class="fa fa-plus mr-1"></i>
          新建报价单
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- 筛选区 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-4">
      <div class="flex items-center gap-4 flex-wrap">
        <div class="flex items-center gap-1.5">
          <span class="text-xs text-gray-500">关键词</span>
          <input
            v-model="filterValues.keyword"
            type="text"
            placeholder="报价单号 / 客户姓名"
            class="h-8 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors w-52"
          />
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs text-gray-500">状态</span>
          <select
            v-model="filterValues.status"
            class="h-8 px-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer bg-white min-w-[100px]"
          >
            <option value="">
              全部
            </option>
            <option value="草稿">
              草稿
            </option>
            <option value="待审批">
              待审批
            </option>
            <option value="已审批">
              已审批
            </option>
            <option value="已驳回">
              已驳回
            </option>
          </select>
        </div>
        <template v-if="customerId">
          <div class="flex items-center gap-1.5 text-xs text-primary bg-primary/5 px-3 py-1.5 rounded-full">
            <i class="fa fa-filter"></i>
            已筛选客户
            <button class="ml-1 hover:text-danger" @click="router.replace({ query: {} })">
              <i class="fa fa-times"></i>
            </button>
          </div>
        </template>
      </div>
    </div>

    <!-- 报价单列表 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
      <UiAppTable
        :columns="tableColumns"
        :data="filteredQuotes"
        :loading="tableLoading"
        row-key="id"
        empty-text="暂无报价记录"
      >
        <template #quote_no="{ row }">
          <span class="font-medium text-gray-800">{{ row.quote_no }}</span>
        </template>

        <template #customer_name="{ row }">
          <button
            class="font-semibold text-gray-900 hover:text-primary transition-colors cursor-pointer"
            @click="router.push({ name: 'customerDetail', params: { id: row.customer_id } })"
          >
            {{ row.customer_name }}
          </button>
        </template>

        <template #total_amount="{ row }">
          <span class="font-semibold text-gray-800">{{ row.total_amount }}</span>
        </template>

        <template #status="{ row }">
          <UiAppBadge :type="getStatusType(row.status)">
            {{ row.status }}
          </UiAppBadge>
        </template>

        <template #actions="{ row }">
          <div class="flex items-center gap-2">
            <button class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer">
              查看详情
            </button>
            <button
              v-if="row.status === '已审批'"
              class="text-success text-sm hover:text-success/70 transition-colors cursor-pointer"
              @click.stop="goToDeal(row)"
            >
              去成交
            </button>
          </div>
        </template>
      </UiAppTable>

      <div class="px-4 py-3 border-t border-gray-100">
        <UiAppPagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          @change="handlePageChange"
        />
      </div>
    </div>

    <!-- 去成交弹窗 -->
    <UiAppModal
      v-model="showCreateOrderModal"
      title="确认成交 - 生成订单"
      width="500px"
      confirm-text="确认生成订单"
      :confirm-loading="orderSubmitting"
      @confirm="submitOrder"
    >
      <div class="space-y-4">
        <div class="p-3 bg-primary/5 rounded-xl">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-500">报价单号</span>
            <span class="font-medium text-gray-800">{{ orderFromQuote?.quote_no }}</span>
          </div>
          <div class="flex items-center justify-between text-sm mt-1.5">
            <span class="text-gray-500">客户</span>
            <span class="font-medium text-gray-800">{{ orderFromQuote?.customer_name }}</span>
          </div>
          <div class="flex items-center justify-between text-sm mt-1.5">
            <span class="text-gray-500">报价总额</span>
            <span class="font-semibold text-primary">{{ orderFromQuote?.total_amount }}</span>
          </div>
        </div>

        <div>
          <label class="block text-sm text-gray-500 mb-1">定金金额</label>
          <input
            v-model="orderForm.deposit_amount"
            type="number"
            placeholder="请输入定金金额"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">签单日期</label>
          <input
            v-model="orderForm.signed_at"
            type="date"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">预计交付日期</label>
          <input
            v-model="orderForm.expected_delivery"
            type="date"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">备注</label>
          <textarea
            v-model="orderForm.remark"
            rows="2"
            placeholder="订单备注..."
            class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-colors"
          ></textarea>
        </div>
      </div>
    </UiAppModal>
  </div>
</template>
