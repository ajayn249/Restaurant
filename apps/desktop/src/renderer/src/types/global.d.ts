// Single source of truth for window.api types exposed by Electron preload
declare global {
  interface Window {
    api: {
      menu: {
        getCategories: () => Promise<unknown[]>
        getItems: (categoryId?: string) => Promise<unknown[]>
        getFavourites: () => Promise<unknown[]>
      }
      tables: {
        getAll: () => Promise<unknown[]>
        updateStatus: (id: string, status: string, orderId?: string | null) => Promise<unknown>
      }
      orders: {
        create: (data: unknown) => Promise<unknown>
        settle: (id: string, data: unknown) => Promise<unknown>
        cancel: (id: string) => Promise<unknown>
        getAll: (filters?: { status?: string; type?: string }) => Promise<unknown[]>
        getById: (id: string) => Promise<unknown>
      }
      kots: {
        create: (orderId: string) => Promise<{ success: boolean; kot?: unknown; error?: string }>
        updateStatus: (kotId: string, status: string) => Promise<unknown>
      }
      sync: {
        getQueue: () => Promise<unknown[]>
        markSynced: (ids: string[]) => Promise<{ success: boolean }>
      }
    }
  }
}

export {}
