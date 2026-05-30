import { ref } from 'vue'

interface ToastState {
  message: string
  type: 'success' | 'error'
}

const toast = ref<ToastState | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null

export function useToast() {
  function showToast(message: string, type: 'success' | 'error' = 'success') {
    if (timer) clearTimeout(timer)
    toast.value = { message, type }
    timer = setTimeout(() => {
      toast.value = null
      timer = null
    }, 3000)
  }

  return {
    toast,
    showToast,
  }
}
