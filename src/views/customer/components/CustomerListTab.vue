<script lang="ts" setup>
import type { FilterItem } from '@/components/business/SearchFilter.vue';
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { CustomerListItem, CustomerStatus } from '@/types/customer';
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  CUSTOMER_STATUS_OPTIONS,
} from '@/types/customer';
import CustomerBatchModal from './CustomerBatchModal.vue';
import CustomerCollisionAlert from './CustomerCollisionAlert.vue';
import CustomerImportModal from './CustomerImportModal.vue';
import CustomerStatusEditor from './CustomerStatusEditor.vue';

// ==================== 模拟数据 ====================
const mockCustomers: CustomerListItem[] = [
  { id: 1, customer_name: '李姐', customer_phone: '138****1234', community_name: '崂山花园', decoration_stage: '水电', budget_range: '20-25万', sales_name: '张小明', sales_id: 1, store_name: '崂山旗舰店', store_id: 1, customer_status: '高意向', last_follow_time: '2026-03-05', created_at: '2026-02-01', updated_at: '2026-03-05' },
  { id: 2, customer_name: '王先生', customer_phone: '135****5678', community_name: '黄岛万达公馆', decoration_stage: '毛坯', budget_range: '30万以上', sales_name: '李丽', sales_id: 2, store_name: '黄岛直营店', store_id: 2, customer_status: '已成交', last_follow_time: '2026-03-04', created_at: '2026-01-15', updated_at: '2026-03-04' },
  { id: 3, customer_name: '张女士', customer_phone: '136****9012', community_name: '市北新都心', decoration_stage: '木工', budget_range: '15-20万', sales_name: '赵倩', sales_id: 3, store_name: '市北社区店', store_id: 3, customer_status: '已报价', last_follow_time: '2026-03-03', created_at: '2026-01-20', updated_at: '2026-03-03' },
  { id: 4, customer_name: '刘先生', customer_phone: '139****3456', community_name: '城阳万象汇', decoration_stage: '毛坯', budget_range: '30万以上', sales_name: '刘阳', sales_id: 4, store_name: '崂山旗舰店', store_id: 1, customer_status: '意向', last_follow_time: '2026-02-28', created_at: '2026-02-10', updated_at: '2026-02-28' },
  { id: 5, customer_name: '陈阿姨', customer_phone: '137****7890', community_name: '李沧万科里', decoration_stage: '泥瓦', budget_range: '10-15万', sales_name: '张小明', sales_id: 1, store_name: '李沧加盟店', store_id: 4, customer_status: '已邀约', last_follow_time: '2026-03-06', created_at: '2026-02-20', updated_at: '2026-03-06' },
  { id: 6, customer_name: '赵总', customer_phone: '186****2468', community_name: '市南滨海豪苑', decoration_stage: '油漆', budget_range: '30万以上', sales_name: '李丽', sales_id: 2, store_name: '崂山旗舰店', store_id: 1, customer_status: '已量尺', last_follow_time: '2026-03-02', created_at: '2026-01-05', updated_at: '2026-03-02' },
  { id: 7, customer_name: '孙女士', customer_phone: '138****1234', community_name: '黄岛保利海上都汇', decoration_stage: '毛坯', budget_range: '20-25万', sales_name: '赵倩', sales_id: 3, store_name: '黄岛直营店', store_id: 2, customer_status: '潜客', last_follow_time: '2026-03-01', created_at: '2026-03-01', updated_at: '2026-03-01' },
  { id: 8, customer_name: '周先生', customer_phone: '177****9753', community_name: '城阳新城国际', decoration_stage: '竣工', budget_range: '25-30万', sales_name: '刘阳', sales_id: 4, store_name: '市北社区店', store_id: 3, customer_status: '已流失', last_follow_time: '2026-02-15', created_at: '2026-01-10', updated_at: '2026-02-15' },
];

const router = useRouter();

// ==================== 状态 ====================
const filterValues = reactive({
  startDate: '',
  endDate: '',
  storeId: '',
  status: '',
  keyword: '',
});

const customers = ref<CustomerListItem[]>([...mockCustomers]);
const tableLoading = ref(false);
const total = ref(128);
const currentPage = ref(1);
const pageSize = ref(10);
const selectedKeys = ref<(string | number)[]>([]);

/** 当前角色（实际应从 auth store 获取） */
const currentUserRole = ref<'超级管理员' | '区域经理' | '店长' | '销售顾问'>('店长');

// ==================== 撞单检测 ====================
const isManager = computed(() => ['超级管理员', '区域经理', '店长'].includes(currentUserRole.value));

interface CollisionGroup {
  phone: string;
  customers: CustomerListItem[];
}

const collisionGroups = computed<CollisionGroup[]>(() => {
  if (!isManager.value) { return []; }
  const phoneMap = new Map<string, CustomerListItem[]>();
  for (const c of customers.value) {
    const list = phoneMap.get(c.customer_phone) || [];
    list.push(c);
    phoneMap.set(c.customer_phone, list);
  }
  const groups: CollisionGroup[] = [];
  for (const [phone, list] of phoneMap) {
    const salesSet = new Set(list.map(c => c.sales_id));
    if (list.length > 1 && salesSet.size > 1) {
      groups.push({ phone, customers: list });
    }
  }
  return groups;
});

function getCollisionCustomers(customer: CustomerListItem) {
  if (!isManager.value) { return []; }
  return customers.value.filter(c =>
    c.id !== customer.id
    && c.customer_phone === customer.customer_phone,
  );
}

// ==================== 筛选配置 ====================
const filterItems: FilterItem[] = [
  {
    key: 'dateRange',
    label: '创建日期',
    type: 'date-range',
    startKey: 'startDate',
    endKey: 'endDate',
  },
  {
    key: 'status',
    label: '客户状态',
    type: 'select',
    options: CUSTOMER_STATUS_OPTIONS as unknown as { label: string; value: string | number | boolean }[],
  },
  {
    key: 'keyword',
    label: '关键词搜索',
    type: 'input',
    placeholder: '客户姓名 / 手机号 / 小区名称',
  },
];

// ==================== 表格列配置 ====================
const tableColumns: TableColumn[] = [
  { key: 'customer_name', title: '客户姓名', sortable: true },
  { key: 'customer_phone', title: '手机号' },
  { key: 'community_name', title: '所属小区' },
  { key: 'decoration_stage', title: '装修进度' },
  { key: 'budget_range', title: '预算范围' },
  { key: 'sales_name', title: '归属销售' },
  { key: 'customer_status', title: '客户状态', sortable: true },
  { key: 'last_follow_time', title: '上次跟进时间', sortable: true },
  { key: 'actions', title: '操作', width: '200px', fixed: 'right' },
];

// ==================== 排序 ====================
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);

function handleSort(key: string, order: 'asc' | 'desc' | null) {
  sortKey.value = key;
  sortOrder.value = order;
  handleRefresh();
}

// ==================== 计算属性 ====================
const hasSelected = computed(() => selectedKeys.value.length > 0);

// ==================== 方法 ====================
function handleStatusChanged(row: CustomerListItem, target: CustomerStatus) {
  const customer = customers.value.find(c => c.id === row.id);
  if (customer) {
    customer.customer_status = target;
  }
}

function handleSearch() {
  tableLoading.value = true;
  currentPage.value = 1;
  setTimeout(() => {
    tableLoading.value = false;
  }, 600);
}

function handleReset() {
  handleSearch();
}

function handleRefresh() {
  tableLoading.value = true;
  setTimeout(() => {
    tableLoading.value = false;
  }, 500);
}

function handlePageChange(page: number, size: number) {
  currentPage.value = page;
  pageSize.value = size;
  tableLoading.value = true;
  setTimeout(() => {
    tableLoading.value = false;
  }, 500);
}

// ——— 导航 ———
function openAddModal() {
  router.push({ name: 'customerCreate' });
}

function openDetailDrawer(customer: CustomerListItem) {
  router.push({
    name: 'customerDetail',
    params: { id: customer.id },
    state: { customer } as any,
  });
}

function openFollowModal(customer: CustomerListItem) {
  router.push({
    name: 'followCreate',
    query: { customerId: customer.id, customerName: customer.customer_name },
  });
}

// ——— 批量操作 ———
const showBatchModal = ref(false);
const batchModalRef = ref<InstanceType<typeof CustomerBatchModal> | null>(null);

function openBatchModal(type: 'sales' | 'status') {
  batchModalRef.value?.open(type);
}

function handleBatchConfirmed() {
  selectedKeys.value = [];
  handleRefresh();
}

// ——— 导出 ———
function handleExport() {
  // 实际场景调用接口 /app_api/v1/customers/export
}

// ——— 导入 ———
const showImportModal = ref(false);
const importModalRef = ref<InstanceType<typeof CustomerImportModal> | null>(null);

function openImportModal() {
  importModalRef.value?.resetOnOpen();
  showImportModal.value = true;
}

// ——— 双击编辑字段 ———
const editingFieldRowId = ref<number | null>(null);
const editingFieldKey = ref<string | null>(null);
const editingFieldValue = ref('');

const DECORATION_STAGE_INLINE_OPTIONS = ['毛坯', '水电', '泥瓦', '木工', '油漆', '竣工', '入住'];
const BUDGET_RANGE_INLINE_OPTIONS = ['10万以下', '10-15万', '15-20万', '20-25万', '25-30万', '30万以上'];

function startFieldEdit(row: CustomerListItem, fieldKey: string) {
  editingFieldRowId.value = row.id;
  editingFieldKey.value = fieldKey;
  editingFieldValue.value = (row as any)[fieldKey] || '';
}

function confirmFieldEdit(row: CustomerListItem) {
  if (editingFieldKey.value) {
    (row as any)[editingFieldKey.value] = editingFieldValue.value;
  }
  cancelFieldEdit();
}

function cancelFieldEdit() {
  editingFieldRowId.value = null;
  editingFieldKey.value = null;
  editingFieldValue.value = '';
}

// 暴露给父组件的方法
defineExpose({
  openAddModal,
  openImportModal,
  handleExport,
});
</script>

<template>
  <!-- 筛选区 -->
  <BusinessSearchFilter
    v-model="filterValues"
    :filters="filterItems"
    :show-refresh="true"
    @search="handleSearch"
    @reset="handleReset"
    @refresh="handleRefresh"
  />

  <!-- 撞单提醒 -->
  <CustomerCollisionAlert
    v-if="isManager"
    :groups="collisionGroups"
    @view-detail="openDetailDrawer"
  />

  <!-- 批量操作栏 -->
  <Transition name="slide-down">
    <div
      v-if="hasSelected"
      class="mb-4 px-4 py-3 bg-primary/5 border border-primary/20 rounded-xl flex items-center justify-between"
    >
      <span class="text-sm text-primary font-medium">
        已选中 <span class="font-bold">{{ selectedKeys.length }}</span> 条记录
      </span>
      <div class="flex items-center gap-2">
        <UiAppButton size="sm" variant="default" @click="openBatchModal('sales')">
          批量修改归属销售
        </UiAppButton>
        <UiAppButton size="sm" variant="default" @click="openBatchModal('status')">
          批量修改状态
        </UiAppButton>
        <UiAppButton size="sm" variant="outline" @click="handleExport">
          批量导出
        </UiAppButton>
        <UiAppButton size="sm" variant="default" @click="selectedKeys = []">
          取消选择
        </UiAppButton>
      </div>
    </div>
  </Transition>

  <!-- 客户列表 -->
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
    <UiAppTable
      v-model:selected-keys="selectedKeys"
      :columns="tableColumns"
      :data="customers"
      :loading="tableLoading"
      :selectable="true"
      :sort-key="sortKey"
      :sort-order="sortOrder"
      row-key="id"
      empty-text="暂无客户数据，点击右上角「新增客户」录入第一个客户"
      @sort="handleSort"
    >
      <!-- 客户姓名列 -->
      <template #customer_name="{ row }">
        <button
          class="font-semibold text-gray-900 hover:text-primary transition-colors cursor-pointer"
          @click="openDetailDrawer(row)"
        >
          {{ row.customer_name }}
        </button>
        <span
          v-if="isManager && getCollisionCustomers(row).length > 0"
          class="inline-flex items-center gap-0.5 ml-1.5 px-1.5 py-0.5 rounded-full bg-warning/10 text-warning text-[10px] font-medium"
          title="撞单提醒：存在相同手机号客户"
        >
          <i class="fa fa-exclamation-triangle text-[9px]"></i>
          撞单
        </span>
      </template>

      <!-- 客户状态列 -->
      <template #customer_status="{ row }">
        <CustomerStatusEditor
          :row="row"
          :current-user-role="currentUserRole"
          @status-changed="handleStatusChanged"
        />
      </template>

      <!-- 装修进度列：双击可编辑 -->
      <template #decoration_stage="{ row }">
        <div class="cursor-pointer" @dblclick.stop="startFieldEdit(row, 'decoration_stage')">
          <template v-if="editingFieldRowId === row.id && editingFieldKey === 'decoration_stage'">
            <select
              v-model="editingFieldValue"
              class="h-7 px-1.5 text-xs border border-primary rounded focus:outline-none"
              @change="confirmFieldEdit(row)"
              @blur="cancelFieldEdit"
              @click.stop
            >
              <option v-for="opt in DECORATION_STAGE_INLINE_OPTIONS" :key="opt" :value="opt">
                {{ opt }}
              </option>
            </select>
          </template>
          <span v-else class="text-sm text-gray-700 hover:text-primary transition-colors" title="双击编辑">
            {{ row.decoration_stage || '—' }}
          </span>
        </div>
      </template>

      <!-- 预算范围列：双击可编辑 -->
      <template #budget_range="{ row }">
        <div class="cursor-pointer" @dblclick.stop="startFieldEdit(row, 'budget_range')">
          <template v-if="editingFieldRowId === row.id && editingFieldKey === 'budget_range'">
            <select
              v-model="editingFieldValue"
              class="h-7 px-1.5 text-xs border border-primary rounded focus:outline-none"
              @change="confirmFieldEdit(row)"
              @blur="cancelFieldEdit"
              @click.stop
            >
              <option v-for="opt in BUDGET_RANGE_INLINE_OPTIONS" :key="opt" :value="opt">
                {{ opt }}
              </option>
            </select>
          </template>
          <span v-else class="text-sm text-gray-700 hover:text-primary transition-colors" title="双击编辑">
            {{ row.budget_range || '—' }}
          </span>
        </div>
      </template>

      <!-- 上次跟进时间 -->
      <template #last_follow_time="{ row }">
        <span class="text-gray-500 text-sm">{{ row.last_follow_time || '—' }}</span>
      </template>

      <!-- 操作列 -->
      <template #actions="{ row }">
        <div class="flex items-center gap-2">
          <button
            v-if="row.customer_status !== '已成交'"
            class="text-warning text-sm hover:text-warning/70 transition-colors cursor-pointer"
            @click.stop="openFollowModal(row)"
          >
            跟进
          </button>
          <button
            class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
            @click.stop="router.push({ name: 'quoteCreate', query: { customerId: row.id, customerName: row.customer_name } })"
          >
            去报价
          </button>
          <button
            class="text-success text-sm hover:text-success/70 transition-colors cursor-pointer"
            @click.stop="router.push({ name: 'quoteHistory', query: { customerId: row.id } })"
          >
            去成交
          </button>
        </div>
      </template>
    </UiAppTable>

    <!-- 分页 -->
    <div class="px-4 py-3 border-t border-gray-100">
      <UiAppPagination
        v-model:current="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        @change="handlePageChange"
      />
    </div>
  </div>

  <!-- 批量操作弹窗 -->
  <CustomerBatchModal
    ref="batchModalRef"
    v-model="showBatchModal"
    :selected-count="selectedKeys.length"
    @confirmed="handleBatchConfirmed"
  />

  <!-- 导入客户弹窗 -->
  <CustomerImportModal
    ref="importModalRef"
    v-model="showImportModal"
    @imported="handleRefresh"
  />
</template>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.2s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
