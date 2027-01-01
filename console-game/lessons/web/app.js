'use strict';
// The page: tabs, editor, Run and Stop. Java is compiled in compile.js and run
// in run.js; world.js draws what comes back.
{
const LESSONS = ['Cube', 'Stone', 'Wall', 'Cat', 'Walk', 'Steer', 'Milk', 'Dog', 'Maze', 'Animal', 'Game'];
const SAVED = 'cubes.draw.';
const START = 'StartHere';
const $ = id => document.getElementById(id);

const original = {};     // each lesson as we wrote it
const docs = {};         // each lesson as the student has it now
let world;               // World.java, which students never need to open
let lesson = LESSONS[0];
let editor, mark = null;
let state = 'loading';   // loading, ready, compiling, running
let wantRun = false;
let scenery = false;     // does anything in it live and move?
let runner = null, lastSign = 0, job = 0;
let paused = false, latest = null, shown = null;

// ---- Saving ---------------------------------------------------------------

const memory = {
  read(name) { try { return localStorage.getItem(SAVED + name); } catch { return null; } },
  write(name, text) {
    try {
      if (text === original[name]) localStorage.removeItem(SAVED + name);
      else localStorage.setItem(SAVED + name, text);
    } catch { /* private window: the code just isn't kept */ }
  },
};

// ---- Words on the page ----------------------------------------------------

function setState(next) {
  state = next;
  document.body.dataset.state = next;
  const busy = state === 'compiling' || state === 'running';
  $('run').textContent = wantRun && state === 'loading' ? 'Getting ready...' : state === 'compiling' ? 'Building...' : 'Run';
  $('stop').disabled = !busy;
}

function say(words) { $('say').textContent = words; }

function complain(title, detail, where) {
  if (where && where.file !== lesson) open(where.file);   // this clears the old message
  $('problem').hidden = false;
  $('problem-title').textContent = title;
  $('problem-java').textContent = detail ? 'Java says: ' + detail : '';
  if (where) {
    mark = editor.addLineClass(where.line - 1, 'wrap', 'wrong');
    editor.scrollIntoView({ line: where.line - 1, ch: 0 }, 80);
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
  if (/should be declared in a file named/.test(message)) return `Keep the name ${lesson} after "public class".`;
  if (/not a statement/.test(message)) return 'Java cannot tell what this line should do.';
  if (/illegal start of/.test(message)) return 'Something is out of place here. Look at the line above too.';
  if ((m = message.match(/^'(.)' expected/))) return `There is a ${m[1]} missing here.`;
  if (/missing return statement/.test(message)) return 'This word promised to give back an answer. Every way through it needs a return.';
  if (/non-static .* cannot be referenced/.test(message)) return 'This belongs to one animal. Say which one, with a name and a dot in front.';
  if (/unreachable statement/.test(message)) return 'The program can never get to this line.';
  return 'Java does not understand this line.';
}

// ---- Tabs -----------------------------------------------------------------

function open(name) {
  lesson = name;
  for (const tab of $('steps').children) {
    tab.setAttribute('aria-pressed', tab.id === 'step-' + name);
    if (tab.id === 'step-' + name) tab.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  clearProblem();
  editor.swapDoc(docs[name]);
  $('reset').disabled = docs[name].getValue() === original[name];
}

function choose(name) {
  stop();
  open(name);
  World.picture('');
  World.restart();
  $('flip').hidden = true;
  print(null);
  say('Press Run to see what this does.');
}

// ---- Run and Stop ---------------------------------------------------------

let compiler;

function run() {
  if (state === 'loading') {
    wantRun = true;
    setState('loading');
    return;
  }
  stop();
  clearProblem();
  print(null);
  const code = docs[lesson].getValue();
  if (!/\bstatic\s+void\s+draw\s*\(\s*\)/.test(code)) {
    complain(/\bdraw\s*\(\s*\)\s*\{/.test(code)
      ? 'The first line of draw should be: static void draw() {'
      : 'The world asks draw() what to look like, and there is no "static void draw() { }" here.');
    return;
  }
  // Take along only the lessons this one uses, so a mistake in another tab
  // doesn't get in the way.
  const files = { 'World.java': world };
  const add = name => {
    files[name + '.java'] = docs[name].getValue();
    for (const other of LESSONS) {
      if (!files[other + '.java'] && new RegExp('\\b' + other + '\\b').test(files[name + '.java']
        .replace(/\/\/.*|"[^"\n]*"/g, ''))) add(other);
    }
  };
  add(lesson);
  const uses = word => Object.entries(files).some(([name, text]) => name !== 'World.java' && new RegExp('World\\s*\\.\\s*' + word + '\\s*\\(').test(text));
  scenery = uses('key') || uses('turn');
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
            ${lesson}.draw();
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
  setState('compiling');
  compiler.postMessage({ id: ++job, files, main: START });
}

function stop() {
  job++;
  runner?.terminate();
  runner = null;
  latest = shown = null;
  paused = false;
  $('pause').textContent = 'Pause';
  $('flip').hidden = true;
  document.body.classList.remove('play', 'paused');
  if (state !== 'loading') setState('ready');
}

function compiled({ id, program, problems }) {
  if (id !== job) return;
  if (!program) {
    setState('ready');
    const first = problems.find(p => p.file && p.file !== START + '.java' && p.file !== 'World.java') ?? problems[0];
    const file = first?.file?.replace('.java', '');
    if (file in docs && first.line > 0) {
      complain(`${place(file, first.line)}: ${explain(first.message)}`, first.message.split('\n')[0], { file, line: first.line });
    } else {
      complain('Something went wrong while building this.', first?.message ?? '');
    }
    return;
  }
  World.picture('');
  World.restart(scenery);
  $('all').textContent = 'See it all';
  $('spot').textContent = '';
  document.body.classList.remove('steered');
  say('');
  runner = new Worker(new URL('run.js', document.baseURI), { type: 'module' });
  const mine = runner;
  runner.onmessage = e => { if (runner === mine) heard(e.data); };
  runner.onerror = () => { if (runner === mine) { stop(); complain('The program could not start.'); } };
  runner.postMessage({ program, speed: Number($('speed').value) });
  lastSign = performance.now();
  setState('running');
  $('stage').focus({ preventScroll: true });
}

function heard(news) {
  lastSign = performance.now();
  $('busy').hidden = true;
  if (news.type === 'picture') latest = news.text;
  if (news.type === 'print') print(news.lines);
  if (news.type === 'ended') {
    draw();
    stop();
    if (news.problem) crashed(news.problem, news.trace);
  }
}

// Lessons use each other, so the mistake may be in another tab.
const place = (file, line) => (file === lesson ? 'Line ' : `In ${file}, line `) + line;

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
  complain(spot ? `${place(spot.file, spot.line)}: ${title}` : title, type, spot);
}

function draw() {
  if (latest === null) return;
  const text = latest.slice(latest.indexOf('\n'));
  $('count').textContent = latest.slice(0, latest.indexOf('\n'));
  latest = null;
  if (text === shown) return;
  // Only a world that moves needs Pause, Next and a speed.
  if (shown !== null) $('flip').hidden = false;
  shown = text;
  const { words, empty, asks } = World.picture(text);
  if (asks) document.body.classList.add('play');     // somebody is steering
  say(empty ? 'Nothing here yet. Put a World.box in draw().' : words);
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

function setPaused(now) {
  paused = now;
  $('pause').textContent = paused ? 'Play' : 'Pause';
  document.body.classList.toggle('paused', paused);
  runner?.postMessage({ paused });
}

// ---- Buttons and keys -----------------------------------------------------

$('run').addEventListener('click', run);
$('stop').addEventListener('click', () => { stop(); $('busy').hidden = true; });
$('pause').addEventListener('click', () => setPaused(!paused));
$('next').addEventListener('click', () => {
  if (!paused) setPaused(true);
  else runner?.postMessage({ step: true });
});
$('speed').addEventListener('input', () => runner?.postMessage({ speed: Number($('speed').value) }));
$('all').addEventListener('click', () => { $('all').textContent = World.seeAll() ? 'Get close' : 'See it all'; });
$('help').addEventListener('click', () => $('commands').showModal());
$('reset').addEventListener('click', () => $('sure').showModal());
$('sure').addEventListener('close', () => {
  if ($('sure').returnValue === 'yes') {
    clearProblem();
    editor.setValue(original[lesson]);   // Ctrl-Z still brings their code back
  }
  $('sure').returnValue = '';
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
  box: ['right', 'up', 'towards you', 'wide', 'tall', 'deep'],
  say: ['"your words"'],
  turn: ['right', 'towards you', "which way: 'w' 'a' 's' 'd'"],
  key: [],
};

// Every word a name knows: the World's four, or the ones the student has made.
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
      const end = word === 'key' || rest.trim() ? '()' : '();';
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
    strip.querySelector('b')?.scrollIntoView({ block: 'nearest', inline: 'center' });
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
  $('steps').innerHTML = LESSONS.map((name, i) => `<button id="step-${name}">${i + 1}. ${name}</button>`).join('');
  $('steps').addEventListener('click', e => { if (e.target.id) choose(e.target.id.slice(5)); });

  try {
    World.start($('view'), at => { $('spot').innerHTML = at ? `<b>x ${at.x}</b> <b>y ${at.y}</b> <b>z ${at.z}</b>` : ''; });
    makeStick($('stage'), $('view'), message => { document.body.classList.add('steered'); runner?.postMessage(message); });
    const step = () => { draw(); requestAnimationFrame(step); };
    step();
  } catch (problem) {
    say('This browser could not start 3D. (' + problem.message + ')');
    return;
  }

  const [box, ...codes] = await Promise.all([text('World.java'), ...LESSONS.map(name => text(name + '.java'))]);
  world = box;
  LESSONS.forEach((name, i) => {
    original[name] = codes[i];
    docs[name] = CodeMirror.Doc(memory.read(name) ?? codes[i], 'text/x-java');
  });
  editor = CodeMirror($('editor'), {
    lineNumbers: true, lineWrapping: true, indentUnit: 4, matchBrackets: true, autoCloseBrackets: true,
    inputStyle: 'contenteditable', spellcheck: false, autocorrect: false, autocapitalize: false,
    extraKeys: { Tab: cm => cm.execCommand(cm.somethingSelected() ? 'indentMore' : 'insertSoftTab'), 'Shift-Tab': 'indentLess' },
  });
  editor.getInputField().setAttribute('aria-label', 'Your code');
  editor.on('change', () => {
    memory.write(lesson, editor.getValue());
    $('reset').disabled = editor.getValue() === original[lesson];
    clearProblem();
  });
  editor.on('inputRead', (cm, change) => {
    if (/^[.\w]$/.test(change.text[0])) cm.showHint({ hint: suggest, completeSingle: false });
  });
  editor.on('cursorActivity', nameNumbers);
  nameNumbers();
  open(LESSONS.includes(location.hash.slice(1)) ? location.hash.slice(1) : lesson);
  addEventListener('hashchange', () => { if (LESSONS.includes(location.hash.slice(1))) choose(location.hash.slice(1)); });
  say('Press Run to see what this does.');

  compiler = new Worker(new URL('compile.js', document.baseURI), { type: 'module' });
  const broken = message => {
    wantRun = false;
    setState('loading');
    $('run').disabled = true;
    complain('Java could not start in this browser. A newer Chrome, Edge, Firefox or Safari should work.', '');
    $('problem-java').textContent = message ?? '';
  };
  compiler.onerror = e => broken(e.message);
  compiler.onmessage = ({ data }) => {
    if (data.type === 'broken') broken(data.message);
    if (data.type === 'compiled') compiled(data);
    if (data.type === 'ready') {
      state = 'ready';
      setState('ready');
      if (wantRun) run();
      wantRun = false;
    }
  };
}

start().catch(problem => complain('The page could not load everything it needs. Try loading it again.', '') ?? console.error(problem));
}
