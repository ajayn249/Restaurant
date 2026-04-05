export type KotStatus = "pending" | "preparing" | "ready" | "cancelled"

export interface KotItem {
  menuItemId: string
  menuItemName: string
  qty: number
  addons: Array<{ name: string; price: number }>
  note: string | null
}

export interface Kot {
  id: string
  orderId: string
  tenantId: string
  kotNumber: number
  items: KotItem[]
  status: KotStatus
  printedAt: string | null
  readyAt: string | null
  createdAt: string
  updatedAt: string
}
