import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { buildApp, DEMO_TENANT, TABLE_ID } from './setup.js'

vi.mock('../db/client.js', () => ({ db: { select: vi.fn(), selectDistinct: vi.fn(), update: vi.fn() } }))

import { db } from '../db/client.js'

const mockTable = {
  id: TABLE_ID, tenant_id: DEMO_TENANT, section: 'AC',
  table_number: 'AC1', capacity: 4, status: 'available',
  current_order_id: null, created_at: new Date(), updated_at: new Date(),
}

function orderedSelectChain(rows: unknown[]) {
  const c: Record<string, unknown> = {}
  c.from = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockReturnValue(c)
  c.orderBy = vi.fn().mockResolvedValue(rows)
  return c as never
}

function updateChain(returning: unknown[]) {
  const c: Record<string, unknown> = {}
  c.set = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockReturnValue(c)
  c.returning = vi.fn().mockResolvedValue(returning)
  return c as never
}

describe('GET /api/tables', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.select).mockReturnValue(orderedSelectChain([mockTable]))
  })
  afterAll(() => app.close())

  it('returns 200 with tables array', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/tables' })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.success).toBe(true)
    expect(body.data[0].table_number).toBe('AC1')
  })

  it('filters by section in-memory', async () => {
    vi.mocked(db.select).mockReturnValue(orderedSelectChain([
      mockTable,
      { ...mockTable, id: 'other', section: 'Garden', table_number: 'G1' },
    ]))
    const res = await app.inject({ method: 'GET', url: '/api/tables?section=AC' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data).toHaveLength(1)
    expect(res.json().data[0].section).toBe('AC')
  })
})

describe('GET /api/tables/sections', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => { app = await buildApp() })
  afterAll(() => app.close())

  it('returns distinct section names', async () => {
    const c: Record<string, unknown> = {}
    c.from = vi.fn().mockReturnValue(c)
    c.where = vi.fn().mockReturnValue(c)
    c.orderBy = vi.fn().mockResolvedValue([{ section: 'AC' }, { section: 'Garden' }, { section: 'Rooftop' }])
    vi.mocked(db.selectDistinct).mockReturnValue(c as never)

    const res = await app.inject({ method: 'GET', url: '/api/tables/sections' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data).toEqual(['AC', 'Garden', 'Rooftop'])
  })
})

describe('GET /api/tables/:id', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => { app = await buildApp() })
  afterAll(() => app.close())

  it('returns table by ID', async () => {
    const c: Record<string, unknown> = {}
    c.from = vi.fn().mockReturnValue(c)
    c.where = vi.fn().mockResolvedValue([mockTable])
    vi.mocked(db.select).mockReturnValue(c as never)

    const res = await app.inject({ method: 'GET', url: `/api/tables/${TABLE_ID}` })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.status).toBe('available')
  })

  it('returns 404 for unknown table', async () => {
    const c: Record<string, unknown> = {}
    c.from = vi.fn().mockReturnValue(c)
    c.where = vi.fn().mockResolvedValue([])
    vi.mocked(db.select).mockReturnValue(c as never)

    const res = await app.inject({ method: 'GET', url: '/api/tables/00000000-0000-0000-0000-000000000000' })
    expect(res.statusCode).toBe(404)
  })
})

describe('PATCH /api/tables/:id/status', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => { app = await buildApp() })
  afterAll(() => app.close())

  it('updates status to running', async () => {
    vi.mocked(db.update).mockReturnValue(updateChain([{ ...mockTable, status: 'running' }]))
    const res = await app.inject({
      method: 'PATCH', url: `/api/tables/${TABLE_ID}/status`,
      payload: { status: 'running' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.status).toBe('running')
  })

  it('sets current_order_id when provided', async () => {
    const orderId = '40000000-0000-0000-0000-000000000001'
    vi.mocked(db.update).mockReturnValue(updateChain([{ ...mockTable, status: 'running', current_order_id: orderId }]))
    const res = await app.inject({
      method: 'PATCH', url: `/api/tables/${TABLE_ID}/status`,
      payload: { status: 'running', currentOrderId: orderId },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.current_order_id).toBe(orderId)
  })

  it('returns 404 when table not found', async () => {
    vi.mocked(db.update).mockReturnValue(updateChain([]))
    const res = await app.inject({
      method: 'PATCH', url: '/api/tables/00000000-0000-0000-0000-000000000000/status',
      payload: { status: 'available' },
    })
    expect(res.statusCode).toBe(404)
  })
})
