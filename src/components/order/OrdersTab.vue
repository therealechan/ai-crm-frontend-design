<script lang="ts" setup>
import type { FilterItem } from '@/components/business/SearchFilter.vue';
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type {
  OrderDetail,
  OrderForm,
  OrderListItem,
  OrderListParams,
  OrderStatus,
  PaymentForm,
  StatusRecord,
} from '@/types/order';
import dayjs from 'dayjs';
import { computed, nextTick, reactive, ref } from 'vue';
import {
  ORDER_STATUS_OPTIONS,
  STORE_OPTIONS,
} from '@/types/order';

// ── 已审批报价单（用于生成订单时关联选择） ──
const APPROVED_QUOTES = [
  { id: 4, quote_no: 'BJ20260303004', customer_name: '王先生', store_id: '1', store_name: '崂山旗舰店', sales_name: '张小明', total_amount: 156000 },
  { id: 8, quote_no: 'BJ20260310008', customer_name: '陈女士', store_id: '2', store_name: '黄岛直营店', sales_name: '李丽', total_amount: 98000 },
];

// ── 模拟数据 ──
const mockOrders = reactive<OrderListItem[]>([
  {
    id: 1,
    order_no: 'DD202603060001',
    quote_no: 'BJ20260306001',
    quote_id: 1,
    customer_name: '李姐',
    store_name: '崂山旗舰店',
    sales_name: '张小明',
    total_amount: 228600,
    received_amount: 68580,
    signed_at: '2026-03-06',
    expected_delivery: '2026-04-15',
    status: '生产中',
  },
  {
    id: 2,
    order_no: 'DD202602280002',
    quote_no: 'BJ20260220001',
    quote_id: 6,
    customer_name: '赵经理',
    store_name: '黄岛直营店',
    sales_name: '李丽',
    total_amount: 386000,
    received_amount: 386000,
    signed_at: '2026-02-28',
    expected_delivery: '2026-04-01',
    status: '安装中',
  },
  {
    id: 3,
    order_no: 'DD202601150003',
    quote_no: 'BJ20260110002',
    quote_id: 7,
    customer_name: '孙女士',
    store_name: '市北社区店',
    sales_name: '赵倩',
    total_amount: 145000,
    received_amount: 145000,
    signed_at: '2026-01-15',
    expected_delivery: '2026-02-28',
    status: '已完工',
  },
  {
    id: 4,
    order_no: 'DD202603020004',
    quote_no: 'BJ20260303004',
    quote_id: 4,
    customer_name: '王先生',
    store_name: '崂山旗舰店',
    sales_name: '张小明',
    total_amount: 156000,
    received_amount: 46800,
    signed_at: '2026-03-02',
    expected_delivery: '2026-04-20',
    status: '已签单',
  },
]);

// ── 每笔订单的状态变更记录（key = order.id） ──
let _statusRecordSeq = 100;
const orderStatusRecords = reactive<Record<number, StatusRecord[]>>({
  1: [
    { id: 1, from_status: '已签单', to_status: '生产中', operator_name: '张小明', operated_at: '2026-03-07 09:30' },
    { id: 2, from_status: null, to_status: '已签单', operator_name: '张小明', operated_at: '2026-03-06 14:20' },
  ],
  2: [
    { id: 3, from_status: '发货/备料', to_status: '安装中', operator_name: '李丽', operated_at: '2026-03-10 10:15' },
    { id: 4, from_status: '生产中', to_status: '发货/备料', operator_name: '李丽', operated_at: '2026-03-05 16:00' },
    { id: 5, from_status: '已签单', to_status: '生产中', operator_name: '李丽', operated_at: '2026-03-01 11:20' },
    { id: 6, from_status: null, to_status: '已签单', operator_name: '李丽', operated_at: '2026-02-28 09:45' },
  ],
  3: [
    { id: 7, from_status: '安装中', to_status: '已完工', operator_name: '赵倩', operated_at: '2026-02-25 17:30' },
    { id: 8, from_status: '发货/备料', to_status: '安装中', operator_name: '赵倩', operated_at: '2026-02-10 09:00' },
    { id: 9, from_status: '生产中', to_status: '发货/备料', operator_name: '赵倩', operated_at: '2026-01-28 14:30' },
    { id: 10, from_status: '已签单', to_status: '生产中', operator_name: '赵倩', operated_at: '2026-01-18 10:00' },
    { id: 11, from_status: null, to_status: '已签单', operator_name: '赵倩', operated_at: '2026-01-15 15:20' },
  ],
  4: [
    { id: 12, from_status: null, to_status: '已签单', operator_name: '张小明', operated_at: '2026-03-02 13:00' },
  ],
});

const ORDER_STATUS_FLOW: OrderStatus[] = ['已签单', '生产中', '发货/备料', '安装中', '已完工', '售后期'];

// ── 筛选 ──
const filters = ref<FilterItem[]>([
  { key: 'storeId', label: '所属门店', type: 'select', options: [{ label: '全部门店', value: '' }, ...STORE_OPTIONS] },
  { key: 'status', label: '订单状态', type: 'select', options: ORDER_STATUS_OPTIONS.map(o => ({ label: o.label, value: o.value })) },
  { key: 'keyword', label: '关键词搜索', type: 'input', placeholder: '订单编号/客户姓名' },
]);

const params = reactive<OrderListParams>({ page: 1, pageSize: 10, storeId: '', status: '', keyword: '' });
const filterValues = reactive<Record<string, any>>({ storeId: '', status: '', keyword: '' });
const loading = ref(false);

// ── 排序 ──
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);
function handleSort(key: string, order: 'asc' | 'desc' | null) {
  sortKey.value = key;
  sortOrder.value = order;
}

const filteredOrders = computed(() => {
  let result = mockOrders as OrderListItem[];
  if (params.status) {
    result = result.filter(o => o.status === params.status);
  }
  if (params.storeId) {
    const storeName = STORE_OPTIONS.find(s => s.value === params.storeId)?.label;
    if (storeName) {
      result = result.filter(o => o.store_name === storeName);
    }
  }
  if (params.keyword) {
    const kw = params.keyword.toLowerCase();
    result = result.filter(o => o.order_no.toLowerCase().includes(kw) || o.customer_name.includes(kw));
  }
  return result;
});

const total = computed(() => filteredOrders.value.length);

const columns: TableColumn[] = [
  { key: 'order_no', title: '订单编号', width: '170px', sortable: true },
  { key: 'quote_no', title: '关联报价单', width: '150px' },
  { key: 'customer_name', title: '客户姓名', width: '100px' },
  { key: 'store_name', title: '所属门店', width: '120px' },
  { key: 'sales_name', title: '签单人', width: '90px' },
  { key: 'total_amount', title: '订单金额', width: '120px', align: 'right', sortable: true },
  { key: 'received_amount', title: '已收款', width: '120px', align: 'right', sortable: true },
  { key: 'signed_at', title: '签单时间', width: '110px', sortable: true },
  { key: 'expected_delivery', title: '预计交付', width: '110px', sortable: true },
  { key: 'status', title: '订单状态', width: '90px', align: 'center' },
  { key: 'actions', title: '操作', width: '160px', fixed: 'right', align: 'center' },
];

function handleFilter(vals: Record<string, any>) {
  params.storeId = vals.storeId ?? '';
  params.status = vals.status ?? '';
  params.keyword = vals.keyword ?? '';
  params.page = 1;
}

function handleReset() {
  params.storeId = '';
  params.status = '';
  params.keyword = '';
  params.page = 1;
}

function formatAmount(amount: number) {
  return `${amount.toLocaleString('zh-CN')}元`;
}

// ── 写入一条状态变更记录 ──
function appendStatusRecord(orderId: number, from: OrderStatus, to: OrderStatus) {
  if (!orderStatusRecords[orderId]) {
    orderStatusRecords[orderId] = [];
  }
  orderStatusRecords[orderId].unshift({
    id: ++_statusRecordSeq,
    from_status: from,
    to_status: to,
    operator_name: '当前用户',
    operated_at: dayjs().format('YYYY-MM-DD HH:mm'),
  });
}

// ── 订单详情弹窗 ──
const showDetailModal = ref(false);
const detailData = ref<OrderDetail | null>(null);

function openDetail(order: OrderListItem) {
  detailData.value = {
    ...order,
    payment_records: [{ id: 1, type: '定金', amount: order.received_amount, paid_at: order.signed_at, method: '转账', receiver_name: order.sales_name }],
    status_records: [...(orderStatusRecords[order.id] ?? [])],
  };
  showDetailModal.value = true;
}

// ── 订单状态列内联浮层快捷编辑 ──
const editingStatusRowId = ref<number | null>(null);
const inlineStatusLoading = ref(false);

function handleInlineToggle(order: OrderListItem, event: MouseEvent) {
  event.stopPropagation();
  if (editingStatusRowId.value === order.id) {
    editingStatusRowId.value = null;
    return;
  }
  editingStatusRowId.value = order.id;
  nextTick(() => {
    document.addEventListener('click', () => {
      editingStatusRowId.value = null;
    }, { once: true });
  });
}

async function handleInlineStatusSelect(order: OrderListItem, target: OrderStatus) {
  if (target === order.status) {
    return;
  }
  inlineStatusLoading.value = true;
  await new Promise(r => setTimeout(r, 500));
  const idx = mockOrders.findIndex(o => o.id === order.id);
  if (idx !== -1) {
    const fromStatus = mockOrders[idx].status;
    mockOrders[idx].status = target;
    appendStatusRecord(order.id, fromStatus, target);
  }
  inlineStatusLoading.value = false;
  editingStatusRowId.value = null;
}

// ── 更新订单状态弹窗 ──
const showStatusModal = ref(false);
const statusTarget = ref<OrderListItem | null>(null);
const statusFormLoading = ref(false);
const newOrderStatus = ref<OrderStatus>('生产中');

function openUpdateStatus(order: OrderListItem) {
  statusTarget.value = order;
  const idx = ORDER_STATUS_FLOW.indexOf(order.status);
  newOrderStatus.value = idx < ORDER_STATUS_FLOW.length - 1 ? ORDER_STATUS_FLOW[idx + 1] : order.status;
  showStatusModal.value = true;
}

function handleStatusSubmit() {
  statusFormLoading.value = true;
  setTimeout(() => {
    if (statusTarget.value) {
      const idx = mockOrders.findIndex(o => o.id === statusTarget.value!.id);
      if (idx !== -1) {
        const fromStatus = mockOrders[idx].status;
        mockOrders[idx].status = newOrderStatus.value;
        appendStatusRecord(statusTarget.value.id, fromStatus, newOrderStatus.value);
      }
    }
    statusFormLoading.value = false;
    showStatusModal.value = false;
  }, 600);
}

// ── 生成订单弹窗 ──
const showCreateModal = ref(false);
const createFormLoading = ref(false);

function defaultOrderForm(): OrderForm {
  return { quote_id: null, quote_no: '', customer_name: '', store_id: '', sales_name: '', total_amount: null, deposit_amount: null, signed_at: dayjs().format('YYYY-MM-DD'), expected_delivery: dayjs().add(45, 'day').format('YYYY-MM-DD'), remark: '' };
}

const orderForm = reactive<OrderForm>(defaultOrderForm());

function openCreate() {
  Object.assign(orderForm, defaultOrderForm());
  showCreateModal.value = true;
}

function onQuoteChange(quoteId: number | null) {
  if (!quoteId) {
    orderForm.quote_no = '';
    orderForm.customer_name = '';
    orderForm.store_id = '';
    orderForm.sales_name = '';
    orderForm.total_amount = null;
    return;
  }
  const found = APPROVED_QUOTES.find(q => q.id === quoteId);
  if (found) {
    orderForm.quote_no = found.quote_no;
    orderForm.customer_name = found.customer_name;
    orderForm.store_id = found.store_id;
    orderForm.sales_name = found.sales_name;
    orderForm.total_amount = found.total_amount;
  }
}

function handleCreateSubmit() {
  createFormLoading.value = true;
  setTimeout(() => {
    const newId = mockOrders.length + 1;
    const today = dayjs().format('YYYYMMDD');
    const seq = String(newId).padStart(4, '0');
    const newOrder: OrderListItem = {
      id: newId,
      order_no: `DD${today}${seq}`,
      quote_no: orderForm.quote_no || '—',
      quote_id: orderForm.quote_id ?? 0,
      customer_name: orderForm.customer_name,
      store_name: STORE_OPTIONS.find(s => s.value === orderForm.store_id)?.label ?? orderForm.store_id,
      sales_name: orderForm.sales_name,
      total_amount: orderForm.total_amount ?? 0,
      received_amount: orderForm.deposit_amount ?? 0,
      signed_at: orderForm.signed_at,
      expected_delivery: orderForm.expected_delivery,
      status: '已签单',
    };
    mockOrders.unshift(newOrder);
    orderStatusRecords[newId] = [{ id: ++_statusRecordSeq, from_status: null, to_status: '已签单', operator_name: '当前用户', operated_at: dayjs().format('YYYY-MM-DD HH:mm') }];
    createFormLoading.value = false;
    showCreateModal.value = false;
  }, 800);
}

// ── 导入订单弹窗 ──
const showImportModal = ref(false);
const importLoading = ref(false);
const importModalRef = ref<InstanceType<any> | null>(null);

function openImport() {
  importModalRef.value?.resetFile();
  showImportModal.value = true;
}

function handleImportSubmit() {
  importLoading.value = true;
  setTimeout(() => {
    importLoading.value = false;
    showImportModal.value = false;
  }, 800);
}

// ── 记录收款弹窗 ──
const showPaymentModal = ref(false);
const paymentTarget = ref<OrderListItem | null>(null);
const paymentFormLoading = ref(false);

function defaultPaymentForm(): PaymentForm {
  return { type: '', amount: null, paid_at: dayjs().format('YYYY-MM-DD'), method: '', receiver_name: '' };
}

const paymentForm = reactive<PaymentForm>(defaultPaymentForm());

function openAddPayment(order: OrderListItem) {
  paymentTarget.value = order;
  Object.assign(paymentForm, defaultPaymentForm());
  showPaymentModal.value = true;
}

function handlePaymentSubmit() {
  paymentFormLoading.value = true;
  setTimeout(() => {
    paymentFormLoading.value = false;
    showPaymentModal.value = false;
  }, 600);
}

defineExpose({ openCreate, openImport });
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

  <!-- 订单列表 -->
  <div class="bg-white rounded-xl shadow-sm overflow-hidden">
    <UiAppTable
      :columns="columns"
      :data="filteredOrders"
      :loading="loading"
      :sort-key="sortKey"
      :sort-order="sortOrder"
      @sort="handleSort"
    >
      <template #order_no="{ row }">
        <span class="font-medium text-gray-700">{{ row.order_no }}</span>
      </template>

      <template #quote_no="{ row }">
        <button class="text-primary hover:underline text-sm">
          {{ row.quote_no }}
        </button>
      </template>

      <template #total_amount="{ row }">
        <span class="font-medium">{{ formatAmount(row.total_amount) }}</span>
      </template>

      <template #received_amount="{ row }">
        <div>
          <span class="font-medium text-success">{{ formatAmount(row.received_amount) }}</span>
          <div class="text-xs text-gray-400 mt-0.5">
            余{{ formatAmount(row.total_amount - row.received_amount) }}
          </div>
        </div>
      </template>

      <template #status="{ row }">
        <OrderOrderStatusEditor
          :row="row"
          :editing-row-id="editingStatusRowId"
          :inline-loading="inlineStatusLoading"
          @toggle="handleInlineToggle"
          @select="handleInlineStatusSelect"
          @close="editingStatusRowId = null"
        />
      </template>

      <template #actions="{ row }">
        <div class="flex items-center justify-center gap-2">
          <UiAppButton variant="link" size="sm" @click.stop="openDetail(row)">
            查看
          </UiAppButton>
          <UiAppButton
            variant="link"
            size="sm"
            class="text-warning!"
            @click.stop="openUpdateStatus(row)"
          >
            更新状态
          </UiAppButton>
          <UiAppButton
            variant="link"
            size="sm"
            class="text-success!"
            @click.stop="openAddPayment(row)"
          >
            收款
          </UiAppButton>
        </div>
      </template>
    </UiAppTable>

    <div class="px-4 py-3 border-t border-gray-100">
      <UiAppPagination v-model:current="params.page" :total="total" :page-size="params.pageSize" />
    </div>
  </div>

  <!-- 弹窗 -->
  <OrderOrderDetailModal v-model="showDetailModal" :detail-data="detailData" />

  <OrderOrderStatusModal
    v-model="showStatusModal"
    v-model:new-status="newOrderStatus"
    :target="statusTarget"
    :loading="statusFormLoading"
    @submit="handleStatusSubmit"
  />

  <OrderOrderPaymentModal
    v-model="showPaymentModal"
    v-model:form="paymentForm"
    :target="paymentTarget"
    :loading="paymentFormLoading"
    @submit="handlePaymentSubmit"
  />

  <OrderOrderCreateModal
    v-model="showCreateModal"
    v-model:form="orderForm"
    :loading="createFormLoading"
    @submit="handleCreateSubmit"
    @quote-change="onQuoteChange"
  />

  <OrderOrderImportModal
    ref="importModalRef"
    v-model="showImportModal"
    :loading="importLoading"
    @submit="handleImportSubmit"
  />
</template>
