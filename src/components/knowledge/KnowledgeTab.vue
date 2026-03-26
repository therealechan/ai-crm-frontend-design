<script lang="ts" setup>
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type {
  KnowledgeArticle,
  KnowledgeArticleForm,
  KnowledgeCategory,
  ScopeDim,
} from '@/types/knowledge';
import { computed, reactive, ref, watch } from 'vue';
import {
  ALL_REGIONS,
  ALL_SALES,
  ALL_STORES,
  DEFAULT_KNOWLEDGE_FORM,
  formatVisibilityScope,
  KNOWLEDGE_CATEGORIES,
} from '@/types/knowledge';

// ── 分类树 ──────────────────────────────────────────────────
const categories = reactive<KnowledgeCategory[]>(KNOWLEDGE_CATEGORIES);
const selectedCategoryId = ref<number | null>(null);

function getCategoryName(id: number | null) {
  if (id === null) { return '全部'; }
  return categories.find(c => c.id === id)?.name ?? '';
}

// ── 新增分类弹窗 ───────────────────────────────────────────
const showAddCategoryModal = ref(false);
const newCategoryName = ref('');

function openAddCategory() {
  newCategoryName.value = '';
  showAddCategoryModal.value = true;
}

function confirmAddCategory() {
  if (!newCategoryName.value.trim()) { return; }
  const newId = Date.now();
  categories.push({ id: newId, name: newCategoryName.value.trim(), parent_id: null });
  showAddCategoryModal.value = false;
}

// ── 模拟数据（含完整正文内容）────────────────────────────────
const mockArticles = reactive<KnowledgeArticle[]>([
  {
    id: 1,
    title: '2026年全屋定制产品手册',
    category: '产品知识',
    category_id: 2,
    creator_name: '管理员',
    updated_at: '2026-03-01',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['全屋定制', '产品手册'],
    summary: '详细介绍2026年全屋定制系列产品的规格、工艺及销售亮点...',
    content: `# 2026年全屋定制产品手册

## 一、核心产品系列

### 臻品系列（高端）
- 材质：进口E0级实木颗粒板 + 实木封边
- 五金：德国Hettich铰链 + 奥地利BLUM缓冲
- 表面处理：UV亮光 / 哑光膜压两种工艺
- 质保：柜体10年，五金5年
- **核心卖点**：环保认证，适合有孩子的家庭

### 清雅系列（中端主力）
- 材质：国产E1级板材 + PVC封边
- 五金：国产优质五金
- 表面处理：双饰面
- 质保：柜体5年，五金3年
- **核心卖点**：性价比高，定制周期短（15天）

## 二、常见客户问题解答

**Q：为什么你们比某品牌贵？**
A：我们用的是[材质等级]的板材，甲醛含量≤0.025mg/m³，比国标好3倍以上。孩子在家睡觉的地方，这个钱值得花。

**Q：交货期多久？**
A：标准款15个工作日，复杂款20个工作日，签合同时会写清楚。`,
  },
  {
    id: 2,
    title: '品牌介绍与发展历程',
    category: '品牌知识',
    category_id: 1,
    creator_name: '管理员',
    updated_at: '2026-02-20',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['品牌', '历程'],
    summary: '讲述品牌从创立到现在的发展历程，核心价值观与品牌承诺...',
    content: `# 品牌介绍

## 创立背景
公司成立于2010年，总部位于广东佛山，是国内领先的全屋定制家具品牌之一。

## 发展历程
- 2010年：创立，专注衣柜产品
- 2015年：拓展至全屋定制，进入全国市场
- 2020年：门店突破500家
- 2025年：年营收超过20亿，获评行业十强

## 核心价值观
**品质 · 创新 · 诚信**

每一件产品都经过12道工序检测，只有通过100%合格率才能出厂。

## 我们的承诺
- 签合同后严格按期交货
- 安装完成后30天内发现质量问题免费处理
- 终身提供配件服务`,
  },
  {
    id: 3,
    title: '主要竞品差异化对比分析',
    category: '竞品分析',
    category_id: 3,
    creator_name: '管理员',
    updated_at: '2026-02-15',
    visibility: ['region_laoshan', 'region_huangdao'],
    ai_training: true,
    tags: ['竞品', '差异化'],
    summary: '与市场主要竞品在产品质量、价格、服务等维度的对比分析...',
    content: `# 竞品对比分析（内部资料，请勿外传）

## 对比维度

| 维度 | 我司 | A品牌 | B品牌 |
|------|------|-------|-------|
| 板材环保等级 | E0 | E1 | E1 |
| 定制周期 | 15-20天 | 25-30天 | 20-25天 |
| 价格区间（/延米） | 1800-4500 | 2200-6000 | 1500-3500 |
| 质保年限 | 10年 | 8年 | 5年 |
| 本地安装团队 | 自营 | 第三方 | 第三方 |

## 应对话术

**客户说"A品牌的设计感更好"**
→ "设计感确实很重要，A品牌在设计上投入很大。不过我们定制周期比他们短10天，安装也是自营团队，出了问题随时找我们，不用等客服。您更看重哪一点？"

**客户说"B品牌更便宜"**
→ "B品牌的入门款确实价格低，不过他们用的是E1板材，甲醛含量标准比我们低一个等级。如果家里有小孩，这个差别值得考虑。"`,
  },
  {
    id: 4,
    title: '常见价格异议处理手册',
    category: '常见异议处理',
    category_id: 5,
    creator_name: '张店长',
    updated_at: '2026-02-10',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['价格', '异议', '话术'],
    summary: '整理了销售过程中客户最常提出的价格质疑及标准应对方案...',
    content: `# 常见价格异议处理

## 异议1：太贵了，能不能便宜点？

**错误应对**：直接给折扣 → 客户会认为还有水分，继续压价

**正确应对**：
1. 先认可客户关注价格的合理性
2. 拆分价格，让单价看起来合理（"折算每天不到2块钱"）
3. 强调质保和服务价值
4. 确实需要让步时，让步要有理由（"帮您申请店长特批价"）

## 异议2：我再看看，货比三家

**应对**：
"当然，选家具确实要多看几家！我建议您去看的时候，重点问一下板材的环保等级和质保年限，这两个最关键。我们是E0级、10年质保，您可以拿这个标准去比较。"

## 异议3：网上同款更便宜

**应对**：
"网上的价格确实有吸引力。不过家具和手机不一样，尺寸要量房定制，安装需要专业师傅，售后要有人跟进。网上买的话这些都需要自己解决，算下来综合成本不一定低。我们有本地团队，出了问题当天就能来处理。"`,
  },
  {
    id: 5,
    title: '春节促销活动物料汇总',
    category: '活动物料',
    category_id: 6,
    creator_name: '运营团队',
    updated_at: '2026-01-20',
    visibility: ['store_1', 'store_2'],
    ai_training: false,
    tags: ['春节', '活动', '促销'],
    summary: '2026年春节大促活动的文案、海报、规则说明及优惠政策...',
    content: `# 2026春节大促活动物料

## 活动时间
2026年1月15日 - 2月15日

## 优惠政策
- **满3万减3000**，满5万减6000
- 全屋定制下单送价值2999元的智能锁1把
- 老客户推荐新客成交，老客户返现500元

## 活动话术
"[客户姓名]，我们春节活动到2月15号就结束了，您这次买全屋下来应该在3万以上，可以直接减3000，相当于9折。现在定还能赶上春节前安装，新年住新房。"

## 注意事项
1. 优惠不叠加，按最优惠方案执行
2. 活动款式和价格以现场报价单为准
3. 春节期间安装档期紧张，尽快锁定日期`,
  },
  {
    id: 6,
    title: '高意向客户成交案例集锦',
    category: '销售案例',
    category_id: 4,
    creator_name: '王经理',
    updated_at: '2026-01-15',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['成交案例', '高意向'],
    summary: '精选10个典型成交案例，分析客户心理变化和关键成交节点...',
    content: `# 高意向客户成交案例集锦

## 案例1：价格卡关客户的成交过程

**客户背景**：李女士，二次装修，预算15万，全屋定制预算希望在4万以内

**关键转折点**：
- 第一次到店，对产品满意但觉得贵，离店
- 第三天销售主动发了一个同小区的实景案例
- 客户主动回微信问"那个案例大概花了多少"
- 约到店第二次，店长出面谈了一个特批价格，当场签单

**经验总结**：
1. 高意向客户离店后，3天内必须主动跟进
2. 发具体的、同小区或同户型的案例效果最好
3. 客户问价格就是明显的购买信号，要立刻邀约到店

## 案例2：三次邀约才成交的案例

**客户背景**：张先生，新房装修，在多家品牌之间犹豫

**关键转折点**：
- 前两次邀约都被拒绝（"还没想好"）
- 第三次以"新品到货，专门给您留了一套样品"为由邀约成功
- 到店后发现客户最在意的是交货期，针对这点给了确定性承诺，当天成交

**经验总结**：
1. 被拒绝不等于客户没兴趣，坚持3-5次跟进是正常的
2. 每次邀约要有新的理由，不能重复"您什么时候来看看"
3. 到店后先了解客户最大的顾虑，针对性解决`,
  },
]);

// ── 筛选 ─────────────────────────────────────────────────
const searchKeyword = ref('');

// ── 排序 ─────────────────────────────────────────────────
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);

const columns: TableColumn[] = [
  { key: 'title', title: '知识标题', sortable: true },
  { key: 'category', title: '所属分类' },
  { key: 'creator_name', title: '创建人' },
  { key: 'updated_at', title: '更新时间', sortable: true },
  { key: 'visibility', title: '可见范围' },
  { key: 'actions', title: '操作' },
];

function handleSort(key: string, order: 'asc' | 'desc' | null) {
  sortKey.value = key;
  sortOrder.value = order;
}

const filteredArticles = computed(() => {
  const kw = searchKeyword.value.toLowerCase();
  const catId = selectedCategoryId.value;
  let result = mockArticles.filter((a) => {
    const matchCat = catId === null || a.category_id === catId;
    const matchKw = !kw || a.title.toLowerCase().includes(kw) || a.content.toLowerCase().includes(kw) || a.tags.some(t => t.toLowerCase().includes(kw));
    return matchCat && matchKw;
  });
  if (sortKey.value && sortOrder.value) {
    const key = sortKey.value as keyof KnowledgeArticle;
    const dir = sortOrder.value === 'asc' ? 1 : -1;
    result = [...result].sort((a, b) => {
      const va = a[key] ?? '';
      const vb = b[key] ?? '';
      return va < vb ? -dir : va > vb ? dir : 0;
    });
  }
  return result;
});

function handleCategoryClick(id: number | null) {
  selectedCategoryId.value = id;
}

// ── 分页 ─────────────────────────────────────────────────
const currentPage = ref(1);
const pageSize = ref(10);

// ── 批量选中 ─────────────────────────────────────────────
const selectedIds = ref<(string | number)[]>([]);

// ── 新增/编辑弹窗 ────────────────────────────────────────
const showFormModal = ref(false);
const isEditMode = ref(false);
const editingId = ref<number | null>(null);
const form = reactive<KnowledgeArticleForm>(DEFAULT_KNOWLEDGE_FORM());
const tagsInput = ref('');

// ── 可见范围：级联数据（区域 → 门店 → 销售）──
const scopeSelected = reactive<Record<ScopeDim, string[]>>({
  region: [],
  store: [],
  sales: [],
});

const availableStores = computed(() => {
  if (!scopeSelected.region.length || scopeSelected.region.includes('all')) { return ALL_STORES; }
  return ALL_STORES.filter(s => scopeSelected.region.includes(s.regionId!));
});

const availableSales = computed(() => {
  if (!scopeSelected.store.length || scopeSelected.store.includes('all')) {
    return ALL_SALES.filter(s => availableStores.value.some(st => st.value === s.storeId));
  }
  return ALL_SALES.filter(s => scopeSelected.store.includes(s.storeId!));
});

function toggleLevel(dim: ScopeDim, value: string, allItems: { value: string }[]) {
  const arr = scopeSelected[dim];
  if (value === 'all') {
    scopeSelected[dim] = arr.includes('all') ? [] : ['all', ...allItems.map(i => i.value)];
  } else {
    const idx = arr.indexOf(value);
    if (idx >= 0) {
      arr.splice(idx, 1);
      const allIdx = arr.indexOf('all');
      if (allIdx >= 0) { arr.splice(allIdx, 1); }
    } else {
      arr.push(value);
      if (allItems.every(i => arr.includes(i.value))) { arr.push('all'); }
    }
  }
  syncVisibility();
}

watch(availableStores, () => {
  const valid = new Set(availableStores.value.map(s => s.value));
  scopeSelected.store = scopeSelected.store.filter(v => v === 'all' || valid.has(v));
  syncVisibility();
});
watch(availableSales, () => {
  const valid = new Set(availableSales.value.map(s => s.value));
  scopeSelected.sales = scopeSelected.sales.filter(v => v === 'all' || valid.has(v));
  syncVisibility();
});

function isChecked(arr: string[], value: string) {
  return arr.includes(value);
}

function syncVisibility() {
  form.visibility = [
    ...scopeSelected.region,
    ...scopeSelected.store,
    ...scopeSelected.sales,
  ];
}

function resetScope() {
  scopeSelected.region = [];
  scopeSelected.store = [];
  scopeSelected.sales = [];
}

function restoreScopeFromVisibility(visibility: string[]) {
  resetScope();
  for (const v of visibility) {
    if (v === 'all') { continue; }
    if (ALL_REGIONS.some(r => r.value === v)) {
      scopeSelected.region.push(v);
    } else if (ALL_STORES.some(s => s.value === v)) {
      scopeSelected.store.push(v);
    } else if (ALL_SALES.some(s => s.value === v)) {
      scopeSelected.sales.push(v);
    }
  }
  // restore 'all' flags
  if (ALL_REGIONS.every(r => scopeSelected.region.includes(r.value))) { scopeSelected.region.push('all'); }
  if (availableStores.value.length && availableStores.value.every(s => scopeSelected.store.includes(s.value))) { scopeSelected.store.push('all'); }
  if (availableSales.value.length && availableSales.value.every(s => scopeSelected.sales.includes(s.value))) { scopeSelected.sales.push('all'); }
}

function openCreate() {
  isEditMode.value = false;
  editingId.value = null;
  Object.assign(form, DEFAULT_KNOWLEDGE_FORM());
  tagsInput.value = '';
  resetScope();
  showFormModal.value = true;
}

function openEdit(article: KnowledgeArticle) {
  isEditMode.value = true;
  editingId.value = article.id;
  Object.assign(form, {
    title: article.title,
    category_id: article.category_id,
    content: article.content,
    tags: [...article.tags],
    visibility: [...article.visibility],
    ai_training: article.ai_training,
  });
  tagsInput.value = article.tags.join('、');
  restoreScopeFromVisibility(article.visibility);
  showFormModal.value = true;
}

function addTagFromInput() {
  const raw = tagsInput.value.split(/[,，、\s]+/).map(t => t.trim()).filter(Boolean);
  form.tags = [...new Set(raw)];
}

function removeTag(tag: string) {
  form.tags = form.tags.filter(t => t !== tag);
  tagsInput.value = form.tags.join('、');
}

function submitForm() {
  if (!form.title.trim() || form.category_id === null || !form.content.trim()) { return; }
  addTagFromInput();
  const catName = getCategoryName(form.category_id);
  const now = new Date().toISOString().slice(0, 10);

  if (isEditMode.value && editingId.value !== null) {
    const idx = mockArticles.findIndex(a => a.id === editingId.value);
    if (idx >= 0) {
      Object.assign(mockArticles[idx], {
        title: form.title,
        category_id: form.category_id,
        category: catName,
        visibility: [...form.visibility],
        ai_training: form.ai_training,
        tags: [...form.tags],
        content: form.content,
        summary: form.content.replace(/[#*`]/g, '').slice(0, 60),
        updated_at: now,
      });
    }
  } else {
    mockArticles.unshift({
      id: Date.now(),
      title: form.title,
      category: catName,
      category_id: form.category_id!,
      creator_name: '当前用户',
      updated_at: now,
      visibility: [...form.visibility],
      ai_training: form.ai_training,
      tags: [...form.tags],
      content: form.content,
      summary: form.content.replace(/[#*`]/g, '').slice(0, 60),
    });
  }
  showFormModal.value = false;
}

// ── 详情弹窗 ─────────────────────────────────────────────
const showDetailModal = ref(false);
const detailArticle = ref<KnowledgeArticle | null>(null);

function openDetail(article: KnowledgeArticle) {
  detailArticle.value = article;
  showDetailModal.value = true;
}

// ── 批量上传弹窗 ─────────────────────────────────────────
const showUploadModal = ref(false);
const uploadedFiles = ref<File[]>([]);
const uploadPreview = ref<{ name: string; title: string; content: string }[]>([]);
const uploadLoading = ref(false);

function openUpload() {
  uploadedFiles.value = [];
  uploadPreview.value = [];
  showUploadModal.value = true;
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  if (input.files) {
    uploadedFiles.value = Array.from(input.files);
    uploadLoading.value = true;
    setTimeout(() => {
      uploadPreview.value = uploadedFiles.value.map(f => ({
        name: f.name,
        title: f.name.replace(/\.[^.]+$/, ''),
        content: `（此处为 ${f.name} 解析出的内容预览，实际部署时由AI自动提取）`,
      }));
      uploadLoading.value = false;
    }, 1500);
  }
}

function confirmUpload() {
  const now = new Date().toISOString().slice(0, 10);
  uploadPreview.value.forEach((p) => {
    mockArticles.unshift({
      id: Date.now() + Math.random(),
      title: p.title,
      category: '品牌知识',
      category_id: 1,
      creator_name: '当前用户',
      updated_at: now,
      visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
      ai_training: true,
      tags: [],
      content: p.content,
      summary: p.content.slice(0, 60),
    });
  });
  showUploadModal.value = false;
}

defineExpose({ openCreate, openUpload });
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
    <!-- ── 左侧分类树 ── -->
    <div class="lg:col-span-1">
      <div class="bg-white rounded-xl shadow-sm p-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="font-bold text-gray-700">
            知识分类
          </h3>
          <button class="text-primary text-sm hover:underline" @click="openAddCategory">
            新增分类
          </button>
        </div>
        <ul class="space-y-1">
          <!-- 全部 -->
          <li
            class="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors"
            :class="selectedCategoryId === null ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-100'"
            @click="handleCategoryClick(null)"
          >
            <i class="fa fa-folder-open w-4 text-center"></i>
            全部知识
            <span class="ml-auto text-xs text-gray-400">{{ mockArticles.length }}</span>
          </li>
          <!-- 分类列表 -->
          <li
            v-for="cat in categories"
            :key="cat.id"
            class="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors"
            :class="selectedCategoryId === cat.id ? 'bg-primary/10 text-primary font-medium' : 'text-gray-600 hover:bg-gray-100'"
            @click="handleCategoryClick(cat.id)"
          >
            <i
              class="fa w-4 text-center"
              :class="selectedCategoryId === cat.id ? 'fa-folder-open' : 'fa-folder'"
            ></i>
            {{ cat.name }}
            <span class="ml-auto text-xs text-gray-400">
              {{ mockArticles.filter(a => a.category_id === cat.id).length }}
            </span>
          </li>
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
              placeholder="搜索知识标题、内容或标签"
              class="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>
        <p class="text-xs text-gray-400 mt-2">
          共 <span class="text-primary font-medium">{{ filteredArticles.length }}</span> 条知识内容
        </p>
      </div>

      <!-- 列表 -->
      <div class="bg-white rounded-xl shadow-sm overflow-hidden">
        <!-- 批量操作栏 -->
        <div
          v-if="selectedIds.length > 0"
          class="flex items-center gap-3 px-4 py-2 bg-primary/5 border-b border-primary/20"
        >
          <span class="text-sm text-primary font-medium">已选 {{ selectedIds.length }} 条</span>
          <button class="text-sm text-danger hover:underline">
            批量删除
          </button>
          <button class="text-sm text-gray-500 hover:underline ml-auto" @click="selectedIds = []">
            取消选择
          </button>
        </div>

        <UiAppTable
          v-model:selected-keys="selectedIds"
          :columns="columns"
          :data="filteredArticles"
          selectable
          :sort-key="sortKey"
          :sort-order="sortOrder"
          @sort="handleSort"
        >
          <template #title="{ row }">
            <div>
              <button
                class="font-medium text-gray-700 hover:text-primary text-sm leading-tight"
                @click.stop="openDetail(row)"
              >
                {{ row.title }}
              </button>
              <div class="flex flex-wrap gap-1 mt-1">
                <span
                  v-for="tag in row.tags"
                  :key="tag"
                  class="inline-block px-1.5 py-0.5 bg-gray-100 text-gray-500 text-xs rounded"
                ># {{ tag }}</span>
              </div>
            </div>
          </template>
          <template #visibility="{ row }">
            <span class="inline-block px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">
              {{ formatVisibilityScope(row.visibility) }}
            </span>
          </template>
          <template #actions="{ row }">
            <div class="flex gap-3 text-sm">
              <button class="text-primary hover:underline" @click.stop="openDetail(row)">
                查看
              </button>
              <button class="text-gray-500 hover:underline" @click.stop="openEdit(row)">
                编辑
              </button>
            </div>
          </template>
        </UiAppTable>
        <!-- 分页 -->
        <div class="px-4 py-3 border-t border-gray-200">
          <UiAppPagination
            v-model:current="currentPage"
            :total="filteredArticles.length"
            :page-size="pageSize"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- ── 新增分类弹窗 ── -->
  <UiAppModal v-model="showAddCategoryModal" title="新增知识分类" width="400px">
    <div class="py-2">
      <label class="block text-sm text-gray-600 mb-1">分类名称 <span class="text-danger">*</span></label>
      <input
        v-model="newCategoryName"
        type="text"
        placeholder="请输入分类名称"
        class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
      />
    </div>
    <template #footer>
      <UiAppButton variant="default" @click="showAddCategoryModal = false">
        取消
      </UiAppButton>
      <UiAppButton variant="primary" @click="confirmAddCategory">
        确认新增
      </UiAppButton>
    </template>
  </UiAppModal>

  <!-- ── 新增/编辑知识弹窗 ── -->
  <UiAppModal
    v-model="showFormModal"
    :title="isEditMode ? '编辑知识内容' : '新增知识内容'"
    width="720px"
  >
    <div class="space-y-4 py-1">
      <!-- 知识标题 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          知识标题 <span class="text-danger">*</span>
        </label>
        <input
          v-model="form.title"
          type="text"
          placeholder="请输入知识标题"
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
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>
      </div>

      <!-- 正文内容 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          正文内容 <span class="text-danger">*</span>
        </label>
        <UiAppRichEditor
          v-model="form.content"
          placeholder="请输入正文内容..."
          height="300px"
          mode="default"
        />
      </div>

      <!-- 标签 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">
          标签
          <span class="text-xs text-gray-400 font-normal ml-1">（用于快速搜索，用逗号分隔）</span>
        </label>
        <input
          v-model="tagsInput"
          type="text"
          placeholder="如：衣柜、全屋定制、价格优势"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          @blur="addTagFromInput"
        />
        <div v-if="form.tags.length > 0" class="flex flex-wrap gap-1.5 mt-2">
          <span
            v-for="tag in form.tags"
            :key="tag"
            class="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full"
          >
            # {{ tag }}
            <button class="hover:text-danger" @click="removeTag(tag)">
              <i class="fa fa-times text-xs"></i>
            </button>
          </span>
        </div>
      </div>

      <!-- 可见范围（级联：区域 → 门店 → 销售） -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-2">
          可见范围 <span class="text-danger">*</span>
        </label>

        <div class="border border-gray-200 rounded-xl overflow-hidden">
          <!-- ① 区域 -->
          <div class="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">1</span>
            <span class="text-xs font-semibold text-gray-600">区域</span>
          </div>
          <div class="px-3 py-2.5 flex flex-wrap gap-2 border-b border-gray-200">
            <button
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.region, 'all')
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('region', 'all', ALL_REGIONS)"
            >
              <i v-if="isChecked(scopeSelected.region, 'all')" class="fa fa-check text-[9px]"></i>
              所有区域
            </button>
            <button
              v-for="r in ALL_REGIONS"
              :key="r.value"
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.region, r.value)
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('region', r.value, ALL_REGIONS)"
            >
              <i v-if="isChecked(scopeSelected.region, r.value)" class="fa fa-check text-[9px]"></i>
              {{ r.label }}
            </button>
          </div>

          <!-- 连接箭头 -->
          <div class="flex items-center justify-center py-1 bg-white border-b border-gray-200">
            <i class="fa fa-chevron-down text-gray-300 text-[10px]"></i>
          </div>

          <!-- ② 门店 -->
          <div class="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">2</span>
            <span class="text-xs font-semibold text-gray-600">门店</span>
            <span class="text-xs text-gray-400 ml-auto">
              {{ scopeSelected.region.length ? '已按区域过滤' : '显示全部门店' }}
            </span>
          </div>
          <div class="px-3 py-2.5 flex flex-wrap gap-2 border-b border-gray-200">
            <button
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.store, 'all')
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('store', 'all', availableStores)"
            >
              <i v-if="isChecked(scopeSelected.store, 'all')" class="fa fa-check text-[9px]"></i>
              所有门店
            </button>
            <button
              v-for="s in availableStores"
              :key="s.value"
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.store, s.value)
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('store', s.value, availableStores)"
            >
              <i v-if="isChecked(scopeSelected.store, s.value)" class="fa fa-check text-[9px]"></i>
              {{ s.label }}
            </button>
          </div>

          <!-- 连接箭头 -->
          <div class="flex items-center justify-center py-1 bg-white border-b border-gray-200">
            <i class="fa fa-chevron-down text-gray-300 text-[10px]"></i>
          </div>

          <!-- ③ 销售 -->
          <div class="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center gap-2">
            <span class="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">3</span>
            <span class="text-xs font-semibold text-gray-600">销售</span>
            <span class="text-xs text-gray-400 ml-auto">
              {{ scopeSelected.store.length ? '已按门店过滤' : '显示全部销售' }}
            </span>
          </div>
          <div class="px-3 py-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.sales, 'all')
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('sales', 'all', availableSales)"
            >
              <i v-if="isChecked(scopeSelected.sales, 'all')" class="fa fa-check text-[9px]"></i>
              所有销售
            </button>
            <button
              v-for="p in availableSales"
              :key="p.value"
              type="button"
              class="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-all"
              :class="isChecked(scopeSelected.sales, p.value)
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary hover:text-primary'"
              @click="toggleLevel('sales', p.value, availableSales)"
            >
              <i v-if="isChecked(scopeSelected.sales, p.value)" class="fa fa-check text-[9px]"></i>
              {{ p.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- 纳入AI参考 -->
      <div>
        <label class="block text-sm font-medium text-gray-600 mb-1">纳入AI参考</label>
        <div class="flex items-center gap-3 mt-2">
          <button
            class="relative inline-flex h-6 w-11 rounded-full transition-colors"
            :class="form.ai_training ? 'bg-primary' : 'bg-gray-300'"
            @click="form.ai_training = !form.ai_training"
          >
            <span
              class="inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5"
              :class="form.ai_training ? 'translate-x-5' : 'translate-x-0.5'"
            ></span>
          </button>
          <span class="text-sm" :class="form.ai_training ? 'text-primary' : 'text-gray-400'">
            {{ form.ai_training ? '已开启' : '已关闭' }}
          </span>
        </div>
        <p class="text-xs text-gray-400 mt-1">
          开启后AI生成跟进建议时会参考这篇内容
        </p>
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

  <!-- ── 知识详情弹窗 ── -->
  <UiAppModal
    v-model="showDetailModal"
    :title="detailArticle?.title ?? '知识详情'"
    width="760px"
  >
    <div v-if="detailArticle" class="space-y-4">
      <!-- 元信息栏 -->
      <div class="flex flex-wrap items-center gap-3 text-sm text-gray-500 pb-3 border-b border-gray-100">
        <span><i class="fa fa-folder mr-1"></i>{{ detailArticle.category }}</span>
        <span><i class="fa fa-user mr-1"></i>{{ detailArticle.creator_name }}</span>
        <span><i class="fa fa-clock-o mr-1"></i>{{ detailArticle.updated_at }} 更新</span>
        <span class="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">
          {{ formatVisibilityScope(detailArticle.visibility) }}
        </span>
        <span
          v-if="detailArticle.ai_training"
          class="px-2 py-0.5 bg-success/10 text-success text-xs rounded-full"
        >
          <i class="fa fa-check-circle mr-1"></i>已纳入AI参考
        </span>
      </div>

      <!-- 标签 -->
      <div v-if="detailArticle.tags.length > 0" class="flex flex-wrap gap-1.5">
        <span
          v-for="tag in detailArticle.tags"
          :key="tag"
          class="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded"
        ># {{ tag }}</span>
      </div>

      <!-- 正文内容（富文本） -->
      <div class="bg-gray-50 rounded-xl p-5 max-h-96 overflow-y-auto">
        <div class="text-sm text-gray-700 leading-relaxed prose prose-sm max-w-none" v-html="detailArticle.content"></div>
      </div>

      <!-- 相关知识推荐 -->
      <div>
        <h4 class="text-sm font-medium text-gray-600 mb-2">
          <i class="fa fa-link mr-1 text-primary"></i>同分类其他知识
        </h4>
        <div class="space-y-1.5">
          <div
            v-for="related in mockArticles.filter(a => a.id !== detailArticle?.id && a.category_id === detailArticle?.category_id).slice(0, 3)"
            :key="related.id"
            class="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg hover:bg-primary/5 cursor-pointer transition-colors"
            @click="detailArticle = related"
          >
            <i class="fa fa-file-text-o text-primary text-xs"></i>
            <span class="text-sm text-gray-700">{{ related.title }}</span>
            <span class="text-xs text-gray-400 ml-auto">{{ related.updated_at }}</span>
          </div>
          <p v-if="mockArticles.filter(a => a.id !== detailArticle?.id && a.category_id === detailArticle?.category_id).length === 0" class="text-xs text-gray-400 px-3">
            该分类下暂无其他内容
          </p>
        </div>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="showDetailModal = false">
        关闭
      </UiAppButton>
      <UiAppButton variant="primary" @click="() => { showDetailModal = false; openEdit(detailArticle!) }">
        <i class="fa fa-pencil mr-1"></i>编辑
      </UiAppButton>
    </template>
  </UiAppModal>

  <!-- ── 批量上传弹窗 ── -->
  <UiAppModal v-model="showUploadModal" title="批量上传知识文件" width="560px">
    <div class="space-y-4">
      <!-- 上传区 -->
      <div class="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-primary transition-colors">
        <i class="fa fa-cloud-upload text-4xl text-gray-300 mb-3"></i>
        <p class="text-sm text-gray-500 mb-3">
          支持 Word / PDF / Markdown，单文件 ≤ 20MB
        </p>
        <label class="inline-block px-4 py-2 bg-primary text-white text-sm rounded-lg cursor-pointer hover:bg-primary/90">
          选择文件
          <input
            type="file"
            accept=".doc,.docx,.pdf,.md"
            multiple
            class="hidden"
            @change="handleFileSelect"
          />
        </label>
      </div>

      <!-- 解析预览 -->
      <div v-if="uploadLoading" class="text-center py-4">
        <UiAppLoading message="正在解析文件内容..." />
      </div>
      <div v-else-if="uploadPreview.length > 0">
        <h4 class="text-sm font-medium text-gray-700 mb-2">
          解析结果预览（可修改标题后再保存）
        </h4>
        <div class="space-y-2">
          <div
            v-for="(item, idx) in uploadPreview"
            :key="idx"
            class="border border-gray-200 rounded-lg p-3"
          >
            <div class="flex items-center gap-2 mb-1">
              <i class="fa fa-file-text-o text-primary"></i>
              <input
                v-model="item.title"
                class="flex-1 text-sm font-medium border-b border-transparent hover:border-gray-300 focus:border-primary focus:outline-none"
              />
            </div>
            <p class="text-xs text-gray-400">
              {{ item.content }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="showUploadModal = false">
        取消
      </UiAppButton>
      <UiAppButton variant="primary" :disabled="uploadPreview.length === 0" @click="confirmUpload">
        确认导入 {{ uploadPreview.length > 0 ? `(${uploadPreview.length}条)` : '' }}
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
