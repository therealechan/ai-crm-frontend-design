<script lang="ts" setup>
import type { CustomerStatus } from '@/types/customer';
import type { FollowRecordFormData } from '@/types/follow';
import dayjs from 'dayjs';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { FOLLOW_METHOD_OPTIONS } from '@/types/customer';
import { FOLLOW_STATUS_OPTIONS } from '@/types/follow';

const router = useRouter();
const route = useRoute();

/** 是否为编辑模式（路由名为 followEdit 时表示编辑） */
const isEditMode = computed(() => route.name === 'followEdit');
const recordId = route.params.id as string | undefined;

const customerId = route.query.customerId as string | undefined;
const customerName = (route.query.customerName as string | undefined) ?? '未知客户';

// ==================== 表单状态 ====================

const submitLoading = ref(false);
const aiAssistLoading = ref(false);

const form = reactive<FollowRecordFormData>({
  follow_time: dayjs().format('YYYY-MM-DDTHH:mm'),
  method: '',
  content: '',
  status_change_to: '' as CustomerStatus | '',
  next_follow_time: '',
  next_plan: '',
});

// ==================== 编辑模式：预填数据 ====================

onMounted(() => {
  if (!isEditMode.value) { return; }
  const stateRecord = history.state?.record;
  if (stateRecord) {
    form.follow_time = stateRecord.follow_time
      ? dayjs(stateRecord.follow_time).format('YYYY-MM-DDTHH:mm')
      : dayjs().format('YYYY-MM-DDTHH:mm');
    form.method = stateRecord.follow_method ?? '';
    form.content = stateRecord.follow_content ?? stateRecord.follow_summary ?? '';
    form.next_plan = stateRecord.next_plan ?? '';
    form.next_follow_time = stateRecord.next_follow_time ?? '';
    form.status_change_to = '';
  }
});

const errors = reactive<Partial<Record<keyof FollowRecordFormData, string>>>({});

// ==================== 表单校验 ====================

function validate(): boolean {
  let valid = true;
  if (!form.method) {
    errors.method = '请选择跟进方式';
    valid = false;
  } else {
    delete errors.method;
  }
  if (!form.content.trim()) {
    errors.content = '请填写跟进内容';
    valid = false;
  } else if (form.content.trim().length < 20) {
    errors.content = '跟进内容不少于20字';
    valid = false;
  } else {
    delete errors.content;
  }
  return valid;
}

// ==================== 提交 ====================

async function handleSubmit() {
  if (!validate()) { return; }
  submitLoading.value = true;
  await new Promise(r => setTimeout(r, 800));
  submitLoading.value = false;
  if (isEditMode.value && recordId) {
    router.push({ name: 'followDetail', params: { id: recordId } });
  } else {
    router.push({ name: 'customer', query: { tab: 'follow' } });
  }
}

// ==================== 调取话术 ====================

const showScriptPicker = ref(false);

function openScriptPicker() {
  showScriptPicker.value = true;
}

/** 用户在话术弹窗里点"使用此话术"后，把内容追加到跟进内容里 */
function handleScriptSelect(scriptContent: string) {
  const separator = form.content.trim() ? '\n\n---\n【参考话术】\n' : '';
  form.content += separator + scriptContent;
}

// ==================== AI 辅助填写 ====================

async function handleAIAssist() {
  if (!form.content.trim()) {
    errors.content = '请先输入跟进情况描述，AI 再帮您整理';
    return;
  }
  aiAssistLoading.value = true;
  await new Promise(r => setTimeout(r, 1500));
  form.content = `【跟进记录整理】\n跟进时间：${dayjs(form.follow_time).format('YYYY年MM月DD日 HH:mm')}\n跟进方式：${form.method || '未指定'}\n\n跟进情况：${form.content}\n\n关键信息：客户态度积极，有明确意向，建议尽快推进下一步动作。`;
  aiAssistLoading.value = false;
}
</script>

<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <!-- 页头导航 -->
    <CustomerPageNav
      :crumbs="[
        { label: '客户管理', onClick: () => router.push({ name: 'customer', query: { tab: 'follow' } }) },
        ...(isEditMode && recordId ? [{ label: `跟进记录 #${recordId}`, onClick: () => router.push({ name: 'followDetail', params: { id: recordId } }) }] : []),
      ]"
      :current="isEditMode ? '编辑跟进记录' : '新增跟进记录'"
      :title="isEditMode ? `编辑跟进记录 #${recordId}` : `新增跟进记录 — ${customerName}`"
      :subtitle="isEditMode ? '修改跟进内容后点击「保存修改」即可更新记录' : '填写本次跟进情况，记录越详细，AI 下次给出的建议越精准'"
      @back="isEditMode && recordId ? router.push({ name: 'followDetail', params: { id: recordId } }) : router.push({ name: 'customer', query: { tab: 'follow' } })"
    >
      <template #actions>
        <UiAppButton
          variant="default"
          @click="isEditMode && recordId ? router.push({ name: 'followDetail', params: { id: recordId } }) : router.push({ name: 'customer', query: { tab: 'follow' } })"
        >
          取消
        </UiAppButton>
        <UiAppButton variant="primary" :loading="submitLoading" @click="handleSubmit">
          <i class="fa fa-check mr-1.5"></i>
          {{ isEditMode ? '保存修改' : '保存跟进记录' }}
        </UiAppButton>
      </template>
    </CustomerPageNav>

    <!-- 关联客户提示条（仅新增模式显示） -->
    <div
      v-if="!isEditMode && customerId"
      class="mb-5 bg-primary/5 border border-primary/15 rounded-xl px-4 py-3 flex items-center gap-2 text-sm"
    >
      <i class="fa fa-user-o text-primary text-base"></i>
      <span class="text-gray-500">当前正在为客户</span>
      <button
        class="font-semibold text-primary hover:underline cursor-pointer"
        @click="router.push({ name: 'customerDetail', params: { id: customerId } })"
      >
        {{ customerName }}
      </button>
      <span class="text-gray-500">添加跟进记录，提交后将同步更新客户档案。</span>
    </div>

    <!-- 表单主体 -->
    <div class="space-y-5">
      <!-- 第一区：跟进基本信息 -->
      <CustomerSectionCard title="跟进基本信息" color="primary">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
          <!-- 跟进时间 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              跟进时间 <span class="text-danger">*</span>
            </label>
            <input
              v-model="form.follow_time"
              type="datetime-local"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white"
            />
          </div>

          <!-- 跟进方式 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              跟进方式 <span class="text-danger">*</span>
            </label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="opt in FOLLOW_METHOD_OPTIONS"
                :key="opt.value"
                class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer"
                :class="[
                  form.method === opt.value
                    ? 'bg-primary border-primary text-white shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-primary hover:text-primary',
                ]"
                @click="form.method = opt.value"
              >
                {{ opt.label }}
              </button>
            </div>
            <p v-if="errors.method" class="mt-1.5 text-xs text-danger">
              {{ errors.method }}
            </p>
          </div>
        </div>
      </CustomerSectionCard>

      <!-- 第二区：跟进内容 -->
      <CustomerSectionCard title="跟进内容" color="success">
        <template #header-right>
          <div class="flex items-center gap-3">
            <!-- 调取话术按钮 -->
            <button
              class="inline-flex items-center gap-1.5 text-xs text-orange-500 hover:text-orange-400 transition-colors cursor-pointer border border-orange-200 bg-orange-50 hover:bg-orange-100 px-2.5 py-1 rounded-lg"
              @click="openScriptPicker"
            >
              <i class="fa fa-comment-o"></i>
              调取话术
            </button>

            <button
              class="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors cursor-pointer disabled:opacity-50"
              :disabled="aiAssistLoading"
              @click="handleAIAssist"
            >
              <i class="fa fa-magic"></i>
              {{ aiAssistLoading ? 'AI 整理中...' : 'AI 辅助整理' }}
            </button>
          </div>
        </template>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">
            跟进内容 <span class="text-danger">*</span>
            <span class="font-normal text-gray-400 ml-1">（不少于20字，内容越详细 AI 分析越准确）</span>
          </label>
          <div class="relative">
            <textarea
              v-model="form.content"
              rows="7"
              placeholder="请填写本次跟进情况，例如：&#10;• 客户的反馈和态度如何&#10;• 沟通的核心内容（价格 / 方案 / 工期等）&#10;• 客户提出的问题或顾虑&#10;• 本次达成的共识或约定的行动"
              class="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none leading-relaxed"
              :class="[
                errors.content ? 'border-danger bg-danger/5' : 'border-gray-200',
              ]"
            ></textarea>
          </div>
          <div class="flex items-center justify-between mt-1.5">
            <p v-if="errors.content" class="text-xs text-danger">
              {{ errors.content }}
            </p>
            <span
              class="text-xs ml-auto"
              :class="form.content.length >= 20 ? 'text-success' : 'text-gray-300'"
            >
              {{ form.content.length }} / 20+ 字
            </span>
          </div>
        </div>

        <!-- AI 辅助加载提示 -->
        <div
          v-if="aiAssistLoading"
          class="mt-3 flex items-center gap-2 text-sm text-primary bg-primary/5 rounded-lg px-3 py-2"
        >
          <div class="size-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin flex-shrink-0"></div>
          AI 正在帮您整理跟进内容，请稍候...
        </div>
      </CustomerSectionCard>

      <!-- 第三区：跟进结果 -->
      <CustomerSectionCard title="跟进结果（可选）" color="warning">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-5">
          <!-- 更新客户状态 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              更新客户状态
            </label>
            <select
              v-model="form.status_change_to"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer bg-white"
            >
              <option value="">
                不更新（保持当前状态）
              </option>
              <option v-for="opt in FOLLOW_STATUS_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <p class="mt-1.5 text-xs text-gray-400">
              变更后客户管理模块同步更新。
            </p>
          </div>

          <!-- 下次跟进时间 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              下次跟进时间
            </label>
            <input
              v-model="form.next_follow_time"
              type="date"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white"
            />
            <p class="mt-1.5 text-xs text-gray-400">
              到期当天系统消息通知提醒。
            </p>
          </div>

          <!-- 下次跟进计划 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              下次跟进计划
            </label>
            <input
              v-model="form.next_plan"
              type="text"
              placeholder="例如：电话确认到店时间，发送报价单"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>
      </CustomerSectionCard>
    </div>

    <!-- 底部操作栏 -->
    <div class="mt-6 flex items-center justify-end gap-3">
      <UiAppButton
        variant="default"
        @click="isEditMode && recordId ? router.push({ name: 'followDetail', params: { id: recordId } }) : router.push({ name: 'customer', query: { tab: 'follow' } })"
      >
        取消
      </UiAppButton>
      <UiAppButton
        variant="default"
        :loading="aiAssistLoading"
        @click="handleAIAssist"
      >
        <i class="fa fa-magic mr-1.5"></i>
        AI 辅助填写
      </UiAppButton>
      <UiAppButton variant="primary" :loading="submitLoading" @click="handleSubmit">
        <i class="fa fa-check mr-1.5"></i>
        {{ isEditMode ? '保存修改' : '保存跟进记录' }}
      </UiAppButton>
    </div>
  </div>

  <!-- 话术选取弹窗 -->
  <KnowledgeScriptPickerModal
    v-model="showScriptPicker"
    :follow-method="form.method"
    @select="handleScriptSelect"
  />
</template>
