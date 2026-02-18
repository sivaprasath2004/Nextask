const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getStoragePath: () => ipcRenderer.invoke('get-storage-path'),
  getCustomStoragePath: () => ipcRenderer.invoke('get-custom-storage-path'),
  setStoragePath: (path) => ipcRenderer.invoke('set-storage-path', path),
  readLocalData: (filename) => ipcRenderer.invoke('read-local-data', filename),
  writeLocalData: (filename, data) => ipcRenderer.invoke('write-local-data', filename, data),
})
