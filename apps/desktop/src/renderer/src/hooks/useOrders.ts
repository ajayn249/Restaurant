import { useCallback } from 'react'
import type { CartItem } from '../stores/useCartStore'

// In-memory mock store for browser dev mode (no Electron IPC)
let _mockOrderCounter = 1
const _mockOrders = new Map<string, { id: string; billNumber: string; items: CartItem[] }>()

export function useOrders() {
  const createOrder = useCallback(async (data: {
    type: string
    tableId?: string
    tableName?: string
    items: CartItem[]
  }): Promise<{ id: string; billNumber: string } | null> => {
    if (!window.api?.orders) {
      // Browser dev mode: create mock order in memory
      const id = `mock-order-${Date.now()}`
      const billNumber = `ORD-${String(_mockOrderCounter++).padStart(4, '0')}`
      _mockOrders.set(id, { id, billNumber, items: data.items })
      console.info('[mock] Order created:', billNumber, id)
      return { id, billNumber }
    }
    try {
      const result = await window.api.orders.create({
        type: data.type,
        tableId: data.tableId,
        tableName: data.tableName,
        items: data.items.map(i => ({
          menuItemId: i.menuItemId,
          menuItemName: i.name,
          qty: i.qty,
          unitPrice: i.price,
          note: i.note || undefined,
        })),
      })
      return result as { id: string; billNumber: string }
    } catch (e) {
      console.error('createOrder failed', e)
      return null
    }
  }, [])

  const sendKOT = useCallback(async (orderId: string) => {
    if (!window.api?.kots) {
      // Browser dev mode: mock KOT response
      const order = _mockOrders.get(orderId)
      const kotNumber = Math.floor(Math.random() * 90) + 1
      console.info('[mock] KOT sent for order:', orderId)
      return { success: true, kot: { kot_number: kotNumber, order_id: orderId, items: order?.items ?? [] } }
    }
    return window.api.kots.create(orderId)
  }, [])

  const settleOrder = useCallback(async (orderId: string, paymentMode: string, discountAmount?: number) => {
    if (!window.api?.orders) {
      // Browser dev mode: mock settle
      console.info('[mock] Order settled:', orderId, paymentMode)
      _mockOrders.delete(orderId)
      return { success: true }
    }
    return window.api.orders.settle(orderId, { paymentMode, discountAmount })
  }, [])

  const cancelOrder = useCallback(async (orderId: string) => {
    if (!window.api?.orders) {
      console.info('[mock] Order cancelled:', orderId)
      _mockOrders.delete(orderId)
      return { success: true }
    }
    return window.api.orders.cancel(orderId)
  }, [])

  return { createOrder, sendKOT, settleOrder, cancelOrder }
}
