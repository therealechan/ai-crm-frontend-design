<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { Region, StaffForm, StaffUser, Store, UserRole, UserStatus } from '@/types/config';
import { reactive, ref } from 'vue';
import { USER_ROLE_OPTIONS } from '@/types/config';

const props = defineProps<{
  staffList: StaffUser[];
  stores: Store[];
  enabledRegions: Region[];
}>();

const emit = defineEmits<{
  'update:staffList': [staffList: StaffUser[]];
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

const staffColumns: TableColumn[] = [
  { key: 'name', title: '姓名', sortable: true },
  { key: 'phone', title: '手机号/账号' },
  { key: 'role', title: '角色' },
  { key: 'store_or_region_name', title: '所属门店或区域' },
  { key: 'status', title: '状态' },
  { key: 'created_at', title: '创建时间', sortable: true },
  { key: 'actions', title: '操作' },
];

const staffStatusColor: Record<UserStatus, string> = {
  在职: 'bg-success/10 text-success',
  离职: 'bg-gray-100 text-gray-500',
};

const roleColor: Record<string, string> = {
  超级管理员: 'bg-primary/10 text-primary',
  区域经理: 'bg-purple/10 text-purple',
  店长: 'bg-warning/10 text-warning',
  销售顾问: 'bg-success/10 text-success',
};

// ── 人员新增/编辑弹窗 ──────────────────────────────────
const staffModal = ref(false);
const staffModalMode = ref<'create' | 'edit'>('create');
const editingStaffId = ref<number | null>(null);
const staffForm = reactive<StaffForm>({
  name: '',
  phone: '',
  role: '',
  store_ids: [],
  region_ids: [],
  initial_password: '',
});

// 离职确认弹窗
const resignModal = ref(false);
const resignStaff = ref<StaffUser | null>(null);
const transferToName = ref('');

function openCreateStaff() {
  staffModalMode.value = 'create';
  editingStaffId.value = null;
  Object.assign(staffForm, { name: '', phone: '', role: '', store_ids: [], region_ids: [], initial_password: '' });
  staffModal.value = true;
}

function openEditStaff(staff: StaffUser) {
  staffModalMode.value = 'edit';
  editingStaffId.value = staff.id;
  Object.assign(staffForm, { name: staff.name, phone: staff.phone, role: staff.role, store_ids: [], region_ids: [], initial_password: '' });
  staffModal.value = true;
}

function getStaffAssignmentName(): string {
  const isRegionManager = staffForm.role === '区域经理';
  if (isRegionManager) {
    if (staffForm.region_ids.length === 0) {
      return '待分配';
    }
    return props.enabledRegions.filter(r => staffForm.region_ids.includes(r.id)).map(r => r.region_name).join('、');
  }
  if (staffForm.store_ids.length === 0) {
    return '待分配';
  }
  return props.stores.filter(s => staffForm.store_ids.includes(s.id)).map(s => s.store_name).join('、');
}

function saveStaff() {
  if (!staffForm.name || !staffForm.phone || !staffForm.role) { return; }
  const updated = [...props.staffList];
  if (staffModalMode.value === 'create') {
    updated.push({
      id: Date.now(),
      name: staffForm.name,
      phone: staffForm.phone,
      role: staffForm.role as UserRole,
      store_or_region_name: getStaffAssignmentName(),
      status: '在职',
      created_at: new Date().toISOString().slice(0, 10),
    });
  } else if (editingStaffId.value !== null) {
    const idx = updated.findIndex(s => s.id === editingStaffId.value);
    if (idx !== -1) {
      updated[idx] = {
        ...updated[idx],
        name: staffForm.name,
        phone: staffForm.phone,
        role: staffForm.role as UserRole,
      };
    }
  }
  emit('update:staffList', updated);
  staffModal.value = false;
}

function confirmResign(staff: StaffUser) {
  resignStaff.value = staff;
  transferToName.value = '';
  resignModal.value = true;
}

function doResign() {
  if (!resignStaff.value) { return; }
  const updated = props.staffList.map(s =>
    s.id === resignStaff.value!.id ? { ...s, status: '离职' as UserStatus } : s,
  );
  emit('update:staffList', updated);
  resignModal.value = false;
}

// ── 批量导入 ──────────────────────────────────────────────
const staffImportModal = ref(false);

function handleStaffImported(newStaff: StaffUser[]) {
  emit('update:staffList', [...props.staffList, ...newStaff]);
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <p class="text-sm text-gray-500">
        共 {{ staffList.length }} 名人员
      </p>
      <div class="flex gap-2">
        <UiAppButton variant="default" size="sm" @click="staffImportModal = true">
          <i class="fa fa-upload mr-1"></i>导入人员
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="openCreateStaff">
          <i class="fa fa-plus mr-1"></i>新增人员
        </UiAppButton>
      </div>
    </div>
    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <UiAppTable
        :columns="staffColumns"
        :data="sortList(staffList, sortKey, sortOrder)"
        :sort-key="sortKey"
        :sort-order="sortOrder"
        @sort="handleSort"
      >
        <template #role="{ row }">
          <span class="px-2 py-0.5 rounded-full text-xs" :class="roleColor[row.role] || 'bg-gray-100 text-gray-500'">
            {{ row.role }}
          </span>
        </template>
        <template #status="{ row }">
          <span class="px-2 py-0.5 rounded-full text-xs" :class="staffStatusColor[row.status as UserStatus]">
            {{ row.status }}
          </span>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-3">
            <button class="text-primary text-sm hover:underline" @click.stop="openEditStaff(row)">
              编辑
            </button>
            <button class="text-warning text-sm hover:underline">
              重置密码
            </button>
            <button
              v-if="row.status === '在职'"
              class="text-danger text-sm hover:underline"
              @click.stop="confirmResign(row)"
            >
              离职
            </button>
          </div>
        </template>
      </UiAppTable>
    </div>

    <!-- ── 新增/编辑人员弹窗 ──────────────────────────────── -->
    <UiAppModal
      v-model="staffModal"
      :title="staffModalMode === 'create' ? '新增人员' : '编辑人员'"
      width="520px"
    >
      <div class="space-y-4 p-1">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-gray-500 mb-1">姓名 <span class="text-danger">*</span></label>
            <input
              v-model="staffForm.name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="请输入姓名"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">手机号 <span class="text-danger">*</span></label>
            <input
              v-model="staffForm.phone"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="作为登录账号"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">角色 <span class="text-danger">*</span></label>
            <select
              v-model="staffForm.role"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              <option value="">
                请选择
              </option>
              <option v-for="opt in USER_ROLE_OPTIONS.filter(o => o.value !== '超级管理员')" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <!-- 区域经理选区域，其他角色选门店 -->
          <div v-if="staffForm.role === '区域经理'">
            <label class="block text-sm text-gray-500 mb-1">所属区域 <span class="text-danger">*</span></label>
            <select
              v-model="staffForm.region_ids"
              multiple
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary min-h-[80px]"
            >
              <option v-for="region in enabledRegions" :key="region.id" :value="region.id">
                {{ region.region_name }}
              </option>
            </select>
            <span v-if="enabledRegions.length === 0" class="text-xs text-gray-400">暂无可选区域，请先在区域管理中新增</span>
          </div>
          <div v-else-if="staffForm.role">
            <label class="block text-sm text-gray-500 mb-1">所属门店 <span class="text-danger">*</span></label>
            <select
              v-model="staffForm.store_ids"
              :multiple="false"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              <option value="">
                请选择
              </option>
              <option v-for="store in stores" :key="store.id" :value="store.id">
                {{ store.store_name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">初始密码</label>
            <input
              v-model="staffForm.initial_password"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="不填则系统自动生成"
            />
          </div>
        </div>
        <p class="text-xs text-gray-400 flex items-center gap-1">
          <i class="fa fa-info-circle"></i>
          新增后系统将通过短信发送账号和初始密码给该人员
        </p>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="staffModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveStaff">
          保存
        </UiAppButton>
      </template>
    </UiAppModal>

    <!-- ── 人员批量导入弹窗 ──────────────────────────────────── -->
    <ConfigStaffImportModal
      v-model="staffImportModal"
      :staff-list="staffList"
      :stores="stores"
      :enabled-regions="enabledRegions"
      @imported="handleStaffImported"
    />

    <!-- ── 离职确认弹窗 ────────────────────────────────────── -->
    <UiAppModal
      v-model="resignModal"
      title="人员离职处理"
      width="480px"
    >
      <div class="p-1 space-y-4">
        <div class="flex items-start gap-3 p-4 bg-warning/5 border border-warning/20 rounded-lg">
          <i class="fa fa-exclamation-triangle text-warning mt-0.5"></i>
          <div class="text-sm text-gray-600">
            <p>该销售名下有 <strong class="text-warning">8</strong> 个客户，请选择转移给：</p>
          </div>
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">客户转移给</label>
          <select
            v-model="transferToName"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option value="">
              请选择接手人员
            </option>
            <option v-for="s in staffList.filter(s => s.status === '在职' && s.id !== resignStaff?.id)" :key="s.id" :value="s.name">
              {{ s.name }}（{{ s.role }}）
            </option>
          </select>
        </div>
        <p class="text-xs text-gray-400">
          确认后，该人员账号将被禁止登录，客户将批量转移，并记录转移日志。
        </p>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="resignModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="danger" size="sm" @click="doResign">
          确认离职并转移
        </UiAppButton>
      </template>
    </UiAppModal>
  </div>
</template>
