<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { Region, RegionForm, RegionStatus, Store, StoreStatus } from '@/types/config';
import { computed, reactive, ref } from 'vue';

const props = defineProps<{
  regions: Region[];
  stores: Store[];
}>();

const emit = defineEmits<{
  'update:regions': [regions: Region[]];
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

const regionColumns: TableColumn[] = [
  { key: 'region_name', title: '区域名称', sortable: true },
  { key: 'region_code', title: '区域编码' },
  { key: 'store_count', title: '包含门店数' },
  { key: 'manager_name', title: '区域负责人' },
  { key: 'status', title: '状态' },
  { key: 'created_at', title: '创建时间', sortable: true },
  { key: 'actions', title: '操作' },
];

// ── 区域新增/编辑弹窗 ──────────────────────────────────
const regionModal = ref(false);
const regionModalMode = ref<'create' | 'edit'>('create');
const editingRegionId = ref<number | null>(null);
const regionForm = reactive<RegionForm>({
  region_name: '',
  region_code: '',
  manager_name: '',
  remark: '',
});

function openCreateRegion() {
  regionModalMode.value = 'create';
  editingRegionId.value = null;
  Object.assign(regionForm, { region_name: '', region_code: '', manager_name: '', remark: '' });
  regionModal.value = true;
}

function openEditRegion(region: Region) {
  regionModalMode.value = 'edit';
  editingRegionId.value = region.id;
  Object.assign(regionForm, {
    region_name: region.region_name,
    region_code: region.region_code,
    manager_name: region.manager_name,
    remark: region.remark,
  });
  regionModal.value = true;
}

function saveRegion() {
  if (!regionForm.region_name || !regionForm.region_code) { return; }
  const updated = [...props.regions];
  if (regionModalMode.value === 'create') {
    updated.push({
      id: Date.now(),
      region_name: regionForm.region_name,
      region_code: regionForm.region_code,
      manager_name: regionForm.manager_name,
      status: '启用',
      created_at: new Date().toISOString().slice(0, 10),
      remark: regionForm.remark,
    });
  } else if (editingRegionId.value !== null) {
    const idx = updated.findIndex(r => r.id === editingRegionId.value);
    if (idx !== -1) {
      updated[idx] = {
        ...updated[idx],
        region_name: regionForm.region_name,
        region_code: regionForm.region_code,
        manager_name: regionForm.manager_name,
        remark: regionForm.remark,
      };
    }
  }
  emit('update:regions', updated);
  regionModal.value = false;
}

function toggleRegionStatus(region: Region) {
  const updated = props.regions.map(r =>
    r.id === region.id ? { ...r, status: (r.status === '启用' ? '禁用' : '启用') as RegionStatus } : r,
  );
  emit('update:regions', updated);
}

const regionStatusColor: Record<RegionStatus, string> = {
  启用: 'bg-success/10 text-success',
  禁用: 'bg-gray-100 text-gray-500',
};

// ── 区域 × 门店 关联管理 ─────────────────────────────────────
function getRegionStoreCount(regionId: number): number {
  return props.stores.filter(s => s.regions.some(r => r.id === regionId)).length;
}

const storeTransferModal = ref(false);
const transferRegion = ref<Region | null>(null);
const transferSelectedStoreIds = ref<number[]>([]);
const storeTransferSearch = ref('');

function openStoreTransfer(region: Region) {
  transferRegion.value = region;
  transferSelectedStoreIds.value = props.stores
    .filter(s => s.regions.some(r => r.id === region.id))
    .map(s => s.id);
  storeTransferSearch.value = '';
  storeTransferModal.value = true;
}

const filteredTransferStores = computed(() => {
  const keyword = storeTransferSearch.value.trim();
  if (!keyword) { return props.stores; }
  return props.stores.filter(s => s.store_name.includes(keyword));
});

function toggleTransferStore(storeId: number) {
  const idx = transferSelectedStoreIds.value.indexOf(storeId);
  if (idx === -1) {
    transferSelectedStoreIds.value.push(storeId);
  } else {
    transferSelectedStoreIds.value.splice(idx, 1);
  }
}

function saveStoreTransfer() {
  if (!transferRegion.value) { return; }
  const regionId = transferRegion.value.id;
  const regionObj = transferRegion.value;
  const updatedStores = props.stores.map((store) => {
    const hasRegion = store.regions.some(r => r.id === regionId);
    const shouldHave = transferSelectedStoreIds.value.includes(store.id);
    if (shouldHave && !hasRegion) {
      return { ...store, regions: [...store.regions, regionObj] };
    } else if (!shouldHave && hasRegion) {
      return { ...store, regions: store.regions.filter(r => r.id !== regionId) };
    }
    return store;
  });
  emit('update:stores', updatedStores);
  storeTransferModal.value = false;
}

const storeStatusColor: Record<StoreStatus, string> = {
  营业中: 'bg-success/10 text-success',
  临时关闭: 'bg-warning/10 text-warning',
  已关闭: 'bg-gray-100 text-gray-500',
};
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <p class="text-sm text-gray-500">
        共 {{ regions.length }} 个区域
      </p>
      <UiAppButton variant="primary" size="sm" @click="openCreateRegion">
        <i class="fa fa-plus mr-1"></i>新增区域
      </UiAppButton>
    </div>
    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <UiAppTable
        :columns="regionColumns"
        :data="sortList(regions, sortKey, sortOrder)"
        :sort-key="sortKey"
        :sort-order="sortOrder"
        @sort="handleSort"
      >
        <template #region_code="{ row }">
          <span class="font-mono">{{ row.region_code }}</span>
        </template>
        <template #store_count="{ row }">
          {{ getRegionStoreCount(row.id) }} 家
        </template>
        <template #manager_name="{ row }">
          {{ row.manager_name || '—' }}
        </template>
        <template #status="{ row }">
          <span class="px-2 py-0.5 rounded-full text-xs" :class="regionStatusColor[row.status as RegionStatus]">
            {{ row.status }}
          </span>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-3">
            <button class="text-primary text-sm hover:underline" @click.stop="openEditRegion(row)">
              编辑
            </button>
            <button
              class="text-sm hover:underline"
              :class="row.status === '启用' ? 'text-danger' : 'text-success'"
              @click.stop="toggleRegionStatus(row)"
            >
              {{ row.status === '启用' ? '禁用' : '启用' }}
            </button>
            <button class="text-purple-600 text-sm hover:underline" @click.stop="openStoreTransfer(row)">
              管理门店
            </button>
          </div>
        </template>
      </UiAppTable>
    </div>

    <!-- ── 新增/编辑区域弹窗 ──────────────────────────────── -->
    <UiAppModal
      v-model="regionModal"
      :title="regionModalMode === 'create' ? '新增区域' : '编辑区域'"
      width="520px"
    >
      <div class="space-y-4 p-1">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-gray-500 mb-1">区域名称 <span class="text-danger">*</span></label>
            <input
              v-model="regionForm.region_name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="如：华南区"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">区域编码 <span class="text-danger">*</span></label>
            <input
              v-model="regionForm.region_code"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="如：south_china"
              :disabled="regionModalMode === 'edit'"
              :class="regionModalMode === 'edit' ? 'bg-gray-50 text-gray-400' : ''"
            />
            <p v-if="regionModalMode === 'edit'" class="text-xs text-gray-400 mt-1">
              区域编码创建后不可修改
            </p>
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">区域负责人</label>
            <input
              v-model="regionForm.manager_name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="可稍后分配"
            />
          </div>
          <div class="col-span-2">
            <label class="block text-sm text-gray-500 mb-1">备注</label>
            <textarea
              v-model="regionForm.remark"
              rows="2"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
              placeholder="如：覆盖省份/城市说明"
            ></textarea>
          </div>
        </div>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="regionModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveRegion">
          保存
        </UiAppButton>
      </template>
    </UiAppModal>

    <!-- ── 管理门店穿梭框弹窗 ────────────────────────────────── -->
    <UiAppModal
      v-model="storeTransferModal"
      :title="`管理门店 — ${transferRegion?.region_name || ''}`"
      width="600px"
    >
      <div class="space-y-4 p-1">
        <div class="flex items-center gap-2">
          <div class="relative flex-1">
            <i class="fa fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-sm"></i>
            <input
              v-model="storeTransferSearch"
              type="text"
              class="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="搜索门店名称"
            />
          </div>
          <span class="text-xs text-gray-400">
            已选 {{ transferSelectedStoreIds.length }} / {{ stores.length }} 家
          </span>
        </div>
        <div class="border border-gray-200 rounded-lg max-h-72 overflow-y-auto divide-y divide-gray-100">
          <label
            v-for="store in filteredTransferStores"
            :key="store.id"
            class="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
          >
            <input
              type="checkbox"
              :checked="transferSelectedStoreIds.includes(store.id)"
              class="rounded border-gray-300 text-primary focus:ring-primary"
              @change="toggleTransferStore(store.id)"
            />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-700 truncate">
                {{ store.store_name }}
              </p>
              <p class="text-xs text-gray-400 truncate">
                {{ store.store_type }} · {{ store.address }}
              </p>
            </div>
            <span class="px-2 py-0.5 rounded-full text-xs" :class="storeStatusColor[store.status]">
              {{ store.status }}
            </span>
          </label>
          <div v-if="filteredTransferStores.length === 0" class="p-6 text-center text-sm text-gray-400">
            没有匹配的门店
          </div>
        </div>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="storeTransferModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveStoreTransfer">
          保存
        </UiAppButton>
      </template>
    </UiAppModal>
  </div>
</template>
