<script lang="ts" setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

// ── 客户选择 ──
const MOCK_CUSTOMERS = [
  { id: 1, name: '李姐', phone: '138****1234', sales_name: '张小明' },
  { id: 2, name: '王先生', phone: '135****5678', sales_name: '李丽' },
  { id: 3, name: '张女士', phone: '136****9012', sales_name: '赵倩' },
  { id: 4, name: '刘先生', phone: '139****3456', sales_name: '刘阳' },
  { id: 5, name: '陈阿姨', phone: '137****7890', sales_name: '张小明' },
  { id: 6, name: '赵总', phone: '186****2468', sales_name: '李丽' },
];

const selectedCustomerId = ref<number | null>(route.query.customerId ? Number(route.query.customerId) : null);
const customerSearchKeyword = ref('');
const showCustomerDropdown = ref(false);

const selectedCustomer = computed(() =>
  MOCK_CUSTOMERS.find(c => c.id === selectedCustomerId.value) ?? null,
);

const filteredCustomers = computed(() => {
  const kw = customerSearchKeyword.value.toLowerCase();
  if (!kw) { return MOCK_CUSTOMERS; }
  return MOCK_CUSTOMERS.filter(c =>
    c.name.toLowerCase().includes(kw) || c.phone.includes(kw),
  );
});

function selectCustomer(customer: typeof MOCK_CUSTOMERS[number]) {
  selectedCustomerId.value = customer.id;
  customerSearchKeyword.value = '';
  showCustomerDropdown.value = false;
}

function clearCustomer() {
  selectedCustomerId.value = null;
  customerSearchKeyword.value = '';
}

function onCustomerInputFocus() {
  showCustomerDropdown.value = true;
}

function onCustomerInputBlur() {
  // 延迟关闭，允许点击下拉选项
  setTimeout(() => { showCustomerDropdown.value = false; }, 200);
}

// 产品分类
const categories = [
  { id: 1, name: '全屋定制', children: [
    { id: 11, name: '衣柜' },
    { id: 12, name: '橱柜' },
    { id: 13, name: '书柜' },
    { id: 14, name: '鞋柜' },
  ] },
  { id: 2, name: '系统门窗', children: [
    { id: 21, name: '断桥铝窗' },
    { id: 22, name: '推拉门' },
    { id: 23, name: '平开门' },
  ] },
  { id: 3, name: '木门', children: [
    { id: 31, name: '室内门' },
    { id: 32, name: '入户门' },
  ] },
  { id: 4, name: '配套产品', children: [
    { id: 41, name: '五金配件' },
    { id: 42, name: '台面' },
    { id: 43, name: '灯具' },
  ] },
];

// 模拟产品数据
const allProducts = ref([
  { id: 1, name: '欧式实木衣柜 A01', category_id: 11, category_name: '衣柜', spec: '2400×600×2400mm', unit: '套', original_price: 12800 },
  { id: 2, name: '现代简约衣柜 B02', category_id: 11, category_name: '衣柜', spec: '1800×550×2200mm', unit: '套', original_price: 9800 },
  { id: 3, name: '整体橱柜 L型', category_id: 12, category_name: '橱柜', spec: '3600×600mm', unit: '延米', original_price: 3580 },
  { id: 4, name: '石英石台面', category_id: 42, category_name: '台面', spec: '20mm厚', unit: '延米', original_price: 980 },
  { id: 5, name: '断桥铝窗 70系', category_id: 21, category_name: '断桥铝窗', spec: '70mm断桥', unit: '㎡', original_price: 680 },
  { id: 6, name: '断桥铝窗 80系', category_id: 21, category_name: '断桥铝窗', spec: '80mm断桥', unit: '㎡', original_price: 880 },
  { id: 7, name: '铝合金推拉门', category_id: 22, category_name: '推拉门', spec: '1.4mm厚', unit: '㎡', original_price: 450 },
  { id: 8, name: '实木室内门', category_id: 31, category_name: '室内门', spec: '标准尺寸', unit: '樘', original_price: 2800 },
  { id: 9, name: '书柜定制', category_id: 13, category_name: '书柜', spec: '定制尺寸', unit: '㎡', original_price: 1200 },
  { id: 10, name: '鞋柜入户', category_id: 14, category_name: '鞋柜', spec: '1200×350×1800mm', unit: '套', original_price: 3600 },
  { id: 11, name: '入户防盗门', category_id: 32, category_name: '入户门', spec: '甲级防盗', unit: '樘', original_price: 5800 },
  { id: 12, name: '五金拉手套装', category_id: 41, category_name: '五金配件', spec: '全屋套装', unit: '套', original_price: 1200 },
]);

const searchKeyword = ref('');
const selectedCategoryId = ref<number | null>(null);

// 当前激活的一级分类（选中一级或其子分类时均返回对应的一级分类）
const activeParentCategory = computed(() => {
  if (!selectedCategoryId.value) { return null; }
  const parent = categories.find(c => c.id === selectedCategoryId.value);
  if (parent) { return parent; }
  return categories.find(c => c.children.some(ch => ch.id === selectedCategoryId.value)) ?? null;
});

// 筛选产品
const filteredProducts = computed(() => {
  let result = allProducts.value;
  if (selectedCategoryId.value) {
    // 如果选的是一级分类，匹配其子分类
    const parentCat = categories.find(c => c.id === selectedCategoryId.value);
    if (parentCat) {
      const childIds = parentCat.children.map(ch => ch.id);
      result = result.filter(p => childIds.includes(p.category_id));
    } else {
      result = result.filter(p => p.category_id === selectedCategoryId.value);
    }
  }
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase();
    result = result.filter(p => p.name.toLowerCase().includes(kw) || p.category_name.toLowerCase().includes(kw));
  }
  return result;
});

// 已选产品
interface QuoteItem {
  product_id: number;
  product_name: string;
  spec: string;
  unit: string;
  original_price: number;
  unit_price: number;
  quantity: number;
}

const selectedItems = ref<QuoteItem[]>([]);

function addProduct(product: any) {
  const existing = selectedItems.value.find(item => item.product_id === product.id);
  if (existing) {
    existing.quantity++;
    return;
  }
  selectedItems.value.push({
    product_id: product.id,
    product_name: product.name,
    spec: product.spec,
    unit: product.unit,
    original_price: product.original_price,
    unit_price: product.original_price,
    quantity: 1,
  });
}

function removeItem(index: number) {
  selectedItems.value.splice(index, 1);
}

/** 计算当前折扣（如原价100，单价85 → 85折 → 显示 8.50） */
function getCurrentDiscount(item: QuoteItem): string {
  if (item.original_price <= 0) { return '—'; }
  const discount = (item.unit_price / item.original_price) * 10;
  return discount.toFixed(2);
}

// 商品合计
const subtotal = computed(() => {
  return selectedItems.value.reduce((sum, item) => {
    return sum + item.unit_price * item.quantity;
  }, 0);
});

// 额外优惠金额
const extraDiscount = ref<number | ''>(0);

const finalTotal = computed(() => {
  const discount = typeof extraDiscount.value === 'number' ? extraDiscount.value : 0;
  return Math.max(0, subtotal.value - discount);
});

// 备注
const remark = ref('');
const submitLoading = ref(false);

async function handleSubmit() {
  if (!selectedCustomerId.value || selectedItems.value.length === 0) { return; }
  submitLoading.value = true;
  await new Promise(r => setTimeout(r, 800));
  submitLoading.value = false;
  router.push({ name: 'quoteHistory' });
}
</script>

<template>
  <div class="p-6 bg-gray-50 min-h-screen">
    <!-- 页头导航 -->
    <CustomerPageNav
      :crumbs="[{ label: '报价管理', onClick: () => router.push({ name: 'quoteHistory' }) }]"
      current="新建报价单"
      title="新建报价单"
      :subtitle="selectedCustomer ? `为客户「${selectedCustomer.name}」创建报价单` : '选择客户并生成报价单'"
      @back="router.back()"
    >
      <template #actions>
        <UiAppButton variant="default" @click="router.back()">
          取消
        </UiAppButton>
        <UiAppButton
          variant="primary"
          :loading="submitLoading"
          :disabled="!selectedCustomerId || selectedItems.length === 0"
          @click="handleSubmit"
        >
          <i class="fa fa-check mr-1.5"></i>
          提交报价单
        </UiAppButton>
      </template>
    </CustomerPageNav>

    <!-- 顶部：客户选择区 -->
    <div class="bg-white rounded-xl shadow-sm p-5 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- 选择客户 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            选择客户 <span class="text-danger">*</span>
          </label>
          <div v-if="selectedCustomer" class="flex items-center gap-2">
            <div class="flex-1 h-10 px-3 flex items-center gap-2 border border-gray-200 rounded-lg bg-gray-50 text-sm">
              <i class="fa fa-user text-primary text-xs"></i>
              <span class="font-medium text-gray-800">{{ selectedCustomer.name }}</span>
              <span class="text-gray-400">{{ selectedCustomer.phone }}</span>
            </div>
            <button
              class="flex-shrink-0 size-10 flex items-center justify-center border border-gray-200 rounded-lg text-gray-400 hover:text-danger hover:border-danger/30 transition-colors cursor-pointer"
              @click="clearCustomer"
            >
              <i class="fa fa-times text-sm"></i>
            </button>
          </div>
          <div v-else class="relative">
            <i class="fa fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-xs"></i>
            <input
              v-model="customerSearchKeyword"
              type="text"
              placeholder="输入客户姓名或手机号搜索"
              class="w-full h-10 pl-8 pr-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              @focus="onCustomerInputFocus"
              @blur="onCustomerInputBlur"
            />
            <div
              v-if="showCustomerDropdown"
              class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-56 overflow-y-auto"
            >
              <div
                v-for="c in filteredCustomers"
                :key="c.id"
                class="flex items-center justify-between px-3 py-2.5 hover:bg-primary/5 cursor-pointer transition-colors"
                @mousedown.prevent="selectCustomer(c)"
              >
                <div class="flex items-center gap-2">
                  <span class="text-sm font-medium text-gray-700">{{ c.name }}</span>
                  <span class="text-xs text-gray-400">{{ c.phone }}</span>
                </div>
                <span class="text-xs text-gray-400">{{ c.sales_name }}</span>
              </div>
              <div v-if="filteredCustomers.length === 0" class="px-3 py-4 text-center text-sm text-gray-400">
                未找到匹配的客户
              </div>
            </div>
          </div>
        </div>
        <!-- 归属销售 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">归属销售</label>
          <div class="h-10 px-3 flex items-center border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-500">
            {{ selectedCustomer?.sales_name || '—' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 双栏布局 -->
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <!-- 左侧：产品选择 (占3列) -->
      <div class="lg:col-span-3 space-y-4">
        <!-- 搜索 -->
        <div class="bg-white rounded-xl shadow-sm p-4">
          <div class="relative">
            <i class="fa fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-300"></i>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索产品名称、品类..."
              class="w-full h-10 pl-9 pr-4 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>

        <!-- 分类标签 -->
        <div class="bg-white rounded-xl shadow-sm p-4">
          <!-- 一级分类 -->
          <div class="flex items-center gap-2 flex-wrap">
            <button
              class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer"
              :class="selectedCategoryId === null ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-primary hover:text-primary'"
              @click="selectedCategoryId = null"
            >
              全部
            </button>
            <button
              v-for="cat in categories"
              :key="cat.id"
              class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer"
              :class="selectedCategoryId === cat.id || activeParentCategory?.id === cat.id ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-primary hover:text-primary'"
              @click="selectedCategoryId = cat.id"
            >
              {{ cat.name }}
            </button>
          </div>
          <!-- 二级子分类 -->
          <div
            v-if="activeParentCategory"
            class="flex items-center gap-2 flex-wrap mt-3 pt-3 border-t border-gray-100"
          >
            <button
              v-for="child in activeParentCategory.children"
              :key="child.id"
              class="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer"
              :class="selectedCategoryId === child.id ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-gray-50 border-gray-100 text-gray-500 hover:border-primary/30 hover:text-primary'"
              @click="selectedCategoryId = child.id"
            >
              {{ child.name }}
            </button>
          </div>
        </div>

        <!-- 产品列表 -->
        <div class="bg-white rounded-xl shadow-sm overflow-hidden">
          <div class="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-gray-700">
              产品列表
            </h3>
            <span class="text-xs text-gray-400">共 {{ filteredProducts.length }} 件</span>
          </div>
          <div class="divide-y divide-gray-50">
            <div
              v-for="product in filteredProducts"
              :key="product.id"
              class="flex items-center justify-between px-5 py-3 hover:bg-gray-50/70 transition-colors"
            >
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-medium text-gray-800">{{ product.name }}</span>
                  <span class="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{{ product.category_name }}</span>
                </div>
                <div class="flex items-center gap-3 mt-1 text-xs text-gray-400">
                  <span>规格：{{ product.spec }}</span>
                  <span>单位：{{ product.unit }}</span>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <span class="text-sm font-semibold text-gray-800">¥{{ product.original_price.toLocaleString() }}</span>
                <button
                  class="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                  @click="addProduct(product)"
                >
                  <i class="fa fa-plus mr-1"></i>添加
                </button>
              </div>
            </div>
          </div>
          <div v-if="filteredProducts.length === 0" class="py-12">
            <UiAppEmpty description="没有找到匹配的产品" />
          </div>
        </div>
      </div>

      <!-- 右侧：已选产品 + 价格汇总 (占2列) -->
      <div class="lg:col-span-2 space-y-4">
        <!-- 已选产品列表 -->
        <div class="bg-white rounded-xl shadow-sm">
          <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-gray-700">
              已选产品
              <span class="text-xs text-gray-400 font-normal ml-1">（{{ selectedItems.length }} 项）</span>
            </h3>
          </div>

          <div v-if="selectedItems.length === 0" class="py-10">
            <UiAppEmpty description="请在左侧选择产品" />
          </div>

          <div v-else class="divide-y divide-gray-50">
            <div
              v-for="(item, idx) in selectedItems"
              :key="item.product_id"
              class="px-4 py-3"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-gray-800">
                    {{ item.product_name }}
                  </p>
                  <p class="text-xs text-gray-400 mt-0.5">
                    {{ item.spec }} · {{ item.unit }}
                  </p>
                </div>
                <button
                  class="text-gray-300 hover:text-danger transition-colors cursor-pointer ml-2"
                  @click="removeItem(idx)"
                >
                  <i class="fa fa-times"></i>
                </button>
              </div>
              <div class="flex items-center gap-2 mt-1 text-xs text-gray-400">
                <span>原价：¥{{ item.original_price.toLocaleString() }}</span>
                <span>·</span>
                <span>当前折扣：<span class="text-gray-600 font-medium">{{ getCurrentDiscount(item) }}</span> 折</span>
              </div>
              <div class="flex items-center gap-3 mt-2">
                <div class="flex items-center gap-1">
                  <span class="text-xs text-gray-400">单价</span>
                  <input
                    v-model.number="item.unit_price"
                    type="number"
                    min="0"
                    class="w-20 h-7 px-2 text-sm text-center border border-gray-200 rounded focus:outline-none focus:border-primary"
                  />
                </div>
                <div class="flex items-center gap-1">
                  <span class="text-xs text-gray-400">数量</span>
                  <input
                    v-model.number="item.quantity"
                    type="number"
                    min="1"
                    class="w-14 h-7 px-2 text-sm text-center border border-gray-200 rounded focus:outline-none focus:border-primary"
                  />
                </div>
                <span class="text-sm font-semibold text-primary ml-auto">
                  ¥{{ (item.unit_price * item.quantity).toLocaleString() }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 价格汇总 -->
        <div class="bg-white rounded-xl shadow-sm p-4 space-y-3">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-500">商品合计</span>
            <span class="font-medium text-gray-700">¥{{ subtotal.toLocaleString() }}</span>
          </div>

          <div class="border-t border-gray-100 pt-3">
            <label class="block text-sm text-gray-600 mb-1.5">额外优惠金额</label>
            <input
              v-model.number="extraDiscount"
              type="number"
              min="0"
              placeholder="输入额外优惠金额"
              class="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          <div class="border-t border-gray-100 pt-3 flex items-center justify-between">
            <span class="text-base font-semibold text-gray-800">最终报价</span>
            <span class="text-xl font-bold text-primary">¥{{ finalTotal.toLocaleString() }}</span>
          </div>
        </div>

        <!-- 备注 -->
        <div class="bg-white rounded-xl shadow-sm p-4">
          <label class="block text-sm text-gray-500 mb-1.5">报价备注</label>
          <textarea
            v-model="remark"
            rows="3"
            placeholder="添加报价备注信息..."
            class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-colors"
          ></textarea>
        </div>

        <!-- 提交按钮 -->
        <UiAppButton
          variant="primary"
          class="w-full"
          :loading="submitLoading"
          :disabled="!selectedCustomerId || selectedItems.length === 0"
          @click="handleSubmit"
        >
          <i class="fa fa-check mr-1.5"></i>
          提交报价单（{{ selectedItems.length }} 项产品）
        </UiAppButton>
      </div>
    </div>
  </div>
</template>
