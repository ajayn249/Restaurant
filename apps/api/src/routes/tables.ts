import type { FastifyInstance, FastifyRequest } from 'fastify'
import { db } from '../db/client.js'
import { tables } from '../db/schema.js'
import { eq, and, asc } from 'drizzle-orm'

const DEMO_TENANT = '00000000-0000-0000-0000-000000000001'

export default async function tableRoutes(fastify: FastifyInstance) {
  // GET /api/tables  (?section=)
  fastify.get('/', async (req: FastifyRequest, reply) => {
    const { section } = req.query as { section?: string }
    let rows = await db.select().from(tables)
      .where(eq(tables.tenant_id, DEMO_TENANT))
      .orderBy(asc(tables.section), asc(tables.table_number))
    if (section) rows = rows.filter(t => t.section === section)
    return reply.send({ success: true, data: rows })
  })

  // GET /api/tables/sections  — registered before /:id to avoid param conflict
  fastify.get('/sections', async (_req: FastifyRequest, reply) => {
    const rows = await db.selectDistinct({ section: tables.section }).from(tables)
      .where(eq(tables.tenant_id, DEMO_TENANT))
      .orderBy(asc(tables.section))
    return reply.send({ success: true, data: rows.map(r => r.section) })
  })

  // GET /api/tables/:id
  fastify.get('/:id', async (req: FastifyRequest, reply) => {
    const { id } = req.params as { id: string }
    const [table] = await db.select().from(tables)
      .where(and(eq(tables.id, id), eq(tables.tenant_id, DEMO_TENANT)))
    if (!table) return reply.status(404).send({ success: false, error: 'Table not found' })
    return reply.send({ success: true, data: table })
  })

  // PATCH /api/tables/:id/status
  fastify.patch('/:id/status', async (req: FastifyRequest, reply) => {
    const { id } = req.params as { id: string }
    const { status, currentOrderId } = req.body as { status: string; currentOrderId?: string | null }
    const [updated] = await db.update(tables)
      .set({
        status: status as typeof tables.$inferSelect['status'],
        current_order_id: currentOrderId ?? null,
        updated_at: new Date(),
      })
      .where(and(eq(tables.id, id), eq(tables.tenant_id, DEMO_TENANT)))
      .returning()
    if (!updated) return reply.status(404).send({ success: false, error: 'Table not found' })
    return reply.send({ success: true, data: updated })
  })
}
