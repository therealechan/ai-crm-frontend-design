<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';

export interface MemberNode {
  id: string;
  name: string;
  role?: string;
}

export interface StoreNode {
  id: string;
  name: string;
  members: MemberNode[];
}

export interface RegionNode {
  id: string;
  name: string;
  stores: StoreNode[];
}

const props = withDefaults(defineProps<{
  /** 树形数据源 */
  data: RegionNode[];
  /** 已选中的人员 ID 列表 (v-model) */
  modelValue: string[];
  /** 搜索占位符 */
  searchPlaceholder?: string;
}>(), {
  searchPlaceholder: '搜索姓名...',
});

const emit = defineEmits<{
  'update:modelValue': [value: string[]];
}>();

const keyword = ref('');
const expandedRegions = reactive(new Set<string>());
const expandedStores = reactive(new Set<string>());

// 初始化全部展开
watch(() => props.data, (data) => {
  data.forEach((r) => {
    expandedRegions.add(r.id);
    r.stores.forEach(s => expandedStores.add(s.id));
  });
}, { immediate: true });

// ── 搜索过滤 ──
const filteredData = computed(() => {
  const kw = keyword.value.trim();
  if (!kw) { return props.data; }
  return props.data
    .map(region => ({
      ...region,
      stores: region.stores
        .map(store => ({
          ...store,
          members: store.members.filter(m => m.name.includes(kw)),
        }))
        .filter(store => store.members.length > 0),
    }))
    .filter(region => region.stores.length > 0);
});

// ── 选中状态 ──
const selectedSet = computed(() => new Set(props.modelValue));

function isSelected(memberId: string): boolean {
  return selectedSet.value.has(memberId);
}

function toggleMember(memberId: string) {
  const set = new Set(props.modelValue);
  if (set.has(memberId)) {
    set.delete(memberId);
  } else {
    set.add(memberId);
  }
  emit('update:modelValue', [...set]);
}

function removeMember(memberId: string) {
  emit('update:modelValue', props.modelValue.filter(id => id !== memberId));
}

// 门店级别
function getStoreMemberIds(store: StoreNode): string[] {
  return store.members.map(m => m.id);
}

function isStoreAllSelected(store: StoreNode): boolean {
  const ids = getStoreMemberIds(store);
  return ids.length > 0 && ids.every(id => selectedSet.value.has(id));
}

function isStorePartialSelected(store: StoreNode): boolean {
  const ids = getStoreMemberIds(store);
  const count = ids.filter(id => selectedSet.value.has(id)).length;
  return count > 0 && count < ids.length;
}

function toggleStore(store: StoreNode) {
  const ids = getStoreMemberIds(store);
  const set = new Set(props.modelValue);
  if (isStoreAllSelected(store)) {
    ids.forEach(id => set.delete(id));
  } else {
    ids.forEach(id => set.add(id));
  }
  emit('update:modelValue', [...set]);
}

// 区域级别
function getRegionMemberIds(region: RegionNode): string[] {
  return region.stores.flatMap(s => s.members.map(m => m.id));
}

function isRegionAllSelected(region: RegionNode): boolean {
  const ids = getRegionMemberIds(region);
  return ids.length > 0 && ids.every(id => selectedSet.value.has(id));
}

function isRegionPartialSelected(region: RegionNode): boolean {
  const ids = getRegionMemberIds(region);
  const count = ids.filter(id => selectedSet.value.has(id)).length;
  return count > 0 && count < ids.length;
}

function toggleRegion(region: RegionNode) {
  const ids = getRegionMemberIds(region);
  const set = new Set(props.modelValue);
  if (isRegionAllSelected(region)) {
    ids.forEach(id => set.delete(id));
  } else {
    ids.forEach(id => set.add(id));
  }
  emit('update:modelValue', [...set]);
}

// 全选 / 清空
const allMemberIds = computed(() => props.data.flatMap(r => r.stores.flatMap(s => s.members.map(m => m.id))));
const isAllSelected = computed(() => allMemberIds.value.length > 0 && allMemberIds.value.every(id => selectedSet.value.has(id)));

function toggleAll() {
  if (isAllSelected.value) {
    emit('update:modelValue', []);
  } else {
    emit('update:modelValue', [...allMemberIds.value]);
  }
}

function clearAll() {
  emit('update:modelValue', []);
}

function toggleExpand(set: Set<string>, id: string) {
  if (set.has(id)) {
    set.delete(id);
  } else {
    set.add(id);
  }
}

function getSelectedStoreCount(store: StoreNode): number {
  return getStoreMemberIds(store).filter(id => selectedSet.value.has(id)).length;
}

function getSelectedRegionCount(region: RegionNode): number {
  return getRegionMemberIds(region).filter(id => selectedSet.value.has(id)).length;
}

// ── 右侧已选列表：按门店分组展示 ──
interface SelectedGroup {
  regionName: string;
  storeName: string;
  members: MemberNode[];
}

const selectedGroups = computed<SelectedGroup[]>(() => {
  const set = selectedSet.value;
  const groups: SelectedGroup[] = [];
  for (const region of props.data) {
    for (const store of region.stores) {
      const members = store.members.filter(m => set.has(m.id));
      if (members.length > 0) {
        groups.push({ regionName: region.name, storeName: store.name, members });
      }
    }
  }
  return groups;
});
</script>

<template>
  <div class="flex border border-gray-200 rounded-xl overflow-hidden" style="min-height: 460px;">
    <!-- 左侧：树形选择 -->
    <div class="flex-1 flex flex-col border-r border-gray-200 min-w-0">
      <!-- 左侧顶部工具栏 -->
      <div class="flex items-center gap-3 p-3 bg-gray-50 border-b border-gray-200 shrink-0">
        <input
          v-model="keyword"
          type="text"
          :placeholder="searchPlaceholder"
          class="flex-1 h-8 px-3 text-sm border border-gray-200 rounded-md bg-white focus:outline-none focus:border-primary"
        />
        <label class="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer select-none shrink-0">
          <input
            type="checkbox"
            :checked="isAllSelected"
            class="cursor-pointer"
            @change="toggleAll"
          />
          全选
        </label>
      </div>

      <!-- 树形列表 -->
      <div class="flex-1 overflow-y-auto">
        <template v-if="filteredData.length">
          <div v-for="region in filteredData" :key="region.id">
            <!-- 区域节点 -->
            <div
              class="flex items-center gap-2 px-3 py-2.5 bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer select-none"
              @click="toggleExpand(expandedRegions, region.id)"
            >
              <svg
                class="w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200"
                :class="expandedRegions.has(region.id) ? 'rotate-90' : ''"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
              <input
                type="checkbox"
                :checked="isRegionAllSelected(region)"
                :indeterminate="isRegionPartialSelected(region)"
                class="cursor-pointer"
                @click.stop
                @change.stop="toggleRegion(region)"
              />
              <svg
                class="w-4 h-4 text-primary shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              <span class="text-sm font-semibold text-gray-700 flex-1">{{ region.name }}</span>
              <span class="text-xs text-gray-400">
                {{ getSelectedRegionCount(region) }}/{{ getRegionMemberIds(region).length }}
              </span>
            </div>

            <!-- 门店节点 -->
            <template v-if="expandedRegions.has(region.id)">
              <div v-for="store in region.stores" :key="store.id">
                <div
                  class="flex items-center gap-2 pl-8 pr-3 py-2 bg-white border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer select-none"
                  @click="toggleExpand(expandedStores, store.id)"
                >
                  <svg
                    class="w-3.5 h-3.5 text-gray-400 shrink-0 transition-transform duration-200"
                    :class="expandedStores.has(store.id) ? 'rotate-90' : ''"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                  <input
                    type="checkbox"
                    :checked="isStoreAllSelected(store)"
                    :indeterminate="isStorePartialSelected(store)"
                    class="cursor-pointer"
                    @click.stop
                    @change.stop="toggleStore(store)"
                  />
                  <svg
                    class="w-4 h-4 text-success shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  <span class="text-sm font-medium text-gray-600 flex-1">{{ store.name }}</span>
                  <span class="text-xs text-gray-400">
                    {{ getSelectedStoreCount(store) }}/{{ store.members.length }}
                  </span>
                </div>

                <!-- 人员节点 -->
                <template v-if="expandedStores.has(store.id)">
                  <div
                    v-for="member in store.members"
                    :key="member.id"
                    class="flex items-center gap-2 pl-16 pr-3 py-2 bg-white border-b border-gray-50 transition-colors cursor-pointer select-none"
                    :class="isSelected(member.id) ? 'bg-primary/5' : 'hover:bg-blue-50/50'"
                    @click="toggleMember(member.id)"
                  >
                    <input
                      type="checkbox"
                      :checked="isSelected(member.id)"
                      class="cursor-pointer"
                      @click.stop
                      @change.stop="toggleMember(member.id)"
                    />
                    <div class="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500 font-medium shrink-0">
                      {{ member.name.slice(-1) }}
                    </div>
                    <span class="text-sm text-gray-700 flex-1">{{ member.name }}</span>
                    <UiAppBadge v-if="member.role" :type="member.role === '店长' ? 'primary' : 'default'">
                      {{ member.role }}
                    </UiAppBadge>
                  </div>
                </template>
              </div>
            </template>
          </div>
        </template>

        <!-- 空状态 -->
        <div v-else class="py-10 text-center text-sm text-gray-400">
          {{ keyword ? '无匹配人员' : '暂无可选人员' }}
        </div>
      </div>
    </div>

    <!-- 右侧：已选结果 -->
    <div class="w-72 flex flex-col bg-gray-50/50 shrink-0">
      <!-- 右侧顶部 -->
      <div class="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50 shrink-0">
        <span class="text-sm font-medium text-gray-700">
          已选 <span class="text-primary font-semibold">{{ modelValue.length }}</span> 人
        </span>
        <button
          v-if="modelValue.length"
          class="text-xs text-gray-400 hover:text-danger transition-colors cursor-pointer"
          @click="clearAll"
        >
          清空
        </button>
      </div>

      <!-- 已选列表 -->
      <div class="flex-1 overflow-y-auto">
        <template v-if="selectedGroups.length">
          <div v-for="group in selectedGroups" :key="`${group.regionName}-${group.storeName}`">
            <!-- 门店分组标题 -->
            <div class="px-3 py-1.5 bg-gray-100/80 text-xs text-gray-500 font-medium sticky top-0">
              {{ group.regionName }} · {{ group.storeName }}
            </div>
            <!-- 人员项 -->
            <div
              v-for="member in group.members"
              :key="member.id"
              class="flex items-center gap-2 px-3 py-2 hover:bg-white transition-colors group"
            >
              <div class="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary font-medium shrink-0">
                {{ member.name.slice(-1) }}
              </div>
              <span class="text-sm text-gray-700 flex-1 truncate">{{ member.name }}</span>
              <span v-if="member.role" class="text-xs text-gray-400 shrink-0">{{ member.role }}</span>
              <button
                class="w-5 h-5 rounded-full flex items-center justify-center text-gray-300 hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer opacity-0 group-hover:opacity-100 shrink-0"
                @click="removeMember(member.id)"
              >
                <svg
                  class="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <line
                    x1="18"
                    y1="6"
                    x2="6"
                    y2="18"
                  /><line
                    x1="6"
                    y1="6"
                    x2="18"
                    y2="18"
                  />
                </svg>
              </button>
            </div>
          </div>
        </template>

        <!-- 空状态 -->
        <div v-else class="py-10 text-center">
          <svg
            class="w-10 h-10 text-gray-300 mx-auto mb-2"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <p class="text-sm text-gray-400">
            从左侧选择人员
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
