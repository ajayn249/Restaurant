import type { MenuCategory, MenuItem, Table, Order } from '@restopos/types'
import { randomUUID } from 'crypto'

// Mock Tenant
export const TENANT_ID = 'tenant-demo-001'

// ─── Categories ──────────────────────────────────────────
const _categories: MenuCategory[] = [
  { id: 'bev', tenantId: TENANT_ID, name: 'Beverages', displayOrder: 1, color: '#185FA5', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'ind', tenantId: TENANT_ID, name: 'Indian', displayOrder: 2, color: '#C0392B', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'moc', tenantId: TENANT_ID, name: 'Mocktails', displayOrder: 3, color: '#1A7F5A', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'des', tenantId: TENANT_ID, name: 'Dessert', displayOrder: 4, color: '#BA7517', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'sta', tenantId: TENANT_ID, name: 'Starters', displayOrder: 5, color: '#6B3FA0', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'mai', tenantId: TENANT_ID, name: 'Main Course', displayOrder: 6, color: '#C05621', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'bre', tenantId: TENANT_ID, name: 'Breads', displayOrder: 7, color: '#B7791F', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'chi', tenantId: TENANT_ID, name: 'Chinese', displayOrder: 8, color: '#2C7A7B', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

// ─── Menu Items ───────────────────────────────────────────
const _items: MenuItem[] = [
  // Beverages
  { id: 'bev1', tenantId: TENANT_ID, categoryId: 'bev', name: 'Masala Chai', onlineName: null, shortCode: 'MC', price: 30, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'bev2', tenantId: TENANT_ID, categoryId: 'bev', name: 'Cold Coffee', onlineName: null, shortCode: 'CC', price: 80, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'bev3', tenantId: TENANT_ID, categoryId: 'bev', name: 'Fresh Lime Soda', onlineName: null, shortCode: 'FLS', price: 60, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'bev4', tenantId: TENANT_ID, categoryId: 'bev', name: 'Mango Lassi', onlineName: null, shortCode: 'ML', price: 70, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  // Indian
  { id: 'ind1', tenantId: TENANT_ID, categoryId: 'ind', name: 'Dal Makhani', onlineName: null, shortCode: 'DM', price: 180, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'ind2', tenantId: TENANT_ID, categoryId: 'ind', name: 'Paneer Butter Masala', onlineName: null, shortCode: 'PBM', price: 220, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'ind3', tenantId: TENANT_ID, categoryId: 'ind', name: 'Veg Biryani', onlineName: null, shortCode: 'VB', price: 200, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'ind4', tenantId: TENANT_ID, categoryId: 'ind', name: 'Chicken Biryani', onlineName: null, shortCode: 'CB', price: 280, variants: [], taxId: null, foodType: 'non-veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  // Mocktails
  { id: 'moc1', tenantId: TENANT_ID, categoryId: 'moc', name: 'Virgin Mojito', onlineName: null, shortCode: 'VM', price: 120, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'moc2', tenantId: TENANT_ID, categoryId: 'moc', name: 'Watermelon Cooler', onlineName: null, shortCode: 'WC', price: 140, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  // Dessert
  { id: 'des1', tenantId: TENANT_ID, categoryId: 'des', name: 'Gulab Jamun', onlineName: null, shortCode: 'GJ', price: 80, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'des2', tenantId: TENANT_ID, categoryId: 'des', name: 'Chocolate Brownie', onlineName: null, shortCode: 'CHB', price: 150, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  // Starters
  { id: 'sta1', tenantId: TENANT_ID, categoryId: 'sta', name: 'Veg Spring Roll', onlineName: null, shortCode: 'VSR', price: 160, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'sta2', tenantId: TENANT_ID, categoryId: 'sta', name: 'Paneer Tikka', onlineName: null, shortCode: 'PT', price: 240, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'sta3', tenantId: TENANT_ID, categoryId: 'sta', name: 'Chicken Wings', onlineName: null, shortCode: 'CW', price: 280, variants: [], taxId: null, foodType: 'non-veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'sta4', tenantId: TENANT_ID, categoryId: 'sta', name: 'Fish Finger', onlineName: null, shortCode: 'FF', price: 260, variants: [], taxId: null, foodType: 'non-veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  // Main Course
  { id: 'mai1', tenantId: TENANT_ID, categoryId: 'mai', name: 'Kadai Chicken', onlineName: null, shortCode: 'KC', price: 320, variants: [], taxId: null, foodType: 'non-veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'mai2', tenantId: TENANT_ID, categoryId: 'mai', name: 'Palak Paneer', onlineName: null, shortCode: 'PP', price: 200, variants: [], taxId: null, foodType: 'veg', isFavourite: true, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  // Breads
  { id: 'bre1', tenantId: TENANT_ID, categoryId: 'bre', name: 'Garlic Naan', onlineName: null, shortCode: 'GN', price: 50, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'bre2', tenantId: TENANT_ID, categoryId: 'bre', name: 'Tandoori Roti', onlineName: null, shortCode: 'TR', price: 30, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  // Chinese
  { id: 'chi1', tenantId: TENANT_ID, categoryId: 'chi', name: 'Veg Fried Rice', onlineName: null, shortCode: 'VFR', price: 160, variants: [], taxId: null, foodType: 'veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'chi2', tenantId: TENANT_ID, categoryId: 'chi', name: 'Chicken Chilli', onlineName: null, shortCode: 'CHC', price: 260, variants: [], taxId: null, foodType: 'non-veg', isFavourite: false, isActive: true, imageUrl: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

// ─── Tables ───────────────────────────────────────────────
const _tables: Table[] = [
  { id: 't1', tenantId: TENANT_ID, section: 'AC', tableNumber: 'AC1', capacity: 4, status: 'running', currentOrderId: 'ord1', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't2', tenantId: TENANT_ID, section: 'AC', tableNumber: 'AC2', capacity: 2, status: 'available', currentOrderId: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't3', tenantId: TENANT_ID, section: 'AC', tableNumber: 'AC3', capacity: 6, status: 'printed', currentOrderId: 'ord2', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't4', tenantId: TENANT_ID, section: 'AC', tableNumber: 'AC4', capacity: 4, status: 'running-kot', currentOrderId: 'ord3', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't5', tenantId: TENANT_ID, section: 'AC', tableNumber: 'AC5', capacity: 4, status: 'paid', currentOrderId: 'ord4', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't6', tenantId: TENANT_ID, section: 'AC', tableNumber: 'AC6', capacity: 8, status: 'available', currentOrderId: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't7', tenantId: TENANT_ID, section: 'Garden', tableNumber: 'GD1', capacity: 4, status: 'running', currentOrderId: 'ord5', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't8', tenantId: TENANT_ID, section: 'Garden', tableNumber: 'GD2', capacity: 4, status: 'available', currentOrderId: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't9', tenantId: TENANT_ID, section: 'Garden', tableNumber: 'GD3', capacity: 6, status: 'running', currentOrderId: 'ord6', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 't10', tenantId: TENANT_ID, section: 'Garden', tableNumber: 'GD4', capacity: 2, status: 'available', currentOrderId: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

// ─── Orders ───────────────────────────────────────────────
const _orders: Order[] = []

// ─── Exports ─────────────────────────────────────────────

export const categoriesStore = {
  getAll: () => [..._categories],
  getById: (id: string) => _categories.find(c => c.id === id),
  create: (data: Omit<MenuCategory, 'id' | 'createdAt' | 'updatedAt'>) => {
    const cat: MenuCategory = { ...data, id: randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    _categories.push(cat)
    return cat
  },
  update: (id: string, data: Partial<MenuCategory>) => {
    const i = _categories.findIndex(c => c.id === id)
    if (i === -1) return null
    _categories[i] = { ..._categories[i]!, ...data, updatedAt: new Date().toISOString() }
    return _categories[i]!
  },
  delete: (id: string) => {
    const i = _categories.findIndex(c => c.id === id)
    if (i === -1) return false
    _categories.splice(i, 1)
    return true
  },
}

export const itemsStore = {
  getAll: () => [..._items],
  getByCategory: (categoryId: string) => _items.filter(i => i.categoryId === categoryId),
  getById: (id: string) => _items.find(i => i.id === id),
  create: (data: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const item: MenuItem = { ...data, id: randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    _items.push(item)
    return item
  },
  update: (id: string, data: Partial<MenuItem>) => {
    const i = _items.findIndex(item => item.id === id)
    if (i === -1) return null
    _items[i] = { ..._items[i]!, ...data, updatedAt: new Date().toISOString() }
    return _items[i]!
  },
  delete: (id: string) => {
    const i = _items.findIndex(item => item.id === id)
    if (i === -1) return false
    _items.splice(i, 1)
    return true
  },
}

export const tablesStore = {
  getAll: () => [..._tables],
  getById: (id: string) => _tables.find(t => t.id === id),
  updateStatus: (id: string, status: Table['status'], currentOrderId: string | null = null) => {
    const i = _tables.findIndex(t => t.id === id)
    if (i === -1) return null
    _tables[i] = { ..._tables[i]!, status, currentOrderId, updatedAt: new Date().toISOString() }
    return _tables[i]!
  },
}

export const ordersStore = {
  getAll: () => [..._orders],
  getById: (id: string) => _orders.find(o => o.id === id),
  create: (order: Order) => { _orders.push(order); return order },
  update: (id: string, data: Partial<Order>) => {
    const i = _orders.findIndex(o => o.id === id)
    if (i === -1) return null
    _orders[i] = { ..._orders[i]!, ...data, updatedAt: new Date().toISOString() }
    return _orders[i]!
  },
}
