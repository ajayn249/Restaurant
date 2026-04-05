import Fastify, { type FastifyInstance } from 'fastify'
import jwt from '@fastify/jwt'
import authRoutes from '../routes/auth.js'
import menuRoutes from '../routes/menu.js'
import tableRoutes from '../routes/tables.js'
import orderRoutes from '../routes/orders.js'
import kotRoutes from '../routes/kots.js'
import syncRoutes from '../routes/sync.js'

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: false })

  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
    if (body === '') return done(null, {})
    try { done(null, JSON.parse(body as string)) }
    catch (e) { done(e as Error) }
  })

  await app.register(jwt, {
    secret: 'test-secret-key-that-is-at-least-32-chars-long!!',
    sign: { expiresIn: '15m' },
  })

  await app.register(authRoutes, { prefix: '/api/auth' })
  await app.register(menuRoutes, { prefix: '/api/menu' })
  await app.register(tableRoutes, { prefix: '/api/tables' })
  await app.register(orderRoutes, { prefix: '/api/orders' })
  await app.register(kotRoutes, { prefix: '/api/kots' })
  await app.register(syncRoutes, { prefix: '/api/sync' })

  return app
}

export const DEMO_TENANT = '00000000-0000-0000-0000-000000000001'
export const CAT_ID = '10000000-0000-0000-0000-000000000001'
export const ITEM_ID = '20000000-0000-0000-0000-000000000001'
export const TABLE_ID = '30000000-0000-0000-0000-000000000001'
export const ORDER_ID = '40000000-0000-0000-0000-000000000001'
export const KOT_ID = '50000000-0000-0000-0000-000000000001'
export const USER_ID = 'bdfcc0bc-25d4-479b-8fbe-154a26a5619a'
