const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('faceVault', {
  // Folder management
  selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
  listFolders: () => ipcRenderer.invoke('folders:list'),
  removeFolder: (path) => ipcRenderer.invoke('folders:remove', path),
  scanFolder: (path) => ipcRenderer.invoke('folder:scan', path),
  cancelScan: (path) => ipcRenderer.invoke('folder:cancel', path),
  openFolder: (path) => ipcRenderer.invoke('open:folder', path),

  // Settings
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (settings) => ipcRenderer.invoke('settings:update', settings),

  // External
  openExternal: (url) => ipcRenderer.invoke('open:external', url),

  // Event listeners
  onScanProgress: (callback) => ipcRenderer.on('scan:progress', (_, data) => callback(data)),
  onScanComplete: (callback) => ipcRenderer.on('scan:complete', (_, data) => callback(data)),
  onScanError: (callback) => ipcRenderer.on('scan:error', (_, data) => callback(data)),
  onFileAdded: (callback) => ipcRenderer.on('scan:fileAdded', (_, data) => callback(data)),

  removeAllListeners: () => {
    ipcRenderer.removeAllListeners('scan:progress');
    ipcRenderer.removeAllListeners('scan:complete');
    ipcRenderer.removeAllListeners('scan:error');
    ipcRenderer.removeAllListeners('scan:fileAdded');
  }
});
