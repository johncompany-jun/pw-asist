<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: '日付' })

const date = defineModel<string>({ required: true })
</script>

<template>
  <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4">
    <label class="text-sm text-zinc-400 shrink-0">{{ label }}</label>
    <input
      v-model="date"
      type="date"
      class="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-violet-500 transition-colors scheme-dark"
    />
    <div v-if="$slots.default" class="flex-1" />
    <slot />
  </div>
</template>
