<script lang="ts" setup>
import type { RegionNode } from '@/components/business/MemberTreeSelect.vue';
import { reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const loading = ref(false);
const step = ref(1); // 1: 基本信息, 2: 选择人员, 3: 设定目标值 & 确认

// ── 第一步：基本信息 ──
const baseForm = reactive({
  target_name: '',
  unit: '',
  start_date: '',
  end_date: '',
  description: '',
  group_id: '',
});

const GROUP_OPTIONS = [
  { label: '2026年Q1销售目标', value: '1' },
  { label: '2026年3月执行目标', value: '2' },
];

// ── 第二步：树形选择人员 ──
const memberTreeData: RegionNode[] = [
  {
    id: 'region_1',
    name: '青岛区域',
    stores: [
      {
        id: 'store_1',
        name: '崂山旗舰店',
        members: [
          { id: 'sales_1', name: '张小明', role: '销售顾问' },
          { id: 'sales_2', name: '李丽', role: '销售顾问' },
        ],
      },
      {
        id: 'store_2',
        name: '黄岛直营店',
        members: [
          { id: 'sales_3', name: '赵倩', role: '销售顾问' },
        ],
      },
      {
        id: 'store_3',
        name: '市北社区店',
        members: [
          { id: 'sales_4', name: '刘阳', role: '销售顾问' },
        ],
      },
      {
        id: 'store_5',
        name: '崂山社区店',
        members: [
          { id: 'sales_7', name: '孙磊', role: '销售顾问' },
        ],
      },
    ],
  },
  {
    id: 'region_2',
    name: '济南区域',
    stores: [
      {
        id: 'store_4',
        name: '李沧加盟店',
        members: [
          { id: 'sales_5', name: '王建国', role: '销售顾问' },
          { id: 'sales_6', name: '陈晓燕', role: '销售顾问' },
        ],
      },
    ],
  },
];

const selectedMemberIds = ref<string[]>([]);

// 从树形数据查找人员详情
function findMember(id: string) {
  for (const region of memberTreeData) {
    for (const store of region.stores) {
      const member = store.members.find(m => m.id === id);
      if (member) {
        return { ...member, storeName: store.name, regionName: region.name };
      }
    }
  }
  return null;
}

// ── 第三步：设定目标值 ──
interface TargetRow {
  member_id: string;
  member_name: string;
  store_name: string;
  target_value: number | '';
  description: string;
}

const targetRows = ref<TargetRow[]>([]);
const uniformValue = ref<number | ''>('');

// 进入第三步时，根据已选人员生成目标值表格
watch(step, (newStep) => {
  if (newStep === 3) {
    const existingMap = new Map(targetRows.value.map(r => [r.member_id, r]));
    targetRows.value = selectedMemberIds.value.map((id) => {
      const existing = existingMap.get(id);
      if (existing) { return existing; }
      const info = findMember(id);
      return {
        member_id: id,
        member_name: info?.name ?? '',
        store_name: info?.storeName ?? '',
        target_value: '',
        description: '',
      };
    });
  }
});

function applyUniformValue() {
  if (uniformValue.value === '') { return; }
  targetRows.value.forEach((r) => {
    r.target_value = uniformValue.value;
  });
}

// ── 步骤控制 ──
function nextStep() {
  if (step.value < 3) { step.value++; }
}
function prevStep() {
  if (step.value > 1) { step.value--; }
}

function goBack() {
  router.push('/target');
}

async function handleConfirm() {
  loading.value = true;
  await new Promise(r => setTimeout(r, 800));
  loading.value = false;
  router.push('/target');
}
</script>

<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- 页面标题 -->
    <BusinessPageHeader title="下发目标" subtitle="设定目标信息，选择下发人员并分配目标值">
      <template #actions>
        <UiAppButton variant="default" @click="goBack">
          <i class="fa fa-arrow-left mr-1"></i>
          返回列表
        </UiAppButton>
      </template>
    </BusinessPageHeader>

    <!-- 步骤指示器 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
      <div class="flex items-center gap-2">
        <template v-for="(s, i) in ['基本信息', '选择人员', '设定目标值 & 确认']" :key="i">
          <div
            class="flex items-center gap-1.5 text-sm"
            :class="step > i + 1 ? 'text-success' : step === i + 1 ? 'text-primary font-semibold' : 'text-gray-400'"
          >
            <span
              class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
              :class="step > i + 1 ? 'bg-success text-white' : step === i + 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'"
            >
              <i v-if="step > i + 1" class="fa fa-check text-[10px]"></i>
              <span v-else>{{ i + 1 }}</span>
            </span>
            {{ s }}
          </div>
          <div v-if="i < 2" class="flex-1 h-px bg-gray-200"></div>
        </template>
      </div>
    </div>

    <!-- Step 1: 基本信息 -->
    <div v-if="step === 1" class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <div class="max-w-2xl space-y-5">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            目标名称 <span class="text-danger">*</span>
          </label>
          <input
            v-model="baseForm.target_name"
            type="text"
            placeholder="如：3月门店业绩目标"
            class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              单位 <span class="text-danger">*</span>
            </label>
            <input
              v-model="baseForm.unit"
              type="text"
              placeholder="如：万元、人、次"
              class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">所属分组</label>
            <select
              v-model="baseForm.group_id"
              class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none cursor-pointer"
            >
              <option value="">
                不指定分组
              </option>
              <option v-for="g in GROUP_OPTIONS" :key="g.value" :value="g.value">
                {{ g.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">开始日期</label>
            <input v-model="baseForm.start_date" type="date" class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">结束日期</label>
            <input v-model="baseForm.end_date" type="date" class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">目标说明（选填）</label>
          <textarea
            v-model="baseForm.description"
            rows="3"
            placeholder="补充说明目标背景、考核要求等..."
            class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          ></textarea>
        </div>
      </div>
    </div>

    <!-- Step 2: 选择人员 -->
    <div v-if="step === 2" class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <h4 class="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <span class="w-1 h-4 bg-primary rounded-full inline-block"></span>
        选择下发人员
      </h4>
      <BusinessMemberTreeSelect
        v-model="selectedMemberIds"
        :data="memberTreeData"
      />
    </div>

    <!-- Step 3: 设定目标值 & 确认 -->
    <div v-if="step === 3" class="space-y-6">
      <!-- 基本信息摘要 -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-2 text-sm">
          <div><span class="text-gray-400">目标名称：</span>{{ baseForm.target_name }}</div>
          <div><span class="text-gray-400">单位：</span>{{ baseForm.unit }}</div>
          <div><span class="text-gray-400">起止时间：</span>{{ baseForm.start_date }} 至 {{ baseForm.end_date }}</div>
        </div>
      </div>

      <!-- 设定目标值 -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h4 class="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <span class="w-1 h-4 bg-success rounded-full inline-block"></span>
          设定目标值（{{ targetRows.length }} 人）
        </h4>

        <!-- 统一设置 -->
        <div class="flex items-center gap-3 p-3 bg-blue-50 rounded-lg mb-4">
          <span class="text-sm text-gray-600">统一设置目标值：</span>
          <input
            v-model="uniformValue"
            type="number"
            min="0"
            placeholder="输入统一值"
            class="w-36 h-9 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
          />
          <span v-if="baseForm.unit" class="text-sm text-gray-500">{{ baseForm.unit }}</span>
          <UiAppButton variant="primary" size="sm" @click="applyUniformValue">
            应用到全部
          </UiAppButton>
        </div>

        <!-- 人员目标表格 -->
        <div class="border border-gray-200 rounded-lg overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="px-4 py-3 text-left text-gray-600 font-medium">
                  人员
                </th>
                <th class="px-4 py-3 text-left text-gray-600 font-medium">
                  所属门店
                </th>
                <th class="px-4 py-3 text-left text-gray-600 font-medium w-44">
                  目标数值{{ baseForm.unit ? `（${baseForm.unit}）` : '' }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in targetRows" :key="row.member_id" class="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                <td class="px-4 py-3 font-medium text-gray-800">
                  {{ row.member_name }}
                </td>
                <td class="px-4 py-3 text-gray-600">
                  {{ row.store_name }}
                </td>
                <td class="px-4 py-3">
                  <input
                    v-model="row.target_value"
                    type="number"
                    min="0"
                    placeholder="请输入"
                    class="w-full h-9 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-primary"
                  />
                </td>
              </tr>
              <tr v-if="!targetRows.length">
                <td colspan="3" class="px-4 py-8 text-center text-gray-400 text-sm">
                  请先在上一步选择人员
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mt-6 flex items-center justify-between">
      <UiAppButton variant="default" @click="step === 1 ? goBack() : prevStep()">
        <i class="fa mr-1" :class="step === 1 ? 'fa-arrow-left' : 'fa-chevron-left'"></i>
        {{ step === 1 ? '取消' : '上一步' }}
      </UiAppButton>
      <UiAppButton
        variant="primary"
        :loading="loading"
        @click="step === 3 ? handleConfirm() : nextStep()"
      >
        {{ step === 3 ? '确认下发' : '下一步' }}
        <i v-if="step < 3" class="fa fa-chevron-right ml-1"></i>
      </UiAppButton>
    </div>
  </div>
</template>
