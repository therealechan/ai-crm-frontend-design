<script lang="ts" setup>
import { computed } from 'vue';

export interface InfoGridItem {
  label: string;
  value: string | number | null | undefined;
  key?: string;
}

const props = withDefaults(defineProps<{
  items: InfoGridItem[];
  cols?: 2 | 3 | 4;
}>(), {
  cols: 3,
});

const colsClass = computed(() => {
  const map = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };
  return map[props.cols];
});
</script>

<template>
  <div class="grid gap-3" :class="[colsClass]">
    <div
      v-for="item in items"
      :key="item.label"
      class="bg-gray-50 rounded-lg px-3 py-2.5"
    >
      <p class="text-xs text-gray-400 mb-0.5">
        {{ item.label }}
      </p>
      <p class="text-sm font-medium text-gray-800">
        <slot :name="item.key" :item="item">
          {{ item.value || '-' }}
        </slot>
      </p>
    </div>
  </div>
</template>
