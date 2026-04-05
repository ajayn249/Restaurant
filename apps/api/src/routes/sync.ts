import type { FastifyPluginAsync } from "fastify"
import { db } from '../db/client.js'
import { orders, order_items, kots, tables, sync_events } from '../db/schema.js'
import { eq, count } from 'drizzle-orm'
import type { SyncBatchRequest, SyncBatchResponse, SyncEvent } from '@restopos/types'

const DEMO_TENANT = '00000000-0000-0000-0000-000000000001'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function toUuidOrNull(v: unknown): string | null {
  return typeof v === 'string' && UUID_RE.test(v) ? v : null
}

async function processEvent(event: SyncEvent): Promise<void> {
  const p = event.payload
  const now = new Date()

  switch (event.entity) {
    case 'order': {
      if (event.operation === 'create') {
        await db.insert(orders).values({
          id: event.entityId,
          tenant_id: DEMO_TENANT,
          bill_number: String(p['bill_number'] ?? ''),
          type: (p['type'] as typeof orders.$inferInsert['type']) ?? 'dine-in',
          status: (p['status'] as typeof orders.$inferInsert['status']) ?? 'active',
          table_id: toUuidOrNull(p['table_id']),
          subtotal: String(p['subtotal'] ?? 0),
          tax_total: String(p['tax_total'] ?? 0),
          discount_amount: String(p['discount_amount'] ?? 0),
          service_charge: '0',
          round_off: '0',
          tip: String(p['tip'] ?? 0),
          total: String(p['total'] ?? 0),
          payment_mode: (p['payment_mode'] as typeof orders.$inferInsert['payment_mode']) ?? null,
          is_synced: true,
          created_at: p['created_at'] ? new Date(p['created_at'] as string) : now,
          updated_at: now,
          settled_at: p['settled_at'] ? new Date(p['settled_at'] as string) : null,
        }).onConflictDoUpdate({
          target: orders.id,
          set: {
            status: (p['status'] as typeof orders.$inferInsert['status']) ?? 'active',
            payment_mode: (p['payment_mode'] as typeof orders.$inferInsert['payment_mode']) ?? null,
            total: String(p['total'] ?? 0),
            is_synced: true,
            updated_at: now,
          },
        })
      } else if (event.operation === 'update') {
        await db.update(orders).set({
          status: (p['status'] as typeof orders.$inferInsert['status']) ?? undefined,
          payment_mode: (p['payment_mode'] as typeof orders.$inferInsert['payment_mode']) ?? undefined,
          discount_amount: p['discount_amount'] != null ? String(p['discount_amount']) : undefined,
          tip: p['tip'] != null ? String(p['tip']) : undefined,
          total: p['total'] != null ? String(p['total']) : undefined,
          settled_at: p['settled_at'] ? new Date(p['settled_at'] as string) : undefined,
          is_synced: true,
          updated_at: now,
        }).where(eq(orders.id, event.entityId))
      }
      break
    }

    case 'order_item': {
      if (event.operation === 'create') {
        const addons = typeof p['addons'] === 'string'
          ? JSON.parse(p['addons'] as string)
          : ((p['addons'] as unknown[]) ?? [])
        await db.insert(order_items).values({
          id: event.entityId,
          order_id: String(p['order_id']),
          menu_item_id: String(p['menu_item_id']),
          menu_item_name: String(p['menu_item_name'] ?? ''),
          qty: Number(p['qty'] ?? 1),
          unit_price: String(p['unit_price'] ?? 0),
          addons,
          note: (p['note'] as string) ?? null,
          kot_id: toUuidOrNull(p['kot_id']),
        }).onConflictDoNothing()
      }
      break
    }

    case 'kot': {
      const kotItems = typeof p['items'] === 'string'
        ? JSON.parse(p['items'] as string)
        : ((p['items'] as unknown[]) ?? [])
      if (event.operation === 'create') {
        await db.insert(kots).values({
          id: event.entityId,
          order_id: String(p['order_id']),
          tenant_id: DEMO_TENANT,
          kot_number: Number(p['kot_number'] ?? 1),
          items: kotItems,
          status: (p['status'] as typeof kots.$inferInsert['status']) ?? 'pending',
          printed_at: p['printed_at'] ? new Date(p['printed_at'] as string) : null,
          ready_at: p['ready_at'] ? new Date(p['ready_at'] as string) : null,
          created_at: p['created_at'] ? new Date(p['created_at'] as string) : now,
          updated_at: now,
        }).onConflictDoNothing()
      } else if (event.operation === 'update') {
        await db.update(kots).set({
          status: (p['status'] as typeof kots.$inferInsert['status']),
          updated_at: now,
        }).where(eq(kots.id, event.entityId))
      }
      break
    }

    case 'table': {
      if (event.operation === 'update') {
        await db.update(tables).set({
          status: (p['status'] as typeof tables.$inferInsert['status']),
          current_order_id: toUuidOrNull(p['current_order_id']),
          updated_at: now,
        }).where(eq(tables.id, event.entityId))
      }
      break
    }

    default:
      throw new Error(`Unsupported entity: ${event.entity}`)
  }
}

const syncRoutes: FastifyPluginAsync = async (fastify) => {
  // POST /api/sync — batch sync endpoint for offline operations
  fastify.post("/", async (request, reply) => {
    const body = request.body as SyncBatchRequest
    if (!body?.events?.length) {
      return reply.code(400).send({ error: 'events array is required' })
    }

    const response: SyncBatchResponse = { processed: 0, failed: [] }

    for (const event of body.events) {
      const tenantId = event.tenantId ?? DEMO_TENANT
      let logId: string | undefined

      try {
        const [logEntry] = await db.insert(sync_events).values({
          tenant_id: tenantId,
          device_id: body.deviceId ?? 'unknown',
          operation: event.operation as typeof sync_events.$inferInsert['operation'],
          entity: event.entity as typeof sync_events.$inferInsert['entity'],
          entity_id: event.entityId,
          payload: event.payload,
          timestamp: event.timestamp ? new Date(event.timestamp) : new Date(),
          synced: false,
        }).returning({ id: sync_events.id })

        logId = logEntry?.id

        await processEvent(event)

        if (logId) {
          await db.update(sync_events).set({ synced: true }).where(eq(sync_events.id, logId))
        }

        response.processed++
      } catch (err) {
        response.failed.push({
          eventId: event.id,
          error: err instanceof Error ? err.message : String(err),
        })
      }
    }

    return reply.send(response)
  })

  // GET /api/sync/status — returns total unsynced event count for this tenant
  fastify.get("/status", async (_request, reply) => {
    const [row] = await db
      .select({ total: count() })
      .from(sync_events)
      .where(eq(sync_events.synced, false))
    return reply.send({ pendingEvents: Number(row?.total ?? 0) })
  })
}

export default syncRoutes
