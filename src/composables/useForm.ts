import { computed, reactive } from 'vue';

export function useForm<T extends Record<string, any>>(defaultForm: T) {
  const defaultValues = structuredClone(defaultForm);
  const form = reactive<T>(structuredClone(defaultForm));

  const isEditing = computed(() => {
    return !!(form as any).id;
  });

  function reset() {
    const fresh = structuredClone(defaultValues);
    for (const key of Object.keys(form) as (keyof T)[]) {
      (form as any)[key] = fresh[key];
    }
  }

  return {
    form,
    isEditing,
    reset,
  };
}
