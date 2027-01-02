// Plays the whole path without a browser: are all the places found, and does every
// step start undone and end done? With a folder, writes the finished code there.
const fs = require('fs'), path = require('path');
const { PATH, Steps } = require('./path.js');
const files = {};
let bad = 0;
const oops = (i, words) => { bad++; console.log(`✗ ${PATH[Steps.all[i].chapter].title} ${Steps.all[i].number + 1}: ${words}`); };
Steps.all.forEach((step, i) => {
  if (step.number === 0) for (const name of PATH[step.chapter].files) files[name] = fs.readFileSync(path.join(__dirname, 'start', name + '.java'), 'utf8');
  for (const edit of step.given ?? []) {
    const next = Steps.apply(files[edit.file], edit);
    if (next) files[edit.file] = next; else oops(i, 'no place for given ' + edit.file);
  }
  if (step.free) return;
  const before = { ...files };
  if (Steps.done(step, before, files)) oops(i, 'done before it is started');
  const pick = step.picks && (step.answer ?? Steps.value(step.picks.at(-1)));
  for (const edit of step.edits) {
    const next = Steps.apply(files[edit.file], edit, pick);
    if (next) files[edit.file] = next; else oops(i, 'cannot find ' + (edit.after ?? edit.before ?? edit.replace));
  }
  if (!Steps.done(step, before, files)) oops(i, 'not done when it is finished');
});
if (process.argv[2]) for (const name in files) fs.writeFileSync(path.join(process.argv[2], name + '.java'), files[name]);
console.log(bad ? bad + ' wrong' : `${Steps.all.length} steps fit together`);
process.exitCode = bad ? 1 : 0;
