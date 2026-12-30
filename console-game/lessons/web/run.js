// Runs one program, away from the page. Stop simply throws this worker away, so
// even a loop that never ends can be stopped.
import { load } from './compiler/compiler.wasm-runtime.js';

const PICTURE_GAP = 12, PRINT_GAP = 80, MOST_LINES = 200;
const NONE = 32;
let held = NONE, heldAt = 0, tapped = NONE, paused = false, steps = 0, speed = 10;
let picture = null, pictureAt = -1e9;
let printed = [], line = '', printedAt = -1e9;

function flush() {
  if (picture !== null) {
    postMessage({ type: 'picture', text: picture });
    pictureAt = performance.now();
  }
  if (printed.length) postMessage({ type: 'print', lines: printed });
  picture = null;
  printed = [];
  printedAt = performance.now();
}

// A fast loop must not bury the page: only the newest picture matters.
self.gotPicture = text => {
  picture = text;
  if (performance.now() - pictureAt > PICTURE_GAP) flush();
  else setTimeout(flush, PICTURE_GAP);
};
self.takeKey = () => {
  // A tap counts once, even if it lands between or across two pictures. A key
  // held a little longer keeps counting.
  const now = tapped !== NONE ? tapped : performance.now() - heldAt > 220 ? held : NONE;
  tapped = NONE;
  return now;
};
self.gap = () => Math.round(1000 / speed);
self.mustWait = () => {
  if (!paused) return false;
  if (steps === 0) return true;
  steps--;
  return false;
};
self.programEnded = (problem, trace) => {
  if (line) printed.push(line);
  flush();
  postMessage({ type: 'ended', problem, trace });
};

function print(letter) {
  if (letter !== 10) {
    line += String.fromCharCode(letter);
    return;
  }
  printed.push(line);
  line = '';
  if (printed.length > MOST_LINES) printed.shift();
  if (performance.now() - printedAt > PRINT_GAP) flush();
}

setInterval(() => {
  flush();
  postMessage({ type: 'alive' });
}, 200);

onmessage = async ({ data }) => {
  if (data.down) {
    held = tapped = data.down;
    heldAt = performance.now();
  }
  if (data.up && (data.up === held || data.up === 'all')) held = NONE;
  if (data.speed) speed = data.speed;
  if (data.paused !== undefined) paused = data.paused;
  if (data.step) steps++;
  if (!data.program) return;
  try {
    const program = await load(data.program, {
      stackDeobfuscator: { enabled: true, path: new URL('./compiler/deobfuscator.wasm', import.meta.url).href },
      installImports(o) {
        o.teavmConsole.putcharStdout = print;
        o.teavmConsole.putcharStderr = print;
      },
    });
    postMessage({ type: 'started' });
    await program.exports.main([]);
  } catch (problem) {
    const tooDeep = problem instanceof RangeError;
    self.programEnded(tooDeep ? 'A method keeps calling itself and never stops.' : String(problem?.message ?? problem), String(problem?.stack ?? ''));
  }
};
// Some mistakes surface here and not above.
self.addEventListener('error', e => {
  e.preventDefault();
  const tooDeep = /call stack/i.test(e.message);
  self.programEnded(tooDeep ? 'A method keeps calling itself and never stops.' : e.message, String(e.error?.stack ?? ''));
});
