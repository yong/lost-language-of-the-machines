'use strict';
// The page: tabs, editor, Run and Stop. Java is compiled in compile.js and run
// in run.js; world.js draws what comes back.
{
const LESSONS = ['Cube', 'Stone', 'Wall', 'Cat', 'Walk'];
const SAVED = 'cubes.code.';
const START = 'StartHere';
const $ = id => document.getElementById(id);

const original = {};     // each lesson as we wrote it
const docs = {};         // each lesson as the student has it now
let world;               // World.java, which students never need to open
let lesson = LESSONS[0];
let editor, mark = null;
let state = 'loading';   // loading, ready, compiling, running
let wantRun = false;
let runner = null, lastSign = 0, job = 0;
let paused = false, latest = null;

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
  $('run').textContent = wantRun && state === 'loading' ? 'Getting ready...' : state === 'compiling' ? 'Building...' : state === 'running' ? 'Run again' : 'Run';
  $('stop').disabled = !busy;
}

function say(words) { $('say').textContent = words; }

function complain(title, detail, where) {
  $('problem').hidden = false;
  $('problem-title').textContent = title;
  $('problem-java').textContent = detail ? 'Java says: ' + detail : '';
  if (where) {
    if (where.file !== lesson) open(where.file);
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
  if (/no suitable method found for show/.test(message)) return 'World.show takes nothing, or one whole number.';
  if ((m = message.match(/variable (\w+) is already defined/))) return `There is already a "${m[1]}". To change it, leave out the word int.`;
  if ((m = message.match(/variable (\w+) might not have been initialized/))) return `"${m[1]}" has no number in it yet. Give it one first.`;
  if (/should be declared in a file named/.test(message)) return `Keep the name ${lesson} after "public class".`;
  if (/not a statement/.test(message)) return 'Java cannot tell what this line should do.';
  if (/illegal start of/.test(message)) return 'Something is out of place here. Look at the line above too.';
  if ((m = message.match(/^'(.)' expected/))) return `There is a ${m[1]} missing here.`;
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
  const main = code.match(/\bstatic\s+void\s+main\s*\(([^)]*)\)/);
  if (!main) {
    complain('A program starts at main, and this one has no "public static void main(String[] args)".');
    return;
  }
  // Take along only the lessons this one uses, so a mistake in another tab
  // doesn't get in the way.
  const files = { 'World.java': world };
  const add = name => {
    files[name + '.java'] = docs[name].getValue();
    for (const other of LESSONS) {
      if (!files[other + '.java'] && new RegExp('\\b' + other + '\\b').test(files[name + '.java'].replace(/\/\/.*/g, ''))) add(other);
    }
  };
  add(lesson);
  files[START + '.java'] = `import org.teavm.jso.JSBody;
public class ${START} {
    @JSBody(params = {"problem", "trace"}, script = "self.programEnded(problem, trace);")
    static native void ended(String problem, String trace);
    public static void main(String[] args) {
        try {
            ${lesson}.main(${main[1].trim() ? 'args' : ''});
        } catch (Throwable problem) {
            String trace = "";
            for (StackTraceElement at : problem.getStackTrace()) {
                trace += at.getFileName() + ":" + at.getLineNumber() + "\\n";
            }
            String words = problem.getMessage();
            ended(problem.getClass().getSimpleName() + "|" + (words == null ? "" : words), trace);
            return;
        }
        ended(World.forgotToShow() ? "forgot" : "", "");
    }
}`;
  setState('compiling');
  compiler.postMessage({ id: ++job, files, main: START });
}

function stop() {
  job++;
  runner?.terminate();
  runner = null;
  latest = null;
  paused = false;
  $('pause').textContent = 'Pause';
  $('pause').hidden = $('next').hidden = true;
  if (state !== 'loading') setState('ready');
}

function compiled({ id, program, problems }) {
  if (id !== job) return;
  if (!program) {
    setState('ready');
    const first = problems.find(p => p.file && p.file !== START + '.java' && p.file !== 'World.java') ?? problems[0];
    const file = first?.file?.replace('.java', '');
    if (file in docs && first.line > 0) {
      complain(`Line ${first.line}: ${explain(first.message)}`, first.message.split('\n')[0], { file, line: first.line });
    } else {
      complain('Something went wrong while building this.', first?.message ?? '');
    }
    return;
  }
  World.picture('');
  World.restart();
  say('');
  runner = new Worker(new URL('run.js', document.baseURI), { type: 'module' });
  const mine = runner;
  runner.onmessage = e => { if (runner === mine) heard(e.data); };
  runner.onerror = () => { if (runner === mine) { stop(); complain('The program could not start.'); } };
  runner.postMessage({ program });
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
    if (news.problem === 'forgot') {
      complain('You drew something, but never said World.show(), so there is nothing to see.');
    } else if (news.problem) {
      crashed(news.problem, news.trace);
    }
  }
}

const CRASHES = {
  ArithmeticException: 'The computer cannot divide by zero.',
  ArrayIndexOutOfBoundsException: 'That spot is past the end of the list.',
  NullPointerException: 'Something here is still empty (null).',
  StackOverflowError: 'A method keeps calling itself and never stops.',
};

function crashed(problem, trace) {
  const bar = problem.indexOf('|');
  const type = bar < 0 ? '' : problem.slice(0, bar), words = problem.slice(bar + 1);
  const title = CRASHES[type] ?? (words || 'The program crashed.');
  const spots = [...trace.matchAll(/(\w+)\.java:(\d+)/g)].map(([, file, line]) => ({ file, line: Number(line) }));
  const spot = spots.find(s => s.file in docs && s.line > 0);
  complain(spot ? `Line ${spot.line}: ${title}` : title, type, spot);
}

function draw() {
  if (latest === null) return;
  const { words, wait, number } = World.picture(latest);
  latest = null;
  say(words);
  $('count').textContent = 'picture ' + number;
  $('flip').hidden = false;
  $('pause').hidden = $('next').hidden = wait === null || state !== 'running';
}

function print(lines) {
  const box = $('printed');
  if (!lines) box.textContent = '';
  else box.textContent = (box.textContent + lines.join('\n') + '\n').split('\n').slice(-201).join('\n');
  box.hidden = !box.textContent;
  box.scrollTop = box.scrollHeight;
}

function setPaused(now) {
  paused = now;
  $('pause').textContent = paused ? 'Play' : 'Pause';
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
  if (!runner || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('.CodeMirror, button, dialog')) return;
  const key = arrows[e.key] ?? e.key.toLowerCase();
  if (/^[a-z0-9]$/.test(key)) {
    runner.postMessage({ key: key.charCodeAt(0) });
    e.preventDefault();
  }
});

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
