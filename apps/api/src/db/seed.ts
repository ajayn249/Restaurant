import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { db } from './client.js'
import { tenants, users, menu_categories, menu_items, tables } from './schema.js'

const TENANT_ID = '00000000-0000-0000-0000-000000000001'

async function seed() {
  console.log('🌱 Seeding database...')

  // Tenant
  await db.insert(tenants).values({
    id: TENANT_ID,
    name: 'Dehini Restaurant',
    address: '12, MG Road, Bengaluru - 560001',
    gst_number: '29AABCD1234E1Z5',
    subscription_plan: 'gold',
    status: 'active',
    settings: {
      currency: 'INR', timezone: 'Asia/Kolkata', language: 'en',
      invoicePrefix: 'ORD', serviceChargePercent: 0,
      enableLoyalty: true, enableWallet: true, enableOnlineOrders: false,
    },
  }).onConflictDoNothing()

  // Owner user — PIN: 1234
  const pinHash = await bcrypt.hash('1234', 10)
  await db.insert(users).values({
    tenant_id: TENANT_ID,
    name: 'Deepak (Owner)',
    phone: '9999999999',
    role: 'owner',
    pin_hash: pinHash,
    is_active: true,
  }).onConflictDoNothing()

  // Categories
  const cats = [
    { id: '10000000-0000-0000-0000-000000000001', name: 'Beverages', display_order: 1, color: '#185FA5' },
    { id: '10000000-0000-0000-0000-000000000002', name: 'Indian', display_order: 2, color: '#C0392B' },
    { id: '10000000-0000-0000-0000-000000000003', name: 'Mocktails', display_order: 3, color: '#1A7F5A' },
    { id: '10000000-0000-0000-0000-000000000004', name: 'Dessert', display_order: 4, color: '#BA7517' },
    { id: '10000000-0000-0000-0000-000000000005', name: 'Starters', display_order: 5, color: '#6B3FA0' },
    { id: '10000000-0000-0000-0000-000000000006', name: 'Main Course', display_order: 6, color: '#C05621' },
    { id: '10000000-0000-0000-0000-000000000007', name: 'Breads', display_order: 7, color: '#B7791F' },
    { id: '10000000-0000-0000-0000-000000000008', name: 'Chinese', display_order: 8, color: '#2C7A7B' },
  ]
  for (const cat of cats) {
    await db.insert(menu_categories).values({ ...cat, tenant_id: TENANT_ID, is_active: true }).onConflictDoNothing()
  }

  // Menu items (representative set)
  const items = [
    // Beverages
    { category_id: cats[0].id, name: 'Masala Chai', short_code: 'MC', price: '30', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[0].id, name: 'Cold Coffee', short_code: 'CC', price: '80', food_type: 'veg' as const, is_favourite: false },
    { category_id: cats[0].id, name: 'Fresh Lime Soda', short_code: 'FLS', price: '60', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[0].id, name: 'Mango Lassi', short_code: 'ML', price: '70', food_type: 'veg' as const, is_favourite: false },
    { category_id: cats[0].id, name: 'Filter Coffee', short_code: 'FC', price: '40', food_type: 'veg' as const, is_favourite: false },
    // Indian
    { category_id: cats[1].id, name: 'Dal Makhani', short_code: 'DM', price: '180', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[1].id, name: 'Paneer Butter Masala', short_code: 'PBM', price: '220', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[1].id, name: 'Veg Biryani', short_code: 'VB', price: '200', food_type: 'veg' as const, is_favourite: false },
    { category_id: cats[1].id, name: 'Chicken Biryani', short_code: 'CB', price: '280', food_type: 'non-veg' as const, is_favourite: true },
    { category_id: cats[1].id, name: 'Butter Naan', short_code: 'BN', price: '40', food_type: 'veg' as const, is_favourite: false },
    // Mocktails
    { category_id: cats[2].id, name: 'Virgin Mojito', short_code: 'VM', price: '120', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[2].id, name: 'Watermelon Cooler', short_code: 'WC', price: '140', food_type: 'veg' as const, is_favourite: false },
    { category_id: cats[2].id, name: 'Blue Lagoon', short_code: 'BL', price: '150', food_type: 'veg' as const, is_favourite: false },
    // Dessert
    { category_id: cats[3].id, name: 'Gulab Jamun', short_code: 'GJ', price: '80', food_type: 'veg' as const, is_favourite: false },
    { category_id: cats[3].id, name: 'Chocolate Brownie', short_code: 'CHB', price: '150', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[3].id, name: 'Kulfi', short_code: 'KUL', price: '90', food_type: 'veg' as const, is_favourite: false },
    // Starters
    { category_id: cats[4].id, name: 'Paneer Tikka', short_code: 'PT', price: '240', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[4].id, name: 'Chicken Wings', short_code: 'CW', price: '280', food_type: 'non-veg' as const, is_favourite: true },
    { category_id: cats[4].id, name: 'Fish Finger', short_code: 'FF', price: '260', food_type: 'non-veg' as const, is_favourite: false },
    { category_id: cats[4].id, name: 'Veg Spring Roll', short_code: 'VSR', price: '160', food_type: 'veg' as const, is_favourite: false },
    // Main Course
    { category_id: cats[5].id, name: 'Palak Paneer', short_code: 'PP', price: '200', food_type: 'veg' as const, is_favourite: true },
    { category_id: cats[5].id, name: 'Kadai Chicken', short_code: 'KC', price: '320', food_type: 'non-veg' as const, is_favourite: false },
    { category_id: cats[5].id, name: 'Mutton Curry', short_code: 'MUT', price: '380', food_type: 'non-veg' as const, is_favourite: false },
    // Breads
    { category_id: cats[6].id, name: 'Garlic Naan', short_code: 'GN', price: '50', food_type: 'veg' as const, is_favourite: false },
    { category_id: cats[6].id, name: 'Tandoori Roti', short_code: 'TR', price: '30', food_type: 'veg' as const, is_favourite: false },
    // Chinese
    { category_id: cats[7].id, name: 'Veg Fried Rice', short_code: 'VFR', price: '160', food_type: 'veg' as const, is_favourite: false },
    { category_id: cats[7].id, name: 'Chicken Chilli', short_code: 'CHC', price: '260', food_type: 'non-veg' as const, is_favourite: false },
    { category_id: cats[7].id, name: 'Hakka Noodles', short_code: 'HN', price: '180', food_type: 'veg' as const, is_favourite: false },
  ]
  for (const item of items) {
    await db.insert(menu_items).values({
      ...item,
      tenant_id: TENANT_ID,
      variants: [],
      is_active: true,
    }).onConflictDoNothing()
  }

  // Tables
  const tableSeed = [
    { section: 'AC', table_number: 'AC1', capacity: 4, status: 'available' as const },
    { section: 'AC', table_number: 'AC2', capacity: 2, status: 'available' as const },
    { section: 'AC', table_number: 'AC3', capacity: 6, status: 'available' as const },
    { section: 'AC', table_number: 'AC4', capacity: 4, status: 'available' as const },
    { section: 'AC', table_number: 'AC5', capacity: 4, status: 'available' as const },
    { section: 'AC', table_number: 'AC6', capacity: 8, status: 'available' as const },
    { section: 'Garden', table_number: 'GD1', capacity: 4, status: 'available' as const },
    { section: 'Garden', table_number: 'GD2', capacity: 4, status: 'available' as const },
    { section: 'Garden', table_number: 'GD3', capacity: 6, status: 'available' as const },
    { section: 'Garden', table_number: 'GD4', capacity: 2, status: 'available' as const },
    { section: 'Garden', table_number: 'GD5', capacity: 4, status: 'available' as const },
    { section: 'Garden', table_number: 'GD6', capacity: 8, status: 'available' as const },
    { section: 'Rooftop', table_number: 'RT1', capacity: 4, status: 'available' as const },
    { section: 'Rooftop', table_number: 'RT2', capacity: 4, status: 'available' as const },
    { section: 'Rooftop', table_number: 'RT3', capacity: 2, status: 'available' as const },
    { section: 'Rooftop', table_number: 'RT4', capacity: 6, status: 'available' as const },
  ]
  for (const t of tableSeed) {
    await db.insert(tables).values({ ...t, tenant_id: TENANT_ID }).onConflictDoNothing()
  }

  console.log('✅ Seed complete!')
  process.exit(0)
}

seed().catch(e => { console.error('❌ Seed failed:', e); process.exit(1) })
