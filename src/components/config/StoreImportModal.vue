<script lang="ts" setup>
import type { Region, Store, StoreType } from '@/types/config';
import { computed, ref } from 'vue';
import { STORE_TYPE_OPTIONS } from '@/types/config';

const props = defineProps<{
  modelValue: boolean;
  stores: Store[];
  enabledRegions: Region[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'imported': [newStores: Store[]];
}>();

// ── 通用 CSV 工具 ─────────────────────────────────────────────
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let inQuotes = false;
  let current = '';
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function downloadCsv(rows: (string | number)[][], filename: string) {
  const csv = `\uFEFF${rows.map(row =>
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','),
  ).join('\n')}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── 导入行类型 ────────────────────────────────────────────────
interface ImportRow {
  _index: number;
  _errors: string[];
  _valid: boolean;
  [key: string]: unknown;
}

// ── 门店批量导入 ──────────────────────────────────────────────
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
  const regionNames = props.enabledRegions.map(r => r.region_name).join('/');
  downloadCsv(
    [
      [`门店名称*`, `门店类型*（直营/加盟/旗舰店/社区店）`, `所属区域*（${regionNames}，可填多个用英文逗号隔开）`, '详细地址*', '开业时间（YYYY-MM-DD，可不填）'],
      ['广州天河示例店', '直营', '华南区', '广州市天河区XX路XX号', '2024-01-01'],
      ['深圳跨区示例店', '旗舰店', '华南区,华东区', '深圳市南山区XX路XX号', '2024-06-01'],
    ],
    '门店导入模板.csv',
  );
}

function triggerFileInput() {
  importFileRef.value?.click();
}

function handleFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) { return; }
  const reader = new FileReader();
  reader.onload = (ev) => {
    parseCSV(ev.target?.result as string);
    importStep.value = 2;
    if (importFileRef.value) { importFileRef.value.value = ''; }
  };
  reader.readAsText(file, 'utf-8');
}

function parseCSV(text: string) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    importRows.value = [];
    return;
  }
  const validTypes = STORE_TYPE_OPTIONS.map(o => o.value);
  const validRegionNames = props.enabledRegions.map(r => r.region_name);

  importRows.value = lines.slice(1).map((line, idx) => {
    const cols = parseCsvLine(line);
    const [store_name = '', store_type = '', regions_raw = '', address = '', open_date = ''] = cols;
    const errors: string[] = [];

    if (!store_name) {
      errors.push('门店名称不能为空');
    } else if (store_name.length > 50) {
      errors.push('门店名称不超过50个字符');
    } else if (props.stores.some(s => s.store_name === store_name)) {
      errors.push('门店名称已存在');
    }

    if (!store_type) {
      errors.push('门店类型不能为空');
    } else if (!validTypes.includes(store_type as StoreType)) {
      errors.push(`门店类型应为：${validTypes.join('/')}`);
    }

    if (!regions_raw) {
      errors.push('所属区域不能为空');
    } else {
      const inputRegions = regions_raw.split(',').map(s => s.trim()).filter(Boolean);
      const invalidRegions = inputRegions.filter(r => !validRegionNames.includes(r));
      if (invalidRegions.length > 0) { errors.push(`区域不存在：${invalidRegions.join('、')}`); }
    }

    if (!address) {
      errors.push('详细地址不能为空');
    } else if (address.length > 200) {
      errors.push('详细地址不超过200个字符');
    }

    if (open_date && !/^\d{4}-\d{2}-\d{2}$/.test(open_date)) { errors.push('开业时间格式应为 YYYY-MM-DD'); }

    return { _index: idx + 1, store_name, store_type, regions_raw, address, open_date, _errors: errors, _valid: errors.length === 0 };
  });
}

function confirmImport() {
  if (importPassCount.value === 0) { return; }
  importProcessing.value = true;
  setTimeout(() => {
    const validRows = importRows.value.filter(r => r._valid);
    const newStores: Store[] = validRows.map((row) => {
      const regionNames = (row.regions_raw as string).split(',').map(s => s.trim()).filter(Boolean);
      const matchedRegions = props.enabledRegions.filter(r => regionNames.includes(r.region_name));
      return {
        id: Date.now() + Math.random(),
        store_name: row.store_name as string,
        store_type: row.store_type as StoreType,
        regions: matchedRegions,
        address: row.address as string,
        manager_name: '',
        open_date: (row.open_date as string) || '',
        status: '营业中' as const,
      };
    });
    emit('imported', newStores);
    importResult.value = { success: validRows.length, failed: importFailCount.value };
    importStep.value = 3;
    importProcessing.value = false;
  }, 800);
}

function downloadErrors() {
  downloadCsv(
    [
      ['行号', '门店名称', '门店类型', '所属区域', '详细地址', '开业时间', '错误原因'],
      ...importRows.value.filter(r => !r._valid).map(r => [
        r._index,
        r.store_name as string,
        r.store_type as string,
        r.regions_raw as string,
        r.address as string,
        r.open_date as string,
        (r._errors as string[]).join('; '),
      ]),
    ],
    '门店导入错误明细.csv',
  );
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
    title="批量导入门店"
    width="780px"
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
          <p>1. 先下载标准 CSV 模板，按格式填写门店信息（带 <span class="text-danger">*</span> 为必填列）</p>
          <p>2. 保存后上传文件，系统自动校验并显示预览</p>
          <p>3. 确认无误后点击「确认导入」即可批量创建门店</p>
        </div>
      </div>
      <div class="flex items-center gap-4 p-4 border border-gray-200 rounded-xl">
        <div class="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <i class="fa fa-file-excel-o text-success text-lg"></i>
        </div>
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-700">
            门店导入模板.csv
          </p>
          <p class="text-xs text-gray-400 mt-0.5">
            包含：门店名称、门店类型、所属区域、详细地址、开业时间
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
          支持 .csv 格式，文件大小不超过 5MB，单次最多 500 条
        </p>
        <input
          ref="importFileRef"
          type="file"
          accept=".csv,.xlsx,.xls"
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
                门店名称
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                门店类型
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                所属区域
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                详细地址
              </th>
              <th class="py-2 px-3 text-left font-medium text-gray-500">
                开业时间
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
                {{ row.store_name || '—' }}
              </td>
              <td class="py-2 px-3 text-gray-600">
                {{ row.store_type || '—' }}
              </td>
              <td class="py-2 px-3 text-gray-600">
                {{ row.regions_raw || '—' }}
              </td>
              <td class="py-2 px-3 text-gray-600 max-w-40 truncate">
                {{ row.address || '—' }}
              </td>
              <td class="py-2 px-3 text-gray-600">
                {{ row.open_date || '—' }}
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
        将跳过 {{ importFailCount }} 条失败数据，仅导入 {{ importPassCount }} 条通过数据。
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
          确认导入 {{ importPassCount > 0 ? `（${importPassCount} 条）` : '' }}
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
          成功导入 <strong class="text-success">{{ importResult.success }}</strong> 家门店
          <template v-if="importResult.failed > 0">
            ，<strong class="text-danger">{{ importResult.failed }}</strong> 条因校验失败已跳过
          </template>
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
