import * as net from 'net';
import * as fs from 'fs';
import * as path from 'path';

export const NEXTAI_BRAND = {
  vendor: 'NextAI Global Technology Solution',
  domains: ['next', 'nextai', 'next.ai', 'nextai.solution', 'nextai.technology', 'nextai.global'],
  packageId: 'com.nextai.technology.antistress',
  version: '5.4.0-nextai',
  privacyPolicyUrl: 'https://sites.google.com/view/stikmangameoff/',
};

export const ADMOB_TEST_IDS = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  banner: 'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  native: 'ca-app-pub-3940256099942544/2247696110',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  waterfallTiers: [
    'nextai-tier-1',
    'nextai-tier-2',
    'nextai-tier-3',
    'nextai-tier-4',
    'nextai-tier-5',
    'nextai-tier-6',
    'nextai-tier-7',
    'nextai-tier-8',
    'nextai-tier-9',
  ],
};

export const PATHS = {
  backendRoot: path.resolve(__dirname, '..'),
  convertRoot: path.resolve(__dirname, '../..'),
  schemaFile: path.resolve(__dirname, '../database/schema_and_seed.sql'),
  dbFile: path.resolve(__dirname, '../database/nextai_antistress.db'),
  olapDbFile: path.resolve(__dirname, '../data/nextai_antistress_olap.db'),
  bundlesDir: path.resolve(__dirname, '../bundles'),
  runtimePortFile: path.resolve(__dirname, '../runtime-port.json'),
  androidAssetsDir: path.resolve(__dirname, '../../apps/android/src/main/assets'),
  webGamesDir: path.resolve(__dirname, '../../apps/web'),
  standaloneGamesDir: path.resolve(__dirname, '../../games'),
};

export function checkPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const tester = net
      .createServer()
      .once('error', () => resolve(false))
      .once('listening', () => {
        tester.close(() => resolve(true));
      })
      .listen(port);
  });
}

/**
 * Scans ports in range 1000..10000 (starting from preferred port 3188)
 * to find the first unused TCP port and writes runtime-port.json.
 */
export async function discoverAvailablePort(
  preferredStart = 3188,
  minPort = 1000,
  maxPort = 10000
): Promise<number> {
  const envPort = process.env.PORT ? parseInt(process.env.PORT, 10) : NaN;
  if (!isNaN(envPort) && envPort >= minPort && envPort <= maxPort) {
    if (await checkPortAvailable(envPort)) {
      writeRuntimePort(envPort);
      return envPort;
    }
  }

  for (let port = preferredStart; port <= maxPort; port++) {
    if (await checkPortAvailable(port)) {
      writeRuntimePort(port);
      return port;
    }
  }

  for (let port = minPort; port < preferredStart; port++) {
    if (await checkPortAvailable(port)) {
      writeRuntimePort(port);
      return port;
    }
  }

  throw new Error(`No available port found in range ${minPort}..${maxPort}`);
}

export function writeRuntimePort(port: number): void {
  const payload = {
    port,
    host: 'http://localhost:' + port,
    cmsUrl: `http://localhost:${port}/cms`,
    healthUrl: `http://localhost:${port}/api/v1/health`,
    webGamesUrl: `http://localhost:${port}/web-games`,
    standaloneGamesUrl: `http://localhost:${port}/games`,
    updatedAt: new Date().toISOString(),
    vendor: NEXTAI_BRAND.vendor,
  };
  fs.writeFileSync(PATHS.runtimePortFile, JSON.stringify(payload, null, 2), 'utf8');
}
