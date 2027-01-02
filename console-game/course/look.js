// Pictures at the size of a real phone, touched like a student would. They go in
// out/look. Then LOOK at them.     node look.js start|play|end
const { serve, launch, visit } = require('./serve.js');
const fs = require('fs'), path = require('path');
const { Steps } = require('./path.js');
const out = path.join(__dirname, 'out', 'look');
const at = words => Steps.all.findIndex(s => s.say.startsWith(words));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const server = serve(), browser = await launch();
  const p = await visit(browser, server, { viewport: { width: 390, height: 578 }, hasTouch: true, isMobile: true });
  const shot = name => p.screenshot({ path: path.join(out, name + '.png') });
  const wait = ms => p.waitForTimeout(ms);
  const ran = () => p.waitForFunction(() => course.state === 'running' && !course.quiet, null, { timeout: 20000 });
  const go = async words => { await p.evaluate(i => course.jump(i), at(words)); await wait(300); };
  const parts = {
    async start() {
      await shot('a1-first');
      await p.tap('#type'); await wait(250);
      await shot('a2-typing');
      await ran(); await wait(1200);
      await shot('a3-done');
      await p.tap('#next-step'); await wait(500);
      await p.tap('#picks button:nth-child(3)'); await ran(); await wait(1200);
      await shot('a4-wrong');
      await p.tap('#picks button:nth-child(2)'); await wait(600); await ran(); await wait(1200);
      await shot('a5-right');
      await go('Let the computer'); await shot('a6-loop');
      await p.tap('#map'); await wait(300); await shot('a7-map');
    },
    async play() {
      await go('You should be'); await shot('b1-steer-card');
      await p.tap('#type'); await ran(); await wait(3500); await shot('b2-steer');
      await p.keyboard.down('ArrowRight'); await wait(1500); await p.keyboard.up('ArrowRight'); await shot('b3-moved');
      await p.tap('#play-next'); await wait(500); await shot('b4-next');
      await p.tap('#picks button:nth-child(1)'); await ran(); await wait(1200); await shot('b5-wrong-way');
      await go('If he touches'); await shot('b6-long-card');
      await p.evaluate(() => course.write()); await ran(); await wait(3000); await shot('b7-dog');
    },
    async end() {
      await go('Somebody drew'); await p.tap('#type'); await ran(); await wait(3200); await shot('c1-maze');
      await go('Sneaky is not'); await shot('c2-sneaky');
      await p.tap('#picks button:nth-child(2)'); await ran(); await wait(2500);
      await p.keyboard.down('ArrowLeft'); await wait(2500); await p.keyboard.up('ArrowLeft');
      await p.keyboard.down('ArrowUp'); await wait(1500); await shot('c3-game');
      await go('You made a real'); await wait(300); await shot('c4-last');
    },
  };
  await parts[process.argv[2]]();
  await browser.close();
  server.close();
})();
