import { db } from '../db'
import { themes } from '../db/schema'
import { eq, desc } from 'drizzle-orm'

function getWeekStart(date: Date = new Date()): string {
  const jst = new Date(date.getTime() + 9 * 60 * 60 * 1000)
  const day = jst.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day
  jst.setUTCDate(jst.getUTCDate() + diff)
  return jst.toISOString().slice(0, 10)
}

export const ThemeService = {
  async findCurrent() {
    const weekStart = getWeekStart()
    return (await db.query.themes.findFirst({ where: eq(themes.weekStart, weekStart) })) ?? null
  },

  async findAll() {
    return db.select().from(themes).orderBy(desc(themes.weekStart))
  },

  async upsert(data: { weekStart?: string; title: string; body?: string | null }) {
    const weekStart = data.weekStart ?? getWeekStart()
    const existing = await db.query.themes.findFirst({ where: eq(themes.weekStart, weekStart) })
    if (existing) {
      const result = await db.update(themes)
        .set({ title: data.title, body: data.body ?? null })
        .where(eq(themes.id, existing.id))
        .returning()
      return result[0]
    }
    const result = await db.insert(themes).values({ weekStart, title: data.title, body: data.body ?? null }).returning()
    return result[0]
  },

  async delete(id: number) {
    await db.delete(themes).where(eq(themes.id, id))
  },
}
