// Does chapters A to B in the real page and takes the goal picture of every step.
//   node goals.js 1 4
const { serve, launch, visit } = require('./serve.js');
const fs = require('fs'), path = require('path');
const { PATH, Steps } = require('./path.js');
const [from, to] = process.argv.slice(2).map(n => n - 1);
(async () => {
  const server = serve(), browser = await launch();
  const out = path.join(__dirname, 'web', 'goals');
  fs.mkdirSync(out, { recursive: true });
  const page = await visit(browser, server, { viewport: { width: 960, height: 420 } });
  await page.addStyleTag({ content: '#stage>:not(#view){display:none!important}#stage{border:0!important}' });
  let bad = 0;
  const first = Steps.all.findIndex(s => s.chapter === from);
  await page.evaluate(i => course.jump(i), first);
  for (let i = first; i < Steps.all.length && Steps.all[i].chapter <= to; i++) {
    const step = Steps.all[i];
    if (!step.free) {
      const pick = step.picks && (step.answer ?? Steps.value(step.picks[0]));
      await page.evaluate(p => { course.write(p); }, pick);
      const ok = await page.waitForFunction(() => course.save.done, null, { timeout: 15000 }).then(() => true, () => false);
      if (!ok) {
        bad++;
        console.log(`✗ ${PATH[step.chapter].title} ${step.number + 1}: ` + await page.evaluate(() => document.getElementById('problem').innerText + ' | ' + document.getElementById('say').textContent));
        break;
      }
      // The camera flies up over a garden or a maze first.
      if (!step.plain) await page.waitForTimeout(['Garden', 'Game', 'Maze'].includes(step.main) ? 3200 : 700);
      // The dogs start in the corners, so look from high up.
      if (!step.plain && step.chapter > 9) {
        await page.evaluate(() => { const all = document.getElementById('all'); if (all.textContent === 'See it all') all.click(); });
        await page.waitForTimeout(1200);
      }
      if (!step.plain) await page.screenshot({ path: path.join(out, `${step.chapter + 1}-${step.number + 1}.jpg`), type: 'jpeg', quality: 78, clip: { x: 480, y: 60, width: 480, height: 360 } });
    }
    await page.evaluate(() => course.goOn());
  }
  await browser.close();
  server.close();
  process.exitCode = bad ? 1 : 0;
  console.log(bad ? 'stopped' : `chapters ${from + 1} to ${to + 1} work`);
})();
