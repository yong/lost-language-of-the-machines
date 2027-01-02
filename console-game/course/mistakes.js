// What a real student does: types it themselves, gets it wrong, closes the page,
// starts over, jumps ahead.          node mistakes.js typing|keeping|loop
const { serve, launch, visit } = require('./serve.js');
const { Steps } = require('./path.js');
const at = words => Steps.all.findIndex(s => s.say.startsWith(words));
let bad = 0;
const check = (what, ok, saw = '') => { if (!ok) bad++; console.log((ok ? '✓ ' : '✗ ') + what + (ok ? '' : '   saw: ' + saw)); };
(async () => {
  const server = serve(), browser = await launch();
  const p = await visit(browser, server, { viewport: { width: 1000, height: 700 } });
  const text = id => p.evaluate(i => { const e = document.getElementById(i); return e.hidden ? '' : e.innerText; }, id);
  const seen = id => p.evaluate(i => !!document.getElementById(i).getClientRects().length, id);
  const code = () => p.evaluate(() => course.code());
  const put = (line, words) => p.evaluate(([line, words]) => { const e = document.querySelector('.CodeMirror').CodeMirror; e.replaceRange(words + '\n', { line, ch: 0 }); }, [line, words]);
  const set = (from, to) => p.evaluate(([a, b]) => { const e = document.querySelector('.CodeMirror').CodeMirror; e.setValue(e.getValue().replace(a, b)); }, [from, to]);
  const run = async () => {
    await p.click('#run');
    await p.waitForFunction(() => (course.state === 'running' && !course.quiet) || !document.getElementById('problem').hidden, null, { timeout: 20000 });
    await p.waitForTimeout(900);
  };
  const jump = async words => { await p.evaluate(i => course.jump(i), at(words)); await p.waitForTimeout(200); };
  const parts = {
    async typing() {
      check('nothing to go on to yet', !await seen('next-step'));
      await run();
      check('running without doing it is not done', !await seen('next-step'));
      await put(2, '        World.box(0, 0, 0, 4, 4, 4)');
      await run();
      check('a missing ; is explained', /; missing/.test(await text('problem')), await text('problem'));
      await set('4, 4, 4)', '4, 4, 400000);');
      await run();
      check('a giant box is explained', /too far away or too big/.test(await text('problem')), await text('problem'));
      check('and is not done', !await seen('next-step'));
      await set('400000', '9');
      await run();
      check('their own numbers are fine', await seen('next-step'), await text('problem'));
      await p.click('#next-step');
      await set('4, 4, 9', '8, 16, 16');
      await run();
      check('a wrong number gets a hint', /blue squares/.test(await text('nope')) && !await seen('next-step'), await text('nope'));
      await set('8, 16, 16', '16, 16, 16');
      await run();
      check('the right number is right', await seen('next-step'), await text('nope'));
      await p.click('#next-step');
      await put(2, '        World.colour(1, 2, 3);');
      await run();
      check('a wrong word is explained', /don't know the word "colour"/.test(await text('problem')), await text('problem'));
      await set('colour(1, 2, 3)', 'color(300, 2, 3)');
      await run();
      check('a wrong color is explained', /red is 300/.test(await text('problem')), await text('problem'));
      await set('300', '30');
      await run();
      check('their own color is fine', await seen('next-step'));
      // Two ways at once: half typed, then "Type it for me"
      await p.click('#next-step');
      await put(4, '        World.color(68, 77, 100);');
      await p.click('#type');
      await p.waitForFunction(() => course.save.done, null, { timeout: 20000 });
      check('half typed and then typed for them is there once', (await code()).Cube.split('World.color(68').length === 2, (await code()).Cube);
    },
    async keeping() {
      await jump('The color of every brick');
      await set('118, 132, 166', '10, 200, 30');
      await run();
      check('a stone of their own', await seen('next-step'));
      await jump('Somebody drew');
      check('jumping ahead keeps their stone', (await code()).Stone.includes('10, 200, 30'));
      await p.evaluate(() => course.write());
      await p.waitForFunction(() => course.save.done, null, { timeout: 20000 });
      await p.reload();
      await p.waitForFunction(() => course?.state === 'running', null, { timeout: 40000 });
      check('after closing the page: same step', (await text('count-steps')) === 'Step 1 of 3' && /maze/.test(await text('where')), await text('where'));
      check('and the same code', (await code()).Stone.includes('10, 200, 30') && (await code()).Maze.includes("'#'"));
      check('and still done', await seen('next-step'));
      await p.click('#map');
      await p.click('#list li:nth-child(4) button');
      check('an old chapter can be read again', /A cat/.test(await text('where')) && await seen('next-step'), await text('where'));
      await p.waitForFunction(() => course.state === 'running', null, { timeout: 20000 });
      await p.click('#map');
      await p.click('#list li:nth-child(8) button');
      check('and back to where they were', /A maze/.test(await text('where')), await text('where'));
      await p.click('#map');
      await p.click('#reset');
      await p.click('#sure button[value=yes]');
      await p.waitForTimeout(300);
      const now = await code();
      check('starting over undoes this chapter only', !/if \(letter/.test(now.Maze) && now.Stone.includes('10, 200, 30') && now.Dog.includes('tongue') === false && now.Garden.includes('caught'));
    },
    async loop() {
      await jump('Your turn. Change some letters');
      await p.click('#files button[data-file=Maze]');
      await set('World.goTo(0, 0, 0);', 'int i = 0; while (i < 1) { }');
      await p.click('#run');
      await p.waitForFunction(() => course.state === 'running', null, { timeout: 20000 });
      await p.waitForTimeout(3600);
      check('a loop that never ends says so', await seen('busy'));
      await p.click('#stop');
      check('and Stop stops it', await p.evaluate(() => course.state) === 'ready');
    },
  };
  await parts[process.argv[2]]();
  await browser.close();
  server.close();
  process.exitCode = bad ? 1 : 0;
})();
