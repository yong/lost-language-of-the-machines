// Run by check.sh. Set PICTURES to a folder to keep screenshots there.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'out', 'page');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm' };
const server = http.createServer((ask, answer) => {
  const file = path.join(root, ask.url.slice(1) || 'index.html');
  if (!fs.existsSync(file)) { answer.statusCode = 404; answer.end(); return; }
  answer.setHeader('content-type', TYPES[file.split('.').pop()] ?? 'application/octet-stream');
  answer.end(fs.readFileSync(file));
}).listen(0);

let bad = 0;
function check(name, ok, detail = '') {
  if (!ok) bad++;
  console.log((ok ? 'ok    ' : 'WRONG ') + name + (ok ? '' : '   ' + detail));
}

let browser;
async function visit(width, height, phone = false) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: phone });
  // Drawing is slow without a graphics card, so draw less often.
  await context.addInitScript(() => {
    const real = requestAnimationFrame.bind(window);
    window.requestAnimationFrame = f => setTimeout(() => real(f), 150);
  });
  const page = await context.newPage();
  page.on('pageerror', e => check('no errors in the page', false, e.message));
  await page.goto('http://localhost:' + server.address().port);
  const p = {
    page,
    is: (state, timeout = 15000) => page.waitForFunction(s => document.body.dataset.state === s, state, { timeout }),
    text: id => page.textContent('#' + id),
    type: code => page.evaluate(c => document.querySelector('.CodeMirror').CodeMirror.setValue(c), code),
    says: (words, timeout = 15000) => page.waitForFunction(w => document.getElementById('say').textContent.startsWith(w), words, { timeout }).then(() => true, () => false),
    photo: name => process.env.PICTURES && page.screenshot({ path: path.join(process.env.PICTURES, name + '.png') }),
    async program(inside, outside = '') {
      await p.type(`public class Cube {\n    ${outside}\n    static void draw() {\n        ${inside}\n    }\n}\n`);
      await page.click('#run');
    },
  };
  await p.is('ready', 25000);
  return p;
}

async function lessons() {
  const p = await visit(1200, 640);
  const ends = { Cube: 'Is that a stone?', Stone: 'Now that is', Wall: 'Stones make', Cat: 'Stand, step', Walk: 'Phew' };
  const later = { Steer: 'Take her', Milk: 'Milk: 0', Dog: 'Milk: 0', Maze: 'Find your', Animal: 'Three dogs', Game: '♥♥♥  Steer' };
  for (const [name, words] of Object.entries(ends)) {
    await p.page.click('#step-' + name);
    await p.page.click('#run');
    if (name === 'Walk') {
      await p.says('She has walked 5');
      await p.page.click('#pause');
      await p.page.waitForTimeout(400);
      const one = await p.text('count');
      await p.page.waitForTimeout(400);
      check('Pause holds', one === await p.text('count'));
      await p.page.click('#next');
      await p.page.waitForTimeout(400);
      const next = await p.text('count');
      check('Next turns one', Number(next.split(' ')[1]) === Number(one.split(' ')[1]) + 1, one + ' -> ' + next);
      await p.photo('walk');
      await p.page.evaluate(() => { const s = document.getElementById('speed'); s.value = 60; s.dispatchEvent(new Event('input')); });
      await p.page.click('#pause');
    }
    check('lesson ' + name, await p.says(words, 20000) && !await p.page.isVisible('#problem'), await p.text('say') + await p.text('problem-title'));
    check('Pause only when it moves: ' + name, await p.page.isVisible('#flip') === (name === 'Walk'));
    await p.page.waitForTimeout(400);
    const offered = await p.page.evaluate(() => getComputedStyle(document.getElementById('all')).display !== 'none');
    check(name + ' "See it all" button only where there is more to see', offered === ['Maze', 'Game'].includes(name), name + (offered ? ' offers' : ' does not offer') + ' "See it all"');
    await p.photo(name);
  }
  await p.page.evaluate(() => { const s = document.getElementById('speed'); s.value = 20; s.dispatchEvent(new Event('input')); });
  for (const [name, words] of Object.entries(later)) {
    await p.page.click('#step-' + name);
    await p.page.click('#run');
    check('lesson ' + name, await p.says(words) && !await p.page.isVisible('#problem'), await p.text('say') + await p.text('problem-title'));
    if (name === 'Dog') {
      await p.page.waitForTimeout(4500);
      check('the dog waits until you steer', (await p.text('say')).startsWith('Milk: 0 of 10'), await p.text('say'));
      await p.page.keyboard.press('ArrowDown');
      check('and then he catches a cat who stands still', await p.says('Caught!', 12000), await p.text('say'));
    }
    if (['Steer', 'Maze'].includes(name)) await p.page.keyboard.down('ArrowLeft');
    if (name === 'Game') await p.page.keyboard.press('ArrowLeft');
    await p.page.waitForTimeout(600);
    await p.photo(name);
    await p.page.keyboard.up('ArrowLeft');
    if (name === 'Game') {
      for (const hearts of ['♥♥  Steer', '♥  Steer']) {
        check('a caught cat waits: ' + hearts, await p.says(hearts, 12000), await p.text('say'));
        await p.page.keyboard.press('ArrowLeft');
      }
      check('three times caught is lost', await p.says('Caught!', 12000), await p.text('say'));
      await p.photo('lost');
    }
  }
  await p.page.click('#step-Cube');
  await p.type('static void draw() { } // mine');
  await p.page.reload();
  await p.is('ready', 25000);
  check('code is kept', (await p.page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue())).includes('// mine'));
  await p.page.click('#reset');
  await p.page.click('#sure button[value=yes]');
  await p.page.waitForTimeout(200);
  check('Start over', (await p.page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue())).startsWith('// 1. A CUBE'));
}

async function mistakes() {
  const p = await visit(600, 400);
  const list = [
    ['World.say("a")', '', 'Line 4: There is a ; missing'],
    ['World.boxx(1);', '', 'Line 4: I don\'t know the word "boxx"'],
    ['int x = "hi";', '', 'Line 4: This needs a whole number, but it got words'],
    ['World.box(1, 2, 3);', '', 'Line 4: World.box needs 6 things in its ( ), but it got 3'],
    ['World.color(300, 0, 0);', '', 'Line 4: Colors go from 0 to 255, but red is 300'],
    ['World.box(0, 0, 0,  8, 0, 8);', '', 'Line 4: A box must be at least 1 wide'],
    ['int n = 0; World.say("" + 5 / n);', '', 'Line 4: The computer cannot divide by zero'],
    ['int[] a = new int[2]; a[2] = 1;', '', 'Line 4: That spot is past the end'],
    ['while (true) { World.box(0, 0, 0,  1, 1, 1); }', '', 'Line 4: That is more than 100000 boxes'],
    ['deep(1);', 'static int deep(int n) { return deep(n + 1) + 1; }', 'A method keeps calling itself'],
  ];
  for (const [inside, outside, want] of list) {
    await p.program(inside, outside);
    await p.page.waitForSelector('#problem:not([hidden])', { timeout: 12000 }).catch(() => {});
    const got = await p.text('problem-title');
    check(want, got.includes(want), got);
  }
  await p.type('public class Cube {\n    void draw() {\n    }\n}');
  await p.page.click('#run');
  check('draw without static', (await p.text('problem-title')).includes('static void draw() {'));
  await p.program('');
  check('empty draw', await p.says('Nothing here yet'));
  await p.program('System.out.println("hi");');
  await p.page.waitForTimeout(1500);
  check('println is counted', /^hi {3}\(\d+ times\)$/.test(await p.text('printed')), await p.text('printed'));
}

async function playing() {
  const p = await visit(1000, 640);
  await p.program(`if (World.key() == 'a') { x = x - 1; }
        if (World.key() == 'd') { x = x + 1; }
        World.box(x, 0, 0,  2, 2, 2); World.say("x is " + x);`, 'static int x = 0;');
  await p.says('x is 0');
  for (let i = 0; i < 3; i++) { await p.page.keyboard.press('ArrowRight'); await p.page.waitForTimeout(300); }
  check('three quick taps are three steps', await p.text('say') === 'x is 3', await p.text('say'));
  await p.page.keyboard.down('ArrowLeft');
  await p.page.waitForTimeout(900);
  await p.page.keyboard.up('ArrowLeft');
  await p.page.waitForTimeout(300);
  const x = Number((await p.text('say')).slice(5));
  await p.page.waitForTimeout(300);
  check('holding a key keeps going, letting go stops', x < -1 && (await p.text('say')) === 'x is ' + x, String(x));

  await p.program('int x = 0; while (true) { x = x + 1; }');
  check('a silent endless loop is noticed', await p.page.waitForSelector('#busy:not([hidden])', { timeout: 9000 }).then(() => true, () => false));
  await p.page.click('#stop');
  check('Stop works on it', await p.page.evaluate(() => document.body.dataset.state) === 'ready');

  await p.type('public class Cube {\n    static void draw() {\n        \n    }\n}\n');
  await p.page.evaluate(() => { const c = document.querySelector('.CodeMirror').CodeMirror; c.focus(); c.setCursor(2, 8); });
  await p.page.keyboard.type('World.');
  await p.page.waitForSelector('.CodeMirror-hints');
  check('World. lists five words', await p.page.locator('.CodeMirror-hint').count() === 5);
  await p.photo('hints');
  await p.page.keyboard.type('b');
  await p.page.keyboard.press('Enter');
  await p.page.keyboard.type('1, 2');
  check('numbers are named', await p.page.textContent('#numbers b') === 'up', await p.text('numbers'));
  check('the line is whole', (await p.page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getLine(2))) === '        World.box(1, 2);');
  await p.photo('numbers');

  await p.page.click('#step-Stone');
  await p.page.click('#run');
  await p.page.waitForSelector('#problem:not([hidden])');
  check('a mistake in another tab is named', (await p.text('problem-title')).startsWith('In Cube, line 3: World.box needs 6'), await p.text('problem-title'));
  await p.page.click('#reset');
  await p.page.click('#sure button[value=yes]');

  // A maze with a single bottle, next to the cat
  await p.page.click('#step-Maze');
  await p.page.evaluate(() => {
    const c = document.querySelector('.CodeMirror').CodeMirror;
    let row = 0;
    c.setValue(c.getValue().replace(/"[#m.]{15}"/g, r => (row++ === 9 ? '"#.....m.......#"' : r.replace(/m/g, '.'))));
  });
  await p.page.click('#step-Game');
  await p.page.click('#run');
  await p.says('♥♥♥  Steer');
  await p.page.keyboard.press('ArrowLeft');
  await p.page.waitForTimeout(150);
  await p.page.keyboard.press('ArrowLeft');
  check('drinking it all wins', await p.says('You drank it all! You win!'), await p.text('say') + ' / ' + await p.text('problem-title') + ' / ' + await p.text('problem-java'));

  const phone = await visit(390, 640, true);
  await phone.page.tap('#step-Walk');
  await phone.page.tap('#run');
  await phone.says('She has walked 7');
  await phone.photo('phone');
  check('phone: nothing sticks out', await phone.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await phone.page.tap('#step-Game');
  await phone.page.tap('#run');
  await phone.says('♥♥♥  Steer');
  await phone.page.waitForTimeout(400);
  await phone.photo('phone-ready');
  // One slide of a real finger: left, then up, without lifting
  const finger = await phone.page.context().newCDPSession(phone.page);
  const touch = (type, x, y) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await phone.page.evaluate(() => { window.sent = []; const real = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m) { sent.push(m.down ? String.fromCharCode(m.down) : m.up ? '-' : ''); real.call(this, m); }; });
  await touch('touchStart', 200, 300);
  for (let i = 1; i < 7; i++) await touch('touchMove', 200 - i * 8, 300);
  check('phone: the game has begun', await phone.says('♥♥♥  Milk'), await phone.text('say'));
  await phone.photo('phone-game');
  for (let i = 1; i < 7; i++) await touch('touchMove', 152, 300 - i * 8);
  await touch('touchEnd');
  const sent = (await phone.page.evaluate(() => sent)).join('');
  check('phone: one slide steers twice', sent === 'aw-', sent);
  check('phone game: nothing sticks out', await phone.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  check('phone: buttons are big enough', await phone.page.evaluate(() => [...document.querySelectorAll('button, input')].every(b => !b.offsetHeight || b.offsetHeight >= 44)));
}

(async () => {
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  const only = process.argv[2];
  const parts = { lessons, mistakes, playing };
  await Promise.all(Object.values(only ? { only: parts[only] } : parts).map(part => part().catch(e => check(part.name + ' finished', false, e.message))));
  await browser.close();
  server.close();
  console.log(bad ? bad + ' wrong' : 'All good');
  process.exit(bad ? 1 : 0);
})();
