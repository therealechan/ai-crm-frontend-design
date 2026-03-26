<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type {
  FieldConfig,
  FieldForm,
  FieldLibrary,
  FieldSource,
  FieldType,
} from '@/types/config';
import { computed, reactive, ref } from 'vue';
import {
  FIELD_LIBRARY_OPTIONS,
  FIELD_TYPE_LABEL,
  FIELD_TYPE_OPTIONS,
} from '@/types/config';

const columns: TableColumn[] = [
  { key: 'display_name', title: '字段显示名称', sortable: true },
  { key: 'field_key', title: '字段标识' },
  { key: 'field_type', title: '字段类型' },
  { key: 'required', title: '必填' },
  { key: 'sort_order', title: '排序号', sortable: true },
  { key: 'enabled', title: '启用状态' },
  { key: 'show_in_filter', title: '显示在筛选' },
  { key: 'source', title: '字段来源' },
  { key: 'actions', title: '操作' },
];

// ── 当前激活的字段库 ──────────────────────────────────────
const activeLibrary = ref<FieldLibrary>('customer_profile');

// ── 每个字段库独立的 Mock 数据 ─────────────────────────────
const fieldsByLibrary = ref<Record<FieldLibrary, FieldConfig[]>>({
  customer_profile: [
    { id: 1, display_name: '客户姓名', field_key: 'customer_name', field_type: 'text', category: '基础信息', required: true, sort_order: 10, enabled: true, source: 'system' },
    { id: 2, display_name: '手机号', field_key: 'customer_phone', field_type: 'text', category: '基础信息', required: true, sort_order: 20, enabled: true, source: 'system' },
    { id: 3, display_name: '归属销售', field_key: 'assigned_sales', field_type: 'select', category: '基础信息', required: true, sort_order: 30, enabled: true, source: 'system' },
    { id: 4, display_name: '客户状态', field_key: 'customer_status', field_type: 'select', category: '基础信息', required: true, sort_order: 40, enabled: true, source: 'system' },
    { id: 5, display_name: '性别', field_key: 'gender', field_type: 'select', category: '基础信息', required: false, sort_order: 50, enabled: true, source: 'system', options: ['男', '女'] },
    { id: 6, display_name: '年龄', field_key: 'age', field_type: 'number', category: '基础信息', required: false, sort_order: 60, enabled: true, source: 'system' },
    { id: 7, display_name: '装修进度', field_key: 'zhuangxiu_jindu', field_type: 'select', category: '需求信息', required: false, sort_order: 70, enabled: true, source: 'custom', options: ['毛坯', '水电', '泥瓦', '木工', '油漆', '竣工', '入住'] },
    { id: 8, display_name: '预算范围', field_key: 'yusuan_fanwei', field_type: 'select', category: '需求信息', required: false, sort_order: 80, enabled: true, source: 'custom', options: ['10万以下', '10-15万', '15-20万', '20-25万', '25-30万', '30万以上'] },
    { id: 9, display_name: '房屋面积', field_key: 'fangwu_mianji', field_type: 'number', category: '基础信息', required: false, sort_order: 90, enabled: true, source: 'custom' },
    { id: 10, display_name: '所在小区', field_key: 'suozai_xiaoqu', field_type: 'text', category: '基础信息', required: false, sort_order: 100, enabled: false, source: 'custom' },
    { id: 11, display_name: '装修风格', field_key: 'zhuangxiu_fengge', field_type: 'select', category: '需求信息', required: false, sort_order: 110, enabled: false, source: 'custom', options: ['现代简约', '北欧风', '中式', '欧式', '美式'] },
    { id: 12, display_name: '客户来源', field_key: 'customer_source', field_type: 'select', category: '来源信息', required: false, sort_order: 120, enabled: true, source: 'system' },
    { id: 13, display_name: '来源渠道备注', field_key: 'source_remark', field_type: 'textarea', category: '来源信息', required: false, sort_order: 130, enabled: false, source: 'custom' },
  ],
  follow_record: [
    { id: 51, display_name: '跟进方式', field_key: 'follow_method', field_type: 'select', category: '跟进信息', required: true, sort_order: 10, enabled: true, source: 'system', options: ['电话', '微信', '到店沟通', '上门拜访', '短信', '其他'] },
    { id: 52, display_name: '跟进内容', field_key: 'follow_content', field_type: 'textarea', category: '跟进信息', required: true, sort_order: 20, enabled: true, source: 'system' },
    { id: 53, display_name: '更新客户状态', field_key: 'status_change_to', field_type: 'select', category: '状态变更', required: false, sort_order: 30, enabled: true, source: 'system', description: '可选，跟进时同步变更客户状态' },
    { id: 54, display_name: '状态变更原因', field_key: 'status_change_reason', field_type: 'text', category: '状态变更', required: false, sort_order: 40, enabled: true, source: 'system', description: '状态降级或回退时必填' },
    { id: 55, display_name: '下次跟进时间', field_key: 'next_follow_time', field_type: 'date', category: '跟进计划', required: false, sort_order: 50, enabled: true, source: 'system' },
    { id: 56, display_name: '下次跟进计划', field_key: 'next_follow_plan', field_type: 'text', category: '跟进计划', required: false, sort_order: 60, enabled: true, source: 'system' },
    { id: 57, display_name: '客户意愿度', field_key: 'customer_willingness', field_type: 'select', category: '跟进信息', required: false, sort_order: 70, enabled: false, source: 'custom', options: ['强烈', '一般', '较弱', '无意向'] },
    { id: 58, display_name: '跟进附件', field_key: 'follow_attachment', field_type: 'file', category: '跟进信息', required: false, sort_order: 80, enabled: false, source: 'custom', description: '上传跟进相关的图片或文件' },
  ],
  target_mgmt: [
    { id: 301, display_name: '目标名称', field_key: 'target_name', field_type: 'text', category: '基础信息', required: true, sort_order: 10, enabled: true, source: 'system', description: '加粗显示，可点击查看详情' },
    { id: 302, display_name: '单位', field_key: 'unit', field_type: 'text', category: '基础信息', required: true, sort_order: 20, enabled: true, source: 'system', description: '手动输入，如：万元、人、次' },
    { id: 303, display_name: '目标数值', field_key: 'target_value', field_type: 'number', category: '目标数据', required: true, sort_order: 30, enabled: true, source: 'system', description: '带单位显示' },
    { id: 304, display_name: '已完成', field_key: 'achieved_value', field_type: 'number', category: '目标数据', required: false, sort_order: 40, enabled: true, source: 'system', description: '带单位显示' },
  ],
  product_info: [
    { id: 401, display_name: '产品名称', field_key: 'product_name', field_type: 'text', category: '基础信息', required: true, sort_order: 10, enabled: true, source: 'system' },
    { id: 402, display_name: '产品品类', field_key: 'product_category', field_type: 'select', category: '基础信息', required: true, sort_order: 20, enabled: true, source: 'system' },
    { id: 403, display_name: '型号规格', field_key: 'product_spec', field_type: 'text', category: '基础信息', required: false, sort_order: 30, enabled: true, source: 'system' },
    { id: 404, display_name: '计量单位', field_key: 'product_unit', field_type: 'select', category: '基础信息', required: true, sort_order: 40, enabled: true, source: 'system' },
    { id: 405, display_name: '原价', field_key: 'original_price', field_type: 'number', category: '价格信息', required: true, sort_order: 50, enabled: true, source: 'system' },
    { id: 408, display_name: '产品卖点', field_key: 'product_selling_point', field_type: 'textarea', category: '产品描述', required: false, sort_order: 80, enabled: false, source: 'custom' },
  ],
  order_mgmt: [
    { id: 501, display_name: '订单编号', field_key: 'order_no', field_type: 'text', category: '基础信息', required: true, sort_order: 10, enabled: true, source: 'system' },
    { id: 502, display_name: '关联客户', field_key: 'order_customer', field_type: 'select', category: '基础信息', required: true, sort_order: 20, enabled: true, source: 'system' },
    { id: 503, display_name: '订单金额', field_key: 'order_amount', field_type: 'number', category: '金额信息', required: true, sort_order: 30, enabled: true, source: 'system' },
    { id: 504, display_name: '已收款金额', field_key: 'paid_amount', field_type: 'number', category: '金额信息', required: false, sort_order: 40, enabled: true, source: 'system' },
    { id: 505, display_name: '预计安装日期', field_key: 'install_date', field_type: 'date', category: '时间信息', required: false, sort_order: 50, enabled: true, source: 'custom' },
    { id: 506, display_name: '订单备注', field_key: 'order_remark', field_type: 'textarea', category: '备注', required: false, sort_order: 60, enabled: false, source: 'custom' },
  ],
});

// 当前字段库的字段列表（根据 activeLibrary 动态切换）
const fields = computed(() => fieldsByLibrary.value[activeLibrary.value] ?? []);

// ── 排序 ──────────────────────────────────────────────────
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);

function handleSort(key: string, order: 'asc' | 'desc' | null) {
  sortKey.value = key;
  sortOrder.value = order;
}

const sortedFields = computed(() => {
  if (!sortKey.value || !sortOrder.value) { return fields.value; }
  const key = sortKey.value as keyof FieldConfig;
  const dir = sortOrder.value === 'asc' ? 1 : -1;
  return [...fields.value].sort((a, b) => {
    const va = a[key] ?? '';
    const vb = b[key] ?? '';
    return va < vb ? -dir : va > vb ? dir : 0;
  });
});

// ── 统计 ──────────────────────────────────────────────────
const totalCount = computed(() => fields.value.length);
const enabledCount = computed(() => fields.value.filter(f => f.enabled).length);
const disabledCount = computed(() => fields.value.filter(f => !f.enabled).length);

// ── 分页 ─────────────────────────────────────────────────
const currentPage = ref(1);
const pageSize = 10;
const pagedFields = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return sortedFields.value.slice(start, start + pageSize);
});

// ── 字段弹窗 ──────────────────────────────────────────────
const fieldModal = ref(false);
const fieldModalMode = ref<'create' | 'edit'>('create');
const editingFieldId = ref<number | null>(null);
const fieldForm = reactive<FieldForm>({
  display_name: '',
  field_key: '',
  field_type: '',
  required: false,
  show_in_filter: false,
  sort_order: 100,
  description: '',
  options: [],
});
const newOptionText = ref('');

function openCreateField() {
  fieldModalMode.value = 'create';
  editingFieldId.value = null;
  Object.assign(fieldForm, {
    display_name: '',
    field_key: '',
    field_type: '',
    required: false,
    show_in_filter: false,
    sort_order: 100,
    description: '',
    options: [],
  });
  newOptionText.value = '';
  fieldModal.value = true;
}

function openEditField(field: FieldConfig) {
  fieldModalMode.value = 'edit';
  editingFieldId.value = field.id;
  Object.assign(fieldForm, {
    display_name: field.display_name,
    field_key: field.field_key,
    field_type: field.field_type,
    required: field.required,
    show_in_filter: field.show_in_filter ?? false,
    sort_order: field.sort_order,
    description: field.description ?? '',
    options: [...(field.options ?? [])],
  });
  newOptionText.value = '';
  fieldModal.value = true;
}

function addOption() {
  if (newOptionText.value.trim()) {
    fieldForm.options.push(newOptionText.value.trim());
    newOptionText.value = '';
  }
}

function removeOption(idx: number) {
  fieldForm.options.splice(idx, 1);
}

const needsOptions = computed(() =>
  fieldForm.field_type === 'select' || fieldForm.field_type === 'multi_select',
);

function saveField() {
  if (!fieldForm.display_name || !fieldForm.field_type) { return; }
  const currentList = fieldsByLibrary.value[activeLibrary.value];
  if (fieldModalMode.value === 'create') {
    currentList.push({
      id: Date.now(),
      display_name: fieldForm.display_name,
      field_key: fieldForm.field_key,
      field_type: fieldForm.field_type as FieldType,
      category: '',
      required: fieldForm.required,
      show_in_filter: fieldForm.show_in_filter,
      sort_order: fieldForm.sort_order,
      enabled: true,
      source: 'custom' as FieldSource,
      options: needsOptions.value ? [...fieldForm.options] : undefined,
      description: fieldForm.description || undefined,
    });
  } else if (editingFieldId.value !== null) {
    const idx = currentList.findIndex(f => f.id === editingFieldId.value);
    if (idx !== -1) {
      currentList[idx] = {
        ...currentList[idx],
        display_name: fieldForm.display_name,
        show_in_filter: fieldForm.show_in_filter,
        sort_order: fieldForm.sort_order,
        description: fieldForm.description || undefined,
        options: needsOptions.value ? [...fieldForm.options] : undefined,
      };
    }
  }
  fieldModal.value = false;
}

function toggleField(field: FieldConfig) {
  field.enabled = !field.enabled;
}

// ── 字段来源标签 ──────────────────────────────────────────
const sourceLabel: Record<FieldSource, string> = {
  system: '系统固定',
  custom: '自定义',
};

const sourceColor: Record<FieldSource, string> = {
  system: 'bg-primary/10 text-primary',
  custom: 'bg-purple/10 text-purple',
};
</script>

<template>
  <div class="space-y-4">
    <!-- 字段库分类切换 -->
    <div class="bg-white rounded-xl shadow-sm p-4">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="lib in FIELD_LIBRARY_OPTIONS"
          :key="lib.value"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
          :class="activeLibrary === lib.value
            ? 'bg-primary text-white'
            : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'"
          @click="activeLibrary = lib.value; currentPage = 1"
        >
          {{ lib.label }}
        </button>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="flex justify-between items-center">
      <div class="text-sm text-gray-500">
        当前字段库共
        <span class="text-primary font-bold">{{ totalCount }}</span>
        个字段，其中启用
        <span class="text-success font-bold">{{ enabledCount }}</span>
        个，禁用
        <span class="text-gray-500 font-bold">{{ disabledCount }}</span>
        个
      </div>
      <div class="flex gap-2">
        <UiAppButton
          v-if="activeLibrary !== 'target_mgmt'"
          variant="primary"
          size="sm"
          @click="openCreateField"
        >
          <i class="fa fa-plus mr-1"></i>新增自定义字段
        </UiAppButton>
      </div>
    </div>

    <!-- 字段列表 -->
    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <UiAppTable
        :columns="columns"
        :data="pagedFields"
        :sort-key="sortKey"
        :sort-order="sortOrder"
        @sort="handleSort"
      >
        <template #field_key="{ row }">
          <span class="text-xs text-gray-400 font-mono">{{ row.field_key }}</span>
        </template>
        <template #field_type="{ row }">
          {{ FIELD_TYPE_LABEL[row.field_type as FieldType] }}
        </template>
        <template #required="{ row }">
          <span :class="row.required ? 'text-danger font-medium' : 'text-gray-400'">
            {{ row.required ? '是' : '否' }}
          </span>
        </template>
        <template #enabled="{ row }">
          <span
            class="px-2 py-0.5 rounded-full text-xs"
            :class="row.enabled ? 'bg-success/10 text-success' : 'bg-gray-100 text-gray-500'"
          >
            {{ row.enabled ? '已启用' : '已禁用' }}
          </span>
        </template>
        <template #show_in_filter="{ row }">
          <button
            class="relative w-10 h-5 rounded-full transition-colors"
            :class="row.show_in_filter ? 'bg-primary' : 'bg-gray-300'"
            @click.stop="row.show_in_filter = !row.show_in_filter"
          >
            <span
              class="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
              :class="row.show_in_filter ? 'translate-x-5' : 'translate-x-0.5'"
            ></span>
          </button>
        </template>
        <template #source="{ row }">
          <span class="px-2 py-0.5 rounded-full text-xs" :class="sourceColor[row.source as FieldSource]">
            {{ sourceLabel[row.source as FieldSource] }}
          </span>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-3">
            <button class="text-primary text-sm hover:underline" @click.stop="openEditField(row)">
              编辑
            </button>
            <button
              v-if="row.source !== 'system'"
              class="text-sm hover:underline"
              :class="row.enabled ? 'text-danger' : 'text-success'"
              @click.stop="toggleField(row)"
            >
              {{ row.enabled ? '禁用' : '启用' }}
            </button>
            <span v-else class="text-gray-300 text-sm cursor-not-allowed">禁用</span>
          </div>
        </template>
      </UiAppTable>
      <!-- 分页 -->
      <div class="flex justify-between items-center px-4 py-3 border-t border-gray-200">
        <div class="text-sm text-gray-500">
          共 {{ totalCount }} 条记录
        </div>
        <UiAppPagination
          v-model:current="currentPage"
          :total="totalCount"
          :page-size="pageSize"
        />
      </div>
    </div>

    <!-- ── 新增/编辑字段弹窗 ──────────────────────────────── -->
    <UiAppModal
      v-model="fieldModal"
      :title="fieldModalMode === 'create' ? '新增自定义字段' : '编辑字段'"
      width="560px"
    >
      <div class="space-y-4 p-1">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-gray-500 mb-1">字段显示名称 <span class="text-danger">*</span></label>
            <input
              v-model="fieldForm.display_name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="如：装修风格"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">
              字段唯一标识
              <span v-if="fieldModalMode === 'create'" class="text-danger">*</span>
              <span v-else class="text-gray-400 text-xs ml-1">（创建后不可修改）</span>
            </label>
            <input
              v-model="fieldForm.field_key"
              type="text"
              :disabled="fieldModalMode === 'edit'"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary disabled:bg-gray-50 disabled:text-gray-400"
              placeholder="如：zhuangxiu_fengge"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">字段类型 <span class="text-danger">*</span></label>
            <select
              v-model="fieldForm.field_type"
              :disabled="fieldModalMode === 'edit'"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary disabled:bg-gray-50"
            >
              <option value="">
                请选择
              </option>
              <option v-for="opt in FIELD_TYPE_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">排序号 <span class="text-danger">*</span></label>
            <input
              v-model.number="fieldForm.sort_order"
              type="number"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="数字越小越靠前"
            />
          </div>
          <div class="flex items-center gap-3 pt-5">
            <label class="text-sm text-gray-500">是否必填</label>
            <button
              class="relative w-10 h-5 rounded-full transition-colors"
              :class="fieldForm.required ? 'bg-primary' : 'bg-gray-300'"
              @click="fieldForm.required = !fieldForm.required"
            >
              <span
                class="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                :class="fieldForm.required ? 'translate-x-5' : 'translate-x-0.5'"
              ></span>
            </button>
          </div>
          <div class="flex items-center gap-3 pt-5">
            <label class="text-sm text-gray-500">是否显示在筛选条件</label>
            <button
              class="relative w-10 h-5 rounded-full transition-colors"
              :class="fieldForm.show_in_filter ? 'bg-primary' : 'bg-gray-300'"
              @click="fieldForm.show_in_filter = !fieldForm.show_in_filter"
            >
              <span
                class="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                :class="fieldForm.show_in_filter ? 'translate-x-5' : 'translate-x-0.5'"
              ></span>
            </button>
          </div>
          <div class="col-span-2">
            <label class="block text-sm text-gray-500 mb-1">字段说明</label>
            <input
              v-model="fieldForm.description"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="表单中字段下方显示的提示文字（可选）"
            />
          </div>
        </div>

        <!-- 选项配置（单选/多选类型时显示） -->
        <div v-if="needsOptions" class="border border-gray-200 rounded-lg p-4">
          <p class="text-sm font-medium text-gray-600 mb-3">
            字段选项配置
          </p>
          <div class="space-y-2 mb-3">
            <div
              v-for="(opt, idx) in fieldForm.options"
              :key="idx"
              class="flex items-center gap-2"
            >
              <span class="flex-1 text-sm text-gray-700 px-3 py-1.5 bg-gray-50 rounded-lg">{{ opt }}</span>
              <button class="text-danger hover:text-danger/80 text-sm" @click="removeOption(idx)">
                <i class="fa fa-times"></i>
              </button>
            </div>
            <div v-if="fieldForm.options.length === 0" class="text-sm text-gray-400 text-center py-2">
              暂无选项，请点击下方添加
            </div>
          </div>
          <div class="flex gap-2">
            <input
              v-model="newOptionText"
              type="text"
              class="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="输入选项文字后点击添加"
              @keyup.enter="addOption"
            />
            <UiAppButton variant="default" size="sm" @click="addOption">
              添加选项
            </UiAppButton>
          </div>
        </div>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="fieldModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveField">
          保存
        </UiAppButton>
      </template>
    </UiAppModal>
  </div>
</template>
