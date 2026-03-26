<script lang="ts" setup>
/**
 * 跟进时间着色标签
 * 根据「下次跟进时间」与今天的差值，自动显示不同颜色的文本：
 *   - 今日  → 红色 "今日"
 *   - 明日  → 橙色 "明日"
 *   - 后天及之后 → 灰色 "YYYY-MM-DD"
 *   - 已逾期 → 红色 "已逾期X天"
 *   - 未设置 → 浅灰 "未设置"
 *
 * 用法示例：
 * <FollowNextTimeTag :date="row.next_follow_time" />
 */
import dayjs from 'dayjs';
import { computed } from 'vue';

const props = defineProps<{
  /** 下次跟进日期，格式 YYYY-MM-DD；空字符串表示未设置 */
  date: string;
}>();

const display = computed((): { text: string; cls: string } => {
  if (!props.date) {
    return { text: '未设置', cls: 'text-gray-400' };
  }

  const today = dayjs().startOf('day');
  const target = dayjs(props.date).startOf('day');
  const diff = target.diff(today, 'day');

  if (diff === 0) {
    return { text: '今日', cls: 'text-danger font-semibold' };
  }
  if (diff === 1) {
    return { text: '明日', cls: 'text-warning font-semibold' };
  }
  if (diff > 1) {
    return { text: props.date, cls: 'text-gray-500' };
  }
  return { text: `已逾期${Math.abs(diff)}天`, cls: 'text-danger font-semibold' };
});
</script>

<template>
  <span class="text-sm" :class="display.cls">{{ display.text }}</span>
</template>
