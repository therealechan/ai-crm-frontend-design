<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type { OperationFormField, OperationTaskStatus } from '@/types/operation';
import { computed, ref } from 'vue';
import { OPERATION_TASK_STATUS_CONFIG } from '@/types/operation';

interface TaskItem {
  id: number;
  form_name: string;
  period_label: string;
  deadline: string;
  status: OperationTaskStatus;
  fields: OperationFormField[];
}

const mockFields: OperationFormField[] = [
  { field_key: 'new_customers', name: '新增客户数', type: 'number', required: true, unit: '人' },
  { field_key: 'follow_count', name: '跟进次数', type: 'number', required: true, unit: '次' },
  { field_key: 'visit_count', name: '邀约到店人数', type: 'number', required: true, unit: '人' },
  { field_key: 'deal_amount', name: '成交金额', type: 'number', required: true, unit: '元' },
  { field_key: 'work_summary', name: '今日主要工作内容', type: 'textarea', required: true },
  { field_key: 'work_plan', name: '明日工作计划', type: 'textarea', required: true },
];

const mockTasks: TaskItem[] = [
  { id: 1, form_name: '每日运营日报', period_label: '2026-03-19', deadline: '2026-03-19 23:59', status: '待填写', fields: mockFields },
  { id: 2, form_name: '每周销售周报', period_label: '第12周', deadline: '2026-03-23 18:00', status: '待填写', fields: mockFields },
  { id: 3, form_name: '每日运营日报', period_label: '2026-03-18', deadline: '2026-03-18 23:59', status: '已提交', fields: mockFields },
  { id: 4, form_name: '每日运营日报', period_label: '2026-03-17', deadline: '2026-03-17 23:59', status: '已逾期', fields: mockFields },
  { id: 5, form_name: '月度经营分析', period_label: '2026年2月', deadline: '2026-03-05 23:59', status: '已提交', fields: mockFields },
  { id: 6, form_name: '每日运营日报', period_label: '2026-03-16', deadline: '2026-03-16 23:59', status: '已提交', fields: mockFields },
  { id: 7, form_name: '每周销售周报', period_label: '第11周', deadline: '2026-03-16 18:00', status: '已提交', fields: mockFields },
  { id: 8, form_name: '每日运营日报', period_label: '2026-03-15', deadline: '2026-03-15 23:59', status: '已提交', fields: mockFields },
];

const columns: TableColumn[] = [
  { key: 'form_name', title: '任务名称', width: '200px' },
  { key: 'period_label', title: '填写周期' },
  { key: 'deadline', title: '截止时间' },
  { key: 'status', title: '状态' },
  { key: 'actions', title: '操作', width: '120px', fixed: 'right' },
];

const tasks = ref<TaskItem[]>([...mockTasks]);
const loading = ref(false);
const showSubmitted = ref(false);

const filteredTasks = computed(() => {
  if (!showSubmitted.value) {
    return tasks.value.filter(t => t.status !== '已提交');
  }
  return tasks.value;
});

const pendingCount = computed(() => tasks.value.filter(t => t.status === '待填写').length);

function getStatusType(status: OperationTaskStatus) {
  return OPERATION_TASK_STATUS_CONFIG[status].type;
}

// ── 任务填写弹窗 ──
const showFillModal = ref(false);
const fillingTask = ref<TaskItem | null>(null);
const fillLoading = ref(false);
const fieldValues = ref<Record<string, string | number | string[]>>({});

function openFill(task: TaskItem) {
  fillingTask.value = task;
  // 初始化字段值
  const values: Record<string, string | number | string[]> = {};
  for (const field of task.fields) {
    if (field.type === 'number') {
      values[field.field_key] = 0;
    } else if (field.type === 'multi_select') {
      values[field.field_key] = [];
    } else {
      values[field.field_key] = '';
    }
  }
  fieldValues.value = values;
  showFillModal.value = true;
}

function validateFields(): boolean {
  if (!fillingTask.value) { return false; }
  for (const field of fillingTask.value.fields) {
    if (!field.required) { continue; }
    const val = fieldValues.value[field.field_key];
    if (val === undefined || val === null || val === '') { return false; }
    if (field.type === 'number' && val === 0) { continue; } // 0 is valid for numbers
    if (Array.isArray(val) && val.length === 0) { return false; }
  }
  return true;
}

async function handleSubmit() {
  if (!validateFields()) { return; }
  fillLoading.value = true;
  // TODO: POST /app_api/v1/operation-records { form_id, field_values, draft: false }
  await new Promise(r => setTimeout(r, 800));
  fillLoading.value = false;
  showFillModal.value = false;
}

async function handleSaveDraft() {
  fillLoading.value = true;
  // TODO: POST /app_api/v1/operation-records { form_id, field_values, draft: true }
  await new Promise(r => setTimeout(r, 400));
  fillLoading.value = false;
}
</script>

<template>
  <!-- 待填写数量提示 -->
  <div v-if="pendingCount" class="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3">
    <div class="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
      <i class="fa fa-bell text-primary"></i>
    </div>
    <div>
      <p class="text-sm font-medium text-gray-800">
        您有 <span class="text-primary font-semibold">{{ pendingCount }}</span> 个待填写任务
      </p>
      <p class="text-xs text-gray-500 mt-0.5">
        请在截止时间前完成填写
      </p>
    </div>
  </div>

  <!-- 任务列表 -->
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
    <!-- 工具栏 -->
    <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-end">
      <label class="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer select-none">
        <input v-model="showSubmitted" type="checkbox" class="cursor-pointer" />
        显示已提交
      </label>
    </div>

    <UiAppTable
      :columns="columns"
      :data="filteredTasks"
      :loading="loading"
      row-key="id"
      empty-text="暂无任务"
    >
      <template #form_name="{ row }">
        <span class="font-semibold text-gray-900">{{ row.form_name }}</span>
      </template>

      <template #deadline="{ row }">
        <span class="text-sm" :class="row.status === '已逾期' ? 'text-danger' : 'text-gray-600'">
          {{ row.deadline }}
        </span>
      </template>

      <template #status="{ row }">
        <UiAppBadge :type="getStatusType(row.status)">
          {{ row.status }}
        </UiAppBadge>
      </template>

      <template #actions="{ row }">
        <button
          v-if="row.status === '待填写' || row.status === '已逾期'"
          class="text-primary text-sm hover:text-primary/70 transition-colors cursor-pointer"
          @click.stop="openFill(row)"
        >
          去填写
        </button>
        <button
          v-else
          class="text-gray-500 text-sm hover:text-gray-700 transition-colors cursor-pointer"
        >
          查看已提交
        </button>
      </template>
    </UiAppTable>
  </div>

  <!-- 任务填写弹窗 -->
  <UiAppModal
    v-model="showFillModal"
    :title="fillingTask ? `填写：${fillingTask.form_name}` : ''"
    width="560px"
    confirm-text="提交"
    :confirm-loading="fillLoading"
    @confirm="handleSubmit"
  >
    <template #footer-extra>
      <button
        class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors cursor-pointer"
        @click="handleSaveDraft"
      >
        <i class="fa fa-save mr-1"></i>暂存草稿
      </button>
    </template>

    <div v-if="fillingTask" class="space-y-4">
      <!-- 任务信息 -->
      <div class="p-3 bg-blue-50 rounded-lg text-sm">
        <p class="text-gray-600">
          <span class="font-medium">{{ fillingTask.form_name }}</span>
          · {{ fillingTask.period_label }}
        </p>
        <p class="text-xs text-gray-400 mt-1">
          截止时间：{{ fillingTask.deadline }}
        </p>
      </div>

      <!-- 动态渲染表单字段 -->
      <div class="space-y-3">
        <div v-for="field in fillingTask.fields" :key="field.field_key">
          <label class="block text-xs text-gray-500 mb-1">
            {{ field.name }}
            <span v-if="field.unit">（{{ field.unit }}）</span>
            <span v-if="field.required" class="text-danger">*</span>
          </label>

          <!-- 数字输入 -->
          <input
            v-if="field.type === 'number'"
            v-model.number="fieldValues[field.field_key]"
            type="number"
            min="0"
            placeholder="0"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />

          <!-- 文本输入 -->
          <input
            v-else-if="field.type === 'text'"
            v-model="fieldValues[field.field_key]"
            type="text"
            :placeholder="field.placeholder || '请输入'"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />

          <!-- 多行文本 -->
          <textarea
            v-else-if="field.type === 'textarea'"
            v-model="fieldValues[field.field_key]"
            rows="3"
            :placeholder="field.placeholder || '请输入'"
            class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          ></textarea>

          <!-- 单选 -->
          <select
            v-else-if="field.type === 'select'"
            v-model="fieldValues[field.field_key]"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary appearance-none cursor-pointer"
          >
            <option value="">
              请选择
            </option>
            <option v-for="opt in field.options" :key="opt" :value="opt">
              {{ opt }}
            </option>
          </select>

          <!-- 多选 -->
          <div v-else-if="field.type === 'multi_select'" class="flex flex-wrap gap-2">
            <label
              v-for="opt in field.options"
              :key="opt"
              class="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer"
            >
              <input
                type="checkbox"
                :value="opt"
                :checked="Array.isArray(fieldValues[field.field_key]) && (fieldValues[field.field_key] as string[]).includes(opt)"
                class="cursor-pointer"
                @change="(e: Event) => {
                  const arr = (fieldValues[field.field_key] || []) as string[];
                  const checked = (e.target as HTMLInputElement).checked;
                  fieldValues[field.field_key] = checked ? [...arr, opt] : arr.filter(v => v !== opt);
                }"
              />
              {{ opt }}
            </label>
          </div>

          <!-- 日期 -->
          <input
            v-else-if="field.type === 'date'"
            v-model="fieldValues[field.field_key]"
            type="date"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
          />

          <!-- 时间 -->
          <input
            v-else-if="field.type === 'time'"
            v-model="fieldValues[field.field_key]"
            type="time"
            class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
          />

          <!-- 评分 -->
          <div v-else-if="field.type === 'rating'" class="flex items-center gap-1">
            <button
              v-for="star in 5"
              :key="star"
              class="text-xl cursor-pointer transition-colors"
              :class="(fieldValues[field.field_key] as number) >= star ? 'text-warning' : 'text-gray-300'"
              @click="fieldValues[field.field_key] = star"
            >
              <i class="fa fa-star"></i>
            </button>
          </div>

          <!-- 附件/图片（占位） -->
          <div
            v-else-if="field.type === 'attachment' || field.type === 'image'"
            class="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center cursor-pointer hover:border-primary/30 transition-colors"
          >
            <i class="fa" :class="field.type === 'image' ? 'fa-image' : 'fa-paperclip'"></i>
            <span class="text-sm text-gray-400 ml-1">点击上传{{ field.type === 'image' ? '图片' : '附件' }}</span>
          </div>
        </div>
      </div>
    </div>
  </UiAppModal>
</template>
