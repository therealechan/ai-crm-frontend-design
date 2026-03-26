<script lang="ts" setup>
import type {
  ModulePermission,
  PermissionType,
  Region,
  Role,
  StaffUser,
  Store,
} from '@/types/config';
import { computed, ref } from 'vue';
import { PERMISSION_TYPES } from '@/types/config';

// ── 内部子 Tab ─────────────────────────────────────────────
type InnerTab = 'regions' | 'stores' | 'staff' | 'roles';
const innerTab = ref<InnerTab>('regions');

// ── 功能模块列表（用于权限矩阵行） ──────────────────────
const moduleList: { key: string; name: string; parent?: string }[] = [
  { key: 'dashboard', name: '经营总览' },
  { key: 'customer', name: '客户管理' },
  { key: 'customer_archive', name: '客户档案', parent: 'customer' },
  { key: 'follow_record', name: '跟进记录', parent: 'customer' },
  { key: 'target', name: '目标与运营管理' },
  { key: 'order', name: '产品与订单管理' },
  { key: 'order_product', name: '产品库', parent: 'order' },
  { key: 'order_quote', name: '报价单', parent: 'order' },
  { key: 'order_deal', name: '订单', parent: 'order' },
  { key: 'bi', name: '智能BI看板' },
  { key: 'knowledge', name: '知识库与话术库' },
  { key: 'config', name: '系统配置中心' },
];

function makeDefaultPermissions(allTrue: boolean = false): ModulePermission[] {
  return moduleList.map(m => ({
    module_key: m.key,
    module_name: m.name,
    parent_key: m.parent,
    permissions: allTrue
      ? Object.fromEntries(PERMISSION_TYPES.map(p => [p.key, true])) as Record<PermissionType, boolean>
      : {},
  }));
}

// ── 共享数据 ─────────────────────────────────────────────
const regions = ref<Region[]>([
  { id: 1, region_name: '华南区', region_code: 'south_china', manager_name: '刘区经', status: '启用', created_at: '2022-01-01', remark: '广东、广西、海南' },
  { id: 2, region_name: '华东区', region_code: 'east_china', manager_name: '张区经', status: '启用', created_at: '2022-01-01', remark: '上海、江苏、浙江' },
  { id: 3, region_name: '华北区', region_code: 'north_china', manager_name: '', status: '启用', created_at: '2022-06-15', remark: '北京、天津、河北' },
  { id: 4, region_name: '华中区', region_code: 'central_china', manager_name: '', status: '禁用', created_at: '2023-03-10', remark: '湖北、湖南、河南' },
]);

const enabledRegions = computed(() => regions.value.filter(r => r.status === '启用'));

const stores = ref<Store[]>([
  { id: 1, store_name: '广州天河旗舰店', store_type: '旗舰店', regions: [{ id: 1, region_name: '华南区', region_code: 'south_china', manager_name: '刘区经', status: '启用', created_at: '2022-01-01', remark: '' }], address: '广州市天河区天河路385号', manager_name: '陈店长', open_date: '2022-03-15', status: '营业中' },
  { id: 2, store_name: '广州番禺社区店', store_type: '社区店', regions: [{ id: 1, region_name: '华南区', region_code: 'south_china', manager_name: '刘区经', status: '启用', created_at: '2022-01-01', remark: '' }], address: '广州市番禺区市桥街', manager_name: '李丽', open_date: '2023-06-01', status: '营业中' },
  { id: 3, store_name: '深圳南山直营店', store_type: '直营', regions: [{ id: 1, region_name: '华南区', region_code: 'south_china', manager_name: '刘区经', status: '启用', created_at: '2022-01-01', remark: '' }, { id: 2, region_name: '华东区', region_code: 'east_china', manager_name: '张区经', status: '启用', created_at: '2022-01-01', remark: '' }], address: '深圳市南山区科技园', manager_name: '王浩', open_date: '2021-09-10', status: '营业中' },
  { id: 4, store_name: '佛山顺德加盟店', store_type: '加盟', regions: [{ id: 1, region_name: '华南区', region_code: 'south_china', manager_name: '刘区经', status: '启用', created_at: '2022-01-01', remark: '' }], address: '佛山市顺德区大良街道', manager_name: '', open_date: '2024-01-20', status: '临时关闭' },
]);

const staffList = ref<StaffUser[]>([
  { id: 1, name: '张小明', phone: '138****1234', role: '超级管理员', store_or_region_name: '全部门店', status: '在职', created_at: '2022-01-10' },
  { id: 2, name: '陈店长', phone: '139****5678', role: '店长', store_or_region_name: '广州天河旗舰店', status: '在职', created_at: '2022-03-15' },
  { id: 3, name: '李丽', phone: '137****9012', role: '销售顾问', store_or_region_name: '广州番禺社区店', status: '在职', created_at: '2023-06-01' },
  { id: 4, name: '王浩', phone: '135****3456', role: '销售顾问', store_or_region_name: '深圳南山直营店', status: '在职', created_at: '2021-09-10' },
  { id: 5, name: '刘区经', phone: '136****7890', role: '区域经理', store_or_region_name: '华南区', status: '在职', created_at: '2021-05-20' },
  { id: 6, name: '赵离职', phone: '133****2222', role: '销售顾问', store_or_region_name: '广州天河旗舰店', status: '离职', created_at: '2022-08-01' },
]);

const roles = ref<Role[]>([
  {
    id: 1,
    role_name: '区域经理',
    role_code: 'region_manager',
    description: '管理多家门店，可查看区域数据',
    is_system: false,
    data_scope: '所在区域',
    module_permissions: makeDefaultPermissions(false).map(mp => ({
      ...mp,
      permissions: { view: true, create: mp.module_key !== 'config', edit: mp.module_key !== 'config', export: true },
    })),
  },
  {
    id: 2,
    role_name: '店长',
    role_code: 'store_manager',
    description: '管理单店，可查看本店数据及下发本店目标',
    is_system: false,
    data_scope: '所在门店',
    module_permissions: makeDefaultPermissions(false).map(mp => ({
      ...mp,
      permissions: { view: true, create: ['customer', 'customer_archive', 'follow_record', 'order_quote', 'order_deal'].includes(mp.module_key), edit: ['customer', 'customer_archive', 'follow_record', 'order_deal'].includes(mp.module_key) },
    })),
  },
  {
    id: 3,
    role_name: '销售顾问',
    role_code: 'sales',
    description: '日常录入客户、跟进客户、生成报价单',
    is_system: false,
    data_scope: '仅本人',
    module_permissions: makeDefaultPermissions(false).map(mp => ({
      ...mp,
      permissions: { view: ['customer', 'customer_archive', 'follow_record', 'order_quote', 'order_deal', 'knowledge', 'target'].includes(mp.module_key), create: ['customer_archive', 'follow_record', 'order_quote', 'target'].includes(mp.module_key), edit: ['customer_archive', 'follow_record'].includes(mp.module_key) },
    })),
  },
]);
</script>

<template>
  <div class="space-y-6">
    <!-- 内部子 Tab 切换 -->
    <div class="bg-white rounded-xl shadow-sm px-6">
      <div class="flex gap-8 border-b border-gray-200">
        <button
          v-for="item in [
            { key: 'regions', label: '区域管理' },
            { key: 'stores', label: '门店管理' },
            { key: 'staff', label: '人员管理' },
            { key: 'roles', label: '角色与权限' },
          ]"
          :key="item.key"
          class="py-4 text-sm font-medium border-b-2 transition-colors -mb-px"
          :class="innerTab === item.key
            ? 'border-primary text-primary'
            : 'border-transparent text-gray-500 hover:text-gray-700'"
          @click="innerTab = item.key as InnerTab"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <!-- ── 区域管理 ────────────────────────────────────────── -->
    <ConfigRegionManagement
      v-if="innerTab === 'regions'"
      :regions="regions"
      :stores="stores"
      @update:regions="regions = $event"
      @update:stores="stores = $event"
    />

    <!-- ── 门店管理 ────────────────────────────────────────── -->
    <ConfigStoreManagement
      v-if="innerTab === 'stores'"
      :stores="stores"
      :enabled-regions="enabledRegions"
      @update:stores="stores = $event"
    />

    <!-- ── 人员管理 ────────────────────────────────────────── -->
    <ConfigStaffManagement
      v-if="innerTab === 'staff'"
      :staff-list="staffList"
      :stores="stores"
      :enabled-regions="enabledRegions"
      @update:staff-list="staffList = $event"
    />

    <!-- ── 角色与权限 ─────────────────────────────────────── -->
    <ConfigRolePermission
      v-if="innerTab === 'roles'"
      :roles="roles"
      @update:roles="roles = $event"
    />
  </div>
</template>
