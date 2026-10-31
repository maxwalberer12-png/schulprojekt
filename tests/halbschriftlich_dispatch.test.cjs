// Reuse the local TypeScript loader and worksheet rendering harness.
require('./verdoppeln_render.test.cjs');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const items = [
  { prefix: 'a)', num1: 25, num2: 36, op: '+', step1Ten: 30, step1Res: 55, step2One: 6, result: 61 },
  { prefix: 'b)', num1: 75, num2: 57, op: '-', step1Ten: 50, step1Res: 25, step2One: 7, result: 18 },
];
const useState = React.useState;
for (const role of ['student', 'solution']) {
  React.useState = (initial) => useState(initial === 'student' ? role : initial);
  const html = renderToStaticMarkup(React.createElement(Preview, {
    rawContent: JSON.stringify({ title: 'Addition und Subtraktion', tasks: [{
      id: 1, type: 'halbschriftlich', title: 'Halbschriftliches Rechnen (Zehner und Einer)',
      instruction: 'Rechne in zwei Schritten: Zuerst die Zehner, dann die Einer.', items, solutionItems: [],
    }] }), formValues: { fach: 'Mathematik', klassenstufe: '2' },
  }));
  assert(!/>\s*-(15|8)\s*</.test(html), 'No artificial negative steps');
  if (role === 'solution') {
    const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    assert(text.includes('25 + 30 =') && text.includes('75 - 50 ='), 'Tens must be processed first');
    for (const value of [55, 61, 25, 18]) {
      assert(new RegExp(`>\\s*${value}\\s*<`).test(html), `Missing correct step value ${value}`);
    }
  } else assert(html.includes('border-dashed'), 'Student answer fields remain empty');
}
React.useState = useState;
console.log('PASS: half-written addition/subtraction use tens/units steps in both roles');
