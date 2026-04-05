export type OrderType = "dine-in" | "delivery" | "pickup" | "online" | "home-website"
export type OrderStatus =
  | "draft"
  | "active"
  | "kot-sent"
  | "food-ready"
  | "settled"
  | "cancelled"
  | "on-hold"
export type PaymentMode = "cash" | "card" | "wallet" | "due" | "upi" | "other" | "split"

export interface OrderItem {
  id: string
  orderId: string
  menuItemId: string
  menuItemName: string
  qty: number
  unitPrice: number
  addons: Array<{ name: string; price: number }>
  note: string | null
  kotId: string | null
}

export interface Order {
  id: string
  tenantId: string
  billNumber: string | null
  type: OrderType
  status: OrderStatus
  tableId: string | null
  customerId: string | null
  waiterId: string | null
  cashierId: string | null
  deliveryBoyId: string | null
  items: OrderItem[]
  subtotal: number
  taxTotal: number
  discountAmount: number
  discountReason: string | null
  couponCode: string | null
  serviceCharge: number
  roundOff: number
  tip: number
  total: number
  paymentMode: PaymentMode | null
  isSynced: boolean
  createdAt: string
  updatedAt: string
  settledAt: string | null
}
