// Builds dist/: the game page, the asset pack and the LAN server.
//   node build.js            page and server (fast, run after code changes)
//   node build.js --assets   also repack assets/ into dist/assets.js
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
writeFileSync('dist/kalboishakhi.html', readFileSync('src/index.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('built dist/kalboishakhi.html', (js.length / 1024 | 0) + ' KB');
await build({ entryPoints: ['src/lan-server.js'], bundle: true, platform: 'node', format: 'cjs', outfile: 'dist/lan-server.cjs', external: ['bufferutil', 'utf-8-validate'], logLevel: 'warning' });
if (process.argv.includes('--assets') || !existsSync('dist/assets.js')) {
  const pack = Object.fromEntries(readdirSync('assets').filter(f => /\.(bin|json|webp|jpg)$/.test(f)).sort().map(f => [f, readFileSync('assets/' + f).toString('base64')]));
  const s = 'window.KB_ASSETS=' + JSON.stringify(pack).replace(/","/g, '",\n"') + ';\n'; writeFileSync('dist/assets.js', s); console.log('built dist/assets.js', (s.length / 1048576).toFixed(1) + ' MB');
}
