<script lang="ts" setup>
/**
 * AI 跟进建议弹窗
 * 针对指定客户，调用 AI 接口生成个性化的跟进分析、推荐话术及建议跟进方式。
 *
 * 用法示例：
 * <FollowAISuggestionModal
 *   v-model="showAIModal"
 *   :customer-id="selectedCustomer.id"
 *   :customer-name="selectedCustomer.customer_name"
 *   @go-create="handleGoCreate"
 * />
 *
 * 事件说明：
 *   go-create — 用户点击「立即记录跟进」时触发，父组件负责跳转到新增跟进页
 */
import type { AISuggestion } from '@/types/follow';
import { ref, watch } from 'vue';

const props = defineProps<{
  /** 控制弹窗显示/隐藏（配合 v-model 使用） */
  modelValue: boolean;
  /** 目标客户 ID */
  customerId: number;
  /** 目标客户姓名（用于弹窗标题） */
  customerName: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  /** 用户点击「立即记录跟进」后触发 */
  'goCreate': [];
}>();

// ==================== 内部状态 ====================

const aiLoading = ref(false);
const aiSuggestion = ref<AISuggestion | null>(null);
const copiedIndex = ref<number | null>(null);

// 模拟 AI 返回数据（后端联调时替换为真实接口）
const mockSuggestion: Omit<AISuggestion, 'customer_id' | 'customer_name'> = {
  profile_summary: '崂山花园 120㎡ 水电完工 预算20-25万',
  last_follow_summary: '5天前（微信沟通）— 发送同户型案例，客户反馈满意',
  analysis:
    '该客户处于"高意向"状态，装修进度水电完工，距进入下一阶段（泥瓦）约2-4周，是推动邀约到店的最佳时机。上次发送案例客户反馈满意，可趁热打铁邀约到店体验展厅。结合客户偏好现代简约风格，建议主推品牌主打系列，强调工艺和品质优势。',
  scripts: [
    {
      title: '邀约到店',
      content:
        '李姐您好，我是XXX家装的小明！上次给您发的那几个案例，您反馈比较满意，我们店里最近刚来了一批新品展示，跟您家户型特别搭。本周六或日您方便来店里实地感受一下吗？我可以请我们首席设计师专门为您做一对一方案讲解，大概1-2小时。',
    },
    {
      title: '发送追加案例',
      content:
        '李姐，再给您看几个跟您家户型和面积差不多的案例，都是今年刚完工的，业主反馈特别好。您有没有特别喜欢的风格方向？我让设计师按您的喜好做个初步参考方案，供您参考。',
    },
    {
      title: '节点提醒',
      content:
        '李姐您好，我是小明！想跟您说一下，按照您家水电完工的进度，再有2-3周就该进入泥瓦阶段了，这时候确定主材方案会比较从容。建议最近抽空来店里看一下，我帮您把方案和预算都对一下，省得后面赶时间。',
    },
  ],
  suggested_method: '微信 + 电话',
  suggested_time: '今天下午或明天上午',
};

// ==================== 监听开关，触发 AI 请求 ====================

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      aiLoading.value = true;
      aiSuggestion.value = null;
      copiedIndex.value = null;

      // 模拟接口延迟，联调时替换为 alova 请求
      setTimeout(() => {
        aiLoading.value = false;
        aiSuggestion.value = {
          ...mockSuggestion,
          customer_id: props.customerId,
          customer_name: props.customerName,
        };
      }, 1200);
    }
  },
);

// ==================== 操作 ====================

function close() {
  emit('update:modelValue', false);
}

async function copyScript(content: string, index: number) {
  try {
    await navigator.clipboard.writeText(content);
    copiedIndex.value = index;
    setTimeout(() => { copiedIndex.value = null; }, 2000);
  } catch {
    // 降级：浏览器不支持剪贴板 API 时静默失败
  }
}

function handleGoCreate() {
  close();
  emit('goCreate');
}
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    :title="aiSuggestion ? `AI 跟进建议 — ${aiSuggestion.customer_name}` : 'AI 跟进建议'"
    width="600px"
    :hide-footer="true"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <!-- 加载状态 -->
    <div v-if="aiLoading" class="py-12 flex flex-col items-center gap-3 text-gray-400">
      <div class="size-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin"></div>
      <p class="text-sm">
        AI 正在分析客户信息，生成跟进建议...
      </p>
    </div>

    <!-- 建议内容 -->
    <div v-else-if="aiSuggestion" class="space-y-4">
      <!-- 客户画像摘要 -->
      <div class="bg-gray-50 rounded-xl p-4">
        <p class="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
          客户画像摘要
        </p>
        <p class="text-sm font-semibold text-gray-700 mb-1">
          {{ aiSuggestion.profile_summary }}
        </p>
        <p class="text-xs text-gray-400">
          上次跟进：{{ aiSuggestion.last_follow_summary }}
        </p>
      </div>

      <!-- AI 分析 -->
      <div class="border border-primary/20 bg-primary/5 rounded-xl p-4">
        <p class="text-xs font-medium text-primary mb-2 flex items-center gap-1.5">
          <i class="fa fa-bar-chart"></i>
          AI 分析
        </p>
        <p class="text-sm text-gray-600 leading-relaxed">
          {{ aiSuggestion.analysis }}
        </p>
      </div>

      <!-- 推荐话术 -->
      <div>
        <p class="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1.5">
          <i class="fa fa-comments text-primary"></i>
          推荐话术（可选其一）
        </p>
        <div class="space-y-2">
          <div
            v-for="(script, idx) in aiSuggestion.scripts"
            :key="idx"
            class="border border-gray-200 rounded-xl p-3 hover:border-primary/30 transition-colors"
          >
            <div class="flex items-start justify-between gap-3 mb-2">
              <span class="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                {{ script.title }}
              </span>
              <button
                class="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer"
                :class="copiedIndex === idx
                  ? 'border-success text-success bg-success/5'
                  : 'border-gray-200 text-gray-500 hover:border-primary hover:text-primary'"
                @click="copyScript(script.content, idx)"
              >
                <i :class="copiedIndex === idx ? 'fa fa-check' : 'fa fa-copy'"></i>
                {{ copiedIndex === idx ? '已复制' : '复制' }}
              </button>
            </div>
            <p class="text-sm text-gray-600 leading-relaxed">
              {{ script.content }}
            </p>
          </div>
        </div>
      </div>

      <!-- 建议跟进方式 & 时间 -->
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-gray-50 rounded-xl p-3">
          <p class="text-xs text-gray-400 mb-1 flex items-center gap-1">
            <i class="fa fa-mobile text-primary"></i>
            建议跟进方式
          </p>
          <p class="text-sm font-medium text-gray-700">
            {{ aiSuggestion.suggested_method }}
          </p>
        </div>
        <div class="bg-gray-50 rounded-xl p-3">
          <p class="text-xs text-gray-400 mb-1 flex items-center gap-1">
            <i class="fa fa-calendar text-primary"></i>
            建议跟进时间
          </p>
          <p class="text-sm font-medium text-gray-700">
            {{ aiSuggestion.suggested_time }}
          </p>
        </div>
      </div>

      <!-- 底部操作 -->
      <div class="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
        <UiAppButton variant="default" @click="close">
          关闭
        </UiAppButton>
        <UiAppButton variant="success" @click="handleGoCreate">
          <i class="fa fa-pencil mr-1.5"></i>
          立即记录跟进
        </UiAppButton>
      </div>
    </div>
  </UiAppModal>
</template>
