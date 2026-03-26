// ─────────────────────────────────────────────────────────────
// 知识库与话术库模块 — 类型定义
// ─────────────────────────────────────────────────────────────

// ── 可见范围（三级级联：区域 → 门店 → 销售）────────────────
export type ScopeDim = 'region' | 'store' | 'sales';

export interface ScopeOption {
  label: string;
  value: string;
  regionId?: string;
  storeId?: string;
}

export const ALL_REGIONS: ScopeOption[] = [
  { label: '崂山区', value: 'region_laoshan' },
  { label: '黄岛区', value: 'region_huangdao' },
  { label: '市北区', value: 'region_shibei' },
  { label: '李沧区', value: 'region_licang' },
];

export const ALL_STORES: ScopeOption[] = [
  { label: '崂山旗舰店', value: 'store_1', regionId: 'region_laoshan' },
  { label: '崂山社区店', value: 'store_5', regionId: 'region_laoshan' },
  { label: '黄岛直营店', value: 'store_2', regionId: 'region_huangdao' },
  { label: '市北社区店', value: 'store_3', regionId: 'region_shibei' },
  { label: '李沧加盟店', value: 'store_4', regionId: 'region_licang' },
];

export const ALL_SALES: ScopeOption[] = [
  { label: '张小明', value: 'sales_1', storeId: 'store_1' },
  { label: '李丽', value: 'sales_2', storeId: 'store_1' },
  { label: '赵倩', value: 'sales_3', storeId: 'store_2' },
  { label: '刘阳', value: 'sales_4', storeId: 'store_3' },
  { label: '王建国', value: 'sales_5', storeId: 'store_4' },
  { label: '陈晓燕', value: 'sales_6', storeId: 'store_4' },
  { label: '孙磊', value: 'sales_7', storeId: 'store_5' },
];

/** 将 visibility 数组格式化为可读文本 */
export function formatVisibilityScope(visibility: string[]): string {
  if (!visibility.length) { return '未设置'; }
  if (visibility.includes('all') && visibility.some(v => v.startsWith('region_'))) {
    return '全部区域';
  }
  const labels: string[] = [];
  for (const v of visibility) {
    if (v === 'all') { continue; }
    const region = ALL_REGIONS.find(r => r.value === v);
    if (region) {
      labels.push(region.label);
      continue;
    }
    const store = ALL_STORES.find(s => s.value === v);
    if (store) {
      labels.push(store.label);
      continue;
    }
    const sales = ALL_SALES.find(s => s.value === v);
    if (sales) { labels.push(sales.label); }
  }
  return labels.length > 3 ? `${labels.slice(0, 3).join('、')}等${labels.length}项` : labels.join('、');
}

// ── 话术适用渠道 ──────────────────────────────────────────
export type ScriptChannel = '微信' | '电话' | '到店' | '通用';

export const SCRIPT_CHANNEL_OPTIONS: { label: string; value: ScriptChannel }[] = [
  { label: '微信', value: '微信' },
  { label: '电话', value: '电话' },
  { label: '到店', value: '到店' },
  { label: '通用', value: '通用' },
];

// ── 提示词使用场景 ────────────────────────────────────────
export type PromptScene
  = | '客户跟进建议'
    | '跟进记录整理';

export const PROMPT_SCENE_OPTIONS: { label: string; value: PromptScene }[] = [
  { label: '客户跟进建议', value: '客户跟进建议' },
  { label: '跟进记录整理', value: '跟进记录整理' },
];

// ── 提示词 AI 模型 ───────────────────────────────────────
export type AiModel = 'GPT-4o' | 'Claude' | '通义千问' | 'DeepSeek';

export const AI_MODEL_OPTIONS: { label: string; value: AiModel }[] = [
  { label: 'GPT-4o', value: 'GPT-4o' },
  { label: 'Claude', value: 'Claude' },
  { label: '通义千问', value: '通义千问' },
  { label: 'DeepSeek', value: 'DeepSeek' },
];

// ─────────────────────────────────────────────────────────────
// 知识库
// ─────────────────────────────────────────────────────────────

/** 知识分类节点 */
export interface KnowledgeCategory {
  id: number;
  name: string;
  parent_id: number | null;
  children?: KnowledgeCategory[];
}

/** 知识列表条目 */
export interface KnowledgeArticle {
  id: number;
  title: string;
  category: string;
  category_id: number;
  creator_name: string;
  updated_at: string;
  visibility: string[];
  ai_training: boolean;
  tags: string[];
  /** 列表预览摘要（前60字） */
  summary: string;
  /** 完整知识正文 */
  content: string;
}

/** 知识详情 */
export interface KnowledgeArticleDetail extends KnowledgeArticle {
  content: string;
  attachments: AttachmentItem[];
  history: VersionHistory[];
  related: KnowledgeArticle[];
}

export interface AttachmentItem {
  id: number;
  name: string;
  size: string;
  url: string;
}

export interface VersionHistory {
  version: string;
  editor: string;
  edited_at: string;
  summary: string;
}

/** 新增/编辑知识表单 */
export interface KnowledgeArticleForm {
  title: string;
  category_id: number | null;
  content: string;
  tags: string[];
  visibility: string[];
  ai_training: boolean;
}

export const DEFAULT_KNOWLEDGE_FORM: () => KnowledgeArticleForm = () => ({
  title: '',
  category_id: null,
  content: '',
  tags: [],
  visibility: [],
  ai_training: true,
});

/** 知识列表查询参数 */
export interface KnowledgeListParams {
  keyword?: string;
  category_id?: number | null;
  page: number;
  page_size: number;
}

// ─────────────────────────────────────────────────────────────
// 案例库
// ─────────────────────────────────────────────────────────────

/** 案例分类节点 */
export interface CaseCategory {
  id: number;
  name: string;
  parent_id: number | null;
  children?: CaseCategory[];
}

/** 案例列表条目 */
export interface CaseArticle {
  id: number;
  title: string;
  category: string;
  category_id: number;
  creator_name: string;
  updated_at: string;
  visibility: string[];
  ai_training: boolean;
  tags: string[];
  /** 列表预览摘要（前60字） */
  summary: string;
  /** 完整案例正文 */
  content: string;
}

/** 新增/编辑案例表单 */
export interface CaseArticleForm {
  title: string;
  category_id: number | null;
  content: string;
  tags: string[];
  visibility: string[];
  ai_training: boolean;
}

export const DEFAULT_CASE_FORM: () => CaseArticleForm = () => ({
  title: '',
  category_id: null,
  content: '',
  tags: [],
  visibility: [],
  ai_training: true,
});

/** 案例列表查询参数 */
export interface CaseListParams {
  keyword?: string;
  category_id?: number | null;
  page: number;
  page_size: number;
}

// ─────────────────────────────────────────────────────────────
// 话术库
// ─────────────────────────────────────────────────────────────

/** 话术分类节点 */
export interface ScriptCategory {
  id: number;
  name: string;
  children?: ScriptCategoryChild[];
}

export interface ScriptCategoryChild {
  id: number;
  name: string;
  parent_id: number;
}

/** 话术列表条目 */
export interface ScriptItem {
  id: number;
  title: string;
  category: string;
  category_id: number;
  scene: string;
  channels: ScriptChannel[];
  customer_statuses: string[];
  /** 列表预览摘要（前60字） */
  summary: string;
  /** 完整话术正文 */
  content: string;
  /** 使用要点 */
  key_points: string;
  creator: string;
  use_count: number;
  ai_training: boolean;
  created_at: string;
  updated_at: string;
}

/** 新增/编辑话术表单 */
export interface ScriptForm {
  title: string;
  category_id: number | null;
  channels: ScriptChannel[];
  customer_statuses: string[];
  content: string;
  key_points: string;
  ai_training: boolean;
}

export const DEFAULT_SCRIPT_FORM: () => ScriptForm = () => ({
  title: '',
  category_id: null,
  channels: [],
  customer_statuses: [],
  content: '',
  key_points: '',
  ai_training: true,
});

/** 话术查询参数 */
export interface ScriptListParams {
  keyword?: string;
  category_id?: number | null;
  channel?: ScriptChannel | '';
  page: number;
  page_size: number;
}

// ─────────────────────────────────────────────────────────────
// 提示词库
// ─────────────────────────────────────────────────────────────

/** 提示词状态 */
export type PromptStatus = '启用' | '停用';

/** 提示词列表条目 */
export interface PromptItem {
  id: number;
  name: string;
  scene: PromptScene;
  model: AiModel;
  version: string;
  updated_at: string;
  status: PromptStatus;
  system_prompt: string;
  user_prompt_template: string;
  output_format: string;
  variables: PromptVariable[];
}

export interface PromptVariable {
  name: string;
  description: string;
}

/** 编辑提示词表单 */
export interface PromptForm {
  name: string;
  scene: PromptScene | '';
  model: AiModel;
  system_prompt: string;
  user_prompt_template: string;
  output_format: string;
  status: PromptStatus;
}

export const DEFAULT_PROMPT_FORM: () => PromptForm = () => ({
  name: '',
  scene: '',
  model: 'GPT-4o',
  system_prompt: '',
  user_prompt_template: '',
  output_format: '',
  status: '启用',
});

// ─────────────────────────────────────────────────────────────
// 预设分类常量（左侧分类树 mock 数据）
// ─────────────────────────────────────────────────────────────

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  { id: 1, name: '品牌知识', parent_id: null },
  { id: 2, name: '产品知识', parent_id: null },
  { id: 3, name: '竞品分析', parent_id: null },
  { id: 4, name: '销售案例', parent_id: null },
  { id: 5, name: '常见异议处理', parent_id: null },
  { id: 6, name: '活动物料', parent_id: null },
];

export const CASE_CATEGORIES: CaseCategory[] = [
  { id: 201, name: '成交案例', parent_id: null },
  { id: 202, name: '邀约到店案例', parent_id: null },
  { id: 203, name: '异议处理案例', parent_id: null },
  { id: 204, name: '流失挽回案例', parent_id: null },
  { id: 205, name: '大单案例', parent_id: null },
  { id: 206, name: '转介绍案例', parent_id: null },
];

export const SCRIPT_CATEGORIES: ScriptCategory[] = [
  {
    id: 10,
    name: '初次接触',
    children: [
      { id: 101, name: '电话开场白', parent_id: 10 },
      { id: 102, name: '微信添加后首次沟通', parent_id: 10 },
    ],
  },
  {
    id: 11,
    name: '邀约到店',
    children: [
      { id: 111, name: '初次邀约', parent_id: 11 },
      { id: 112, name: '二次跟进邀约', parent_id: 11 },
      { id: 113, name: '已量尺后邀约确认方案', parent_id: 11 },
    ],
  },
  {
    id: 12,
    name: '报价谈判',
    children: [
      { id: 121, name: '价格异议处理', parent_id: 12 },
      { id: 122, name: '折扣申请话术', parent_id: 12 },
      { id: 123, name: '价值塑造', parent_id: 12 },
    ],
  },
  {
    id: 13,
    name: '促单成交',
    children: [
      { id: 131, name: '临门一脚', parent_id: 13 },
      { id: 132, name: '节假日限时优惠', parent_id: 13 },
      { id: 133, name: '竞品比较应对', parent_id: 13 },
    ],
  },
  {
    id: 14,
    name: '售后维护',
    children: [
      { id: 141, name: '安装完成回访', parent_id: 14 },
      { id: 142, name: '介绍转介绍', parent_id: 14 },
      { id: 143, name: '节日关怀', parent_id: 14 },
    ],
  },
  {
    id: 15,
    name: '流失挽回',
    children: [
      { id: 151, name: '长期未响应客户激活', parent_id: 15 },
      { id: 152, name: '价格流失挽回', parent_id: 15 },
    ],
  },
];
