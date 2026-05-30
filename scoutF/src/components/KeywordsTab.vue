<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Trash2, Target } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { keywordsApi, type Keyword } from '@/services/api'
import { subscribeToKeywords } from '@/services/socket'
import { useToast } from '@/composables/useToast'

const props = defineProps<{
  keywords: Keyword[]
}>()

const emit = defineEmits<{
  refresh: []
  addKeyword: [keyword: Keyword]
  removeKeyword: [id: string]
  updateKeyword: [keyword: Keyword]
}>()

const { showToast } = useToast()
const newKeyword = ref('')

async function handleAddKeyword(e: Event) {
  e.preventDefault()
  if (!newKeyword.value.trim()) return

  try {
    const keyword = await keywordsApi.create({ text: newKeyword.value.trim() })
    emit('addKeyword', keyword)
    newKeyword.value = ''
    showToast('关键词添加成功', 'success')
    subscribeToKeywords([keyword.text])
  } catch (error: any) {
    showToast(error.message || '添加失败', 'error')
  }
}

async function handleDeleteKeyword(id: string) {
  try {
    await keywordsApi.delete(id)
    emit('removeKeyword', id)
    showToast('关键词已删除', 'success')
  } catch {
    showToast('删除失败', 'error')
  }
}

async function handleToggleKeyword(id: string) {
  try {
    const updated = await keywordsApi.toggle(id)
    emit('updateKeyword', updated)
  } catch {
    showToast('操作失败', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Add Keyword Card -->
    <form @submit="handleAddKeyword" class="p-5 cyber-cut bg-[#111] border border-[#00f0ff]/10">
      <div class="flex gap-3">
        <div class="flex-1 relative">
          <input
            v-model="newKeyword"
            type="text"
            placeholder="输入要监控的关键词，如：GPT-5、AI编程、Cursor..."
            class="w-full px-4 py-3 cyber-cut-sm bg-white/[0.03] border border-[#00f0ff]/10 text-white placeholder-[#333] focus:outline-none focus:border-[#00f0ff]/40 focus:ring-1 focus:ring-[#00f0ff]/20 transition-all"
            style="font-family: var(--font-body);"
          />
        </div>
        <button
          type="submit"
          class="px-6 py-3 cyber-cut-sm bg-gradient-to-r from-[#ff2d78] to-[#b829f0] text-white font-medium flex items-center gap-2 neon-glow-pink cursor-pointer hover:brightness-125 active:scale-[0.98] transition-all"
          style="font-family: var(--font-display); letter-spacing: 0.1em;"
        >
          <Plus class="w-4 h-4" />
          添加
        </button>
      </div>
    </form>

    <!-- Keywords Grid -->
    <div class="grid gap-3 md:grid-cols-2">
      <TransitionGroup name="list">
        <div
          v-for="keyword in keywords"
          :key="keyword.id"
          :class="cn(
            'group p-4 cyber-cut border transition-all relative overflow-hidden',
            keyword.isActive
              ? 'bg-[#111] border-[#00f0ff]/15 hover:border-[#00f0ff]/30'
              : 'bg-[#0d0d0d] border-white/[0.03] opacity-50'
          )"
        >
          <!-- Corner marks -->
          <div class="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#00f0ff]/20 pointer-events-none" />
          <div class="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#ff2d78]/20 pointer-events-none" />

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <!-- Toggle -->
              <button
                @click="handleToggleKeyword(keyword.id)"
                :class="cn(
                  'w-11 h-6 transition-all relative cursor-pointer cyber-cut-sm',
                  keyword.isActive ? 'bg-[#00f0ff]/30' : 'bg-[#222]'
                )"
              >
                <span :class="cn(
                  'absolute top-1 w-4 h-4 transition-all',
                  keyword.isActive
                    ? 'left-6 bg-[#00f0ff] shadow-[0_0_8px_#00f0ff]'
                    : 'left-1 bg-[#555]'
                )" style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);" />
              </button>

              <div>
                <span :class="cn('font-medium', keyword.isActive ? 'text-white' : 'text-[#555]')" style="font-family: var(--font-body);">
                  {{ keyword.text }}
                </span>
                <span
                  v-if="keyword._count && keyword._count.hotspots > 0"
                  class="ml-2 text-xs text-[#00f0ff]/40"
                >
                  {{ keyword._count.hotspots }} 条热点
                </span>
              </div>
            </div>

            <button
              @click="handleDeleteKeyword(keyword.id)"
              class="p-2 text-[#333] hover:text-[#ff2d78] hover:bg-[#ff2d78]/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer cyber-cut-sm"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <!-- Empty State -->
    <div v-if="keywords.length === 0" class="text-center py-16 cyber-cut border border-dashed border-[#00f0ff]/10 bg-[#111]/30">
      <div class="w-16 h-16 mx-auto mb-4 flex items-center justify-center border border-[#00f0ff]/15" style="clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);">
        <Target class="w-8 h-8 text-[#00f0ff]/30" />
      </div>
      <p class="text-[#555]" style="font-family: var(--font-body);">还没有监控关键词</p>
      <p class="text-sm text-[#333] mt-1" style="font-family: var(--font-body);">// 添加你想追踪的技术热点词</p>
    </div>
  </div>
</template>
