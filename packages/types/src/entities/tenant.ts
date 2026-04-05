export type SubscriptionPlan = "basic" | "silver" | "gold" | "premium"
export type TenantStatus = "trial" | "active" | "suspended" | "deleted"

export interface Tenant {
  id: string
  name: string
  address: string
  gstNumber: string
  fssaiNumber: string
  logo: string | null
  subscriptionPlan: SubscriptionPlan
  status: TenantStatus
  trialExpiresAt: string | null
  settings: TenantSettings
  createdAt: string
  updatedAt: string
}

export interface TenantSettings {
  currency: string
  timezone: string
  language: string
  invoicePrefix: string
  serviceChargePercent: number
  enableLoyalty: boolean
  enableWallet: boolean
  enableOnlineOrders: boolean
}
