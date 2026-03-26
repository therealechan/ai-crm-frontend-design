<script lang="ts" setup>
import { ref } from 'vue';

/**
 * 跟进记录时间轴组件
 * 用于"客户详情"页面中展示完整的跟进历史记录
 * 按时间倒序展示，最新的记录在最上面
 *
 * 根据 PRD-02 规格，每条跟进记录包含：
 * - 跟进时间、跟进人、跟进方式、跟进内容摘要
 * - 超过一定字数时折叠，点击「展开」查看完整内容
 *
 * 用法示例：
 * <Timeline :records="followRecords" />
 */

export interface TimelineRecord {
  /** 唯一标识 */
  id: string | number;
  /** 跟进时间（格式：YYYY-MM-DD HH:mm） */
  time: string;
  /** 跟进人姓名 */
  person: string;
  /** 跟进方式（电话/微信/到店沟通/上门拜访/短信/其他） */
  method: string;
  /** 跟进内容（完整版） */
  content: string;
  /** 客户状态变更（可选，如：意向 → 高意向） */
  statusChange?: {
    from: string;
    to: string;
  };
  /** 下次跟进计划（可选） */
  nextPlan?: string;
  /** 下次跟进时间（可选） */
  nextFollowTime?: string;
}

interface Props {
  records: TimelineRecord[];
  /** 内容折叠阈值（超过该字数时折叠，默认 80 字） */
  foldAt?: number;
}

const props = withDefaults(defineProps<Props>(), {
  foldAt: 80,
});

/** 跟进方式对应的图标背景色 */
function getMethodColor(method: string): string {
  const map: Record<string, string> = {
    电话: 'bg-primary/10 text-primary',
    微信: 'bg-success/10 text-success',
    到店沟通: 'bg-warning/10 text-warning',
    上门拜访: 'bg-purple/10 text-purple',
    短信: 'bg-gray-100 text-gray-500',
    其他: 'bg-gray-100 text-gray-500',
  };
  return map[method] ?? 'bg-gray-100 text-gray-500';
}

/** 存储每条记录是否展开的状态 */
const expandedIds = ref(new Set<string | number>());

function toggleExpand(id: string | number) {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id);
  } else {
    expandedIds.value.add(id);
  }
}

function isExpanded(id: string | number): boolean {
  return expandedIds.value.has(id);
}

function needsFold(content: string): boolean {
  return content.length > props.foldAt;
}

function getDisplayContent(record: TimelineRecord): string {
  if (!needsFold(record.content) || isExpanded(record.id)) {
    return record.content;
  }
  return `${record.content.slice(0, props.foldAt)}...`;
}
</script>

<template>
  <div class="space-y-0">
    <div
      v-if="records.length === 0"
      class="py-8 text-center text-sm text-gray-400"
    >
      暂无跟进记录
    </div>

    <div
      v-for="(record, index) in records"
      :key="record.id"
      class="relative flex gap-4"
    >
      <!-- 时间轴左侧竖线（最后一条不显示） -->
      <div class="flex flex-col items-center">
        <!-- 时间轴圆点 -->
        <div class="size-3 rounded-full bg-primary mt-1 flex-shrink-0 ring-4 ring-primary/10"></div>
        <!-- 竖线（连接到下一条记录） -->
        <div
          v-if="index < records.length - 1"
          class="w-px flex-1 bg-gray-100 mt-1 mb-0 min-h-[2rem]"
        ></div>
      </div>

      <!-- 记录卡片 -->
      <div class="flex-1 pb-6">
        <!-- 时间 + 跟进人 + 跟进方式 -->
        <div class="flex items-center gap-2 mb-2">
          <span class="text-xs text-gray-400">{{ record.time }}</span>
          <span class="text-xs font-medium text-gray-700">{{ record.person }}</span>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs" :class="[getMethodColor(record.method)]">
            {{ record.method }}
          </span>
        </div>

        <!-- 内容卡片 -->
        <div class="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
          <!-- 状态变更提示 -->
          <div
            v-if="record.statusChange"
            class="flex items-center gap-1.5 mb-2 text-xs"
          >
            <svg
              class="size-3.5 text-warning"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
            <span class="text-gray-400">客户状态：</span>
            <span class="text-gray-600 font-medium">{{ record.statusChange.from }}</span>
            <svg
              class="size-3 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
            <span class="text-primary font-medium">{{ record.statusChange.to }}</span>
          </div>

          <!-- 跟进内容 -->
          <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {{ getDisplayContent(record) }}
          </p>

          <!-- 展开/折叠按钮 -->
          <button
            v-if="needsFold(record.content)"
            class="mt-1.5 text-xs text-primary hover:text-primary/75 cursor-pointer transition-colors"
            @click="toggleExpand(record.id)"
          >
            {{ isExpanded(record.id) ? '收起' : '展开全文' }}
          </button>

          <!-- 下次跟进计划 -->
          <div
            v-if="record.nextPlan || record.nextFollowTime"
            class="mt-2.5 pt-2.5 border-t border-gray-200 flex flex-col gap-1"
          >
            <div
              v-if="record.nextFollowTime"
              class="flex items-center gap-1.5 text-xs text-gray-500"
            >
              <svg
                class="size-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>下次跟进：<span class="text-primary font-medium">{{ record.nextFollowTime }}</span></span>
            </div>
            <div
              v-if="record.nextPlan"
              class="flex items-start gap-1.5 text-xs text-gray-500"
            >
              <svg
                class="size-3.5 mt-0.5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <span>计划：{{ record.nextPlan }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
