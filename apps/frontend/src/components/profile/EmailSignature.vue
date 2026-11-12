<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { API, useApi } from '../../composables/useApi'

const { authHeaders } = useApi()

const signature = ref('')
const message = ref('')
const error = ref('')
const loading = ref(false)

onMounted(async () => {
  try {
    const res = await fetch(`${API}/api/me/signature`, { headers: authHeaders() })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message)
    signature.value = data.signature ?? ''
  } catch (e: any) {
    error.value = e.message
  }
})

async function save() {
  message.value = ''
  error.value = ''
  loading.value = true
  try {
    const res = await fetch(`${API}/api/me/signature`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ signature: signature.value }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message)
    message.value = '署名を保存しました'
  } catch (e: any) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
    <h4 class="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-2">メール署名</h4>
    <p class="text-xs text-zinc-500 mb-4">ローテーション通知メールの末尾に差し込まれます。未設定の場合は「送信者: 氏名」が入ります。</p>
    <form @submit.prevent="save" class="flex flex-col gap-4">
      <textarea
        v-model="signature"
        rows="5"
        placeholder="例:&#10;--&#10;山田 太郎&#10;SMPW FA 責任者&#10;電話: 090-0000-0000"
        class="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors resize-y"
      />
      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      <p v-if="message" class="text-emerald-400 text-sm">{{ message }}</p>
      <button
        type="submit"
        :disabled="loading"
        class="w-full py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
      >
        {{ loading ? '保存中...' : '署名を保存' }}
      </button>
    </form>
  </div>
</template>
