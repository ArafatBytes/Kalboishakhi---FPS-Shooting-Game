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
// Bangla speech, made by tools/voices.py. Small, so it is always repacked.
if (existsSync('assets/voice/voice.json')) { const v = 'window.KB_VOICE=' + readFileSync('assets/voice/voice.json', 'utf8').replace(/\],"/g, '],\n"') + ';\n'; writeFileSync('dist/voice.js', v); console.log('built dist/voice.js', (v.length / 1048576).toFixed(1) + ' MB'); }
// Characters and weapons go to assets.js, the photo-scanned world to world.js. Both rarely change.
for (const [out, dir, head] of [['assets.js', 'assets', 'window.KB_ASSETS='], ['world.js', 'assets/world', 'Object.assign(window.KB_ASSETS,']]) if (process.argv.includes('--assets') || !existsSync('dist/' + out)) {
  const pack = Object.fromEntries(readdirSync(dir).filter(f => /\.(bin|webp|jpg)$|^clips\.json$/.test(f)).sort().map(f => [f, readFileSync(dir + '/' + f).toString('base64')]));
  const s = head + JSON.stringify(pack).replace(/","/g, '",\n"') + (head.endsWith(',') ? ');\n' : ';\n'); writeFileSync('dist/' + out, s); console.log('built dist/' + out, (s.length / 1048576).toFixed(1) + ' MB');
}
