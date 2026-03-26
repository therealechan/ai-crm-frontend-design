<script lang="ts" setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';

/**
 * KPI 数据卡片组件
 * 用于"经营总览"和"智能BI看板"的核心指标展示
 * 每张卡片展示：指标名称、当前数值、环比变动（涨/跌 + 百分比）、对比基准说明
 *
 * 根据 PRD-01 规格：
 * - 数值涨幅 → 绿色 + 上箭头
 * - 数值跌幅 → 红色 + 下箭头
 * - 点击卡片可跳转到对应详情页
 *
 * 用法示例：
 * <KpiCard
 *   title="今日新增客户"
 *   value="12"
 *   unit="人"
 *   :change="8.5"
 *   change-label="较昨日"
 *   theme="primary"
 *   link="/customer"
 * />
 */
interface Props {
  /** 指标名称 */
  title: string;
  /** 指标数值（可以是字符串如 "1.2万"，也可以是数字） */
  value: string | number;
  /** 数值单位（如：人、万、%） */
  unit?: string;
  /**
   * 环比变动百分比
   * - 正数 = 涨幅（显示绿色 + 上箭头）
   * - 负数 = 跌幅（显示红色 + 下箭头）
   * - undefined = 不显示变动信息
   */
  change?: number;
  /** 对比基准说明（如：较昨日、较上月、较计划进度） */
  changeLabel?: string;
  /**
   * 卡片颜色主题（左侧装饰线颜色）：
   * - primary: 蓝色（今日新增客户、月度目标完成率）
   * - success: 绿色（今日成交金额）
   * - warning: 橙色（整体客单价）
   * - danger: 红色（告警类指标）
   */
  theme?: 'primary' | 'success' | 'warning' | 'danger';
  /** 点击卡片跳转的路由路径（不传则不可点击） */
  link?: string;
  /** 是否加载中 */
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  unit: '',
  change: undefined,
  changeLabel: '',
  theme: 'primary',
  link: '',
  loading: false,
});

const router = useRouter();

/** 左侧装饰线颜色 */
const accentColorClass = computed(() => {
  const map: Record<string, string> = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
  };
  return map[props.theme];
});

/** 背景渐变色（轻微，增加层次感） */
const bgGradientClass = computed(() => {
  const map: Record<string, string> = {
    primary: 'bg-gradient-to-br from-white to-primary/3',
    success: 'bg-gradient-to-br from-white to-success/3',
    warning: 'bg-gradient-to-br from-white to-warning/3',
    danger: 'bg-gradient-to-br from-white to-danger/3',
  };
  return map[props.theme];
});

/** 环比上涨（绿色），下跌（红色） */
const isPositiveChange = computed(() => props.change !== undefined && props.change > 0);
const isNegativeChange = computed(() => props.change !== undefined && props.change < 0);
const changeAbs = computed(() => Math.abs(props.change ?? 0).toFixed(1));

function handleClick() {
  if (props.link) {
    router.push(props.link);
  }
}
</script>

<template>
  <div
    class="relative flex items-stretch bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-200"
    :class="[
      link ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : '',
      bgGradientClass,
    ]"
    @click="handleClick"
  >
    <!-- 左侧颜色装饰线 -->
    <div class="w-1 flex-shrink-0" :class="[accentColorClass]"></div>

    <!-- 内容区 -->
    <div class="flex-1 px-5 py-4">
      <!-- 加载骨架屏 -->
      <template v-if="loading">
        <div class="animate-pulse space-y-2">
          <div class="h-3.5 bg-gray-100 rounded w-24"></div>
          <div class="h-8 bg-gray-100 rounded w-32"></div>
          <div class="h-3 bg-gray-100 rounded w-20"></div>
        </div>
      </template>

      <template v-else>
        <!-- 指标名称 -->
        <p class="text-sm text-gray-500 mb-1.5">
          {{ title }}
        </p>

        <!-- 核心数值 -->
        <div class="flex items-baseline gap-1.5 mb-2">
          <span class="text-2xl font-bold text-gray-900 leading-none">{{ value }}</span>
          <span v-if="unit" class="text-sm text-gray-400">{{ unit }}</span>
        </div>

        <!-- 环比变动区域 -->
        <div
          v-if="change !== undefined"
          class="flex items-center gap-1 text-xs"
        >
          <!-- 涨幅（绿色 + 上箭头） -->
          <span
            v-if="isPositiveChange"
            class="flex items-center gap-0.5 text-success font-medium"
          >
            <svg
              class="size-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M5 15l7-7 7 7"
              />
            </svg>
            {{ changeAbs }}%
          </span>

          <!-- 跌幅（红色 + 下箭头） -->
          <span
            v-else-if="isNegativeChange"
            class="flex items-center gap-0.5 text-danger font-medium"
          >
            <svg
              class="size-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M19 9l-7 7-7-7"
              />
            </svg>
            {{ changeAbs }}%
          </span>

          <!-- 持平（灰色 = 号） -->
          <span v-else class="text-gray-400 font-medium">—</span>

          <span v-if="changeLabel" class="text-gray-400">{{ changeLabel }}</span>
        </div>
      </template>
    </div>

    <!-- 右上角跳转箭头图标（有 link 时显示） -->
    <div
      v-if="link && !loading"
      class="flex items-start justify-end pt-3 pr-3"
    >
      <svg
        class="size-4 text-gray-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
    </div>
  </div>
</template>
