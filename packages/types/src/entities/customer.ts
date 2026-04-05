export interface Customer {
  id: string
  tenantId: string
  name: string
  phone: string
  email: string | null
  address: string | null
  loyaltyPoints: number
  walletBalance: number
  dueBalance: number
  createdAt: string
  updatedAt: string
}
