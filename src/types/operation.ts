/**
 * 运营管理模块 — 类型定义
 */

// ─────────────────────────────────────────────
// 枚举：表单字段类型
// ─────────────────────────────────────────────
export type OperationFieldType
  = | 'text'
    | 'textarea'
    | 'number'
    | 'select'
    | 'multi_select'
    | 'date'
    | 'time'
    | 'image'
    | 'rating'
    | 'attachment';

export const OPERATION_FIELD_TYPE_OPTIONS: { label: string; value: OperationFieldType }[] = [
  { label: '文本', value: 'text' },
  { label: '多行文本', value: 'textarea' },
  { label: '数字', value: 'number' },
  { label: '单选', value: 'select' },
  { label: '多选', value: 'multi_select' },
  { label: '日期', value: 'date' },
  { label: '时间', value: 'time' },
  { label: '图片', value: 'image' },
  { label: '评分', value: 'rating' },
  { label: '附件', value: 'attachment' },
];

// ─────────────────────────────────────────────
// 枚举：填写周期
// ─────────────────────────────────────────────
export type OperationFillCycle = '每日' | '每周' | '每月' | '单次';

export const OPERATION_FILL_CYCLE_OPTIONS: { label: string; value: OperationFillCycle }[] = [
  { label: '每日', value: '每日' },
  { label: '每周', value: '每周' },
  { label: '每月', value: '每月' },
  { label: '单次', value: '单次' },
];

// ─────────────────────────────────────────────
// 枚举：表单状态
// ─────────────────────────────────────────────
export type OperationFormStatus = '启用' | '停用';

export const OPERATION_FORM_STATUS_OPTIONS: { label: string; value: OperationFormStatus }[] = [
  { label: '启用', value: '启用' },
  { label: '停用', value: '停用' },
];

// ─────────────────────────────────────────────
// 枚举：记录状态
// ─────────────────────────────────────────────
export type OperationRecordStatus = '已提交' | '未提交' | '逾期提交';

export interface OperationRecordStatusConfig {
  type: 'success' | 'default' | 'danger';
}

export const OPERATION_RECORD_STATUS_CONFIG: Record<OperationRecordStatus, OperationRecordStatusConfig> = {
  已提交: { type: 'success' },
  未提交: { type: 'default' },
  逾期提交: { type: 'danger' },
};

export const OPERATION_RECORD_STATUS_OPTIONS: { label: string; value: OperationRecordStatus }[] = [
  { label: '已提交', value: '已提交' },
  { label: '未提交', value: '未提交' },
  { label: '逾期提交', value: '逾期提交' },
];

// ─────────────────────────────────────────────
// 枚举：员工待办状态
// ─────────────────────────────────────────────
export type OperationTaskStatus = '待填写' | '已提交' | '已逾期';

export interface OperationTaskStatusConfig {
  type: 'warning' | 'success' | 'danger';
}

export const OPERATION_TASK_STATUS_CONFIG: Record<OperationTaskStatus, OperationTaskStatusConfig> = {
  待填写: { type: 'warning' },
  已提交: { type: 'success' },
  已逾期: { type: 'danger' },
};

export const OPERATION_TASK_STATUS_OPTIONS: { label: string; value: OperationTaskStatus }[] = [
  { label: '待填写', value: '待填写' },
  { label: '已提交', value: '已提交' },
  { label: '已逾期', value: '已逾期' },
];

// ─────────────────────────────────────────────
// 表单字段配置
// ─────────────────────────────────────────────
export interface OperationFormField {
  field_key: string;
  name: string;
  type: OperationFieldType;
  required: boolean;
  placeholder?: string;
  default_value?: string | number;
  unit?: string;
  options?: string[];
}

// ─────────────────────────────────────────────
// 截止时间配置
// ─────────────────────────────────────────────
export interface OperationDeadlineConfig {
  /** 每日：HH:mm；每周：周几+HH:mm；每月：几号+HH:mm；单次：完整日期时间 */
  day_of_week?: number;
  day_of_month?: number;
  time: string;
  deadline_date?: string;
}

// ─────────────────────────────────────────────
// 表单列表项（管理员视角）
// ─────────────────────────────────────────────
export interface OperationFormListItem {
  id: number;
  form_name: string;
  fill_cycle: OperationFillCycle;
  target_member_count: number;
  submit_stats: string;
  submit_rate: number;
  status: OperationFormStatus;
  created_at: string;
}

// ─────────────────────────────────────────────
// 创建/编辑运营表单
// ─────────────────────────────────────────────
export interface OperationForm {
  form_name: string;
  description: string;
  fill_cycle: OperationFillCycle | '';
  deadline_config: OperationDeadlineConfig;
  target_members: string[];
  fields: OperationFormField[];
}

// ─────────────────────────────────────────────
// 提交记录列表项（管理员数据查看）
// ─────────────────────────────────────────────
export interface OperationRecordListItem {
  id: number;
  period_label: string;
  store_name: string;
  reporter_name: string;
  field_values: Record<string, string | number | string[]>;
  submitted_at: string;
  status: OperationRecordStatus;
}

// ─────────────────────────────────────────────
// 填写/提交表单
// ─────────────────────────────────────────────
export interface OperationRecordForm {
  form_id: number;
  field_values: Record<string, string | number | string[]>;
  draft: boolean;
}

// ─────────────────────────────────────────────
// 员工待填写任务项
// ─────────────────────────────────────────────
export interface OperationTaskItem {
  id: number;
  form_name: string;
  period_label: string;
  deadline: string;
  status: OperationTaskStatus;
}

// ─────────────────────────────────────────────
// 运营看板：统计汇总
// ─────────────────────────────────────────────
export interface OperationStatsSummary {
  /** 动态字段汇总，key 为 field_key + _total */
  [key: string]: number;
  report_submit_rate: number;
}

export interface OperationStatsTrendItem {
  date: string;
  [key: string]: string | number;
}

export interface OperationStatsCompareItem {
  name: string;
  [key: string]: string | number;
}

export interface OperationStatsSubmitRateItem {
  name: string;
  submitted: number;
  total: number;
  rate: number;
}

export interface OperationStatsResponse {
  summary: OperationStatsSummary;
  trend: OperationStatsTrendItem[];
  compare: OperationStatsCompareItem[];
  submit_rate: OperationStatsSubmitRateItem[];
}

// ─────────────────────────────────────────────
// 运营看板：筛选条件
// ─────────────────────────────────────────────
export type OperationStatsDimension = '按门店' | '按人员';

export interface OperationStatsFilter {
  form_id: number | '';
  dimension: OperationStatsDimension;
  start_date: string;
  end_date: string;
  store_id: string;
}
