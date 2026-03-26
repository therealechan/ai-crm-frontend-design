<script lang="ts" setup>
import type {
  ScriptCategory,
  ScriptForm,
  ScriptItem,
} from '@/types/knowledge';
import { computed, reactive, ref } from 'vue';
import {
  DEFAULT_SCRIPT_FORM,
  SCRIPT_CATEGORIES,
  SCRIPT_CHANNEL_OPTIONS,
} from '@/types/knowledge';

// ── 话术分类树 ────────────────────────────────────────────
const categories = reactive<ScriptCategory[]>(SCRIPT_CATEGORIES);
const selectedCategoryId = ref<number | null>(null);
const expandedIds = ref<number[]>([]);

function toggleExpand(id: number) {
  const idx = expandedIds.value.indexOf(id);
  if (idx >= 0) {
    expandedIds.value.splice(idx, 1);
  } else {
    expandedIds.value.push(id);
  }
}

function selectCategory(id: number | null) {
  selectedCategoryId.value = id;
}

// ── 模拟数据（含完整话术正文） ─────────────────────────────
const mockScripts = reactive<ScriptItem[]>([
  {
    id: 1,
    title: '高意向客户邀约到店话术',
    category: '邀约到店',
    category_id: 11,
    scene: '邀约到店 · 初次邀约',
    channels: ['微信', '电话'],
    customer_statuses: ['意向客户'],
    summary: '您好[客户姓名]，我是[门店名称]的[销售姓名]，您之前咨询过...',
    content: '[客户姓名]您好，我是[门店名称]的专属顾问[销售姓名]，上次您来店参观对我们的全屋定制很感兴趣！\n\n我们本周刚到了几套新样品，正好有您之前看中的那个风格，想邀请您这周末来店里看看，顺便我们可以根据您家的户型给您做一个免费的设计方案，大概花您半小时时间，您看[时间1]或者[时间2]哪个方便？',
    key_points: '1. 先提起上次的接触点，让客户有记忆感\n2. 给出两个具体时间选项，而不是问"什么时候方便"\n3. 强调"免费"和"半小时"降低客户心理门槛',
    creator: '张店长',
    use_count: 86,

    ai_training: true,
    created_at: '2026-01-10',
    updated_at: '2026-02-20',
  },
  {
    id: 2,
    title: '价格异议处理标准话术',
    category: '报价谈判',
    category_id: 12,
    scene: '报价谈判 · 价格异议处理',
    channels: ['到店', '电话'],
    customer_statuses: ['已报价'],
    summary: '我非常理解您对价格的关注，好的产品值得这个价格。我们...',
    content: '[客户姓名]，您说的我完全理解，现在装修大家都很在意预算，这很正常！\n\n不过我想帮您算一笔账——我们的产品用的是[核心材料]，保用[年限]年。如果按年均使用成本来算，其实每天不到[金额]元。而且我们有[具体服务承诺]，很多客户用了之后都说很值。\n\n您觉得这样对比来看，我们的价格是不是还挺合理的？如果预算确实有压力，我可以帮您看看有没有适合您需求又稍微调整一下配置的方案。',
    key_points: '1. 先共情，不要直接反驳\n2. 用"算账"的方式转换客户的价格认知\n3. 最后给出退路（调整配置），让客户不觉得被逼迫',
    creator: '王经理',
    use_count: 124,

    ai_training: true,
    created_at: '2026-01-15',
    updated_at: '2026-02-18',
  },
  {
    id: 3,
    title: '微信添加后破冰开场话术',
    category: '初次接触',
    category_id: 10,
    scene: '初次接触 · 微信添加后首次沟通',
    channels: ['微信'],
    customer_statuses: ['潜在客户', '意向客户'],
    summary: '您好[客户姓名]，很高兴认识您！我是[门店名称]的专属顾问...',
    content: '[客户姓名]您好，很高兴认识您！我是[门店名称]的家居顾问[销售姓名] 😊\n\n我加您微信是想更方便地为您服务。请问您目前是在准备装修，还是只是先了解一下呢？\n\n不管哪种情况都没关系，我可以给您发一些我们最近的实景案例，您先看看有没有喜欢的风格～',
    key_points: '1. 发消息前先加一个表情，拉近距离\n2. 问题要给客户留退路，不要问"几月份装修"\n3. 主动发案例，创造下一次沟通机会',
    creator: '李顾问',
    use_count: 203,

    ai_training: true,
    created_at: '2026-01-08',
    updated_at: '2026-02-25',
  },
  {
    id: 4,
    title: '临门一脚成交话术（限时优惠）',
    category: '促单成交',
    category_id: 13,
    scene: '促单成交 · 节假日限时优惠',
    channels: ['到店', '微信', '电话'],
    customer_statuses: ['已报价', '意向客户'],
    summary: '[客户姓名]，我们这个月底活动马上结束了，您之前看的那套方案...',
    content: '[客户姓名]，有个好消息想第一时间告诉您！\n\n您之前看中的那套方案，现在参加我们的[活动名称]，可以直接优惠[金额/折扣]，比平时划算很多。活动[截止日期]就结束了，我刚帮您查了一下，您那个款式的[颜色/规格]还有库存。\n\n要不这两天您来店里，我把最终方案再跟您确认一下？定下来也能早点排上安装档期。',
    key_points: '1. 用"有个好消息"开场，营造惊喜感\n2. 给出截止时间制造紧迫感\n3. 提库存稀缺性，加强促单力度\n4. 以"确认方案"为由再次邀约，降低抵触感',
    creator: '张店长',
    use_count: 67,

    ai_training: true,
    created_at: '2026-02-01',
    updated_at: '2026-03-01',
  },
  {
    id: 5,
    title: '安装完成满意度回访话术',
    category: '售后维护',
    category_id: 14,
    scene: '售后维护 · 安装完成回访',
    channels: ['电话', '微信'],
    customer_statuses: ['已成交'],
    summary: '[客户姓名]您好，您家里的产品已经安装好了，我特意来问一下...',
    content: '[客户姓名]您好，我是[门店名称]的[销售姓名]，打扰您一下！\n\n您家的产品已经安装完了，我特意来问问您用起来怎么样，有没有什么地方不满意或者需要调整的？\n\n（如果满意）太好了，您有朋友如果也有装修需求，欢迎把我推荐给他们，我会给您朋友一个专属优惠的 🙏\n\n（如果有问题）您说的问题我马上记下来，今天就跟进处理，保证让您满意！',
    key_points: '1. 先问满意度，表示真正关心\n2. 满意的情况下自然引出转介绍\n3. 有问题时态度要积极，当天就要跟进',
    creator: '李顾问',
    use_count: 45,

    ai_training: false,
    created_at: '2026-02-10',
    updated_at: '2026-02-28',
  },
  {
    id: 6,
    title: '长期沉默客户激活话术',
    category: '流失挽回',
    category_id: 15,
    scene: '流失挽回 · 长期未响应客户激活',
    channels: ['微信', '电话'],
    customer_statuses: ['已流失', '潜在客户'],
    summary: '[客户姓名]好，我是[门店名称]的[销售姓名]，好久不见！最近我们...',
    content: '[客户姓名]好久不见！我是[门店名称]的[销售姓名]，还记得我吗？😄\n\n最近我们出了几款新品，有个风格感觉特别适合您之前说想要的那种效果，忍不住想第一时间分享给您。[配图或样品图]\n\n您最近装修计划有更新吗？如果时机到了，欢迎随时来店里坐坐，给您看看新品，喝杯茶聊聊 ☕',
    key_points: '1. 用轻松的语气破冰，不要让客户感到被催\n2. 以"分享新品"为切入点，不是直接卖产品\n3. 结尾邀约要轻松自然，给客户低压力的选择',
    creator: '王经理',
    use_count: 38,

    ai_training: true,
    created_at: '2026-02-05',
    updated_at: '2026-03-05',
  },
]);

// ── 搜索筛选 ──────────────────────────────────────────────
const searchKeyword = ref('');
const filterChannel = ref('');

const filteredScripts = computed(() => {
  const kw = searchKeyword.value.toLowerCase();
  const catId = selectedCategoryId.value;
  const ch = filterChannel.value;

  return mockScripts.filter((s) => {
    const matchCat = catId === null || s.category_id === catId
      || categories.some(c => c.id === catId && c.children?.some(child => child.id === s.category_id));
    const matchKw = !kw || s.title.toLowerCase().includes(kw) || s.content.toLowerCase().includes(kw);
    const matchCh = !ch || s.channels.includes(ch as never);
    return matchCat && matchKw && matchCh;
  });
});

// ── 展开/收起卡片内容 ─────────────────────────────────────
const expandedCards = ref<Set<number>>(new Set());

function toggleCardExpand(id: number) {
  if (expandedCards.value.has(id)) {
    expandedCards.value.delete(id);
  } else {
    expandedCards.value.add(id);
  }
}

// ── 复制话术（复制完整正文）────────────────────────────────
const copySuccessId = ref<number | null>(null);

function copyScriptContent(script: ScriptItem) {
  window.navigator.clipboard.writeText(script.content).then(() => {
    copySuccessId.value = script.id;
    setTimeout(() => { copySuccessId.value = null; }, 2000);
  }).catch(() => {});
}

// ── 新增/编辑弹窗 ────────────────────────────────────────
const showFormModal = ref(false);
const isEditMode = ref(false);
const editingId = ref<number | null>(null);
const form = reactive<ScriptForm>(DEFAULT_SCRIPT_FORM());

const customerStatusOptions = ['潜在客户', '意向客户', '已量尺', '已报价', '已邀约', '已成交', '已流失'];

function openCreate() {
  isEditMode.value = false;
  editingId.value = null;
  Object.assign(form, DEFAULT_SCRIPT_FORM());
  showFormModal.value = true;
}

function openEdit(script: ScriptItem) {
  isEditMode.value = true;
  editingId.value = script.id;
  Object.assign(form, {
    title: script.title,
    category_id: script.category_id,
    channels: [...script.channels],
    customer_statuses: [...script.customer_statuses],
    content: script.content,
    key_points: script.key_points,
    ai_training: script.ai_training,
  });
  showFormModal.value = true;
}

function toggleChannel(ch: string) {
  const idx = form.channels.indexOf(ch as never);
  if (idx >= 0) {
    form.channels.splice(idx, 1);
  } else {
    form.channels.push(ch as never);
  }
}

function toggleStatus(s: string) {
  const idx = form.customer_statuses.indexOf(s);
  if (idx >= 0) {
    form.customer_statuses.splice(idx, 1);
  } else {
    form.customer_statuses.push(s);
  }
}

function getCategoryName(id: number | null): string {
  if (!id) { return ''; }
  for (const cat of categories) {
    if (cat.id === id) { return cat.name; }
    const child = cat.children?.find(c => c.id === id);
    if (child) { return `${cat.name} · ${child.name}`; }
  }
  return '';
}

function submitForm() {
  if (!form.title.trim() || form.category_id === null || !form.content.trim() || form.channels.length === 0) { return; }
  const now = new Date().toISOString().slice(0, 10);
  const catName = categories.find(c => c.id === form.category_id || c.children?.some(ch => ch.id === form.category_id))?.name ?? '';

  if (isEditMode.value && editingId.value !== null) {
    const idx = mockScripts.findIndex(s => s.id === editingId.value);
    if (idx >= 0) {
      Object.assign(mockScripts[idx], {
        title: form.title,
        category_id: form.category_id,
        category: catName,
        scene: getCategoryName(form.category_id),
        channels: [...form.channels],
        customer_statuses: [...form.customer_statuses],
        content: form.content,
        summary: form.content.slice(0, 60),
        key_points: form.key_points,
        ai_training: form.ai_training,
        updated_at: now,
      });
    }
  } else {
    mockScripts.unshift({
      id: Date.now(),
      title: form.title,
      category: catName,
      category_id: form.category_id!,
      scene: getCategoryName(form.category_id),
      channels: [...form.channels],
      customer_statuses: [...form.customer_statuses],
      content: form.content,
      summary: form.content.slice(0, 60),
      key_points: form.key_points,
      creator: '当前用户',
      use_count: 0,
      ai_training: form.ai_training,
      created_at: now,
      updated_at: now,
    });
  }
  showFormModal.value = false;
}

defineExpose({ openCreate });
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
    <!-- ── 左侧分类树 ── -->
    <div class="lg:col-span-1">
      <div class="bg-white rounded-xl shadow-sm p-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="font-bold text-gray-700">
            话术分类
          </h3>
          <button class="text-primary text-sm hover:underline">
            新增分类
          </button>
        </div>
        <ul class="space-y-0.5">
          <!-- 全部 -->
          <li
            class="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm"
            :class="selectedCategoryId === null ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-100'"
            @click="selectCategory(null)"
          >
            <i class="fa fa-folder-open w-4 text-center"></i>
            全部话术
            <span class="ml-auto text-xs text-gray-400">{{ mockScripts.length }}</span>
          </li>

          <!-- 一级分类 -->
          <template v-for="cat in categories" :key="cat.id">
            <li
              class="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm"
              :class="selectedCategoryId === cat.id ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-100'"
              @click="() => { toggleExpand(cat.id); selectCategory(cat.id); }"
            >
              <i
                class="fa w-4 text-center text-xs"
                :class="expandedIds.includes(cat.id) ? 'fa-chevron-down' : 'fa-chevron-right'"
              ></i>
              {{ cat.name }}
              <span class="ml-auto text-xs text-gray-400">{{ cat.children?.length ?? 0 }}</span>
            </li>
            <!-- 子分类 -->
            <template v-if="expandedIds.includes(cat.id) && cat.children">
              <li
                v-for="child in cat.children"
                :key="child.id"
                class="flex items-center gap-2 pl-8 pr-3 py-1.5 rounded-lg cursor-pointer transition-colors text-sm"
                :class="selectedCategoryId === child.id ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-gray-50'"
                @click.stop="selectCategory(child.id)"
              >
                <i class="fa fa-minus w-4 text-center text-xs"></i>
                {{ child.name }}
              </li>
            </template>
          </template>
        </ul>
      </div>
    </div>

    <!-- ── 右侧内容区 ── -->
    <div class="lg:col-span-3 flex flex-col gap-4">
      <!-- 搜索区 -->
      <div class="bg-white rounded-xl shadow-sm p-4">
        <div class="flex gap-3">
          <div class="flex-1 relative">
            <i class="fa fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索话术标题或内容关键词"
              class="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <select
            v-model="filterChannel"
            class="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option value="">
              全部渠道
            </option>
            <option v-for="ch in SCRIPT_CHANNEL_OPTIONS" :key="ch.value" :value="ch.value">
              {{ ch.label }}
            </option>
          </select>
        </div>
        <p class="text-xs text-gray-400 mt-2">
          共找到 <span class="text-primary font-medium">{{ filteredScripts.length }}</span> 条话术
        </p>
      </div>

      <!-- 话术卡片列表 -->
      <div v-if="filteredScripts.length > 0" class="space-y-4">
        <div
          v-for="script in filteredScripts"
          :key="script.id"
          class="bg-white rounded-xl shadow-sm border border-gray-100 hover:border-primary/30 transition-all duration-200 overflow-hidden"
        >
          <!-- 卡片顶部：场景标签 + 渠道标签 + 使用次数 -->
          <div class="flex items-start justify-between px-5 pt-4 pb-3 border-b border-gray-50">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                {{ script.scene }}
              </span>
              <span
                v-for="ch in script.channels"
                :key="ch"
                class="inline-block px-1.5 py-0.5 text-xs rounded"
                :class="{
                  'bg-blue-50 text-blue-500': ch === '微信',
                  'bg-orange-50 text-orange-500': ch === '电话',
                  'bg-green-50 text-green-600': ch === '到店',
                  'bg-gray-100 text-gray-500': ch === '通用',
                }"
              >
                {{ ch }}
              </span>
            </div>
            <span class="text-gray-400 text-xs shrink-0 ml-2">{{ script.use_count }}次使用</span>
          </div>

          <!-- 卡片内容 -->
          <div class="px-5 py-4">
            <!-- 标题 -->
            <h4 class="font-semibold text-gray-800 text-sm mb-3">
              {{ script.title }}
            </h4>

            <!-- 话术正文区域 -->
            <div class="bg-gray-50 rounded-lg p-4 mb-3">
              <p class="text-xs text-gray-400 mb-2">
                <i class="fa fa-comment-o mr-1"></i>话术正文
                <span class="ml-2 text-gray-300">（支持直接发给客户，[客户姓名]等处替换为实际内容）</span>
              </p>
              <div
                class="text-sm text-gray-700 leading-relaxed whitespace-pre-line"
                :class="expandedCards.has(script.id) ? '' : 'line-clamp-4'"
              >
                {{ script.content }}
              </div>
              <!-- 展开/收起按钮 -->
              <button
                v-if="script.content.length > 120"
                class="text-primary text-xs mt-2 hover:underline flex items-center gap-1"
                @click="toggleCardExpand(script.id)"
              >
                <i :class="expandedCards.has(script.id) ? 'fa fa-chevron-up' : 'fa fa-chevron-down'" class="text-xs"></i>
                {{ expandedCards.has(script.id) ? '收起' : '展开全文' }}
              </button>
            </div>

            <!-- 话术要点 -->
            <div v-if="script.key_points" class="bg-yellow-50 rounded-lg px-4 py-2.5 mb-3 border-l-4 border-yellow-300">
              <p class="text-xs text-yellow-700 font-medium mb-1">
                <i class="fa fa-lightbulb-o mr-1"></i>使用要点
              </p>
              <p class="text-xs text-yellow-700 leading-relaxed whitespace-pre-line">
                {{ script.key_points }}
              </p>
            </div>

            <!-- 适用客户状态 -->
            <div v-if="script.customer_statuses.length > 0" class="flex items-center gap-2 mb-4">
              <span class="text-xs text-gray-400">适合客户状态：</span>
              <div class="flex flex-wrap gap-1">
                <span
                  v-for="s in script.customer_statuses"
                  :key="s"
                  class="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full"
                >{{ s }}</span>
              </div>
            </div>

            <!-- 底部操作栏 -->
            <div class="flex items-center justify-between pt-3 border-t border-gray-100">
              <span class="text-xs text-gray-400">
                <i class="fa fa-user mr-1"></i>{{ script.creator }}
                <span class="mx-2 text-gray-200">|</span>
                <i class="fa fa-clock-o mr-1"></i>{{ script.updated_at }} 更新
              </span>
              <div class="flex gap-2">
                <button
                  class="px-3 py-1.5 text-xs text-gray-500 border border-gray-200 rounded-lg hover:border-gray-400 transition-colors"
                  @click="openEdit(script)"
                >
                  <i class="fa fa-pencil mr-1"></i>编辑
                </button>
                <button
                  class="px-4 py-1.5 text-xs rounded-lg font-medium transition-all duration-200"
                  :class="copySuccessId === script.id
                    ? 'bg-success text-white'
                    : 'bg-primary text-white hover:bg-primary/90'"
                  @click="copyScriptContent(script)"
                >
                  <i :class="copySuccessId === script.id ? 'fa fa-check' : 'fa fa-copy'" class="mr-1"></i>
                  {{ copySuccessId === script.id ? '已复制！' : '一键复制' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="bg-white rounded-xl shadow-sm py-16 text-center">
        <UiAppEmpty type="search" message="暂无话术内容" />
      </div>
    </div>
  </div>

  <!-- ── 新增/编辑话术弹窗 ── -->
  <UiAppModal
    v-model="showFormModal"
    :title="isEditMode ? '编辑话术' : '新增话术'"
    width="700px"
  >
    <div class="space-y-4 py-1">
      <!-- 话术标题 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          话术标题 <span class="text-danger">*</span>
        </label>
        <input
          v-model="form.title"
          type="text"
          placeholder="用场景描述命名，如：高意向客户邀约到店话术"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        />
      </div>

      <!-- 所属分类 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          所属分类 <span class="text-danger">*</span>
        </label>
        <select
          v-model="form.category_id"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
        >
          <option :value="null" disabled>
            请选择分类
          </option>
          <template v-for="cat in categories" :key="cat.id">
            <optgroup :label="cat.name">
              <option v-for="child in cat.children" :key="child.id" :value="child.id">
                {{ child.name }}
              </option>
            </optgroup>
          </template>
        </select>
      </div>

      <!-- 适用渠道 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          适用渠道 <span class="text-danger">*</span>
        </label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="ch in SCRIPT_CHANNEL_OPTIONS"
            :key="ch.value"
            class="px-3 py-1.5 border rounded-lg text-sm transition-colors"
            :class="form.channels.includes(ch.value)
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-gray-200 text-gray-600 hover:border-primary'"
            @click="toggleChannel(ch.value)"
          >
            {{ ch.label }}
          </button>
        </div>
      </div>

      <!-- 适用客户状态 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          适用客户状态
          <span class="text-xs text-gray-400 font-normal ml-1">（方便以后按客户阶段快速筛选）</span>
        </label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="s in customerStatusOptions"
            :key="s"
            class="px-3 py-1.5 border rounded-lg text-sm transition-colors"
            :class="form.customer_statuses.includes(s)
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-gray-200 text-gray-600 hover:border-primary'"
            @click="toggleStatus(s)"
          >
            {{ s }}
          </button>
        </div>
      </div>

      <!-- 话术正文 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          话术正文 <span class="text-danger">*</span>
        </label>
        <textarea
          v-model="form.content"
          rows="6"
          placeholder="在这里写完整的话术内容，可以用[客户姓名][销售姓名][门店名称]等占位符..."
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
        ></textarea>
        <!-- 占位符快速插入 -->
        <div class="flex flex-wrap gap-1.5 mt-1.5">
          <span class="text-xs text-gray-400 self-center mr-1">快速插入：</span>
          <span
            v-for="v in ['[客户姓名]', '[销售姓名]', '[门店名称]', '[时间1]', '[时间2]', '[活动名称]', '[金额]']"
            :key="v"
            class="inline-block px-2 py-0.5 bg-primary/10 text-primary text-xs rounded cursor-pointer hover:bg-primary/20"
            @click="form.content += v"
          >
            {{ v }}
          </span>
        </div>
      </div>

      <!-- 话术要点 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          使用要点
          <span class="text-xs text-gray-400 font-normal ml-1">（提示同事使用时的注意事项）</span>
        </label>
        <textarea
          v-model="form.key_points"
          rows="3"
          placeholder="例如：1. 注意语气要亲切 2. 给出两个时间选项，不要问「什么时候方便」"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
        ></textarea>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="showFormModal = false">
        取消
      </UiAppButton>
      <UiAppButton variant="primary" @click="submitForm">
        {{ isEditMode ? '保存修改' : '确认新增' }}
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
