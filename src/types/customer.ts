import type { BaseType } from './base';

// ==================== 枚举 ====================

/** 客户状态枚举（按销售漏斗排序） */
export type CustomerStatus
  = | '潜客'
    | '意向'
    | '高意向'
    | '已邀约'
    | '已量尺'
    | '已报价'
    | '已成交'
    | '已流失';

/** 装修进度枚举 */
export type DecorationStage
  = | '毛坯'
    | '水电'
    | '泥瓦'
    | '木工'
    | '油漆'
    | '竣工'
    | '入住';

/** 预算范围枚举 */
export type BudgetRange
  = | '10万以下'
    | '10-15万'
    | '15-20万'
    | '20-25万'
    | '25-30万'
    | '30万以上';

/** 客户性别 */
export type CustomerGender = '男' | '女';

/** 跟进方式 */
export type FollowMethod = '电话' | '微信' | '到店沟通' | '上门拜访' | '短信' | '其他';

// ==================== 客户相关类型 ====================

/** 客户列表项（接口返回的精简数据） */
export interface CustomerListItem extends BaseType {
  /** 客户姓名 */
  customer_name: string;
  /** 手机号（脱敏展示） */
  customer_phone: string;
  /** 所属小区 */
  community_name: string;
  /** 装修进度 */
  decoration_stage: DecorationStage | '';
  /** 预算范围 */
  budget_range: BudgetRange | '';
  /** 归属销售姓名 */
  sales_name: string;
  /** 归属销售 ID */
  sales_id: number;
  /** 所属门店名称 */
  store_name: string;
  /** 所属门店 ID */
  store_id: number;
  /** 客户状态 */
  customer_status: CustomerStatus;
  /** 上次跟进时间 */
  last_follow_time: string;
}

/** 客户详情（完整数据，打开详情抽屉时使用） */
export interface CustomerDetail extends CustomerListItem {
  /** 手机号（完整，有权限才可见） */
  customer_phone_full: string;
  /** 性别 */
  gender: CustomerGender | '';
  /** 年龄 */
  age: number | null;
  /** 房屋面积（㎡） */
  house_area: number | null;
  /** 意向品类（多选） */
  intent_categories: string[];
  /** 入住时间 */
  move_in_date: string;
  /** 跟进记录列表 */
  follow_records: FollowRecord[];
  /** 状态变更日志列表 */
  status_change_logs: StatusChangeLog[];
  /** 报价单列表 */
  quotations: QuotationSummary[];
  /** 订单列表 */
  orders: OrderSummary[];
}

/** 跟进记录 */
export interface FollowRecord {
  id: number;
  /** 跟进时间 */
  time: string;
  /** 跟进人姓名 */
  person: string;
  /** 跟进方式 */
  method: FollowMethod;
  /** 跟进内容摘要 */
  content: string;
  /** 客户状态变更（可选） */
  status_change?: {
    from: CustomerStatus;
    to: CustomerStatus;
    /** 变更原因（降级或已成交回退时必填） */
    reason?: string;
    /** 触发来源：手动修改 / 系统自动触发 / 跟进记录联动 */
    trigger_type?: '手动修改' | '系统自动触发' | '跟进记录联动';
  };
  /** 下次跟进计划（可选） */
  next_plan?: string;
  /** 下次跟进时间（可选） */
  next_follow_time?: string;
}

/**
 * 客户状态变更日志（独立记录，用于详情页状态历史展示）
 * 每次状态变更都会产生一条此日志，无论是否有跟进记录。
 */
export interface StatusChangeLog {
  id: number;
  /** 变更时间 */
  changed_at: string;
  /** 操作人姓名 */
  operator_name: string;
  /** 操作人角色 */
  operator_role: string;
  /** 变更前状态 */
  from_status: CustomerStatus;
  /** 变更后状态 */
  to_status: CustomerStatus;
  /** 变更原因（降级时必填） */
  reason?: string;
  /** 触发来源 */
  trigger_type: '手动修改' | '系统自动触发' | '跟进记录联动';
}

/** 报价单摘要（客户详情中展示） */
export interface QuotationSummary {
  id: number;
  quotation_no: string;
  total_amount: number;
  status: string;
  created_at: string;
}

/** 订单摘要（客户详情中展示） */
export interface OrderSummary {
  id: number;
  order_no: string;
  total_amount: number;
  status: string;
  created_at: string;
}

// ==================== 表单类型 ====================

/** 新增/编辑客户表单 */
export interface CustomerFormData {
  customer_name: string;
  customer_phone: string;
  sales_id: number | '';
  gender: CustomerGender | '';
  age: number | '';
  customer_status: CustomerStatus | '';
  decoration_stage: DecorationStage | '';
  budget_range: BudgetRange | '';
  house_area: number | '';
  community_name: string;
  intent_categories: string[];
  move_in_date: string;
  store_id: number | '';
}

/** 新增跟进记录表单 */
export interface FollowFormData {
  method: FollowMethod | '';
  content: string;
  status_change_to: CustomerStatus | '';
  next_plan: string;
  next_follow_time: string;
}

// ==================== 接口参数类型 ====================

/** 获取客户列表的查询参数 */
export interface CustomerListParams {
  page: number;
  pageSize: number;
  startDate?: string;
  endDate?: string;
  storeId?: string | number;
  status?: CustomerStatus | '';
  keyword?: string;
}

// ==================== 常量 ====================

/** 客户状态配置（颜色 + 标签） */
export const CUSTOMER_STATUS_CONFIG: Record<
  CustomerStatus,
  { type: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'purple' }
> = {
  潜客: { type: 'default' },
  意向: { type: 'primary' },
  高意向: { type: 'primary' },
  已邀约: { type: 'purple' },
  已量尺: { type: 'warning' },
  已报价: { type: 'warning' },
  已成交: { type: 'success' },
  已流失: { type: 'danger' },
};

/** 所有客户状态选项（用于筛选下拉） */
export const CUSTOMER_STATUS_OPTIONS = [
  { label: '潜客', value: '潜客' },
  { label: '意向', value: '意向' },
  { label: '高意向', value: '高意向' },
  { label: '已邀约', value: '已邀约' },
  { label: '已量尺', value: '已量尺' },
  { label: '已报价', value: '已报价' },
  { label: '已成交', value: '已成交' },
  { label: '已流失', value: '已流失' },
] as const;

/** 装修进度选项 */
export const DECORATION_STAGE_OPTIONS = [
  { label: '毛坯', value: '毛坯' },
  { label: '水电', value: '水电' },
  { label: '泥瓦', value: '泥瓦' },
  { label: '木工', value: '木工' },
  { label: '油漆', value: '油漆' },
  { label: '竣工', value: '竣工' },
  { label: '入住', value: '入住' },
] as const;

/** 预算范围选项 */
export const BUDGET_RANGE_OPTIONS = [
  { label: '10万以下', value: '10万以下' },
  { label: '10-15万', value: '10-15万' },
  { label: '15-20万', value: '15-20万' },
  { label: '20-25万', value: '20-25万' },
  { label: '25-30万', value: '25-30万' },
  { label: '30万以上', value: '30万以上' },
] as const;

/** 跟进方式选项 */
export const FOLLOW_METHOD_OPTIONS = [
  { label: '电话', value: '电话' },
  { label: '微信', value: '微信' },
  { label: '到店沟通', value: '到店沟通' },
  { label: '上门拜访', value: '上门拜访' },
  { label: '短信', value: '短信' },
  { label: '其他', value: '其他' },
] as const;

/** 意向品类选项 */
export const INTENT_CATEGORY_OPTIONS = [
  { label: '全屋定制', value: '全屋定制' },
  { label: '门窗', value: '门窗' },
  { label: '衣柜', value: '衣柜' },
  { label: '橱柜', value: '橱柜' },
  { label: '其他', value: '其他' },
] as const;
