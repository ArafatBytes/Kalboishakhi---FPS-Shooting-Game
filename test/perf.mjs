// Frame cost breakdown on the local GPU, by switching features off one at a time.
import puppeteer from 'puppeteer-core'; import { existsSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const b = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'], defaultViewport: { width: 1280, height: 720 } }), p = await b.newPage(); p.on('pageerror', e => console.log(e.message));
await p.goto(pathToFileURL('dist/kalboishakhi.html').href); await p.waitForFunction('window.__KB');
console.log(await p.evaluate(() => {
  const G = __KB, gl = G.r.getContext(), px = new Uint8Array(4), out = {}; G.manual = true; G.newMission(); G.state = 'play'; G.god = true; Object.assign(G.player.pos, { x: 13.2, z: 29 }); G.player.yaw = -.75;
  const T = f => { for (let i = 0; i < 4; i++) f(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); for (let i = 0; i < 20; i++) f(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return +((performance.now() - t) / 20).toFixed(1); };
  for (let i = 0; i < 25; i++) { G.step(1 / 60); G.draw(); } out.step = T(() => G.step(1 / 60)); G.r.info.autoReset = false; G.r.info.reset(); G.draw(); out.calls = G.r.info.render.calls; out.tris = G.r.info.render.triangles; out.full = T(() => G.draw()); const a = G.torch.shadow.autoUpdate; G.torch.shadow.autoUpdate = false; out.noTorchShadow = T(() => G.draw()); G.torch.shadow.autoUpdate = a;
  G.bloom.enabled = false; out.noBloom = T(() => G.draw()); G.bloom.enabled = true; G.scale = .6; G.rescale(); out.scale70 = T(() => G.draw()); G.quality = 0; G.size(); out.fastMode = T(() => G.draw()); return out; })); await b.close();
