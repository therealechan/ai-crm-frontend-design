/**
 * 目标管理模块 — 类型定义
 */

// ─────────────────────────────────────────────
// 枚举：目标状态
// ─────────────────────────────────────────────
export type TargetStatus = '进行中' | '已完成' | '未完成' | '已逾期';

export interface TargetStatusConfig {
  type: 'primary' | 'success' | 'default' | 'danger';
}

export const TARGET_STATUS_CONFIG: Record<TargetStatus, TargetStatusConfig> = {
  进行中: { type: 'primary' },
  已完成: { type: 'success' },
  未完成: { type: 'default' },
  已逾期: { type: 'danger' },
};

export const TARGET_STATUS_OPTIONS: { label: string; value: TargetStatus }[] = [
  { label: '进行中', value: '进行中' },
  { label: '已完成', value: '已完成' },
  { label: '未完成', value: '未完成' },
  { label: '已逾期', value: '已逾期' },
];

// ─────────────────────────────────────────────
// 目标列表项
// ─────────────────────────────────────────────
export interface TargetListItem {
  id: number;
  target_name: string;
  target_value: number;
  achieved_value: number;
  achievement_rate: number;
  unit: string;
  target_scope: string;
  start_date: string;
  end_date: string;
  status: TargetStatus;
  description?: string;
  created_at: string;
  group_name?: string;
  template_name?: string;
}

// ─────────────────────────────────────────────
// 下发目标表单
// ─────────────────────────────────────────────
export interface TargetForm {
  target_name: string;
  start_date: string;
  end_date: string;
  target_value: number | '';
  unit: string;
  target_scope: string[];
  description: string;
}

// ─────────────────────────────────────────────
// 目标组列表项
// ─────────────────────────────────────────────
export interface TargetGroupListItem {
  id: number;
  group_name: string;
  target_count: number;
  period_range: string;
  creator: string;
  created_at: string;
}

// ─────────────────────────────────────────────
// 目标组表单
// ─────────────────────────────────────────────
export interface TargetGroupForm {
  group_name: string;
  description: string;
  period_start: string;
  period_end: string;
  target_ids: number[];
}

// ─────────────────────────────────────────────
// 目标模板字段
// ─────────────────────────────────────────────
export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'multi-select' | 'date' | 'date-range' | 'attachment';

export interface TargetTemplateField {
  field_name: string;
  field_type: FieldType;
  fill_role: 'admin' | 'employee';
  required: boolean;
  placeholder: string;
  default_value: string;
  unit: string;
}

// ─────────────────────────────────────────────
// 目标模板列表项
// ─────────────────────────────────────────────
export interface TargetTemplateListItem {
  id: number;
  template_name: string;
  field_count: number;
  created_at: string;
}

// ─────────────────────────────────────────────
// 批量下发目标项
// ─────────────────────────────────────────────
export interface BatchTargetItem {
  member_id: string;
  member_name: string;
  store_name: string;
  target_value: number | '';
  description: string;
}

// ─────────────────────────────────────────────
// 目标详情统计
// ─────────────────────────────────────────────
export interface TargetDetailStats {
  total_target_value: number;
  total_achieved_value: number;
  overall_rate: number;
  completed_count: number;
  total_count: number;
}

// ─────────────────────────────────────────────
// 目标成员明细
// ─────────────────────────────────────────────
export interface TargetMemberDetail {
  id: number;
  member_name: string;
  store_name: string;
  target_value: number;
  achieved_value: number;
  achievement_rate: number;
  status: TargetStatus;
  employee_fields: Record<string, string>;
}
