export type SyncOperation = "create" | "update" | "delete"
export type SyncEntity =
  | "order"
  | "order_item"
  | "kot"
  | "payment"
  | "customer"
  | "table"
  | "expense"
  | "day_end_report"

export interface SyncEvent {
  id: string
  tenantId: string
  deviceId: string
  operation: SyncOperation
  entity: SyncEntity
  entityId: string
  payload: Record<string, unknown>
  timestamp: string
  synced: boolean
}

export interface SyncBatchRequest {
  deviceId: string
  events: SyncEvent[]
}

export interface SyncBatchResponse {
  processed: number
  failed: Array<{ eventId: string; error: string }>
}
