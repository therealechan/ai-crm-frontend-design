<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { Region, Store, StoreForm, StoreStatus, StoreType } from '@/types/config';
import { reactive, ref } from 'vue';
import { STORE_TYPE_OPTIONS } from '@/types/config';

const props = defineProps<{
  stores: Store[];
  enabledRegions: Region[];
}>();

const emit = defineEmits<{
  'update:stores': [stores: Store[]];
}>();

// ── 排序 ─────────────────────────────────────────────
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);

function handleSort(key: string, order: 'asc' | 'desc' | null) {
  sortKey.value = key;
  sortOrder.value = order;
}

function sortList<T extends Record<string, any>>(list: T[], key: string, order: 'asc' | 'desc' | null): T[] {
  if (!key || !order) { return list; }
  const dir = order === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    const va = a[key] ?? '';
    const vb = b[key] ?? '';
    return va < vb ? -dir : va > vb ? dir : 0;
  });
}

const storeColumns: TableColumn[] = [
  { key: 'store_name', title: '门店名称', sortable: true },
  { key: 'store_type', title: '门店类型' },
  { key: 'regions_display', title: '所属区域' },
  { key: 'manager_name', title: '店长' },
  { key: 'open_date', title: '开业时间', sortable: true },
  { key: 'status', title: '状态' },
  { key: 'actions', title: '操作' },
];

const storeStatusColor: Record<StoreStatus, string> = {
  营业中: 'bg-success/10 text-success',
  临时关闭: 'bg-warning/10 text-warning',
  已关闭: 'bg-gray-100 text-gray-500',
};

// ── 门店新增/编辑弹窗 ──────────────────────────────────
const storeModal = ref(false);
const storeModalMode = ref<'create' | 'edit'>('create');
const editingStoreId = ref<number | null>(null);
const storeForm = reactive<StoreForm>({
  store_name: '',
  store_type: '',
  region_ids: [],
  address: '',
  manager_name: '',
  open_date: '',
});

function openCreateStore() {
  storeModalMode.value = 'create';
  editingStoreId.value = null;
  Object.assign(storeForm, { store_name: '', store_type: '', region_ids: [] as number[], address: '', manager_name: '', open_date: '' });
  storeModal.value = true;
}

function openEditStore(store: Store) {
  storeModalMode.value = 'edit';
  editingStoreId.value = store.id;
  Object.assign(storeForm, {
    store_name: store.store_name,
    store_type: store.store_type,
    region_ids: store.regions.map(r => r.id),
    address: store.address,
    manager_name: store.manager_name,
    open_date: store.open_date,
  });
  storeModal.value = true;
}

function toggleStoreRegion(regionId: number) {
  const idx = storeForm.region_ids.indexOf(regionId);
  if (idx === -1) {
    storeForm.region_ids.push(regionId);
  } else {
    storeForm.region_ids.splice(idx, 1);
  }
}

function saveStore() {
  if (!storeForm.store_name || !storeForm.store_type || storeForm.region_ids.length === 0 || !storeForm.address) { return; }
  const selectedRegions = props.enabledRegions.filter(r => storeForm.region_ids.includes(r.id));
  const updated = [...props.stores];
  if (storeModalMode.value === 'create') {
    updated.push({
      id: Date.now(),
      store_name: storeForm.store_name,
      store_type: storeForm.store_type as StoreType,
      regions: selectedRegions,
      address: storeForm.address,
      manager_name: storeForm.manager_name,
      open_date: storeForm.open_date,
      status: '营业中',
    });
  } else if (editingStoreId.value !== null) {
    const idx = updated.findIndex(s => s.id === editingStoreId.value);
    if (idx !== -1) {
      updated[idx] = {
        ...updated[idx],
        store_name: storeForm.store_name,
        store_type: storeForm.store_type as StoreType,
        regions: selectedRegions,
        address: storeForm.address,
        manager_name: storeForm.manager_name,
        open_date: storeForm.open_date,
      };
    }
  }
  emit('update:stores', updated);
  storeModal.value = false;
}

function toggleStoreStatus(store: Store) {
  const updated = props.stores.map(s =>
    s.id === store.id ? { ...s, status: (s.status === '营业中' ? '临时关闭' : '营业中') as StoreStatus } : s,
  );
  emit('update:stores', updated);
}

// ── 批量导入 ──────────────────────────────────────────────
const storeImportModal = ref(false);

function handleStoreImported(newStores: Store[]) {
  emit('update:stores', [...props.stores, ...newStores]);
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <p class="text-sm text-gray-500">
        共 {{ stores.length }} 家门店
      </p>
      <div class="flex gap-2">
        <UiAppButton variant="default" size="sm" @click="storeImportModal = true">
          <i class="fa fa-upload mr-1"></i>导入门店
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="openCreateStore">
          <i class="fa fa-plus mr-1"></i>新增门店
        </UiAppButton>
      </div>
    </div>
    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <UiAppTable
        :columns="storeColumns"
        :data="sortList(stores, sortKey, sortOrder)"
        :sort-key="sortKey"
        :sort-order="sortOrder"
        @sort="handleSort"
      >
        <template #regions_display="{ row }">
          <div class="flex flex-wrap gap-1">
            <span
              v-for="region in row.regions"
              :key="region.id"
              class="px-1.5 py-0.5 rounded text-xs bg-primary/10 text-primary"
            >{{ region.region_name }}</span>
            <span v-if="row.regions.length === 0" class="text-gray-400">—</span>
          </div>
        </template>
        <template #manager_name="{ row }">
          {{ row.manager_name || '—' }}
        </template>
        <template #open_date="{ row }">
          {{ row.open_date || '—' }}
        </template>
        <template #status="{ row }">
          <span class="px-2 py-0.5 rounded-full text-xs" :class="storeStatusColor[row.status as StoreStatus]">
            {{ row.status }}
          </span>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-3">
            <button class="text-primary text-sm hover:underline" @click.stop="openEditStore(row)">
              编辑
            </button>
            <button
              class="text-sm hover:underline"
              :class="row.status === '营业中' ? 'text-danger' : 'text-success'"
              @click.stop="toggleStoreStatus(row)"
            >
              {{ row.status === '营业中' ? '停业' : '恢复' }}
            </button>
          </div>
        </template>
      </UiAppTable>
    </div>

    <!-- ── 新增/编辑门店弹窗 ──────────────────────────────── -->
    <UiAppModal
      v-model="storeModal"
      :title="storeModalMode === 'create' ? '新增门店' : '编辑门店'"
      width="560px"
    >
      <div class="space-y-4 p-1">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-gray-500 mb-1">门店名称 <span class="text-danger">*</span></label>
            <input
              v-model="storeForm.store_name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="请输入门店名称"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">门店类型 <span class="text-danger">*</span></label>
            <select
              v-model="storeForm.store_type"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              <option value="">
                请选择
              </option>
              <option v-for="opt in STORE_TYPE_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <div class="col-span-2">
            <label class="block text-sm text-gray-500 mb-1">所属区域 <span class="text-danger">*</span></label>
            <div class="flex flex-wrap gap-2 p-2 border border-gray-200 rounded-lg min-h-[38px]">
              <label
                v-for="region in enabledRegions"
                :key="region.id"
                class="flex items-center gap-1.5 cursor-pointer text-sm px-2 py-1 rounded-md transition-colors"
                :class="storeForm.region_ids.includes(region.id) ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-gray-50'"
              >
                <input
                  type="checkbox"
                  :checked="storeForm.region_ids.includes(region.id)"
                  class="rounded border-gray-300 text-primary focus:ring-primary"
                  @change="toggleStoreRegion(region.id)"
                />
                {{ region.region_name }}
              </label>
              <span v-if="enabledRegions.length === 0" class="text-xs text-gray-400">暂无可选区域，请先在区域管理中新增</span>
            </div>
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">店长</label>
            <input
              v-model="storeForm.manager_name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="可稍后分配"
            />
          </div>
          <div class="col-span-2">
            <label class="block text-sm text-gray-500 mb-1">详细地址 <span class="text-danger">*</span></label>
            <input
              v-model="storeForm.address"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="请输入详细地址"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">开业时间</label>
            <input
              v-model="storeForm.open_date"
              type="date"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="storeModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveStore">
          保存
        </UiAppButton>
      </template>
    </UiAppModal>

    <!-- ── 门店批量导入弹窗 ──────────────────────────────────── -->
    <ConfigStoreImportModal
      v-model="storeImportModal"
      :stores="stores"
      :enabled-regions="enabledRegions"
      @imported="handleStoreImported"
    />
  </div>
</template>
