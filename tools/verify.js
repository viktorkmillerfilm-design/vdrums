const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const ROOT = '/workspace/vdrums';
const IDS = ['tr-909','tr-808','tr-606','tr-8s','analog-rytm','machinedrum','xbase-999','drm1','tanzbar','rd-9'];
const MIME = { '.html':'text/html; charset=utf-8', '.js':'application/javascript', '.css':'text/css', '.png':'image/png', '.jpg':'image/jpeg' };

const srv = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  const fp = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  } else { res.writeHead(404); res.end('404'); }
});

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const base = 'http://127.0.0.1:' + port;
  const br = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });

  // 1. Test picker on desktop & iPhone
  {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto(base + '/index.html#tr-808', { waitUntil: 'networkidle' });
    await pg.waitForTimeout(450);
    await pg.screenshot({ path: ROOT + '/shots/picker-desktop.png' });
    await pg.setViewportSize({ width: 844, height: 390 });
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: ROOT + '/shots/picker-iphone.png' });
    console.log('picker:', errs.length ? 'ERR: ' + errs.join(' | ') : 'OK');
    await ctx.close();
  }

  // 2. Test all 10 drum machines
  let allPass = true;
  for (const id of IDS) {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

    await pg.goto(base + '/' + id + '/index.html', { waitUntil: 'load' });
    await pg.waitForTimeout(200);

    // Panel screenshot
    const box = await pg.evaluate(() => {
      const b = document.getElementById('panel').getBoundingClientRect();
      return { x: Math.max(0, b.x), y: Math.max(0, b.y), width: b.width, height: b.height };
    });
    await pg.screenshot({ path: ROOT + '/shots/' + id + '.png', clip: box });

    // Check iPhone landscape fit
    await pg.setViewportSize({ width: 844, height: 390 });
    await pg.waitForTimeout(120);
    const iphoneFit = await pg.evaluate(() => {
      const b = document.getElementById('panel').getBoundingClientRect();
      return b.width <= 846 && b.height <= 392;
    });

    // Offline audio render: default + hot stress
    const audio = await pg.evaluate(async () => {
      const def = await D.renderOffline(2.0, false);
      const hot = await D.renderOffline(2.0, true);
      window.postMessage({ type: 'vdrums:stop' }, '*');
      return { def, hot };
    });

    const ok = errs.length === 0 && iphoneFit && audio.def.peak > 0.05 && audio.def.peak < 1.0 && audio.hot.peak > 0.05 && audio.hot.peak < 1.0;
    if (!ok) allPass = false;
    console.log(
      id.padEnd(12),
      ok ? 'PASS' : 'FAIL',
      'defPeak=' + audio.def.peak,
      'hotPeak=' + audio.hot.peak,
      'iPhoneFit=' + iphoneFit,
      errs.length ? 'ERR:' + errs.join('|') : ''
    );
    await ctx.close();
  }

  await br.close();
  srv.close();
  process.exit(allPass ? 0 : 1);
})();
