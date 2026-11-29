// Juego en celular: portrait y landscape, entra al día 1 y toma capturas.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const land of [false, true]) {
    const d = { ...devices['iPhone 13'] }; delete d.defaultBrowserType; if (land) d.viewport = { width: 844, height: 390 };
    const ctx = await b.newContext(d); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8080/index.html#juego'); await p.waitForTimeout(2500);
    const n = land ? 'L' : 'P'; await p.screenshot({ path: `/tmp/mob/g${n}-title.png` });
    await p.tap('[data-d="0"]').catch(e => console.log('no day btn')); await p.waitForTimeout(3000);
    await p.screenshot({ path: `/tmp/mob/g${n}-1.png` });
    for (let i = 0; i < 12; i++) { const v = await p.$('#dlgN'); if (!v || !(await v.isVisible())) break; await v.tap(); await p.waitForTimeout(200); }
    await p.waitForTimeout(1500); await p.screenshot({ path: `/tmp/mob/g${n}-2.png` });
    console.log(n, errs); await ctx.close();
  }
  await b.close();
})();
