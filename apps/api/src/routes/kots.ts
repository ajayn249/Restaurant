import type { FastifyInstance, FastifyRequest } from 'fastify'
import { db } from '../db/client.js'
import { kots, orders } from '../db/schema.js'
import { eq, asc } from 'drizzle-orm'

const DEMO_TENANT = '00000000-0000-0000-0000-000000000001'

export default async function kotRoutes(fastify: FastifyInstance) {
  // GET /api/kots  (?status=pending|preparing|ready)
  fastify.get('/', async (req: FastifyRequest, reply) => {
    const { status } = req.query as { status?: string }
    let rows = await db.select().from(kots)
      .where(eq(kots.tenant_id, DEMO_TENANT))
      .orderBy(asc(kots.created_at))
    if (status) rows = rows.filter(k => k.status === status)
    return reply.send({ success: true, data: rows })
  })

  // PATCH /api/kots/:id/status
  fastify.patch('/:id/status', async (req: FastifyRequest, reply) => {
    const { id } = req.params as { id: string }
    const { status } = req.body as { status: string }
    const now = new Date()

    const [updated] = await db.update(kots)
      .set(
        status === 'ready'
          ? { status: status as typeof kots.$inferSelect['status'], updated_at: now, ready_at: now }
          : { status: status as typeof kots.$inferSelect['status'], updated_at: now }
      )
      .where(eq(kots.id, id))
      .returning()

    if (!updated) return reply.status(404).send({ success: false, error: 'KOT not found' })

    if (status === 'ready') {
      await db.update(orders)
        .set({ status: 'food-ready', updated_at: now })
        .where(eq(orders.id, updated.order_id))
    }

    return reply.send({ success: true, data: updated })
  })
}
