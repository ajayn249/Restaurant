import { useState, useCallback, useEffect } from 'react'

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline'

export function useSync() {
  const [status, setStatus] = useState<SyncStatus>('idle')
  const [pendingCount, setPendingCount] = useState(0)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refreshPendingCount = useCallback(async () => {
    if (!window.api?.sync) return
    try {
      const queue = await window.api.sync.getQueue() as unknown[]
      setPendingCount(queue.length)
    } catch { /* ignore */ }
  }, [])

  const sync = useCallback(async () => {
    if (!window.api?.sync) return
    setStatus('syncing')
    setError(null)

    try {
      // pushToAPI runs in main process — no CORS issues
      const result = await (window.api.sync as Record<string, () => Promise<{ processed: number; failed: unknown[]; pending: number }>>).pushToAPI()
      setPendingCount(result.pending ?? 0)
      setLastSyncedAt(new Date())
      if (result.failed?.length > 0) {
        setStatus('error')
        setError(`${result.failed.length} event(s) failed`)
      } else {
        setStatus('synced')
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setStatus(msg.includes('fetch') || msg.includes('ECONNREFUSED') ? 'offline' : 'error')
      setError(msg)
    }
  }, [])

  // Refresh pending count on mount, then auto-sync every 30s
  useEffect(() => {
    refreshPendingCount()
    const interval = setInterval(() => sync(), 30000)
    return () => clearInterval(interval)
  }, [sync, refreshPendingCount])

  return { status, pendingCount, lastSyncedAt, error, sync, refreshPendingCount }
}
