import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { buildApp, DEMO_TENANT, ORDER_ID, TABLE_ID } from './setup.js'

vi.mock('../db/client.js', () => ({
  db: { select: vi.fn(), insert: vi.fn(), update: vi.fn() },
}))

import { db } from '../db/client.js'

const DEVICE_ID = 'device-desktop-001'
const SYNC_EVENT_ID = '70000000-0000-0000-0000-000000000001'
const LOG_ID = '80000000-0000-0000-0000-000000000001'

const orderPayload = {
  id: ORDER_ID,
  bill_number: 'ORD-0001',
  type: 'dine-in',
  status: 'active',
  table_id: TABLE_ID,
  subtotal: 300,
  tax_total: 15,
  discount_amount: 0,
  total: 315,
  payment_mode: null,
  is_synced: 0,
  created_at: '2024-01-01T10:00:00.000Z',
  updated_at: '2024-01-01T10:00:00.000Z',
  settled_at: null,
}

function makeSyncEvent(overrides = {}) {
  return {
    id: SYNC_EVENT_ID,
    tenantId: DEMO_TENANT,
    deviceId: DEVICE_ID,
    operation: 'create',
    entity: 'order',
    entityId: ORDER_ID,
    payload: orderPayload,
    timestamp: '2024-01-01T10:00:00.000Z',
    synced: false,
    ...overrides,
  }
}

// Insert chain that supports .returning()
function insertChainReturning(returning: unknown[]) {
  const c: Record<string, unknown> = {}
  c.values = vi.fn().mockReturnValue(c)
  c.onConflictDoUpdate = vi.fn().mockReturnValue(c)
  c.onConflictDoNothing = vi.fn().mockReturnValue(c)
  c.returning = vi.fn().mockResolvedValue(returning)
  return c as never
}

function updateChain() {
  const c: Record<string, unknown> = {}
  c.set = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockResolvedValue([])
  return c as never
}

function selectCountChain(n: number) {
  const c: Record<string, unknown> = {}
  c.from = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockResolvedValue([{ total: n }])
  return c as never
}

// ─── POST /api/sync ───────────────────────────────────────────────────────────

describe('POST /api/sync', () => {
  let app: Awaited<ReturnType<typeof buildApp>>

  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('returns 400 when events array is missing', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: { deviceId: DEVICE_ID },
    })
    expect(res.statusCode).toBe(400)
    expect(res.json().error).toMatch(/events/)
  })

  it('returns 400 when events is empty array', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: { deviceId: DEVICE_ID, events: [] },
    })
    expect(res.statusCode).toBe(400)
  })

  it('processes a valid order create event and returns processed=1', async () => {
    vi.mocked(db.insert)
      .mockReturnValueOnce(insertChainReturning([{ id: LOG_ID }])) // sync_events log
      .mockReturnValueOnce(insertChainReturning([]))               // orders upsert

    vi.mocked(db.update).mockReturnValue(updateChain()) // mark synced

    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: { deviceId: DEVICE_ID, events: [makeSyncEvent()] },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json().processed).toBe(1)
    expect(res.json().failed).toHaveLength(0)
  })

  it('processes an order update event', async () => {
    vi.mocked(db.insert).mockReturnValueOnce(insertChainReturning([{ id: LOG_ID }]))
    vi.mocked(db.update)
      .mockReturnValueOnce(updateChain()) // orders update
      .mockReturnValueOnce(updateChain()) // mark synced

    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: {
        deviceId: DEVICE_ID,
        events: [makeSyncEvent({
          operation: 'update',
          payload: { status: 'settled', payment_mode: 'cash', total: 315, tip: 0, discount_amount: 0, settled_at: '2024-01-01T11:00:00.000Z' },
        })],
      },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json().processed).toBe(1)
  })

  it('handles a batch of multiple events — all succeed', async () => {
    const kotPayload = {
      id: '50000000-0000-0000-0000-000000000001',
      order_id: ORDER_ID, kot_number: 1,
      items: '[{"menuItemId":"item-bev1","qty":2}]',
      status: 'pending',
      created_at: '2024-01-01T10:01:00.000Z', updated_at: '2024-01-01T10:01:00.000Z',
    }

    // order create: insert log + insert order + mark synced
    // kot create: insert log + insert kot + mark synced
    vi.mocked(db.insert)
      .mockReturnValueOnce(insertChainReturning([{ id: LOG_ID }]))
      .mockReturnValueOnce(insertChainReturning([]))
      .mockReturnValueOnce(insertChainReturning([{ id: '80000000-0000-0000-0000-000000000002' }]))
      .mockReturnValueOnce(insertChainReturning([]))

    vi.mocked(db.update)
      .mockReturnValue(updateChain())

    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: {
        deviceId: DEVICE_ID,
        events: [
          makeSyncEvent(),
          makeSyncEvent({
            id: '70000000-0000-0000-0000-000000000002',
            entity: 'kot',
            entityId: kotPayload.id,
            payload: kotPayload,
          }),
        ],
      },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json().processed).toBe(2)
    expect(res.json().failed).toHaveLength(0)
  })

  it('records failed event without aborting the rest', async () => {
    // First event: log insert throws on .returning()
    vi.mocked(db.insert)
      .mockReturnValueOnce({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockRejectedValue(new Error('DB error')),
        }),
      } as never)
      // Second event: succeeds
      .mockReturnValueOnce(insertChainReturning([{ id: LOG_ID }]))
      .mockReturnValueOnce(insertChainReturning([]))

    vi.mocked(db.update).mockReturnValue(updateChain())

    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: {
        deviceId: DEVICE_ID,
        events: [
          makeSyncEvent({ id: SYNC_EVENT_ID }),
          makeSyncEvent({ id: '70000000-0000-0000-0000-000000000002' }),
        ],
      },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json().processed).toBe(1)
    expect(res.json().failed).toHaveLength(1)
    expect(res.json().failed[0].eventId).toBe(SYNC_EVENT_ID)
    expect(res.json().failed[0].error).toMatch(/DB error/)
  })

  it('ignores non-UUID table_id in order payload (sets null)', async () => {
    vi.mocked(db.insert)
      .mockReturnValueOnce(insertChainReturning([{ id: LOG_ID }]))
      .mockReturnValueOnce(insertChainReturning([]))

    vi.mocked(db.update).mockReturnValue(updateChain())

    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: {
        deviceId: DEVICE_ID,
        events: [makeSyncEvent({ payload: { ...orderPayload, table_id: 'tbl-ac1' } })],
      },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json().processed).toBe(1)

    // Verify the insert was called with null for table_id
    const insertMock = vi.mocked(db.insert)
    const valuesCalled = (insertMock.mock.results[1]?.value as any)?.values
    const insertedValues = valuesCalled?.mock?.calls[0]?.[0]
    expect(insertedValues?.table_id).toBeNull()
  })

  it('returns 200 with processed=0 and failed entry for unsupported entity', async () => {
    vi.mocked(db.insert).mockReturnValueOnce(insertChainReturning([{ id: LOG_ID }]))
    vi.mocked(db.update).mockReturnValue(updateChain())

    const res = await app.inject({
      method: 'POST', url: '/api/sync',
      payload: {
        deviceId: DEVICE_ID,
        events: [makeSyncEvent({ entity: 'expense' })],
      },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json().processed).toBe(0)
    expect(res.json().failed).toHaveLength(1)
    expect(res.json().failed[0].error).toMatch(/Unsupported entity/)
  })
})

// ─── GET /api/sync/status ─────────────────────────────────────────────────────

describe('GET /api/sync/status', () => {
  let app: Awaited<ReturnType<typeof buildApp>>

  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('returns pendingEvents count from sync_events', async () => {
    vi.mocked(db.select).mockReturnValueOnce(selectCountChain(7))

    const res = await app.inject({ method: 'GET', url: '/api/sync/status' })
    expect(res.statusCode).toBe(200)
    expect(res.json().pendingEvents).toBe(7)
  })

  it('returns 0 when no pending events', async () => {
    vi.mocked(db.select).mockReturnValueOnce(selectCountChain(0))

    const res = await app.inject({ method: 'GET', url: '/api/sync/status' })
    expect(res.statusCode).toBe(200)
    expect(res.json().pendingEvents).toBe(0)
  })
})
