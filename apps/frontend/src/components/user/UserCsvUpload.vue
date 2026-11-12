<script setup lang="ts">
import { ref } from 'vue'
import { API, useApi } from '../../composables/useApi'

const emit = defineEmits<{ created: [] }>()

const { authHeaders: auth } = useApi()

const DEFAULT_PASSWORD = 'SmpwFa10'

type ResultRow = { email: string; ok: boolean; updated?: boolean; error?: string }

const fileInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const results = ref<ResultRow[] | null>(null)

const HEADER_ALIASES: Record<string, string> = {
  email: 'email', 'メールアドレス': 'email',
  name: 'name', '氏名': 'name', '名前': 'name',
  gender: 'gender', '性別': 'gender',
  furigana: 'furigana', 'ふりがな': 'furigana',
  congregation: 'congregation', '会衆': 'congregation',
  phone: 'phone', '電話番号': 'phone', 'tel': 'phone',
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '')
  if (!digits) return ''
  // 090/080/070 で始まる11桁が正しいが、CSVで先頭0が落ちて10桁になっている場合を復元
  if (digits.length === 10 && /^[789]/.test(digits)) return '0' + digits
  return digits
}

type CsvRow = { email: string; name: string; gender: string; password: string; furigana: string | null; congregation: string | null; phone: string | null }

function parseCsv(text: string): CsvRow[] {
  const lines = text.trim().split(/\r?\n/)
  const rawHeader = lines[0].split(',').map(h => h.trim())
  const idx: Record<string, number> = {}
  rawHeader.forEach((h, i) => {
    const key = HEADER_ALIASES[h]
    if (key && idx[key] === undefined) idx[key] = i
  })
  if (idx.email === undefined || idx.name === undefined || idx.gender === undefined) {
    throw new Error('CSVヘッダーに メールアドレス(email), 氏名(name), gender が必要です')
  }
  return lines.slice(1).filter(l => l.trim()).map(line => {
    const cols = line.split(',').map(c => c.trim())
    return {
      email: cols[idx.email] ?? '',
      name: cols[idx.name] ?? '',
      gender: (cols[idx.gender] ?? '').toLowerCase(),
      password: DEFAULT_PASSWORD,
      furigana: idx.furigana !== undefined ? (cols[idx.furigana] || null) : null,
      congregation: idx.congregation !== undefined ? (cols[idx.congregation] || null) : null,
      phone: idx.phone !== undefined ? (normalizePhone(cols[idx.phone] ?? '') || null) : null,
    }
  })
}

async function handleFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  results.value = null
  uploading.value = true
  try {
    const text = await file.text()
    const rows = parseCsv(text)
    const res = await fetch(`${API}/api/users/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...auth() },
      body: JSON.stringify({ rows }),
    })
    results.value = await res.json()
    if (results.value!.some(r => r.ok)) emit('created')
  } catch (e: any) {
    results.value = [{ email: '', ok: false, error: e.message }]
  } finally {
    uploading.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}
</script>

<template>
  <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
    <h4 class="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-4">CSVで一括登録</h4>
    <p class="text-xs text-zinc-500 mb-3">
      ヘッダー行 (必須): <code class="text-zinc-400">メールアドレス(email)</code>, <code class="text-zinc-400">氏名(name)</code>, <code class="text-zinc-400">gender</code>（<code class="text-zinc-400">male</code>/<code class="text-zinc-400">female</code>）<br>
      任意列: <code class="text-zinc-400">ふりがな</code>, <code class="text-zinc-400">会衆</code>, <code class="text-zinc-400">電話番号</code>
    </p>
    <label class="inline-flex items-center gap-3 cursor-pointer">
      <span class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-sm rounded-lg transition-colors">
        {{ uploading ? 'アップロード中...' : 'CSVを選択' }}
      </span>
      <input
        ref="fileInput"
        type="file"
        accept=".csv"
        class="hidden"
        :disabled="uploading"
        @change="handleFile"
      />
    </label>

    <!-- 結果 -->
    <div v-if="results" class="mt-4 flex flex-col gap-1">
      <div
        v-for="r in results"
        :key="r.email"
        :class="['text-xs px-3 py-1.5 rounded-lg border', r.ok ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30']"
      >
        <span v-if="r.ok">✓ {{ r.email }}<span v-if="r.updated" class="ml-2 text-zinc-400">(更新)</span><span v-else class="ml-2 text-zinc-400">(新規)</span></span>
        <span v-else>✗ {{ r.email || '(不明)' }} — {{ r.error }}</span>
      </div>
    </div>
  </div>
</template>
