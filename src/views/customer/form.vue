<script lang="ts" setup>
import type { CustomerFormData, CustomerStatus } from '@/types/customer';
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  BUDGET_RANGE_OPTIONS,
  CUSTOMER_STATUS_OPTIONS,
  DECORATION_STAGE_OPTIONS,
  INTENT_CATEGORY_OPTIONS,
} from '@/types/customer';

const STORE_OPTIONS = [
  { label: '崂山旗舰店', value: 1 },
  { label: '黄岛直营店', value: 2 },
  { label: '市北社区店', value: 3 },
  { label: '李沧加盟店', value: 4 },
];

const SALES_OPTIONS = [
  { label: '张小明', value: 1 },
  { label: '李丽', value: 2 },
  { label: '赵倩', value: 3 },
  { label: '刘阳', value: 4 },
];

const router = useRouter();
const route = useRoute();

const isEditMode = route.name === 'customerEdit';
const editingCustomerId = route.params.id as string | undefined;

const submitLoading = ref(false);
const aiTextInput = ref('');
const aiParsing = ref(false);

const formData = reactive<CustomerFormData>({
  customer_name: '',
  customer_phone: '',
  sales_id: '',
  gender: '',
  age: '',
  customer_status: '潜客',
  decoration_stage: '',
  budget_range: '',
  house_area: '',
  community_name: '',
  intent_categories: [],
  move_in_date: '',
  store_id: '',
});

const formErrors = reactive<Partial<Record<keyof CustomerFormData, string>>>({});

onMounted(() => {
  if (isEditMode && history.state?.customer) {
    const customer = history.state.customer;
    formData.customer_name = customer.customer_name;
    formData.customer_phone = customer.customer_phone.replace(/\*/g, '0');
    formData.sales_id = customer.sales_id;
    formData.customer_status = customer.customer_status as CustomerStatus;
    formData.decoration_stage = customer.decoration_stage;
    formData.budget_range = customer.budget_range;
    formData.community_name = customer.community_name;
    formData.store_id = Number(customer.store_id) || '';
  }
});

async function handleAiParse() {
  if (!aiTextInput.value.trim()) { return; }
  aiParsing.value = true;
  await new Promise(r => setTimeout(r, 1200));
  formData.customer_name = '李姐';
  formData.community_name = '崂山花园';
  formData.house_area = 120;
  formData.decoration_stage = '水电';
  formData.budget_range = '20-25万';
  aiParsing.value = false;
}

function toggleCategory(val: string) {
  const idx = formData.intent_categories.indexOf(val);
  if (idx > -1) {
    formData.intent_categories.splice(idx, 1);
  } else {
    formData.intent_categories.push(val);
  }
}

function validateForm(): boolean {
  let valid = true;
  if (!formData.customer_name.trim()) {
    formErrors.customer_name = '请填写客户姓名';
    valid = false;
  } else {
    delete formErrors.customer_name;
  }
  if (!formData.customer_phone.trim()) {
    formErrors.customer_phone = '请填写手机号';
    valid = false;
  } else if (!/^1[3-9]\d{9}$/.test(formData.customer_phone)) {
    formErrors.customer_phone = '请填写正确的11位手机号';
    valid = false;
  } else {
    delete formErrors.customer_phone;
  }
  if (!formData.sales_id) {
    formErrors.sales_id = '请选择归属销售';
    valid = false;
  } else {
    delete formErrors.sales_id;
  }
  return valid;
}

async function handleSubmit() {
  if (!validateForm()) { return; }
  submitLoading.value = true;
  await new Promise(r => setTimeout(r, 800));
  submitLoading.value = false;
  router.push({ name: 'customer' });
}

function handleCancel() {
  router.back();
}
</script>

<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <!-- 页头导航 -->
    <CustomerPageNav
      :crumbs="[{ label: '客户管理', onClick: () => router.push({ name: 'customer' }) }]"
      :current="isEditMode ? '编辑客户信息' : '新增客户'"
      :title="isEditMode ? '编辑客户信息' : '新增客户'"
      :subtitle="isEditMode ? `正在编辑 · 客户 #${editingCustomerId}` : '填写以下信息，快速录入一位新客户'"
      @back="handleCancel"
    >
      <template #actions>
        <UiAppButton variant="default" @click="handleCancel">
          取消
        </UiAppButton>
        <UiAppButton variant="primary" :loading="submitLoading" @click="handleSubmit">
          <i class="fa fa-check mr-1.5"></i>
          保存客户信息
        </UiAppButton>
      </template>
    </CustomerPageNav>

    <!-- 表单主体 -->
    <div class="space-y-5">
      <!-- AI 智能解析（仅新增时显示） -->
      <div v-if="!isEditMode" class="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div class="flex items-center gap-2 mb-2">
          <i class="fa fa-magic text-primary"></i>
          <span class="text-sm font-medium text-gray-700">AI 智能解析</span>
          <span class="text-xs text-gray-400">粘贴聊天记录或描述客户信息，AI 自动识别填入表单</span>
        </div>
        <div class="flex items-start gap-3">
          <textarea
            v-model="aiTextInput"
            rows="2"
            placeholder="粘贴微信聊天记录，或用自然语言描述客户信息..."
            class="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-colors"
          ></textarea>
          <UiAppButton
            variant="primary"
            :loading="aiParsing"
            :disabled="!aiTextInput.trim()"
            @click="handleAiParse"
          >
            <i class="fa fa-magic mr-1"></i>
            解析
          </UiAppButton>
        </div>
      </div>

      <!-- 基础信息 -->
      <CustomerSectionCard title="基础信息" color="primary">
        <div class="grid grid-cols-3 gap-x-5 gap-y-5">
          <!-- 客户姓名 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              客户姓名 <span class="text-danger">*</span>
            </label>
            <input
              v-model="formData.customer_name"
              type="text"
              placeholder="请填写客户姓名"
              class="w-full h-9 px-3 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              :class="formErrors.customer_name ? 'border-danger bg-danger/5' : 'border-gray-200'"
            />
            <p v-if="formErrors.customer_name" class="mt-1 text-xs text-danger">
              {{ formErrors.customer_name }}
            </p>
          </div>

          <!-- 手机号 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              手机号 <span class="text-danger">*</span>
            </label>
            <input
              v-model="formData.customer_phone"
              type="tel"
              placeholder="请填写11位手机号"
              class="w-full h-9 px-3 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              :class="formErrors.customer_phone ? 'border-danger bg-danger/5' : 'border-gray-200'"
            />
            <p v-if="formErrors.customer_phone" class="mt-1 text-xs text-danger">
              {{ formErrors.customer_phone }}
            </p>
          </div>

          <!-- 性别 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">性别</label>
            <select
              v-model="formData.gender"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
            >
              <option value="">
                请选择
              </option>
              <option value="男">
                男
              </option>
              <option value="女">
                女
              </option>
            </select>
          </div>

          <!-- 年龄 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">年龄</label>
            <input
              v-model.number="formData.age"
              type="number"
              min="18"
              max="100"
              placeholder="18 - 100"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          <!-- 归属销售 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">
              归属销售 <span class="text-danger">*</span>
            </label>
            <select
              v-model="formData.sales_id"
              class="w-full h-9 px-3 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
              :class="formErrors.sales_id ? 'border-danger bg-danger/5' : 'border-gray-200'"
            >
              <option value="">
                请选择归属销售
              </option>
              <option v-for="s in SALES_OPTIONS" :key="s.value" :value="s.value">
                {{ s.label }}
              </option>
            </select>
            <p v-if="formErrors.sales_id" class="mt-1 text-xs text-danger">
              {{ formErrors.sales_id }}
            </p>
          </div>

          <!-- 所属门店 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">所属门店</label>
            <select
              v-model="formData.store_id"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
            >
              <option value="">
                请选择所属门店
              </option>
              <option v-for="s in STORE_OPTIONS" :key="s.value" :value="s.value">
                {{ s.label }}
              </option>
            </select>
          </div>

          <!-- 客户状态 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">客户状态</label>
            <select
              v-model="formData.customer_status"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
            >
              <option v-for="opt in CUSTOMER_STATUS_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>
      </CustomerSectionCard>

      <!-- 需求信息 -->
      <CustomerSectionCard title="需求信息" color="warning">
        <div class="grid grid-cols-3 gap-x-5 gap-y-5">
          <!-- 装修进度 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">装修进度</label>
            <select
              v-model="formData.decoration_stage"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
            >
              <option value="">
                请选择装修进度
              </option>
              <option v-for="opt in DECORATION_STAGE_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>

          <!-- 预算范围 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">预算范围</label>
            <select
              v-model="formData.budget_range"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer"
            >
              <option value="">
                请选择预算范围
              </option>
              <option v-for="opt in BUDGET_RANGE_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>

          <!-- 房屋面积 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">房屋面积（㎡）</label>
            <input
              v-model.number="formData.house_area"
              type="number"
              placeholder="请填写面积"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          <!-- 所在小区 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">所在小区</label>
            <input
              v-model="formData.community_name"
              type="text"
              placeholder="请填写小区名称"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          <!-- 入住时间 -->
          <div>
            <label class="block text-xs font-medium text-gray-500 mb-1.5">入住时间</label>
            <input
              v-model="formData.move_in_date"
              type="date"
              class="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          <!-- 意向品类 -->
          <div class="col-span-3">
            <label class="block text-xs font-medium text-gray-500 mb-1.5">意向品类（可多选）</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="opt in INTENT_CATEGORY_OPTIONS"
                :key="opt.value"
                class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer"
                :class="[
                  formData.intent_categories.includes(opt.value)
                    ? 'bg-primary border-primary text-white'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-primary hover:text-primary',
                ]"
                @click="toggleCategory(opt.value)"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>
      </CustomerSectionCard>

      <!-- 底部操作区 -->
      <div class="flex items-center justify-between py-4">
        <UiAppButton variant="default" @click="handleCancel">
          <i class="fa fa-times mr-1.5"></i>
          取消，返回列表
        </UiAppButton>
        <UiAppButton
          variant="primary"
          size="lg"
          :loading="submitLoading"
          @click="handleSubmit"
        >
          <i class="fa fa-check mr-1.5"></i>
          保存客户信息
        </UiAppButton>
      </div>
    </div>
  </div>
</template>
