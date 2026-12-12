import { mkdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const outDir = join(root, 'www');
const runtimeFiles = [
  'index.html',
  'styles.css',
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
  if (existsSync(join(root, file))) {
    copyFileSync(join(root, file), join(outDir, file));
  }
}

console.log(`Prepared ${runtimeFiles.length} Mizan Wealth runtime assets in www/`);
