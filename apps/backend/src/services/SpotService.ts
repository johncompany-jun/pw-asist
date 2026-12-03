import { db } from '../db'
import { spots, schedules, rotations, rotationSlots } from '../db/schema'
import { eq, inArray } from 'drizzle-orm'

export const SpotService = {
  async findAll() {
    return db.select().from(spots)
  },

  async create(data: { name: string; address?: string; description?: string }) {
    const result = await db.insert(spots).values(data).returning()
    return result[0]
  },

  async update(id: number, data: { name: string; address?: string | null; description?: string | null }) {
    const result = await db.update(spots).set(data).where(eq(spots.id, id)).returning()
    return result[0]
  },

  async delete(id: number) {
    const spotRotations = await db.select({ id: rotations.id }).from(rotations).where(eq(rotations.spotId, id))
    const rotationIds = spotRotations.map((r) => r.id)
    if (rotationIds.length > 0) {
      await db.delete(rotationSlots).where(inArray(rotationSlots.rotationId, rotationIds))
      await db.delete(rotations).where(eq(rotations.spotId, id))
    }
    await db.delete(schedules).where(eq(schedules.spotId, id))
    await db.delete(spots).where(eq(spots.id, id))
  },
}
