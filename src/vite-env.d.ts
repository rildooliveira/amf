/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface ElectronAPI {
  isElectron?: boolean;
  getActiveVersion?: () => Promise<string>;
  getAppVersion?: () => Promise<string>;
}

interface Window {
  electronAPI?: ElectronAPI;
}
