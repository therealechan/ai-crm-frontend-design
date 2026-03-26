import { reactive, ref } from 'vue';

export function useListQuery<T extends Record<string, any>>(initialFilters: T) {
  const defaultFilters = structuredClone(initialFilters);
  const filters = reactive<T>(structuredClone(initialFilters));

  const currentPage = ref(1);
  const pageSize = ref(10);
  const total = ref(0);
  const loading = ref(false);

  function search() {
    currentPage.value = 1;
    loading.value = true;
  }

  function reset() {
    const fresh = structuredClone(defaultFilters);
    for (const key of Object.keys(filters) as (keyof T)[]) {
      (filters as any)[key] = fresh[key];
    }
    search();
  }

  function handlePageChange(page: number, size?: number) {
    currentPage.value = page;
    if (size !== undefined) {
      pageSize.value = size;
    }
    loading.value = true;
  }

  return {
    filters,
    currentPage,
    pageSize,
    total,
    loading,
    search,
    reset,
    handlePageChange,
  };
}
