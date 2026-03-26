<script lang="ts" setup>
import type {
  DataScope,
  ModulePermission,
  PermissionType,
  Role,
  RoleCode,
} from '@/types/config';
import { computed, reactive, ref } from 'vue';
import {
  DATA_SCOPE_OPTIONS,
  PERMISSION_TYPES,
} from '@/types/config';

const props = defineProps<{
  roles: Role[];
}>();

const emit = defineEmits<{
  'update:roles': [roles: Role[]];
}>();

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

// ── 选中角色 ──────────────────────────────────────────────
const selectedRoleId = ref<number>(props.roles.length > 0 ? props.roles[0].id : 0);
const selectedRole = computed(() => props.roles.find(r => r.id === selectedRoleId.value));

function getModulePermission(role: Role, moduleKey: string): ModulePermission | undefined {
  return role.module_permissions.find(mp => mp.module_key === moduleKey);
}

function togglePermission(moduleKey: string, permKey: PermissionType) {
  if (!selectedRole.value) { return; }
  const updatedRoles = props.roles.map((role) => {
    if (role.id !== selectedRoleId.value) { return role; }
    return {
      ...role,
      module_permissions: role.module_permissions.map((mp) => {
        if (mp.module_key !== moduleKey) { return mp; }
        return {
          ...mp,
          permissions: { ...mp.permissions, [permKey]: !mp.permissions[permKey] },
        };
      }),
    };
  });
  emit('update:roles', updatedRoles);
}

function hasPermission(moduleKey: string, permKey: PermissionType): boolean {
  if (!selectedRole.value) { return false; }
  const mp = getModulePermission(selectedRole.value, moduleKey);
  return !!mp?.permissions[permKey];
}

// ── 新增角色弹窗 ──────────────────────────────────────────
const roleModal = ref(false);
const newRoleForm = reactive({ role_name: '', description: '', data_scope: '所在门店' as DataScope });

function openCreateRole() {
  Object.assign(newRoleForm, { role_name: '', description: '', data_scope: '所在门店' });
  roleModal.value = true;
}

function saveRole() {
  if (!newRoleForm.role_name) { return; }
  const newId = Date.now();
  const updatedRoles = [
    ...props.roles,
    {
      id: newId,
      role_name: newRoleForm.role_name,
      role_code: `custom_${newId}` as RoleCode,
      description: newRoleForm.description,
      is_system: false,
      data_scope: newRoleForm.data_scope,
      module_permissions: makeDefaultPermissions(false),
    },
  ];
  emit('update:roles', updatedRoles);
  roleModal.value = false;
  selectedRoleId.value = newId;
}

// 数据范围更新
function updateDataScope(scope: DataScope) {
  if (!selectedRole.value) { return; }
  const updatedRoles = props.roles.map(role =>
    role.id === selectedRoleId.value ? { ...role, data_scope: scope } : role,
  );
  emit('update:roles', updatedRoles);
}

const permissionSaving = ref(false);
function savePermissions() {
  permissionSaving.value = true;
  setTimeout(() => { permissionSaving.value = false; }, 1200);
}
</script>

<template>
  <div class="flex gap-6">
    <!-- 左侧角色列表 -->
    <div class="w-60 flex-shrink-0">
      <div class="bg-white rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex justify-between items-center">
          <span class="text-sm font-semibold text-gray-700">角色列表</span>
          <button class="text-primary text-xs hover:underline" @click="openCreateRole">
            <i class="fa fa-plus mr-1"></i>新增
          </button>
        </div>
        <ul>
          <li
            v-for="role in roles"
            :key="role.id"
            class="flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-50 last:border-0 transition-colors"
            :class="selectedRoleId === role.id ? 'bg-primary/5 border-l-2 border-l-primary' : 'hover:bg-gray-50'"
            @click="selectedRoleId = role.id"
          >
            <div
              class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-primary/10 text-primary"
            >
              {{ role.role_name.slice(0, 1) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-700 truncate">
                {{ role.role_name }}
              </p>
              <p class="text-xs text-gray-400">
                {{ role.data_scope }}
              </p>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <!-- 右侧权限配置 -->
    <div class="flex-1 min-w-0">
      <div v-if="selectedRole" class="space-y-4">
        <!-- 角色基础信息卡 -->
        <div class="bg-white rounded-xl shadow-sm p-5">
          <div class="flex justify-between items-start">
            <div>
              <h3 class="text-base font-semibold text-gray-700">
                {{ selectedRole.role_name }}
              </h3>
              <p class="text-sm text-gray-400 mt-1">
                {{ selectedRole.description }}
              </p>
            </div>
          </div>
          <!-- 数据范围 -->
          <div class="mt-4 flex items-center gap-4">
            <span class="text-sm text-gray-500">数据可见范围：</span>
            <div class="flex gap-2">
              <button
                v-for="opt in DATA_SCOPE_OPTIONS"
                :key="opt.value"
                class="px-3 py-1 rounded-lg text-xs font-medium border transition-colors"
                :class="selectedRole.data_scope === opt.value
                  ? 'bg-primary text-white border-primary'
                  : 'border-gray-200 text-gray-500 hover:bg-gray-50'"
                @click="updateDataScope(opt.value)"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>

        <!-- 权限矩阵 -->
        <div class="bg-white rounded-xl shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h4 class="text-sm font-semibold text-gray-700">
              功能权限配置
            </h4>
            <UiAppButton
              variant="primary"
              size="sm"
              :loading="permissionSaving"
              @click="savePermissions"
            >
              保存权限配置
            </UiAppButton>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50">
                  <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 min-w-40">
                    功能模块
                  </th>
                  <th
                    v-for="perm in PERMISSION_TYPES"
                    :key="perm.key"
                    class="py-3 px-4 text-center text-sm font-medium text-gray-500 w-16"
                  >
                    {{ perm.label }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="mod in moduleList"
                  :key="mod.key"
                  class="border-b border-gray-100 hover:bg-gray-50"
                  :class="mod.parent ? 'bg-gray-50/50' : ''"
                >
                  <td class="py-3 px-4 text-sm text-gray-700" :class="mod.parent ? 'pl-8 text-gray-500' : 'font-medium'">
                    <span v-if="mod.parent" class="text-gray-300 mr-1">├─</span>
                    {{ mod.name }}
                  </td>
                  <td
                    v-for="perm in PERMISSION_TYPES"
                    :key="perm.key"
                    class="py-3 px-4 text-center"
                  >
                    <input
                      type="checkbox"
                      :checked="hasPermission(mod.key, perm.key)"
                      class="w-4 h-4 rounded accent-primary cursor-pointer"
                      @change="togglePermission(mod.key, perm.key)"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 新增角色弹窗 ──────────────────────────────────── -->
    <UiAppModal v-model="roleModal" title="新增自定义角色" width="480px">
      <div class="space-y-4 p-1">
        <div>
          <label class="block text-sm text-gray-500 mb-1">角色名称 <span class="text-danger">*</span></label>
          <input
            v-model="newRoleForm.role_name"
            type="text"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            placeholder="如：运营专员"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">角色说明</label>
          <input
            v-model="newRoleForm.description"
            type="text"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            placeholder="简要说明该角色职责"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">数据可见范围</label>
          <select
            v-model="newRoleForm.data_scope"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option v-for="opt in DATA_SCOPE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>
        <p class="text-xs text-gray-400">
          <i class="fa fa-info-circle mr-1"></i>
          新增后可在右侧权限矩阵中配置该角色的功能权限
        </p>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="roleModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveRole">
          新增角色
        </UiAppButton>
      </template>
    </UiAppModal>
  </div>
</template>
