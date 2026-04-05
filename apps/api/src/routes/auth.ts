import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import bcrypt from 'bcryptjs'
import { db } from '../db/client.js'
import { users, tenants } from '../db/schema.js'
import { eq } from 'drizzle-orm'
import { loginSchema } from '@restopos/validators'

export default async function authRoutes(fastify: FastifyInstance) {
  // POST /api/auth/login
  fastify.post('/login', async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = loginSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: parsed.error.issues[0]?.message })
    }
    const { phone, pin } = parsed.data

    // Find user by phone (demo: first tenant)
    const [user] = await db
      .select({ id: users.id, name: users.name, role: users.role, pinHash: users.pin_hash, tenantId: users.tenant_id, isActive: users.is_active })
      .from(users)
      .where(eq(users.phone, phone))
      .limit(1)

    if (!user || !user.isActive) {
      return reply.status(401).send({ success: false, error: 'Invalid phone or PIN' })
    }

    const valid = await bcrypt.compare(pin, user.pinHash)
    if (!valid) {
      return reply.status(401).send({ success: false, error: 'Invalid phone or PIN' })
    }

    const [tenant] = await db
      .select({ name: tenants.name, subscriptionPlan: tenants.subscription_plan })
      .from(tenants)
      .where(eq(tenants.id, user.tenantId))
      .limit(1)

    const accessToken = await reply.jwtSign({ userId: user.id, tenantId: user.tenantId, role: user.role })
    const refreshToken = await reply.jwtSign(
      { userId: user.id, tenantId: user.tenantId, role: user.role },
      { sign: { expiresIn: '7d' } }
    )

    return reply.send({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: { id: user.id, name: user.name, role: user.role, tenantId: user.tenantId },
        tenant: { name: tenant?.name, plan: tenant?.subscriptionPlan },
      },
    })
  })

  // POST /api/auth/refresh
  fastify.post('/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
    const { refreshToken } = request.body as { refreshToken?: string }
    if (!refreshToken) return reply.status(400).send({ success: false, error: 'refreshToken required' })
    try {
      const payload = fastify.jwt.verify<{ userId: string; tenantId: string; role: string }>(refreshToken)
      const accessToken = await reply.jwtSign({ userId: payload.userId, tenantId: payload.tenantId, role: payload.role })
      return reply.send({ success: true, data: { accessToken } })
    } catch {
      return reply.status(401).send({ success: false, error: 'Invalid refresh token' })
    }
  })

  // POST /api/auth/logout
  fastify.post('/logout', async (_request, reply) => {
    return reply.send({ success: true })
  })

  // GET /api/auth/me
  fastify.get('/me', {
    preHandler: async (req: FastifyRequest, rep: FastifyReply) => {
      try { await req.jwtVerify() } catch { return rep.status(401).send({ success: false, error: 'Unauthorized' }) }
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { userId } = request.user
    const [user] = await db
      .select({ id: users.id, name: users.name, role: users.role, tenantId: users.tenant_id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)
    if (!user) return reply.status(404).send({ success: false, error: 'User not found' })
    return reply.send({ success: true, data: user })
  })
}
