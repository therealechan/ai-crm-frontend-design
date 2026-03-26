<script lang="ts" setup>
import type {
  EnumItem,
  LossWarningConfig,
  ProductCategory,
  WarningFieldType,
} from '@/types/config';
import { computed, ref } from 'vue';
import {
  CUSTOMER_STATUS_ENUM_ITEMS,
  WARNING_FIELD_TYPE_LABELS,
} from '@/types/config';

// ── 产品品类管理 ──────────────────────────────────────────
const categories = ref<ProductCategory[]>([
  {
    id: 1,
    name: '全屋定制',
    parent_id: null,
    enabled: true,
    min_discount: 82,
    children: [
      {
        id: 11,
        name: '衣柜',
        parent_id: 1,
        enabled: true,
        children: [
          { id: 111, name: '平开门衣柜', parent_id: 11, enabled: true },
          { id: 112, name: '推拉门衣柜', parent_id: 11, enabled: true },
          { id: 113, name: '步入式衣帽间', parent_id: 11, enabled: true },
        ],
      },
      {
        id: 12,
        name: '橱柜',
        parent_id: 1,
        enabled: true,
        children: [
          { id: 121, name: '一字型橱柜', parent_id: 12, enabled: true },
          { id: 122, name: 'L型橱柜', parent_id: 12, enabled: true },
          { id: 123, name: 'U型橱柜', parent_id: 12, enabled: true },
        ],
      },
      { id: 13, name: '书柜', parent_id: 1, enabled: true },
      { id: 14, name: '电视柜', parent_id: 1, enabled: true },
      { id: 15, name: '玄关柜', parent_id: 1, enabled: false },
    ],
  },
  {
    id: 2,
    name: '系统门窗',
    parent_id: null,
    enabled: true,
    min_discount: 80,
    children: [
      {
        id: 21,
        name: '系统窗',
        parent_id: 2,
        enabled: true,
        children: [
          { id: 211, name: '断桥铝窗', parent_id: 21, enabled: true },
          { id: 212, name: '铝木复合窗', parent_id: 21, enabled: true },
        ],
      },
      {
        id: 22,
        name: '阳台门',
        parent_id: 2,
        enabled: true,
        children: [
          { id: 221, name: '折叠门', parent_id: 22, enabled: true },
          { id: 222, name: '推拉门', parent_id: 22, enabled: true },
        ],
      },
      { id: 23, name: '入户门', parent_id: 2, enabled: true },
      { id: 24, name: '推拉门', parent_id: 2, enabled: true },
    ],
  },
  {
    id: 3,
    name: '成品家居',
    parent_id: null,
    enabled: true,
    min_discount: 75,
    children: [
      {
        id: 31,
        name: '沙发',
        parent_id: 3,
        enabled: true,
        children: [
          { id: 311, name: '布艺沙发', parent_id: 31, enabled: true },
          { id: 312, name: '皮质沙发', parent_id: 31, enabled: true },
          { id: 313, name: '功能沙发', parent_id: 31, enabled: true },
        ],
      },
      { id: 32, name: '餐桌', parent_id: 3, enabled: true },
      { id: 33, name: '床', parent_id: 3, enabled: false },
    ],
  },
]);

const expandedCategories = ref<Set<number>>(new Set([1, 2, 3]));
const expandedSubCategories = ref<Set<number>>(new Set());

function toggleExpand(id: number) {
  if (expandedCategories.value.has(id)) {
    expandedCategories.value.delete(id);
  } else {
    expandedCategories.value.add(id);
  }
}

function toggleSubExpand(id: number) {
  if (expandedSubCategories.value.has(id)) {
    expandedSubCategories.value.delete(id);
  } else {
    expandedSubCategories.value.add(id);
  }
}

// 品类弹窗
const categoryModal = ref(false);
const categoryModalMode = ref<'create_level1' | 'create_level2' | 'create_level3' | 'edit'>('create_level1');
const editingCategoryParentId = ref<number | null>(null);
const editingCategoryId = ref<number | null>(null);
const categoryName = ref('');

function openCreateParent() {
  categoryModalMode.value = 'create_level1';
  editingCategoryParentId.value = null;
  editingCategoryId.value = null;
  categoryName.value = '';
  categoryModal.value = true;
}

function openCreateChild(parentId: number) {
  categoryModalMode.value = 'create_level2';
  editingCategoryParentId.value = parentId;
  editingCategoryId.value = null;
  categoryName.value = '';
  categoryModal.value = true;
}

function openCreateGrandChild(parentId: number) {
  categoryModalMode.value = 'create_level3';
  editingCategoryParentId.value = parentId;
  editingCategoryId.value = null;
  categoryName.value = '';
  categoryModal.value = true;
}

function openEditCategory(cat: ProductCategory) {
  categoryModalMode.value = 'edit';
  editingCategoryId.value = cat.id;
  categoryName.value = cat.name;
  categoryModal.value = true;
}

const categoryModalTitle = computed(() => {
  switch (categoryModalMode.value) {
    case 'create_level1': return '新增一级品类';
    case 'create_level2': return '新增二级品类';
    case 'create_level3': return '新增三级品类';
    case 'edit': return '编辑品类名称';
    default: return '';
  }
});

function saveCategory() {
  if (!categoryName.value.trim()) { return; }
  if (categoryModalMode.value === 'create_level1') {
    categories.value.push({ id: Date.now(), name: categoryName.value, parent_id: null, enabled: true, children: [] });
  } else if (categoryModalMode.value === 'create_level2' && editingCategoryParentId.value !== null) {
    const parent = categories.value.find(c => c.id === editingCategoryParentId.value);
    if (parent) {
      parent.children = parent.children ?? [];
      parent.children.push({ id: Date.now(), name: categoryName.value, parent_id: editingCategoryParentId.value, enabled: true });
    }
  } else if (categoryModalMode.value === 'create_level3' && editingCategoryParentId.value !== null) {
    for (const cat of categories.value) {
      const child = (cat.children ?? []).find(c => c.id === editingCategoryParentId.value);
      if (child) {
        child.children = child.children ?? [];
        child.children.push({ id: Date.now(), name: categoryName.value, parent_id: editingCategoryParentId.value, enabled: true });
        break;
      }
    }
  } else if (categoryModalMode.value === 'edit' && editingCategoryId.value !== null) {
    for (const cat of categories.value) {
      if (cat.id === editingCategoryId.value) {
        cat.name = categoryName.value;
        break;
      }
      for (const child of cat.children ?? []) {
        if (child.id === editingCategoryId.value) {
          child.name = categoryName.value;
          break;
        }
        for (const grandChild of child.children ?? []) {
          if (grandChild.id === editingCategoryId.value) {
            grandChild.name = categoryName.value;
            break;
          }
        }
      }
    }
  }
  categoryModal.value = false;
}

function toggleCategoryEnabled(cat: ProductCategory) {
  cat.enabled = !cat.enabled;
}

// ── 流失预警天数配置 ──────────────────────────────────────
const lossWarnings = ref<LossWarningConfig[]>([
  { id: 1, field_type: 'customer_status', field_value: 'lead', field_label: '潜客', days: 30 },
  { id: 2, field_type: 'customer_status', field_value: 'intention', field_label: '意向', days: 15 },
  { id: 3, field_type: 'customer_status', field_value: 'high_intention', field_label: '高意向', days: 7 },
  { id: 4, field_type: 'customer_status', field_value: 'invited', field_label: '已邀约', days: 3 },
  { id: 5, field_type: 'customer_status', field_value: 'measured', field_label: '已量尺', days: 14 },
  { id: 6, field_type: 'customer_status', field_value: 'quoted', field_label: '已报价', days: 21 },
]);

// 各字段类型对应的枚举值（用于预警规则选择）
const warningEnumData: Record<WarningFieldType, EnumItem[]> = {
  customer_status: CUSTOMER_STATUS_ENUM_ITEMS,
  customer_source: [
    { id: 1, label: '转介绍', value: 'referral', enabled: true, sort_order: 10 },
    { id: 2, label: '自然来客', value: 'walk_in', enabled: true, sort_order: 20 },
    { id: 3, label: '线上活动', value: 'online_event', enabled: true, sort_order: 30 },
    { id: 4, label: '直播引流', value: 'live_stream', enabled: true, sort_order: 40 },
  ],
  follow_method: [
    { id: 1, label: '电话', value: 'phone', enabled: true, sort_order: 10 },
    { id: 2, label: '微信', value: 'wechat', enabled: true, sort_order: 20 },
    { id: 3, label: '到店', value: 'visit', enabled: true, sort_order: 30 },
    { id: 4, label: '上门拜访', value: 'home_visit', enabled: true, sort_order: 40 },
    { id: 5, label: '短信', value: 'sms', enabled: true, sort_order: 50 },
  ],
  loss_reason: [
    { id: 1, label: '价格高', value: 'price_high', enabled: true, sort_order: 10 },
    { id: 2, label: '竞品签单', value: 'competitor', enabled: true, sort_order: 20 },
    { id: 3, label: '需求改变', value: 'demand_change', enabled: true, sort_order: 30 },
    { id: 4, label: '长期失联', value: 'lost_contact', enabled: true, sort_order: 40 },
  ],
};

// 根据字段类型获取可选枚举值
function getEnumItemsByFieldType(fieldType: WarningFieldType): EnumItem[] {
  return warningEnumData[fieldType] ?? [];
}

// 新增预警弹窗
const warningModal = ref(false);
const warningModalMode = ref<'create' | 'edit'>('create');
const editingWarningId = ref<number | null>(null);
const newWarningFieldType = ref<WarningFieldType>('customer_status');
const newWarningFieldValue = ref('');
const newWarningDays = ref(7);

// 已选的字段值集合（field_type + field_value 组合去重）
const usedWarningKeys = computed(() =>
  new Set(lossWarnings.value.map(w => `${w.field_type}:${w.field_value}`)),
);

// 当前弹窗中可选的枚举值（排除已添加的）
const availableEnumItems = computed(() => {
  const items = getEnumItemsByFieldType(newWarningFieldType.value);
  return items.filter(
    item => item.enabled && !usedWarningKeys.value.has(`${newWarningFieldType.value}:${item.value}`),
  );
});

function onWarningFieldTypeChange() {
  newWarningFieldValue.value = '';
}

function openCreateWarning() {
  warningModalMode.value = 'create';
  editingWarningId.value = null;
  newWarningFieldType.value = 'customer_status';
  newWarningFieldValue.value = '';
  newWarningDays.value = 7;
  warningModal.value = true;
}

function openEditWarning(warn: LossWarningConfig) {
  warningModalMode.value = 'edit';
  editingWarningId.value = warn.id;
  newWarningFieldType.value = warn.field_type;
  newWarningFieldValue.value = warn.field_value;
  newWarningDays.value = warn.days;
  warningModal.value = true;
}

function saveWarningItem() {
  if (!newWarningFieldValue.value || newWarningDays.value < 1) { return; }
  const items = getEnumItemsByFieldType(newWarningFieldType.value);
  const selectedItem = items.find(i => i.value === newWarningFieldValue.value);
  if (!selectedItem) { return; }

  if (warningModalMode.value === 'create') {
    lossWarnings.value.push({
      id: Date.now(),
      field_type: newWarningFieldType.value,
      field_value: selectedItem.value,
      field_label: selectedItem.label,
      days: newWarningDays.value,
    });
  } else if (editingWarningId.value !== null) {
    const item = lossWarnings.value.find(w => w.id === editingWarningId.value);
    if (item) {
      item.days = newWarningDays.value;
    }
  }
  warningModal.value = false;
}

function deleteWarning(id: number) {
  lossWarnings.value = lossWarnings.value.filter(w => w.id !== id);
}

const warningSaving = ref(false);
function saveWarnings() {
  warningSaving.value = true;
  setTimeout(() => { warningSaving.value = false; }, 1000);
}
</script>

<template>
  <div class="space-y-6">
    <!-- 产品品类管理 -->
    <div class="bg-white rounded-xl shadow-sm p-5">
      <div class="flex justify-between items-center mb-4">
        <div>
          <h3 class="text-sm font-semibold text-gray-700">
            产品品类管理
          </h3>
          <p class="text-xs text-gray-400 mt-0.5">
            最多支持 3 级分类，可为一级品类设置最低折扣阈值，商品可选择二级或三级品类
          </p>
        </div>
        <UiAppButton variant="primary" size="sm" @click="openCreateParent">
          <i class="fa fa-plus mr-1"></i>新增一级品类
        </UiAppButton>
      </div>

      <div class="space-y-2">
        <div v-for="cat in categories" :key="cat.id">
          <!-- 一级品类 -->
          <div
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer"
            :class="{ 'opacity-50': !cat.enabled }"
            @click="toggleExpand(cat.id)"
          >
            <i
              class="fa text-gray-400 text-xs w-4"
              :class="expandedCategories.has(cat.id) ? 'fa-chevron-down' : 'fa-chevron-right'"
            ></i>
            <i class="fa fa-folder text-warning text-sm"></i>
            <span class="text-sm font-medium text-gray-700 flex-1">{{ cat.name }}</span>
            <span class="text-xs text-gray-400">{{ cat.children?.length ?? 0 }} 个子品类</span>
            <div class="flex items-center gap-1" @click.stop>
              <span class="text-xs text-gray-400">最低折扣</span>
              <input
                v-model.number="cat.min_discount"
                type="number"
                min="50"
                max="100"
                class="w-14 border border-gray-200 rounded px-1.5 py-0.5 text-xs text-center focus:outline-none focus:border-primary"
                @click.stop
              />
              <span class="text-xs text-gray-400">折</span>
            </div>
            <div class="flex gap-3" @click.stop>
              <button class="text-primary text-xs hover:underline" @click="openEditCategory(cat)">
                编辑
              </button>
              <button class="text-success text-xs hover:underline" @click="openCreateChild(cat.id)">
                添加子品类
              </button>
              <button
                class="text-xs hover:underline"
                :class="cat.enabled ? 'text-danger' : 'text-success'"
                @click="toggleCategoryEnabled(cat)"
              >
                {{ cat.enabled ? '禁用' : '启用' }}
              </button>
            </div>
          </div>

          <!-- 二级品类 -->
          <div
            v-if="expandedCategories.has(cat.id) && cat.children?.length"
            class="ml-8 space-y-1 mt-1"
          >
            <div v-for="child in cat.children" :key="child.id">
              <div
                class="flex items-center gap-3 px-3 py-2 rounded-lg border border-gray-100 hover:bg-gray-50"
                :class="[
                  { 'opacity-50': !child.enabled },
                  child.children?.length ? 'cursor-pointer' : '',
                ]"
                @click="child.children?.length ? toggleSubExpand(child.id) : undefined"
              >
                <i
                  v-if="child.children?.length"
                  class="fa text-gray-400 text-xs w-4"
                  :class="expandedSubCategories.has(child.id) ? 'fa-chevron-down' : 'fa-chevron-right'"
                ></i>
                <i v-else class="w-4"></i>
                <i class="fa fa-folder-o text-gray-400 text-sm"></i>
                <span class="text-sm text-gray-600 flex-1">{{ child.name }}</span>
                <span
                  v-if="child.children?.length"
                  class="text-xs text-gray-400"
                >{{ child.children.length }} 个子品类</span>
                <div class="flex gap-3" @click.stop>
                  <button class="text-primary text-xs hover:underline" @click="openEditCategory(child)">
                    编辑
                  </button>
                  <button class="text-success text-xs hover:underline" @click="openCreateGrandChild(child.id)">
                    添加子品类
                  </button>
                  <button
                    class="text-xs hover:underline"
                    :class="child.enabled ? 'text-danger' : 'text-success'"
                    @click="toggleCategoryEnabled(child)"
                  >
                    {{ child.enabled ? '禁用' : '启用' }}
                  </button>
                </div>
              </div>

              <!-- 三级品类 -->
              <div
                v-if="expandedSubCategories.has(child.id) && child.children?.length"
                class="ml-8 space-y-1 mt-1"
              >
                <div
                  v-for="grandChild in child.children"
                  :key="grandChild.id"
                  class="flex items-center gap-3 px-3 py-2 rounded-lg border border-gray-100 hover:bg-gray-50"
                  :class="{ 'opacity-50': !grandChild.enabled }"
                >
                  <i class="fa fa-file-o text-gray-300 text-sm"></i>
                  <span class="text-sm text-gray-600 flex-1">{{ grandChild.name }}</span>
                  <div class="flex gap-3">
                    <button class="text-primary text-xs hover:underline" @click="openEditCategory(grandChild)">
                      编辑
                    </button>
                    <button
                      class="text-xs hover:underline"
                      :class="grandChild.enabled ? 'text-danger' : 'text-success'"
                      @click="toggleCategoryEnabled(grandChild)"
                    >
                      {{ grandChild.enabled ? '禁用' : '启用' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 流失预警天数配置 -->
    <div class="bg-white rounded-xl shadow-sm p-5">
      <div class="flex justify-between items-center mb-4">
        <div>
          <h3 class="text-sm font-semibold text-gray-700">
            流失预警天数配置
          </h3>
          <p class="text-xs text-gray-400 mt-0.5">
            超过指定天数未跟进，该状态客户将触发流失预警
          </p>
        </div>
        <div class="flex gap-2">
          <UiAppButton variant="default" size="sm" @click="openCreateWarning">
            <i class="fa fa-plus mr-1"></i>新增预警规则
          </UiAppButton>
          <UiAppButton
            variant="primary"
            size="sm"
            :loading="warningSaving"
            @click="saveWarnings"
          >
            保存配置
          </UiAppButton>
        </div>
      </div>
      <div v-if="lossWarnings.length === 0" class="text-center py-8 text-gray-400 text-sm">
        暂未配置预警规则，请点击「新增预警规则」添加
      </div>
      <div v-else class="space-y-2">
        <div
          v-for="warn in lossWarnings"
          :key="warn.id"
          class="flex items-center gap-4 px-4 py-3 rounded-lg border border-gray-100 hover:bg-gray-50"
        >
          <span class="px-2 py-0.5 rounded text-xs text-gray-500 bg-gray-100 flex-shrink-0">
            {{ WARNING_FIELD_TYPE_LABELS[warn.field_type] }}
          </span>
          <span class="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium flex-shrink-0">
            {{ warn.field_label }}
          </span>
          <span class="text-sm text-gray-500">超过</span>
          <span class="text-sm font-semibold text-gray-700">{{ warn.days }}</span>
          <span class="text-sm text-gray-500 flex-1">天未跟进触发预警</span>
          <div class="flex gap-3 flex-shrink-0">
            <button class="text-primary text-xs hover:underline" @click="openEditWarning(warn)">
              编辑
            </button>
            <button class="text-danger text-xs hover:underline" @click="deleteWarning(warn.id)">
              删除
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 品类弹窗 ──────────────────────────────────────── -->
    <UiAppModal
      v-model="categoryModal"
      :title="categoryModalTitle"
      width="400px"
    >
      <div class="p-1">
        <label class="block text-sm text-gray-500 mb-1">品类名称 <span class="text-danger">*</span></label>
        <input
          v-model="categoryName"
          type="text"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          placeholder="请输入品类名称"
        />
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="categoryModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveCategory">
          保存
        </UiAppButton>
      </template>
    </UiAppModal>

    <!-- ── 流失预警规则弹窗 ──────────────────────────── -->
    <UiAppModal
      v-model="warningModal"
      :title="warningModalMode === 'edit' ? '编辑预警规则' : '新增预警规则'"
      width="420px"
    >
      <div class="space-y-4 p-1">
        <div>
          <label class="block text-sm text-gray-500 mb-1">字段类型 <span class="text-danger">*</span></label>
          <select
            v-model="newWarningFieldType"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            :disabled="warningModalMode === 'edit'"
            @change="onWarningFieldTypeChange"
          >
            <option v-for="(label, key) in WARNING_FIELD_TYPE_LABELS" :key="key" :value="key">
              {{ label }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">字段枚举值 <span class="text-danger">*</span></label>
          <select
            v-model="newWarningFieldValue"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            :disabled="warningModalMode === 'edit'"
          >
            <option value="" disabled>
              请选择
            </option>
            <template v-if="warningModalMode === 'edit'">
              <option :value="newWarningFieldValue">
                {{ lossWarnings.find(w => w.id === editingWarningId)?.field_label }}
              </option>
            </template>
            <template v-else>
              <option v-for="item in availableEnumItems" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </template>
          </select>
          <p v-if="warningModalMode === 'create' && availableEnumItems.length === 0" class="text-xs text-warning mt-1">
            该字段类型下的枚举值已全部添加
          </p>
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">预警天数 <span class="text-danger">*</span></label>
          <div class="flex items-center gap-2">
            <input
              v-model.number="newWarningDays"
              type="number"
              min="1"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="请输入天数"
            />
            <span class="text-sm text-gray-400 flex-shrink-0">天</span>
          </div>
          <p class="text-xs text-gray-400 mt-1">
            超过该天数未跟进将触发流失预警
          </p>
        </div>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="warningModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveWarningItem">
          保存
        </UiAppButton>
      </template>
    </UiAppModal>
  </div>
</template>
