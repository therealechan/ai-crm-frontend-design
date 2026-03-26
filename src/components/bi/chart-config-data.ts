// ─────────────────────────────────────────────────────────────────────────────
// BI 图表配置 — 数据源定义 & 筛选维度定义
// ─────────────────────────────────────────────────────────────────────────────
import type { DataSource, FilterDimension } from '@/types/bi';

// ── 数据源及可选字段 ─────────────────────────────────────────────────────────
export const DATA_SOURCES: DataSource[] = [
  {
    key: 'customer',
    label: '客户数据',
    description: '客户管理模块',
    fields: [
      { key: 'customer_status', label: '客户状态', fieldType: 'dimension', dataType: 'ordered_status' },
      { key: 'customer_source', label: '客户来源', fieldType: 'dimension', dataType: 'category' },
      { key: 'renovation_progress', label: '装修进度', fieldType: 'dimension', dataType: 'category' },
      { key: 'store_name', label: '所属门店', fieldType: 'dimension', dataType: 'category' },
      { key: 'salesperson', label: '所属销售', fieldType: 'dimension', dataType: 'category' },
      { key: 'created_at', label: '创建时间', fieldType: 'dimension', dataType: 'time' },
      { key: 'deal_amount', label: '成交金额', fieldType: 'measure', dataType: 'number' },
      { key: 'customer_count', label: '客户数量', fieldType: 'measure', dataType: 'number' },
    ],
  },
  {
    key: 'order',
    label: '订单数据',
    description: '订单管理模块',
    fields: [
      { key: 'order_status', label: '订单状态', fieldType: 'dimension', dataType: 'category' },
      { key: 'product_category', label: '产品品类', fieldType: 'dimension', dataType: 'category' },
      { key: 'order_date', label: '下单时间', fieldType: 'dimension', dataType: 'time' },
      { key: 'store_name', label: '所属门店', fieldType: 'dimension', dataType: 'category' },
      { key: 'salesperson', label: '所属销售', fieldType: 'dimension', dataType: 'category' },
      { key: 'deal_amount', label: '成交金额', fieldType: 'measure', dataType: 'number' },
      { key: 'order_count', label: '订单数量', fieldType: 'measure', dataType: 'number' },
    ],
  },
  {
    key: 'quote',
    label: '报价单数据',
    description: '报价单模块',
    fields: [
      { key: 'quote_status', label: '报价状态', fieldType: 'dimension', dataType: 'category' },
      { key: 'created_at', label: '创建时间', fieldType: 'dimension', dataType: 'time' },
      { key: 'store_name', label: '所属门店', fieldType: 'dimension', dataType: 'category' },
      { key: 'quote_amount', label: '报价金额', fieldType: 'measure', dataType: 'number' },
      { key: 'discount_rate', label: '折扣率', fieldType: 'measure', dataType: 'number' },
      { key: 'quote_count', label: '报价单数量', fieldType: 'measure', dataType: 'number' },
    ],
  },
  {
    key: 'sales_performance',
    label: '销售业绩',
    description: '销售相关汇总',
    fields: [
      { key: 'salesperson', label: '销售姓名', fieldType: 'dimension', dataType: 'category' },
      { key: 'store_name', label: '所属门店', fieldType: 'dimension', dataType: 'category' },
      { key: 'period', label: '统计周期', fieldType: 'dimension', dataType: 'time' },
      { key: 'deal_amount', label: '成交金额', fieldType: 'measure', dataType: 'number' },
      { key: 'order_count', label: '成单量', fieldType: 'measure', dataType: 'number' },
      { key: 'avg_order', label: '客单价', fieldType: 'measure', dataType: 'number' },
      { key: 'new_customers', label: '新增客户数', fieldType: 'measure', dataType: 'number' },
      { key: 'follow_count', label: '跟进次数', fieldType: 'measure', dataType: 'number' },
    ],
  },
  {
    key: 'store_performance',
    label: '门店业绩',
    description: '门店相关汇总',
    fields: [
      { key: 'store_name', label: '门店名称', fieldType: 'dimension', dataType: 'category' },
      { key: 'period', label: '统计周期', fieldType: 'dimension', dataType: 'time' },
      { key: 'deal_amount', label: '成交金额', fieldType: 'measure', dataType: 'number' },
      { key: 'order_count', label: '成单量', fieldType: 'measure', dataType: 'number' },
      { key: 'avg_order', label: '客单价', fieldType: 'measure', dataType: 'number' },
      { key: 'new_customers', label: '新增客户数', fieldType: 'measure', dataType: 'number' },
      { key: 'target_rate', label: '目标完成率', fieldType: 'measure', dataType: 'number' },
    ],
  },
  {
    key: 'daily_report',
    label: '日报数据',
    description: '日报模块',
    fields: [
      { key: 'store_name', label: '所属门店', fieldType: 'dimension', dataType: 'category' },
      { key: 'report_date', label: '日报日期', fieldType: 'dimension', dataType: 'time' },
      { key: 'salesperson', label: '提交人', fieldType: 'dimension', dataType: 'category' },
      { key: 'new_customers', label: '新增客户数', fieldType: 'measure', dataType: 'number' },
      { key: 'follow_count', label: '跟进次数', fieldType: 'measure', dataType: 'number' },
      { key: 'visitors', label: '到店人数', fieldType: 'measure', dataType: 'number' },
      { key: 'deal_amount', label: '成交金额', fieldType: 'measure', dataType: 'number' },
    ],
  },
  {
    key: 'product',
    label: '产品数据',
    description: '产品模块',
    fields: [
      { key: 'product_name', label: '产品名称', fieldType: 'dimension', dataType: 'category' },
      { key: 'product_category', label: '品类', fieldType: 'dimension', dataType: 'category' },
      { key: 'store_name', label: '所属门店', fieldType: 'dimension', dataType: 'category' },
      { key: 'sales_amount', label: '销售额', fieldType: 'measure', dataType: 'number' },
      { key: 'sales_volume', label: '销售量', fieldType: 'measure', dataType: 'number' },
      { key: 'discount_rate', label: '折扣率', fieldType: 'measure', dataType: 'number' },
    ],
  },
];

// ── 筛选维度定义 ─────────────────────────────────────────────────────────────
export const FILTER_DIMENSIONS: FilterDimension[] = [
  {
    key: 'time_range',
    label: '时间范围',
    controlType: 'single_select',
    applicableSources: 'all',
    options: [
      { label: '今日', value: '今日' },
      { label: '昨日', value: '昨日' },
      { label: '本周', value: '本周' },
      { label: '上周', value: '上周' },
      { label: '本月', value: '本月' },
      { label: '上月', value: '上月' },
      { label: '近3个月', value: '近3个月' },
      { label: '近半年', value: '近半年' },
      { label: '近一年', value: '近一年' },
    ],
  },
  {
    key: 'region',
    label: '所属区域',
    controlType: 'single_select',
    applicableSources: 'all',
    options: [
      { label: '全部区域', value: '' },
      { label: '崂山区', value: 'laoshan' },
      { label: '黄岛区', value: 'huangdao' },
      { label: '市北区', value: 'shibei' },
      { label: '李沧区', value: 'licang' },
    ],
  },
  {
    key: 'store',
    label: '所属门店',
    controlType: 'single_select',
    applicableSources: 'all',
    options: [
      { label: '全部门店', value: '' },
      { label: '崂山旗舰店', value: 'store-1' },
      { label: '黄岛直营店', value: 'store-2' },
      { label: '市北社区店', value: 'store-3' },
      { label: '李沧加盟店', value: 'store-4' },
    ],
  },
  {
    key: 'customer_status',
    label: '客户状态',
    controlType: 'multi_select',
    applicableSources: ['customer'],
    options: [
      { label: '潜客', value: 'potential' },
      { label: '意向', value: 'interested' },
      { label: '高意向', value: 'high_interest' },
      { label: '邀约', value: 'invited' },
      { label: '量尺', value: 'measured' },
      { label: '报价', value: 'quoted' },
      { label: '成交', value: 'closed' },
      { label: '流失', value: 'lost' },
    ],
  },
  {
    key: 'customer_source',
    label: '客户来源',
    controlType: 'multi_select',
    applicableSources: ['customer'],
    options: [
      { label: '转介绍', value: 'referral' },
      { label: '自然来客', value: 'walk_in' },
      { label: '直播引流', value: 'live_stream' },
      { label: '活动', value: 'event' },
      { label: '线上广告', value: 'online_ad' },
    ],
  },
  {
    key: 'order_status',
    label: '订单状态',
    controlType: 'multi_select',
    applicableSources: ['order'],
    options: [
      { label: '待确认', value: 'pending' },
      { label: '进行中', value: 'in_progress' },
      { label: '已完成', value: 'completed' },
      { label: '已取消', value: 'cancelled' },
    ],
  },
  {
    key: 'product_category',
    label: '产品品类',
    controlType: 'multi_select',
    applicableSources: ['order', 'product'],
    options: [
      { label: '全屋定制', value: 'whole_house' },
      { label: '橱柜', value: 'cabinet' },
      { label: '衣柜', value: 'wardrobe' },
      { label: '木门', value: 'door' },
      { label: '护墙板', value: 'wall_panel' },
    ],
  },
  {
    key: 'salesperson',
    label: '销售人员',
    controlType: 'multi_select',
    applicableSources: ['customer', 'order', 'sales_performance'],
    options: [
      { label: '张三', value: 'emp-1' },
      { label: '李四', value: 'emp-2' },
      { label: '王五', value: 'emp-3' },
      { label: '赵六', value: 'emp-4' },
      { label: '钱七', value: 'emp-5' },
    ],
  },
];

/**
 * 根据数据源获取适用的筛选维度
 */
export function getFilterDimensionsForSource(sourceKey: string): FilterDimension[] {
  return FILTER_DIMENSIONS.filter(d =>
    d.applicableSources === 'all' || d.applicableSources.includes(sourceKey as any),
  );
}
