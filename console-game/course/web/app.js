'use strict';
// The page: one step at a time, the student's own files, Run and Stop. The steps
// are in path.js. Java is compiled in compile.js and run in run.js; world.js draws
// what comes back.
{
const SAVED = 'course.1';
const START = 'StartHere';
const $ = id => document.getElementById(id);
const phone = matchMedia('(max-width:760px)'), finger = matchMedia('(pointer:coarse)');

const starts = {};       // each file as we hand it out
const docs = {};         // the student's files, as they are now
let world;               // World.java, which students never need to open
// at: the step they are on. far: the furthest they have been. before: the files
// when this step opened. begin: the files when this chapter opened.
let save = { at: 0, far: 0, done: false, files: {}, before: {}, begin: {} };
let shownFile = null;
let editor, mark = null, hints = [];
let state = 'loading';   // loading, ready, compiling, running
let wantRun = false;
let runner = null, lastSign = 0, job = 0, typing = 0;
let latest = null, shown = null, judge = false, look = false;
let clean = false, place3D = null;     // whose world is on the stage
let chosen = -1;         // the step where they picked something, and any pick is fine

const step = () => Steps.all[save.at];
const code = () => Object.fromEntries(Object.entries(docs).map(([name, doc]) => [name, doc.getValue()]));

// ---- Saving ---------------------------------------------------------------

function keep() {
  save.files = code();
  try { localStorage.setItem(SAVED, JSON.stringify(save)); } catch { /* private window: it just isn't kept */ }
}
function remember() {
  try {
    const old = JSON.parse(localStorage.getItem(SAVED));
    if (old && Steps.all[old.at] && old.files) save = old;
  } catch { /* nothing saved, or it is broken: start fresh */ }
}

// ---- Words on the page ----------------------------------------------------

function setState(next) {
  state = next;
  document.body.dataset.state = next;
  $('run').textContent = wantRun === true && state === 'loading' ? 'Getting ready...' : state === 'compiling' && !look ? 'Building...' : 'Run';
  $('stop').disabled = state !== 'compiling' && state !== 'running';
}

function say(words) { $('say').textContent = words; }

function complain(title, detail, where) {
  if (where && where.file !== shownFile) show(where.file);
  $('problem').hidden = false;
  $('problem-title').textContent = title;
  $('problem-java').textContent = detail ? 'Java says: ' + detail : '';
  if (where) {
    mark = editor.addLineClass(where.line - 1, 'wrap', 'wrong');
    bringIntoView(where.line - 1);
  }
}

function clearProblem() {
  $('problem').hidden = true;
  if (mark) editor.removeLineClass(mark, 'wrap', 'wrong');
  mark = null;
}

const KINDS = { int: 'a whole number', String: 'words in "quotes"', double: 'a number with a dot', boolean: 'true or false', char: "one letter in 'quotes'" };
const kind = name => { const short = name.replace(/^java\.lang\./, ''); return KINDS[short] ?? short; };

// What a Java message means, in words a beginner knows
function explain(message) {
  let m;
  if (/^';' expected/.test(message)) return 'There is a ; missing at the end of this line.';
  if (/reached end of file/.test(message)) return 'A } is missing somewhere. Every { needs one.';
  if (/^class, interface, enum, or record expected/.test(message)) return 'There may be one } too many above here.';
  if (/unclosed string literal/.test(message)) return 'Words need a " at both ends.';
  if ((m = message.match(/cannot find symbol[\s\S]*symbol:\s+(\w+) ([\w$]+)/))) {
    return `I don't know the word "${m[2]}". Check the spelling. BIG and small letters matter too.`;
  }
  if ((m = message.match(/incompatible types: (\S+) cannot be converted to (\S+)/))) {
    return `This needs ${kind(m[2])}, but it got ${kind(m[1])}.`;
  }
  if ((m = message.match(/method (\w+) in class (\w+) cannot be applied to given types;[\s\S]*required: (.*)\n\s*found:\s*(.*)/))) {
    const count = list => (/no arguments/.test(list) ? 0 : list.split(',').length);
    if (count(m[3]) !== count(m[4])) return `${m[2]}.${m[1]} needs ${count(m[3])} things in its ( ), but it got ${count(m[4])}.`;
    return `Something in the ( ) of ${m[2]}.${m[1]} is the wrong kind.`;
  }
  if ((m = message.match(/variable (\w+) is already defined/))) return `There is already a "${m[1]}". To change it, leave out the word int.`;
  if ((m = message.match(/variable (\w+) might not have been initialized/))) return `"${m[1]}" has no number in it yet. Give it one first.`;
  if (/should be declared in a file named/.test(message)) return `Keep the name ${shownFile} after "public class".`;
  if (/not a statement/.test(message)) return 'Java cannot tell what this line should do.';
  if (/illegal start of/.test(message)) return 'Something is out of place here. Look at the line above too.';
  if ((m = message.match(/^'(.)' expected/))) return `There is a ${m[1]} missing here.`;
  if (/missing return statement/.test(message)) return 'This word promised to give back an answer. Every way through it needs a return.';
  if (/non-static .* cannot be referenced/.test(message)) return 'This belongs to one animal. Say which one, with a name and a dot in front.';
  if (/unreachable statement/.test(message)) return 'The program can never get to this line.';
  return 'Java does not understand this line.';
}


// ---- Files ----------------------------------------------------------------

function drawFiles() {
  $('files').innerHTML = Object.keys(docs).map(name => `<button data-file="${name}">${name}</button>`).join('');
}

function show(name) {
  shownFile = name;
  for (const tab of $('files').children) {
    tab.setAttribute('aria-pressed', tab.dataset.file === name);
    if (tab.dataset.file === name) $('files').scrollLeft = tab.offsetLeft - 60;
  }
  clearProblem();
  editor.swapDoc(docs[name]);
  pointAt();
}

function bringIntoView(line) {
  if (!phone.matches) { editor.scrollIntoView({ line, ch: 0 }, 90); return; }
  // On a phone the page scrolls, and the world covers the top of it.
  const at = editor.charCoords({ line, ch: 0 }, 'window').top, top = $('stage').getBoundingClientRect().bottom;
  scrollBy({ top: at - top - 90 });
}

// The line where the new code goes is yellow.
function pointAt() {
  for (const { doc, line } of hints) doc.removeLineClass(line, 'wrap');
  hints = [];
  if (step().free || finished()) return;
  for (const edit of step().edits) {
    const place = edit.after ?? edit.before ?? edit.replace;
    if (!place || edit.file !== shownFile) continue;
    const doc = docs[edit.file], words = place.split('\n')[0];
    let line = doc.getValue().split('\n').findIndex(l => l.trim() === words.trim());
    if (line < 0) line = doc.getValue().split('\n').findIndex(l => Steps.mask(l) === Steps.mask(words));
    if (line >= 0) hints.push({ doc, line: doc.addLineClass(line, 'wrap', 'here') });
  }
}

// ---- Steps ----------------------------------------------------------------

const finished = () => Steps.done(step(), save.before, code());

// Files that arrive with a chapter, and the parts we write for them.
function prepare(i) {
  const next = Steps.all[i];
  if (next.number === 0) {
    for (const name of PATH[next.chapter].files) docs[name] ??= CodeMirror.Doc(starts[name], 'text/x-java');
    save.begin = code();
  }
  for (const edit of next.given ?? []) change(edit);
}

// Makes one edit. False if its place is not there any more.
function change(edit, pick) {
  const text = Steps.apply(docs[edit.file].getValue(), edit, pick);
  if (text === null) return false;
  docs[edit.file].setValue(text);
  return true;
}

function openStep(i, fresh) {
  stop();
  save.at = i;
  if (fresh) {
    prepare(i);
    save.far = i;
    save.before = code();
    save.done = false;
  }
  drawFiles();
  drawCard();
  const first = step().edits?.[0]?.file ?? step().main;
  show(docs[first] ? first : step().main);
  keep();
  print(null);
  if (phone.matches) scrollTo(0, 0);
  run(true);               // what they have built so far
}

function drawCard() {
  const now = step(), chapter = PATH[now.chapter];
  $('where').textContent = `${now.chapter + 1}. ${chapter.title}`;
  $('bar').firstElementChild.style.width = 100 * (save.far + 1) / Steps.all.length + '%';
  $('count-steps').textContent = `Step ${now.number + 1} of ${chapter.steps.length}`;
  $('tell').textContent = now.say;
  $('goal').hidden = !!(now.free || now.plain);
  if (!now.free && !now.plain) $('goal').firstElementChild.src = `goals/${now.chapter + 1}-${now.number + 1}.jpg`;
  $('write').hidden = !!now.free || save.at < save.far;
  $('nope').hidden = true;
  $('code').textContent = '';
  $('picks').textContent = '';
  if (!now.free) {
    const files = [...new Set(now.edits.map(edit => edit.file))];
    $('in-file').textContent = (files.length === 1 ? files[0] + ': ' : '') + (now.edits.some(edit => edit.body) ? 'put this in draw(), in place of what is there:'
      : now.edits.every(edit => edit.replace) ? 'change the yellow line to this:'
      : now.edits.length > 1 ? 'add these lines:' : now.edits[0].before ? 'add this above the yellow line:' : 'add this under the yellow line:');
    if (files.length > 1) $('in-file').textContent = 'Add these lines:';
    now.edits.forEach((edit, i) => {
      if (i) $('code').append('\n');
      if (now.edits.length > 1) {
        const note = document.createElement('i');
        const place = (edit.after ?? edit.before ?? edit.replace ?? '').trim().split('\n')[0].replace(/\s*\/\/.*/, '');
        note.textContent = '// ' + (files.length > 1 ? edit.file + ', ' : '') + (edit.end ? 'at the end' : edit.replace ? 'in place of ' + place : (edit.after ? 'under ' : 'above ') + place) + '\n';
        $('code').append(note);
      }
      const lines = edit.code.replace(/^\n+|\n+$/g, '').split('\n');
      const edge = Math.min(...lines.filter(Boolean).map(line => line.search(/\S/)));
      const [front, back] = lines.map(line => line.slice(edge)).join('\n').split('?');
      $('code').append(front);
      if (back !== undefined) {
        const hole = document.createElement('b');
        hole.textContent = '?';
        $('code').append(hole, back);
      }
    });
    for (const pick of now.picks ?? []) {
      const button = document.createElement('button');
      button.textContent = Steps.label(pick);
      button.addEventListener('click', () => write(Steps.value(pick)));
      $('picks').append(button);
    }
  }
  $('picks').hidden = !!now.free || save.at < save.far;
  $('type').hidden = !!(now.picks || now.free) || save.at < save.far;
  drawGood();
}

function drawGood() {
  const now = step(), old = save.at < save.far, good = old || now.free || save.done;
  const last = save.at === Steps.all.length - 1;
  $('good').hidden = !good || (last && !now.free);
  $('good-words').textContent = now.free ? (last ? 'The end. And a start!' : 'Ready?') : now.after ?? 'It works.';
  const ends = now.number === PATH[now.chapter].steps.length - 1;
  $('next-step').textContent = ends ? 'Next chapter' : 'Next step';
  $('next-step').hidden = last;
  if (save.done && !old) $('nope').hidden = true;
  $('play-words').textContent = save.done && !old && !now.free ? now.after : '';
  $('play-next').hidden = !(save.done || old) || !!now.free || last;
  $('back').textContent = !$('play-next').hidden ? 'Code' : 'Back to code';
}

// Writes the step's code for them, letter by letter, and runs it.
async function write(pick) {
  const now = step();
  if (now.free || save.at < save.far) return;
  stop();
  clearProblem();
  $('nope').hidden = true;
  const mine = ++typing;
  if (pick !== undefined && now.answer === undefined) chosen = save.at;
  for (const button of $('picks').children) {
    button.setAttribute('aria-pressed', button.textContent === String(Steps.label(now.picks.find(p => Steps.value(p) === pick))));
  }
  const hole = now.edits.find(edit => edit.code.includes('?') && now.picks);
  const swapped = hole && Steps.done({ ...now, answer: undefined }, save.before, code()) && Steps.swap(docs[hole.file].getValue(), now, hole, pick);
  const todo = swapped ? [[hole.file, () => swapped]] : now.edits.map(edit => [edit.file, text => Steps.apply(text, edit, pick)]);
  if (!swapped) {
    // Somebody typed half of it already? Begin this step again, so nothing is there twice.
    const half = now.edits.some(edit => edit.code.split('\n').some(line => /\w/.test(line)
      && Steps.count(docs[edit.file].getValue(), line) > Steps.count(save.before[edit.file], line)));
    const lost = now.edits.some(edit => Steps.apply(docs[edit.file].getValue(), edit, pick) === null);
    if (half || lost) for (const edit of now.edits) docs[edit.file].setValue(save.before[edit.file]);
  }
  for (const [file, make] of todo) {
    const from = docs[file].getValue(), to = make(from);
    if (to === null) {
      ask('I cannot find the place', `Your ${PATH[now.chapter].title.toLowerCase()} is different from mine now. Shall I go back to the start of this chapter? Your changes in it will go.`, startOver);
      return;
    }
    if (shownFile !== file) show(file);
    await typeIn(from, to, () => mine === typing);
    if (mine !== typing) return;
  }
  pointAt();
  run();
}

async function typeIn(from, to, still) {
  let a = 0, b = 0;
  while (a < from.length && a < to.length && from[a] === to[a]) a++;
  while (b < from.length - a && b < to.length - a && from[from.length - 1 - b] === to[to.length - 1 - b]) b++;
  const fresh = to.slice(a, to.length - b);
  const doc = editor.getDoc();
  doc.replaceRange('', doc.posFromIndex(a), doc.posFromIndex(from.length - b));
  bringIntoView(doc.posFromIndex(a).line);
  // By the clock and not by the letter, so a slow computer is not kept waiting.
  const time = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : Math.min(700, fresh.length * 14);
  const began = performance.now();
  for (let typed = 0; typed < fresh.length;) {
    // Another tap, Stop or another file? Put the rest in at once.
    const going = still() && editor.getDoc() === doc;
    const upTo = going ? Math.min(fresh.length, Math.max(typed + 1, Math.ceil(fresh.length * (performance.now() - began) / time))) : fresh.length;
    doc.replaceRange(fresh.slice(typed, upTo), doc.posFromIndex(a + typed));
    typed = upTo;
    if (typed < fresh.length) await new Promise(next => setTimeout(next, 16));
  }
  const first = doc.posFromIndex(a).line, last = doc.posFromIndex(a + fresh.length).line;
  for (let line = first; line <= last; line++) doc.addLineClass(line, 'wrap', 'new');
  setTimeout(() => { for (let line = 0; line < doc.lineCount(); line++) doc.removeLineClass(line, 'wrap', 'new'); }, 1800);
}

// The program ran and did not crash. Was it the step?
function decide() {
  judge = false;
  const now = step();
  if (save.at < save.far || now.free) return;
  save.done = finished() || chosen === save.at || (save.done && now.answer === undefined);
  const nope = !save.done && now.answer !== undefined && Steps.done({ ...now, answer: undefined }, save.before, code());
  $('nope').hidden = !nope;
  $('nope').textContent = nope ? now.nope : '';
  drawGood();
  if (nope) $('play-words').textContent = now.nope;
  pointAt();
  keep();
  if (phone.matches && !document.body.classList.contains('play')) scrollTo({ top: 0, behavior: 'smooth' });
}

function goOn() {
  if (save.at === Steps.all.length - 1) return;
  openStep(save.at + 1, save.at === save.far);
}

// Steps they jump over are written for them.
function jump(to) {
  while (save.far < to) {
    const now = Steps.all[save.far];
    if (!now.free && !Steps.done(now, save.before, code())) {
      const pick = now.picks && (now.answer ?? Steps.value(now.picks[0]));
      for (const edit of now.edits) {
        if (!change(edit, pick)) docs[edit.file].setValue(Steps.apply(save.before[edit.file], edit, pick) ?? docs[edit.file].getValue());
      }
    }
    save.far++;
    prepare(save.far);
    save.before = code();
    save.done = false;
  }
  openStep(to, false);
}

function startOver() {
  const first = Steps.all.findIndex(s => s.chapter === step().chapter);
  for (const name in docs) delete docs[name];
  for (const name in save.begin) docs[name] = CodeMirror.Doc(save.begin[name], 'text/x-java');
  openStep(first, true);
}

let yes = null;
function ask(title, words, then) {
  $('sure-title').textContent = title;
  $('sure-words').textContent = words;
  yes = then;
  $('sure').returnValue = '';
  $('sure').showModal();
}
$('sure').addEventListener('close', () => { if ($('sure').returnValue === 'yes') yes(); });

$('map').addEventListener('click', () => {
  const far = Steps.all[save.far].chapter;
  $('list').innerHTML = PATH.map((chapter, i) => `<li><button data-chapter="${i}" ${i === step().chapter ? 'aria-current="true"' : ''}><b>${i + 1}. ${chapter.title}</b>${i < far ? '✓' : ''}</button></li>`).join('');
  $('chapters').showModal();
});
$('list').addEventListener('click', e => {
  const chapter = e.target.closest('button')?.dataset.chapter;
  if (chapter === undefined) return;
  $('chapters').close();
  const first = Steps.all.findIndex(s => s.chapter === Number(chapter));
  if (first <= save.far) {
    openStep(Number(chapter) === Steps.all[save.far].chapter ? save.far : first, false);
  } else {
    ask('Jump ahead?', 'I will write the steps in between for you. Your own code stays.', () => jump(first));
  }
});

// ---- Run and Stop ---------------------------------------------------------

let compiler;

// quiet: only show what there is so far, while they read the step.
function run(quiet) {
  quiet = quiet === true;
  if (state === 'loading') {
    wantRun = quiet ? wantRun || 'quiet' : true;
    setState('loading');
    return;
  }
  stop();
  clearProblem();
  print(null);
  const main = step().main;
  if (!/\bstatic\s+void\s+draw\s*\(\s*\)/.test(docs[main].getValue())) {
    if (quiet) return;
    show(main);
    complain('The world asks draw() what to look like, and there is no "static void draw() { }" here.');
    return;
  }
  // Take along only the files this one uses, so a mistake in another one doesn't
  // get in the way.
  const files = { 'World.java': world };
  const add = name => {
    files[name + '.java'] = docs[name].getValue();
    for (const other in docs) {
      if (!files[other + '.java'] && new RegExp('\\b' + other + '\\b').test(files[name + '.java']
        .replace(/\/\/.*|"[^"\n]*"/g, ''))) add(other);
    }
  };
  add(main);
  files[START + '.java'] = `import org.teavm.jso.JSBody;
public class ${START} {
    @JSBody(params = {"problem", "trace"}, script = "self.programEnded(problem, trace);")
    static native void ended(String problem, String trace);
    public static void main(String[] args) throws Exception {
        while (ask()) {
            World.rest();
        }
    }
    // Kept apart from the resting: TeaVM loses the crash if one method does both.
    static boolean ask() {
        try {
            World.startPicture();
            ${main}.draw();
            World.endPicture();
            return true;
        } catch (Throwable problem) {
            String trace = "";
            for (StackTraceElement at : problem.getStackTrace()) {
                trace += at.getFileName() + ":" + at.getLineNumber() + "\\n";
            }
            String words = problem.getMessage();
            ended(problem.getClass().getSimpleName() + "|" + (words == null ? "" : words), trace);
            return false;
        }
    }
}`;
  look = quiet;
  setState('compiling');
  compiler.postMessage({ id: ++job, files, main: START });
}

function stop() {
  job++;
  runner?.terminate();
  runner = null;
  latest = shown = null;
  judge = false;
  document.body.classList.remove('play');
  if (state !== 'loading') setState('ready');
}

function compiled({ id, program, problems }) {
  if (id !== job) return;
  if (!program) {
    setState('ready');
    const first = problems.find(p => p.file && p.file !== START + '.java' && p.file !== 'World.java') ?? problems[0];
    const file = first?.file?.replace('.java', '');
    if (file in docs && first.line > 0) {
      if (file !== shownFile) show(file);
      complain(`${place(file, first.line)}: ${explain(first.message)}`, first.message.split('\n')[0], { file, line: first.line });
    } else {
      complain('Something went wrong while building this.', first?.message ?? '');
    }
    return;
  }
  clean = true;            // the old picture stays until the new one is here
  judge = !look;
  runner = new Worker(new URL('run.js', document.baseURI), { type: 'module' });
  const mine = runner;
  runner.onmessage = e => { if (runner === mine) heard(e.data); };
  runner.onerror = () => { if (runner === mine) { stop(); complain('The program could not start.'); } };
  runner.postMessage({ program, speed: 20 });
  lastSign = performance.now();
  setState('running');
  if (!look) $('stage').focus({ preventScroll: true });
}

function heard(news) {
  lastSign = performance.now();
  $('busy').hidden = true;
  if (news.type === 'picture') {
    latest = news.text;
    if (judge) { draw(); decide(); }
  }
  if (news.type === 'print') print(news.lines);
  if (news.type === 'ended') {
    draw();
    stop();
    if (news.problem) crashed(news.problem, news.trace);
  }
}

// Files use each other, so the mistake may be in another one.
const place = (file, line) => (file === shownFile ? 'Line ' : `In ${file}, line `) + line;

const CRASHES = {
  ArithmeticException: 'The computer cannot divide by zero.',
  ArrayIndexOutOfBoundsException: 'That spot is past the end of the list.',
  StringIndexOutOfBoundsException: 'There is no letter at that spot.',
  NullPointerException: 'Something here is still empty (null).',
  StackOverflowError: 'A method keeps calling itself and never stops.',
};

function crashed(problem, trace) {
  const bar = problem.indexOf('|');
  const type = bar < 0 ? '' : problem.slice(0, bar), words = problem.slice(bar + 1);
  const title = CRASHES[type] ?? (words || 'The program crashed.');
  const spots = [...trace.matchAll(/(\w+)\.java:(\d+)/g)].map(([, file, line]) => ({ file, line: Number(line) }));
  const spot = spots.find(s => s.file in docs && s.line > 0);
  if (spot && spot.file !== shownFile) show(spot.file);
  complain(spot ? `${place(spot.file, spot.line)}: ${title}` : title, type, spot);
}

function draw() {
  if (latest === null) return;
  const text = latest.slice(latest.indexOf('\n'));
  latest = null;
  if (text === shown) return;
  shown = text;
  if (clean) {
    clean = false;
    const main = step().main, scenery = ['Garden', 'Maze', 'Game'].includes(main);
    World.restart(scenery, place3D === main);
    if (place3D !== main) $('all').textContent = 'See it all';
    place3D = main;
    $('spot').textContent = '';
    document.body.classList.remove('steered');
  }
  const { words, empty, asks } = World.picture(text);
  if (asks && !look) document.body.classList.add('play');     // somebody is steering
  say(empty && !words ? 'Nothing here yet.' : words);
}

let said = [];
function print(lines) {
  const box = $('printed');
  if (!lines) said = [];
  // draw() is asked again and again, so the same words are counted, not repeated.
  for (const text of lines ?? []) {
    const last = said.at(-1);
    if (last?.text === text) last.times++;
    else said.push({ text, times: 1 });
  }
  said = said.slice(-200);
  box.textContent = said.map(s => s.text + (s.times > 1 ? '   (' + s.times + ' times)' : '')).join('\n');
  box.hidden = !box.textContent;
  box.scrollTop = box.scrollHeight;
}

// ---- Buttons and keys -----------------------------------------------------

$('run').addEventListener('click', run);
const halt = () => { stop(); $('busy').hidden = true; if (phone.matches) scrollTo(0, 0); };
$('stop').addEventListener('click', halt);
$('back').addEventListener('click', halt);
$('type').addEventListener('click', () => write());
$('next-step').addEventListener('click', goOn);
$('play-next').addEventListener('click', goOn);
$('files').addEventListener('click', e => { if (e.target.dataset.file) show(e.target.dataset.file); });
$('all').addEventListener('click', () => { $('all').textContent = World.seeAll() ? 'Get close' : 'See it all'; });
$('help').addEventListener('click', () => $('commands').showModal());
$('reset').addEventListener('click', () => {
  $('chapters').close();
  const chapter = PATH[step().chapter];
  if (step().chapter < Steps.all[save.far].chapter) {
    ask('This chapter is done', 'Your game is further now. Go back to the step you were on?', () => openStep(save.far, false));
  } else {
    ask('Start over?', `This goes back to the start of "${chapter.title}". Everything from before stays. Your changes in this chapter will go.`, startOver);
  }
});

const arrows = { ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    run();
    return;
  }
  if (!runner || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('.CodeMirror, button, input, dialog')) return;
  const key = arrows[e.key] ?? e.key.toLowerCase();
  if (/^[a-z0-9]$/.test(key)) {
    if (!e.repeat) runner.postMessage({ down: key.charCodeAt(0) });
    e.preventDefault();
  }
});
addEventListener('keyup', e => {
  const key = arrows[e.key] ?? e.key.toLowerCase();
  if (key.length === 1) runner?.postMessage({ up: key.charCodeAt(0) });
});
addEventListener('blur', () => runner?.postMessage({ up: 'all' }));

// ---- Help while typing ----------------------------------------------------

const WORDS = {
  color: ['red', 'green', 'blue'],
  goTo: ['right', 'up', 'towards you'],
  box: ['right', 'up', 'towards you', 'wide', 'tall', 'deep'],
  say: ['"your words"'],
  left: [], right: [], up: [], down: [],
  dice: ['how many sides'],
};

// Every word a name knows: the World's, or the ones the student has made.
function wordsOf(name) {
  if (name === 'World') return WORDS;
  if (!docs[name]) return {};
  const words = {};
  for (const [, word, inside] of docs[name].getValue().matchAll(/\bstatic\s+\w+\s+(\w+)\s*\(([^)]*)\)/g)) {
    words[word] = inside.split(',').map(part => part.trim().split(/\s+/).pop()).filter(Boolean);
  }
  return words;
}

// Type "World." and see everything it can do.
function suggest(cm) {
  const at = cm.getCursor();
  const typed = cm.getLine(at.line).slice(0, at.ch).match(/\b([A-Z]\w*)\.(\w*)$/);
  if (!typed) return null;
  const words = wordsOf(typed[1]);
  const list = Object.keys(words).filter(w => w.startsWith(typed[2])).map(word => ({
    displayText: word + '(' + words[word].join(', ') + ')',
    hint(cm, data) {
      const rest = cm.getLine(at.line).slice(cm.getCursor().ch);
      const end = ['left', 'right', 'up', 'down', 'dice'].includes(word) || rest.trim() ? '()' : '();';
      cm.replaceRange(rest.startsWith('(') ? word : word + end, data.from, cm.getCursor());
      if (!rest.startsWith('(') && words[word].length) cm.setCursor({ line: at.line, ch: data.from.ch + word.length + 1 });
    },
  }));
  return { list, from: { line: at.line, ch: at.ch - typed[2].length }, to: at };
}

// Inside the ( ), name every number and mark the one being typed.
function nameNumbers() {
  const at = editor.getCursor();
  const before = editor.getLine(at.line).slice(0, at.ch);
  const open = [];
  for (let i = 0; i < before.length; i++) {
    if (before[i] === '(') open.push({ call: before.slice(0, i), commas: 0 });
    if (before[i] === ')') open.pop();
    if (before[i] === ',' && open.length) open.at(-1).commas++;
    if (before.startsWith('//', i)) { open.length = 0; break; }
  }
  const strip = $('numbers');
  strip.textContent = '';
  for (const { call, commas } of open.reverse()) {
    const [, name, word] = call.match(/\b([A-Z]\w*)\.(\w+)$/) ?? [];
    const parts = name && wordsOf(name)[word];
    if (!parts?.length) continue;
    parts.forEach((part, i) => {
      const chip = document.createElement(i === commas ? 'b' : 'span');
      chip.textContent = part;
      strip.append(chip);
    });
    const on = strip.querySelector('b');
    if (on) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - 100;
    return;
  }
  strip.textContent = 'Click a number and I will tell you what it does.';
}

setInterval(() => {
  $('busy').hidden = !(state === 'running' && performance.now() - lastSign > 2500);
}, 500);

// ---- Starting up ----------------------------------------------------------

async function text(file) {
  const answer = await fetch(file);
  if (!answer.ok) throw new Error(file + ' is missing');
  return answer.text();
}

async function start() {
  try {
    World.start($('view'), at => { $('spot').innerHTML = at ? `<b>x ${at.x}</b> <b>y ${at.y}</b> <b>z ${at.z}</b>` : ''; });
    makeStick($('stage'), $('view'), message => { document.body.classList.add('steered'); runner?.postMessage(message); });
    const tick = () => { draw(); requestAnimationFrame(tick); };
    tick();
  } catch (problem) {
    say('This browser could not start 3D. (' + problem.message + ')');
    return;
  }

  const names = PATH.flatMap(chapter => chapter.files);
  const [box, ...codes] = await Promise.all([text('World.java'), ...names.map(name => text(`start/${name}.java`))]);
  world = box;
  names.forEach((name, i) => { starts[name] = codes[i]; });
  editor = CodeMirror($('editor'), {
    lineNumbers: true, lineWrapping: true, indentUnit: 4, matchBrackets: true, autoCloseBrackets: true,
    inputStyle: 'contenteditable', spellcheck: false, autocorrect: false, autocapitalize: false,
    viewportMargin: phone.matches ? Infinity : 10,
    extraKeys: { Tab: cm => cm.execCommand(cm.somethingSelected() ? 'indentMore' : 'insertSoftTab'), 'Shift-Tab': 'indentLess' },
  });
  editor.getInputField().setAttribute('aria-label', 'Your code');
  editor.on('change', () => { clearProblem(); keep(); });
  editor.on('cursorActivity', nameNumbers);
  editor.on('inputRead', (cm, change) => {
    if (/^[\w.]$/.test(change.text[0])) cm.showHint({ hint: suggest, completeSingle: false });
  });

  remember();
  const fresh = !save.files.Cube;
  for (const name in save.files) docs[name] = CodeMirror.Doc(save.files[name], 'text/x-java');
  openStep(save.at, fresh);

  compiler = new Worker(new URL('compile.js', document.baseURI), { type: 'module' });
  const broken = message => {
    wantRun = false;
    setState('loading');
    $('run').disabled = $('type').disabled = true;
    complain('Java could not start in this browser. A newer Chrome, Edge, Firefox or Safari should work.', '');
    $('problem-java').textContent = message ?? '';
  };
  compiler.onerror = e => broken(e.message);
  compiler.onmessage = ({ data }) => {
    if (data.type === 'compiled') compiled(data);
    if (data.type === 'broken') broken(data.message);
    if (data.type === 'ready') {
      setState('ready');
      if (wantRun) { const quiet = wantRun === 'quiet'; wantRun = false; run(quiet); }
    }
  };
}

// For the checks and for taking the goal pictures.
window.course = { jump, write, run, goOn, code, get save() { return save; }, get state() { return state; }, get quiet() { return look; } };
start().catch(problem => complain('The page could not load everything it needs. Try loading it again.', '') ?? console.error(problem));
}
