// ─────────────────────────────────────────────────────────────
// 系统配置中心模块 — 类型定义
// ─────────────────────────────────────────────────────────────

// ═══════════════════════════════════════════════════════════
// Tab1：品牌个性化配置
// ═══════════════════════════════════════════════════════════

/** 区域状态 */
export type RegionStatus = '启用' | '禁用';

/** 区域信息 */
export interface Region {
  id: number;
  region_name: string;
  region_code: string;
  manager_name: string;
  status: RegionStatus;
  created_at: string;
  remark: string;
}

/** 新增/编辑区域表单 */
export interface RegionForm {
  region_name: string;
  region_code: string;
  manager_name: string;
  remark: string;
}

/** 门店类型 */
export type StoreType = '直营' | '加盟' | '旗舰店' | '社区店';
export const STORE_TYPE_OPTIONS: { label: string; value: StoreType }[] = [
  { label: '直营', value: '直营' },
  { label: '加盟', value: '加盟' },
  { label: '旗舰店', value: '旗舰店' },
  { label: '社区店', value: '社区店' },
];

/** 门店状态 */
export type StoreStatus = '营业中' | '临时关闭' | '已关闭';
export const STORE_STATUS_OPTIONS: { label: string; value: StoreStatus }[] = [
  { label: '营业中', value: '营业中' },
  { label: '临时关闭', value: '临时关闭' },
  { label: '已关闭', value: '已关闭' },
];

/** 门店信息（门店与区域为多对多关系） */
export interface Store {
  id: number;
  store_name: string;
  store_type: StoreType;
  regions: Region[];
  address: string;
  manager_name: string;
  open_date: string;
  status: StoreStatus;
}

/** 新增/编辑门店表单 */
export interface StoreForm {
  store_name: string;
  store_type: StoreType | '';
  region_ids: number[];
  address: string;
  manager_name: string;
  open_date: string;
}

/** 人员角色 */
export type UserRole = '超级管理员' | '区域经理' | '店长' | '销售顾问';
export const USER_ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: '超级管理员', value: '超级管理员' },
  { label: '区域经理', value: '区域经理' },
  { label: '店长', value: '店长' },
  { label: '销售顾问', value: '销售顾问' },
];

/** 人员状态 */
export type UserStatus = '在职' | '离职';

/** 人员信息 */
export interface StaffUser {
  id: number;
  name: string;
  phone: string;
  role: UserRole;
  store_or_region_name: string;
  status: UserStatus;
  created_at: string;
}

/** 新增人员表单 */
export interface StaffForm {
  name: string;
  phone: string;
  role: UserRole | '';
  store_ids: number[];
  region_ids: number[];
  initial_password: string;
}

/** 品牌基础信息 */
export interface BrandInfo {
  brand_name: string;
  brand_logo: string;
  brand_website: string;
  contact_phone: string;
}

// ═══════════════════════════════════════════════════════════
// Tab2：字段基准库配置
// ═══════════════════════════════════════════════════════════

/** 字段库分类 */
export type FieldLibrary
  = 'customer_profile'
    | 'follow_record'
    | 'target_mgmt'
    | 'product_info'
    | 'order_mgmt';

export const FIELD_LIBRARY_OPTIONS: { label: string; value: FieldLibrary }[] = [
  { label: '客户画像字段库', value: 'customer_profile' },
  { label: '跟进记录字段库', value: 'follow_record' },
  { label: '目标管理字段库', value: 'target_mgmt' },
  { label: '产品信息字段库', value: 'product_info' },
  { label: '订单管理字段库', value: 'order_mgmt' },
];

/** 字段类型 */
export type FieldType
  = 'text'
    | 'textarea'
    | 'number'
    | 'select'
    | 'multi_select'
    | 'date'
    | 'datetime'
    | 'switch'
    | 'image'
    | 'file';

export const FIELD_TYPE_OPTIONS: { label: string; value: FieldType }[] = [
  { label: '文本', value: 'text' },
  { label: '多行文本', value: 'textarea' },
  { label: '数字', value: 'number' },
  { label: '单选下拉', value: 'select' },
  { label: '多选下拉', value: 'multi_select' },
  { label: '日期', value: 'date' },
  { label: '日期时间', value: 'datetime' },
  { label: '图片', value: 'image' },
  { label: '文件', value: 'file' },
];

export const FIELD_TYPE_LABEL: Record<FieldType, string> = {
  text: '文本',
  textarea: '多行文本',
  number: '数字',
  select: '单选下拉',
  multi_select: '多选下拉',
  date: '日期',
  datetime: '日期时间',
  switch: '开关',
  image: '图片',
  file: '文件',
};

/** 字段来源 */
export type FieldSource = 'system' | 'custom';

/** 字段配置项 */
export interface FieldConfig {
  id: number;
  display_name: string;
  field_key: string;
  field_type: FieldType;
  category: string;
  required: boolean;
  sort_order: number;
  enabled: boolean;
  source: FieldSource;
  show_in_filter?: boolean;
  options?: string[];
  description?: string;
}

/** 新增/编辑字段表单 */
export interface FieldForm {
  display_name: string;
  field_key: string;
  field_type: FieldType | '';
  required: boolean;
  show_in_filter: boolean;
  sort_order: number;
  description: string;
  options: string[];
}

// ═══════════════════════════════════════════════════════════
// Tab3：角色权限与人员管理
// ═══════════════════════════════════════════════════════════

/** 角色代码 */
export type RoleCode = 'super_admin' | 'region_manager' | 'store_manager' | 'sales' | string;

/** 权限类型 */
export type PermissionType = 'view' | 'create' | 'edit' | 'delete' | 'export';

export const PERMISSION_TYPES: { key: PermissionType; label: string }[] = [
  { key: 'view', label: '查看' },
  { key: 'create', label: '新增' },
  { key: 'edit', label: '编辑' },
  { key: 'delete', label: '删除' },
  { key: 'export', label: '导出' },
];

/** 数据范围 */
export type DataScope = '所在区域' | '所在门店' | '仅本人';
export const DATA_SCOPE_OPTIONS: { label: string; value: DataScope }[] = [
  { label: '所在区域', value: '所在区域' },
  { label: '所在门店', value: '所在门店' },
  { label: '仅本人', value: '仅本人' },
];

/** 功能模块权限行 */
export interface ModulePermission {
  module_key: string;
  module_name: string;
  parent_key?: string;
  permissions: Partial<Record<PermissionType, boolean>>;
}

/** 角色信息 */
export interface Role {
  id: number;
  role_name: string;
  role_code: RoleCode;
  description: string;
  is_system: boolean;
  data_scope: DataScope;
  module_permissions: ModulePermission[];
}

// ═══════════════════════════════════════════════════════════
// Tab4：审批流程配置
// ═══════════════════════════════════════════════════════════

/** 审批场景 */
export type ApprovalScene = 'discount_application';

export const APPROVAL_SCENE_LABELS: Record<ApprovalScene, string> = {
  discount_application: '特殊折扣申请',
};

export const APPROVAL_SCENE_DESC: Record<ApprovalScene, string> = {
  discount_application: '销售主动发起的额外折扣申请',
};

/** 审批级别 */
export type ApprovalLevel = 1 | 2;

/** 超时处理方式 */
export type TimeoutAction = 'auto_approve' | 'auto_reject' | 'wait';
export const TIMEOUT_ACTION_OPTIONS: { label: string; value: TimeoutAction }[] = [
  { label: '自动通过', value: 'auto_approve' },
  { label: '自动驳回', value: 'auto_reject' },
  { label: '继续等待', value: 'wait' },
];

/** 通知方式 */
export type NotifyMethod = 'system' | 'sms' | 'both';
export const NOTIFY_METHOD_OPTIONS: { label: string; value: NotifyMethod }[] = [
  { label: '系统内通知', value: 'system' },
  { label: '短信通知', value: 'sms' },
  { label: '系统 + 短信', value: 'both' },
];

/** 审批流程配置 */
export interface ApprovalFlow {
  scene: ApprovalScene;
  enabled: boolean;
  level: ApprovalLevel;
  approver_1_role: UserRole | '';
  approver_1_name: string;
  approver_2_role: UserRole | '';
  approver_2_name: string;
  timeout_hours: number;
  timeout_action: TimeoutAction;
  notify_method: NotifyMethod;
}

// ═══════════════════════════════════════════════════════════
// Tab5：产品库配置
// ═══════════════════════════════════════════════════════════

/** 产品品类节点 */
export interface ProductCategory {
  id: number;
  name: string;
  parent_id: number | null;
  enabled: boolean;
  /** 最低折扣阈值（仅一级品类），低于此折扣报价单自动触发审批 */
  min_discount?: number;
  children?: ProductCategory[];
}

/** 枚举类型 */
export type EnumType
  = 'customer_source'
    | 'follow_method'
    | 'loss_reason';

export const ENUM_TYPE_LABELS: Record<EnumType, string> = {
  customer_source: '客户来源枚举',
  follow_method: '跟进方式枚举',
  loss_reason: '客户流失原因枚举',
};

/** 枚举值条目 */
export interface EnumItem {
  id: number;
  label: string;
  value: string;
  enabled: boolean;
  sort_order: number;
}

/** 流失预警字段类型 */
export type WarningFieldType = EnumType | 'customer_status';

export const WARNING_FIELD_TYPE_LABELS: Record<WarningFieldType, string> = {
  customer_status: '客户状态',
  customer_source: '客户来源',
  follow_method: '跟进方式',
  loss_reason: '客户流失原因',
};

/** 客户状态枚举值（用于流失预警选择） */
export const CUSTOMER_STATUS_ENUM_ITEMS: EnumItem[] = [
  { id: 101, label: '潜客', value: 'lead', enabled: true, sort_order: 10 },
  { id: 102, label: '意向', value: 'intention', enabled: true, sort_order: 20 },
  { id: 103, label: '高意向', value: 'high_intention', enabled: true, sort_order: 30 },
  { id: 104, label: '已邀约', value: 'invited', enabled: true, sort_order: 40 },
  { id: 105, label: '已量尺', value: 'measured', enabled: true, sort_order: 50 },
  { id: 106, label: '已报价', value: 'quoted', enabled: true, sort_order: 60 },
  { id: 107, label: '已成交', value: 'closed', enabled: true, sort_order: 70 },
];

/** 流失预警天数配置 */
export interface LossWarningConfig {
  id: number;
  field_type: WarningFieldType;
  field_value: string;
  field_label: string;
  days: number;
}
