<script lang="ts" setup>
import type CaseFormModal from './CaseFormModal.vue';
import type CaseUploadModal from './CaseUploadModal.vue';
import type { TableColumn } from '@/components/ui/AppTable.vue';
import type {
  CaseArticle,
  CaseArticleForm,
  CaseCategory,
} from '@/types/knowledge';
import { computed, reactive, ref } from 'vue';
import {
  CASE_CATEGORIES,
  formatVisibilityScope,
} from '@/types/knowledge';

// ── 分类树 ──────────────────────────────────────────────────
const categories = reactive<CaseCategory[]>(CASE_CATEGORIES);
const selectedCategoryId = ref<number | null>(null);

function getCategoryName(id: number | null) {
  if (id === null) { return '全部'; }
  return categories.find(c => c.id === id)?.name ?? '';
}

function handleAddCategory(name: string) {
  const newId = Date.now();
  categories.push({ id: newId, name, parent_id: null });
}

// ── 模拟数据 ────────────────────────────────────────────────
const mockCases = reactive<CaseArticle[]>([
  {
    id: 1,
    title: '价格卡关客户的成交过程——李女士全屋定制案例',
    category: '成交案例',
    category_id: 201,
    creator_name: '王经理',
    updated_at: '2026-03-10',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['价格异议', '成交', '全屋定制'],
    summary: '客户因价格犹豫离店，通过同小区实景案例跟进最终成交...',
    content: `# 价格卡关客户的成交过程

## 客户背景
李女士，二次装修，预算15万，全屋定制预算希望在4万以内。

## 跟进过程
- **第1天**：首次到店，对产品满意但觉得贵，离店
- **第3天**：销售主动发了一个同小区的实景案例（照片+价格区间）
- **第4天**：客户主动回微信问"那个案例大概花了多少"
- **第5天**：约到店第二次，店长出面谈了一个特批价格，当场签单

## 关键转折点
1. 同小区实景案例起了决定性作用——客户看到邻居家的效果，信任感大增
2. 店长出面给了客户"被重视"的感觉
3. 特批价格让客户觉得自己拿到了独家优惠

## 经验总结
1. 高意向客户离店后，3天内必须主动跟进
2. 发具体的、同小区或同户型的案例效果最好
3. 客户问价格就是明显的购买信号，要立刻邀约到店
4. 店长出面配合是促单的有效手段

## 成交数据
- 成交金额：38,600元
- 从首次到店到签单：5天
- 跟进次数：3次`,
  },
  {
    id: 2,
    title: '三次邀约才成交——张先生的犹豫与决策',
    category: '邀约到店案例',
    category_id: 202,
    creator_name: '李丽',
    updated_at: '2026-03-05',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['邀约', '多次跟进', '交货期'],
    summary: '客户在多家品牌间犹豫，经三次邀约最终因交货期承诺成交...',
    content: `# 三次邀约才成交的案例

## 客户背景
张先生，新房装修，在多家品牌之间犹豫不定。

## 跟进过程
- **第1次邀约**：电话邀约，被拒绝（"还没想好"）
- **第2次邀约**：微信发新品图片邀约，被拒绝（"最近忙"）
- **第3次邀约**：以"新品到货，专门给您留了一套样品"为由邀约成功
- **到店后**：发现客户最在意的是交货期，针对这点给了确定性承诺，当天成交

## 关键转折点
1. 第三次邀约给了一个具体的、有价值的理由
2. 到店后精准识别了客户的核心顾虑——交货期
3. 给出明确的交货承诺（写进合同），消除了客户最后的顾虑

## 经验总结
1. 被拒绝不等于客户没兴趣，坚持3-5次跟进是正常的
2. 每次邀约要有新的理由，不能重复"您什么时候来看看"
3. 到店后先了解客户最大的顾虑，针对性解决

## 成交数据
- 成交金额：52,000元
- 从首次联系到签单：18天
- 跟进次数：5次`,
  },
  {
    id: 3,
    title: '"太贵了"到"值得"——陈女士价格异议处理实录',
    category: '异议处理案例',
    category_id: 203,
    creator_name: '赵倩',
    updated_at: '2026-02-28',
    visibility: ['region_laoshan', 'region_huangdao'],
    ai_training: true,
    tags: ['价格异议', '环保', '转化'],
    summary: '客户强烈价格异议，通过环保对比和拆分单价成功转化...',
    content: `# 价格异议处理实录

## 客户背景
陈女士，家有3岁小孩，预算有限但非常关注环保。

## 异议场景
客户看完方案后说："你们比隔壁品牌贵了快一万，能不能便宜点？"

## 处理过程
1. **认可关注**："您关注价格完全合理，毕竟装修是一笔不小的投入。"
2. **转移焦点到环保**："不过我注意到您家有小朋友，我想先给您看一个东西。"
3. **拿出环保检测报告**：展示我司E0级板材的甲醛含量数据 vs 竞品E1级的数据
4. **拆分单价**："多出来的这部分，折算到10年质保期，每天不到3块钱，换来的是孩子房间的空气安全。"
5. **给台阶**："这样，我帮您申请一下店长特批价，看能不能再优惠一点。"

## 结果
客户当场签单，事后还主动推荐了两位朋友。

## 经验总结
1. 不要直接给折扣，先建立价值认知
2. 找到客户的"痛点"（本案例是孩子健康），用数据说话
3. 让步要有"理由"（店长特批），而不是随便降价

## 成交数据
- 成交金额：45,200元
- 后续转介绍：2位客户`,
  },
  {
    id: 4,
    title: '沉默客户激活——半年未联系的王先生重新成交',
    category: '流失挽回案例',
    category_id: 204,
    creator_name: '刘阳',
    updated_at: '2026-02-20',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['流失挽回', '沉默客户', '活动激活'],
    summary: '半年未联系的客户通过节日活动重新激活并成交...',
    content: `# 沉默客户激活案例

## 客户背景
王先生，半年前到店咨询过，之后一直没有回应微信和电话。

## 激活过程
1. **节日关怀**：春节前发了一条不带销售内容的祝福消息
2. **客户回复**："谢谢，新年快乐"（这是半年来的第一次回复！）
3. **软性触达**：过完年发了一条"开工大吉"的消息，附带一张新品图
4. **活动邀约**：借春节大促活动邀约，强调"老客户专属优惠"
5. **到店成交**：客户到店后表示之前是因为预算没到位，现在准备好了

## 关键转折点
1. 节日祝福打破了长期沉默的尴尬
2. "老客户专属优惠"让客户感觉被记住了
3. 客户其实一直有需求，只是时机未到

## 经验总结
1. 不要放弃任何一个曾经到店的客户
2. 节日是激活沉默客户的最佳时机
3. 激活话术不要太商业化，先建立情感连接
4. 沉默不代表没需求，可能只是时机问题

## 成交数据
- 成交金额：62,000元
- 沉默期：6个月
- 激活到成交：15天`,
  },
  {
    id: 5,
    title: '28万大单成交复盘——别墅全屋定制项目',
    category: '大单案例',
    category_id: 205,
    creator_name: '张小明',
    updated_at: '2026-02-15',
    visibility: ['store_1', 'store_2'],
    ai_training: true,
    tags: ['大单', '别墅', '全屋定制', '高端'],
    summary: '别墅客户全屋定制28万大单的完整跟进和成交过程...',
    content: `# 28万别墅全屋定制大单复盘

## 客户背景
周先生夫妇，新购别墅（280㎡），全屋定制预算30万左右，已看过3家品牌。

## 跟进过程
- **第1周**：到店初次沟通，了解需求，安排免费量房
- **第2周**：上门量房，与设计师一起出初步方案
- **第3周**：到店看方案，客户对书房设计提出修改意见
- **第4周**：修改方案后二次提案，客户满意但说要和太太商量
- **第5周**：邀请周太太单独到店看材料和工艺，现场做了环保测试演示
- **第6周**：最终确认方案，签单

## 关键成功因素
1. **专业度**：量房时带了设计师同去，现场就能讨论方案可行性
2. **耐心**：6周跟进没有催促，尊重客户的决策节奏
3. **抓住决策者**：意识到周太太是关键决策人，单独邀约看材料
4. **差异化体验**：现场环保测试演示，用数据说话

## 经验总结
1. 大单客户决策周期长，要有耐心
2. 识别真正的决策人，针对性沟通
3. 高端客户更看重专业度和服务体验
4. 用现场演示代替口头承诺

## 成交数据
- 成交金额：280,000元
- 跟进周期：6周
- 到店次数：4次`,
  },
  {
    id: 6,
    title: '老客户转介绍3单——赵姐的裂变之路',
    category: '转介绍案例',
    category_id: 206,
    creator_name: '陈晓燕',
    updated_at: '2026-02-10',
    visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
    ai_training: true,
    tags: ['转介绍', '老客户', '口碑'],
    summary: '一位满意客户在3个月内成功转介绍3单的完整过程...',
    content: `# 老客户转介绍案例

## 客户背景
赵姐，去年做了全屋定制，使用后非常满意，主动表示愿意推荐朋友。

## 转介绍过程

### 第1单：同事小李（成交18,000元）
- 赵姐主动在办公室分享了自家装修照片
- 同事小李看到后感兴趣，赵姐介绍了销售联系方式
- 小李到店后提到"赵姐推荐来的"，给予了老客户推荐优惠
- 从介绍到成交：10天

### 第2单：邻居张先生（成交35,000元）
- 赵姐邀请邻居来家里参观
- 销售准备了一份精美的案例手册交给赵姐
- 邻居参观后被实际效果打动，主动联系销售
- 从介绍到成交：14天

### 第3单：亲戚刘太太（成交42,000元）
- 春节聚会，赵姐向亲戚推荐
- 销售在春节后第一时间跟进
- 刘太太别墅项目，金额较大
- 从介绍到成交：25天

## 经验总结
1. 安装完成后的满意度回访非常重要，是转介绍的基础
2. 给老客户准备"介绍工具"（案例手册、实景照片）
3. 转介绍客户成交率极高（本案例100%），要优先跟进
4. 老客户推荐优惠要兑现到位，维护好转介绍链条

## 总体数据
- 3个月内转介绍3单
- 总成交金额：95,000元
- 转介绍成交率：100%`,
  },
]);

// ── 筛选 ─────────────────────────────────────────────────
const searchKeyword = ref('');

// ── 排序 ─────────────────────────────────────────────────
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc' | null>(null);

const columns: TableColumn[] = [
  { key: 'title', title: '案例标题', sortable: true },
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

const filteredCases = computed(() => {
  const kw = searchKeyword.value.toLowerCase();
  const catId = selectedCategoryId.value;
  let result = mockCases.filter((a) => {
    const matchCat = catId === null || a.category_id === catId;
    const matchKw = !kw || a.title.toLowerCase().includes(kw) || a.content.toLowerCase().includes(kw) || a.tags.some(t => t.toLowerCase().includes(kw));
    return matchCat && matchKw;
  });
  if (sortKey.value && sortOrder.value) {
    const key = sortKey.value as keyof CaseArticle;
    const dir = sortOrder.value === 'asc' ? 1 : -1;
    result = [...result].sort((a, b) => {
      const va = a[key] ?? '';
      const vb = b[key] ?? '';
      return va < vb ? -dir : va > vb ? dir : 0;
    });
  }
  return result;
});

// ── 分页 ─────────────────────────────────────────────────
const currentPage = ref(1);
const pageSize = ref(10);

// ── 批量选中 ─────────────────────────────────────────────
const selectedIds = ref<(string | number)[]>([]);

// ── 子组件 refs ──────────────────────────────────────────
const formModalRef = ref<InstanceType<typeof CaseFormModal> | null>(null);
const uploadModalRef = ref<InstanceType<typeof CaseUploadModal> | null>(null);

// ── 表单弹窗 ─────────────────────────────────────────────
const showFormModal = ref(false);

function openCreate() {
  formModalRef.value?.openCreate();
}

function openEdit(article: CaseArticle) {
  formModalRef.value?.openEdit(article);
}

function handleFormSubmit(payload: { form: CaseArticleForm; isEdit: boolean; editingId: number | null }) {
  const { form, isEdit, editingId } = payload;
  const catName = getCategoryName(form.category_id);
  const now = new Date().toISOString().slice(0, 10);

  if (isEdit && editingId !== null) {
    const idx = mockCases.findIndex(a => a.id === editingId);
    if (idx >= 0) {
      Object.assign(mockCases[idx], {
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
    mockCases.unshift({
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
}

// ── 详情弹窗 ─────────────────────────────────────────────
const showDetailModal = ref(false);
const detailArticle = ref<CaseArticle | null>(null);

function openDetail(article: CaseArticle) {
  detailArticle.value = article;
  showDetailModal.value = true;
}

// ── 批量上传弹窗 ─────────────────────────────────────────
const showUploadModal = ref(false);

function openUpload() {
  uploadModalRef.value?.resetState();
  showUploadModal.value = true;
}

function handleUploadConfirm(items: { title: string; content: string }[]) {
  const now = new Date().toISOString().slice(0, 10);
  items.forEach((p) => {
    mockCases.unshift({
      id: Date.now() + Math.random(),
      title: p.title,
      category: '成交案例',
      category_id: 201,
      creator_name: '当前用户',
      updated_at: now,
      visibility: ['all', 'region_laoshan', 'region_huangdao', 'region_shibei', 'region_licang'],
      ai_training: true,
      tags: [],
      content: p.content,
      summary: p.content.slice(0, 60),
    });
  });
}

defineExpose({ openCreate, openUpload });
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
    <!-- 左侧分类树 -->
    <KnowledgeCaseCategoryTree
      :categories="categories"
      :selected-category-id="selectedCategoryId"
      :cases="mockCases"
      @select="selectedCategoryId = $event"
      @add-category="handleAddCategory"
    />

    <!-- 右侧内容区 -->
    <div class="lg:col-span-3 flex flex-col gap-4">
      <!-- 搜索区 -->
      <div class="bg-white rounded-xl shadow-sm p-4">
        <div class="flex gap-3">
          <div class="flex-1 relative">
            <i class="fa fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索案例标题、内容或标签"
              class="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>
        <p class="text-xs text-gray-400 mt-2">
          共 <span class="text-primary font-medium">{{ filteredCases.length }}</span> 条案例内容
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
          :data="filteredCases"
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
            :total="filteredCases.length"
            :page-size="pageSize"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- 新增/编辑案例弹窗 -->
  <KnowledgeCaseFormModal
    ref="formModalRef"
    v-model="showFormModal"
    :categories="categories"
    @submit="handleFormSubmit"
  />

  <!-- 案例详情弹窗 -->
  <KnowledgeCaseDetailModal
    v-model="showDetailModal"
    v-model:article="detailArticle"
    :cases="mockCases"
    @edit="openEdit"
  />

  <!-- 批量上传弹窗 -->
  <KnowledgeCaseUploadModal
    ref="uploadModalRef"
    v-model="showUploadModal"
    @confirm="handleUploadConfirm"
  />
</template>
