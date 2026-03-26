<script lang="ts" setup>
import type {
  ApprovalFlow,
  ApprovalScene,
  NotifyMethod,
  TimeoutAction,
  UserRole,
} from '@/types/config';
import { reactive, ref } from 'vue';
import {
  APPROVAL_SCENE_DESC,
  APPROVAL_SCENE_LABELS,
  NOTIFY_METHOD_OPTIONS,
  TIMEOUT_ACTION_OPTIONS,
  USER_ROLE_OPTIONS,
} from '@/types/config';

// ── 审批场景列表 ──────────────────────────────────────────
const scenes: ApprovalScene[] = ['discount_application'];

const flows = ref<ApprovalFlow[]>([
  {
    scene: 'discount_application',
    enabled: true,
    level: 2,
    approver_1_role: '店长',
    approver_1_name: '',
    approver_2_role: '区域经理',
    approver_2_name: '',
    timeout_hours: 48,
    timeout_action: 'wait',
    notify_method: 'system',
  },
]);

function getFlow(scene: ApprovalScene): ApprovalFlow {
  return flows.value.find(f => f.scene === scene)!;
}

// ── 配置弹窗 ──────────────────────────────────────────────
const configModal = ref(false);
const editingScene = ref<ApprovalScene | null>(null);
const editingFlow = reactive<Partial<ApprovalFlow>>({});

function openConfig(scene: ApprovalScene) {
  editingScene.value = scene;
  const flow = getFlow(scene);
  Object.assign(editingFlow, { ...flow });
  configModal.value = true;
}

function saveConfig() {
  if (!editingScene.value) { return; }
  const idx = flows.value.findIndex(f => f.scene === editingScene.value);
  if (idx !== -1) {
    Object.assign(flows.value[idx], { ...editingFlow });
  }
  configModal.value = false;
}

// ── 场景图标映射 ──────────────────────────────────────────
const sceneIcons: Record<ApprovalScene, string> = {
  discount_application: 'fa-tag',
};

const timeoutActionLabel: Record<TimeoutAction, string> = {
  auto_approve: '自动通过',
  auto_reject: '自动驳回',
  wait: '继续等待',
};

const notifyMethodLabel: Record<NotifyMethod, string> = {
  system: '系统内通知',
  sms: '短信通知',
  both: '系统 + 短信',
};
</script>

<template>
  <div class="space-y-6">
    <!-- 审批场景卡片列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="scene in scenes"
        :key="scene"
        class="bg-white rounded-xl shadow-sm p-5"
      >
        <div class="flex justify-between items-start mb-4">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center"
              :class="getFlow(scene).enabled ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-400'"
            >
              <i class="fa" :class="sceneIcons[scene]"></i>
            </div>
            <div>
              <h4 class="text-sm font-semibold text-gray-700">
                {{ APPROVAL_SCENE_LABELS[scene] }}
              </h4>
              <p class="text-xs text-gray-400 mt-0.5">
                {{ APPROVAL_SCENE_DESC[scene] }}
              </p>
            </div>
          </div>
          <!-- 启用/禁用开关 -->
          <button
            class="relative w-10 h-5 rounded-full transition-colors flex-shrink-0"
            :class="getFlow(scene).enabled ? 'bg-primary' : 'bg-gray-300'"
            @click="getFlow(scene).enabled = !getFlow(scene).enabled"
          >
            <span
              class="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
              :class="getFlow(scene).enabled ? 'translate-x-5' : 'translate-x-0.5'"
            ></span>
          </button>
        </div>

        <div v-if="getFlow(scene).enabled" class="space-y-2 text-xs text-gray-500">
          <div class="flex gap-4">
            <span class="text-gray-400">审批级别：</span>
            <span class="font-medium text-gray-600">{{ getFlow(scene).level === 1 ? '一级审批' : '二级审批' }}</span>
          </div>
          <div class="flex gap-4">
            <span class="text-gray-400">第一级审批人：</span>
            <span class="font-medium text-gray-600">{{ getFlow(scene).approver_1_role || '未设置' }}</span>
          </div>
          <div v-if="getFlow(scene).level === 2" class="flex gap-4">
            <span class="text-gray-400">第二级审批人：</span>
            <span class="font-medium text-gray-600">{{ getFlow(scene).approver_2_role || '未设置' }}</span>
          </div>
          <div class="flex gap-4">
            <span class="text-gray-400">超时处理：</span>
            <span class="font-medium text-gray-600">{{ getFlow(scene).timeout_hours }}小时后{{ timeoutActionLabel[getFlow(scene).timeout_action] }}</span>
          </div>
          <div class="flex gap-4">
            <span class="text-gray-400">通知方式：</span>
            <span class="font-medium text-gray-600">{{ notifyMethodLabel[getFlow(scene).notify_method] }}</span>
          </div>
        </div>
        <div v-else class="text-xs text-gray-400 italic">
          该审批场景已禁用，相关操作将直接通过
        </div>

        <div class="mt-4 pt-3 border-t border-gray-100">
          <button class="text-primary text-sm hover:underline" @click="openConfig(scene)">
            <i class="fa fa-cog mr-1"></i>配置审批流程
          </button>
        </div>
      </div>
    </div>

    <!-- ── 配置审批流程弹窗 ──────────────────────────────── -->
    <UiAppModal
      v-model="configModal"
      :title="`配置审批流程 — ${editingScene ? APPROVAL_SCENE_LABELS[editingScene] : ''}`"
      width="560px"
    >
      <div v-if="editingScene" class="space-y-5 p-1">
        <!-- 审批级别 -->
        <div>
          <label class="block text-sm text-gray-500 mb-2">审批级别</label>
          <div class="flex gap-3">
            <button
              class="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
              :class="editingFlow.level === 1 ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:bg-gray-50'"
              @click="editingFlow.level = 1"
            >
              一级审批（1个审批人）
            </button>
            <button
              class="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
              :class="editingFlow.level === 2 ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:bg-gray-50'"
              @click="editingFlow.level = 2"
            >
              二级审批（2个审批人依次）
            </button>
          </div>
        </div>

        <!-- 第一级审批人 -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-gray-500 mb-1">第一级审批人角色</label>
            <select
              v-model="editingFlow.approver_1_role"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              <option value="">
                请选择
              </option>
              <option v-for="opt in USER_ROLE_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">或指定具体人员</label>
            <input
              v-model="editingFlow.approver_1_name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="（可选）指定人员姓名"
            />
          </div>
        </div>

        <!-- 第二级审批人（二级审批时显示） -->
        <div v-if="editingFlow.level === 2" class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-gray-500 mb-1">第二级审批人角色</label>
            <select
              v-model="editingFlow.approver_2_role"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              <option value="">
                请选择
              </option>
              <option v-for="opt in USER_ROLE_OPTIONS" :key="opt.value" :value="(opt.value as UserRole)">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">或指定具体人员</label>
            <input
              v-model="editingFlow.approver_2_name"
              type="text"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="（可选）指定人员姓名"
            />
          </div>
        </div>

        <!-- 超时配置 -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-gray-500 mb-1">审批超时时间（小时）</label>
            <input
              v-model.number="editingFlow.timeout_hours"
              type="number"
              min="1"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-500 mb-1">超时自动处理</label>
            <select
              v-model="editingFlow.timeout_action"
              class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              <option v-for="opt in TIMEOUT_ACTION_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>

        <!-- 通知方式 -->
        <div>
          <label class="block text-sm text-gray-500 mb-1">通知方式</label>
          <select
            v-model="editingFlow.notify_method"
            class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option v-for="opt in NOTIFY_METHOD_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>
      </div>
      <template #footer>
        <UiAppButton variant="default" size="sm" @click="configModal = false">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" size="sm" @click="saveConfig">
          保存配置
        </UiAppButton>
      </template>
    </UiAppModal>
  </div>
</template>
