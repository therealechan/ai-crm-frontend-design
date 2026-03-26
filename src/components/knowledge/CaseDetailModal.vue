<script lang="ts" setup>
import type { CaseArticle } from '@/types/knowledge';
import { computed } from 'vue';
import { formatVisibilityScope } from '@/types/knowledge';

const props = defineProps<{
  cases: CaseArticle[];
}>();

const emit = defineEmits<{
  (e: 'edit', article: CaseArticle): void;
}>();

const visible = defineModel<boolean>({ required: true });
const article = defineModel<CaseArticle | null>('article', { required: true });

const relatedCases = computed(() => {
  if (!article.value) { return []; }
  return props.cases
    .filter(a => a.id !== article.value?.id && a.category_id === article.value?.category_id)
    .slice(0, 3);
});
</script>

<template>
  <UiAppModal
    v-model="visible"
    :title="article?.title ?? '案例详情'"
    width="760px"
  >
    <div v-if="article" class="space-y-4">
      <!-- 元信息栏 -->
      <div class="flex flex-wrap items-center gap-3 text-sm text-gray-500 pb-3 border-b border-gray-100">
        <span><i class="fa fa-folder mr-1"></i>{{ article.category }}</span>
        <span><i class="fa fa-user mr-1"></i>{{ article.creator_name }}</span>
        <span><i class="fa fa-clock-o mr-1"></i>{{ article.updated_at }} 更新</span>
        <span class="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">
          {{ formatVisibilityScope(article.visibility) }}
        </span>
        <span
          v-if="article.ai_training"
          class="px-2 py-0.5 bg-success/10 text-success text-xs rounded-full"
        >
          <i class="fa fa-check-circle mr-1"></i>已纳入AI参考
        </span>
      </div>

      <!-- 标签 -->
      <div v-if="article.tags.length > 0" class="flex flex-wrap gap-1.5">
        <span
          v-for="tag in article.tags"
          :key="tag"
          class="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded"
        ># {{ tag }}</span>
      </div>

      <!-- 正文内容 -->
      <div class="bg-gray-50 rounded-xl p-5 text-sm text-gray-700 leading-relaxed max-h-96 overflow-y-auto">
        <div class="whitespace-pre-line">
          {{ article.content }}
        </div>
      </div>

      <!-- 相关案例推荐 -->
      <div>
        <h4 class="text-sm font-medium text-gray-600 mb-2">
          <i class="fa fa-link mr-1 text-primary"></i>同分类其他案例
        </h4>
        <div class="space-y-1.5">
          <div
            v-for="related in relatedCases"
            :key="related.id"
            class="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg hover:bg-primary/5 cursor-pointer transition-colors"
            @click="article = related"
          >
            <i class="fa fa-file-text-o text-primary text-xs"></i>
            <span class="text-sm text-gray-700">{{ related.title }}</span>
            <span class="text-xs text-gray-400 ml-auto">{{ related.updated_at }}</span>
          </div>
          <p v-if="relatedCases.length === 0" class="text-xs text-gray-400 px-3">
            该分类下暂无其他案例
          </p>
        </div>
      </div>
    </div>

    <template #footer>
      <UiAppButton variant="default" @click="visible = false">
        关闭
      </UiAppButton>
      <UiAppButton variant="primary" @click="() => { visible = false; emit('edit', article!) }">
        <i class="fa fa-pencil mr-1"></i>编辑
      </UiAppButton>
    </template>
  </UiAppModal>
</template>
