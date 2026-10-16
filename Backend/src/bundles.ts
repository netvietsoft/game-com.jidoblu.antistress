import * as fs from 'fs';
import * as path from 'path';
import { PATHS, NEXTAI_BRAND } from './config';
import { queryAll } from './db';

export interface AssetBundleRow {
  bundle_name: string;
  bundle_category: string;
  file_count: number;
  total_bytes: number;
  total_kb: number;
  js_bytes: number;
  texture_files: number;
  audio_files: number;
  json_files: number;
}

export interface BundleDescriptor extends AssetBundleRow {
  vendor: string;
  assetBaseUrl: string;
  localExists: boolean;
  scannedFilesCount: number;
  sampleFiles: string[];
  generatedAt: string;
}

function scanDirectoryFiles(dirPath: string, rootDir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dirPath)) return acc;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      scanDirectoryFiles(full, rootDir, acc);
    } else {
      acc.push(path.relative(rootDir, full).replace(/\\/g, '/'));
    }
  }
  return acc;
}

export function generateAllBundleDescriptors(): BundleDescriptor[] {
  fs.mkdirSync(PATHS.bundlesDir, { recursive: true });
  const rows = queryAll<AssetBundleRow>('SELECT * FROM asset_bundles ORDER BY bundle_name ASC');
  const assetsBundlesRoot = path.join(PATHS.androidAssetsDir, 'assets');
  const descriptors: BundleDescriptor[] = [];

  for (const row of rows) {
    const bundleFolder = path.join(assetsBundlesRoot, row.bundle_name);
    const localExists = fs.existsSync(bundleFolder);
    const files = localExists ? scanDirectoryFiles(bundleFolder, bundleFolder) : [];

    const descriptor: BundleDescriptor = {
      ...row,
      vendor: NEXTAI_BRAND.vendor,
      assetBaseUrl: `/assets/assets/${row.bundle_name}`,
      localExists,
      scannedFilesCount: files.length > 0 ? files.length : row.file_count,
      sampleFiles: files.slice(0, 25),
      generatedAt: new Date().toISOString(),
    };

    const outPath = path.join(PATHS.bundlesDir, `${row.bundle_name}.json`);
    fs.writeFileSync(outPath, JSON.stringify(descriptor, null, 2), 'utf8');
    descriptors.push(descriptor);
  }

  return descriptors;
}
