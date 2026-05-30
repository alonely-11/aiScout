<script setup lang="ts">
import { Check, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import { cn } from '@/lib/utils'

const { toast } = useToast()
</script>

<template>
  <Transition name="toast">
    <div
      v-if="toast"
      :class="cn(
        'fixed top-6 left-1/2 z-50 px-5 py-3 cyber-cut backdrop-blur-xl flex items-center gap-3 shadow-2xl -translate-x-1/2',
        toast.type === 'success'
          ? 'bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]'
          : 'bg-[#ff2d78]/10 border border-[#ff2d78]/30 text-[#ff2d78]'
      )"
    >
      <Check v-if="toast.type === 'success'" class="w-4 h-4" />
      <X v-else class="w-4 h-4" />
      <span class="text-sm font-medium" style="font-family: var(--font-body);">{{ toast.message }}</span>
    </div>
  </Transition>
</template>
