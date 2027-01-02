// A small web server for the checks, and a browser that can draw 3D.
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', jpg: 'image/jpeg' };
const root = path.join(__dirname, 'out', 'page');
exports.serve = () => http.createServer((ask, answer) => {
  const file = path.join(root, ask.url.split('?')[0].slice(1) || 'index.html');
  if (!fs.existsSync(file)) { answer.statusCode = 404; answer.end(); return; }
  answer.setHeader('content-type', TYPES[file.split('.').pop()] ?? 'application/octet-stream');
  answer.end(fs.readFileSync(file));
}).listen(0);
exports.launch = () => require('playwright').chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
exports.visit = async (browser, server, options) => {
  const page = await (await browser.newContext(options)).newPage();
  page.on('pageerror', e => console.log('✗ Error in the page: ' + e.message));
  page.on('dialog', d => d.accept());
  await page.goto('http://localhost:' + server.address().port + '/');
  await page.waitForFunction(() => ['ready', 'running'].includes(window.course?.state), null, { timeout: 40000 });
  return page;
};
