import 'dotenv/config'
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import jwt from '@fastify/jwt'

// Instead of fastify-plugin (which isn't installed), export a direct async function
export async function authPlugin(fastify: FastifyInstance) {
  await fastify.register(jwt, {
    secret: process.env['JWT_SECRET']!,
    sign: { expiresIn: process.env['JWT_EXPIRES_IN'] ?? '15m' },
  })
}

// Middleware to verify JWT on protected routes
export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify()
  } catch {
    return reply.status(401).send({ success: false, error: 'Unauthorized' })
  }
}

// Type augmentation for JWT payload
declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { userId: string; tenantId: string; role: string }
    user: { userId: string; tenantId: string; role: string }
  }
}
