#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');
const PKG_PATH = path.join(ROOT_DIR, 'package.json');

const DEFAULT_MIN_APP_VERSION = '0.9.4';

// Heavy media extensions excluded from game-code.zip and tracked individually in manifest.assets
const HEAVY_MEDIA_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.avif',
  '.bmp',
  '.ico',
  '.mp3',
  '.ogg',
  '.wav',
  '.flac',
  '.m4a',
  '.aac',
  '.mp4',
  '.webm',
  '.mov',
]);

// Build standard IEEE 802.3 CRC-32 lookup table (zero external dependencies)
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

function computeSha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function toDosTimeDate(date) {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

/**
 * Creates a standard PKZIP archive buffer (Deflate method 8 / Store method 0) with zero npm dependencies.
 * @param {Array<{ name: string, data: Buffer, mtime?: Date }>} entries
 * @returns {Buffer}
 */
function createZipBuffer(entries) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const entry of entries) {
    const normalizedName = entry.name.replace(/\\/g, '/').replace(/^\/+/, '');
    const nameBuf = Buffer.from(normalizedName, 'utf8');
    const rawData = entry.data;
    const crc = computeCrc32(rawData);
    const compressed = zlib.deflateRawSync(rawData, { level: 9 });
    const useDeflate = compressed.length < rawData.length;
    const payload = useDeflate ? compressed : rawData;
    const method = useDeflate ? 8 : 0;
    const { dosTime, dosDate } = toDosTimeDate(entry.mtime || new Date());

    // Local File Header (30 bytes + filename)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed to extract (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(rawData.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra field length

    localChunks.push(localHeader, nameBuf, payload);

    // Central Directory Header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 filename flag
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(rawData.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra length
    centralHeader.writeUInt16LE(0, 32); // comment length
    centralHeader.writeUInt16LE(0, 34); // disk number start
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // relative offset of local header

    centralChunks.push(centralHeader, nameBuf);

    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralBuffer = Buffer.concat(centralChunks);

  // End of Central Directory Record (22 bytes)
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4); // disk number
  eocd.writeUInt16LE(0, 6); // start disk
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuffer.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // comment length

  return Buffer.concat([...localChunks, centralBuffer, eocd]);
}

function walkFiles(dirPath, rootDir = dirPath, out = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, rootDir, out);
    } else if (entry.isFile()) {
      const relPosix = path.relative(rootDir, fullPath).split(path.sep).join('/');
      out.push({ fullPath, relPosix });
    }
  }
  return out;
}

function isHeavyMediaAsset(relPosix) {
  const ext = path.posix.extname(relPosix).toLowerCase();
  if (!HEAVY_MEDIA_EXTENSIONS.has(ext)) return false;
  return relPosix.startsWith('assets/') || relPosix.startsWith('src/assets/');
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('[build-patch] Erro: pasta dist/ não encontrada. Execute "npm run build" antes.');
    process.exit(1);
  }

  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
  const version = String(pkg.version || '0.0.0').trim();
  const minAppVersion = String(process.env.MIN_APP_VERSION || DEFAULT_MIN_APP_VERSION).trim();

  const allFiles = walkFiles(DIST_DIR);
  const codeEntries = [];
  const assetsManifest = {};
  let totalAssetsBytes = 0;
  let totalRawCodeBytes = 0;

  for (const file of allFiles) {
    const data = fs.readFileSync(file.fullPath);
    const stat = fs.statSync(file.fullPath);

    if (isHeavyMediaAsset(file.relPosix)) {
      assetsManifest[file.relPosix] = {
        sha256: computeSha256(data),
        size: data.length,
      };
      totalAssetsBytes += data.length;
    } else {
      codeEntries.push({
        name: file.relPosix,
        data,
        mtime: stat.mtime,
      });
      totalRawCodeBytes += data.length;
    }
  }

  if (!codeEntries.some((e) => e.name === 'index.html')) {
    console.error('[build-patch] Erro: dist/index.html não encontrado no pacote de código.');
    process.exit(1);
  }

  fs.mkdirSync(RELEASE_DIR, { recursive: true });

  const zipBuffer = createZipBuffer(codeEntries);
  const zipFilePath = path.join(RELEASE_DIR, 'game-code.zip');
  fs.writeFileSync(zipFilePath, zipBuffer);

  const codeSha256 = computeSha256(zipBuffer);
  const codeSize = zipBuffer.length;

  const manifest = {
    version,
    minAppVersion,
    codeBundle: 'game-code.zip',
    codeSha256,
    codeSize,
    assets: assetsManifest,
  };

  const manifestPath = path.join(RELEASE_DIR, 'patch-manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  const assetCount = Object.keys(assetsManifest).length;
  console.log('');
  console.log('=== Patch Incremental Gerado (Aventura Mágica na Fazenda) ===');
  console.log(`  Versão:             v${version} (minAppVersion: v${minAppVersion})`);
  console.log(
    `  Pacote de código:   release/game-code.zip (${formatBytes(codeSize)}, ${codeEntries.length} arquivos, bruto ${formatBytes(totalRawCodeBytes)})`
  );
  console.log(`  SHA-256 do código:  ${codeSha256}`);
  console.log(
    `  Assets indexados:   ${assetCount} arquivos de mídia (${formatBytes(totalAssetsBytes)} total em disco)`
  );
  console.log(`  Manifesto salvo em: release/patch-manifest.json`);
  console.log(
    '  Upload p/ Release:  Envie release/patch-manifest.json + release/game-code.zip (e apenas os assets alterados, se houver).'
  );
  console.log('');
}

main();
