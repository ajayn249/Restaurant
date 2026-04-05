import { useState, useEffect, useCallback } from 'react'
import { MOCK_TABLES, type MockTable } from '../data/mockData'

function dbRowToTable(row: Record<string, unknown>): MockTable {
  return {
    id: row['id'] as string,
    section: row['section'] as string,
    tableNumber: row['table_number'] as string,
    capacity: row['capacity'] as number,
    status: row['status'] as MockTable['status'],
    currentAmount: undefined,
    elapsedTime: row['elapsed_start'] ? getElapsed(row['elapsed_start'] as string) : undefined,
    waiterName: undefined,
    orderCount: undefined,
  }
}

function getElapsed(startIso: string): string {
  const diffMs = Date.now() - new Date(startIso).getTime()
  const mins = Math.floor(diffMs / 60000)
  const hrs = Math.floor(mins / 60)
  return hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`
}

export function useTables() {
  const [tables, setTables] = useState<MockTable[]>(MOCK_TABLES)
  const [loading, setLoading] = useState(false)

  const loadTables = useCallback(async () => {
    if (!window.api?.tables) return
    try {
      setLoading(true)
      const rows = await window.api.tables.getAll()
      if ((rows as unknown[]).length > 0) {
        setTables((rows as Record<string, unknown>[]).map(dbRowToTable))
      }
    } catch {
      // stay with mock
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadTables() }, [loadTables])

  const updateTableStatus = useCallback(async (id: string, status: string, orderId?: string | null) => {
    if (window.api?.tables) {
      await window.api.tables.updateStatus(id, status, orderId)
      await loadTables()
    } else {
      setTables(prev => prev.map(t => t.id === id ? { ...t, status: status as MockTable['status'] } : t))
    }
  }, [loadTables])

  return { tables, loading, updateTableStatus, reload: loadTables }
}
