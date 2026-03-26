import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDateRange(key: string): [string, string] {
  const now = new Date();
  switch (key) {
    case 'today': {
      const today = formatDate(now);
      return [today, today];
    }
    case 'thisWeek': {
      const day = now.getDay() || 7;
      const monday = new Date(now);
      monday.setDate(now.getDate() - day + 1);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return [formatDate(monday), formatDate(sunday)];
    }
    case 'lastWeek': {
      const day = now.getDay() || 7;
      const monday = new Date(now);
      monday.setDate(now.getDate() - day - 6);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return [formatDate(monday), formatDate(sunday)];
    }
    case 'thisMonth': {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return [formatDate(first), formatDate(last)];
    }
    case 'lastMonth': {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      return [formatDate(first), formatDate(last)];
    }
    case 'halfYear': {
      const start = new Date(now);
      start.setMonth(now.getMonth() - 6);
      return [formatDate(start), formatDate(now)];
    }
    default:
      return ['', ''];
  }
}

export const datePeriodOptions = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'thisWeek' },
  { label: '上周', value: 'lastWeek' },
  { label: '本月', value: 'thisMonth' },
  { label: '上月', value: 'lastMonth' },
  { label: '近半年', value: 'halfYear' },
  { label: '自定义', value: 'custom' },
];

export const regionOptions = [
  { label: '全部区域', value: '' },
  { label: '青岛区域', value: 'qingdao' },
  { label: '济南区域', value: 'jinan' },
  { label: '烟台区域', value: 'yantai' },
  { label: '潍坊区域', value: 'weifang' },
];

export const storeOptions = [
  { label: '全部门店', value: '' },
  { label: '崂山旗舰店', value: 'laoshan' },
  { label: '黄岛直营店', value: 'huangdao' },
  { label: '市北社区店', value: 'shibei' },
  { label: '李沧加盟店', value: 'licang' },
  { label: '城阳分店', value: 'chengyang' },
];

export const useFilterStore = defineStore('filter', () => {
  const datePeriod = ref('');
  const startDate = ref('');
  const endDate = ref('');
  const selectedRegion = ref('');
  const selectedStore = ref('');

  const isCustomDate = computed(() => datePeriod.value === 'custom');

  watch(datePeriod, (val) => {
    if (!val) {
      startDate.value = '';
      endDate.value = '';
    } else if (val !== 'custom') {
      const [s, e] = getDateRange(val);
      startDate.value = s;
      endDate.value = e;
    }
  });

  return {
    datePeriod,
    startDate,
    endDate,
    selectedRegion,
    selectedStore,
    isCustomDate,
  };
});
