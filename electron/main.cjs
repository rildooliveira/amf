'use strict';

const { app, BrowserWindow, ipcMain, net, protocol, shell } = require('electron');
const crypto = require('crypto');
const fs = require('fs');
const https = require('https');
const path = require('path');
const { pathToFileURL } = require('url');
const zlib = require('zlib');
const { autoUpdater } = require('electron-updater');

// Force DirectX 11 hardware GPU acceleration & zero-copy rasterization for locked 60 FPS Canvas
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('use-gl', 'angle');
app.commandLine.appendSwitch('use-angle', 'd3d11');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

// Custom app:// protocol to serve patched overlay or packaged dist/ straight from SSD with zero HTTP overhead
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
const RELEASE_DOWNLOAD_BASE =
  'https://github.com/rildooliveira/amf-releases/releases/latest/download/';
const PATCH_MANIFEST_URL = `${RELEASE_DOWNLOAD_BASE}patch-manifest.json`;
const MANIFEST_TIMEOUT_MS = 8000;
const DOWNLOAD_TIMEOUT_MS = 30000;
const FALLBACK_CHECK_TIMEOUT_MS = 5000;
const MAX_REDIRECTS = 5;
const MAX_MANIFEST_BYTES = 2 * 1024 * 1024; // 2 MB cap
const MAX_ZIP_BYTES = 50 * 1024 * 1024; // 50 MB compressed cap
const MAX_ZIP_EXTRACTED_BYTES = 80 * 1024 * 1024; // 80 MB uncompressed cap (zip-bomb guard)
const MAX_ZIP_ENTRIES = 2000;
const MAX_SINGLE_ASSET_BYTES = 50 * 1024 * 1024; // 50 MB per single asset cap

let splashWindow = null;
let mainWindow = null;
let checkTimeoutHandle = null;
let updatePromptActive = false;
let downloadStarted = false;
let gameLaunched = false;

// Incremental patch state
let cachedLocalManifest = null;
let pendingUpdateMode = null; // 'patch' | 'full' | null
let pendingPatchPlan = null;

// Standard IEEE 802.3 CRC-32 lookup table for zero-dependency ZIP verification
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC32_TABLE[i] = c >>> 0;
}

function computeCrc32(buf) {
  if (typeof zlib.crc32 === 'function') {
    return zlib.crc32(buf) >>> 0;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getPatchRootDir() {
  return path.join(app.getPath('userData'), 'game-patch');
}

function getPatchDistDir() {
  return path.join(getPatchRootDir(), 'dist');
}

function getLocalManifestPath() {
  return path.join(getPatchRootDir(), 'local-manifest.json');
}

function parseSemverParts(versionStr) {
  if (typeof versionStr !== 'string') return null;
  const cleaned = versionStr.trim().replace(/^v/i, '').split('-')[0].split('+')[0];
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(cleaned);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function compareSemver(a, b) {
  const pa = parseSemverParts(a);
  const pb = parseSemverParts(b);
  if (!pa || !pb) return 0;
  for (let i = 0; i < 3; i++) {
    if (pa[i] > pb[i]) return 1;
    if (pa[i] < pb[i]) return -1;
  }
  return 0;
}

function isValidSha256Hex(value) {
  return typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value);
}

function timingSafeHexEqual(a, b) {
  if (!isValidSha256Hex(a) || !isValidSha256Hex(b)) return false;
  const ba = Buffer.from(a.toLowerCase(), 'hex');
  const bb = Buffer.from(b.toLowerCase(), 'hex');
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function isSafeRelativePosixPath(relPath) {
  if (typeof relPath !== 'string' || relPath.length === 0 || relPath.length > 512) {
    return false;
  }
  if (relPath.includes('\0') || relPath.includes('\\') || /^[a-zA-Z]:/.test(relPath)) {
    return false;
  }
  if (relPath.startsWith('/') || relPath.endsWith('/')) {
    return false;
  }
  const segments = relPath.split('/');
  for (const seg of segments) {
    if (seg === '' || seg === '.' || seg === '..') {
      return false;
    }
  }
  return true;
}

function resolveConfinedPath(baseDir, relPosixPath) {
  if (!isSafeRelativePosixPath(relPosixPath)) return null;
  const normalizedRoot = path.resolve(baseDir);
  const resolved = path.resolve(normalizedRoot, relPosixPath);
  if (!resolved.startsWith(normalizedRoot + path.sep)) {
    return null;
  }
  return resolved;
}

function formatSizeLabel(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0.1 MB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}

function readLocalPatchManifest() {
  try {
    const manifestPath = getLocalManifestPath();
    if (!fs.existsSync(manifestPath)) {
      cachedLocalManifest = null;
      return null;
    }
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parseSemverParts(parsed.version)) {
      cachedLocalManifest = null;
      return null;
    }
    cachedLocalManifest = parsed;
    return parsed;
  } catch {
    cachedLocalManifest = null;
    return null;
  }
}

function isPatchOverlayActive() {
  const manifest = cachedLocalManifest || readLocalPatchManifest();
  if (!manifest || !parseSemverParts(manifest.version)) return false;
  // Never serve an older leftover patch if the user installed a newer full .exe binary
  if (compareSemver(manifest.version, app.getVersion()) < 0) return false;
  const patchIndex = path.join(getPatchDistDir(), 'index.html');
  return fs.existsSync(patchIndex);
}

function getActiveVersion() {
  if (isPatchOverlayActive()) {
    const manifest = cachedLocalManifest || readLocalPatchManifest();
    if (manifest && manifest.version) {
      return manifest.version;
    }
  }
  return app.getVersion();
}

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

function resolvePackagedFile(relativePath) {
  const normalizedRoot = path.resolve(DIST_DIR);
  const candidate = path.resolve(normalizedRoot, relativePath);

  // Prevent path traversal outside packaged dist/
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

  return null;
}

function resolvePatchOverlayFile(relativePath) {
  if (!isPatchOverlayActive()) return null;
  const patchRoot = path.resolve(getPatchDistDir());
  const candidate = path.resolve(patchRoot, relativePath);
  if (candidate !== patchRoot && !candidate.startsWith(patchRoot + path.sep)) {
    return null;
  }
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  return null;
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

  // 1. Check active incremental patch overlay first (userData/game-patch/dist/)
  const patchedFile = resolvePatchOverlayFile(relativePath);
  if (patchedFile) {
    return patchedFile;
  }

  // 2. Transparent fallback to packaged dist/ (preferring app.asar.unpacked for SSD speed)
  const packagedFile = resolvePackagedFile(relativePath);
  if (packagedFile) {
    return packagedFile;
  }

  // Missing asset requests must return 404 (not index.html) so AssetManager fallbacks work properly
  if (relativePath.startsWith('assets/') || path.extname(relativePath) !== '') {
    return null;
  }

  // SPA navigation fallback: prefer patched index.html if active, else packaged index.html
  const patchedIndex = resolvePatchOverlayFile('index.html');
  if (patchedIndex) return patchedIndex;

  return resolvePackagedFile('index.html');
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

function isAllowedPatchHost(hostname) {
  const host = String(hostname || '').toLowerCase();
  return (
    host === 'github.com' ||
    host.endsWith('.github.com') ||
    host.endsWith('.githubusercontent.com')
  );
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

/**
 * Fetches an HTTPS resource into memory with redirect allowlist, timeout, and size cap.
 */
function fetchHttpsBuffer(rawUrl, options = {}) {
  const {
    timeoutMs = MANIFEST_TIMEOUT_MS,
    maxBytes = MAX_MANIFEST_BYTES,
    redirectCount = 0,
  } = options;

  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      reject(new Error('URL inválida para download do patch.'));
      return;
    }

    if (parsed.protocol !== 'https:' || !isAllowedPatchHost(parsed.hostname)) {
      reject(new Error(`Host não autorizado para patch: ${parsed.hostname}`));
      return;
    }

    const req = https.get(
      parsed,
      {
        headers: {
          'User-Agent': `AMF-Launcher/${app.getVersion()}`,
          Accept: '*/*',
        },
        timeout: timeoutMs,
      },
      (res) => {
        const status = res.statusCode || 0;
        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          res.resume();
          if (redirectCount >= MAX_REDIRECTS) {
            reject(new Error('Excesso de redirecionamentos ao baixar atualização.'));
            return;
          }
          const nextUrl = new URL(res.headers.location, parsed).toString();
          fetchHttpsBuffer(nextUrl, {
            timeoutMs,
            maxBytes,
            redirectCount: redirectCount + 1,
          }).then(resolve, reject);
          return;
        }

        if (status !== 200) {
          res.resume();
          const err = new Error(`HTTP ${status} ao consultar servidor de atualização.`);
          err.statusCode = status;
          reject(err);
          return;
        }

        const chunks = [];
        let received = 0;
        res.on('data', (chunk) => {
          received += chunk.length;
          if (received > maxBytes) {
            req.destroy();
            reject(new Error('Resposta do servidor excedeu o limite seguro de tamanho.'));
            return;
          }
          chunks.push(chunk);
        });
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', reject);
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Tempo limite esgotado ao consultar atualização.'));
    });
    req.on('error', reject);
  });
}

/**
 * Streams an HTTPS file directly to disk, computing SHA-256 on the fly and reporting byte progress.
 */
function downloadHttpsFile(rawUrl, destPath, options = {}) {
  const {
    timeoutMs = DOWNLOAD_TIMEOUT_MS,
    maxBytes = MAX_ZIP_BYTES,
    redirectCount = 0,
    onProgress = null,
  } = options;

  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      reject(new Error('URL inválida para download do arquivo.'));
      return;
    }

    if (parsed.protocol !== 'https:' || !isAllowedPatchHost(parsed.hostname)) {
      reject(new Error(`Host não autorizado para download: ${parsed.hostname}`));
      return;
    }

    const req = https.get(
      parsed,
      {
        headers: {
          'User-Agent': `AMF-Launcher/${app.getVersion()}`,
          Accept: 'application/octet-stream, */*',
        },
        timeout: timeoutMs,
      },
      (res) => {
        const status = res.statusCode || 0;
        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          res.resume();
          if (redirectCount >= MAX_REDIRECTS) {
            reject(new Error('Excesso de redirecionamentos no download.'));
            return;
          }
          const nextUrl = new URL(res.headers.location, parsed).toString();
          downloadHttpsFile(nextUrl, destPath, {
            timeoutMs,
            maxBytes,
            redirectCount: redirectCount + 1,
            onProgress,
          }).then(resolve, reject);
          return;
        }

        if (status !== 200) {
          res.resume();
          const err = new Error(`HTTP ${status} ao baixar arquivo do patch.`);
          err.statusCode = status;
          reject(err);
          return;
        }

        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        const outStream = fs.createWriteStream(destPath);
        const hash = crypto.createHash('sha256');
        const contentLength = Number(res.headers['content-length']) || 0;
        let received = 0;
        let settled = false;

        const fail = (err) => {
          if (settled) return;
          settled = true;
          res.destroy();
          outStream.destroy();
          try {
            if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
          } catch {
            // ignore cleanup errors
          }
          reject(err);
        };

        res.on('data', (chunk) => {
          received += chunk.length;
          if (received > maxBytes) {
            fail(new Error('Arquivo baixado excedeu o limite seguro de tamanho.'));
            return;
          }
          hash.update(chunk);
          if (!outStream.write(chunk)) {
            res.pause();
            outStream.once('drain', () => res.resume());
          }
          if (typeof onProgress === 'function') {
            onProgress(received, contentLength);
          }
        });

        res.on('end', () => {
          if (settled) return;
          outStream.end();
        });

        outStream.on('finish', () => {
          if (settled) return;
          settled = true;
          resolve({
            size: received,
            sha256: hash.digest('hex'),
          });
        });

        res.on('error', fail);
        outStream.on('error', fail);
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Tempo limite esgotado durante o download do patch.'));
    });
    req.on('error', reject);
  });
}

function hashFileSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

/**
 * Validates remote patch-manifest.json strictly before trusting any field.
 */
function validateRemoteManifest(rawObj) {
  if (!rawObj || typeof rawObj !== 'object') {
    throw new Error('Manifesto de patch inválido.');
  }
  const version = typeof rawObj.version === 'string' ? rawObj.version.trim() : '';
  const minAppVersion =
    typeof rawObj.minAppVersion === 'string' ? rawObj.minAppVersion.trim() : '0.0.0';
  const codeBundle = typeof rawObj.codeBundle === 'string' ? rawObj.codeBundle.trim() : '';
  const codeSha256 =
    typeof rawObj.codeSha256 === 'string' ? rawObj.codeSha256.trim().toLowerCase() : '';
  const codeSize = Number(rawObj.codeSize) || 0;

  if (!parseSemverParts(version)) {
    throw new Error('Versão inválida no patch-manifest.json.');
  }
  if (!parseSemverParts(minAppVersion)) {
    throw new Error('minAppVersion inválido no patch-manifest.json.');
  }
  if (!/^[a-zA-Z0-9._-]+\.zip$/.test(codeBundle)) {
    throw new Error('Nome de codeBundle inválido no patch-manifest.json.');
  }
  if (!isValidSha256Hex(codeSha256)) {
    throw new Error('SHA-256 inválido para codeBundle no patch-manifest.json.');
  }
  if (codeSize < 0 || codeSize > MAX_ZIP_BYTES) {
    throw new Error('Tamanho de codeBundle fora do limite permitido.');
  }

  const normalizedAssets = {};
  if (rawObj.assets && typeof rawObj.assets === 'object') {
    for (const [assetPath, meta] of Object.entries(rawObj.assets)) {
      if (!isSafeRelativePosixPath(assetPath)) continue;
      if (!meta || typeof meta !== 'object') continue;
      const sha = typeof meta.sha256 === 'string' ? meta.sha256.trim().toLowerCase() : '';
      const size = Number(meta.size) || 0;
      if (!isValidSha256Hex(sha) || size < 0 || size > MAX_SINGLE_ASSET_BYTES) continue;
      normalizedAssets[assetPath] = { sha256: sha, size };
    }
  }

  return {
    version,
    minAppVersion,
    codeBundle,
    codeSha256,
    codeSize,
    assets: normalizedAssets,
  };
}

/**
 * Hardened zero-dependency PKZIP extractor with Zip Slip defense, zip-bomb cap, and CRC-32 check.
 */
function extractZipSafely(zipPath, targetDir) {
  const buf = fs.readFileSync(zipPath);
  if (buf.length < 22) {
    throw new Error('Arquivo game-code.zip corrompido (tamanho insuficiente).');
  }

  // Locate End of Central Directory (EOCD) signature 0x06054b50 from end of buffer
  const minOffset = Math.max(0, buf.length - 65557);
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= minOffset; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('Assinatura EOCD ausente em game-code.zip.');
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const centralDirSize = buf.readUInt32LE(eocdOffset + 12);
  const centralDirOffset = buf.readUInt32LE(eocdOffset + 16);

  if (totalEntries === 0 || totalEntries > MAX_ZIP_ENTRIES) {
    throw new Error(`Número inválido de arquivos no pacote (${totalEntries}).`);
  }
  if (centralDirOffset + centralDirSize > eocdOffset) {
    throw new Error('Diretório central corrompido em game-code.zip.');
  }

  fs.mkdirSync(targetDir, { recursive: true });
  const normalizedTarget = path.resolve(targetDir);

  let cursor = centralDirOffset;
  let totalExtractedBytes = 0;

  for (let idx = 0; idx < totalEntries; idx++) {
    if (cursor + 46 > buf.length || buf.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error('Entrada de diretório central inválida em game-code.zip.');
    }

    const method = buf.readUInt16LE(cursor + 10);
    const expectedCrc = buf.readUInt32LE(cursor + 16);
    const compressedSize = buf.readUInt32LE(cursor + 20);
    const uncompressedSize = buf.readUInt32LE(cursor + 24);
    const nameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const localHeaderOffset = buf.readUInt32LE(cursor + 42);

    const rawName = buf
      .subarray(cursor + 46, cursor + 46 + nameLen)
      .toString('utf8')
      .replace(/\\/g, '/');

    cursor += 46 + nameLen + extraLen + commentLen;

    // Skip explicit directory entries
    if (rawName.endsWith('/')) {
      continue;
    }

    const safeDest = resolveConfinedPath(normalizedTarget, rawName);
    if (!safeDest) {
      throw new Error(`Caminho inseguro bloqueado no pacote ZIP: ${rawName}`);
    }

    totalExtractedBytes += uncompressedSize;
    if (totalExtractedBytes > MAX_ZIP_EXTRACTED_BYTES) {
      throw new Error('Tamanho descompactado do patch excede o limite seguro.');
    }

    if (
      localHeaderOffset + 30 > buf.length ||
      buf.readUInt32LE(localHeaderOffset) !== 0x04034b50
    ) {
      throw new Error(`Cabeçalho local inválido para ${rawName}.`);
    }

    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > buf.length) {
      throw new Error(`Dados truncados para ${rawName} em game-code.zip.`);
    }

    const compressedSlice = buf.subarray(dataStart, dataEnd);
    let outputBuf;
    if (method === 0) {
      outputBuf = compressedSlice;
    } else if (method === 8) {
      outputBuf = zlib.inflateRawSync(compressedSlice, {
        maxOutputLength: Math.min(MAX_ZIP_EXTRACTED_BYTES, Math.max(uncompressedSize + 1024, 1024)),
      });
    } else {
      throw new Error(`Método de compressão ZIP não suportado (${method}) para ${rawName}.`);
    }

    if (outputBuf.length !== uncompressedSize) {
      throw new Error(`Tamanho incompatível ao extrair ${rawName}.`);
    }

    const actualCrc = computeCrc32(outputBuf);
    if (actualCrc !== expectedCrc) {
      throw new Error(`Falha de verificação CRC-32 em ${rawName}.`);
    }

    fs.mkdirSync(path.dirname(safeDest), { recursive: true });
    fs.writeFileSync(safeDest, outputBuf);
  }

  if (!fs.existsSync(path.join(normalizedTarget, 'index.html'))) {
    throw new Error('O pacote game-code.zip não contém index.html.');
  }
}

/**
 * Computes exactly which files need downloading (code zip + only modified media assets).
 */
async function planPatchDownload(remoteManifest) {
  const localManifest = readLocalPatchManifest();
  const patchIndexExists = fs.existsSync(path.join(getPatchDistDir(), 'index.html'));

  const needsCodeBundle =
    !patchIndexExists ||
    !localManifest ||
    !timingSafeHexEqual(localManifest.codeSha256 || '', remoteManifest.codeSha256);

  const changedAssets = [];
  const verifiedLocalAssetHashes = {};
  let changedAssetsBytes = 0;

  for (const [assetPath, remoteMeta] of Object.entries(remoteManifest.assets)) {
    // 1. Fast path: local-manifest already confirms exact hash and file exists locally
    const cachedEntry =
      localManifest && localManifest.assets && localManifest.assets[assetPath];
    if (
      cachedEntry &&
      timingSafeHexEqual(cachedEntry.sha256 || '', remoteMeta.sha256) &&
      (resolvePatchOverlayFile(assetPath) || resolvePackagedFile(assetPath))
    ) {
      verifiedLocalAssetHashes[assetPath] = {
        sha256: remoteMeta.sha256,
        size: remoteMeta.size,
      };
      continue;
    }

    // 2. Check existing local file (patch overlay first, then packaged dist/ or app.asar.unpacked)
    const existingLocalFile =
      resolvePatchOverlayFile(assetPath) || resolvePackagedFile(assetPath);
    if (existingLocalFile) {
      try {
        const localHash = await hashFileSha256(existingLocalFile);
        if (timingSafeHexEqual(localHash, remoteMeta.sha256)) {
          verifiedLocalAssetHashes[assetPath] = {
            sha256: remoteMeta.sha256,
            size: remoteMeta.size,
          };
          continue;
        }
      } catch {
        // Fall through to mark as needing download
      }
    }

    changedAssets.push({
      relPath: assetPath,
      sha256: remoteMeta.sha256,
      size: remoteMeta.size,
    });
    changedAssetsBytes += remoteMeta.size;
  }

  const totalDownloadBytes = (needsCodeBundle ? remoteManifest.codeSize : 0) + changedAssetsBytes;

  return {
    manifest: remoteManifest,
    needsCodeBundle,
    changedAssets,
    verifiedLocalAssetHashes,
    totalDownloadBytes,
    sizeLabel: formatSizeLabel(totalDownloadBytes),
  };
}

/**
 * Downloads a single changed asset from GitHub Release trying flattened, basename, and relative URLs.
 */
async function downloadChangedAsset(assetEntry, destPath, onProgress) {
  const flattenedName = assetEntry.relPath.replace(/\//g, '__');
  const baseName = path.posix.basename(assetEntry.relPath);
  const candidates = Array.from(
    new Set([
      `${RELEASE_DOWNLOAD_BASE}${encodeURIComponent(flattenedName)}`,
      `${RELEASE_DOWNLOAD_BASE}${encodeURIComponent(baseName)}`,
      `${RELEASE_DOWNLOAD_BASE}${assetEntry.relPath
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/')}`,
    ])
  );

  let lastErr = null;
  for (const url of candidates) {
    try {
      const result = await downloadHttpsFile(url, destPath, {
        timeoutMs: DOWNLOAD_TIMEOUT_MS,
        maxBytes: MAX_SINGLE_ASSET_BYTES,
        onProgress,
      });
      if (!timingSafeHexEqual(result.sha256, assetEntry.sha256)) {
        try {
          if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
        } catch {
          // ignore
        }
        const hashErr = new Error(
          `SHA-256 incompatível para o asset ${assetEntry.relPath}.`
        );
        hashErr.code = 'ASSET_HASH_MISMATCH';
        throw hashErr;
      }
      return result;
    } catch (err) {
      lastErr = err;
      // Only try next filename pattern when server returned 404 Not Found
      if (err && err.statusCode === 404) {
        continue;
      }
      throw err;
    }
  }

  const missingErr = new Error(
    `Asset ${assetEntry.relPath} não encontrado no release (${lastErr ? lastErr.message : '404'}).`
  );
  missingErr.code = 'ASSET_MISSING_ON_SERVER';
  throw missingErr;
}

function safeRmSync(targetPath) {
  try {
    if (fs.existsSync(targetPath)) {
      fs.rmSync(targetPath, { recursive: true, force: true });
    }
  } catch {
    // ignore cleanup failures
  }
}

/**
 * Downloads, verifies SHA-256, stages, and atomically activates an incremental patch under userData/game-patch.
 */
async function applyIncrementalPatch(plan, onProgress, onPhase) {
  const patchRoot = getPatchRootDir();
  const patchDistDir = getPatchDistDir();
  const stamp = `${Date.now()}-${process.pid}`;
  const tmpDownloadDir = path.join(patchRoot, `tmp-dl-${stamp}`);
  const stagingDir = path.join(patchRoot, `staging-${stamp}`);
  const prevBackupDir = path.join(patchRoot, `dist-prev-${stamp}`);

  fs.mkdirSync(tmpDownloadDir, { recursive: true });
  fs.mkdirSync(stagingDir, { recursive: true });

  const totalBytes = Math.max(1, plan.totalDownloadBytes || 1);
  let completedBytes = 0;

  try {
    // 1. Download & verify game-code.zip (or preserve existing patched code if only assets changed)
    if (plan.needsCodeBundle) {
      const zipDest = path.join(tmpDownloadDir, plan.manifest.codeBundle);
      const codeUrl = `${RELEASE_DOWNLOAD_BASE}${encodeURIComponent(plan.manifest.codeBundle)}`;

      const dlResult = await downloadHttpsFile(codeUrl, zipDest, {
        timeoutMs: DOWNLOAD_TIMEOUT_MS,
        maxBytes: MAX_ZIP_BYTES,
        onProgress: (received) => {
          const pct = Math.min(92, Math.round(((completedBytes + received) / totalBytes) * 92));
          onProgress(pct);
        },
      });

      if (!timingSafeHexEqual(dlResult.sha256, plan.manifest.codeSha256)) {
        throw new Error('Falha na verificação de integridade (SHA-256) do game-code.zip.');
      }

      completedBytes += dlResult.size;
      onPhase(
        Math.min(94, Math.round((completedBytes / totalBytes) * 92)),
        'Extraindo arquivos do patch...',
        'Extracting patch files...'
      );

      extractZipSafely(zipDest, stagingDir);
    } else if (fs.existsSync(patchDistDir)) {
      // Copy current patched code files into staging
      fs.cpSync(patchDistDir, stagingDir, { recursive: true, force: true });
    }

    // 2. Carry forward previously patched media assets that remain valid in the new manifest
    if (fs.existsSync(patchDistDir)) {
      for (const assetPath of Object.keys(plan.verifiedLocalAssetHashes)) {
        const existingPatchedAsset = resolveConfinedPath(patchDistDir, assetPath);
        const destStagingAsset = resolveConfinedPath(stagingDir, assetPath);
        if (
          existingPatchedAsset &&
          destStagingAsset &&
          fs.existsSync(existingPatchedAsset) &&
          !fs.existsSync(destStagingAsset)
        ) {
          fs.mkdirSync(path.dirname(destStagingAsset), { recursive: true });
          fs.copyFileSync(existingPatchedAsset, destStagingAsset);
        }
      }
    }

    // 3. Download each modified asset individually and verify its SHA-256
    const updatedAssetsMap = { ...plan.verifiedLocalAssetHashes };
    for (const assetEntry of plan.changedAssets) {
      const destAssetPath = resolveConfinedPath(stagingDir, assetEntry.relPath);
      if (!destAssetPath) {
        throw new Error(`Caminho de asset inválido bloqueado: ${assetEntry.relPath}`);
      }
      const res = await downloadChangedAsset(assetEntry, destAssetPath, (received) => {
        const pct = Math.min(96, Math.round(((completedBytes + received) / totalBytes) * 94));
        onProgress(pct);
      });
      completedBytes += res.size;
      updatedAssetsMap[assetEntry.relPath] = {
        sha256: assetEntry.sha256,
        size: assetEntry.size,
      };
    }

    // 4. Atomically promote stagingDir -> userData/game-patch/dist/ (never touching Program Files)
    onPhase(97, 'Aplicando atualização...', 'Applying update...');
    let movedOld = false;
    try {
      if (fs.existsSync(patchDistDir)) {
        fs.renameSync(patchDistDir, prevBackupDir);
        movedOld = true;
      }
      fs.renameSync(stagingDir, patchDistDir);
    } catch (swapErr) {
      // Roll back to previous dist if promotion failed
      if (movedOld && fs.existsSync(prevBackupDir) && !fs.existsSync(patchDistDir)) {
        try {
          fs.renameSync(prevBackupDir, patchDistDir);
        } catch {
          // ignore rollback error
        }
      }
      throw swapErr;
    }

    // 5. Atomically persist local-manifest.json
    const nextLocalManifest = {
      version: plan.manifest.version,
      minAppVersion: plan.manifest.minAppVersion,
      codeSha256: plan.manifest.codeSha256,
      updatedAt: new Date().toISOString(),
      assets: updatedAssetsMap,
    };
    const tmpManifestPath = path.join(patchRoot, `local-manifest-${stamp}.tmp`);
    fs.writeFileSync(tmpManifestPath, `${JSON.stringify(nextLocalManifest, null, 2)}\n`, 'utf8');
    fs.renameSync(tmpManifestPath, getLocalManifestPath());
    cachedLocalManifest = nextLocalManifest;

    // 6. Clean up temporary folders
    safeRmSync(prevBackupDir);
    safeRmSync(tmpDownloadDir);

    onPhase(100, `Patch v${plan.manifest.version} aplicado!`, `Patch v${plan.manifest.version} applied!`);
    return nextLocalManifest;
  } catch (err) {
    safeRmSync(stagingDir);
    safeRmSync(tmpDownloadDir);
    throw err;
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
      preload: path.join(__dirname, 'game-preload.cjs'),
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
    height: 290,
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
  let fullAutoStartOnAvailable = false;

  const notifySplashError = (err, allowRetry = updateAvailableFound) => {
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
      canRetry: Boolean(allowRetry),
      version: getActiveVersion(),
    });
  };

  const triggerFullElectronUpdater = (autoStartDownload = false) => {
    if (gameLaunched) return;
    pendingUpdateMode = 'full';
    pendingPatchPlan = null;
    fullAutoStartOnAvailable = Boolean(autoStartDownload);
    errorShownForCurrentAttempt = false;

    clearCheckTimeout();
    checkTimeoutHandle = setTimeout(() => {
      if (!updatePromptActive && !downloadStarted && !gameLaunched) {
        createMainWindow();
      }
    }, FALLBACK_CHECK_TIMEOUT_MS);

    autoUpdater.checkForUpdates().catch((err) => {
      notifySplashError(err, false);
    });
  };

  autoUpdater.on('checking-for-update', () => {
    sendToSplash('updater:status', {
      pt: 'Verificando instalador completo...',
      en: 'Checking for full installer update...',
      version: getActiveVersion(),
    });
  });

  autoUpdater.on('update-available', (info) => {
    clearCheckTimeout();
    pendingUpdateMode = 'full';
    updateAvailableFound = true;
    errorShownForCurrentAttempt = false;

    if (fullAutoStartOnAvailable) {
      fullAutoStartOnAvailable = false;
      updatePromptActive = false;
      downloadStarted = true;
      sendToSplash('updater:progress', {
        mode: 'full',
        percent: 0,
        transferred: 0,
        total: 0,
        bytesPerSecond: 0,
      });
      autoUpdater.downloadUpdate().catch((err) => {
        notifySplashError(err, true);
      });
      return;
    }

    updatePromptActive = true;
    sendToSplash('updater:available', {
      mode: 'full',
      version: info && info.version ? info.version : '',
      currentVersion: getActiveVersion(),
    });
  });

  autoUpdater.on('update-not-available', () => {
    clearCheckTimeout();
    sendToSplash('updater:status', {
      pt: 'Jogo atualizado! Iniciando...',
      en: 'Up to date! Launching...',
      version: getActiveVersion(),
    });
    setTimeout(() => createMainWindow(), 260);
  });

  autoUpdater.on('download-progress', (progressObj) => {
    const percent = Math.max(0, Math.min(100, Math.round(progressObj.percent || 0)));
    sendToSplash('updater:progress', {
      mode: 'full',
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
    notifySplashError(err, updateAvailableFound);
  });

  ipcMain.on('updater:download-now', async () => {
    if (downloadStarted || gameLaunched) return;
    clearCheckTimeout();
    updatePromptActive = false;
    downloadStarted = true;
    errorShownForCurrentAttempt = false;

    if (pendingUpdateMode === 'patch' && pendingPatchPlan) {
      sendToSplash('updater:progress', {
        mode: 'patch',
        percent: 0,
      });
      try {
        const applied = await applyIncrementalPatch(
          pendingPatchPlan,
          (percent) => {
            sendToSplash('updater:progress', {
              mode: 'patch',
              percent,
            });
          },
          (percent, pt, en) => {
            sendToSplash('updater:progress', {
              mode: 'patch',
              percent,
              pt,
              en,
            });
          }
        );

        sendToSplash('updater:downloaded', {
          version: applied.version,
          pt: `Atualização leve v${applied.version} concluída! Iniciando o jogo...`,
          en: `Lightweight patch v${applied.version} complete! Launching game...`,
        });
        setTimeout(() => createMainWindow(), 420);
      } catch (err) {
        // Safe fallback to full .exe updater if a changed asset was not uploaded individually
        if (err && err.code === 'ASSET_MISSING_ON_SERVER') {
          downloadStarted = false;
          sendToSplash('updater:status', {
            pt: 'Asset não encontrado no patch leve — buscando instalador completo...',
            en: 'Asset missing from lightweight patch — falling back to full installer...',
            version: getActiveVersion(),
          });
          triggerFullElectronUpdater(true);
          return;
        }
        notifySplashError(err, true);
      }
      return;
    }

    // Standard full .exe download via electron-updater
    sendToSplash('updater:progress', {
      mode: 'full',
      percent: 0,
      transferred: 0,
      total: 0,
      bytesPerSecond: 0,
    });
    autoUpdater.downloadUpdate().catch((err) => {
      notifySplashError(err, true);
    });
  });

  ipcMain.on('updater:continue-without-update', () => {
    clearCheckTimeout();
    downloadStarted = false;
    updatePromptActive = false;
    createMainWindow();
  });

  const runIncrementalUpdateCheck = async () => {
    const activeVer = getActiveVersion();
    sendToSplash('updater:status', {
      pt: 'Verificando atualizações...',
      en: 'Checking for updates...',
      version: activeVer,
    });

    try {
      const manifestBuf = await fetchHttpsBuffer(PATCH_MANIFEST_URL, {
        timeoutMs: MANIFEST_TIMEOUT_MS,
        maxBytes: MAX_MANIFEST_BYTES,
      });
      const remoteManifest = validateRemoteManifest(JSON.parse(manifestBuf.toString('utf8')));

      if (gameLaunched) return;

      // 1. If installed Electron binary is older than minAppVersion, use full .exe installer flow
      if (compareSemver(app.getVersion(), remoteManifest.minAppVersion) < 0) {
        triggerFullElectronUpdater(false);
        return;
      }

      // 2. Compare remote patch version against current active version (patch or packaged binary)
      if (compareSemver(remoteManifest.version, activeVer) > 0) {
        const plan = await planPatchDownload(remoteManifest);
        if (gameLaunched) return;

        pendingUpdateMode = 'patch';
        pendingPatchPlan = plan;
        updateAvailableFound = true;
        updatePromptActive = true;
        errorShownForCurrentAttempt = false;

        sendToSplash('updater:available', {
          mode: 'patch',
          version: remoteManifest.version,
          currentVersion: activeVer,
          sizeBytes: plan.totalDownloadBytes,
          sizeLabel: plan.sizeLabel,
          changedAssetCount: plan.changedAssets.length,
        });
        return;
      }

      // 3. Already up to date
      sendToSplash('updater:status', {
        pt: 'Jogo atualizado! Iniciando...',
        en: 'Up to date! Launching...',
        version: activeVer,
      });
      setTimeout(() => createMainWindow(), 260);
    } catch {
      // Manifest unavailable (e.g. offline, first release without patch-manifest.json, or timeout):
      // Fall back gracefully to standard electron-updater with short timeout so we never hang
      if (!gameLaunched) {
        triggerFullElectronUpdater(false);
      }
    }
  };

  splashWindow.webContents.once('did-finish-load', () => {
    void runIncrementalUpdateCheck();
  });
}

app.whenReady().then(() => {
  // Hydrate cached local patch manifest before registering protocol handlers
  readLocalPatchManifest();

  ipcMain.handle('updater:get-version', () => app.getVersion());
  ipcMain.handle('app:get-active-version', () => getActiveVersion());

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
