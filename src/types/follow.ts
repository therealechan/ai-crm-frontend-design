import type { CustomerStatus, FollowMethod } from './customer';

// ==================== 跟进模块专属类型 ====================

/** 待跟进客户列表项 */
export interface PendingFollowCustomer {
  id: number;
  /** 客户姓名 */
  customer_name: string;
  /** 手机号（脱敏展示） */
  customer_phone: string;
  /** 所属小区 */
  community_name: string;
  /** 房屋面积（㎡） */
  house_area: number | null;
  /** 预算范围 */
  budget_range: string;
  /** 装修进度 */
  decoration_stage: string;
  /** 归属销售姓名 */
  sales_name: string;
  /** 归属销售 ID */
  sales_id: number;
  /** 客户状态 */
  customer_status: CustomerStatus;
  /** 是否触发流失预警 */
  is_loss_warning: boolean;
  /** 上次跟进时间（YYYY-MM-DD） */
  last_follow_time: string;
  /** 下次跟进时间（YYYY-MM-DD，可为空字符串表示未设置） */
  next_follow_time: string;
  created_at: string;
  updated_at: string;
}

/** 跟进记录列表项（用于"最近跟进记录"列表） */
export interface FollowRecordListItem {
  id: number;
  /** 跟进时间（YYYY-MM-DD HH:mm） */
  follow_time: string;
  /** 客户 ID */
  customer_id: number;
  /** 客户姓名 */
  customer_name: string;
  /** 跟进人（销售顾问姓名） */
  sales_name: string;
  /** 跟进方式 */
  follow_method: FollowMethod;
  /** 跟进内容摘要（超过40字截断） */
  follow_summary: string;
  /** 完整跟进内容 */
  follow_content: string;
  /** 下次跟进计划 */
  next_plan: string;
  created_at: string;
  updated_at: string;
}

/** AI 跟进建议推荐话术条目 */
export interface AIScript {
  /** 话术标题，如"邀约到店" */
  title: string;
  /** 话术正文 */
  content: string;
}

/** AI 跟进建议完整内容 */
export interface AISuggestion {
  /** 针对的客户 ID */
  customer_id: number;
  /** 客户姓名 */
  customer_name: string;
  /** 客户画像摘要（小区+面积+预算+装修进度） */
  profile_summary: string;
  /** 上次跟进摘要 */
  last_follow_summary: string;
  /** AI 分析文字 */
  analysis: string;
  /** 推荐话术列表（最多3条） */
  scripts: AIScript[];
  /** 建议跟进方式 */
  suggested_method: string;
  /** 建议跟进时间 */
  suggested_time: string;
}

/** 新增跟进记录表单（跟进模块版，含跟进时间字段） */
export interface FollowRecordFormData {
  /** 跟进时间（默认当前时间，格式 YYYY-MM-DDTHH:mm） */
  follow_time: string;
  /** 跟进方式 */
  method: FollowMethod | '';
  /** 跟进内容（最少20字） */
  content: string;
  /** 跟进后客户状态变更（可选） */
  status_change_to: CustomerStatus | '';
  /** 下次跟进时间（可选，格式 YYYY-MM-DD） */
  next_follow_time: string;
  /** 下次跟进计划（可选） */
  next_plan: string;
}

// ==================== 接口参数类型 ====================

/** 获取待跟进客户列表的查询参数 */
export interface PendingFollowParams {
  startDate?: string;
  endDate?: string;
  salesId?: number | '';
  status?: CustomerStatus | '';
  keyword?: string;
  /** 是否只查流失预警客户 */
  warningOnly?: boolean;
}

/** 获取跟进记录列表的查询参数 */
export interface FollowRecordListParams {
  page: number;
  pageSize: number;
  startDate?: string;
  endDate?: string;
}

// ==================== 常量 ====================

/** 待跟进页筛选可用的客户状态（排除已成交/已流失） */
export const FOLLOW_STATUS_OPTIONS = [
  { label: '潜客', value: '潜客' },
  { label: '意向', value: '意向' },
  { label: '高意向', value: '高意向' },
  { label: '已邀约', value: '已邀约' },
  { label: '已量尺', value: '已量尺' },
  { label: '已报价', value: '已报价' },
] as const;

/** 归属销售选项（实际项目中由接口返回） */
export const SALES_OPTIONS = [
  { label: '张小明', value: 1 },
  { label: '李丽', value: 2 },
  { label: '赵倩', value: 3 },
  { label: '刘阳', value: 4 },
] as const;
