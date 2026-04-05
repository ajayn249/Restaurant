import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema.js'

// Strip channel_binding param which postgres.js doesn't support
const rawUrl = process.env['DATABASE_URL']!
const dbUrl = new URL(rawUrl)
dbUrl.searchParams.delete('channel_binding')

const client = postgres(dbUrl.toString(), {
  ssl: 'require',
  max: 10,
  idle_timeout: 20,
  connect_timeout: 30,
  onnotice: () => {}, // suppress notices
})

export const db = drizzle(client, { schema })
export type DB = typeof db
