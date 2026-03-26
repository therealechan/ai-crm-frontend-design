<script lang="ts" setup>
import type { Region, StaffUser, Store, UserRole } from '@/types/config';
import { computed, ref } from 'vue';
import * as XLSX from 'xlsx';
import { USER_ROLE_OPTIONS } from '@/types/config';

const props = defineProps<{
  modelValue: boolean;
  staffList: StaffUser[];
  stores: Store[];
  enabledRegions: Region[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'imported': [newStaff: StaffUser[]];
}>();

const roleColor: Record<string, string> = {
  超级管理员: 'bg-primary/10 text-primary',
  区域经理: 'bg-purple/10 text-purple',
  店长: 'bg-warning/10 text-warning',
  销售顾问: 'bg-success/10 text-success',
};

// ── 导入行类型 ────────────────────────────────────────────────
interface ImportRow {
  _index: number;
  _errors: string[];
  _valid: boolean;
  [key: string]: unknown;
}

// ── 人员批量导入 ──────────────────────────────────────────────
const importStep = ref<1 | 2 | 3>(1);
const importFileRef = ref<HTMLInputElement | null>(null);
const importRows = ref<ImportRow[]>([]);
const importResult = ref({ success: 0, failed: 0 });
const importProcessing = ref(false);

const importPassCount = computed(() => importRows.value.filter(r => r._valid).length);
const importFailCount = computed(() => importRows.value.filter(r => !r._valid).length);

function resetState() {
  importStep.value = 1;
  importRows.value = [];
  importResult.value = { success: 0, failed: 0 };
  importProcessing.value = false;
}

function closeModal() {
  emit('update:modelValue', false);
}

function downloadTemplate() {
  const header = ['姓名*', '手机号*', '角色*（区域经理/店长/销售顾问）', '所属门店或区域*（区域经理填区域，其他角色填门店；可填多个，用英文逗号隔开）'];
  const data = [
    header,
    ['张三', '13800138001', '销售顾问', '广州天河旗舰店'],
    ['李区经', '13900139001', '区域经理', '华南区,华东区'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{ wch: 12 }, { wch: 16 }, { wch: 32 }, { wch: 50 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '人员导入');
  XLSX.writeFile(wb, '人员导入模板.xlsx');
}

function triggerFileInput() {
  importFileRef.value?.click();
}

function handleFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) {
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    const data = new Uint8Array(ev.target?.result as ArrayBuffer);
    const wb = XLSX.read(data, { type: 'array' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows: string[][] = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
    parseRows(rows);
    importStep.value = 2;
    if (importFileRef.value) {
      importFileRef.value.value = '';
    }
  };
  reader.readAsArrayBuffer(file);
}

function parseRows(rows: string[][]) {
  if (rows.length < 2) {
    importRows.value = [];
    return;
  }
  const validRoles = USER_ROLE_OPTIONS.filter(o => o.value !== '超级管理员').map(o => o.value);
  const storeNames = props.stores.map(s => s.store_name);
  const regionNames = props.enabledRegions.map(r => r.region_name);
  const existingPhones = props.staffList.map(s => s.phone);

  importRows.value = rows.slice(1).filter(cols => cols.some(c => c.trim())).map((cols, idx) => {
    const [name = '', phone = '', role = '', store_or_region_raw = ''] = cols.map(c => String(c).trim());
    const errors: string[] = [];

    if (!name) {
      errors.push('姓名不能为空');
    } else if (name.length > 20) {
      errors.push('姓名不超过20个字符');
    }

    if (!phone) {
      errors.push('手机号不能为空');
    } else if (!/^1[3-9]\d{9}$/.test(phone)) {
      errors.push('手机号格式不正确');
    } else if (existingPhones.includes(phone)) {
      errors.push('该手机号已被注册');
    }

    if (!role) {
      errors.push('角色不能为空');
    } else if (!validRoles.includes(role as UserRole)) {
      errors.push(`角色应为：${validRoles.join('/')}`);
    }

    if (!store_or_region_raw) {
      errors.push('所属门店或区域不能为空');
    } else {
      const isRegionManager = role === '区域经理';
      const inputItems = store_or_region_raw.split(',').map(s => s.trim()).filter(Boolean);
      if (isRegionManager) {
        const invalidRegions = inputItems.filter(s => !regionNames.includes(s));
        if (invalidRegions.length > 0) {
          errors.push(`区域不存在：${invalidRegions.join('、')}`);
        }
      } else {
        const invalidStores = inputItems.filter(s => !storeNames.includes(s));
        if (invalidStores.length > 0) {
          errors.push(`门店不存在：${invalidStores.join('、')}`);
        }
      }
    }

    return { _index: idx + 1, name, phone, role, store_or_region_raw, _errors: errors, _valid: errors.length === 0 };
  });
}

function confirmImport() {
  if (importPassCount.value === 0) { return; }
  importProcessing.value = true;
  setTimeout(() => {
    const validRows = importRows.value.filter(r => r._valid);
    const newStaff: StaffUser[] = validRows.map(row => ({
      id: Date.now() + Math.random(),
      name: row.name as string,
      phone: row.phone as string,
      role: row.role as UserRole,
      store_or_region_name: row.store_or_region_raw as string,
      status: '在职' as const,
      created_at: new Date().toISOString().slice(0, 10),
    }));
    emit('imported', newStaff);
    importResult.value = { success: validRows.length, failed: importFailCount.value };
    importStep.value = 3;
    importProcessing.value = false;
  }, 800);
}

function downloadErrors() {
  const data = [
    ['行号', '姓名', '手机号', '角色', '所属门店或区域', '错误原因'],
    ...importRows.value.filter(r => !r._valid).map(r => [
      r._index,
      r.name as string,
      r.phone as string,
      r.role as string,
      r.store_or_region_raw as string,
      (r._errors as string[]).join('; '),
    ]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{ wch: 6 }, { wch: 12 }, { wch: 16 }, { wch: 14 }, { wch: 30 }, { wch: 40 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '错误明细');
  XLSX.writeFile(wb, '人员导入错误明细.xlsx');
}

// Reset state when modal opens
function onModalUpdate(val: boolean) {
  if (val) { resetState(); }
  emit('update:modelValue', val);
}
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    title="批量导入人员"
    width="820px"
    :hide-footer="true"
    :close-on-click-overlay="importStep !== 2"
    @update:model-value="onModalUpdate"
  >
    <!-- 步骤指示器 -->
    <div class="flex items-center gap-0 mb-6">
      <template v-for="(step, i) in ['下载模板', '校验数据', '导入完成']" :key="i">
        <div class="flex items-center gap-2">
          <div
            class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
            :class="importStep > i + 1
              ? 'bg-success text-white'
              : importStep === i + 1
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-400'"
          >
            <i v-if="importStep > i + 1" class="fa fa-check text-xs"></i>
            <span v-else>{{ i + 1 }}</span>
          </div>
          <span
            class="text-sm"
            :class="importStep === i + 1 ? 'text-primary font-medium' : 'text-gray-400'"
          >{{ step }}</span>
        </div>
        <div v-if="i < 2" class="flex-1 h-px bg-gray-200 mx-3 min-w-8"></div>
      </template>
    </div>

    <!-- 第一步：下载模板 + 上传文件 -->
    <div v-if="importStep === 1" class="space-y-5">
      <div class="p-4 bg-blue-50 border border-blue-100 rounded-xl flex gap-3">
        <i class="fa fa-info-circle text-primary mt-0.5 flex-shrink-0"></i>
        <div class="text-sm text-gray-600 space-y-1">
          <p class="font-medium text-gray-700">
            操作说明
          </p>
          <p>1. 先下载标准 Excel 模板，按格式填写人员信息（带 <span class="text-danger">*</span> 为必填列）</p>
          <p>2. 区域经理填写所属区域，其他角色填写所属门店；可填多个，用英文逗号隔开</p>
          <p>3. 导入成功后系统自动生成初始密码并通过短信发送给该人员</p>
        </div>
      </div>
      <div class="flex items-center gap-4 p-4 border border-gray-200 rounded-xl">
        <div class="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <i class="fa fa-file-excel-o text-success text-lg"></i>
        </div>
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-700">
            人员导入模板.xlsx
          </p>
          <p class="text-xs text-gray-400 mt-0.5">
            包含：姓名、手机号、角色、所属门店或区域
          </p>
        </div>
        <UiAppButton variant="default" size="sm" @click="downloadTemplate">
          <i class="fa fa-download mr-1"></i>下载模板
        </UiAppButton>
      </div>
      <div
        class="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
        @click="triggerFileInput"
      >
        <i class="fa fa-cloud-upload text-3xl text-gray-300 mb-3 block"></i>
        <p class="text-sm font-medium text-gray-600">
          点击选择文件或将文件拖到此处
        </p>
        <p class="text-xs text-gray-400 mt-1">
          支持 .xlsx、.xls 格式，文件大小不超过 5MB，单次最多 200 条
        </p>
        <input
          ref="importFileRef"
          type="file"
          accept=".xlsx,.xls"
          class="hidden"
          @change="handleFileChange"
        />
      </div>
    </div>

    <!-- 第二步：预览校验结果 -->
    <div v-if="importStep === 2" class="space-y-4">
      <!-- 汇总 -->
      <div class="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
        <span class="text-sm text-gray-500">共 <strong class="text-gray-700">{{ importRows.length }}</strong> 条</span>
        <span class="text-sm text-success flex items-center gap-1">
          <i class="fa fa-check-circle"></i>通过 <strong>{{ importPassCount }}</strong> 条
        </span>
        <span v-if="importFailCount > 0" class="text-sm text-danger flex items-center gap-1">
          <i class="fa fa-times-circle"></i>失败 <strong>{{ importFailCount }}</strong> 条
        </span>
        <button
          v-if="importFailCount > 0"
          class="ml-auto text-xs text-primary hover:underline flex items-center gap-1"
          @click="downloadErrors"
        >
          <i class="fa fa-download"></i>下载错误明细
        </button>
        <button
          class="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
          :class="importFailCount === 0 ? 'ml-auto' : ''"
          @click="importStep = 1"
        >
          <i class="fa fa-refresh"></i>重新上传
        </button>
      </div>
      <!-- 预览表格 -->
      <div class="overflow-auto max-h-72 rounded-lg border border-gray-200">
        <table class="w-full text-sm">
          <thead class="sticky top-0 bg-gray-50">
            <tr class="border-b border-gray-200">
              <th class="py-2 px-3 text-left font-medium text-gray-500 w-12">
                行号
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                姓名
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                手机号
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                角色
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                所属门店或区域
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                校验结果
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in importRows"
              :key="row._index"
              :class="row._valid ? 'hover:bg-gray-50' : 'bg-red-50'"
            >
              <td class="py-2 px-3 text-gray-400">
                {{ row._index }}
              </td>
              <td class="py-2 px-3 text-gray-700">
                {{ row.name || '—' }}
              </td>
              <td class="py-2 px-3 text-gray-600">
                {{ row.phone || '—' }}
              </td>
              <td class="py-2 px-3">
                <span
                  v-if="row.role"
                  class="px-2 py-0.5 rounded-full text-xs"
                  :class="roleColor[row.role as string] || 'bg-gray-100 text-gray-500'"
                >{{ row.role }}</span>
                <span v-else class="text-gray-400">—</span>
              </td>
              <td class="py-2 px-3 text-gray-600 max-w-44 truncate">
                {{ row.store_or_region_raw || '—' }}
              </td>
              <td class="py-2 px-3">
                <span v-if="row._valid" class="text-success text-xs flex items-center gap-1">
                  <i class="fa fa-check-circle"></i>通过
                </span>
                <span v-else class="text-danger text-xs">
                  {{ (row._errors as string[]).join('；') }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="importPassCount === 0" class="p-3 bg-danger/5 border border-danger/20 rounded-lg text-sm text-danger flex gap-2">
        <i class="fa fa-exclamation-triangle mt-0.5 flex-shrink-0"></i>
        全部行校验失败，请修正后重新上传。
      </div>
      <div v-else-if="importFailCount > 0" class="p-3 bg-warning/5 border border-warning/20 rounded-lg text-sm text-gray-600 flex gap-2">
        <i class="fa fa-exclamation-triangle text-warning mt-0.5 flex-shrink-0"></i>
        将跳过 {{ importFailCount }} 条失败数据，仅导入 {{ importPassCount }} 条通过数据。导入成功后系统将自动发送初始密码短信。
      </div>
      <!-- 操作 -->
      <div class="flex justify-end gap-3 pt-2 border-t border-gray-100">
        <UiAppButton variant="default" size="sm" @click="closeModal">
          取消
        </UiAppButton>
        <UiAppButton
          variant="primary"
          size="sm"
          :loading="importProcessing"
          :disabled="importPassCount === 0"
          @click="confirmImport"
        >
          确认导入 {{ importPassCount > 0 ? `（${importPassCount} 人）` : '' }}
        </UiAppButton>
      </div>
    </div>

    <!-- 第三步：导入完成 -->
    <div v-if="importStep === 3" class="py-6 text-center space-y-4">
      <div class="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
        <i class="fa fa-check-circle text-success text-3xl"></i>
      </div>
      <div>
        <p class="text-base font-semibold text-gray-800">
          导入完成
        </p>
        <p class="text-sm text-gray-500 mt-1">
          成功导入 <strong class="text-success">{{ importResult.success }}</strong> 名人员
          <template v-if="importResult.failed > 0">
            ，<strong class="text-danger">{{ importResult.failed }}</strong> 条因校验失败已跳过
          </template>
        </p>
        <p v-if="importResult.success > 0" class="text-xs text-gray-400 mt-1 flex items-center justify-center gap-1">
          <i class="fa fa-mobile"></i>
          初始密码已通过短信发送至各人员手机
        </p>
      </div>
      <div class="flex justify-center gap-3 pt-2">
        <UiAppButton
          v-if="importResult.failed > 0"
          variant="default"
          size="sm"
          @click="downloadErrors"
        >
          <i class="fa fa-download mr-1"></i>下载失败明细
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="closeModal">
          完成
        </UiAppButton>
      </div>
    </div>
  </UiAppModal>
</template>
