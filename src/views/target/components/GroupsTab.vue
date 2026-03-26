<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

interface GroupItem {
  id: number;
  group_name: string;
  target_count: number;
  period_range: string;
  creator: string;
  created_at: string;
}

const mockGroups: GroupItem[] = [
  { id: 1, group_name: '2026年Q1销售目标', target_count: 12, period_range: '2026-01-01 至 2026-03-31', creator: '管理员', created_at: '2026-01-02' },
  { id: 2, group_name: '2026年3月执行目标', target_count: 6, period_range: '2026-03-01 至 2026-03-31', creator: '管理员', created_at: '2026-03-01' },
  { id: 3, group_name: '2026年Q1客户拓展', target_count: 8, period_range: '2026-01-01 至 2026-03-31', creator: '管理员', created_at: '2026-01-05' },
];

const columns: TableColumn[] = [
  { key: 'group_name', title: '分组名称', width: '220px' },
  { key: 'target_count', title: '包含目标数' },
  { key: 'period_range', title: '周期范围', width: '240px' },
  { key: 'creator', title: '创建人' },
  { key: 'created_at', title: '创建时间' },
  { key: 'actions', title: '操作', width: '140px', fixed: 'right' },
];

const groups = ref<GroupItem[]>([...mockGroups]);
const loading = ref(false);

// ── 可选目标列表（mock 全部目标） ──
interface AvailableTarget {
  id: number;
  target_name: string;
  target_scope: string;
  target_value: number;
  unit: string;
  start_date: string;
  end_date: string;
  status: string;
}

const ALL_TARGETS: AvailableTarget[] = [
  { id: 1, target_name: '3月门店业绩目标', target_scope: '张小明', target_value: 500, unit: '万元', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 2, target_name: '3月门店业绩目标', target_scope: '李丽', target_value: 400, unit: '万元', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 3, target_name: '3月新增客户目标', target_scope: '赵倩', target_value: 50, unit: '人', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 4, target_name: '2月门店业绩目标', target_scope: '张小明', target_value: 400, unit: '万元', start_date: '2026-02-01', end_date: '2026-02-28', status: '已完成' },
  { id: 5, target_name: '3月崂山店跟进次数目标', target_scope: '刘阳', target_value: 300, unit: '次', start_date: '2026-03-01', end_date: '2026-03-31', status: '进行中' },
  { id: 6, target_name: '1月季度库存周转目标', target_scope: '王建国', target_value: 85, unit: '%', start_date: '2026-01-01', end_date: '2026-03-31', status: '进行中' },
  { id: 7, target_name: '2月门店业绩目标', target_scope: '李丽', target_value: 380, unit: '万元', start_date: '2026-02-01', end_date: '2026-02-28', status: '已完成' },
  { id: 8, target_name: '1月门店业绩目标', target_scope: '张小明', target_value: 400, unit: '万元', start_date: '2026-01-01', end_date: '2026-01-31', status: '已完成' },
  { id: 9, target_name: '1月门店业绩目标', target_scope: '赵倩', target_value: 350, unit: '万元', start_date: '2026-01-01', end_date: '2026-01-31', status: '未完成' },
];

// ── 新建/编辑分组弹窗 ──
const showGroupModal = ref(false);
const groupModalMode = ref<'create' | 'edit'>('create');
const editingGroup = ref<GroupItem | null>(null);

const groupForm = ref({
  group_name: '',
  description: '',
  period_start: '',
  period_end: '',
});

const selectedTargetIds = ref<Set<number>>(new Set());
const targetSearchKeyword = ref('');

const filteredAvailableTargets = computed(() => {
  const kw = targetSearchKeyword.value.trim().toLowerCase();
  if (!kw) { return ALL_TARGETS; }
  return ALL_TARGETS.filter(t =>
    t.target_name.toLowerCase().includes(kw)
    || t.target_scope.toLowerCase().includes(kw),
  );
});

function toggleTarget(id: number) {
  const next = new Set(selectedTargetIds.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  selectedTargetIds.value = next;
}

function toggleAllTargets() {
  const visible = filteredAvailableTargets.value;
  const allChecked = visible.every(t => selectedTargetIds.value.has(t.id));
  const next = new Set(selectedTargetIds.value);
  if (allChecked) {
    visible.forEach(t => next.delete(t.id));
  } else {
    visible.forEach(t => next.add(t.id));
  }
  selectedTargetIds.value = next;
}

function openCreateGroup() {
  groupModalMode.value = 'create';
  editingGroup.value = null;
  groupForm.value = { group_name: '', description: '', period_start: '', period_end: '' };
  selectedTargetIds.value = new Set();
  targetSearchKeyword.value = '';
  showGroupModal.value = true;
}

function openEditGroup(group: GroupItem) {
  groupModalMode.value = 'edit';
  editingGroup.value = group;
  const [start, end] = group.period_range.split(' 至 ');
  groupForm.value = { group_name: group.group_name, description: '', period_start: start, period_end: end };
  // 模拟已选目标（按分组名匹配）
  selectedTargetIds.value = new Set(
    ALL_TARGETS.filter(() => group.target_count > 0).slice(0, group.target_count).map(t => t.id),
  );
  targetSearchKeyword.value = '';
  showGroupModal.value = true;
}

const groupModalLoading = ref(false);

async function handleGroupConfirm() {
  groupModalLoading.value = true;
  await new Promise(r => setTimeout(r, 600));
  groupModalLoading.value = false;
  showGroupModal.value = false;
}

function goToGroupDetail(group: GroupItem) {
  router.push(`/target/group/${group.id}`);
}
</script>

<template>
  <!-- 操作栏 -->
  <div class="flex justify-between items-center mb-4">
    <p class="text-sm text-gray-500">
      管理目标分组，将多个相关目标归入同一组（如季度目标包含每月目标）
    </p>
    <UiAppButton variant="primary" @click="openCreateGroup">
      <i class="fa fa-plus mr-1"></i>
      新建分组
    </UiAppButton>
  </div>

  <!-- 分组列表 -->
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
    <UiAppTable
      :columns="columns"
      :data="groups"
      :loading="loading"
      row-key="id"
      empty-text="暂无目标分组，点击「新建分组」创建第一个分组"
    >
      <template #group_name="{ row }">
        <button
          class="font-semibold text-gray-900 hover:text-primary transition-colors text-left cursor-pointer"
          @click="goToGroupDetail(row)"
        >
          {{ row.group_name }}
        </button>
      </template>

      <template #target_count="{ row }">
        <span class="text-primary font-medium">{{ row.target_count }}</span> 个
      </template>

      <template #actions="{ row }">
        <div class="flex items-center gap-2">
          <button
            class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
            @click.stop="openEditGroup(row)"
          >
            编辑
          </button>
          <button
            class="text-gray-500 text-sm hover:text-gray-700 transition-colors cursor-pointer"
            @click.stop="goToGroupDetail(row)"
          >
            查看详情
          </button>
        </div>
      </template>
    </UiAppTable>
  </div>

  <!-- 新建/编辑分组弹窗 -->
  <UiAppModal
    v-model="showGroupModal"
    :title="groupModalMode === 'create' ? '新建目标分组' : '编辑目标分组'"
    width="720px"
    :confirm-text="groupModalMode === 'create' ? '创建' : '保存'"
    :confirm-loading="groupModalLoading"
    @confirm="handleGroupConfirm"
  >
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">
          分组名称 <span class="text-danger">*</span>
        </label>
        <input
          v-model="groupForm.group_name"
          type="text"
          placeholder="如：2026年Q1销售目标"
          class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">分组说明</label>
        <textarea
          v-model="groupForm.description"
          rows="2"
          placeholder="描述该分组的目的..."
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        ></textarea>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            开始日期 <span class="text-danger">*</span>
          </label>
          <input
            v-model="groupForm.period_start"
            type="date"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            结束日期 <span class="text-danger">*</span>
          </label>
          <input
            v-model="groupForm.period_end"
            type="date"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>

      <!-- 选择目标 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">
          选择目标 <span class="text-danger">*</span>
        </label>
        <!-- 搜索 + 已选计数 -->
        <div class="flex items-center gap-2 mb-2">
          <input
            v-model="targetSearchKeyword"
            type="text"
            placeholder="搜索目标名称或负责人..."
            class="flex-1 h-8 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
          />
          <span class="text-xs text-gray-400 shrink-0">
            已选 <span class="text-primary font-medium">{{ selectedTargetIds.size }}</span> 个
          </span>
        </div>
        <!-- 目标列表 -->
        <div class="border border-gray-200 rounded-lg overflow-hidden max-h-56 overflow-y-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 border-b border-gray-200 sticky top-0">
              <tr>
                <th class="px-3 py-2 text-left w-10">
                  <input
                    type="checkbox"
                    :checked="filteredAvailableTargets.length > 0 && filteredAvailableTargets.every(t => selectedTargetIds.has(t.id))"
                    class="cursor-pointer"
                    @change="toggleAllTargets"
                  />
                </th>
                <th class="px-3 py-2 text-left text-gray-600 font-medium">
                  目标名称
                </th>
                <th class="px-3 py-2 text-left text-gray-600 font-medium">
                  负责人
                </th>
                <th class="px-3 py-2 text-left text-gray-600 font-medium">
                  目标值
                </th>
                <th class="px-3 py-2 text-left text-gray-600 font-medium">
                  起止时间
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="t in filteredAvailableTargets"
                :key="t.id"
                class="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
                :class="selectedTargetIds.has(t.id) ? 'bg-primary/5' : ''"
                @click="toggleTarget(t.id)"
              >
                <td class="px-3 py-2">
                  <input
                    type="checkbox"
                    :checked="selectedTargetIds.has(t.id)"
                    class="cursor-pointer"
                    @click.stop
                    @change="toggleTarget(t.id)"
                  />
                </td>
                <td class="px-3 py-2 text-gray-800">
                  {{ t.target_name }}
                </td>
                <td class="px-3 py-2 text-gray-600">
                  {{ t.target_scope }}
                </td>
                <td class="px-3 py-2 text-gray-600">
                  {{ t.target_value }}{{ t.unit }}
                </td>
                <td class="px-3 py-2 text-gray-500 text-xs">
                  {{ t.start_date }} 至 {{ t.end_date }}
                </td>
              </tr>
              <tr v-if="filteredAvailableTargets.length === 0">
                <td colspan="5" class="px-3 py-6 text-center text-gray-400 text-sm">
                  无匹配目标
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </UiAppModal>
</template>
