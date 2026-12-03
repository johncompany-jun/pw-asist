<script setup lang="ts">
import { ref } from 'vue'
import { API, useApi } from '../../composables/useApi'
import { linkify } from '../../utils/linkify'

const props = defineProps<{ spots: any[]; loading: boolean; error: string }>()
const emit = defineEmits<{ deleted: []; updated: [] }>()

const { authHeaders } = useApi()

const editingId = ref<number | null>(null)
const editName = ref('')
const editAddress = ref('')
const editDescription = ref('')

function startEdit(spot: any) {
  editingId.value = spot.id
  editName.value = spot.name
  editAddress.value = spot.address ?? ''
  editDescription.value = spot.description ?? ''
}

function cancelEdit() {
  editingId.value = null
}

async function saveEdit(id: number) {
  const res = await fetch(`${API}/api/spots/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({
      name: editName.value,
      address: editAddress.value || null,
      description: editDescription.value || null,
    }),
  })
  if (!res.ok) { alert('スポットの更新に失敗しました'); return }
  editingId.value = null
  emit('updated')
}

async function deleteSpot(id: number) {
  if (!confirm('このスポットに紐づくスケジュール・ローテーションもすべて削除されます。よろしいですか？')) return
  const res = await fetch(`${API}/api/spots/${id}`, { method: 'DELETE', headers: authHeaders() })
  if (!res.ok) { alert('スポットの削除に失敗しました'); return }
  emit('deleted')
}
</script>

<template>
  <div class="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
    <div v-if="loading" class="p-8 text-center text-zinc-500 text-sm">読み込み中...</div>
    <div v-else-if="error" class="p-8 text-center text-red-400 text-sm">{{ error }}</div>
    <div v-else class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-zinc-800">
            <th class="text-left px-4 py-3 text-zinc-400 font-medium sticky left-0 bg-zinc-900 z-10 min-w-30">スポット名</th>
            <th class="text-left px-4 py-3 text-zinc-400 font-medium min-w-45">Google Maps URL / 住所</th>
            <th class="text-left px-4 py-3 text-zinc-400 font-medium min-w-60">説明</th>
            <th class="px-4 py-3 min-w-30"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="spot in spots" :key="spot.id" class="border-b border-zinc-800 last:border-0 hover:bg-zinc-800/50 transition-colors">
            <td class="px-4 py-4 text-white font-medium sticky left-0 bg-zinc-900 hover:bg-zinc-800/50 z-10">
              <template v-if="editingId === spot.id">
                <input v-model="editName" class="px-2 py-1 bg-zinc-800 border border-zinc-600 rounded text-white text-sm w-full focus:outline-none focus:border-violet-500" />
              </template>
              <template v-else>{{ spot.name }}</template>
            </td>
            <td class="px-4 py-4 text-zinc-400">
              <template v-if="editingId === spot.id">
                <input v-model="editAddress" placeholder="Google Maps URL / 住所" class="px-2 py-1 bg-zinc-800 border border-zinc-600 rounded text-white text-sm w-full focus:outline-none focus:border-violet-500" />
              </template>
              <template v-else>
                <span v-if="spot.address" v-html="linkify(spot.address)" />
                <span v-else>-</span>
              </template>
            </td>
            <td class="px-4 py-4 text-zinc-400">
              <template v-if="editingId === spot.id">
                <input v-model="editDescription" class="px-2 py-1 bg-zinc-800 border border-zinc-600 rounded text-white text-sm w-full focus:outline-none focus:border-violet-500" />
              </template>
              <template v-else>{{ spot.description || '-' }}</template>
            </td>
            <td class="px-4 py-4 text-right whitespace-nowrap">
              <template v-if="editingId === spot.id">
                <button @click="saveEdit(spot.id)" class="px-3 py-1 bg-violet-500/20 hover:bg-violet-500/30 text-violet-400 border border-violet-500/30 rounded-lg transition-colors mr-1">保存</button>
                <button @click="cancelEdit" class="px-3 py-1 bg-zinc-700 hover:bg-zinc-600 text-zinc-300 border border-zinc-600 rounded-lg transition-colors">取消</button>
              </template>
              <template v-else>
                <button @click="startEdit(spot)" class="px-3 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg transition-colors mr-1">編集</button>
                <button
                  @click="deleteSpot(spot.id)"
                  class="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg transition-colors"
                >
                  削除
                </button>
              </template>
            </td>
          </tr>
          <tr v-if="spots.length === 0">
            <td colspan="4" class="px-4 py-8 text-center text-zinc-500">スポットがありません</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
