<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type {
  AiModel,
  PromptForm,
  PromptItem,
  PromptScene,
  PromptStatus,
} from '@/types/knowledge';
import { reactive, ref } from 'vue';
import {
  AI_MODEL_OPTIONS,
  DEFAULT_PROMPT_FORM,
  PROMPT_SCENE_OPTIONS,
} from '@/types/knowledge';

// ── 模拟数据 ──────────────────────────────────────────────
const mockPrompts = reactive<PromptItem[]>([
  {
    id: 1,
    name: '客户跟进建议生成',
    scene: '客户跟进建议',
    model: 'GPT-4o',
    version: 'v1.2',
    updated_at: '2026-03-05',
    status: '启用',
    system_prompt: '你是一位拥有10年经验的家居行业销售顾问，擅长分析客户心理和制定跟进策略。',
    user_prompt_template: '请根据以下客户信息为销售顾问生成3条具体的跟进建议：\n\n客户信息：{customer_profile}\n\n最近跟进记录：{follow_history}\n\n当前客户状态：{customer_status}',
    output_format: '以JSON格式输出，包含：suggestions（建议列表）、scripts（推荐话术）、best_time（最佳跟进时间）',
    variables: [
      { name: '{customer_profile}', description: '客户基础画像（姓名、需求、预算等）' },
      { name: '{follow_history}', description: '最近3次跟进记录摘要' },
      { name: '{customer_status}', description: '当前客户所处阶段' },
    ],
  },
  {
    id: 3,
    name: '跟进记录规范整理',
    scene: '跟进记录整理',
    model: '通义千问',
    version: 'v1.1',
    updated_at: '2026-02-20',
    status: '启用',
    system_prompt: '你是一位CRM系统助理，负责将销售的口头表述整理成规范的CRM跟进记录。',
    user_prompt_template: '请将以下销售口述内容整理成规范的跟进记录：\n\n{raw_input}',
    output_format: '输出结构化记录：跟进方式、跟进内容摘要、客户反馈、下次计划',
    variables: [
      { name: '{raw_input}', description: '销售输入的原始口述文字' },
    ],
  },
]);

// ── 列表筛选 ──────────────────────────────────────────────
const filterScene = ref<PromptScene | ''>('');
const filterStatus = ref<PromptStatus | ''>('');

const filteredPrompts = reactive<PromptItem[]>([...mockPrompts]);

// ── 列定义 ───────────────────────────────────────────────
const columns: TableColumn[] = [
  { key: 'name', title: '提示词名称', sortable: true },
  { key: 'scene', title: '使用场景' },
  { key: 'model', title: 'AI模型' },
  { key: 'version', title: '版本' },
  { key: 'updated_at', title: '最后修改', sortable: true },
  { key: 'status', title: '状态' },
  { key: 'actions', title: '操作' },
];

// ── 排序 ─────────────────────────────────────────────────
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);

function handleSort(key: string, order: 'asc' | 'desc' | null) {
  sortKey.value = key;
  sortOrder.value = order;
  applyFilter();
}

function applyFilter() {
  const scene = filterScene.value;
  const status = filterStatus.value;
  let result = mockPrompts.filter((p) => {
    return (!scene || p.scene === scene) && (!status || p.status === status);
  });
  if (sortKey.value && sortOrder.value) {
    const key = sortKey.value as keyof PromptItem;
    const dir = sortOrder.value === 'asc' ? 1 : -1;
    result = [...result].sort((a, b) => {
      const va = a[key] ?? '';
      const vb = b[key] ?? '';
      return va < vb ? -dir : va > vb ? dir : 0;
    });
  }
  filteredPrompts.splice(0, filteredPrompts.length, ...result);
}

// ── 分页 ─────────────────────────────────────────────────
const currentPage = ref(1);
const pageSize = ref(10);

// ── 编辑弹窗 ─────────────────────────────────────────────
const showEditorModal = ref(false);
const editingPrompt = ref<PromptItem | null>(null);
const form = reactive<PromptForm>(DEFAULT_PROMPT_FORM());

function openEdit(prompt: PromptItem) {
  editingPrompt.value = prompt;
  Object.assign(form, {
    name: prompt.name,
    scene: prompt.scene,
    model: prompt.model,
    system_prompt: prompt.system_prompt,
    user_prompt_template: prompt.user_prompt_template,
    output_format: prompt.output_format,
    status: prompt.status,
  });
  showEditorModal.value = true;
}

function savePrompt() {
  if (!editingPrompt.value) { return; }
  const now = new Date().toISOString().slice(0, 10);
  const idx = mockPrompts.findIndex(p => p.id === editingPrompt.value!.id);
  if (idx >= 0) {
    Object.assign(mockPrompts[idx], {
      name: form.name,
      scene: form.scene as PromptScene,
      model: form.model as AiModel,
      system_prompt: form.system_prompt,
      user_prompt_template: form.user_prompt_template,
      output_format: form.output_format,
      status: form.status,
      updated_at: now,
      version: bumpVersion(mockPrompts[idx].version),
    });
  }
  applyFilter();
  showEditorModal.value = false;
}

function bumpVersion(v: string): string {
  const match = v.match(/v(\d+)\.(\d+)/);
  if (!match) { return v; }
  return `v${match[1]}.${Number.parseInt(match[2]) + 1}`;
}

// ── 测试弹窗 ─────────────────────────────────────────────
const showTestModal = ref(false);
const testingPrompt = ref<PromptItem | null>(null);
const testInputs = reactive<Record<string, string>>({});
const testOutput = ref('');
const testLoading = ref(false);

function openTest(prompt: PromptItem) {
  testingPrompt.value = prompt;
  // 初始化测试输入变量
  Object.keys(testInputs).forEach(k => delete testInputs[k]);
  prompt.variables.forEach((v) => {
    testInputs[v.name] = '';
  });
  testOutput.value = '';
  showTestModal.value = true;
}

function copyToClipboard(text: string) {
  window.navigator.clipboard.writeText(text).catch(() => {});
}

function runTest() {
  testLoading.value = true;
  testOutput.value = '';
  // 模拟AI测试输出
  setTimeout(() => {
    testOutput.value = `【AI测试输出示例】\n\n根据您提供的测试数据，AI生成的结果如下：\n\n1. **跟进建议**：建议在本周五下午联系该客户，提及其之前关注的全屋定制方案，并告知近期有限时优惠活动。\n\n2. **推荐话术**：「[客户姓名]您好，我是[销售姓名]，上次您参观的那套全屋定制方案，我们本周有专属优惠，想约您来店再看一看...」\n\n3. **最佳跟进时间**：周五下午 14:00-17:00\n\n（以上为模拟输出，实际部署时将调用真实AI接口）`;
    testLoading.value = false;
  }, 2000);
}

// ── 切换状态 ────────────────────────────────────────────
function toggleStatus(prompt: PromptItem) {
  prompt.status = prompt.status === '启用' ? '停用' : '启用';
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- 说明提示 -->
    <div class="bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 flex items-start gap-3">
      <i class="fa fa-info-circle text-primary mt-0.5"></i>
      <div>
        <p class="text-sm text-gray-700 font-medium">
          提示词库是AI功能的「操作手册」
        </p>
        <p class="text-xs text-gray-500 mt-0.5">
          管理员可在此调整各AI功能的提示词，优化AI的输出效果。修改后自动生成新版本记录，可随时回滚。
        </p>
      </div>
    </div>

    <!-- 筛选 -->
    <div class="bg-white rounded-xl shadow-sm p-4">
      <div class="flex gap-3">
        <select
          v-model="filterScene"
          class="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          @change="applyFilter"
        >
          <option value="">
            全部场景
          </option>
          <option
            v-for="s in PROMPT_SCENE_OPTIONS"
            :key="s.value"
            :value="s.value"
          >
            {{ s.label }}
          </option>
        </select>
        <select
          v-model="filterStatus"
          class="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          @change="applyFilter"
        >
          <option value="">
            全部状态
          </option>
          <option value="启用">
            启用
          </option>
          <option value="停用">
            停用
          </option>
        </select>
        <select
          class="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        >
          <option value="">
            全部模型
          </option>
          <option
            v-for="m in AI_MODEL_OPTIONS"
            :key="m.value"
            :value="m.value"
          >
            {{ m.label }}
          </option>
        </select>
      </div>
    </div>

    <!-- 列表 -->
    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <UiAppTable
        :columns="columns"
        :data="filteredPrompts"
        :sort-key="sortKey"
        :sort-order="sortOrder"
        empty-text="暂无提示词"
        @sort="handleSort"
      >
        <template #name="{ row }">
          <p class="font-medium text-gray-700 text-sm">
            {{ row.name }}
          </p>
          <p class="text-xs text-gray-400 mt-0.5 max-w-48 truncate">
            {{ row.system_prompt.slice(0, 40) }}...
          </p>
        </template>
        <template #scene="{ row }">
          <span class="inline-block px-2 py-0.5 bg-purple/10 text-purple text-xs rounded-full">{{ row.scene }}</span>
        </template>
        <template #model="{ row }">
          <span
            class="inline-block px-2 py-0.5 text-xs rounded"
            :class="{
              'bg-success/10 text-success': row.model === 'GPT-4o',
              'bg-warning/10 text-warning': row.model === 'Claude',
              'bg-primary/10 text-primary': row.model === '通义千问',
              'bg-gray-100 text-gray-600': row.model === 'DeepSeek',
            }"
          >{{ row.model }}</span>
        </template>
        <template #status="{ row }">
          <button
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors"
            :class="row.status === '启用'
              ? 'bg-success/10 text-success hover:bg-success/20'
              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'"
            @click="toggleStatus(row)"
          >
            <span
              class="w-1.5 h-1.5 rounded-full"
              :class="row.status === '启用' ? 'bg-success' : 'bg-gray-400'"
            ></span>
            {{ row.status }}
          </button>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-3 text-sm">
            <button class="text-primary hover:underline" @click="openEdit(row)">
              编辑
            </button>
            <button class="text-gray-500 hover:underline" @click="openTest(row)">
              测试
            </button>
          </div>
        </template>
      </UiAppTable>
      <div class="px-4 py-3 border-t border-gray-200">
        <UiAppPagination
          v-model:current="currentPage"
          :total="filteredPrompts.length"
          :page-size="pageSize"
        />
      </div>
    </div>
  </div>

  <!-- ── 提示词编辑器弹窗 ── -->
  <UiAppModal
    v-model="showEditorModal"
    :title="`编辑提示词：${editingPrompt?.name ?? ''}`"
    width="760px"
  >
    <div class="space-y-4 py-1">
      <!-- 基础信息 -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-1">
            提示词名称
          </label>
          <input
            v-model="form.name"
            type="text"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-1">
            使用场景
          </label>
          <select
            v-model="form.scene"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option value="" disabled>
              请选择
            </option>
            <option v-for="s in PROMPT_SCENE_OPTIONS" :key="s.value" :value="s.value">
              {{ s.label }}
            </option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-1">
            AI 模型
          </label>
          <select
            v-model="form.model"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option v-for="m in AI_MODEL_OPTIONS" :key="m.value" :value="m.value">
              {{ m.label }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-1">
            状态
          </label>
          <select
            v-model="form.status"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option value="启用">
              启用
            </option>
            <option value="停用">
              停用
            </option>
          </select>
        </div>
      </div>

      <!-- System Prompt -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          System Prompt
          <span class="text-xs text-gray-400 font-normal ml-1">（角色设定和任务说明）</span>
        </label>
        <textarea
          v-model="form.system_prompt"
          rows="3"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none font-mono"
        ></textarea>
      </div>

      <!-- User Prompt 模板 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          User Prompt 模板
          <span class="text-xs text-gray-400 font-normal ml-1">（包含{变量}占位符）</span>
        </label>
        <textarea
          v-model="form.user_prompt_template"
          rows="5"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none font-mono"
        ></textarea>

        <!-- 变量说明 -->
        <div
          v-if="editingPrompt?.variables.length"
          class="mt-2 p-3 bg-gray-50 rounded-lg"
        >
          <p class="text-xs font-medium text-gray-500 mb-1.5">
            可用变量说明：
          </p>
          <div class="space-y-1">
            <div
              v-for="v in editingPrompt.variables"
              :key="v.name"
              class="flex gap-2 text-xs"
            >
              <code class="bg-primary/10 text-primary px-1.5 py-0.5 rounded font-mono">{{ v.name }}</code>
              <span class="text-gray-500">{{ v.description }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 输出格式要求 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          输出格式要求
        </label>
        <textarea
          v-model="form.output_format"
          rows="3"
          placeholder="规定AI输出的结构和格式"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
        ></textarea>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="showEditorModal = false">
        取消
      </UiAppButton>
      <UiAppButton
        variant="outline"
        @click="() => { showEditorModal = false; openTest(editingPrompt!) }"
      >
        <i class="fa fa-play mr-1"></i>保存并测试
      </UiAppButton>
      <UiAppButton variant="primary" @click="savePrompt">
        保存（自动版本+1）
      </UiAppButton>
    </template>
  </UiAppModal>

  <!-- ── 测试弹窗 ── -->
  <UiAppModal
    v-model="showTestModal"
    :title="`测试提示词：${testingPrompt?.name ?? ''}`"
    width="720px"
  >
    <div class="grid grid-cols-2 gap-4">
      <!-- 左侧：输入 -->
      <div class="space-y-3">
        <h4 class="text-sm font-medium text-gray-700 flex items-center gap-2">
          <i class="fa fa-pencil-square-o text-primary"></i>
          填入测试数据
        </h4>
        <div
          v-for="v in testingPrompt?.variables ?? []"
          :key="v.name"
          class="space-y-1"
        >
          <label class="text-xs text-gray-500">
            <code class="bg-primary/10 text-primary px-1 rounded">{{ v.name }}</code>
            <span class="ml-1">{{ v.description }}</span>
          </label>
          <textarea
            v-model="testInputs[v.name]"
            rows="3"
            :placeholder="`请输入${v.description}的测试值`"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary resize-none"
          ></textarea>
        </div>

        <UiAppButton
          variant="primary"
          class="w-full"
          @click="runTest"
        >
          <i class="fa fa-play mr-1"></i>运行测试
        </UiAppButton>
      </div>

      <!-- 右侧：输出 -->
      <div class="space-y-3">
        <h4 class="text-sm font-medium text-gray-700 flex items-center gap-2">
          <i class="fa fa-magic text-success"></i>
          AI 输出预览
          <span
            v-if="testingPrompt"
            class="ml-auto text-xs text-gray-400 font-normal"
          >
            模型：{{ testingPrompt.model }}
          </span>
        </h4>

        <div
          class="min-h-64 border border-gray-200 rounded-xl p-4 bg-gray-50 text-sm text-gray-700 leading-relaxed"
        >
          <div v-if="testLoading" class="flex items-center justify-center h-48">
            <UiAppLoading message="AI 正在生成中..." />
          </div>
          <pre
            v-else-if="testOutput"
            class="whitespace-pre-wrap font-sans text-xs"
          >{{ testOutput }}</pre>
          <div
            v-else
            class="flex flex-col items-center justify-center h-48 text-gray-400"
          >
            <i class="fa fa-robot text-3xl mb-2"></i>
            <p class="text-xs">
              填入测试数据后点击「运行测试」
            </p>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="showTestModal = false">
        关闭
      </UiAppButton>
      <UiAppButton
        v-if="testOutput"
        variant="outline"
        @click="copyToClipboard(testOutput)"
      >
        <i class="fa fa-copy mr-1"></i>复制输出
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
