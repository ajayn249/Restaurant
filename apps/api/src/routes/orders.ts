import type { FastifyInstance, FastifyRequest } from 'fastify'
import { db } from '../db/client.js'
import { orders, order_items, kots, tables, menu_items } from '../db/schema.js'
import { eq, and, asc, desc, sql, inArray } from 'drizzle-orm'
import { createOrderSchema, settleOrderSchema } from '@restopos/validators'
import { randomUUID } from 'crypto'

const DEMO_TENANT = '00000000-0000-0000-0000-000000000001'

async function getNextBillNumber(): Promise<string> {
  const [last] = await db
    .select({ billNumber: orders.bill_number })
    .from(orders)
    .where(eq(orders.tenant_id, DEMO_TENANT))
    .orderBy(desc(orders.created_at))
    .limit(1)
  const n = last ? parseInt(last.billNumber.replace('ORD-', ''), 10) + 1 : 1
  return `ORD-${String(n).padStart(4, '0')}`
}

export default async function orderRoutes(fastify: FastifyInstance) {
  // GET /api/orders  (?status= ?type= ?limit=)
  fastify.get('/', async (req: FastifyRequest, reply) => {
    const q = req.query as { status?: string; type?: string; limit?: string }
    let rows = await db.select().from(orders)
      .where(eq(orders.tenant_id, DEMO_TENANT))
      .orderBy(desc(orders.created_at))
      .limit(parseInt(q.limit ?? '50', 10))
    if (q.status) rows = rows.filter(o => o.status === q.status)
    if (q.type) rows = rows.filter(o => o.type === q.type)
    return reply.send({ success: true, data: rows })
  })

  // POST /api/orders — create order
  fastify.post('/', async (req: FastifyRequest, reply) => {
    const parsed = createOrderSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: parsed.error.issues[0]?.message })
    }
    const { type, tableId, items: reqItems } = parsed.data

    // Resolve prices from DB
    const itemIds = reqItems.map(i => i.menuItemId)
    const dbItems = await db.select().from(menu_items).where(inArray(menu_items.id, itemIds))
    const priceMap = new Map(dbItems.map(i => [i.id, parseFloat(i.price)]))

    const orderId = randomUUID()
    const billNumber = await getNextBillNumber()
    let subtotal = 0

    const orderItemsData = reqItems.map(i => {
      const unitPrice = priceMap.get(i.menuItemId) ?? 0
      subtotal += unitPrice * i.qty
      return {
        id: randomUUID(),
        order_id: orderId,
        menu_item_id: i.menuItemId,
        menu_item_name: dbItems.find(d => d.id === i.menuItemId)?.name ?? 'Unknown',
        qty: i.qty,
        unit_price: String(unitPrice),
        addons: (i.addons ?? []) as unknown[],
        note: i.note ?? null,
        kot_id: null,
      }
    })

    const taxTotal = Math.round(subtotal * 0.05 * 100) / 100
    const total = subtotal + taxTotal

    const [order] = await db.insert(orders).values({
      id: orderId,
      tenant_id: DEMO_TENANT,
      bill_number: billNumber,
      type: type as typeof orders.$inferInsert['type'],
      status: 'active',
      table_id: tableId ?? null,
      subtotal: String(subtotal),
      tax_total: String(taxTotal),
      discount_amount: '0',
      service_charge: '0',
      round_off: '0',
      tip: '0',
      total: String(total),
      is_synced: false,
      created_at: new Date(),
      updated_at: new Date(),
    }).returning()

    await db.insert(order_items).values(orderItemsData)

    // Update table status to running for dine-in
    if (tableId && type === 'dine-in') {
      await db.update(tables)
        .set({ status: 'running', current_order_id: orderId, updated_at: new Date() })
        .where(and(eq(tables.id, tableId), eq(tables.tenant_id, DEMO_TENANT)))
    }

    const items = await db.select().from(order_items).where(eq(order_items.order_id, orderId))
    return reply.status(201).send({ success: true, data: { ...order, items } })
  })

  // GET /api/orders/:id
  fastify.get('/:id', async (req: FastifyRequest, reply) => {
    const { id } = req.params as { id: string }
    const [order] = await db.select().from(orders)
      .where(and(eq(orders.id, id), eq(orders.tenant_id, DEMO_TENANT)))
    if (!order) return reply.status(404).send({ success: false, error: 'Order not found' })
    const items = await db.select().from(order_items).where(eq(order_items.order_id, id))
    const orderKots = await db.select().from(kots)
      .where(eq(kots.order_id, id))
      .orderBy(asc(kots.kot_number))
    return reply.send({ success: true, data: { ...order, items, kots: orderKots } })
  })

  // POST /api/orders/:id/kot — create a KOT for unsent items
  fastify.post('/:id/kot', async (req: FastifyRequest, reply) => {
    const { id } = req.params as { id: string }

    const unsentItems = await db.select().from(order_items)
      .where(and(eq(order_items.order_id, id), sql`${order_items.kot_id} IS NULL`))
    if (!unsentItems.length) {
      return reply.status(400).send({ success: false, error: 'No new items to send to kitchen' })
    }

    const [lastKot] = await db
      .select({ num: sql<number>`MAX(${kots.kot_number})` })
      .from(kots)
      .where(eq(kots.order_id, id))
    const kotNumber = ((lastKot?.num) ?? 0) + 1
    const kotId = randomUUID()

    const kotItems = unsentItems.map(i => ({
      menuItemId: i.menu_item_id,
      menuItemName: i.menu_item_name,
      qty: i.qty,
      note: i.note,
    }))

    const [kot] = await db.insert(kots).values({
      id: kotId,
      order_id: id,
      tenant_id: DEMO_TENANT,
      kot_number: kotNumber,
      items: kotItems,
      status: 'pending',
      created_at: new Date(),
      updated_at: new Date(),
    }).returning()

    // Mark order items as belonging to this KOT
    const unsentIds = unsentItems.map(i => i.id)
    await db.update(order_items).set({ kot_id: kotId }).where(inArray(order_items.id, unsentIds))

    // Update order status
    await db.update(orders)
      .set({ status: 'kot-sent', updated_at: new Date() })
      .where(eq(orders.id, id))

    // Update table to running-kot
    const [order] = await db
      .select({ tableId: orders.table_id, type: orders.type })
      .from(orders)
      .where(eq(orders.id, id))
    if (order?.tableId && order.type === 'dine-in') {
      await db.update(tables)
        .set({ status: 'running-kot', updated_at: new Date() })
        .where(eq(tables.id, order.tableId))
    }

    return reply.status(201).send({ success: true, data: kot })
  })

  // POST /api/orders/:id/settle
  fastify.post('/:id/settle', async (req: FastifyRequest, reply) => {
    const { id } = req.params as { id: string }
    const parsed = settleOrderSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: parsed.error.issues[0]?.message })
    }
    const { paymentMode, discountAmount, tip } = parsed.data

    const [order] = await db.select().from(orders)
      .where(and(eq(orders.id, id), eq(orders.tenant_id, DEMO_TENANT)))
    if (!order) return reply.status(404).send({ success: false, error: 'Order not found' })

    const discount = discountAmount ?? 0
    const tipAmount = tip ?? 0
    const newTotal = parseFloat(order.total) - discount + tipAmount

    const [updated] = await db.update(orders).set({
      status: 'settled',
      payment_mode: paymentMode as typeof orders.$inferInsert['payment_mode'],
      discount_amount: String(discount),
      tip: String(tipAmount),
      total: String(newTotal),
      settled_at: new Date(),
      updated_at: new Date(),
    }).where(eq(orders.id, id)).returning()

    if (order.table_id) {
      await db.update(tables)
        .set({ status: 'paid', updated_at: new Date() })
        .where(eq(tables.id, order.table_id))
    }
    return reply.send({ success: true, data: updated })
  })

  // POST /api/orders/:id/cancel
  fastify.post('/:id/cancel', async (req: FastifyRequest, reply) => {
    const { id } = req.params as { id: string }
    const [order] = await db.select({ tableId: orders.table_id, type: orders.type })
      .from(orders)
      .where(eq(orders.id, id))
    if (!order) return reply.status(404).send({ success: false, error: 'Order not found' })
    await db.update(orders)
      .set({ status: 'cancelled', updated_at: new Date() })
      .where(eq(orders.id, id))
    if (order.tableId) {
      await db.update(tables)
        .set({ status: 'available', current_order_id: null, updated_at: new Date() })
        .where(eq(tables.id, order.tableId))
    }
    return reply.send({ success: true })
  })
}
