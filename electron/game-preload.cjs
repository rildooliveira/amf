'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// Least-privilege read-only API for the main game window
contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  getActiveVersion: () => ipcRenderer.invoke('app:get-active-version'),
  getAppVersion: () => ipcRenderer.invoke('updater:get-version'),
});
