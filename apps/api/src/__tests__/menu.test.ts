import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { buildApp, DEMO_TENANT, CAT_ID, ITEM_ID } from './setup.js'

vi.mock('../db/client.js', () => ({ db: { select: vi.fn(), insert: vi.fn(), update: vi.fn(), delete: vi.fn() } }))

import { db } from '../db/client.js'

const mockCategory = {
  id: CAT_ID, tenant_id: DEMO_TENANT, name: 'Beverages',
  display_order: 1, color: '#185FA5', is_active: true,
  created_at: new Date(), updated_at: new Date(),
}

const mockItem = {
  id: ITEM_ID, tenant_id: DEMO_TENANT, category_id: CAT_ID,
  name: 'Masala Chai', price: '40.00', food_type: 'veg',
  is_active: true, is_favourite: true, variants: [],
  short_code: null, online_name: null, tax_id: null, image_url: null,
  created_at: new Date(), updated_at: new Date(),
}

function selectChain(rows: unknown[]) {
  const c: Record<string, unknown> = {}
  c.from = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockReturnValue(c)
  c.orderBy = vi.fn().mockResolvedValue(rows)
  return c as never
}

function insertChain(returning: unknown) {
  const c: Record<string, unknown> = {}
  c.values = vi.fn().mockReturnValue(c)
  c.returning = vi.fn().mockResolvedValue([returning])
  return c as never
}

function updateChain(returning: unknown) {
  const c: Record<string, unknown> = {}
  c.set = vi.fn().mockReturnValue(c)
  c.where = vi.fn().mockReturnValue(c)
  c.returning = vi.fn().mockResolvedValue([returning])
  return c as never
}

function deleteChain() {
  const c: Record<string, unknown> = {}
  c.where = vi.fn().mockResolvedValue([])
  return c as never
}

describe('GET /api/menu/categories', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.select).mockReturnValue(selectChain([mockCategory]))
  })
  afterAll(() => app.close())

  it('returns 200 with categories array', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/menu/categories' })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.success).toBe(true)
    expect(Array.isArray(body.data)).toBe(true)
    expect(body.data[0].name).toBe('Beverages')
  })
})

describe('POST /api/menu/categories', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.insert).mockReturnValue(insertChain(mockCategory))
  })
  afterAll(() => app.close())

  it('creates category and returns 201', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/menu/categories',
      payload: { name: 'Beverages', displayOrder: 1, color: '#185FA5', isActive: true },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.name).toBe('Beverages')
  })

  it('returns 400 for missing name', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/menu/categories',
      payload: { displayOrder: 1 },
    })
    expect(res.statusCode).toBe(400)
  })
})

describe('PATCH /api/menu/categories/:id', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.update).mockReturnValue(updateChain({ ...mockCategory, name: 'Updated' }))
  })
  afterAll(() => app.close())

  it('updates and returns 200', async () => {
    const res = await app.inject({
      method: 'PATCH', url: `/api/menu/categories/${CAT_ID}`,
      payload: { name: 'Updated' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.name).toBe('Updated')
  })

  it('returns 404 when category does not exist', async () => {
    vi.mocked(db.update).mockReturnValue(updateChain(undefined))
    const c: Record<string, unknown> = {}
    c.set = vi.fn().mockReturnValue(c)
    c.where = vi.fn().mockReturnValue(c)
    c.returning = vi.fn().mockResolvedValue([])
    vi.mocked(db.update).mockReturnValue(c as never)

    const res = await app.inject({
      method: 'PATCH', url: '/api/menu/categories/00000000-0000-0000-0000-000000000000',
      payload: { name: 'Ghost' },
    })
    expect(res.statusCode).toBe(404)
  })
})

describe('DELETE /api/menu/categories/:id', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.delete).mockReturnValue(deleteChain())
  })
  afterAll(() => app.close())

  it('returns 200', async () => {
    const res = await app.inject({ method: 'DELETE', url: `/api/menu/categories/${CAT_ID}` })
    expect(res.statusCode).toBe(200)
    expect(res.json().success).toBe(true)
  })
})

describe('GET /api/menu/items', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.select).mockReturnValue(selectChain([mockItem]))
  })
  afterAll(() => app.close())

  it('returns all active items', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/menu/items' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data[0].name).toBe('Masala Chai')
  })

  it('filters by search query in-memory', async () => {
    vi.mocked(db.select).mockReturnValue(selectChain([mockItem, { ...mockItem, id: 'other', name: 'Vada Pav' }]))
    const res = await app.inject({ method: 'GET', url: '/api/menu/items?search=chai' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data).toHaveLength(1)
    expect(res.json().data[0].name).toBe('Masala Chai')
  })

  it('filters favourites', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/menu/items?favourites=true' })
    expect(res.statusCode).toBe(200)
  })
})

describe('POST /api/menu/items', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.insert).mockReturnValue(insertChain(mockItem))
  })
  afterAll(() => app.close())

  it('creates item and returns 201', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/menu/items',
      payload: { categoryId: CAT_ID, name: 'Masala Chai', price: 40, foodType: 'veg' },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.name).toBe('Masala Chai')
  })

  it('returns 400 for missing categoryId', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/menu/items',
      payload: { name: 'No Cat', price: 40 },
    })
    expect(res.statusCode).toBe(400)
  })

  it('returns 400 for negative price', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/menu/items',
      payload: { categoryId: CAT_ID, name: 'Item', price: -5 },
    })
    expect(res.statusCode).toBe(400)
  })
})

describe('PATCH /api/menu/items/:id/toggle', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => { vi.resetAllMocks(); app = await buildApp() })
  afterAll(() => app.close())

  it('flips is_active false→true', async () => {
    // First select returns is_active: false
    const selectC: Record<string, unknown> = {}
    selectC.from = vi.fn().mockReturnValue(selectC)
    selectC.where = vi.fn().mockResolvedValue([{ isActive: false }])
    vi.mocked(db.select).mockReturnValue(selectC as never)

    vi.mocked(db.update).mockReturnValue(updateChain({ ...mockItem, is_active: true }))

    const res = await app.inject({ method: 'PATCH', url: `/api/menu/items/${ITEM_ID}/toggle` })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.is_active).toBe(true)
  })

  it('returns 404 for non-existent item', async () => {
    const selectC: Record<string, unknown> = {}
    selectC.from = vi.fn().mockReturnValue(selectC)
    selectC.where = vi.fn().mockResolvedValue([])
    vi.mocked(db.select).mockReturnValue(selectC as never)

    const res = await app.inject({ method: 'PATCH', url: '/api/menu/items/00000000-0000-0000-0000-000000000000/toggle' })
    expect(res.statusCode).toBe(404)
  })
})
