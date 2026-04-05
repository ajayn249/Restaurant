import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

contextBridge.exposeInMainWorld('electron', electronAPI)

contextBridge.exposeInMainWorld('api', {
  // Menu
  menu: {
    getCategories: () => ipcRenderer.invoke('menu:getCategories'),
    getItems: (categoryId?: string) => ipcRenderer.invoke('menu:getItems', categoryId),
    getFavourites: () => ipcRenderer.invoke('menu:getFavourites'),
    syncFromAPI: () => ipcRenderer.invoke('menu:syncFromAPI'),
  },
  // Tables
  tables: {
    getAll: () => ipcRenderer.invoke('tables:getAll'),
    updateStatus: (id: string, status: string, orderId?: string | null) =>
      ipcRenderer.invoke('tables:updateStatus', id, status, orderId),
  },
  // Orders
  orders: {
    getAll: (filters?: { status?: string; type?: string }) =>
      ipcRenderer.invoke('orders:getAll', filters),
    getById: (id: string) => ipcRenderer.invoke('orders:getById', id),
    create: (data: unknown) => ipcRenderer.invoke('orders:create', data),
    settle: (id: string, data: unknown) => ipcRenderer.invoke('orders:settle', id, data),
    cancel: (id: string) => ipcRenderer.invoke('orders:cancel', id),
  },
  // KOTs
  kots: {
    create: (orderId: string) => ipcRenderer.invoke('kots:create', orderId),
    updateStatus: (kotId: string, status: string) =>
      ipcRenderer.invoke('kots:updateStatus', kotId, status),
  },
  // Sync
  sync: {
    getQueue: () => ipcRenderer.invoke('sync:getQueue'),
    markSynced: (ids: string[]) => ipcRenderer.invoke('sync:markSynced', ids),
    pushToAPI: () => ipcRenderer.invoke('sync:pushToAPI'),
  },
})
