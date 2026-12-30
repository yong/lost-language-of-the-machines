// Turns Java into a program the browser can run, away from the page so the page
// never freezes. The compiler is TeaVM's: https://teavm.org
import { load } from './compiler/compiler.wasm-runtime.js';

let compiler;
let found = [];

async function bytes(file) {
  const answer = await fetch(new URL(file, import.meta.url));
  if (!answer.ok) throw new Error(file + ': ' + answer.status);
  return new Int8Array(await answer.arrayBuffer());
}

async function compile(files, main) {
  found = [];
  compiler.clearSourceFiles();
  compiler.clearOutputFiles();
  for (const [name, text] of Object.entries(files)) compiler.addSourceFile(name, text);
  let program = null;
  if (compiler.compile() && await compiler.generateWebAssembly({ outputName: 'app', mainClass: main, obfuscated: false })) {
    program = compiler.getWebAssemblyOutputFile('app.wasm').slice();
  }
  return { program, problems: found };
}

const ready = (async () => {
  const [lib, sdk, classes] = await Promise.all([
    load(new URL('./compiler/compiler.wasm', import.meta.url).href),
    bytes('./compiler/compile-classlib-teavm.bin'),
    bytes('./compiler/runtime-classlib-teavm.bin'),
  ]);
  compiler = lib.exports.createCompiler();
  compiler.setSdk(sdk);
  compiler.setTeaVMClasslib(classes);
  compiler.onDiagnostic(d => {
    if (d.severity === 'error') found.push({ file: d.fileName, line: d.lineNumber, message: d.message });
  });
  // The first go is slow, so get it over with before anyone presses Run.
  await compile({ 'Warm.java': 'class Warm { public static void main(String[] a) throws Exception { Thread.sleep(1); System.out.println("x" + a.length); } }' }, 'Warm');
})();

ready.then(
  () => postMessage({ type: 'ready' }),
  problem => postMessage({ type: 'broken', message: String(problem?.message ?? problem) }));

let queue = ready.catch(() => {});
onmessage = ({ data }) => {
  queue = queue.then(async () => {
    try {
      postMessage({ type: 'compiled', id: data.id, ...await compile(data.files, data.main) });
    } catch (problem) {
      postMessage({ type: 'compiled', id: data.id, program: null, problems: [{ file: null, line: -1, message: String(problem?.message ?? problem) }] });
    }
  });
};
