// Generic API response wrappers
export interface ApiResponse<T> {
  success: true
  data: T
}

export interface ApiError {
  success: false
  error: string
  code?: string
}

export type ApiResult<T> = ApiResponse<T> | ApiError

// Auth
export interface LoginRequest {
  phone: string
  pin: string
  deviceId?: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  user: {
    id: string
    name: string
    role: string
    tenantId: string
  }
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

// WebSocket event types
export type WsEventType =
  | "order:created"
  | "order:updated"
  | "order:settled"
  | "kot:created"
  | "kot:ready"
  | "table:updated"
  | "theme:updated"
  | "sync:ack"

export interface WsEvent<T = unknown> {
  type: WsEventType
  tenantId: string
  payload: T
  timestamp: string
}
