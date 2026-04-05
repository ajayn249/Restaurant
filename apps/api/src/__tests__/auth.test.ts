import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { buildApp, DEMO_TENANT, USER_ID } from './setup.js'
import bcrypt from 'bcryptjs'

// ── Mock DB ──────────────────────────────────────────────────────────────────
vi.mock('../db/client.js', () => ({
  db: {
    select: vi.fn(),
  },
}))

import { db } from '../db/client.js'

const mockUser = {
  id: USER_ID,
  name: 'Deepak (Owner)',
  role: 'owner',
  pinHash: bcrypt.hashSync('1234', 10),
  tenantId: DEMO_TENANT,
  isActive: true,
}

const mockTenant = {
  name: 'Dehini Restaurant',
  subscriptionPlan: 'gold',
}

// Helper: chain .from().where().limit() → returns array
function mockSelectChain(rows: unknown[]) {
  const chain: Record<string, unknown> = {}
  chain.from = vi.fn().mockReturnValue(chain)
  chain.where = vi.fn().mockReturnValue(chain)
  chain.limit = vi.fn().mockResolvedValue(rows)
  return chain
}

describe('POST /api/auth/login', () => {
  let app: Awaited<ReturnType<typeof buildApp>>

  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
    vi.mocked(db.select).mockImplementation(() => {
      // First call: users, second call: tenants
      let callCount = 0
      const chain: Record<string, unknown> = {}
      chain.from = vi.fn().mockReturnValue(chain)
      chain.where = vi.fn().mockReturnValue(chain)
      chain.limit = vi.fn().mockImplementation(async () => {
        callCount++
        if (callCount === 1) return [mockUser]
        return [mockTenant]
      })
      return chain as never
    })
  })

  afterAll(() => app.close())

  it('returns 400 when phone is missing', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { pin: '1234' },
    })
    expect(res.statusCode).toBe(400)
    expect(res.json().success).toBe(false)
  })

  it('returns 400 when pin is too short', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { phone: '9999999999', pin: '12' },
    })
    expect(res.statusCode).toBe(400)
    expect(res.json().success).toBe(false)
  })

  it('returns 401 for wrong PIN', async () => {
    vi.mocked(db.select).mockImplementation(() => {
      const chain: Record<string, unknown> = {}
      chain.from = vi.fn().mockReturnValue(chain)
      chain.where = vi.fn().mockReturnValue(chain)
      chain.limit = vi.fn().mockResolvedValue([mockUser])
      return chain as never
    })
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { phone: '9999999999', pin: '0000' },
    })
    expect(res.statusCode).toBe(401)
    expect(res.json().error).toBe('Invalid phone or PIN')
  })

  it('returns 401 for unknown phone', async () => {
    vi.mocked(db.select).mockImplementation(() => {
      const chain: Record<string, unknown> = {}
      chain.from = vi.fn().mockReturnValue(chain)
      chain.where = vi.fn().mockReturnValue(chain)
      chain.limit = vi.fn().mockResolvedValue([])
      return chain as never
    })
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { phone: '0000000000', pin: '1234' },
    })
    expect(res.statusCode).toBe(401)
  })

  it('returns 200 with tokens for valid credentials', async () => {
    let selectCallCount = 0
    vi.mocked(db.select).mockImplementation(() => {
      const chain: Record<string, unknown> = {}
      chain.from = vi.fn().mockReturnValue(chain)
      chain.where = vi.fn().mockReturnValue(chain)
      chain.limit = vi.fn().mockImplementation(async () => {
        selectCallCount++
        return selectCallCount === 1 ? [mockUser] : [mockTenant]
      })
      return chain as never
    })
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { phone: '9999999999', pin: '1234' },
    })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.success).toBe(true)
    expect(body.data.accessToken).toBeTruthy()
    expect(body.data.refreshToken).toBeTruthy()
    expect(body.data.user.role).toBe('owner')
    expect(body.data.tenant.name).toBe('Dehini Restaurant')
  })
})

describe('GET /api/auth/me', () => {
  let app: Awaited<ReturnType<typeof buildApp>>

  beforeEach(async () => {
    vi.resetAllMocks()
    app = await buildApp()
  })
  afterAll(() => app.close())

  it('returns 401 without token', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/auth/me' })
    expect(res.statusCode).toBe(401)
  })

  it('returns 200 with valid token', async () => {
    const token = await app.jwt.sign({ userId: USER_ID, tenantId: DEMO_TENANT, role: 'owner' })
    vi.mocked(db.select).mockImplementation(() => {
      const chain: Record<string, unknown> = {}
      chain.from = vi.fn().mockReturnValue(chain)
      chain.where = vi.fn().mockReturnValue(chain)
      chain.limit = vi.fn().mockResolvedValue([{ id: USER_ID, name: 'Deepak (Owner)', role: 'owner', tenantId: DEMO_TENANT }])
      return chain as never
    })
    const res = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.name).toBe('Deepak (Owner)')
  })
})

describe('POST /api/auth/refresh', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => { app = await buildApp() })
  afterAll(() => app.close())

  it('returns 400 when refreshToken is missing', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/auth/refresh', payload: {} })
    expect(res.statusCode).toBe(400)
  })

  it('returns 401 for invalid token', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/refresh',
      payload: { refreshToken: 'bad.token.here' },
    })
    expect(res.statusCode).toBe(401)
  })

  it('returns new accessToken for valid refreshToken', async () => {
    const refreshToken = await app.jwt.sign({ userId: USER_ID, tenantId: DEMO_TENANT, role: 'owner' })
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/refresh',
      payload: { refreshToken },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.accessToken).toBeTruthy()
  })
})

describe('POST /api/auth/logout', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  beforeEach(async () => { app = await buildApp() })
  afterAll(() => app.close())

  it('always returns success', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/auth/logout' })
    expect(res.statusCode).toBe(200)
    expect(res.json().success).toBe(true)
  })
})
