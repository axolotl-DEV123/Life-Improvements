// bridge between page and main process - 17-11-2026
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('liaStore', {
  get: k => ipcRenderer.sendSync('store:get', k),
  set: (k, v) => ipcRenderer.send('store:set', k, v),
  remove: k => ipcRenderer.send('store:remove', k)
});
contextBridge.exposeInMainWorld('liaApp', {
  lock: secs => ipcRenderer.send('med:lock', secs),
  unlock: () => ipcRenderer.send('med:unlock'),
  remind: (text, mode, labels) => ipcRenderer.send('remind', text, mode, labels),
  popupDone: () => ipcRenderer.send('popup:done'),
  corner: (on, opts) => ipcRenderer.send('corner', !!on, opts),
  relay: (op, args) => ipcRenderer.invoke('relay', op, args)
});
