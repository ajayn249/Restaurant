import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from '../stores/useCartStore'
import type { MockMenuItem } from '../data/mockData'

const mockItem = (overrides: Partial<MockMenuItem> = {}): MockMenuItem => ({
  id: 'item-001',
  categoryId: 'cat-001',
  name: 'Masala Chai',
  price: 40,
  foodType: 'veg',
  isFavourite: false,
  isAvailable: true,
  shortCode: 'MC',
  ...overrides,
})

describe('useCartStore', () => {
  beforeEach(() => {
    // Reset to initial state before each test
    useCartStore.setState({ items: [], orderType: 'dine-in', tableId: null, tableName: 'Table 1' })
  })

  // ── addItem ───────────────────────────────────────────────────────────────

  describe('addItem', () => {
    it('adds a new item to empty cart', () => {
      useCartStore.getState().addItem(mockItem())
      const { items } = useCartStore.getState()
      expect(items).toHaveLength(1)
      expect(items[0].name).toBe('Masala Chai')
      expect(items[0].qty).toBe(1)
      expect(items[0].price).toBe(40)
    })

    it('increments qty when same item added again', () => {
      const item = mockItem()
      useCartStore.getState().addItem(item)
      useCartStore.getState().addItem(item)
      const { items } = useCartStore.getState()
      expect(items).toHaveLength(1)
      expect(items[0].qty).toBe(2)
    })

    it('adds separate entries for different items', () => {
      useCartStore.getState().addItem(mockItem({ id: 'item-001' }))
      useCartStore.getState().addItem(mockItem({ id: 'item-002', name: 'Vada Pav' }))
      expect(useCartStore.getState().items).toHaveLength(2)
    })

    it('preserves foodType on cart item', () => {
      useCartStore.getState().addItem(mockItem({ foodType: 'non-veg' }))
      expect(useCartStore.getState().items[0].foodType).toBe('non-veg')
    })

    it('sets initial qty to 1', () => {
      useCartStore.getState().addItem(mockItem())
      expect(useCartStore.getState().items[0].qty).toBe(1)
    })

    it('sets initial note to empty string', () => {
      useCartStore.getState().addItem(mockItem())
      expect(useCartStore.getState().items[0].note).toBe('')
    })
  })

  // ── removeItem ────────────────────────────────────────────────────────────

  describe('removeItem', () => {
    it('removes item by cartId', () => {
      useCartStore.getState().addItem(mockItem())
      const cartId = useCartStore.getState().items[0].cartId
      useCartStore.getState().removeItem(cartId)
      expect(useCartStore.getState().items).toHaveLength(0)
    })

    it('only removes targeted item', () => {
      useCartStore.getState().addItem(mockItem({ id: 'item-001' }))
      useCartStore.getState().addItem(mockItem({ id: 'item-002' }))
      const cartId = useCartStore.getState().items[0].cartId
      useCartStore.getState().removeItem(cartId)
      expect(useCartStore.getState().items).toHaveLength(1)
    })

    it('does nothing for unknown cartId', () => {
      useCartStore.getState().addItem(mockItem())
      useCartStore.getState().removeItem('non-existent-id')
      expect(useCartStore.getState().items).toHaveLength(1)
    })
  })

  // ── incrementQty ──────────────────────────────────────────────────────────

  describe('incrementQty', () => {
    it('increments qty by 1', () => {
      useCartStore.getState().addItem(mockItem())
      const cartId = useCartStore.getState().items[0].cartId
      useCartStore.getState().incrementQty(cartId)
      expect(useCartStore.getState().items[0].qty).toBe(2)
    })

    it('can increment multiple times', () => {
      useCartStore.getState().addItem(mockItem())
      const cartId = useCartStore.getState().items[0].cartId
      useCartStore.getState().incrementQty(cartId)
      useCartStore.getState().incrementQty(cartId)
      useCartStore.getState().incrementQty(cartId)
      expect(useCartStore.getState().items[0].qty).toBe(4)
    })
  })

  // ── decrementQty ──────────────────────────────────────────────────────────

  describe('decrementQty', () => {
    it('decrements qty by 1', () => {
      useCartStore.getState().addItem(mockItem())
      useCartStore.getState().incrementQty(useCartStore.getState().items[0].cartId)
      const cartId = useCartStore.getState().items[0].cartId
      useCartStore.getState().decrementQty(cartId)
      expect(useCartStore.getState().items[0].qty).toBe(1)
    })

    it('removes item when qty reaches 0', () => {
      useCartStore.getState().addItem(mockItem())
      const cartId = useCartStore.getState().items[0].cartId
      useCartStore.getState().decrementQty(cartId) // qty 1 → 0 → removed
      expect(useCartStore.getState().items).toHaveLength(0)
    })

    it('does not go below 0', () => {
      useCartStore.getState().addItem(mockItem())
      const cartId = useCartStore.getState().items[0].cartId
      useCartStore.getState().decrementQty(cartId)
      useCartStore.getState().decrementQty(cartId) // already removed
      expect(useCartStore.getState().items).toHaveLength(0)
    })
  })

  // ── getSubtotal ───────────────────────────────────────────────────────────

  describe('getSubtotal', () => {
    it('returns 0 for empty cart', () => {
      expect(useCartStore.getState().getSubtotal()).toBe(0)
    })

    it('calculates subtotal correctly', () => {
      useCartStore.getState().addItem(mockItem({ price: 40 }))  // qty 1 = 40
      useCartStore.getState().addItem(mockItem({ id: 'item-002', price: 120 }))  // qty 1 = 120
      expect(useCartStore.getState().getSubtotal()).toBe(160)
    })

    it('accounts for qty', () => {
      useCartStore.getState().addItem(mockItem({ price: 50 }))
      useCartStore.getState().addItem(mockItem({ price: 50 })) // +1 qty = 2
      expect(useCartStore.getState().getSubtotal()).toBe(100)
    })
  })

  // ── getItemCount ──────────────────────────────────────────────────────────

  describe('getItemCount', () => {
    it('returns 0 for empty cart', () => {
      expect(useCartStore.getState().getItemCount()).toBe(0)
    })

    it('returns total qty across all items', () => {
      useCartStore.getState().addItem(mockItem({ id: 'item-001' }))
      useCartStore.getState().addItem(mockItem({ id: 'item-001' })) // qty → 2
      useCartStore.getState().addItem(mockItem({ id: 'item-002' })) // qty 1
      expect(useCartStore.getState().getItemCount()).toBe(3)
    })
  })

  // ── setOrderType ──────────────────────────────────────────────────────────

  describe('setOrderType', () => {
    it('sets dine-in by default', () => {
      expect(useCartStore.getState().orderType).toBe('dine-in')
    })

    it('changes to delivery', () => {
      useCartStore.getState().setOrderType('delivery')
      expect(useCartStore.getState().orderType).toBe('delivery')
    })

    it('changes to pickup', () => {
      useCartStore.getState().setOrderType('pickup')
      expect(useCartStore.getState().orderType).toBe('pickup')
    })
  })

  // ── setTable ──────────────────────────────────────────────────────────────

  describe('setTable', () => {
    it('sets tableId and tableName', () => {
      useCartStore.getState().setTable('table-001', 'AC1')
      const state = useCartStore.getState()
      expect(state.tableId).toBe('table-001')
      expect(state.tableName).toBe('AC1')
    })

    it('updates tableId from null', () => {
      expect(useCartStore.getState().tableId).toBeNull()
      useCartStore.getState().setTable('t1', 'Table 1')
      expect(useCartStore.getState().tableId).toBe('t1')
    })
  })

  // ── clearCart ─────────────────────────────────────────────────────────────

  describe('clearCart', () => {
    it('clears all items', () => {
      useCartStore.getState().addItem(mockItem())
      useCartStore.getState().addItem(mockItem({ id: 'item-002' }))
      useCartStore.getState().clearCart()
      expect(useCartStore.getState().items).toHaveLength(0)
    })

    it('resets orderType to dine-in', () => {
      useCartStore.getState().setOrderType('delivery')
      useCartStore.getState().clearCart()
      expect(useCartStore.getState().orderType).toBe('dine-in')
    })

    it('resets tableId to null', () => {
      useCartStore.getState().setTable('t1', 'Table 1')
      useCartStore.getState().clearCart()
      expect(useCartStore.getState().tableId).toBeNull()
    })

    it('resets tableName to default', () => {
      useCartStore.getState().setTable('t1', 'Rooftop 3')
      useCartStore.getState().clearCart()
      expect(useCartStore.getState().tableName).toBe('Table 1')
    })
  })
})
