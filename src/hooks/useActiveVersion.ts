import { useEffect, useState } from 'react';

const BUILD_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.9.0';

let cachedElectronVersion: string | null = null;
let pendingVersionPromise: Promise<string> | null = null;

function resolveActiveVersionAsync(): Promise<string> {
  if (cachedElectronVersion) {
    return Promise.resolve(cachedElectronVersion);
  }
  const getter =
    typeof window !== 'undefined' ? window.electronAPI?.getActiveVersion : undefined;
  if (typeof getter !== 'function') {
    return Promise.resolve(BUILD_VERSION);
  }
  if (!pendingVersionPromise) {
    pendingVersionPromise = getter()
      .then((ver) => {
        const cleaned = typeof ver === 'string' ? ver.trim().replace(/^v/i, '') : '';
        if (cleaned) {
          cachedElectronVersion = cleaned;
          return cleaned;
        }
        return BUILD_VERSION;
      })
      .catch(() => BUILD_VERSION);
  }
  return pendingVersionPromise;
}

export function useActiveVersion(): string {
  const [version, setVersion] = useState<string>(cachedElectronVersion || BUILD_VERSION);

  useEffect(() => {
    let active = true;
    void resolveActiveVersionAsync().then((resolved) => {
      if (active && resolved && resolved !== version) {
        setVersion(resolved);
      }
    });
    return () => {
      active = false;
    };
  }, [version]);

  return version;
}
