/**
 * Electron preload script.
 * Exposes a limited set of Electron APIs to the renderer process
 * via contextBridge, maintaining context isolation.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Get app version
  getVersion: () => ipcRenderer.invoke('get-version'),

  // Native print the current page
  print: () => ipcRenderer.invoke('print'),

  // Open a URL in the default browser
  openExternal: (url) => ipcRenderer.invoke('open-external', url),

  // Show a save dialog
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),

  // Listen for application events
  onMenuAction: (callback) => ipcRenderer.on('menu-action', (_event, action) => callback(action)),
});
