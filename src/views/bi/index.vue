<script lang="ts" setup>
/* eslint-disable no-alert */
import type { ChartConfig, Dashboard } from '@/types/bi';
import { computed, ref } from 'vue';

// ── 看板列表 ──────────────────────────────────────────────────────────────────
const dashboards = ref<Dashboard[]>([
  {
    id: 'default-1',
    name: '我的看板',
    charts: [],
    createdAt: '2026-03-10',
  },
]);

const activeTabKey = ref('default-1');

const currentDashboard = computed(() =>
  dashboards.value.find(d => d.id === activeTabKey.value),
);

// ── 新建看板 ──────────────────────────────────────────────────────────────────
const showNewDashboardModal = ref(false);
const newDashboardName = ref('');
const newModalLoading = ref(false);

function openNewDashboardModal() {
  newDashboardName.value = '';
  showNewDashboardModal.value = true;
}

function confirmNewDashboard() {
  const name = newDashboardName.value.trim();
  if (!name) { return; }
  if (dashboards.value.length >= 20) {
    alert('最多创建 20 个看板');
    return;
  }
  newModalLoading.value = true;
  setTimeout(() => {
    const id = `dashboard-${Date.now()}`;
    dashboards.value.push({ id, name, charts: [], createdAt: new Date().toISOString().slice(0, 10) });
    activeTabKey.value = id;
    showNewDashboardModal.value = false;
    newModalLoading.value = false;
  }, 300);
}

// ── 复制看板 ──────────────────────────────────────────────────────────────────
function copyCurrentDashboard() {
  const current = currentDashboard.value;
  if (!current) { return; }
  if (dashboards.value.length >= 20) {
    alert('最多创建 20 个看板');
    return;
  }
  const id = `dashboard-${Date.now()}`;
  const copy: Dashboard = {
    id,
    name: `${current.name}（副本）`,
    charts: JSON.parse(JSON.stringify(current.charts)).map((c: ChartConfig) => ({
      ...c,
      id: `chart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    })),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  dashboards.value.push(copy);
  activeTabKey.value = id;
}

// ── 删除看板 ──────────────────────────────────────────────────────────────────
function deleteCurrentDashboard() {
  if (dashboards.value.length <= 1) {
    alert('至少保留一个看板');
    return;
  }
  if (!confirm(`确定删除看板「${currentDashboard.value?.name}」及其所有图表吗？`)) { return; }
  const idx = dashboards.value.findIndex(d => d.id === activeTabKey.value);
  dashboards.value.splice(idx, 1);
  activeTabKey.value = dashboards.value[Math.max(0, idx - 1)]?.id || dashboards.value[0].id;
}

// ── 编辑看板名称 ──────────────────────────────────────────────────────────────
const showRenameModal = ref(false);
const renameName = ref('');

function openRenameModal() {
  renameName.value = currentDashboard.value?.name || '';
  showRenameModal.value = true;
}

function confirmRename() {
  const name = renameName.value.trim();
  if (!name || !currentDashboard.value) { return; }
  currentDashboard.value.name = name;
  showRenameModal.value = false;
}

// ── 导出PDF（占位） ──────────────────────────────────────────────────────────
function exportPDF() {
  alert('PDF导出功能开发中，将对接后端 /app_api/v1/bi/export-pdf 接口');
}

// ── 图表管理 ──────────────────────────────────────────────────────────────────
const showChartDrawer = ref(false);
const editingChart = ref<ChartConfig | null>(null);

function openAddChart() {
  if ((currentDashboard.value?.charts.length || 0) >= 20) {
    alert('每个看板最多 20 个图表');
    return;
  }
  editingChart.value = null;
  showChartDrawer.value = true;
}

function openEditChart(chart: ChartConfig) {
  editingChart.value = chart;
  showChartDrawer.value = true;
}

function handleChartConfirm(config: ChartConfig) {
  if (!currentDashboard.value) { return; }
  const existIdx = currentDashboard.value.charts.findIndex(c => c.id === config.id);
  if (existIdx >= 0) {
    // 编辑模式：替换
    currentDashboard.value.charts.splice(existIdx, 1, config);
  } else {
    // 新增
    currentDashboard.value.charts.push(config);
  }
}

function copyChart(chart: ChartConfig) {
  if (!currentDashboard.value) { return; }
  if (currentDashboard.value.charts.length >= 20) {
    alert('每个看板最多 20 个图表');
    return;
  }
  const copy: ChartConfig = {
    ...JSON.parse(JSON.stringify(chart)),
    id: `chart-${Date.now()}`,
    title: `${chart.title}（副本）`,
  };
  currentDashboard.value.charts.push(copy);
}

function deleteChart(chartId: string) {
  if (!currentDashboard.value) { return; }
  currentDashboard.value.charts = currentDashboard.value.charts.filter(c => c.id !== chartId);
}
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <!-- 页面标题栏 -->
    <BusinessPageHeader title="智能BI看板" subtitle="自定义数据图表，灵活组合分析视图">
      <template #actions>
        <UiAppButton variant="default" size="sm" @click="openRenameModal">
          <i class="fa fa-pencil mr-1"></i>重命名
        </UiAppButton>
        <UiAppButton variant="default" size="sm" @click="copyCurrentDashboard">
          <i class="fa fa-copy mr-1"></i>复制看板
        </UiAppButton>
        <UiAppButton variant="default" size="sm" @click="exportPDF">
          <i class="fa fa-download mr-1"></i>导出PDF
        </UiAppButton>
        <UiAppButton variant="danger" size="sm" @click="deleteCurrentDashboard">
          <i class="fa fa-trash mr-1"></i>删除看板
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="openNewDashboardModal">
          <i class="fa fa-plus mr-1"></i>新建看板
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <div class="p-6">
      <!-- 看板标签切换栏 -->
      <div class="flex items-center gap-2 mb-5 overflow-x-auto pb-1 -mx-1 px-1">
        <button
          v-for="dashboard in dashboards"
          :key="dashboard.id"
          class="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all border"
          :class="activeTabKey === dashboard.id
            ? 'bg-primary text-white border-primary shadow-sm'
            : 'bg-white text-gray-600 border-gray-200 hover:border-primary/40 hover:text-primary'"
          @click="activeTabKey = dashboard.id"
        >
          {{ dashboard.name }}
          <span class="text-xs opacity-70 ml-1">({{ dashboard.charts.length }})</span>
        </button>
      </div>

      <!-- 图表内容区 -->
      <template v-if="currentDashboard">
        <!-- 有图表时 -->
        <div
          v-if="currentDashboard.charts.length > 0"
          class="grid grid-cols-3 gap-4"
        >
          <BiChartCard
            v-for="chart in currentDashboard.charts"
            :key="chart.id"
            :config="chart"
            @edit="openEditChart(chart)"
            @copy="copyChart(chart)"
            @delete="deleteChart(chart.id)"
          />

          <!-- 添加图表按钮卡片 -->
          <button
            class="bg-white/60 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary/40 hover:bg-primary/3 transition-all flex flex-col items-center justify-center min-h-48 col-span-1 cursor-pointer group"
            @click="openAddChart"
          >
            <div class="w-12 h-12 rounded-full bg-gray-100 group-hover:bg-primary/10 flex items-center justify-center mb-3 transition-colors">
              <i class="fa fa-plus text-gray-400 group-hover:text-primary text-lg transition-colors"></i>
            </div>
            <span class="text-sm text-gray-400 group-hover:text-primary font-medium transition-colors">添加图表</span>
          </button>
        </div>

        <!-- 空状态 -->
        <div
          v-else
          class="bg-white rounded-xl p-16 shadow-sm flex flex-col items-center justify-center"
        >
          <div class="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-5">
            <i class="fa fa-bar-chart text-3xl text-primary"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">
            还没有图表
          </h3>
          <p class="text-sm text-gray-400 mb-6 text-center max-w-sm">
            点击下方按钮添加自定义图表，选择数据源和展示字段，配置专属的数据分析视图
          </p>
          <UiAppButton variant="primary" @click="openAddChart">
            <i class="fa fa-plus mr-2"></i>添加图表
          </UiAppButton>
        </div>
      </template>
    </div>
  </div>

  <!-- 新建看板弹窗 -->
  <UiAppModal
    v-model="showNewDashboardModal"
    title="新建看板"
    width="460px"
    confirm-text="创建"
    :confirm-loading="newModalLoading"
    @confirm="confirmNewDashboard"
  >
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">看板名称</label>
        <input
          v-model="newDashboardName"
          type="text"
          placeholder="请输入看板名称，最多 20 个字"
          maxlength="20"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary transition-colors"
          @keydown.enter="confirmNewDashboard"
        />
      </div>
      <div class="bg-primary/5 rounded-lg p-3 text-xs text-gray-500 leading-relaxed">
        <i class="fa fa-info-circle text-primary mr-1"></i>
        创建后可自由添加图表，选择数据源和展示字段。每位用户最多可创建 20 个看板。
      </div>
    </div>
  </UiAppModal>

  <!-- 重命名看板弹窗 -->
  <UiAppModal
    v-model="showRenameModal"
    title="重命名看板"
    width="420px"
    confirm-text="保存"
    @confirm="confirmRename"
  >
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1.5">看板名称</label>
      <input
        v-model="renameName"
        type="text"
        placeholder="请输入新名称"
        maxlength="20"
        class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary transition-colors"
        @keydown.enter="confirmRename"
      />
    </div>
  </UiAppModal>

  <!-- 图表配置抽屉 -->
  <BiChartConfigDrawer
    v-model="showChartDrawer"
    :edit-chart="editingChart"
    @confirm="handleChartConfirm"
  />
</template>
