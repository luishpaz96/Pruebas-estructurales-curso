// Prueba sin internet: carga una vez (instala el service worker), corta la red y recorre la app.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const d = { ...devices['iPhone 13'] }; delete d.defaultBrowserType; const ctx = await b.newContext(d); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const ext = []; p.on('request', r => { if (!r.url().startsWith('http://localhost:8080')) ext.push(r.url()); });
  await p.goto('http://localhost:8080/index.html#inicio'); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 });
  const n = await p.evaluate(async () => (await caches.keys()).length && (await (await caches.open((await caches.keys())[0])).keys()).length); console.log('archivos en caché:', n);
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(2000);
  for (const r of ['inicio', 'mapa', 'leccion-m1-l1', 'mant-mt-ict-diario', 'practica-pr-ky-debug-tomb', 'crear-aoi', 'examen-m1', 'ajustes', 'juego']) {
    await p.evaluate(r => location.hash = r, r); await p.waitForTimeout(r === 'juego' ? 3500 : 1500);
    const t = (await p.evaluate(() => document.querySelector('main').innerText.trim().length)); console.log(r, t > 20 ? 'ok' : 'VACÍA');
  }
  await p.tap('[data-d="0"]'); await p.waitForTimeout(3000); await p.screenshot({ path: '/tmp/mob/offline-game.png' });
  await p.evaluate(() => location.hash = 'ajustes'); await p.waitForTimeout(800); console.log(await p.$eval('#offSt', e => e.textContent));
  const fonts = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + f.weight).join(','); }); console.log('fuentes', fonts);
  console.log('externas', ext.length, ext.slice(0, 3), 'errores', errs.slice(0, 5)); await b.close();
})();
