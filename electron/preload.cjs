'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  getActiveVersion: () => ipcRenderer.invoke('app:get-active-version'),
  getAppVersion: () => ipcRenderer.invoke('updater:get-version'),
});

contextBridge.exposeInMainWorld('amfUpdater', {
  getVersion: () => ipcRenderer.invoke('app:get-active-version'),
  startDownload: () => ipcRenderer.send('updater:download-now'),
  continueWithoutUpdate: () => ipcRenderer.send('updater:continue-without-update'),
  onStatus: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('updater:status', handler);
    return () => ipcRenderer.removeListener('updater:status', handler);
  },
  onUpdateAvailable: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('updater:available', handler);
    return () => ipcRenderer.removeListener('updater:available', handler);
  },
  onProgress: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('updater:progress', handler);
    return () => ipcRenderer.removeListener('updater:progress', handler);
  },
  onDownloaded: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('updater:downloaded', handler);
    return () => ipcRenderer.removeListener('updater:downloaded', handler);
  },
  onError: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('updater:error', handler);
    return () => ipcRenderer.removeListener('updater:error', handler);
  },
});
