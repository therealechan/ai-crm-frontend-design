<script lang="ts" setup>
import type { ChartConfig, Dashboard } from '@/types/bi';
import { ref } from 'vue';

// ── 数据看板（BI 自定义看板） ─────────────────────────────────────────────────
const biDashboards = ref<Dashboard[]>([
  {
    id: 'default-1',
    name: '我的看板',
    charts: [],
    createdAt: '2026-03-10',
  },
]);

const biActiveTabKey = ref('default-1');

const biCurrentDashboard = ref<Dashboard | undefined>(biDashboards.value[0]);

function switchBiTab(id: string) {
  biActiveTabKey.value = id;
  biCurrentDashboard.value = biDashboards.value.find(d => d.id === id);
}

// ── 新建看板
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
  if (biDashboards.value.length >= 20) { return; }
  newModalLoading.value = true;
  setTimeout(() => {
    const id = `dashboard-${Date.now()}`;
    biDashboards.value.push({ id, name, charts: [], createdAt: new Date().toISOString().slice(0, 10) });
    switchBiTab(id);
    showNewDashboardModal.value = false;
    newModalLoading.value = false;
  }, 300);
}

// ── 重命名看板
const showRenameDashboardModal = ref(false);
const renameDashboardName = ref('');
const renameModalLoading = ref(false);

function renameDashboard() {
  if (!biCurrentDashboard.value) { return; }
  renameDashboardName.value = biCurrentDashboard.value.name;
  showRenameDashboardModal.value = true;
}

function confirmRenameDashboard() {
  const name = renameDashboardName.value.trim();
  if (!name || !biCurrentDashboard.value) { return; }
  renameModalLoading.value = true;
  setTimeout(() => {
    biCurrentDashboard.value!.name = name;
    showRenameDashboardModal.value = false;
    renameModalLoading.value = false;
  }, 300);
}

// ── 复制看板
function copyDashboard() {
  if (!biCurrentDashboard.value) { return; }
  if (biDashboards.value.length >= 20) { return; }
  const id = `dashboard-${Date.now()}`;
  const copy: Dashboard = {
    ...JSON.parse(JSON.stringify(biCurrentDashboard.value)),
    id,
    name: `${biCurrentDashboard.value.name}（副本）`,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  biDashboards.value.push(copy);
  switchBiTab(id);
}

// ── 删除看板
const showDeleteDashboardConfirm = ref(false);

function deleteCurrentBiDashboard() {
  if (biDashboards.value.length <= 1) { return; }
  showDeleteDashboardConfirm.value = true;
}

function confirmDeleteDashboard() {
  const idx = biDashboards.value.findIndex(d => d.id === biActiveTabKey.value);
  biDashboards.value.splice(idx, 1);
  switchBiTab(biDashboards.value[Math.max(0, idx - 1)]?.id || biDashboards.value[0].id);
  showDeleteDashboardConfirm.value = false;
}

// ── 图表管理
const showChartDrawer = ref(false);
const editingChart = ref<ChartConfig | null>(null);

function openAddChart() {
  if ((biCurrentDashboard.value?.charts.length || 0) >= 20) { return; }
  editingChart.value = null;
  showChartDrawer.value = true;
}

function openEditChart(chart: ChartConfig) {
  editingChart.value = chart;
  showChartDrawer.value = true;
}

function handleChartConfirm(config: ChartConfig) {
  if (!biCurrentDashboard.value) { return; }
  const existIdx = biCurrentDashboard.value.charts.findIndex(c => c.id === config.id);
  if (existIdx >= 0) {
    biCurrentDashboard.value.charts.splice(existIdx, 1, config);
  } else {
    biCurrentDashboard.value.charts.push(config);
  }
}

function copyChart(chart: ChartConfig) {
  if (!biCurrentDashboard.value) { return; }
  if (biCurrentDashboard.value.charts.length >= 20) { return; }
  const copy: ChartConfig = {
    ...JSON.parse(JSON.stringify(chart)),
    id: `chart-${Date.now()}`,
    title: `${chart.title}（副本）`,
  };
  biCurrentDashboard.value.charts.push(copy);
}

function deleteChart(chartId: string) {
  if (!biCurrentDashboard.value) { return; }
  biCurrentDashboard.value.charts = biCurrentDashboard.value.charts.filter(c => c.id !== chartId);
}
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <!-- 页面标题栏 -->
    <BusinessPageHeader
      title="经营总览"
      subtitle="自定义数据图表，灵活组合分析视图"
    >
      <template #actions>
        <button
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors"
          @click="renameDashboard"
        >
          重命名
        </button>
        <button
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors"
          @click="copyDashboard"
        >
          复制看板
        </button>
        <button
          v-if="biDashboards.length > 1"
          class="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
          @click="deleteCurrentBiDashboard"
        >
          删除看板
        </button>
        <button
          class="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          @click="openNewDashboardModal"
        >
          新建看板
        </button>
      </template>
    </BusinessPageHeader>

    <!-- 看板 Tab 切换 -->
    <div class="mb-5">
      <div class="flex items-center gap-2">
        <button
          v-for="dashboard in biDashboards"
          :key="dashboard.id"
          class="px-4 py-2 text-sm rounded-lg transition-all duration-150"
          :class="biActiveTabKey === dashboard.id
            ? 'bg-primary text-white font-medium shadow-sm'
            : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'"
          @click="switchBiTab(dashboard.id)"
        >
          {{ dashboard.name }}
          <span class="opacity-70">（{{ dashboard.charts.length }}）</span>
        </button>
      </div>
    </div>

    <!-- 看板内容区域 -->
    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <div class="p-5">
        <template v-if="biCurrentDashboard">
          <!-- 有图表时 -->
          <div
            v-if="biCurrentDashboard.charts.length > 0"
            class="grid grid-cols-3 gap-4"
          >
            <BiChartCard
              v-for="chart in biCurrentDashboard.charts"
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
            class="rounded-xl p-12 flex flex-col items-center justify-center"
          >
            <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <i class="fa fa-bar-chart text-2xl text-primary"></i>
            </div>
            <h3 class="text-base font-semibold text-gray-700 mb-1.5">
              还没有图表
            </h3>
            <p class="text-sm text-gray-400 mb-5 text-center max-w-sm">
              点击下方按钮添加自定义图表，选择数据源和展示字段，配置专属的数据分析视图
            </p>
            <button
              class="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors"
              @click="openAddChart"
            >
              <i class="fa fa-plus mr-2"></i>添加图表
            </button>
          </div>
        </template>
      </div>
    </div>
  </div>

  <!-- 重命名看板弹窗 -->
  <UiAppModal
    v-model="showRenameDashboardModal"
    title="重命名看板"
    width="460px"
    confirm-text="确认"
    :confirm-loading="renameModalLoading"
    @confirm="confirmRenameDashboard"
  >
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1.5">看板名称</label>
      <input
        v-model="renameDashboardName"
        type="text"
        placeholder="请输入看板名称，最多 20 个字"
        maxlength="20"
        class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-primary transition-colors"
        @keydown.enter="confirmRenameDashboard"
      />
    </div>
  </UiAppModal>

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

  <!-- 删除看板确认弹窗 -->
  <UiAppModal
    v-model="showDeleteDashboardConfirm"
    title="删除看板"
    width="400px"
    confirm-text="确认删除"
    @confirm="confirmDeleteDashboard"
  >
    <p class="text-sm text-gray-600">
      确定删除看板「{{ biCurrentDashboard?.name }}」及其所有图表吗？此操作不可撤销。
    </p>
  </UiAppModal>

  <!-- 图表配置抽屉 -->
  <BiChartConfigDrawer
    v-model="showChartDrawer"
    :edit-chart="editingChart"
    @confirm="handleChartConfirm"
  />
</template>
