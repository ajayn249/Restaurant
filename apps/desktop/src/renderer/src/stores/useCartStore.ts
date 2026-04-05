import { create } from 'zustand'
import type { MockMenuItem } from '../data/mockData'

export interface CartItem {
  cartId: string
  menuItemId: string
  name: string
  price: number
  qty: number
  note: string
  foodType: 'veg' | 'non-veg' | 'egg'
}

interface CartStore {
  items: CartItem[]
  orderType: 'dine-in' | 'delivery' | 'pickup'
  tableId: string | null
  tableName: string
  addItem: (item: MockMenuItem) => void
  removeItem: (cartId: string) => void
  incrementQty: (cartId: string) => void
  decrementQty: (cartId: string) => void
  setOrderType: (type: 'dine-in' | 'delivery' | 'pickup') => void
  setTable: (tableId: string, tableName: string) => void
  clearCart: () => void
  getSubtotal: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  orderType: 'dine-in',
  tableId: null,
  tableName: 'Table 1',

  addItem: (menuItem) => {
    const { items } = get()
    const existing = items.find(i => i.menuItemId === menuItem.id)
    if (existing) {
      set({ items: items.map(i => i.cartId === existing.cartId ? { ...i, qty: i.qty + 1 } : i) })
    } else {
      const cartId = `${menuItem.id}-${Date.now()}`
      set({
        items: [...items, {
          cartId,
          menuItemId: menuItem.id,
          name: menuItem.name,
          price: menuItem.price,
          qty: 1,
          note: '',
          foodType: menuItem.foodType,
        }]
      })
    }
  },

  removeItem: (cartId) => set(s => ({ items: s.items.filter(i => i.cartId !== cartId) })),

  incrementQty: (cartId) => set(s => ({
    items: s.items.map(i => i.cartId === cartId ? { ...i, qty: i.qty + 1 } : i)
  })),

  decrementQty: (cartId) => set(s => ({
    items: s.items.map(i => i.cartId === cartId ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0)
  })),

  setOrderType: (orderType) => set({ orderType }),

  setTable: (tableId, tableName) => {
    const current = get()
    // Clear cart when switching to a different table
    if (current.tableId !== tableId) {
      set({ tableId, tableName, items: [], orderType: 'dine-in' })
    } else {
      set({ tableId, tableName })
    }
  },

  clearCart: () => set({ items: [], tableId: null, tableName: 'Table 1', orderType: 'dine-in' }),

  getSubtotal: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),

  getItemCount: () => get().items.reduce((sum, i) => sum + i.qty, 0),
}))
