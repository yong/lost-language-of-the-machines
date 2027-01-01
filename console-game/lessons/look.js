// Takes a picture of every lesson at the size of a real phone, while it is being
// played, and one of the old game to compare with. They go in out/look.
// Then LOOK at them: what is covered, too small, or worse than the old game?
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm' };
const serve = root => http.createServer((ask, answer) => {
  const file = path.join(root, ask.url.slice(1) || 'index.html');
  if (!fs.existsSync(file)) { answer.statusCode = 404; answer.end(); return; }
  answer.setHeader('content-type', TYPES[file.split('.').pop()] ?? 'application/octet-stream');
  answer.end(fs.readFileSync(file));
}).listen(0);
const SIZE = { width: 390, height: 578 };    // what is left of the screen inside the app
const out = path.join(__dirname, 'out', 'look');
const halves = [['Cube', 'Stone', 'Wall', 'Cat', 'Walk', 'Steer'], ['Milk', 'Dog', 'Maze', 'Animal', 'Game']];
const steered = ['Steer', 'Milk', 'Dog', 'Maze', 'Game'];

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const old = serve(path.join(__dirname, '..', 'web')), now = serve(path.join(__dirname, 'out', 'page'));
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  const visit = async (server, page = '') => {
    const context = await browser.newContext({ viewport: SIZE, hasTouch: true, isMobile: true });
    const p = await context.newPage();
    p.on('pageerror', e => console.log('Error in the page: ' + e.message));
    await p.goto('http://localhost:' + server.address().port + '/' + page);
    return p;
  };
  const words = p => p.textContent('#say');
  await Promise.all([
    (async () => {
      const p = await visit(old, '3d.html');
      await p.waitForTimeout(1500);
      await p.keyboard.press('ArrowLeft');
      await p.waitForTimeout(1000);
      await p.screenshot({ path: path.join(out, 'old-game.png') });
    })(),
    ...halves.map(async lessons => {
      const p = await visit(now);
      await p.waitForFunction(() => document.body.dataset.state === 'ready', null, { timeout: 40000 });
      for (const name of lessons) {
        if (await p.evaluate(() => document.body.classList.contains('play'))) await p.tap('#stop');
        await p.tap('#step-' + name);
        const before = await words(p);
        await p.tap('#run');
        await p.waitForFunction(b => {
          const say = document.getElementById('say').textContent;
          return say && say !== b && document.body.dataset.state !== 'compiling';
        }, before, { timeout: 25000 });
        if (steered.includes(name)) await p.keyboard.press('ArrowLeft');
        await p.waitForTimeout(name === 'Walk' || name === 'Animal' ? 3500 : 1300);
        await p.screenshot({ path: path.join(out, name + '.png') });
      }
    }),
  ]);
  await browser.close();
  old.close();
  now.close();
  console.log('Now look at the pictures in out/look');
})();
