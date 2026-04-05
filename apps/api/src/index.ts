import "dotenv/config"
import Fastify from "fastify"
import cors from "@fastify/cors"
import helmet from "@fastify/helmet"
import rateLimit from "@fastify/rate-limit"
import jwt from "@fastify/jwt"
import { Server as SocketIOServer } from "socket.io"
import authRoutes from "./routes/auth.js"
import menuRoutes from "./routes/menu.js"
import tableRoutes from "./routes/tables.js"
import orderRoutes from "./routes/orders.js"
import kotRoutes from "./routes/kots.js"
import syncRoutes from "./routes/sync.js"

const app = Fastify({
  logger: {
    level: process.env["NODE_ENV"] === "production" ? "warn" : "info",
  },
})

// ── Plugins ────────────────────────────────────────────────────────────────
await app.register(helmet)
await app.register(cors, {
  origin: (process.env["CORS_ORIGIN"] ?? "http://localhost:3000").split(","),
  credentials: true,
})
await app.register(rateLimit, {
  max: 200,
  timeWindow: "1 minute",
})
await app.register(jwt, {
  secret: process.env["JWT_SECRET"]!,
  sign: { expiresIn: process.env["JWT_EXPIRES_IN"] ?? "15m" },
})

// Allow empty JSON bodies (e.g. POST /orders/:id/kot has no request body)
app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
  if (body === '') return done(null, {})
  try { done(null, JSON.parse(body as string)) }
  catch (e) { done(e as Error) }
})

// ── Routes ─────────────────────────────────────────────────────────────────
app.get("/health", async () => {
  return { status: "ok", timestamp: new Date().toISOString() }
})

app.get("/", async () => {
  return { name: "RestoPOS API", version: "0.1.0" }
})

await app.register(authRoutes, { prefix: "/api/auth" })
await app.register(menuRoutes, { prefix: "/api/menu" })
await app.register(tableRoutes, { prefix: "/api/tables" })
await app.register(orderRoutes, { prefix: "/api/orders" })
await app.register(kotRoutes, { prefix: "/api/kots" })
await app.register(syncRoutes, { prefix: "/api/sync" })

// ── Socket.io ──────────────────────────────────────────────────────────────
// Attach to Fastify's underlying http.Server before calling listen()
const io = new SocketIOServer(app.server, {
  cors: {
    origin: process.env["CORS_ORIGIN"] ?? "*",
    credentials: true,
  },
  path: "/socket.io",
})

io.on("connection", (socket) => {
  app.log.info(`[WS] ${socket.id} connected`)
  socket.on("join:tenant", (tenantId: string) => {
    socket.join(`tenant:${tenantId}`)
    app.log.info(`[WS] ${socket.id} joined tenant:${tenantId}`)
  })
  socket.on("disconnect", () => {
    app.log.info(`[WS] ${socket.id} disconnected`)
  })
})

// ── Start ──────────────────────────────────────────────────────────────────
const PORT = Number(process.env["PORT"] ?? 3001)

try {
  await app.listen({ port: PORT, host: "0.0.0.0" })
  app.log.info(`RestoPOS API running on http://localhost:${PORT}`)
} catch (err) {
  app.log.error(err)
  process.exit(1)
}

export { io }
