import { z } from "zod"

export const orderTypeSchema = z.enum(["dine-in", "delivery", "pickup", "online", "home-website"])
export const orderStatusSchema = z.enum([
  "draft",
  "active",
  "kot-sent",
  "food-ready",
  "settled",
  "cancelled",
  "on-hold",
])
export const paymentModeSchema = z.enum(["cash", "card", "wallet", "due", "upi", "other", "split"])

export const orderItemSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  menuItemId: z.string().uuid(),
  menuItemName: z.string().min(1),
  qty: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
  addons: z.array(z.object({ name: z.string(), price: z.number().nonnegative() })),
  note: z.string().nullable(),
  kotId: z.string().uuid().nullable(),
})

export const createOrderSchema = z.object({
  type: orderTypeSchema,
  tableId: z.string().uuid().nullable().optional(),
  customerId: z.string().uuid().nullable().optional(),
  waiterId: z.string().uuid().nullable().optional(),
  items: z.array(
    z.object({
      menuItemId: z.string().uuid(),
      qty: z.number().int().positive(),
      addons: z.array(z.object({ id: z.string(), name: z.string(), price: z.number() })).optional(),
      note: z.string().optional(),
    })
  ),
})

export const settleOrderSchema = z.object({
  paymentMode: paymentModeSchema,
  discountAmount: z.number().nonnegative().optional(),
  discountReason: z.string().optional(),
  couponCode: z.string().optional(),
  tip: z.number().nonnegative().optional(),
  payments: z
    .array(
      z.object({
        mode: paymentModeSchema,
        amount: z.number().positive(),
        reference: z.string().optional(),
      })
    )
    .optional(),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type SettleOrderInput = z.infer<typeof settleOrderSchema>
