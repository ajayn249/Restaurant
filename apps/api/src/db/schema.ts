import {
  pgTable, pgEnum, uuid, text, integer, boolean,
  numeric, jsonb, timestamp, index, uniqueIndex
} from 'drizzle-orm/pg-core'

// ── Enums ──────────────────────────────────────────────────────────────────

export const subscriptionPlanEnum = pgEnum('subscription_plan', ['basic', 'silver', 'gold', 'premium'])
export const tenantStatusEnum = pgEnum('tenant_status', ['trial', 'active', 'suspended', 'deleted'])
export const userRoleEnum = pgEnum('user_role', ['owner', 'manager', 'cashier', 'waiter'])
export const foodTypeEnum = pgEnum('food_type', ['veg', 'non-veg', 'egg'])
export const tableStatusEnum = pgEnum('table_status', ['available', 'running', 'printed', 'paid', 'running-kot'])
export const orderTypeEnum = pgEnum('order_type', ['dine-in', 'delivery', 'pickup', 'online', 'home-website'])
export const orderStatusEnum = pgEnum('order_status', ['draft', 'active', 'kot-sent', 'food-ready', 'settled', 'cancelled', 'on-hold'])
export const paymentModeEnum = pgEnum('payment_mode', ['cash', 'card', 'wallet', 'due', 'upi', 'other', 'split'])
export const kotStatusEnum = pgEnum('kot_status', ['pending', 'preparing', 'ready', 'cancelled'])
export const syncOperationEnum = pgEnum('sync_operation', ['create', 'update', 'delete'])
export const syncEntityEnum = pgEnum('sync_entity', ['order', 'order_item', 'kot', 'payment', 'customer', 'table', 'expense', 'day_end_report'])

// ── Tables ─────────────────────────────────────────────────────────────────

export const tenants = pgTable('tenants', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  address: text('address'),
  gst_number: text('gst_number'),
  fssai_number: text('fssai_number'),
  logo: text('logo'),
  subscription_plan: subscriptionPlanEnum('subscription_plan').notNull().default('basic'),
  status: tenantStatusEnum('status').notNull().default('trial'),
  trial_expires_at: timestamp('trial_expires_at'),
  settings: jsonb('settings').notNull().default({}),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
})

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenant_id: uuid('tenant_id').notNull().references(() => tenants.id),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  role: userRoleEnum('role').notNull().default('cashier'),
  pin_hash: text('pin_hash').notNull(),
  device_token: text('device_token'),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
}, (t) => [
  uniqueIndex('users_tenant_phone_idx').on(t.tenant_id, t.phone),
])

export const menu_categories = pgTable('menu_categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenant_id: uuid('tenant_id').notNull().references(() => tenants.id),
  name: text('name').notNull(),
  display_order: integer('display_order').notNull().default(0),
  color: text('color'),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
})

export const menu_items = pgTable('menu_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenant_id: uuid('tenant_id').notNull().references(() => tenants.id),
  category_id: uuid('category_id').notNull().references(() => menu_categories.id),
  name: text('name').notNull(),
  online_name: text('online_name'),
  short_code: text('short_code'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  variants: jsonb('variants').notNull().default([]),
  tax_id: uuid('tax_id'),
  food_type: foodTypeEnum('food_type').notNull().default('veg'),
  is_favourite: boolean('is_favourite').notNull().default(false),
  is_active: boolean('is_active').notNull().default(true),
  image_url: text('image_url'),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
}, (t) => [
  index('menu_items_tenant_category_idx').on(t.tenant_id, t.category_id),
  index('menu_items_tenant_shortcode_idx').on(t.tenant_id, t.short_code),
])

export const tables = pgTable('tables', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenant_id: uuid('tenant_id').notNull().references(() => tenants.id),
  section: text('section').notNull(),
  table_number: text('table_number').notNull(),
  capacity: integer('capacity').notNull().default(4),
  status: tableStatusEnum('status').notNull().default('available'),
  current_order_id: uuid('current_order_id'),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
}, (t) => [
  uniqueIndex('tables_tenant_number_idx').on(t.tenant_id, t.table_number),
])

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenant_id: uuid('tenant_id').notNull().references(() => tenants.id),
  bill_number: text('bill_number').notNull(),
  type: orderTypeEnum('type').notNull().default('dine-in'),
  status: orderStatusEnum('status').notNull().default('active'),
  table_id: uuid('table_id').references(() => tables.id),
  customer_id: uuid('customer_id'),
  waiter_id: uuid('waiter_id'),
  cashier_id: uuid('cashier_id'),
  subtotal: numeric('subtotal', { precision: 10, scale: 2 }).notNull().default('0'),
  tax_total: numeric('tax_total', { precision: 10, scale: 2 }).notNull().default('0'),
  discount_amount: numeric('discount_amount', { precision: 10, scale: 2 }).notNull().default('0'),
  discount_reason: text('discount_reason'),
  coupon_code: text('coupon_code'),
  service_charge: numeric('service_charge', { precision: 10, scale: 2 }).notNull().default('0'),
  round_off: numeric('round_off', { precision: 10, scale: 2 }).notNull().default('0'),
  tip: numeric('tip', { precision: 10, scale: 2 }).notNull().default('0'),
  total: numeric('total', { precision: 10, scale: 2 }).notNull().default('0'),
  payment_mode: paymentModeEnum('payment_mode'),
  is_synced: boolean('is_synced').notNull().default(false),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
  settled_at: timestamp('settled_at'),
}, (t) => [
  index('orders_tenant_status_idx').on(t.tenant_id, t.status),
  index('orders_tenant_created_idx').on(t.tenant_id, t.created_at),
])

export const order_items = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  order_id: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  menu_item_id: uuid('menu_item_id').notNull(),
  menu_item_name: text('menu_item_name').notNull(),
  qty: integer('qty').notNull().default(1),
  unit_price: numeric('unit_price', { precision: 10, scale: 2 }).notNull(),
  addons: jsonb('addons').notNull().default([]),
  note: text('note'),
  kot_id: uuid('kot_id'),
})

export const kots = pgTable('kots', {
  id: uuid('id').primaryKey().defaultRandom(),
  order_id: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  tenant_id: uuid('tenant_id').notNull(),
  kot_number: integer('kot_number').notNull(),
  items: jsonb('items').notNull().default([]),
  status: kotStatusEnum('status').notNull().default('pending'),
  printed_at: timestamp('printed_at'),
  ready_at: timestamp('ready_at'),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
}, (t) => [
  index('kots_order_id_idx').on(t.order_id),
  index('kots_tenant_status_idx').on(t.tenant_id, t.status),
])

export const sync_events = pgTable('sync_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenant_id: uuid('tenant_id').notNull(),
  device_id: text('device_id').notNull(),
  operation: syncOperationEnum('operation').notNull(),
  entity: syncEntityEnum('entity').notNull(),
  entity_id: uuid('entity_id').notNull(),
  payload: jsonb('payload').notNull(),
  timestamp: timestamp('timestamp').notNull().defaultNow(),
  synced: boolean('synced').notNull().default(false),
}, (t) => [
  index('sync_events_tenant_synced_idx').on(t.tenant_id, t.synced),
])
