import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { buildApp, DEMO_TENANT, TABLE_ID, ORDER_ID, ITEM_ID } from './setup.js'

vi.mock('../db/client.js', () => ({ db: { select: vi.fn(), insert: vi.fn(), update: vi.fn() } }))

import { db } from '../db/client.js'

const mockOrder = {
  id: ORDER_ID, tenant_id: DEMO_TENANT, bill_number: 'ORD-0001',
  type: 'dine-in', status: 'active', table_id: TABLE_ID,
  subtotal: '300.00', tax_total: '15.00', total: '315.00',
  discount_amount: '0', service_charge: '0', round_off: '0', tip: '0',
  payment_mode: null, settled_at: null, is_synced: false,
  created_at: new Date(), updated_at: new Date(),
}

const mockOrderItem = {
  id: '60000000-0000-0000-0000-000000000001',
  order_id: ORDER_ID, menu_item_id: ITEM_ID,
  menu_item_name: 'Masala Chai', qty: 2,
  unit_price: '40.00', addons: [], note: null, kot_id: null,
}

const mockMenuItem = { id: ITEM_ID, name: 'Masala Chai', price: '40.00' }

/**
 * A thenable chain that supports all Drizzle query patterns:
 *   .from().where()                   → resolves via thenable
 *   .from().where().orderBy().limit() → resolves via .limit()
 *   .from().where().orderBy()         → resolves via thenable
 */
function flexChain(rows: unknown[]) {
  const c: Record<string, unknown> = {}
  c.from = () => c
  c.where = () => c
  c.orderBy = () => c
  c.limit = () => Promise.resolve(rows)
  ;(c as unknown as Promise<unknown[]>).then = (resolve: any, reject: any) =>
    Promise.resolve(rows).then(resolve, reject)
  return c as never
}

function insertChain(returning: unknown) {
  const c: Record<string, unknown> = {}
  c.values = vi.fn().mockReturnValue(c)
  c.returning = vi.fn().mockResolvedValue([returning])
  return c as never
}

function insertNoReturn() {
  const c: Record<string, unknown> = {}
  c.values = vi.fn().mockResolvedValue([])
  return c as never
}

function updateChain(returning: unknown[]) {
  const c: Record<string, unknown> = {}
  c.set = () => c
  c.where = () => c
  c.returning = () => Promise.resolve(returning)
  ;(c as unknown as Promise<unknown[]>).then = (resolve: any, reject: any) =>
    Promise.resolve(returning).then(resolve, reject)
  return c as never
}

describe('GET /api/orders', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.select).mockReturnValue(flexChain([mockOrder]))
  })
  afterAll(() => app.close())

  it('returns 200 with orders', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/orders' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data[0].bill_number).toBe('ORD-0001')
  })

  it('filters by status in-memory', async () => {
    vi.mocked(db.select).mockReturnValue(flexChain([mockOrder, { ...mockOrder, id: 'other', status: 'settled' }]))
    const res = await app.inject({ method: 'GET', url: '/api/orders?status=active' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data).toHaveLength(1)
    expect(res.json().data[0].status).toBe('active')
  })
})

describe('POST /api/orders', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('creates order and returns 201 with bill number', async () => {
    // Route calls: 1) price lookup, 2) getNextBillNumber, 3) final items fetch
    vi.mocked(db.select)
      .mockReturnValueOnce(flexChain([mockMenuItem])) // inArray price lookup
      .mockReturnValueOnce(flexChain([]))             // getNextBillNumber → no prior orders
      .mockReturnValueOnce(flexChain([mockOrderItem])) // final items fetch

    vi.mocked(db.insert)
      .mockReturnValueOnce(insertChain(mockOrder))
      .mockReturnValueOnce(insertNoReturn())

    vi.mocked(db.update).mockReturnValue(updateChain([]))

    const res = await app.inject({
      method: 'POST', url: '/api/orders',
      payload: { type: 'dine-in', tableId: TABLE_ID, items: [{ menuItemId: ITEM_ID, qty: 2 }] },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.bill_number).toBe('ORD-0001')
    expect(res.json().data.items).toHaveLength(1)
  })

  it('increments bill number after existing orders', async () => {
    // Route calls: 1) price lookup, 2) getNextBillNumber, 3) final items fetch
    vi.mocked(db.select)
      .mockReturnValueOnce(flexChain([mockMenuItem]))               // price lookup
      .mockReturnValueOnce(flexChain([{ billNumber: 'ORD-0005' }])) // last bill
      .mockReturnValueOnce(flexChain([mockOrderItem]))

    vi.mocked(db.insert)
      .mockReturnValueOnce(insertChain({ ...mockOrder, bill_number: 'ORD-0006' }))
      .mockReturnValueOnce(insertNoReturn())

    vi.mocked(db.update).mockReturnValue(updateChain([]))

    const res = await app.inject({
      method: 'POST', url: '/api/orders',
      payload: { type: 'dine-in', tableId: TABLE_ID, items: [{ menuItemId: ITEM_ID, qty: 1 }] },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.bill_number).toBe('ORD-0006')
  })

  it('returns 400 for invalid order type', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/orders',
      payload: { type: 'invalid', tableId: TABLE_ID, items: [{ menuItemId: ITEM_ID, qty: 1 }] },
    })
    expect(res.statusCode).toBe(400)
  })

  it('returns 400 for missing items', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/orders',
      payload: { type: 'dine-in', tableId: TABLE_ID },
    })
    expect(res.statusCode).toBe(400)
  })

  it('calculates 5% tax on subtotal', async () => {
    const item120 = { ...mockMenuItem, price: '120.00' }
    // Route calls: 1) price lookup, 2) getNextBillNumber, 3) final items fetch
    vi.mocked(db.select)
      .mockReturnValueOnce(flexChain([item120]))     // price lookup
      .mockReturnValueOnce(flexChain([]))             // getNextBillNumber → no prior orders
      .mockReturnValueOnce(flexChain([mockOrderItem]))

    vi.mocked(db.insert)
      .mockReturnValueOnce(insertChain({ ...mockOrder, subtotal: '120.00', tax_total: '6.00', total: '126.00' }))
      .mockReturnValueOnce(insertNoReturn())

    vi.mocked(db.update).mockReturnValue(updateChain([]))

    const res = await app.inject({
      method: 'POST', url: '/api/orders',
      payload: { type: 'delivery', items: [{ menuItemId: ITEM_ID, qty: 1 }] },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.tax_total).toBe('6.00')
  })
})

describe('GET /api/orders/:id', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('returns order with items and kots', async () => {
    vi.mocked(db.select)
      .mockReturnValueOnce(flexChain([mockOrder]))
      .mockReturnValueOnce(flexChain([mockOrderItem]))
      .mockReturnValueOnce(flexChain([]))  // kots

    const res = await app.inject({ method: 'GET', url: `/api/orders/${ORDER_ID}` })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.items).toHaveLength(1)
    expect(res.json().data.kots).toHaveLength(0)
  })

  it('returns 404 for unknown order', async () => {
    vi.mocked(db.select).mockReturnValueOnce(flexChain([]))
    const res = await app.inject({ method: 'GET', url: '/api/orders/00000000-0000-0000-0000-000000000000' })
    expect(res.statusCode).toBe(404)
  })
})

describe('POST /api/orders/:id/settle', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('settles order with cash payment', async () => {
    vi.mocked(db.select).mockReturnValueOnce(flexChain([mockOrder]))
    vi.mocked(db.update)
      .mockReturnValueOnce(updateChain([{ ...mockOrder, status: 'settled', payment_mode: 'cash' }]))
      .mockReturnValueOnce(updateChain([]))

    const res = await app.inject({
      method: 'POST', url: `/api/orders/${ORDER_ID}/settle`,
      payload: { paymentMode: 'cash' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.status).toBe('settled')
    expect(res.json().data.payment_mode).toBe('cash')
  })

  it('applies tip to total', async () => {
    vi.mocked(db.select).mockReturnValueOnce(flexChain([{ ...mockOrder, total: '300.00' }]))
    vi.mocked(db.update)
      .mockReturnValueOnce(updateChain([{ ...mockOrder, status: 'settled', total: '330.00', tip: '30' }]))
      .mockReturnValueOnce(updateChain([]))

    const res = await app.inject({
      method: 'POST', url: `/api/orders/${ORDER_ID}/settle`,
      payload: { paymentMode: 'upi', tip: 30 },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.total).toBe('330.00')
  })

  it('returns 400 for invalid payment mode', async () => {
    const res = await app.inject({
      method: 'POST', url: `/api/orders/${ORDER_ID}/settle`,
      payload: { paymentMode: 'bitcoin' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('returns 404 for unknown order', async () => {
    vi.mocked(db.select).mockReturnValueOnce(flexChain([]))
    const res = await app.inject({
      method: 'POST', url: '/api/orders/00000000-0000-0000-0000-000000000000/settle',
      payload: { paymentMode: 'cash' },
    })
    expect(res.statusCode).toBe(404)
  })
})

describe('POST /api/orders/:id/cancel', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('cancels order and clears table status', async () => {
    vi.mocked(db.select).mockReturnValueOnce(flexChain([{ tableId: TABLE_ID, type: 'dine-in' }]))
    vi.mocked(db.update)
      .mockReturnValueOnce(updateChain([]))
      .mockReturnValueOnce(updateChain([]))

    const res = await app.inject({ method: 'POST', url: `/api/orders/${ORDER_ID}/cancel` })
    expect(res.statusCode).toBe(200)
    expect(res.json().success).toBe(true)
  })

  it('returns 404 for unknown order', async () => {
    vi.mocked(db.select).mockReturnValueOnce(flexChain([]))
    const res = await app.inject({ method: 'POST', url: '/api/orders/00000000-0000-0000-0000-000000000000/cancel' })
    expect(res.statusCode).toBe(404)
  })
})
