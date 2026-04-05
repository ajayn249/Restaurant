import Database from 'better-sqlite3'
import { app, ipcMain } from 'electron'
import { join } from 'path'
import { randomUUID } from 'crypto'

let db: Database.Database

export function initDatabase(): void {
  const dbPath = join(app.getPath('userData'), 'restopos.db')
  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  runMigrations()
  registerIpcHandlers()
  console.log('[DB] SQLite initialized at', dbPath)
}

function runMigrations(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      color TEXT,
      icon TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES menu_categories(id),
      name TEXT NOT NULL,
      short_code TEXT,
      price REAL NOT NULL,
      food_type TEXT NOT NULL DEFAULT 'veg',
      is_favourite INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      image_url TEXT,
      variants TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS restaurant_tables (
      id TEXT PRIMARY KEY,
      section TEXT NOT NULL,
      table_number TEXT NOT NULL UNIQUE,
      capacity INTEGER NOT NULL DEFAULT 4,
      status TEXT NOT NULL DEFAULT 'available',
      current_order_id TEXT,
      elapsed_start TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      bill_number TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL DEFAULT 'dine-in',
      status TEXT NOT NULL DEFAULT 'active',
      table_id TEXT REFERENCES restaurant_tables(id),
      customer_name TEXT,
      customer_phone TEXT,
      subtotal REAL NOT NULL DEFAULT 0,
      tax_total REAL NOT NULL DEFAULT 0,
      discount_amount REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL DEFAULT 0,
      payment_mode TEXT,
      is_synced INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      settled_at TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id TEXT NOT NULL,
      menu_item_name TEXT NOT NULL,
      qty INTEGER NOT NULL DEFAULT 1,
      unit_price REAL NOT NULL,
      addons TEXT NOT NULL DEFAULT '[]',
      note TEXT,
      kot_id TEXT
    );

    CREATE TABLE IF NOT EXISTS kots (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      kot_number INTEGER NOT NULL,
      items TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'pending',
      printed_at TEXT,
      ready_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      operation TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      synced INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_kots_order ON kots(order_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_sync_queue_unsynced ON sync_queue(synced);
  `)

  // Seed initial data if empty
  const catCount = (db.prepare('SELECT COUNT(*) as n FROM menu_categories').get() as {n:number}).n
  if (catCount === 0) {
    seedInitialData()
  }
}

function seedInitialData(): void {
  const insertCat = db.prepare('INSERT OR IGNORE INTO menu_categories (id, name, display_order, color, icon) VALUES (?,?,?,?,?)')
  const insertItem = db.prepare('INSERT OR IGNORE INTO menu_items (id, category_id, name, short_code, price, food_type, is_favourite) VALUES (?,?,?,?,?,?,?)')
  const insertTable = db.prepare('INSERT OR IGNORE INTO restaurant_tables (id, section, table_number, capacity) VALUES (?,?,?,?)')

  const cats = [
    ['cat-bev', 'Beverages', 1, '#185FA5', '☕'],
    ['cat-ind', 'Indian', 2, '#C0392B', '🍛'],
    ['cat-moc', 'Mocktails', 3, '#1A7F5A', '🍹'],
    ['cat-des', 'Dessert', 4, '#BA7517', '🍮'],
    ['cat-sta', 'Starters', 5, '#6B3FA0', '🥗'],
    ['cat-mai', 'Main Course', 6, '#C05621', '🍽️'],
    ['cat-bre', 'Breads', 7, '#B7791F', '🫓'],
    ['cat-chi', 'Chinese', 8, '#2C7A7B', '🥢'],
  ]
  for (const c of cats) insertCat.run(...c)

  const items = [
    ['item-bev1','cat-bev','Masala Chai','MC',30,'veg',1],
    ['item-bev2','cat-bev','Cold Coffee','CC',80,'veg',0],
    ['item-bev3','cat-bev','Fresh Lime Soda','FLS',60,'veg',1],
    ['item-bev4','cat-bev','Mango Lassi','ML',70,'veg',0],
    ['item-bev5','cat-bev','Filter Coffee','FC',40,'veg',0],
    ['item-ind1','cat-ind','Dal Makhani','DM',180,'veg',1],
    ['item-ind2','cat-ind','Paneer Butter Masala','PBM',220,'veg',1],
    ['item-ind3','cat-ind','Veg Biryani','VB',200,'veg',0],
    ['item-ind4','cat-ind','Chicken Biryani','CB',280,'non-veg',1],
    ['item-ind5','cat-ind','Butter Naan','BN',40,'veg',0],
    ['item-moc1','cat-moc','Virgin Mojito','VM',120,'veg',1],
    ['item-moc2','cat-moc','Watermelon Cooler','WC',140,'veg',0],
    ['item-moc3','cat-moc','Blue Lagoon','BL',150,'veg',0],
    ['item-des1','cat-des','Gulab Jamun','GJ',80,'veg',0],
    ['item-des2','cat-des','Chocolate Brownie','CHB',150,'veg',1],
    ['item-des3','cat-des','Kulfi','KUL',90,'veg',0],
    ['item-sta1','cat-sta','Paneer Tikka','PT',240,'veg',1],
    ['item-sta2','cat-sta','Chicken Wings','CW',280,'non-veg',1],
    ['item-sta3','cat-sta','Fish Finger','FF',260,'non-veg',0],
    ['item-sta4','cat-sta','Veg Spring Roll','VSR',160,'veg',0],
    ['item-mai1','cat-mai','Palak Paneer','PP',200,'veg',1],
    ['item-mai2','cat-mai','Kadai Chicken','KC',320,'non-veg',0],
    ['item-mai3','cat-mai','Mutton Curry','MUT',380,'non-veg',0],
    ['item-bre1','cat-bre','Garlic Naan','GN',50,'veg',0],
    ['item-bre2','cat-bre','Tandoori Roti','TR',30,'veg',0],
    ['item-bre3','cat-bre','Paratha','PAR',60,'veg',0],
    ['item-chi1','cat-chi','Veg Fried Rice','VFR',160,'veg',0],
    ['item-chi2','cat-chi','Chicken Chilli','CHC',260,'non-veg',0],
    ['item-chi3','cat-chi','Hakka Noodles','HN',180,'veg',0],
  ]
  for (const i of items) insertItem.run(...i)

  const tables = [
    ['tbl-ac1','AC','AC1',4], ['tbl-ac2','AC','AC2',2], ['tbl-ac3','AC','AC3',6],
    ['tbl-ac4','AC','AC4',4], ['tbl-ac5','AC','AC5',4], ['tbl-ac6','AC','AC6',8],
    ['tbl-gd1','Garden','GD1',4], ['tbl-gd2','Garden','GD2',4], ['tbl-gd3','Garden','GD3',6],
    ['tbl-gd4','Garden','GD4',2], ['tbl-gd5','Garden','GD5',4], ['tbl-gd6','Garden','GD6',8],
    ['tbl-rt1','Rooftop','RT1',4], ['tbl-rt2','Rooftop','RT2',4],
    ['tbl-rt3','Rooftop','RT3',2], ['tbl-rt4','Rooftop','RT4',6],
  ]
  for (const t of tables) insertTable.run(...t)
}

// ─── Sync menu from API into SQLite ──────────────────────────────────────────

export async function syncMenuFromAPI(): Promise<void> {
  const API = 'http://localhost:3001/api'
  try {
    const [catsRes, itemsRes] = await Promise.all([
      fetch(`${API}/menu/categories`),
      fetch(`${API}/menu/items`),
    ])
    if (!catsRes.ok || !itemsRes.ok) { console.warn('[DB] Menu sync: API not ready'); return }

    const { data: cats } = await catsRes.json() as { data: Record<string, unknown>[] }
    const { data: items } = await itemsRes.json() as { data: Record<string, unknown>[] }

    const upsertCat = db.prepare(`
      INSERT INTO menu_categories (id, name, display_order, color, is_active)
      VALUES (?, ?, ?, ?, 1)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, display_order=excluded.display_order, color=excluded.color, is_active=1
    `)
    const upsertItem = db.prepare(`
      INSERT INTO menu_items (id, category_id, name, short_code, price, food_type, is_favourite, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      ON CONFLICT(id) DO UPDATE SET category_id=excluded.category_id, name=excluded.name, short_code=excluded.short_code,
        price=excluded.price, food_type=excluded.food_type, is_favourite=excluded.is_favourite, is_active=1
    `)

    // Clear categories/items not in API anymore
    const catIds = cats.map(c => c['id'] as string)
    const itemIds = items.map(i => i['id'] as string)

    if (catIds.length > 0) {
      db.prepare(`DELETE FROM menu_items WHERE category_id NOT IN (${catIds.map(() => '?').join(',')})`).run(...catIds)
      db.prepare(`DELETE FROM menu_categories WHERE id NOT IN (${catIds.map(() => '?').join(',')})`).run(...catIds)
    }

    const insertCats = db.transaction(() => {
      for (const c of cats) upsertCat.run(c['id'], c['name'], c['display_order'] ?? 0, c['color'] ?? null)
    })
    const insertItems = db.transaction(() => {
      for (const i of items) upsertItem.run(i['id'], i['category_id'], i['name'], i['short_code'] ?? null, i['price'], i['food_type'] ?? 'veg', i['is_favourite'] ? 1 : 0)
    })

    insertCats()
    insertItems()
    console.log(`[DB] Menu synced: ${cats.length} categories, ${items.length} items`)
  } catch (e) {
    console.warn('[DB] Menu sync failed (API may be offline):', (e as Error).message)
  }
}

// ─── IPC Handlers ────────────────────────────────────────────────────────────

function registerIpcHandlers(): void {
  // ── Menu ──
  ipcMain.handle('menu:syncFromAPI', () => syncMenuFromAPI())

  ipcMain.handle('menu:getCategories', () => {
    const rows = db.prepare('SELECT * FROM menu_categories WHERE is_active=1 ORDER BY display_order').all()
    return rows
  })

  ipcMain.handle('menu:getItems', (_e, categoryId?: string) => {
    if (categoryId) {
      return db.prepare('SELECT * FROM menu_items WHERE category_id=? AND is_active=1 ORDER BY name').all(categoryId)
    }
    return db.prepare('SELECT * FROM menu_items WHERE is_active=1 ORDER BY name').all()
  })

  ipcMain.handle('menu:getFavourites', () => {
    return db.prepare('SELECT * FROM menu_items WHERE is_favourite=1 AND is_active=1').all()
  })

  // ── Tables ──
  ipcMain.handle('tables:getAll', () => {
    return db.prepare('SELECT * FROM restaurant_tables ORDER BY section, table_number').all()
  })

  ipcMain.handle('tables:updateStatus', (_e, id: string, status: string, orderId?: string | null) => {
    const now = new Date().toISOString()
    if (status === 'running') {
      db.prepare('UPDATE restaurant_tables SET status=?, current_order_id=?, elapsed_start=?, updated_at=? WHERE id=?')
        .run(status, orderId ?? null, now, now, id)
    } else if (status === 'available') {
      db.prepare('UPDATE restaurant_tables SET status=?, current_order_id=NULL, elapsed_start=NULL, updated_at=? WHERE id=?')
        .run(status, now, id)
    } else {
      db.prepare('UPDATE restaurant_tables SET status=?, updated_at=? WHERE id=?').run(status, now, id)
    }
    return db.prepare('SELECT * FROM restaurant_tables WHERE id=?').get(id)
  })

  // ── Orders ──
  ipcMain.handle('orders:getAll', (_e, filters?: { status?: string; type?: string }) => {
    let q = 'SELECT * FROM orders WHERE 1=1'
    const params: string[] = []
    if (filters?.status) { q += ' AND status=?'; params.push(filters.status) }
    if (filters?.type)   { q += ' AND type=?';   params.push(filters.type) }
    q += ' ORDER BY created_at DESC LIMIT 100'
    return db.prepare(q).all(...params)
  })

  ipcMain.handle('orders:getById', (_e, id: string) => {
    const order = db.prepare('SELECT * FROM orders WHERE id=?').get(id)
    if (!order) return null
    const items = db.prepare('SELECT * FROM order_items WHERE order_id=?').all(id)
    const kots = db.prepare('SELECT * FROM kots WHERE order_id=? ORDER BY kot_number').all(id)
    return { ...order as object, items, kots }
  })

  ipcMain.handle('orders:create', (_e, data: {
    type: string; tableId?: string; tableName?: string;
    items: { menuItemId: string; menuItemName: string; qty: number; unitPrice: number; note?: string }[]
  }) => {
    const id = randomUUID()
    const now = new Date().toISOString()
    // Generate bill number
    const last = db.prepare("SELECT bill_number FROM orders ORDER BY rowid DESC LIMIT 1").get() as {bill_number:string} | undefined
    const lastNum = last ? parseInt(last.bill_number.replace('ORD-', '')) || 0 : 0
    const billNumber = `ORD-${String(lastNum + 1).padStart(4, '0')}`

    const subtotal = data.items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
    const taxTotal = Math.round(subtotal * 0.05 * 100) / 100
    const total = subtotal + taxTotal

    db.prepare(`INSERT INTO orders (id, bill_number, type, status, table_id, subtotal, tax_total, total, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?)`)
      .run(id, billNumber, data.type, 'active', data.tableId ?? null, subtotal, taxTotal, total, now, now)

    for (const item of data.items) {
      db.prepare(`INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, qty, unit_price, note)
        VALUES (?,?,?,?,?,?,?)`)
        .run(randomUUID(), id, item.menuItemId, item.menuItemName, item.qty, item.unitPrice, item.note ?? null)
    }

    // Update table status
    if (data.tableId && data.type === 'dine-in') {
      db.prepare("UPDATE restaurant_tables SET status='running', current_order_id=?, elapsed_start=?, updated_at=? WHERE id=?")
        .run(id, now, now, data.tableId)
    }

    // Add to sync queue
    const order = db.prepare('SELECT * FROM orders WHERE id=?').get(id)
    db.prepare('INSERT INTO sync_queue (id, operation, entity, entity_id, payload, created_at) VALUES (?,?,?,?,?,?)')
      .run(randomUUID(), 'create', 'order', id, JSON.stringify(order), now)

    return { ...(order as object), items: db.prepare('SELECT * FROM order_items WHERE order_id=?').all(id) }
  })

  ipcMain.handle('orders:settle', (_e, id: string, data: { paymentMode: string; discountAmount?: number; tip?: number }) => {
    const now = new Date().toISOString()
    const order = db.prepare('SELECT * FROM orders WHERE id=?').get(id) as Record<string,unknown>|undefined
    if (!order) return null

    const discount = data.discountAmount ?? 0
    const tip = data.tip ?? 0
    const newTotal = (Number(order['total']) - discount + tip)

    db.prepare('UPDATE orders SET status=?, payment_mode=?, discount_amount=?, total=?, settled_at=?, updated_at=? WHERE id=?')
      .run('settled', data.paymentMode, discount, newTotal, now, now, id)

    if (order['table_id']) {
      db.prepare("UPDATE restaurant_tables SET status='paid', updated_at=? WHERE id=?").run(now, order['table_id'])
    }

    return db.prepare('SELECT * FROM orders WHERE id=?').get(id)
  })

  ipcMain.handle('orders:cancel', (_e, id: string) => {
    const now = new Date().toISOString()
    const order = db.prepare('SELECT * FROM orders WHERE id=?').get(id) as Record<string,unknown>|undefined
    if (!order) return null
    db.prepare("UPDATE orders SET status='cancelled', updated_at=? WHERE id=?").run(now, id)
    if (order['table_id']) {
      db.prepare("UPDATE restaurant_tables SET status='available', current_order_id=NULL, elapsed_start=NULL, updated_at=? WHERE id=?")
        .run(now, order['table_id'])
    }
    return { success: true }
  })

  // ── KOTs ──
  ipcMain.handle('kots:create', (_e, orderId: string) => {
    const now = new Date().toISOString()
    const items = db.prepare('SELECT * FROM order_items WHERE order_id=? AND kot_id IS NULL').all(orderId)
    if (!items.length) return { success: false, error: 'No new items to send to kitchen' }

    const lastKot = db.prepare('SELECT MAX(kot_number) as n FROM kots WHERE order_id=?').get(orderId) as {n:number|null}
    const kotNumber = (lastKot.n ?? 0) + 1
    const kotId = randomUUID()

    const kotItems = items.map((i: Record<string,unknown>) => ({
      menuItemId: i['menu_item_id'], menuItemName: i['menu_item_name'],
      qty: i['qty'], note: i['note']
    }))

    db.prepare('INSERT INTO kots (id, order_id, kot_number, items, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?)')
      .run(kotId, orderId, kotNumber, JSON.stringify(kotItems), 'pending', now, now)

    // Mark items as belonging to this KOT
    for (const item of items) {
      db.prepare('UPDATE order_items SET kot_id=? WHERE id=?').run(kotId, (item as Record<string,unknown>)['id'])
    }

    // Update order status
    db.prepare("UPDATE orders SET status='kot-sent', updated_at=? WHERE id=?").run(now, orderId)

    // Update table status to running-kot
    const order = db.prepare('SELECT * FROM orders WHERE id=?').get(orderId) as Record<string,unknown>|undefined
    if (order?.['table_id']) {
      db.prepare("UPDATE restaurant_tables SET status='running-kot', updated_at=? WHERE id=?")
        .run(now, order['table_id'])
    }

    return { success: true, kot: db.prepare('SELECT * FROM kots WHERE id=?').get(kotId) }
  })

  ipcMain.handle('kots:updateStatus', (_e, kotId: string, status: string) => {
    const now = new Date().toISOString()
    const extra = status === 'ready' ? `, ready_at='${now}'` : ''
    db.prepare(`UPDATE kots SET status=?${extra}, updated_at=? WHERE id=?`).run(status, now, kotId)
    if (status === 'ready') {
      const kot = db.prepare('SELECT * FROM kots WHERE id=?').get(kotId) as Record<string,unknown>
      db.prepare("UPDATE orders SET status='food-ready', updated_at=? WHERE id=?").run(now, kot['order_id'])
    }
    return db.prepare('SELECT * FROM kots WHERE id=?').get(kotId)
  })

  // ── Sync queue ──
  ipcMain.handle('sync:getQueue', () => {
    return db.prepare('SELECT * FROM sync_queue WHERE synced=0 ORDER BY created_at').all()
  })

  ipcMain.handle('sync:markSynced', (_e, ids: string[]) => {
    const stmt = db.prepare('UPDATE sync_queue SET synced=1 WHERE id=?')
    for (const id of ids) stmt.run(id)
    return { success: true }
  })

  // Runs entirely in main process — no CORS issues
  ipcMain.handle('sync:pushToAPI', async () => {
    const API = 'http://localhost:3001/api'
    const TENANT_ID = '00000000-0000-0000-0000-000000000001'
    const DEVICE_ID = 'desktop-001'

    const queue = db.prepare('SELECT * FROM sync_queue WHERE synced=0 ORDER BY created_at').all() as Array<{
      id: string; operation: string; entity: string; entity_id: string; payload: string; created_at: string
    }>

    if (queue.length === 0) return { processed: 0, failed: [], pending: 0 }

    const events = queue.map(item => ({
      id: item.id,
      tenantId: TENANT_ID,
      deviceId: DEVICE_ID,
      operation: item.operation,
      entity: item.entity,
      entityId: item.entity_id,
      payload: JSON.parse(item.payload),
      timestamp: item.created_at,
      synced: false,
    }))

    const res = await fetch(`${API}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: DEVICE_ID, events }),
    })

    const result = await res.json() as { processed: number; failed: Array<{ eventId: string }> }

    const syncedIds = queue
      .filter(item => !result.failed?.some(f => f.eventId === item.id))
      .map(item => item.id)

    if (syncedIds.length > 0) {
      const stmt = db.prepare('UPDATE sync_queue SET synced=1 WHERE id=?')
      for (const id of syncedIds) stmt.run(id)
    }

    const pending = (db.prepare('SELECT COUNT(*) as n FROM sync_queue WHERE synced=0').get() as { n: number }).n
    return { ...result, pending }
  })
}
