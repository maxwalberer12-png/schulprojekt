const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args);
};
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
  }).outputText, filename);
}
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const {
  generateStellenwertHZETask,
  generateDienesTausenderTask,
  generateNachbarzahlenKlasse3Task,
  generateZahlenstrahl1000Task,
} = require('../lib/generators/mathe/klasse3Generator.ts');

const t1 = generateStellenwertHZETask(2);
const t2 = generateDienesTausenderTask(2);
const t3 = generateNachbarzahlenKlasse3Task(2);
const t4 = generateZahlenstrahl1000Task(2);

// Verify Zahlenstrahl instruction
assert.equal(
  t4.instruction,
  'Lies die Werte an den beschrifteten Pfeilen auf dem Zahlenstrahl genau ab.',
  'Instruction must not hardcode A, B, C, D'
);

const originalUseState = React.useState;
try {
  for (const role of ['student', 'solution']) {
    React.useState = initial => originalUseState(initial === 'student' ? role : initial);
    const html = renderToStaticMarkup(React.createElement(Preview, {
      rawContent: JSON.stringify({ title: 'Orientierung ZR 1000', tasks: [t1, t2, t3, t4] }),
      formValues: { fach: 'Mathematik', klassenstufe: '3' },
    }));

    // Check absence of text placeholders
    assert(!html.includes('[ ___ ]'), `${role}: No [ ___ ] text placeholders allowed`);
    assert(!html.includes('[ _____ ]'), `${role}: No [ _____ ] text placeholders allowed`);
    assert(!html.includes('[ ___________________________________ ]'), `${role}: No underline brackets allowed`);

    // Check Stellenwerttafel boxes
    assert(html.includes('w-8 h-8'), `${role}: Stellenwerttafel must have 32x32px boxes`);
    assert(html.includes('min-w-[60px]'), `${role}: Zerlegung & Zahlenstrahl must have min-w-[60px] boxes`);

    // Check Dienes boxes (32px for H/Z/E, 60px for total)
    assert(html.includes('min-w-[32px]'), `${role}: Dienes must have min-w-[32px] boxes`);

    // Check Nachbarzahlen table boxes (50px)
    assert(html.includes('min-w-[50px]'), `${role}: Nachbarzahlen table must have min-w-[50px] boxes`);

    if (role === 'student') {
      assert(html.includes('border-dashed'), 'Student sheet must have dashed borders');
      assert(!html.includes('>800</div>') && !html.includes('>300</div>'), 'Student sheet must not leak solution values');
    } else {
      assert(html.includes('bg-blue-50/60') || html.includes('text-blue-700'), 'Solution sheet must display solutions');
    }
  }
} finally {
  React.useState = originalUseState;
}

console.log('PASS: M3-01 all cards render with proper boxes and instruction is dynamic');
