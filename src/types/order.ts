// ==================== 产品与订单管理模块类型定义 ====================

// ── 产品库 ──────────────────────────────────────────────────────────

/** 产品上架状态 */
export type ProductStatus = '上架' | '下架';

/** 产品列表项 */
export interface ProductListItem {
  id: number;
  /** 产品图片 URL（无图为空字符串） */
  product_image: string;
  /** 产品名称 */
  product_name: string;
  /** 所属品类 */
  category: string;
  /** 型号规格 */
  model_spec: string;
  /** 计量单位 */
  unit: string;
  /** 原价（元） */
  original_price: number;
  /** 上架状态 */
  status: ProductStatus;
  created_at: string;
  updated_at: string;
}

/** 新增/编辑产品表单 */
export interface ProductForm {
  product_name: string;
  category: string;
  model_spec: string;
  description: string;
  unit: string;
  original_price: number | null;
  product_images: string[];
  status: ProductStatus;
}

/** 产品库列表查询参数 */
export interface ProductListParams {
  page: number;
  pageSize: number;
  category?: string;
  status?: ProductStatus | '';
  keyword?: string;
}

// ── 报价单 ──────────────────────────────────────────────────────────

/** 报价单状态 */
export type QuoteStatus = '草稿' | '待审批' | '已审批' | '已驳回' | '已成交' | '已失效';

/** 报价单明细行（生成/编辑报价单时使用） */
export interface QuoteLineItem {
  /** 产品 ID */
  product_id: number;
  /** 产品名称（冗余，方便展示） */
  product_name: string;
  /** 型号规格 */
  model_spec: string;
  /** 计量单位 */
  unit: string;
  /** 数量 */
  quantity: number;
  /** 原价（元/单位） */
  original_price: number;
  /** 单价（元/单位，用户设置） */
  unit_price: number;
  /** 优惠百分比（由 original_price 与 unit_price 计算得出） */
  discount_percent: number;
  /** 金额 = unit_price × quantity */
  amount: number;
}

/** 报价单列表项 */
export interface QuoteListItem {
  id: number;
  /** 报价单号（BJ + YYYYMMDD + 3位序号） */
  quote_no: string;
  /** 客户姓名 */
  customer_name: string;
  /** 客户 ID */
  customer_id: number;
  /** 所属门店 */
  store_name: string;
  /** 创建人 */
  creator_name: string;
  /** 报价总额（元） */
  total_amount: number;
  /** 折扣信息（如 "85折"、"78折(低于底价)" ） */
  discount_info: string;
  /** 是否含低于底价的折扣 */
  has_below_min_discount: boolean;
  /** 创建时间（YYYY-MM-DD HH:mm） */
  created_at: string;
  /** 有效期（YYYY-MM-DD） */
  expire_date: string;
  /** 状态 */
  status: QuoteStatus;
}

/** 报价单审批记录（一条审批操作） */
export interface QuoteApprovalRecord {
  id: number;
  /** 操作：审批通过 / 驳回 */
  action: 'approve' | 'reject';
  /** 审批意见 */
  comment: string;
  /** 审批人姓名 */
  operator_name: string;
  /** 审批时间（YYYY-MM-DD HH:mm） */
  created_at: string;
}

/** 报价单编辑记录（一次编辑操作） */
export interface QuoteEditRecord {
  id: number;
  /** 编辑人姓名 */
  editor_name: string;
  /** 编辑时间（YYYY-MM-DD HH:mm） */
  created_at: string;
  /** 本次编辑简要说明 */
  description: string;
}

/** 报价单详情 */
export interface QuoteDetail extends QuoteListItem {
  /** 归属销售 */
  sales_name: string;
  /** 是否显示折扣列 */
  show_discount_column: boolean;
  /** 备注 */
  remark: string;
  /** 额外优惠金额（元） */
  extra_discount: number;
  /** 明细行 */
  items: QuoteLineItem[];
  /** 审批记录（从新到旧） */
  approval_records: QuoteApprovalRecord[];
  /** 编辑记录（从新到旧） */
  edit_records: QuoteEditRecord[];
}

/** 生成/编辑报价单表单 */
export interface QuoteForm {
  /** 选择的客户 ID */
  customer_id: number | null;
  /** 归属销售（只读，由客户带入） */
  sales_name: string;
  /** 报价有效期 */
  expire_date: string;
  /** 是否显示折扣列 */
  show_discount_column: boolean;
  /** 备注 */
  remark: string;
  /** 额外优惠金额（元） */
  extra_discount: number;
  /** 明细行 */
  items: QuoteLineItem[];
}

/** 报价单列表查询参数 */
export interface QuoteListParams {
  page: number;
  pageSize: number;
  startDate?: string;
  endDate?: string;
  storeId?: string;
  status?: QuoteStatus | '';
  keyword?: string;
}

/** 审批报价单表单 */
export interface QuoteApprovalForm {
  /** 审批意见 */
  comment: string;
  /** 审批结果 */
  action: 'approve' | 'reject';
}

// ── 订单 ──────────────────────────────────────────────────────────

/** 订单状态 */
export type OrderStatus = '已签单' | '生产中' | '发货/备料' | '安装中' | '已完工' | '售后期';

/** 收款方式 */
export type PaymentMethod = '现金' | '转账' | '刷卡' | '按揭';

/** 收款记录 */
export interface PaymentRecord {
  id: number;
  /** 收款类型 */
  type: '定金' | '中间款' | '尾款';
  /** 收款金额（元） */
  amount: number;
  /** 收款时间（YYYY-MM-DD） */
  paid_at: string;
  /** 收款方式 */
  method: PaymentMethod;
  /** 收款人 */
  receiver_name: string;
}

/** 订单列表项 */
export interface OrderListItem {
  id: number;
  /** 订单编号（DD + YYYYMMDD + 4位序号） */
  order_no: string;
  /** 关联报价单号 */
  quote_no: string;
  /** 关联报价单 ID */
  quote_id: number;
  /** 客户姓名 */
  customer_name: string;
  /** 所属门店 */
  store_name: string;
  /** 签单人 */
  sales_name: string;
  /** 订单金额（元） */
  total_amount: number;
  /** 已收款金额（元） */
  received_amount: number;
  /** 签单时间（YYYY-MM-DD） */
  signed_at: string;
  /** 预计交付时间（YYYY-MM-DD） */
  expected_delivery: string;
  /** 订单状态 */
  status: OrderStatus;
}

/** 订单状态变更记录 */
export interface StatusRecord {
  id: number;
  /** 变更前状态 */
  from_status: OrderStatus | null;
  /** 变更后状态 */
  to_status: OrderStatus;
  /** 操作人 */
  operator_name: string;
  /** 操作时间（YYYY-MM-DD HH:mm） */
  operated_at: string;
  /** 备注（可选） */
  remark?: string;
}

/** 订单详情 */
export interface OrderDetail extends OrderListItem {
  /** 收款记录列表 */
  payment_records: PaymentRecord[];
  /** 状态变更记录（按时间从新到旧） */
  status_records: StatusRecord[];
}

/** 订单列表查询参数 */
export interface OrderListParams {
  page: number;
  pageSize: number;
  storeId?: string;
  status?: OrderStatus | '';
  keyword?: string;
}

/** 生成订单表单 */
export interface OrderForm {
  /** 关联报价单 ID（可选，从已审批报价单中选择） */
  quote_id: number | null;
  /** 关联报价单号（展示用） */
  quote_no: string;
  /** 客户姓名 */
  customer_name: string;
  /** 所属门店 ID */
  store_id: string;
  /** 签单人 */
  sales_name: string;
  /** 订单金额（元） */
  total_amount: number | null;
  /** 定金金额（元） */
  deposit_amount: number | null;
  /** 签单时间（YYYY-MM-DD） */
  signed_at: string;
  /** 预计交付时间（YYYY-MM-DD） */
  expected_delivery: string;
  /** 备注 */
  remark: string;
}

/** 新增收款表单 */
export interface PaymentForm {
  type: '定金' | '中间款' | '尾款' | '';
  amount: number | null;
  paid_at: string;
  method: PaymentMethod | '';
  receiver_name: string;
}

// ── 常量 ──────────────────────────────────────────────────────────

/** 报价单状态配置（颜色映射） */
export const QUOTE_STATUS_CONFIG: Record<QuoteStatus, { type: 'primary' | 'success' | 'warning' | 'danger' | 'default'; label: string }> = {
  草稿: { type: 'default', label: '草稿' },
  待审批: { type: 'warning', label: '待审批' },
  已审批: { type: 'primary', label: '已审批' },
  已驳回: { type: 'danger', label: '已驳回' },
  已成交: { type: 'success', label: '已成交' },
  已失效: { type: 'default', label: '已失效' },
};

/** 订单状态配置（颜色映射） */
export const ORDER_STATUS_CONFIG: Record<OrderStatus, { type: 'primary' | 'success' | 'warning' | 'danger' | 'default'; label: string }> = {
  '已签单': { type: 'primary', label: '已签单' },
  '生产中': { type: 'warning', label: '生产中' },
  '发货/备料': { type: 'warning', label: '发货/备料' },
  '安装中': { type: 'warning', label: '安装中' },
  '已完工': { type: 'success', label: '已完工' },
  '售后期': { type: 'default', label: '售后期' },
};

/** 产品品类选项（按一级品类分组，二级/三级可选） */
export interface ProductCategoryGroup {
  label: string;
  options: { label: string; value: string }[];
}

export const PRODUCT_CATEGORY_GROUPS: ProductCategoryGroup[] = [
  {
    label: '全屋定制',
    options: [
      { label: '衣柜', value: '衣柜' },
      { label: '衣柜 - 平开门衣柜', value: '平开门衣柜' },
      { label: '衣柜 - 推拉门衣柜', value: '推拉门衣柜' },
      { label: '衣柜 - 步入式衣帽间', value: '步入式衣帽间' },
      { label: '橱柜', value: '橱柜' },
      { label: '橱柜 - 一字型橱柜', value: '一字型橱柜' },
      { label: '橱柜 - L型橱柜', value: 'L型橱柜' },
      { label: '橱柜 - U型橱柜', value: 'U型橱柜' },
      { label: '书柜', value: '书柜' },
      { label: '电视柜', value: '电视柜' },
      { label: '玄关柜', value: '玄关柜' },
    ],
  },
  {
    label: '系统门窗',
    options: [
      { label: '系统窗', value: '系统窗' },
      { label: '系统窗 - 断桥铝窗', value: '断桥铝窗' },
      { label: '系统窗 - 铝木复合窗', value: '铝木复合窗' },
      { label: '阳台门', value: '阳台门' },
      { label: '阳台门 - 折叠门', value: '折叠门' },
      { label: '阳台门 - 推拉门', value: '推拉门' },
      { label: '入户门', value: '入户门' },
      { label: '推拉门', value: '推拉门' },
    ],
  },
  {
    label: '成品家居',
    options: [
      { label: '沙发', value: '沙发' },
      { label: '沙发 - 布艺沙发', value: '布艺沙发' },
      { label: '沙发 - 皮质沙发', value: '皮质沙发' },
      { label: '沙发 - 功能沙发', value: '功能沙发' },
      { label: '餐桌', value: '餐桌' },
      { label: '床', value: '床' },
    ],
  },
  {
    label: '其他',
    options: [
      { label: '其他', value: '其他' },
    ],
  },
];

/** 产品品类平铺选项（兼容筛选下拉等场景） */
export const PRODUCT_CATEGORY_OPTIONS = PRODUCT_CATEGORY_GROUPS.flatMap(g => g.options);

/** 计量单位选项 */
export const PRODUCT_UNIT_OPTIONS = [
  { label: '㎡', value: '㎡' },
  { label: '件', value: '件' },
  { label: '套', value: '套' },
  { label: '米', value: '米' },
  { label: '批', value: '批' },
] as const;

/** 报价单状态筛选选项 */
export const QUOTE_STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '草稿', value: '草稿' },
  { label: '待审批', value: '待审批' },
  { label: '已审批', value: '已审批' },
  { label: '已驳回', value: '已驳回' },
  { label: '已成交', value: '已成交' },
  { label: '已失效', value: '已失效' },
] as const;

/** 订单状态筛选选项 */
export const ORDER_STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '已签单', value: '已签单' },
  { label: '生产中', value: '生产中' },
  { label: '发货/备料', value: '发货/备料' },
  { label: '安装中', value: '安装中' },
  { label: '已完工', value: '已完工' },
  { label: '售后期', value: '售后期' },
] as const;

/** 门店选项（实际应从接口获取） */
export const STORE_OPTIONS = [
  { label: '崂山旗舰店', value: '1' },
  { label: '黄岛直营店', value: '2' },
  { label: '市北社区店', value: '3' },
  { label: '城阳分店', value: '4' },
  { label: '李沧加盟店', value: '5' },
] as const;
