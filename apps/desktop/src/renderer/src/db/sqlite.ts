// SQLite database layer — runs in Electron main process
// Renderer communicates via IPC (preload bridge)
// Full schema + migrations in Phase 2

export type DbSchema = {
  version: number
  tables: string[]
}

// This file documents the planned local schema.
// Actual DB operations happen in src/main/db/ via better-sqlite3

export const SCHEMA_VERSION = 1

export const LOCAL_TABLES = [
  "orders",
  "order_items",
  "kots",
  "payments",
  "menu_categories",
  "menu_items",
  "tables",
  "customers",
  "expenses",
  "sync_queue",
  "day_end_reports",
] as const
