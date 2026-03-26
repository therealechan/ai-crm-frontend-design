/**
 * 客户状态有限状态机（State Machine）
 *
 * 核心思路：就像棋盘游戏，每个棋子（客户）只能按规定路线移动（状态流转），
 * 不能随意跳格，也不能走回头路（已成交保护）。
 *
 * 覆盖能力：
 * - 状态流转合法性校验
 * - 角色权限校验
 * - 升级 / 降级判断
 * - 降级是否需要填写原因
 * - 跟进内容自动识别 → 建议状态升级
 */

import type { CustomerStatus, FollowMethod } from '@/types/customer';

// ==================== 角色类型 ====================

/** 系统角色枚举 */
export type UserRole = '超级管理员' | '区域经理' | '店长' | '销售顾问';

// ==================== 状态顺序（销售漏斗方向） ====================

/**
 * 状态在销售漏斗中的顺序。
 * 注意：「已流失」不在此顺序内，它是侧路分支。
 */
export const STATUS_ORDER: CustomerStatus[] = [
  '潜客',
  '意向',
  '高意向',
  '已邀约',
  '已量尺',
  '已报价',
  '已成交',
];

// ==================== 状态流转矩阵 ====================

/**
 * 每个状态允许流转到的目标状态列表。
 *
 * 规则说明：
 * - 潜客～已报价：可以向前升级（跳级也允许）、向后降级（需填原因）、标记流失
 * - 已成交：销售顾问不可操作（见 canChangeStatus），店长及以上强制填原因
 * - 已流失：只能恢复为「潜客」或「意向」（重新激活）
 */
export const STATUS_TRANSITIONS: Record<CustomerStatus, CustomerStatus[]> = {
  潜客: ['意向', '高意向', '已邀约', '已量尺', '已报价', '已成交', '已流失'],
  意向: ['潜客', '高意向', '已邀约', '已量尺', '已报价', '已成交', '已流失'],
  高意向: ['潜客', '意向', '已邀约', '已量尺', '已报价', '已成交', '已流失'],
  已邀约: ['潜客', '意向', '高意向', '已量尺', '已报价', '已成交', '已流失'],
  已量尺: ['潜客', '意向', '高意向', '已邀约', '已报价', '已成交', '已流失'],
  已报价: ['潜客', '意向', '高意向', '已邀约', '已量尺', '已成交', '已流失'],
  已成交: [], // 由 canChangeStatus 根据角色决定是否允许，此处预留空数组
  已流失: ['潜客', '意向'], // 流失恢复：只能重新激活为潜客或意向
};

// ==================== 核心校验函数 ====================

/**
 * 判断某次状态变更是否允许执行。
 *
 * @param from - 当前状态
 * @param to - 目标状态
 * @param role - 操作人角色
 * @returns { allowed: boolean; reason?: string }
 *
 * 类比：就像公司审批，普通员工申请不了 CEO 才能批的事项。
 */
export function canChangeStatus(
  from: CustomerStatus,
  to: CustomerStatus,
  role: UserRole,
): { allowed: boolean; message?: string } {
  if (from === to) {
    return { allowed: false, message: '目标状态与当前状态相同' };
  }

  // 「已成交」回退：销售顾问无权限
  if (from === '已成交') {
    if (role === '销售顾问') {
      return {
        allowed: false,
        message: '已成交客户的状态回退需由店长或以上角色操作。',
      };
    }
    return { allowed: true };
  }

  const allowed = STATUS_TRANSITIONS[from]?.includes(to) ?? false;
  if (!allowed) {
    return { allowed: false, message: `不支持从「${from}」直接变更为「${to}」` };
  }

  return { allowed: true };
}

/**
 * 判断是否为状态降级（向漏斗前方退回）。
 * 降级时必须提示用户填写原因。
 *
 * 例如：高意向 → 意向，属于降级；潜客 → 已成交，属于升级。
 */
export function isDowngrade(from: CustomerStatus, to: CustomerStatus): boolean {
  const fromIdx = STATUS_ORDER.indexOf(from);
  const toIdx = STATUS_ORDER.indexOf(to);
  // 若其中一个不在顺序表内（如「已流失」），则不属于标准升降级
  if (fromIdx === -1 || toIdx === -1) { return false; }
  return toIdx < fromIdx;
}

/**
 * 判断此次状态变更是否需要强制填写原因。
 * 规则：降级 或 从「已成交」回退，必须填写原因。
 */
export function isReasonRequired(from: CustomerStatus, to: CustomerStatus): boolean {
  return isDowngrade(from, to) || from === '已成交';
}

/**
 * 获取某个角色在当前状态下，可以选择的所有合法目标状态。
 * 用于在 UI 下拉选项中过滤掉非法选项。
 *
 * @param currentStatus - 客户当前状态
 * @param role - 操作人角色
 */
export function getAllowedTargetStatuses(
  currentStatus: CustomerStatus,
  role: UserRole,
): CustomerStatus[] {
  // 销售顾问无权操作「已成交」的状态回退
  if (currentStatus === '已成交' && role === '销售顾问') {
    return [];
  }

  // 已成交：店长及以上可以回退到任意状态（除自身）
  if (currentStatus === '已成交') {
    return STATUS_ORDER.filter(s => s !== '已成交').concat(['已流失']);
  }

  return STATUS_TRANSITIONS[currentStatus] ?? [];
}

// ==================== 自动触发状态建议 ====================

/** 自动触发建议的结构 */
export interface StatusAutoSuggestion {
  /** 建议变更到的目标状态 */
  suggestedStatus: CustomerStatus;
  /** 展示给销售的提示语 */
  message: string;
  /**
   * 是否自动应用（无需确认）。
   * true = 系统直接修改；false = 弹窗提示，由销售确认。
   * 目前只有「创建订单/合同」才自动应用。
   */
  autoApply: boolean;
}

/**
 * 根据跟进方式 + 跟进内容关键词，自动识别是否需要建议状态升级。
 *
 * 类比：就像微信自动回复，当检测到关键词「量房」，就弹出一个提示框说
 * "我们检测到你上门量了房，要不要把客户状态升级到「已量尺」？"
 *
 * @param method - 跟进方式
 * @param content - 跟进内容文字
 * @param currentStatus - 客户当前状态
 */
export function getAutoStatusSuggestion(
  method: FollowMethod | '',
  content: string,
  currentStatus: CustomerStatus,
): StatusAutoSuggestion | null {
  const lowerContent = content.toLowerCase();

  // 量房/量尺检测 → 建议「已量尺」
  const isAlreadyMeasured = ['已量尺', '已报价', '已成交'].includes(currentStatus);
  if (
    !isAlreadyMeasured
    && (
      method === '上门拜访'
      || lowerContent.includes('量房')
      || lowerContent.includes('量尺')
      || lowerContent.includes('上门测量')
      || lowerContent.includes('测量了')
    )
  ) {
    return {
      suggestedStatus: '已量尺',
      message: '检测到本次跟进包含量房/量尺内容，是否同步将客户状态升级为「已量尺」？',
      autoApply: false,
    };
  }

  // 邀约/预约到店检测 → 建议「已邀约」
  const isAlreadyInvited = ['已邀约', '已量尺', '已报价', '已成交'].includes(currentStatus);
  if (
    !isAlreadyInvited
    && (
      lowerContent.includes('邀约')
      || lowerContent.includes('预约到店')
      || lowerContent.includes('约好了')
      || lowerContent.includes('约定到店')
      || lowerContent.includes('周末来')
      || lowerContent.includes('下周来')
    )
  ) {
    return {
      suggestedStatus: '已邀约',
      message: '检测到本次跟进包含邀约到店内容，是否同步将客户状态升级为「已邀约」？',
      autoApply: false,
    };
  }

  return null;
}

// ==================== 触发类型（用于日志记录） ====================

/** 状态变更的触发来源 */
export type StatusChangeTriggerType = '手动修改' | '系统自动触发' | '跟进记录联动';
