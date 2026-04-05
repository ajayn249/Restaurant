import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { buildApp, DEMO_TENANT, ORDER_ID, KOT_ID, TABLE_ID } from './setup.js'

vi.mock('../db/client.js', () => ({ db: { select: vi.fn(), insert: vi.fn(), update: vi.fn() } }))

import { db } from '../db/client.js'

const mockKot = {
  id: KOT_ID, order_id: ORDER_ID, tenant_id: DEMO_TENANT,
  kot_number: 1, status: 'pending',
  items: [{ menuItemId: '20000000-0000-0000-0000-000000000001', qty: 2 }],
  ready_at: null, created_at: new Date(), updated_at: new Date(),
}

const mockUnsentItem = {
  id: '60000000-0000-0000-0000-000000000001',
  order_id: ORDER_ID, menu_item_id: '20000000-0000-0000-0000-000000000001',
  menu_item_name: 'Masala Chai', qty: 2,
  unit_price: '40.00', addons: [], note: null, kot_id: null,
}

function flexChain(rows: unknown[]) {
  const c: Record<string, unknown> = {}
  c.from = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockReturnValue(c)
  c.orderBy = vi.fn().mockReturnValue(c)
  c.limit = vi.fn().mockResolvedValue(rows)
  ;(c as unknown as Promise<unknown[]>).then = (resolve, reject) =>
    Promise.resolve(rows).then(resolve, reject)
  return c as never
}

function updateChain(returning: unknown[]) {
  const c: Record<string, unknown> = {}
  c.set = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockReturnValue(c)
  c.returning = vi.fn().mockResolvedValue(returning)
  ;(c as unknown as Promise<unknown[]>).then = (resolve, reject) =>
    Promise.resolve(returning).then(resolve, reject)
  return c as never
}

describe('GET /api/kots', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.select).mockReturnValue(flexChain([mockKot]))
  })
  afterAll(() => app.close())

  it('returns all KOTs ordered by created_at', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/kots' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data[0].kot_number).toBe(1)
    expect(res.json().data[0].status).toBe('pending')
  })

  it('filters KOTs by status in-memory', async () => {
    vi.mocked(db.select).mockReturnValue(flexChain([
      mockKot,
      { ...mockKot, id: 'other', status: 'ready' },
    ]))
    const res = await app.inject({ method: 'GET', url: '/api/kots?status=pending' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data).toHaveLength(1)
    expect(res.json().data[0].status).toBe('pending')
  })

  it('returns empty array when no KOTs', async () => {
    vi.mocked(db.select).mockReturnValue(flexChain([]))
    const res = await app.inject({ method: 'GET', url: '/api/kots' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data).toHaveLength(0)
  })
})

describe('PATCH /api/kots/:id/status', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('updates KOT to preparing status', async () => {
    vi.mocked(db.update).mockReturnValueOnce(updateChain([{ ...mockKot, status: 'preparing' }]))

    const res = await app.inject({
      method: 'PATCH', url: `/api/kots/${KOT_ID}/status`,
      payload: { status: 'preparing' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.status).toBe('preparing')
  })

  it('sets ready_at timestamp when transitioning to ready', async () => {
    const readyAt = new Date()
    vi.mocked(db.update)
      .mockReturnValueOnce(updateChain([{ ...mockKot, status: 'ready', ready_at: readyAt, order_id: ORDER_ID }]))
      .mockReturnValueOnce(updateChain([]))  // order status update

    const res = await app.inject({
      method: 'PATCH', url: `/api/kots/${KOT_ID}/status`,
      payload: { status: 'ready' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.status).toBe('ready')
    expect(res.json().data.ready_at).toBeTruthy()
  })

  it('triggers order food-ready update when KOT becomes ready', async () => {
    vi.mocked(db.update)
      .mockReturnValueOnce(updateChain([{ ...mockKot, status: 'ready', ready_at: new Date(), order_id: ORDER_ID }]))
      .mockReturnValueOnce(updateChain([{ id: ORDER_ID, status: 'food-ready' }]))

    await app.inject({
      method: 'PATCH', url: `/api/kots/${KOT_ID}/status`,
      payload: { status: 'ready' },
    })
    // db.update called twice: once for KOT, once for order
    expect(vi.mocked(db.update)).toHaveBeenCalledTimes(2)
  })

  it('does NOT update order when transitioning to preparing (not ready)', async () => {
    vi.mocked(db.update).mockReturnValueOnce(updateChain([{ ...mockKot, status: 'preparing' }]))

    await app.inject({
      method: 'PATCH', url: `/api/kots/${KOT_ID}/status`,
      payload: { status: 'preparing' },
    })
    expect(vi.mocked(db.update)).toHaveBeenCalledTimes(1)
  })

  it('returns 404 when KOT not found', async () => {
    vi.mocked(db.update).mockReturnValueOnce(updateChain([]))

    const res = await app.inject({
      method: 'PATCH', url: '/api/kots/00000000-0000-0000-0000-000000000000/status',
      payload: { status: 'preparing' },
    })
    expect(res.statusCode).toBe(404)
  })
})

describe('POST /api/orders/:id/kot', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('creates KOT from unsent order items', async () => {
    vi.mocked(db.select)
      .mockReturnValueOnce(flexChain([mockUnsentItem]))          // unsent items
      .mockReturnValueOnce(flexChain([{ num: 0 }]))              // MAX(kot_number)
      .mockReturnValueOnce(flexChain([{ tableId: TABLE_ID, type: 'dine-in' }])) // order table info

    vi.mocked(db.insert).mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([{ ...mockKot, kot_number: 1 }]),
      }),
    } as never)

    vi.mocked(db.update)
      .mockReturnValueOnce(updateChain([]))  // mark items with kot_id
      .mockReturnValueOnce(updateChain([]))  // update order status
      .mockReturnValueOnce(updateChain([]))  // update table status

    const res = await app.inject({ method: 'POST', url: `/api/orders/${ORDER_ID}/kot` })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.kot_number).toBe(1)
    expect(res.json().data.status).toBe('pending')
  })

  it('returns 400 when all items already have a KOT', async () => {
    vi.mocked(db.select).mockReturnValueOnce(flexChain([]))  // no unsent items

    const res = await app.inject({ method: 'POST', url: `/api/orders/${ORDER_ID}/kot` })
    expect(res.statusCode).toBe(400)
    expect(res.json().error).toBe('No new items to send to kitchen')
  })

  it('increments KOT number for subsequent KOTs', async () => {
    vi.mocked(db.select)
      .mockReturnValueOnce(flexChain([mockUnsentItem]))
      .mockReturnValueOnce(flexChain([{ num: 2 }]))  // 2 existing KOTs → next is 3
      .mockReturnValueOnce(flexChain([{ tableId: null, type: 'delivery' }]))

    vi.mocked(db.insert).mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([{ ...mockKot, kot_number: 3 }]),
      }),
    } as never)

    vi.mocked(db.update)
      .mockReturnValue(updateChain([]))

    const res = await app.inject({ method: 'POST', url: `/api/orders/${ORDER_ID}/kot` })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.kot_number).toBe(3)
  })
})
