import type { Ref } from 'vue';
import { ref } from 'vue';

export interface ModalState<T> {
  visible: Ref<boolean>;
  data: Ref<T | null>;
  loading: Ref<boolean>;
  open: (value?: T) => void;
  close: () => void;
}

export function useModalState<T = any>(): ModalState<T> {
  const visible = ref(false);
  const data = ref<T | null>(null) as Ref<T | null>;
  const loading = ref(false);

  function open(value?: T) {
    data.value = value ?? null;
    visible.value = true;
  }

  function close() {
    visible.value = false;
    data.value = null;
    loading.value = false;
  }

  return {
    visible,
    data,
    loading,
    open,
    close,
  };
}
