'use strict';

const { app, BrowserWindow, ipcMain, net, protocol, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { autoUpdater } = require('electron-updater');

// Force DirectX 11 hardware GPU acceleration & zero-copy rasterization for locked 60 FPS Canvas
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('use-gl', 'angle');
app.commandLine.appendSwitch('use-angle', 'd3d11');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

// Custom app:// protocol to serve dist/ straight from local SSD with zero HTTP server overhead
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

const DIST_DIR = path.join(__dirname, '..', 'dist');
const CHECK_TIMEOUT_MS = 3500;

let splashWindow = null;
let mainWindow = null;
let checkTimeoutHandle = null;
let updatePromptActive = false;
let downloadStarted = false;
let gameLaunched = false;

function sendToSplash(channel, payload) {
  if (splashWindow && !splashWindow.isDestroyed()) {
    splashWindow.webContents.send(channel, payload);
  }
}

function clearCheckTimeout() {
  if (checkTimeoutHandle) {
    clearTimeout(checkTimeoutHandle);
    checkTimeoutHandle = null;
  }
}

function resolveDistFile(rawPathname) {
  let decoded = '/';
  try {
    decoded = decodeURIComponent(rawPathname || '/');
  } catch {
    decoded = '/';
  }

  const trimmed = decoded.replace(/^\/+/, '');
  const relativePath = trimmed.length === 0 ? 'index.html' : trimmed;
  const candidate = path.resolve(DIST_DIR, relativePath);
  const normalizedRoot = path.resolve(DIST_DIR);

  // Prevent path traversal outside dist/
  if (candidate !== normalizedRoot && !candidate.startsWith(normalizedRoot + path.sep)) {
    return null;
  }

  // Prefer asarUnpack on-disk files for dist/assets/** for maximum SSD read throughput
  const asarMarker = `${path.sep}app.asar${path.sep}`;
  if (candidate.includes(asarMarker)) {
    const unpackedCandidate = candidate.replace(
      asarMarker,
      `${path.sep}app.asar.unpacked${path.sep}`
    );
    if (fs.existsSync(unpackedCandidate) && fs.statSync(unpackedCandidate).isFile()) {
      return unpackedCandidate;
    }
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  // Missing asset requests must return 404 (not index.html) so AssetManager fallbacks work properly
  if (relativePath.startsWith('assets/') || path.extname(relativePath) !== '') {
    return null;
  }

  const fallbackIndex = path.join(normalizedRoot, 'index.html');
  return fs.existsSync(fallbackIndex) ? fallbackIndex : null;
}

function registerAppProtocol() {
  protocol.handle('app', async (request) => {
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', {
          status: 405,
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        });
      }
      const url = new URL(request.url);
      if (url.hostname !== 'game') {
        return new Response('Forbidden', {
          status: 403,
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        });
      }
      const filePath = resolveDistFile(url.pathname);
      if (!filePath) {
        return new Response('Not Found', {
          status: 404,
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        });
      }
      return net.fetch(pathToFileURL(filePath).toString());
    } catch (err) {
      return new Response(`Protocol Error: ${err && err.message ? err.message : 'unknown'}`, {
        status: 500,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
  });
}

function isAllowedExternalUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isAllowedGameUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (app.isPackaged) {
      return parsed.protocol === 'app:' && parsed.hostname === 'game';
    }
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

function resolveAppIcon() {
  const icoPath = path.join(__dirname, '../build/icon.ico');
  const pngPath = path.join(__dirname, '../build/icon.png');
  const asarMarker = `${path.sep}app.asar${path.sep}`;

  for (const candidate of [icoPath, pngPath]) {
    if (candidate.includes(asarMarker)) {
      const unpacked = candidate.replace(asarMarker, `${path.sep}app.asar.unpacked${path.sep}`);
      if (fs.existsSync(unpacked)) return unpacked;
    }
    if (fs.existsSync(candidate)) return candidate;
  }

  return icoPath;
}

function createMainWindow() {
  if (gameLaunched && mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.focus();
    return;
  }
  gameLaunched = true;
  clearCheckTimeout();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    title: 'Aventura Mágica na Fazenda',
    icon: resolveAppIcon(),
    backgroundColor: '#0e1116',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Open verified https:// links in the OS browser instead of spawning Electron popups
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedExternalUrl(url)) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Prevent unexpected top-level navigation away from the game origin
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isAllowedGameUrl(targetUrl)) {
      event.preventDefault();
      if (isAllowedExternalUrl(targetUrl)) {
        void shell.openExternal(targetUrl);
      }
    }
  });

  // Allow F11 fullscreen toggle
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.setFullScreen(!mainWindow.isFullScreen());
      }
    }
  });

  const revealMainWindow = () => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.close();
      splashWindow = null;
    }
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
      mainWindow.focus();
    }
  };

  mainWindow.once('ready-to-show', revealMainWindow);
  mainWindow.webContents.once('did-fail-load', revealMainWindow);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  if (app.isPackaged) {
    mainWindow.loadURL('app://game/index.html');
  } else {
    const devUrl = process.env.ELECTRON_START_URL || 'http://localhost:3000';
    mainWindow.loadURL(devUrl);
  }
}

function formatUpdaterError(err) {
  const raw = err && err.message ? String(err.message) : String(err || 'Erro desconhecido');
  const firstLine = raw.split(/\r?\n/)[0].trim();
  return firstLine.length > 180 ? `${firstLine.slice(0, 177)}...` : firstLine;
}

function createSplashAndCheckUpdates() {
  splashWindow = new BrowserWindow({
    width: 440,
    height: 280,
    icon: resolveAppIcon(),
    frame: false,
    resizable: false,
    movable: true,
    center: true,
    backgroundColor: '#12100e',
    alwaysOnTop: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  splashWindow.once('ready-to-show', () => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.show();
    }
  });

  splashWindow.on('closed', () => {
    splashWindow = null;
    if (!gameLaunched) {
      app.quit();
    }
  });

  splashWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  splashWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  splashWindow.loadFile(path.join(__dirname, 'splash.html'));

  // Mandatory manual control: NEVER auto-download updates without user confirmation
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;

  let updateAvailableFound = false;
  let errorShownForCurrentAttempt = false;

  const notifySplashError = (err) => {
    clearCheckTimeout();
    downloadStarted = false;
    updatePromptActive = true;
    if (gameLaunched) return;
    if (errorShownForCurrentAttempt) return;
    errorShownForCurrentAttempt = true;

    const message = formatUpdaterError(err);
    sendToSplash('updater:error', {
      pt: 'Falha na atualização',
      en: 'Update failed',
      message,
      canRetry: updateAvailableFound,
      version: app.getVersion(),
    });
  };

  autoUpdater.on('checking-for-update', () => {
    sendToSplash('updater:status', {
      pt: 'Verificando atualizações...',
      en: 'Checking for updates...',
      version: app.getVersion(),
    });
  });

  autoUpdater.on('update-available', (info) => {
    clearCheckTimeout();
    updateAvailableFound = true;
    updatePromptActive = true;
    errorShownForCurrentAttempt = false;
    sendToSplash('updater:available', {
      version: info && info.version ? info.version : '',
      currentVersion: app.getVersion(),
    });
  });

  autoUpdater.on('update-not-available', () => {
    clearCheckTimeout();
    sendToSplash('updater:status', {
      pt: 'Jogo atualizado! Iniciando...',
      en: 'Up to date! Launching...',
      version: app.getVersion(),
    });
    setTimeout(() => createMainWindow(), 260);
  });

  autoUpdater.on('download-progress', (progressObj) => {
    const percent = Math.max(0, Math.min(100, Math.round(progressObj.percent || 0)));
    sendToSplash('updater:progress', {
      percent,
      transferred: progressObj.transferred || 0,
      total: progressObj.total || 0,
      bytesPerSecond: progressObj.bytesPerSecond || 0,
    });
  });

  autoUpdater.on('update-downloaded', () => {
    clearCheckTimeout();
    sendToSplash('updater:downloaded', {
      pt: 'Atualização pronta! Instalando e reiniciando...',
      en: 'Update ready! Installing and restarting...',
    });
    setImmediate(() => {
      autoUpdater.quitAndInstall(false, true);
    });
  });

  autoUpdater.on('error', (err) => {
    notifySplashError(err);
  });

  ipcMain.handle('updater:get-version', () => app.getVersion());

  ipcMain.on('updater:download-now', () => {
    if (downloadStarted || gameLaunched) return;
    clearCheckTimeout();
    updatePromptActive = false;
    downloadStarted = true;
    errorShownForCurrentAttempt = false;
    sendToSplash('updater:progress', {
      percent: 0,
      transferred: 0,
      total: 0,
      bytesPerSecond: 0,
    });
    autoUpdater.downloadUpdate().catch((err) => {
      notifySplashError(err);
    });
  });

  ipcMain.on('updater:continue-without-update', () => {
    clearCheckTimeout();
    downloadStarted = false;
    updatePromptActive = false;
    createMainWindow();
  });

  // Maximum 3.5s timeout if offline or GitHub unreachable during initial check
  checkTimeoutHandle = setTimeout(() => {
    if (!updatePromptActive && !downloadStarted && !gameLaunched) {
      createMainWindow();
    }
  }, CHECK_TIMEOUT_MS);

  splashWindow.webContents.once('did-finish-load', () => {
    autoUpdater.checkForUpdates().catch((err) => {
      notifySplashError(err);
    });
  });
}

app.whenReady().then(() => {
  registerAppProtocol();

  if (app.isPackaged) {
    createSplashAndCheckUpdates();
  } else {
    createMainWindow();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
