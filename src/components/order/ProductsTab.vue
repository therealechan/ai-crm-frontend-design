<script lang="ts" setup>
import type { FilterItem } from '@/components/business/SearchFilter.vue';
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type {
  ProductForm,
  ProductListItem,
  ProductListParams,
  ProductStatus,
} from '@/types/order';
import { computed, reactive, ref } from 'vue';
import {
  PRODUCT_CATEGORY_GROUPS,
  PRODUCT_CATEGORY_OPTIONS,
  PRODUCT_UNIT_OPTIONS,
} from '@/types/order';

// ── 模拟数据 ──
const mockProducts = reactive<ProductListItem[]>([
  {
    id: 1,
    product_image: '',
    product_name: '欧式全屋定制木门套装',
    category: '全屋定制',
    model_spec: 'GH-M2026-A',
    unit: '套',
    original_price: 12800,
    status: '上架',
    created_at: '2026-01-10',
    updated_at: '2026-01-10',
  },
  {
    id: 2,
    product_image: '',
    product_name: '断桥铝合金推拉窗',
    category: '系统门窗',
    model_spec: 'SY-TC8860',
    unit: '㎡',
    original_price: 880,
    status: '上架',
    created_at: '2026-01-12',
    updated_at: '2026-01-12',
  },
  {
    id: 3,
    product_image: '',
    product_name: '整体衣柜定制（标准款）',
    category: '衣柜橱柜',
    model_spec: 'YG-STD-2026',
    unit: '㎡',
    original_price: 2600,
    status: '上架',
    created_at: '2026-01-15',
    updated_at: '2026-01-15',
  },
  {
    id: 4,
    product_image: '',
    product_name: '实木沙发（三人位）',
    category: '成品家居',
    model_spec: 'SF-OAK-3P',
    unit: '件',
    original_price: 18500,
    status: '下架',
    created_at: '2026-02-01',
    updated_at: '2026-02-01',
  },
  {
    id: 5,
    product_image: '',
    product_name: '铝合金折叠门',
    category: '系统门窗',
    model_spec: 'ZD-ALU-280',
    unit: '㎡',
    original_price: 1200,
    status: '上架',
    created_at: '2026-02-10',
    updated_at: '2026-02-10',
  },
]);

// ── 筛选 ──
const filters = ref<FilterItem[]>([
  {
    key: 'category',
    label: '产品品类',
    type: 'select',
    options: [{ label: '全部品类', value: '' }, ...PRODUCT_CATEGORY_OPTIONS],
  },
  {
    key: 'status',
    label: '产品状态',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '上架', value: '上架' },
      { label: '下架', value: '下架' },
    ],
  },
  {
    key: 'keyword',
    label: '关键词搜索',
    type: 'input',
    placeholder: '产品名称/型号搜索',
  },
]);

const params = reactive<ProductListParams>({
  page: 1,
  pageSize: 10,
  category: '',
  status: '',
  keyword: '',
});

const filterValues = reactive<Record<string, any>>({
  category: '',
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

const filteredProducts = computed(() => {
  let result = mockProducts as ProductListItem[];
  if (params.category) {
    result = result.filter(p => p.category === params.category);
  }
  if (params.status) {
    result = result.filter(p => p.status === params.status);
  }
  if (params.keyword) {
    const kw = params.keyword.toLowerCase();
    result = result.filter(p =>
      p.product_name.toLowerCase().includes(kw) || p.model_spec.toLowerCase().includes(kw),
    );
  }
  return result;
});

const total = computed(() => filteredProducts.value.length);

const columns: TableColumn[] = [
  { key: 'product_image', title: '产品图片', width: '80px', align: 'center' },
  { key: 'product_name', title: '产品名称', width: '200px', sortable: true },
  { key: 'category', title: '所属品类', width: '100px' },
  { key: 'model_spec', title: '型号规格', width: '140px' },
  { key: 'unit', title: '计量单位', width: '80px', align: 'center' },
  { key: 'original_price', title: '原价', width: '100px', align: 'right', sortable: true },
  { key: 'status', title: '上架状态', width: '80px', align: 'center' },
  { key: 'actions', title: '操作', width: '120px', fixed: 'right', align: 'center' },
];

function handleFilter(vals: Record<string, any>) {
  params.category = vals.category ?? '';
  params.status = vals.status ?? '';
  params.keyword = vals.keyword ?? '';
  params.page = 1;
}

function handleReset() {
  params.category = '';
  params.status = '';
  params.keyword = '';
  params.page = 1;
}

function toggleProductStatus(row: ProductListItem) {
  const newStatus: ProductStatus = row.status === '上架' ? '下架' : '上架';
  const idx = mockProducts.findIndex(p => p.id === row.id);
  if (idx !== -1) {
    mockProducts[idx].status = newStatus;
  }
}

// ── 新增/编辑产品弹窗 ──
const showModal = ref(false);
const modalTitle = ref('新增产品');
const editId = ref<number | null>(null);
const formLoading = ref(false);

function defaultForm(): ProductForm {
  return {
    product_name: '',
    category: '',
    model_spec: '',
    description: '',
    unit: '㎡',
    original_price: null,
    product_images: [],
    status: '上架',
  };
}

const form = reactive<ProductForm>(defaultForm());

function openCreate() {
  modalTitle.value = '新增产品';
  editId.value = null;
  Object.assign(form, defaultForm());
  showModal.value = true;
}

function openEdit(row: ProductListItem) {
  modalTitle.value = '编辑产品';
  editId.value = row.id;
  Object.assign(form, {
    product_name: row.product_name,
    category: row.category,
    model_spec: row.model_spec,
    description: '',
    unit: row.unit,
    original_price: row.original_price,
    product_images: row.product_image ? [row.product_image] : [],
    status: row.status,
  });
  showModal.value = true;
}

function handleSubmit() {
  formLoading.value = true;
  setTimeout(() => {
    formLoading.value = false;
    showModal.value = false;
  }, 800);
}

function handleImageUpload(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    console.warn('图片大小不能超过 2MB');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    if (ev.target?.result && form.product_images.length < 5) {
      form.product_images.push(ev.target.result as string);
    }
  };
  reader.readAsDataURL(file);
  input.value = '';
}

// ── 导入产品弹窗 ──
const showImportModal = ref(false);
const importFile = ref<File | null>(null);
const importLoading = ref(false);

function openImport() {
  importFile.value = null;
  showImportModal.value = true;
}

function handleImportFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  importFile.value = input.files?.[0] ?? null;
}

function handleImportSubmit() {
  if (!importFile.value) {
    return;
  }
  importLoading.value = true;
  setTimeout(() => {
    importLoading.value = false;
    showImportModal.value = false;
  }, 800);
}

// 暴露给父组件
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

  <!-- 产品列表 -->
  <div class="bg-white rounded-xl shadow-sm overflow-hidden">
    <UiAppTable
      :columns="columns"
      :data="filteredProducts"
      :loading="loading"
      :sort-key="sortKey"
      :sort-order="sortOrder"
      @sort="handleSort"
    >
      <template #product_image="{ row }">
        <div class="flex items-center justify-center">
          <div
            v-if="!row.product_image"
            class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-300"
          >
            <i class="fa fa-image text-lg"></i>
          </div>
          <img
            v-else
            :src="row.product_image"
            alt="产品图片"
            class="w-12 h-12 rounded-lg object-cover"
          />
        </div>
      </template>

      <template #product_name="{ row }">
        <span class="font-medium text-gray-700">{{ row.product_name }}</span>
      </template>

      <template #original_price="{ row }">
        <span class="text-gray-500">¥{{ row.original_price.toLocaleString() }}</span>
      </template>

      <template #status="{ row }">
        <UiAppBadge :type="row.status === '上架' ? 'success' : 'default'">
          {{ row.status }}
        </UiAppBadge>
      </template>

      <template #actions="{ row }">
        <div class="flex items-center justify-center gap-2">
          <UiAppButton variant="link" size="sm" @click.stop="openEdit(row)">
            编辑
          </UiAppButton>
          <UiAppButton
            variant="link"
            size="sm"
            :class="row.status === '上架' ? 'text-warning!' : 'text-success!'"
            @click.stop="toggleProductStatus(row)"
          >
            {{ row.status === '上架' ? '下架' : '上架' }}
          </UiAppButton>
        </div>
      </template>
    </UiAppTable>

    <div class="px-4 py-3 border-t border-gray-100">
      <UiAppPagination v-model:current="params.page" :total="total" :page-size="params.pageSize" />
    </div>
  </div>

  <!-- 新增/编辑产品弹窗 -->
  <UiAppModal
    v-model="showModal"
    :title="modalTitle"
    width="600px"
    confirm-text="保存"
    :confirm-loading="formLoading"
    @confirm="handleSubmit"
  >
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          产品名称 <span class="text-danger">*</span>
        </label>
        <input
          v-model="form.product_name"
          type="text"
          placeholder="请输入产品名称"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            所属品类 <span class="text-danger">*</span>
          </label>
          <select
            v-model="form.category"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option value="">
              请选择品类
            </option>
            <optgroup
              v-for="group in PRODUCT_CATEGORY_GROUPS"
              :key="group.label"
              :label="group.label"
            >
              <option v-for="opt in group.options" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </optgroup>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            计量单位 <span class="text-danger">*</span>
          </label>
          <select
            v-model="form.unit"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option v-for="opt in PRODUCT_UNIT_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">型号规格</label>
        <input
          v-model="form.model_spec"
          type="text"
          placeholder="请输入型号规格"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          原价（元） <span class="text-danger">*</span>
        </label>
        <input
          v-model.number="form.original_price"
          type="number"
          min="0"
          placeholder="0"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">产品描述</label>
        <textarea
          v-model="form.description"
          rows="3"
          placeholder="请输入产品描述（可选）"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
        ></textarea>
      </div>

      <!-- 产品图片上传 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          产品图片
          <span class="text-xs text-gray-400 font-normal ml-1">最多5张，单张不超过2MB</span>
        </label>
        <div class="flex flex-wrap gap-2">
          <!-- 已上传图片预览 -->
          <div
            v-for="(img, idx) in form.product_images"
            :key="idx"
            class="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200 group"
          >
            <img :src="img" alt="产品图片" class="w-full h-full object-cover" />
            <button
              type="button"
              class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              @click="form.product_images.splice(idx, 1)"
            >
              <i class="fa fa-trash text-white text-xs"></i>
            </button>
          </div>
          <!-- 上传按钮（未超过5张时显示） -->
          <label
            v-if="form.product_images.length < 5"
            class="w-16 h-16 rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 hover:border-primary hover:bg-blue-50 flex flex-col items-center justify-center cursor-pointer transition-colors"
          >
            <i class="fa fa-plus text-gray-300 text-lg"></i>
            <span class="text-xs text-gray-400 mt-0.5">上传</span>
            <input
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleImageUpload"
            />
          </label>
        </div>
      </div>

      <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div>
          <p class="text-sm font-medium text-gray-700">
            上架状态
          </p>
          <p class="text-xs text-gray-400 mt-0.5">
            关闭后该产品不可在报价单中选择
          </p>
        </div>
        <button
          class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer"
          :class="form.status === '上架' ? 'bg-primary' : 'bg-gray-200'"
          @click="form.status = form.status === '上架' ? '下架' : '上架'"
        >
          <span
            class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform"
            :class="form.status === '上架' ? 'translate-x-6' : 'translate-x-1'"
          ></span>
        </button>
      </div>
    </div>
  </UiAppModal>

  <!-- 导入产品弹窗 -->
  <UiAppModal
    v-model="showImportModal"
    title="导入产品"
    width="480px"
    confirm-text="开始导入"
    :confirm-loading="importLoading"
    :confirm-disabled="!importFile"
    @confirm="handleImportSubmit"
  >
    <div class="space-y-4">
      <div class="p-4 bg-blue-50 rounded-lg flex items-start gap-3">
        <i class="fa fa-info-circle text-primary mt-0.5 shrink-0"></i>
        <div class="text-sm text-gray-600 leading-relaxed">
          请下载模板文件，按照格式填写产品数据后上传。支持 <span class="font-medium">.xlsx</span>、<span class="font-medium">.xls</span> 格式，单次最多导入 <span class="font-medium">500</span> 条记录。
        </div>
      </div>

      <div>
        <a
          href="#"
          class="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          @click.prevent
        >
          <i class="fa fa-download"></i>下载导入模板
        </a>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">选择文件</label>
        <label
          class="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors"
          :class="importFile ? 'border-primary bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-primary hover:bg-blue-50'"
        >
          <template v-if="importFile">
            <i class="fa fa-file-excel-o text-2xl text-primary mb-2"></i>
            <p class="text-sm font-medium text-primary">{{ importFile.name }}</p>
            <p class="text-xs text-gray-400 mt-0.5">点击重新选择</p>
          </template>
          <template v-else>
            <i class="fa fa-cloud-upload text-2xl text-gray-300 mb-2"></i>
            <p class="text-sm text-gray-500">点击或拖拽文件到此处上传</p>
            <p class="text-xs text-gray-400 mt-0.5">支持 .xlsx、.xls 格式</p>
          </template>
          <input
            type="file"
            accept=".xlsx,.xls"
            class="hidden"
            @change="handleImportFileChange"
          />
        </label>
      </div>
    </div>
  </UiAppModal>
</template>
