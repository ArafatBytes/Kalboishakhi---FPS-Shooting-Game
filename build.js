// Bundles everything into one double-clickable HTML file.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/kalboishakhi.html', readFileSync('src/index.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('built dist/kalboishakhi.html', (js.length / 1024 | 0) + ' KB');
