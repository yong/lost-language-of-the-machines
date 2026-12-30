// Run by check.sh.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'out');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm' };
const server = http.createServer((ask, answer) => {
  const file = path.join(out, 'page', ask.url.slice(1) || 'index.html');
  if (!fs.existsSync(file)) { answer.statusCode = 404; answer.end(); return; }
  answer.setHeader('content-type', TYPES[file.split('.').pop()] ?? 'application/octet-stream');
  answer.end(fs.readFileSync(file));
}).listen(0);
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 500, height: 400 } });
  let bad = 0;
  page.on('pageerror', e => { bad++; console.log('ERROR', e.message); });
  await page.addInitScript(() => {
    window.got = [];
    const d = Object.getOwnPropertyDescriptor(Worker.prototype, 'onmessage');
    Object.defineProperty(Worker.prototype, 'onmessage', { set(f) {
      d.set.call(this, e => { if (e.data.type === 'picture') got.push(e.data.text.trim()); f(e); });
    } });
  });
  await page.goto('http://localhost:' + server.address().port);
  for (const name of ['Cube', 'Stone', 'Wall', 'Cat', 'Walk']) {
    await page.waitForFunction(() => document.body.dataset.state === 'ready', null, { timeout: 20000 });
    await page.click('#step-' + name);
    await page.evaluate(() => { got.length = 0; });
    await page.click('#run');
    await page.waitForFunction(() => document.body.dataset.state === 'ready', null, { timeout: 20000 });
    const want = fs.readFileSync(path.join(out, name + '.txt'), 'utf8').trim().split('\n\n').map(p => p.trim());
    const got = await page.evaluate(() => got);
    const same = JSON.stringify(got) === JSON.stringify(want);
    if (!same) bad++;
    console.log(same ? 'same     ' : 'DIFFERENT', name, got.length, 'of', want.length, 'pictures');
  }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e.message); process.exit(1); });
