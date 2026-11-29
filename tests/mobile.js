// Capturas en celular (iPhone 13, táctil) y detección de desbordes horizontales.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const land = process.argv[2] === 'land'; const d = { ...devices['iPhone 13'] }; delete d.defaultBrowserType; if (land) d.viewport = { width: 844, height: 390 };
  const ctx = await b.newContext(d); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const out = process.argv[3] || '/tmp/mob';
  const R = (process.argv[4] || 'inicio,mapa,modulo-m1,leccion-m1-l1,taller,mant-mt-ict-diario,simulador,practica-p-ky-1,crear-aoi,examenes,examen-m1,perfil,ajustes').split(',');
  await p.goto('http://localhost:8080/index.html#inicio'); await p.waitForTimeout(1500);
  for (const r of R) { await p.evaluate(r => location.hash = r, r); await p.waitForTimeout(r.startsWith('mant') || r.startsWith('leccion') || r.startsWith('practica') ? 2000 : 700);
    const ov = await p.evaluate(() => { const W = innerWidth; const bad = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 2 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 4).map(e => e.tagName + '.' + [...e.classList].join('.') + ':' + Math.round(e.getBoundingClientRect().right)); return { sw: document.documentElement.scrollWidth, W, bad }; });
    console.log(r, ov.sw > ov.W ? 'DESBORDA ' + ov.sw + ' ' + ov.bad.join(' ') : 'ok'); await p.screenshot({ path: `${out}/${land ? 'L-' : ''}${r}.png` }); }
  console.log('errores', errs); await b.close();
})();
