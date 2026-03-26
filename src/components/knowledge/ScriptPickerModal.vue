<script lang="ts" setup>
/**
 * 话术选取弹窗
 * 在客户跟进记录页面中，销售可以直接从话术库里选一条插入到跟进内容里。
 * 按当前跟进方式（微信/电话/到店）自动预筛，省去自己手动查找的步骤。
 */
import type { ScriptChannel, ScriptItem } from '@/types/knowledge';
import { computed, ref, watch } from 'vue';
import { SCRIPT_CHANNEL_OPTIONS } from '@/types/knowledge';

// ── Props & Emits ──────────────────────────────────────────
const props = defineProps<{
  modelValue: boolean;
  /** 当前跟进方式，用来预筛话术（如"微信"、"电话"、"到店"） */
  followMethod?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  /** 用户选中某条话术后，把完整话术正文抛出去 */
  'select': [content: string];
}>();

function close() {
  emit('update:modelValue', false);
}

// ── 将跟进方式映射成话术渠道 ───────────────────────────────
// 跟进方式的值（如"wechat"、"phone"）需要映射到话术库里的中文渠道名
const METHOD_TO_CHANNEL: Record<string, ScriptChannel> = {
  wechat: '微信',
  微信: '微信',
  phone: '电话',
  电话: '电话',
  visit: '到店',
  到店: '到店',
  门店: '到店',
};

// ── 搜索和筛选状态 ─────────────────────────────────────────
const searchKeyword = ref('');
const selectedChannel = ref<ScriptChannel | ''>('');

// 当弹窗打开时，自动根据跟进方式预选渠道
watch(() => props.modelValue, (val) => {
  if (val) {
    searchKeyword.value = '';
    const mapped = props.followMethod ? (METHOD_TO_CHANNEL[props.followMethod] ?? '') : '';
    selectedChannel.value = mapped;
  }
});

// ── 话术数据（与 ScriptsTab 相同的数据源，实际应从 API/Store 获取） ──
const allScripts: ScriptItem[] = [
  {
    id: 1,
    title: '高意向客户邀约到店话术',
    category: '邀约到店',
    category_id: 11,
    scene: '邀约到店 · 初次邀约',
    channels: ['微信', '电话'],
    customer_statuses: ['意向客户'],
    summary: '您好[客户姓名]，我是[门店名称]的[销售姓名]...',
    content: '[客户姓名]您好，我是[门店名称]的专属顾问[销售姓名]，上次您来店参观对我们的全屋定制很感兴趣！\n\n我们本周刚到了几套新样品，正好有您之前看中的那个风格，想邀请您这周末来店里看看，顺便我们可以根据您家的户型给您做一个免费的设计方案，大概花您半小时时间，您看[时间1]或者[时间2]哪个方便？',
    key_points: '1. 先提起上次的接触点\n2. 给出两个具体时间选项\n3. 强调"免费"和"半小时"降低门槛',
    creator: '张店长',
    use_count: 86,

    ai_training: true,
    created_at: '2026-01-10',
    updated_at: '2026-02-20',
  },
  {
    id: 2,
    title: '价格异议处理标准话术',
    category: '报价谈判',
    category_id: 12,
    scene: '报价谈判 · 价格异议处理',
    channels: ['到店', '电话'],
    customer_statuses: ['已报价'],
    summary: '我非常理解您对价格的关注...',
    content: '[客户姓名]，您说的我完全理解，现在装修大家都很在意预算，这很正常！\n\n不过我想帮您算一笔账——我们的产品用的是[核心材料]，保用[年限]年。如果按年均使用成本来算，其实每天不到[金额]元。而且我们有[具体服务承诺]，很多客户用了之后都说很值。\n\n您觉得这样对比来看，我们的价格是不是还挺合理的？如果预算确实有压力，我可以帮您看看有没有适合您需求又稍微调整一下配置的方案。',
    key_points: '1. 先共情，不要直接反驳\n2. 用"算账"方式转换价格认知\n3. 最后给出退路，不让客户觉得被逼',
    creator: '王经理',
    use_count: 124,

    ai_training: true,
    created_at: '2026-01-15',
    updated_at: '2026-02-18',
  },
  {
    id: 3,
    title: '微信添加后破冰开场话术',
    category: '初次接触',
    category_id: 10,
    scene: '初次接触 · 微信添加后首次沟通',
    channels: ['微信'],
    customer_statuses: ['潜在客户', '意向客户'],
    summary: '您好[客户姓名]，很高兴认识您！...',
    content: '[客户姓名]您好，很高兴认识您！我是[门店名称]的家居顾问[销售姓名] 😊\n\n我加您微信是想更方便地为您服务。请问您目前是在准备装修，还是只是先了解一下呢？\n\n不管哪种情况都没关系，我可以给您发一些我们最近的实景案例，您先看看有没有喜欢的风格～',
    key_points: '1. 发消息前先加一个表情，拉近距离\n2. 问题要给客户留退路\n3. 主动发案例，创造下次沟通机会',
    creator: '李顾问',
    use_count: 203,

    ai_training: true,
    created_at: '2026-01-08',
    updated_at: '2026-02-25',
  },
  {
    id: 4,
    title: '临门一脚成交话术（限时优惠）',
    category: '促单成交',
    category_id: 13,
    scene: '促单成交 · 节假日限时优惠',
    channels: ['到店', '微信', '电话'],
    customer_statuses: ['已报价', '意向客户'],
    summary: '[客户姓名]，我们这个月底活动马上结束了...',
    content: '[客户姓名]，有个好消息想第一时间告诉您！\n\n您之前看中的那套方案，现在参加我们的[活动名称]，可以直接优惠[金额/折扣]，比平时划算很多。活动[截止日期]就结束了，我刚帮您查了一下，您那个款式的[颜色/规格]还有库存。\n\n要不这两天您来店里，我把最终方案再跟您确认一下？定下来也能早点排上安装档期。',
    key_points: '1. "有个好消息"开场，营造惊喜\n2. 给截止时间制造紧迫感\n3. 提库存稀缺性加强促单力度',
    creator: '张店长',
    use_count: 67,

    ai_training: true,
    created_at: '2026-02-01',
    updated_at: '2026-03-01',
  },
  {
    id: 5,
    title: '安装完成满意度回访话术',
    category: '售后维护',
    category_id: 14,
    scene: '售后维护 · 安装完成回访',
    channels: ['电话', '微信'],
    customer_statuses: ['已成交'],
    summary: '[客户姓名]您好，您家里的产品已经安装好了...',
    content: '[客户姓名]您好，我是[门店名称]的[销售姓名]，打扰您一下！\n\n您家的产品已经安装完了，我特意来问问您用起来怎么样，有没有什么地方不满意或者需要调整的？\n\n（如果满意）太好了，您有朋友如果也有装修需求，欢迎把我推荐给他们，我会给您朋友一个专属优惠的 🙏\n\n（如果有问题）您说的问题我马上记下来，今天就跟进处理，保证让您满意！',
    key_points: '1. 先问满意度，表示真正关心\n2. 满意时自然引出转介绍\n3. 有问题时态度要积极，当天跟进',
    creator: '李顾问',
    use_count: 45,

    ai_training: false,
    created_at: '2026-02-10',
    updated_at: '2026-02-28',
  },
  {
    id: 6,
    title: '长期沉默客户激活话术',
    category: '流失挽回',
    category_id: 15,
    scene: '流失挽回 · 长期未响应客户激活',
    channels: ['微信', '电话'],
    customer_statuses: ['已流失', '潜在客户'],
    summary: '[客户姓名]好久不见！我是[门店名称]的[销售姓名]...',
    content: '[客户姓名]好久不见！我是[门店名称]的[销售姓名]，还记得我吗？😄\n\n最近我们出了几款新品，有个风格感觉特别适合您之前说想要的那种效果，忍不住想第一时间分享给您。[配图或样品图]\n\n您最近装修计划有更新吗？如果时机到了，欢迎随时来店里坐坐，给您看看新品，喝杯茶聊聊 ☕',
    key_points: '1. 用轻松语气破冰，不让客户感到被催\n2. 以"分享新品"为切入点\n3. 结尾邀约要轻松，给客户低压力的选择',
    creator: '王经理',
    use_count: 38,

    ai_training: true,
    created_at: '2026-02-05',
    updated_at: '2026-03-05',
  },
];

// ── 筛选后的话术列表 ──────────────────────────────────────
const filteredScripts = computed(() => {
  const kw = searchKeyword.value.toLowerCase();
  const ch = selectedChannel.value;
  return allScripts.filter((s) => {
    const matchCh = !ch || s.channels.includes(ch as ScriptChannel);
    const matchKw = !kw || s.title.toLowerCase().includes(kw) || s.content.toLowerCase().includes(kw);
    return matchCh && matchKw;
  });
});

// ── 选中预览 ──────────────────────────────────────────────
const previewScript = ref<ScriptItem | null>(null);

function selectForPreview(script: ScriptItem) {
  previewScript.value = script;
}

function useScript() {
  if (!previewScript.value) { return; }
  emit('select', previewScript.value.content);
  close();
}
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    title="调取话术"
    width="860px"
    @update:model-value="close"
  >
    <template #title>
      <div class="flex items-center gap-2">
        <i class="fa fa-comment-o text-primary"></i>
        <span>调取话术</span>
        <span class="text-sm font-normal text-gray-400 ml-1">选择一条话术插入到跟进内容中</span>
      </div>
    </template>

    <div class="flex gap-4" style="height: 480px;">
      <!-- 左侧：话术列表 -->
      <div class="w-80 flex flex-col gap-3 flex-shrink-0">
        <!-- 搜索 + 渠道筛选 -->
        <div class="space-y-2">
          <div class="relative">
            <i class="fa fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索话术..."
              class="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <!-- 渠道快捷筛选 -->
          <div class="flex gap-1.5 flex-wrap">
            <button
              class="px-2.5 py-1 rounded-full text-xs border transition-colors"
              :class="selectedChannel === ''
                ? 'bg-primary text-white border-primary'
                : 'border-gray-200 text-gray-500 hover:border-primary hover:text-primary'"
              @click="selectedChannel = ''"
            >
              全部
            </button>
            <button
              v-for="ch in SCRIPT_CHANNEL_OPTIONS"
              :key="ch.value"
              class="px-2.5 py-1 rounded-full text-xs border transition-colors"
              :class="selectedChannel === ch.value
                ? 'bg-primary text-white border-primary'
                : 'border-gray-200 text-gray-500 hover:border-primary hover:text-primary'"
              @click="selectedChannel = selectedChannel === ch.value ? '' : ch.value"
            >
              {{ ch.label }}
            </button>
          </div>
        </div>

        <!-- 话术列表 -->
        <div class="flex-1 overflow-y-auto space-y-1.5 pr-1">
          <div
            v-for="script in filteredScripts"
            :key="script.id"
            class="p-3 rounded-lg border cursor-pointer transition-all"
            :class="previewScript?.id === script.id
              ? 'border-primary bg-primary/5'
              : 'border-gray-100 hover:border-gray-300 bg-white'"
            @click="selectForPreview(script)"
          >
            <!-- 渠道标签 -->
            <div class="flex items-center gap-1 mb-1.5">
              <span
                v-for="ch in script.channels"
                :key="ch"
                class="text-xs px-1.5 py-0.5 rounded"
                :class="{
                  'bg-blue-50 text-blue-500': ch === '微信',
                  'bg-orange-50 text-orange-500': ch === '电话',
                  'bg-green-50 text-green-600': ch === '到店',
                  'bg-gray-100 text-gray-500': ch === '通用',
                }"
              >{{ ch }}</span>
            </div>
            <!-- 标题 -->
            <p class="text-sm font-medium text-gray-700 leading-tight mb-1">
              {{ script.title }}
            </p>
            <!-- 场景描述 -->
            <p class="text-xs text-gray-400 truncate">
              {{ script.scene }}
            </p>
          </div>

          <div v-if="filteredScripts.length === 0" class="py-8 text-center text-gray-400 text-sm">
            <i class="fa fa-search text-2xl mb-2 block text-gray-300"></i>
            没有找到相关话术
          </div>
        </div>
      </div>

      <!-- 分割线 -->
      <div class="w-px bg-gray-100 flex-shrink-0"></div>

      <!-- 右侧：话术预览 -->
      <div class="flex-1 flex flex-col gap-3 min-w-0">
        <!-- 未选中时的引导提示 -->
        <div
          v-if="!previewScript"
          class="flex-1 flex flex-col items-center justify-center text-gray-400"
        >
          <i class="fa fa-hand-o-left text-4xl mb-3 text-gray-200"></i>
          <p class="text-sm">
            从左侧选择一条话术查看详情
          </p>
          <p class="text-xs mt-1 text-gray-300">
            点击「使用此话术」即可插入到跟进内容
          </p>
        </div>

        <!-- 选中后的预览内容 -->
        <template v-else>
          <!-- 标题 + 元信息 -->
          <div class="pb-3 border-b border-gray-100">
            <h3 class="font-semibold text-gray-800 text-sm mb-2">
              {{ previewScript.title }}
            </h3>
            <div class="flex flex-wrap items-center gap-2 text-xs text-gray-400">
              <span><i class="fa fa-map-marker mr-1"></i>{{ previewScript.scene }}</span>
              <span><i class="fa fa-user mr-1"></i>{{ previewScript.creator }}</span>
              <span class="text-gray-400 ml-auto">{{ previewScript.use_count }}次使用</span>
            </div>
          </div>

          <!-- 话术正文 -->
          <div class="flex-1 overflow-y-auto">
            <p class="text-xs text-gray-400 mb-2">
              <i class="fa fa-comment-o mr-1"></i>话术正文
              <span class="ml-1 text-gray-300">（[客户姓名]等处替换为实际内容后发送）</span>
            </p>
            <div class="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {{ previewScript.content }}
            </div>

            <!-- 使用要点 -->
            <div v-if="previewScript.key_points" class="mt-3 bg-yellow-50 rounded-xl px-4 py-3 border-l-4 border-yellow-300">
              <p class="text-xs text-yellow-700 font-medium mb-1">
                <i class="fa fa-lightbulb-o mr-1"></i>使用要点
              </p>
              <p class="text-xs text-yellow-700 leading-relaxed whitespace-pre-line">
                {{ previewScript.key_points }}
              </p>
            </div>
          </div>

          <!-- 适用客户状态 -->
          <div v-if="previewScript.customer_statuses.length > 0" class="flex items-center gap-2">
            <span class="text-xs text-gray-400">适合状态：</span>
            <span
              v-for="s in previewScript.customer_statuses"
              :key="s"
              class="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full"
            >{{ s }}</span>
          </div>
        </template>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="close">
        取消
      </UiAppButton>
      <UiAppButton
        variant="primary"
        :disabled="!previewScript"
        @click="useScript"
      >
        <i class="fa fa-check mr-1.5"></i>
        使用此话术
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
