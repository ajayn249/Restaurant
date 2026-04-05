export type TableStatus = "available" | "running" | "printed" | "paid" | "running-kot"

export interface Table {
  id: string
  tenantId: string
  section: string
  tableNumber: string
  capacity: number
  status: TableStatus
  currentOrderId: string | null
  createdAt: string
  updatedAt: string
}
