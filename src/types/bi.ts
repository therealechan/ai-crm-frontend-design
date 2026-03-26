// ─────────────────────────────────────────────────────────────────────────────
// 智能BI看板 — 类型定义（自定义图表 + 独立筛选）
// ─────────────────────────────────────────────────────────────────────────────

// ── 时间范围枚举 ──────────────────────────────────────────────────────────────
export type BITimeRange
  = | '今日' | '昨日' | '本周' | '上周' | '本月' | '上月'
    | '近3个月' | '近半年' | '近一年' | '自定义';

export const BI_TIME_RANGE_OPTIONS: { label: string; value: BITimeRange }[] = [
  { label: '今日', value: '今日' },
  { label: '昨日', value: '昨日' },
  { label: '本周', value: '本周' },
  { label: '上周', value: '上周' },
  { label: '本月', value: '本月' },
  { label: '上月', value: '上月' },
  { label: '近3个月', value: '近3个月' },
  { label: '近半年', value: '近半年' },
  { label: '近一年', value: '近一年' },
  { label: '自定义', value: '自定义' },
];

// ── 数据源类型 ──────────────────────────────────────────────────────────────
export type DataSourceKey
  = | 'customer' | 'order' | 'quote' | 'sales_performance'
    | 'store_performance' | 'daily_report' | 'product';

export interface DataSourceField {
  key: string;
  label: string;
  /** dimension = 维度字段（X轴/分组），measure = 数值字段（Y轴） */
  fieldType: 'dimension' | 'measure';
  /** 字段数据类型：用于推荐图表类型 */
  dataType: 'time' | 'category' | 'ordered_status' | 'number';
}

export interface DataSource {
  key: DataSourceKey;
  label: string;
  description: string;
  fields: DataSourceField[];
}

// ── 聚合方式 ──────────────────────────────────────────────────────────────────
export type AggregationType = 'sum' | 'avg' | 'count' | 'max' | 'min';

export const AGGREGATION_OPTIONS: { label: string; value: AggregationType }[] = [
  { label: '求和', value: 'sum' },
  { label: '平均值', value: 'avg' },
  { label: '计数', value: 'count' },
  { label: '最大值', value: 'max' },
  { label: '最小值', value: 'min' },
];

// ── 排序方式 ──────────────────────────────────────────────────────────────────
export type SortOrder = 'asc' | 'desc' | 'default';

export const SORT_OPTIONS: { label: string; value: SortOrder }[] = [
  { label: '默认顺序', value: 'default' },
  { label: '升序', value: 'asc' },
  { label: '降序', value: 'desc' },
];

// ── 图表类型 ──────────────────────────────────────────────────────────────────
export type ChartType = 'kpi' | 'line' | 'bar' | 'horizontal_bar' | 'pie' | 'funnel' | 'table';

export interface ChartTypeOption {
  key: ChartType;
  label: string;
  icon: string;
  description: string;
}

export const CHART_TYPE_OPTIONS: ChartTypeOption[] = [
  { key: 'kpi', label: 'KPI数据卡片', icon: 'fa-credit-card', description: '单个数值指标展示' },
  { key: 'line', label: '折线图', icon: 'fa-line-chart', description: '时间趋势分析' },
  { key: 'bar', label: '柱状图', icon: 'fa-bar-chart', description: '分类对比' },
  { key: 'horizontal_bar', label: '条形图', icon: 'fa-align-left', description: '横向排名对比' },
  { key: 'pie', label: '饼图/环形图', icon: 'fa-pie-chart', description: '占比分析' },
  { key: 'funnel', label: '漏斗图', icon: 'fa-filter', description: '转化分析' },
  { key: 'table', label: '排行榜表格', icon: 'fa-list-ol', description: '多字段排名展示' },
];

// ── 图表尺寸 ──────────────────────────────────────────────────────────────────
export type ChartSize = 'small' | 'medium' | 'large';

export const CHART_SIZE_OPTIONS: { label: string; value: ChartSize; colSpan: string }[] = [
  { label: '小（1/3宽）', value: 'small', colSpan: 'col-span-1' },
  { label: '中（1/2宽）', value: 'medium', colSpan: 'col-span-2' },
  { label: '大（全宽）', value: 'large', colSpan: 'col-span-3' },
];

// ── 筛选维度 ──────────────────────────────────────────────────────────────────
export type FilterDimensionKey
  = | 'time_range' | 'region' | 'store'
    | 'customer_status' | 'customer_source'
    | 'order_status' | 'product_category'
    | 'salesperson' | 'platform_type';

export interface FilterDimension {
  key: FilterDimensionKey;
  label: string;
  controlType: 'single_select' | 'multi_select';
  /** 哪些数据源可以使用此筛选 */
  applicableSources: DataSourceKey[] | 'all';
  options: { label: string; value: string }[];
}

// ── 图表筛选配置 ──────────────────────────────────────────────────────────────
export interface ChartFilterConfig {
  dimensionKey: FilterDimensionKey;
  defaultValue: string | string[];
}

export interface ChartFilterValue {
  dimensionKey: FilterDimensionKey;
  value: string | string[];
}

// ── 已选字段配置 ──────────────────────────────────────────────────────────────
export interface SelectedFieldConfig {
  fieldKey: string;
  /** 在图表中的角色 */
  role: 'dimension' | 'measure';
  /** 数值字段的聚合方式 */
  aggregation?: AggregationType;
}

// ── 图表完整配置 ──────────────────────────────────────────────────────────────
export interface ChartConfig {
  id: string;
  /** 图表标题 */
  title: string;
  /** 数据源 */
  dataSource: DataSourceKey;
  /** 已选字段配置 */
  fields: SelectedFieldConfig[];
  /** 图表类型 */
  chartType: ChartType;
  /** 图表尺寸 */
  size: ChartSize;
  /** 排序方式 */
  sortOrder: SortOrder;
  /** TOP N 限制，0 表示不限 */
  topN: number;
  /** 是否显示图例 */
  showLegend: boolean;
  /** 是否显示数值标签 */
  showDataLabel: boolean;
  /** 独立筛选条件配置 */
  filters: ChartFilterConfig[];
}

// ── 看板 ──────────────────────────────────────────────────────────────────────
export interface Dashboard {
  id: string;
  name: string;
  charts: ChartConfig[];
  createdAt: string;
}

// ── 看板 Tab ──────────────────────────────────────────────────────────────────
export interface DashboardTab {
  key: string;
  label: string;
}
