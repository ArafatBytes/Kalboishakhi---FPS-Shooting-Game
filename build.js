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
if (existsSync('assets/voice/voice.json')) { // recordings made with dist/record.html and saved in assets/voice/own/ replace the generated clips
  const V = JSON.parse(readFileSync('assets/voice/voice.json', 'utf8')), own = 'assets/voice/own'; let n = 0; if (existsSync(own)) for (const f of readdirSync(own).filter(f => f.endsWith('.json')).sort()) for (const [k, r] of Object.entries(JSON.parse(readFileSync(own + '/' + f, 'utf8')))) { V[k] = r; n++; }
  const v = 'window.KB_VOICE=' + JSON.stringify(V).replace(/\],"/g, '],\n"') + ';\n'; writeFileSync('dist/voice.js', v); console.log('built dist/voice.js', (v.length / 1048576).toFixed(1) + ' MB', n ? n + ' recorded lines' : '');
}
{ const m = await import('./src/lines.js?' + Date.now()); writeFileSync('dist/record.html', readFileSync('tools/record.html', 'utf8').replace('/*LINES*/', () => `const LINES=${JSON.stringify(m.LINES)},VOICES=${JSON.stringify(m.VOICES)};`)); }
// Characters and weapons go to assets.js, the photo-scanned world to world.js. Both rarely change.
for (const [out, dir, head] of [['assets.js', 'assets', 'window.KB_ASSETS='], ['world.js', 'assets/world', 'Object.assign(window.KB_ASSETS,']]) if (process.argv.includes('--assets') || !existsSync('dist/' + out)) {
  const pack = Object.fromEntries(readdirSync(dir).filter(f => /\.(bin|webp|jpg)$|^clips\.json$/.test(f)).sort().map(f => [f, readFileSync(dir + '/' + f).toString('base64')]));
  const s = head + JSON.stringify(pack).replace(/","/g, '",\n"') + (head.endsWith(',') ? ');\n' : ';\n'); writeFileSync('dist/' + out, s); console.log('built dist/' + out, (s.length / 1048576).toFixed(1) + ' MB');
}
