import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { db } from '../db/client.js'
import { menu_categories, menu_items } from '../db/schema.js'
import { eq, and, asc } from 'drizzle-orm'
import { menuCategorySchema, menuItemSchema } from '@restopos/validators'
import { randomUUID } from 'crypto'

const DEMO_TENANT = '00000000-0000-0000-0000-000000000001'

export default async function menuRoutes(fastify: FastifyInstance) {
  // GET /api/menu/categories
  fastify.get('/categories', async (_req: FastifyRequest, reply: FastifyReply) => {
    const cats = await db.select().from(menu_categories)
      .where(and(eq(menu_categories.tenant_id, DEMO_TENANT), eq(menu_categories.is_active, true)))
      .orderBy(asc(menu_categories.display_order))
    return reply.send({ success: true, data: cats })
  })

  // POST /api/menu/categories
  fastify.post('/categories', async (req: FastifyRequest, reply: FastifyReply) => {
    const parsed = menuCategorySchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: parsed.error.issues[0]?.message })
    }
    const [cat] = await db.insert(menu_categories).values({
      id: randomUUID(),
      tenant_id: DEMO_TENANT,
      name: parsed.data.name,
      display_order: parsed.data.displayOrder ?? 0,
      color: parsed.data.color ?? null,
      is_active: parsed.data.isActive ?? true,
      created_at: new Date(),
      updated_at: new Date(),
    }).returning()
    return reply.status(201).send({ success: true, data: cat })
  })

  // PATCH /api/menu/categories/:id
  fastify.patch('/categories/:id', async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string }
    const body = req.body as Record<string, unknown>
    const [updated] = await db.update(menu_categories)
      .set({ ...body, updated_at: new Date() })
      .where(and(eq(menu_categories.id, id), eq(menu_categories.tenant_id, DEMO_TENANT)))
      .returning()
    if (!updated) return reply.status(404).send({ success: false, error: 'Category not found' })
    return reply.send({ success: true, data: updated })
  })

  // DELETE /api/menu/categories/:id
  fastify.delete('/categories/:id', async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string }
    await db.delete(menu_categories)
      .where(and(eq(menu_categories.id, id), eq(menu_categories.tenant_id, DEMO_TENANT)))
    return reply.send({ success: true })
  })

  // GET /api/menu/items  (?categoryId=, ?search=, ?favourites=true)
  fastify.get('/items', async (req: FastifyRequest, reply: FastifyReply) => {
    const q = req.query as { categoryId?: string; search?: string; favourites?: string }
    const conditions: Parameters<typeof and>[0][] = [
      eq(menu_items.tenant_id, DEMO_TENANT),
      eq(menu_items.is_active, true),
    ]
    if (q.categoryId) conditions.push(eq(menu_items.category_id, q.categoryId))
    if (q.favourites === 'true') conditions.push(eq(menu_items.is_favourite, true))

    let rows = await db.select().from(menu_items)
      .where(and(...conditions))
      .orderBy(asc(menu_items.name))

    if (q.search) {
      const s = q.search.toLowerCase()
      rows = rows.filter(r =>
        r.name.toLowerCase().includes(s) ||
        (r.short_code ?? '').toLowerCase().includes(s)
      )
    }
    return reply.send({ success: true, data: rows })
  })

  // GET /api/menu/items/:id
  fastify.get('/items/:id', async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string }
    const [item] = await db.select().from(menu_items)
      .where(and(eq(menu_items.id, id), eq(menu_items.tenant_id, DEMO_TENANT)))
    if (!item) return reply.status(404).send({ success: false, error: 'Item not found' })
    return reply.send({ success: true, data: item })
  })

  // POST /api/menu/items
  fastify.post('/items', async (req: FastifyRequest, reply: FastifyReply) => {
    const parsed = menuItemSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: parsed.error.issues[0]?.message })
    }
    const d = parsed.data
    const [item] = await db.insert(menu_items).values({
      id: randomUUID(),
      tenant_id: DEMO_TENANT,
      category_id: d.categoryId,
      name: d.name,
      online_name: d.onlineName ?? null,
      short_code: d.shortCode ?? null,
      price: String(d.price),
      variants: d.variants ?? [],
      tax_id: d.taxId ?? null,
      food_type: d.foodType ?? 'veg',
      is_favourite: d.isFavourite ?? false,
      is_active: d.isActive ?? true,
      created_at: new Date(),
      updated_at: new Date(),
    }).returning()
    return reply.status(201).send({ success: true, data: item })
  })

  // PATCH /api/menu/items/:id
  fastify.patch('/items/:id', async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string }
    const body = req.body as Record<string, unknown>
    const [updated] = await db.update(menu_items)
      .set({ ...body, updated_at: new Date() })
      .where(and(eq(menu_items.id, id), eq(menu_items.tenant_id, DEMO_TENANT)))
      .returning()
    if (!updated) return reply.status(404).send({ success: false, error: 'Item not found' })
    return reply.send({ success: true, data: updated })
  })

  // DELETE /api/menu/items/:id
  fastify.delete('/items/:id', async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string }
    await db.delete(menu_items)
      .where(and(eq(menu_items.id, id), eq(menu_items.tenant_id, DEMO_TENANT)))
    return reply.send({ success: true })
  })

  // PATCH /api/menu/items/:id/toggle
  fastify.patch('/items/:id/toggle', async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string }
    const [current] = await db.select({ isActive: menu_items.is_active }).from(menu_items)
      .where(and(eq(menu_items.id, id), eq(menu_items.tenant_id, DEMO_TENANT)))
    if (!current) return reply.status(404).send({ success: false, error: 'Item not found' })
    const [updated] = await db.update(menu_items)
      .set({ is_active: !current.isActive, updated_at: new Date() })
      .where(eq(menu_items.id, id))
      .returning()
    return reply.send({ success: true, data: updated })
  })
}
