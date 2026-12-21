// The LAN server: serves the game page and relays messages between the host's browser and everyone else.
// Bundled to dist/lan-server.cjs so that running it needs Node.js but no `npm install`.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { WebSocketServer } from 'ws';

const solo = process.argv.includes('--solo'), PORT = +(process.env.PORT || (solo ? 8421 : 8420)), DIR = __dirname, MAX = 8, FILES = { '/': 'kalboishakhi.html', '/kalboishakhi.html': 'kalboishakhi.html', '/assets.js': 'assets.js', '/world.js': 'world.js', '/voice.js': 'voice.js' };
const lan = () => Object.entries(os.networkInterfaces()).flatMap(([n, a]) => a.filter(i => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.')).map(i => ({ n, a: i.address }))).sort((p, q) => /virtual|vethernet|wsl|vmware|docker|vpn/i.test(p.n) - /virtual|vethernet|wsl|vmware|docker|vpn/i.test(q.n)).map(i => `${i.a}:${PORT}`);

const srv = http.createServer((q, r) => {
  const f = FILES[(q.url || '/').split('?')[0]]; if (!f || q.method !== 'GET') { r.writeHead(404); r.end('Not found'); return; }
  r.writeHead(200, { 'Content-Type': f.endsWith('js') ? 'text/javascript' : 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }); fs.createReadStream(path.join(DIR, f)).pipe(r);
});
// Only pages served by this server, or the game opened as a file, may connect.
const allowed = q => { const o = q.headers.origin; if (!o || o === 'null' || o.startsWith('file:')) return true; try { return new URL(o).host === q.headers.host; } catch { return false; } };
const wss = new WebSocketServer({ server: srv, maxPayload: 1 << 20, verifyClient: i => allowed(i.req) }), P = new Map(); let next = 1, busy = false;
const tx = (w, m) => { if (w.readyState === 1) w.send(typeof m === 'string' ? m : JSON.stringify(m)); }, host = () => [...P.values()].find(p => p.host), list = () => { const m = JSON.stringify({ t: 'players', list: [...P.values()].map(({ id, name, gun, host: h }) => ({ id, name, gun, host: h })) }); for (const p of P.values()) tx(p.w, m); }, text = (s, n) => String(s ?? '').replace(/[<>&"'`\\]/g, '').slice(0, n);
wss.on('connection', w => {
  let me = null; w.on('error', () => {}); w.alive = true; w.on('pong', () => { w.alive = true; });
  w.on('message', d => {
    let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return;
    if (!me) { if (m.t !== 'join') return; if (solo) { tx(w, { t: 'no', why: 'This is the single-player launcher. To host, close it and run "Play on LAN.bat".' }); return; } if (P.size >= MAX) { tx(w, { t: 'no', why: `The team is full (${MAX} players).` }); return; } me = { id: -next++, name: text(m.name, 16) || 'Officer', gun: text(m.gun, 8), host: P.size === 0, w }; if (me.host) busy = false; P.set(me.id, me); tx(w, { t: 'hi', id: me.id, host: me.host, addrs: lan(), busy }); console.log(`  ${me.name} joined${me.host ? ' as host' : ''} (${P.size} connected)`); list(); return; }
    if (m.t === 'gun') { me.gun = text(m.gun, 8); list(); return; } if (m.t !== 'd') return;
    if (me.host) { if (m.k === 'start') busy = true; if (m.k === 'end') busy = false; const s = JSON.stringify({ t: 'd', k: m.k, d: m.d }); if (m.to != null) { const p = P.get(m.to); if (p) tx(p.w, s); } else for (const p of P.values()) if (p !== me && !(m.k === 'snap' && p.w.bufferedAmount > 400000)) tx(p.w, s); } else { const h = host(); if (h) tx(h.w, { t: 'd', from: me.id, k: m.k, d: m.d }); }
  });
  w.on('close', () => { if (!me) return; P.delete(me.id); console.log(`  ${me.name} left (${P.size} connected)`); if (me.host) { busy = false; for (const p of P.values()) { tx(p.w, { t: 'bye', why: 'The host closed the game.' }); p.w.close(); } P.clear(); } else list(); });
});
setInterval(() => { for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; w.ping(); } }, 10000).unref();

// Laptops with two graphics chips often run browsers on the slow one. Chrome and Edge take a flag that picks the fast one,
// but only in a window with its own profile.
function open(url) {
  if (process.argv.includes('--no-open')) return;
  if (process.platform === 'win32') {
    const e = process.env, exe = [[e.ProgramFiles, 'Google/Chrome/Application/chrome.exe'], [e['ProgramFiles(x86)'], 'Google/Chrome/Application/chrome.exe'], [e.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'], [e['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe'], [e.ProgramFiles, 'Microsoft/Edge/Application/msedge.exe']].filter(p => p[0]).map(p => path.join(...p)).find(f => fs.existsSync(f));
    if (exe) { spawn(exe, ['--force_high_performance_gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${path.join(e.LOCALAPPDATA || os.tmpdir(), 'Kalboishakhi', 'browser')}`, '--start-maximized', `--app=${url}`], { detached: true, stdio: 'ignore' }).unref(); return; }
    spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore' }); return;
  }
  spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' }).on('error', () => {});
}
const url = `http://localhost:${PORT}/${solo ? '' : '?lan'}`;
srv.on('error', e => { if (e.code === 'EADDRINUSE') { console.log(`\n  The game server is already running. Opening the game.\n`); open(url); setTimeout(() => process.exit(0), 1500); } else { console.log(e.message); process.exit(1); } });
srv.listen(PORT, solo ? '127.0.0.1' : '0.0.0.0', () => { const a = lan(); console.log(solo ? `\n  KALBOISHAKHI is running. Keep this window open while you play.\n` : `\n  KALBOISHAKHI - LAN server is running. Keep this window open while you play.\n\n  You:      http://localhost:${PORT}\n${a.length ? a.map((x, i) => `  ${i ? '   or   ' : 'Friends:'}  http://${x}`).join('\n') : '  No network found. Connect to Wi-Fi or a cable first.'}\n\n  If Windows asks about the firewall, tick both boxes and allow access.\n`); open(url); });
