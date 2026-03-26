<script lang="ts" setup>
import type { FilterItem } from '@/components/business/SearchFilter.vue';
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type {
  QuoteApprovalForm,
  QuoteApprovalRecord,
  QuoteDetail,
  QuoteEditRecord,
  QuoteListItem,
  QuoteListParams,
  QuoteStatus,
} from '@/types/order';
import { computed, reactive, ref } from 'vue';
import {
  QUOTE_STATUS_CONFIG,
  QUOTE_STATUS_OPTIONS,
  STORE_OPTIONS,
} from '@/types/order';

// ── 模拟报价单数据 ──
const mockQuotes = reactive<QuoteListItem[]>([
  {
    id: 1,
    quote_no: 'BJ20260306001',
    customer_name: '李姐',
    customer_id: 101,
    store_name: '崂山旗舰店',
    creator_name: '张小明',
    total_amount: 228600,
    discount_info: '85折',
    has_below_min_discount: false,
    created_at: '2026-03-06 10:20',
    expire_date: '2026-03-20',
    status: '已成交',
  },
  {
    id: 2,
    quote_no: 'BJ20260305002',
    customer_name: '张女士',
    customer_id: 102,
    store_name: '市北社区店',
    creator_name: '赵倩',
    total_amount: 186000,
    discount_info: '78折(低于底价)',
    has_below_min_discount: true,
    created_at: '2026-03-05 16:30',
    expire_date: '2026-03-19',
    status: '待审批',
  },
  {
    id: 3,
    quote_no: 'BJ20260304003',
    customer_name: '刘先生',
    customer_id: 103,
    store_name: '城阳分店',
    creator_name: '刘阳',
    total_amount: 325000,
    discount_info: '82折',
    has_below_min_discount: false,
    created_at: '2026-03-04 14:10',
    expire_date: '2026-03-18',
    status: '已驳回',
  },
  {
    id: 4,
    quote_no: 'BJ20260303004',
    customer_name: '王先生',
    customer_id: 104,
    store_name: '崂山旗舰店',
    creator_name: '张小明',
    total_amount: 156000,
    discount_info: '88折',
    has_below_min_discount: false,
    created_at: '2026-03-03 09:00',
    expire_date: '2026-03-17',
    status: '已审批',
  },
  {
    id: 5,
    quote_no: 'BJ20260228005',
    customer_name: '陈女士',
    customer_id: 105,
    store_name: '黄岛直营店',
    creator_name: '李丽',
    total_amount: 89000,
    discount_info: '90折',
    has_below_min_discount: false,
    created_at: '2026-02-28 11:20',
    expire_date: '2026-03-13',
    status: '已失效',
  },
]);

// ── 筛选 ──
const filters = ref<FilterItem[]>([
  { key: 'dateRange', label: '创建时间', type: 'date-range' },
  {
    key: 'storeId',
    label: '所属门店',
    type: 'select',
    options: [{ label: '全部门店', value: '' }, ...STORE_OPTIONS],
  },
  {
    key: 'status',
    label: '报价单状态',
    type: 'select',
    options: QUOTE_STATUS_OPTIONS.map(o => ({ label: o.label, value: o.value })),
  },
  {
    key: 'keyword',
    label: '关键词搜索',
    type: 'input',
    placeholder: '报价单号/客户姓名/手机号',
  },
]);

const params = reactive<QuoteListParams>({
  page: 1,
  pageSize: 10,
  startDate: '',
  endDate: '',
  storeId: '',
  status: '',
  keyword: '',
});

const filterValues = reactive<Record<string, any>>({
  dateRange: [],
  storeId: '',
  status: '',
  keyword: '',
});

const loading = ref(false);

// ── 排序 ──
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);

function handleSort(key: string, order: 'asc' | 'desc' | null) {
  sortKey.value = key;
  sortOrder.value = order;
}

const filteredQuotes = computed(() => {
  let result = mockQuotes as QuoteListItem[];
  if (params.status) {
    result = result.filter(q => q.status === params.status);
  }
  if (params.storeId) {
    const storeName = STORE_OPTIONS.find(s => s.value === params.storeId)?.label;
    if (storeName) {
      result = result.filter(q => q.store_name === storeName);
    }
  }
  if (params.keyword) {
    const kw = params.keyword.toLowerCase();
    result = result.filter(q =>
      q.quote_no.toLowerCase().includes(kw) || q.customer_name.includes(kw),
    );
  }
  return result;
});

const total = computed(() => filteredQuotes.value.length);

const columns: TableColumn[] = [
  { key: 'quote_no', title: '报价单号', width: '150px', sortable: true },
  { key: 'customer_name', title: '客户姓名', width: '100px' },
  { key: 'store_name', title: '所属门店', width: '120px' },
  { key: 'creator_name', title: '创建人', width: '90px' },
  { key: 'total_amount', title: '报价总额', width: '120px', align: 'right', sortable: true },
  { key: 'discount_info', title: '折扣力度', width: '140px' },
  { key: 'created_at', title: '创建时间', width: '150px', sortable: true },
  { key: 'status', title: '状态', width: '90px', align: 'center' },
  { key: 'actions', title: '操作', width: '160px', fixed: 'right', align: 'center' },
];

function handleFilter(vals: Record<string, any>) {
  params.startDate = vals.dateRange?.[0] ?? '';
  params.endDate = vals.dateRange?.[1] ?? '';
  params.storeId = vals.storeId ?? '';
  params.status = vals.status ?? '';
  params.keyword = vals.keyword ?? '';
  params.page = 1;
}

function handleReset() {
  params.startDate = '';
  params.endDate = '';
  params.storeId = '';
  params.status = '';
  params.keyword = '';
  params.page = 1;
}

function formatAmount(amount: number) {
  return `${amount.toLocaleString('zh-CN')}元`;
}

// ── 报价单详情弹窗 ──
const showDetailModal = ref(false);
const detailData = ref<QuoteDetail | null>(null);

// 根据报价单状态生成对应的模拟审批记录
function mockApprovalRecords(quote: QuoteListItem): QuoteApprovalRecord[] {
  if (quote.status === '已审批' || quote.status === '已成交') {
    return [{ id: 1, action: 'approve', comment: '折扣合理，价格符合门店政策，审批通过。', operator_name: '王店长', created_at: '2026-03-07 09:15' }];
  }
  if (quote.status === '已驳回') {
    return [{ id: 1, action: 'reject', comment: '折扣幅度过大，请重新核算后再提交。', operator_name: '王店长', created_at: '2026-03-05 14:30' }];
  }
  return [];
}

// 根据报价单状态生成对应的模拟编辑记录
function mockEditRecords(quote: QuoteListItem): QuoteEditRecord[] {
  if (quote.status === '已驳回') {
    return [
      { id: 2, editor_name: quote.creator_name, created_at: '2026-03-05 10:20', description: '调整了产品折扣，重新提交审批' },
      { id: 1, editor_name: quote.creator_name, created_at: '2026-03-04 16:45', description: '初始创建' },
    ];
  }
  return [
    { id: 1, editor_name: quote.creator_name, created_at: quote.created_at, description: '初始创建' },
  ];
}

function openDetail(quote: QuoteListItem) {
  detailData.value = {
    ...quote,
    sales_name: '张小明',
    show_discount_column: false,
    remark: '包含安装费，安装周期约7天。',
    extra_discount: 1000,
    items: [
      {
        product_id: 1,
        product_name: '欧式全屋定制木门套装',
        model_spec: 'GH-M2026-A',
        unit: '套',
        quantity: 1,
        original_price: 12800,
        unit_price: 10880,
        discount_percent: 15,
        amount: 10880,
      },
      {
        product_id: 2,
        product_name: '断桥铝合金推拉窗',
        model_spec: 'SY-TC8860',
        unit: '㎡',
        quantity: 20,
        original_price: 880,
        unit_price: 748,
        discount_percent: 15,
        amount: 14960,
      },
    ],
    approval_records: mockApprovalRecords(quote),
    edit_records: mockEditRecords(quote),
  };
  showDetailModal.value = true;
}

// ── 审批弹窗 ──
const showApprovalModal = ref(false);
const approvalTarget = ref<QuoteListItem | null>(null);
const approvalFormLoading = ref(false);

const approvalForm = reactive<QuoteApprovalForm>({
  comment: '',
  action: 'approve',
});

function openApproval(quote: QuoteListItem) {
  approvalTarget.value = quote;
  approvalForm.comment = '';
  approvalForm.action = 'approve';
  showApprovalModal.value = true;
}

function handleApprovalSubmit() {
  approvalFormLoading.value = true;
  setTimeout(() => {
    approvalFormLoading.value = false;
    showApprovalModal.value = false;
  }, 800);
}
</script>

<template>
  <!-- 筛选区 -->
  <div class="bg-white rounded-xl shadow-sm p-4 mb-4">
    <BusinessSearchFilter
      v-model="filterValues"
      :filters="filters"
      @filter="handleFilter"
      @reset="handleReset"
    />
  </div>

  <!-- 报价单列表 -->
  <div class="bg-white rounded-xl shadow-sm overflow-hidden">
    <UiAppTable
      :columns="columns"
      :data="filteredQuotes"
      :loading="loading"
      :sort-key="sortKey"
      :sort-order="sortOrder"
      @sort="handleSort"
    >
      <template #quote_no="{ row }">
        <button class="font-medium text-primary hover:underline" @click.stop="openDetail(row)">
          {{ row.quote_no }}
        </button>
      </template>

      <template #total_amount="{ row }">
        <span class="font-medium">{{ formatAmount(row.total_amount) }}</span>
      </template>

      <template #discount_info="{ row }">
        <span :class="row.has_below_min_discount ? 'text-danger font-medium' : 'text-gray-700'">
          {{ row.discount_info }}
        </span>
      </template>

      <template #status="{ row }">
        <UiAppBadge :type="QUOTE_STATUS_CONFIG[row.status as QuoteStatus].type">
          {{ row.status }}
        </UiAppBadge>
      </template>

      <template #actions="{ row }">
        <div class="flex items-center justify-center gap-2 flex-wrap">
          <UiAppButton variant="link" size="sm" @click.stop="openDetail(row)">
            查看
          </UiAppButton>
          <!-- 草稿：可编辑、可提交 -->
          <UiAppButton
            v-if="row.status === '草稿'"
            variant="link"
            size="sm"
            class="text-gray-500!"
            @click.stop
          >
            编辑
          </UiAppButton>
          <UiAppButton
            v-if="row.status === '草稿'"
            variant="link"
            size="sm"
            class="text-primary!"
            @click.stop
          >
            提交
          </UiAppButton>
          <!-- 待审批：创建人可编辑，审批人可审批 -->
          <UiAppButton
            v-if="row.status === '待审批'"
            variant="link"
            size="sm"
            class="text-warning!"
            @click.stop="openApproval(row)"
          >
            审批
          </UiAppButton>
          <UiAppButton
            v-if="row.status === '待审批'"
            variant="link"
            size="sm"
            class="text-gray-500!"
            @click.stop
          >
            编辑
          </UiAppButton>
          <!-- 已驳回：重新编辑 -->
          <UiAppButton
            v-if="row.status === '已驳回'"
            variant="link"
            size="sm"
            class="text-gray-500!"
            @click.stop
          >
            重新编辑
          </UiAppButton>
          <!-- 已审批：转为订单 -->
          <UiAppButton
            v-if="row.status === '已审批'"
            variant="link"
            size="sm"
            class="text-success!"
            @click.stop
          >
            转为订单
          </UiAppButton>
        </div>
      </template>
    </UiAppTable>

    <div class="px-4 py-3 border-t border-gray-100">
      <UiAppPagination v-model:current="params.page" :total="total" :page-size="params.pageSize" />
    </div>
  </div>

  <!-- ── 报价单详情弹窗 ── -->
  <UiAppModal
    v-model="showDetailModal"
    :title="`报价单详情 · ${detailData?.quote_no ?? ''}`"
    width="900px"
    :hide-footer="true"
  >
    <div v-if="detailData" class="space-y-4">
      <div class="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl text-sm">
        <div><span class="text-gray-400">客户姓名：</span><span class="text-gray-700 font-medium">{{ detailData.customer_name }}</span></div>
        <div><span class="text-gray-400">归属销售：</span><span class="text-gray-700">{{ detailData.sales_name }}</span></div>
        <div><span class="text-gray-400">所属门店：</span><span class="text-gray-700">{{ detailData.store_name }}</span></div>
        <div><span class="text-gray-400">创建时间：</span><span class="text-gray-700">{{ detailData.created_at }}</span></div>
        <div>
          <span class="text-gray-400">状态：</span>
          <UiAppBadge :type="QUOTE_STATUS_CONFIG[detailData.status].type">
            {{ detailData.status }}
          </UiAppBadge>
        </div>
      </div>

      <div class="border border-gray-200 rounded-xl overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200">
              <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">
                产品名称
              </th>
              <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">
                型号规格
              </th>
              <th class="px-4 py-2.5 text-center text-xs font-semibold text-gray-500">
                单位
              </th>
              <th class="px-4 py-2.5 text-center text-xs font-semibold text-gray-500">
                数量
              </th>
              <th class="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">
                原价
              </th>
              <th class="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">
                单价
              </th>
              <th class="px-4 py-2.5 text-center text-xs font-semibold text-gray-500">
                优惠
              </th>
              <th class="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">
                金额
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in detailData.items" :key="item.product_id" class="border-b border-gray-100">
              <td class="px-4 py-2.5 font-medium text-gray-700">
                {{ item.product_name }}
              </td>
              <td class="px-4 py-2.5 text-gray-500">
                {{ item.model_spec }}
              </td>
              <td class="px-4 py-2.5 text-center text-gray-500">
                {{ item.unit }}
              </td>
              <td class="px-4 py-2.5 text-center text-gray-700">
                {{ item.quantity }}
              </td>
              <td class="px-4 py-2.5 text-right text-gray-400">
                ¥{{ item.original_price.toLocaleString() }}
              </td>
              <td class="px-4 py-2.5 text-right text-gray-700">
                ¥{{ item.unit_price.toLocaleString() }}
              </td>
              <td class="px-4 py-2.5 text-center text-success">
                {{ item.discount_percent > 0 ? `-${item.discount_percent}%` : '-' }}
              </td>
              <td class="px-4 py-2.5 text-right font-medium text-gray-700">
                ¥{{ item.amount.toLocaleString() }}
              </td>
            </tr>
            <tr class="border-b border-gray-100">
              <td colspan="6" class="px-4 py-2.5 text-right text-gray-500">
                商品合计
              </td>
              <td colspan="2" class="px-4 py-2.5 text-right text-gray-700">
                ¥{{ detailData.items.reduce((sum, i) => sum + i.amount, 0).toLocaleString() }}
              </td>
            </tr>
            <tr v-if="detailData.extra_discount > 0" class="border-b border-gray-100">
              <td colspan="6" class="px-4 py-2.5 text-right text-gray-500">
                额外优惠
              </td>
              <td colspan="2" class="px-4 py-2.5 text-right text-danger">
                -¥{{ detailData.extra_discount.toLocaleString() }}
              </td>
            </tr>
            <tr class="bg-gray-50 font-semibold">
              <td colspan="6" class="px-4 py-2.5 text-right text-gray-500">
                报价总额
              </td>
              <td colspan="2" class="px-4 py-2.5 text-right text-primary text-base">
                ¥{{ detailData.total_amount.toLocaleString() }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="detailData.remark" class="p-3 bg-gray-50 rounded-lg">
        <p class="text-xs text-gray-400 mb-1">
          备注
        </p>
        <p class="text-sm text-gray-700">
          {{ detailData.remark }}
        </p>
      </div>

      <!-- 审批记录 -->
      <div v-if="detailData.approval_records.length > 0">
        <h4 class="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
          <i class="fa fa-check-circle text-primary"></i>审批记录
        </h4>
        <div class="space-y-2">
          <div
            v-for="record in detailData.approval_records"
            :key="record.id"
            class="flex gap-3 p-3 rounded-lg border"
            :class="record.action === 'approve' ? 'bg-success/5 border-success/20' : 'bg-danger/5 border-danger/20'"
          >
            <div
              class="flex-shrink-0 size-7 rounded-full flex items-center justify-center text-xs font-medium mt-0.5"
              :class="record.action === 'approve' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'"
            >
              <i :class="record.action === 'approve' ? 'fa fa-check' : 'fa fa-times'"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-sm font-medium text-gray-700">{{ record.operator_name }}</span>
                <span class="text-xs text-gray-400 flex-shrink-0">{{ record.created_at }}</span>
              </div>
              <p class="text-sm text-gray-600">
                {{ record.comment }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 编辑记录 -->
      <div v-if="detailData.edit_records.length > 0">
        <h4 class="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
          <i class="fa fa-history text-gray-400"></i>编辑记录
        </h4>
        <div class="relative pl-4">
          <!-- 竖线时间轴 -->
          <div class="absolute left-1.5 top-2 bottom-2 w-px bg-gray-200"></div>
          <div
            v-for="record in detailData.edit_records"
            :key="record.id"
            class="relative mb-3 last:mb-0"
          >
            <div class="absolute -left-3 top-1.5 size-2 rounded-full bg-gray-300 border-2 border-white"></div>
            <div class="ml-2">
              <div class="flex items-center gap-2 mb-0.5">
                <span class="text-sm font-medium text-gray-700">{{ record.editor_name }}</span>
                <span class="text-xs text-gray-400">{{ record.created_at }}</span>
              </div>
              <p class="text-xs text-gray-500">
                {{ record.description }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 详情底部操作 -->
      <div class="flex items-center justify-end pt-4 mt-2 border-t border-gray-100">
        <UiAppButton variant="default" @click="showDetailModal = false">
          关闭
        </UiAppButton>
      </div>
    </div>
  </UiAppModal>

  <!-- ── 审批弹窗 ── -->
  <UiAppModal
    v-model="showApprovalModal"
    :title="`审批报价单 · ${approvalTarget?.quote_no ?? ''}`"
    width="560px"
    :hide-footer="true"
  >
    <div v-if="approvalTarget" class="space-y-4">
      <div class="p-4 bg-gray-50 rounded-xl space-y-2 text-sm">
        <div class="flex justify-between">
          <span class="text-gray-400">客户：</span>
          <span class="font-medium text-gray-700">{{ approvalTarget.customer_name }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">报价总额：</span>
          <span class="font-medium text-gray-700">{{ formatAmount(approvalTarget.total_amount) }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">折扣力度：</span>
          <span :class="approvalTarget.has_below_min_discount ? 'text-danger font-medium' : 'text-gray-700'">
            {{ approvalTarget.discount_info }}
          </span>
        </div>
      </div>

      <div v-if="approvalTarget.has_below_min_discount" class="p-3 bg-danger/5 border border-danger/20 rounded-lg">
        <p class="text-danger text-sm flex items-center gap-2">
          <i class="fa fa-exclamation-triangle"></i>
          该报价单含低于最低折扣的产品，请仔细核查后再审批。
        </p>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          审批意见 <span class="text-danger">*</span>
        </label>
        <textarea
          v-model="approvalForm.comment"
          rows="4"
          placeholder="请输入审批意见"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
        ></textarea>
      </div>

      <div class="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
        <UiAppButton variant="default" @click="showApprovalModal = false">
          取消
        </UiAppButton>
        <UiAppButton
          variant="danger"
          :loading="approvalFormLoading"
          @click="approvalForm.action = 'reject'; handleApprovalSubmit()"
        >
          <i class="fa fa-times mr-1"></i>驳回
        </UiAppButton>
        <UiAppButton
          variant="success"
          :loading="approvalFormLoading"
          @click="approvalForm.action = 'approve'; handleApprovalSubmit()"
        >
          <i class="fa fa-check mr-1"></i>审批通过
        </UiAppButton>
      </div>
    </div>
  </UiAppModal>
</template>
