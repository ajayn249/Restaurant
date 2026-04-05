export type UserRole = "owner" | "manager" | "cashier" | "waiter"

export interface User {
  id: string
  tenantId: string
  name: string
  phone: string
  role: UserRole
  pinHash: string
  deviceToken: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}
