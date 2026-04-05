import type { PaymentMode } from "./order.js"

export interface Payment {
  id: string
  orderId: string
  tenantId: string
  mode: PaymentMode
  amount: number
  reference: string | null
  createdAt: string
}

export interface Expense {
  id: string
  tenantId: string
  category: string
  amount: number
  note: string | null
  createdById: string
  createdAt: string
}

export interface DayEndReport {
  id: string
  tenantId: string
  date: string
  invoiceRange: string
  successOrders: number
  cancelledOrders: number
  complimentaryOrders: number
  salesReturnOrders: number
  cashBalance: number
  cardTotal: number
  onlineTotal: number
  submittedById: string
  createdAt: string
}
