import { describe, it, expect } from 'vitest'
import { loginSchema, refreshTokenSchema } from '../schemas/auth.js'
import { menuCategorySchema, menuItemSchema } from '../schemas/menu.js'
import { createOrderSchema, settleOrderSchema } from '../schemas/order.js'

// ── Auth ────────────────────────────────────────────────────────────────────

describe('loginSchema', () => {
  it('accepts valid phone + pin', () => {
    const result = loginSchema.safeParse({ phone: '9999999999', pin: '1234' })
    expect(result.success).toBe(true)
  })

  it('rejects phone shorter than 10 digits', () => {
    const result = loginSchema.safeParse({ phone: '999999', pin: '1234' })
    expect(result.success).toBe(false)
  })

  it('rejects pin shorter than 4 digits', () => {
    const result = loginSchema.safeParse({ phone: '9999999999', pin: '12' })
    expect(result.success).toBe(false)
  })

  it('rejects pin longer than 6 digits', () => {
    const result = loginSchema.safeParse({ phone: '9999999999', pin: '1234567' })
    expect(result.success).toBe(false)
  })

  it('accepts optional deviceId', () => {
    const result = loginSchema.safeParse({ phone: '9999999999', pin: '1234', deviceId: 'device-abc' })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.deviceId).toBe('device-abc')
  })

  it('rejects missing phone', () => {
    const result = loginSchema.safeParse({ pin: '1234' })
    expect(result.success).toBe(false)
  })
})

describe('refreshTokenSchema', () => {
  it('accepts non-empty token', () => {
    const result = refreshTokenSchema.safeParse({ refreshToken: 'some.jwt.token' })
    expect(result.success).toBe(true)
  })

  it('rejects empty token', () => {
    const result = refreshTokenSchema.safeParse({ refreshToken: '' })
    expect(result.success).toBe(false)
  })
})

// ── Menu ────────────────────────────────────────────────────────────────────

describe('menuCategorySchema', () => {
  it('accepts valid category', () => {
    const result = menuCategorySchema.safeParse({ name: 'Beverages', displayOrder: 1, color: '#185FA5', isActive: true })
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = menuCategorySchema.safeParse({ name: '' })
    expect(result.success).toBe(false)
  })

  it('rejects name over 100 chars', () => {
    const result = menuCategorySchema.safeParse({ name: 'A'.repeat(101) })
    expect(result.success).toBe(false)
  })

  it('defaults isActive to true', () => {
    const result = menuCategorySchema.safeParse({ name: 'Test' })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.isActive).toBe(true)
  })

  it('defaults displayOrder to 0', () => {
    const result = menuCategorySchema.safeParse({ name: 'Test' })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.displayOrder).toBe(0)
  })
})

describe('menuItemSchema', () => {
  const baseItem = {
    categoryId: '10000000-0000-0000-0000-000000000001',
    name: 'Masala Chai',
    price: 40,
    foodType: 'veg' as const,
  }

  it('accepts valid item', () => {
    const result = menuItemSchema.safeParse(baseItem)
    expect(result.success).toBe(true)
  })

  it('rejects invalid UUID categoryId', () => {
    const result = menuItemSchema.safeParse({ ...baseItem, categoryId: 'not-a-uuid' })
    expect(result.success).toBe(false)
  })

  it('rejects negative price', () => {
    const result = menuItemSchema.safeParse({ ...baseItem, price: -10 })
    expect(result.success).toBe(false)
  })

  it('rejects invalid foodType', () => {
    const result = menuItemSchema.safeParse({ ...baseItem, foodType: 'fish' })
    expect(result.success).toBe(false)
  })

  it('defaults foodType to veg', () => {
    const result = menuItemSchema.safeParse({ ...baseItem, foodType: undefined })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.foodType).toBe('veg')
  })

  it('defaults variants to []', () => {
    const result = menuItemSchema.safeParse(baseItem)
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.variants).toEqual([])
  })

  it('accepts item with variants', () => {
    const result = menuItemSchema.safeParse({
      ...baseItem,
      variants: [{ id: '00000000-0000-0000-0000-000000000001', name: 'Small', price: 30 }],
    })
    expect(result.success).toBe(true)
  })

  it('rejects name longer than 200 chars', () => {
    const result = menuItemSchema.safeParse({ ...baseItem, name: 'A'.repeat(201) })
    expect(result.success).toBe(false)
  })
})

// ── Order ───────────────────────────────────────────────────────────────────

describe('createOrderSchema', () => {
  const baseOrder = {
    type: 'dine-in' as const,
    tableId: '00000000-0000-0000-0000-000000000001',
    items: [{ menuItemId: '10000000-0000-0000-0000-000000000001', qty: 2 }],
  }

  it('accepts valid dine-in order', () => {
    const result = createOrderSchema.safeParse(baseOrder)
    expect(result.success).toBe(true)
  })

  it('accepts delivery order without tableId', () => {
    const result = createOrderSchema.safeParse({ type: 'delivery', items: baseOrder.items })
    expect(result.success).toBe(true)
  })

  it('rejects invalid order type', () => {
    const result = createOrderSchema.safeParse({ ...baseOrder, type: 'walk-in' })
    expect(result.success).toBe(false)
  })

  it('rejects zero quantity', () => {
    const result = createOrderSchema.safeParse({
      ...baseOrder,
      items: [{ menuItemId: '10000000-0000-0000-0000-000000000001', qty: 0 }],
    })
    expect(result.success).toBe(false)
  })

  it('rejects negative quantity', () => {
    const result = createOrderSchema.safeParse({
      ...baseOrder,
      items: [{ menuItemId: '10000000-0000-0000-0000-000000000001', qty: -1 }],
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid menuItemId UUID', () => {
    const result = createOrderSchema.safeParse({
      ...baseOrder,
      items: [{ menuItemId: 'not-a-uuid', qty: 1 }],
    })
    expect(result.success).toBe(false)
  })

  it('accepts all valid order types', () => {
    const types = ['dine-in', 'delivery', 'pickup', 'online', 'home-website'] as const
    for (const type of types) {
      const result = createOrderSchema.safeParse({ type, items: baseOrder.items })
      expect(result.success).toBe(true)
    }
  })
})

describe('settleOrderSchema', () => {
  it('accepts valid cash settlement', () => {
    const result = settleOrderSchema.safeParse({ paymentMode: 'cash' })
    expect(result.success).toBe(true)
  })

  it('accepts settlement with tip and discount', () => {
    const result = settleOrderSchema.safeParse({
      paymentMode: 'upi',
      discountAmount: 50,
      tip: 20,
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid payment mode', () => {
    const result = settleOrderSchema.safeParse({ paymentMode: 'bitcoin' })
    expect(result.success).toBe(false)
  })

  it('rejects negative discount', () => {
    const result = settleOrderSchema.safeParse({ paymentMode: 'cash', discountAmount: -10 })
    expect(result.success).toBe(false)
  })

  it('rejects negative tip', () => {
    const result = settleOrderSchema.safeParse({ paymentMode: 'cash', tip: -5 })
    expect(result.success).toBe(false)
  })

  it('accepts all valid payment modes', () => {
    const modes = ['cash', 'card', 'wallet', 'due', 'upi', 'other', 'split'] as const
    for (const mode of modes) {
      const result = settleOrderSchema.safeParse({ paymentMode: mode })
      expect(result.success).toBe(true)
    }
  })

  it('accepts split payment with payments array', () => {
    const result = settleOrderSchema.safeParse({
      paymentMode: 'split',
      payments: [
        { mode: 'cash', amount: 100 },
        { mode: 'upi', amount: 50 },
      ],
    })
    expect(result.success).toBe(true)
  })
})
