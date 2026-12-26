import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { applyV21Fixes } from './apply-v21-fixes.mjs';

const outDir = 'www';
const runtimeFiles = [
  'index.html',
  'styles.css',
  'interface.css',
  'stocks-data.js',
  'native-bridge.js',
  'core.js',
  'app.js',
  'manifest.json',
  'sw.js',
  '_headers',
  'icon-192.png',
  'icon-512.png'
];

if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const file of runtimeFiles) {
  if (existsSync(file)) {
    copyFileSync(file, join(outDir, file));
  }
}

applyV21Fixes(outDir);
console.log(`Prepared ${outDir}/ with ${runtimeFiles.length} runtime files and V21 fixes.`);
