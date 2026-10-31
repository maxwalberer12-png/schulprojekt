const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

// We need ts-node or transpiled modules or require via components test harness
// Let's check how other tests do it:
require('./verdoppeln_render.test.cjs');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const {
  generateLaengenMessenTask,
  generateLaengenUmrechnenTask,
  generateLaengenVergleichTask,
} = require('../lib/generators/mathe/klasse2Generator.ts');

console.log('Testing generateLaengenMessenTask...');
for (let iter = 0; iter < 500; iter++) {
  const task = generateLaengenMessenTask(4);
  assert.equal(task.items.length, 4);
  assert.equal(task.solutionItems.length, 4);

  task.items.forEach((item, idx) => {
    assert(item.lineLengthCm >= 3 && item.lineLengthCm <= 10, `Length out of bounds [3, 10]: ${item.lineLengthCm}`);
    assert.equal(task.solutionItems[idx], `${item.prefix} Die Strecke ist genau ${item.lineLengthCm} cm lang.`);
  });
}
console.log('PASS: generateLaengenMessenTask passed 500 iterations with lengths strictly between 3 and 10 cm.');

console.log('Testing generateLaengenUmrechnenTask...');
for (let iter = 0; iter < 100; iter++) {
  const task = generateLaengenUmrechnenTask(4);
  assert.equal(task.items.length, 4);
  assert.equal(task.solutionItems.length, 4);

  task.items.forEach((item, idx) => {
    // Check no number > 100 in givenText or solutionText
    const numbersInGiven = (item.givenText.match(/\d+/g) || []).map(Number);
    const numbersInSol = (item.solutionText.match(/\d+/g) || []).map(Number);
    const numbersInItemSol = (task.solutionItems[idx].match(/\d+/g) || []).map(Number);

    for (const num of [...numbersInGiven, ...numbersInSol, ...numbersInItemSol]) {
      assert(num <= 100, `Found measure number > 100: ${num} in "${item.solutionText}"`);
      assert(num >= 0, `Found negative number: ${num}`);
    }

    // Verify givenText has brackets
    assert(item.givenText.includes('[   ]'), `givenText should contain [   ]: ${item.givenText}`);
    // Check prefix
    assert(item.prefix, 'prefix must be defined');
  });

  // Specifically check count=4 covers m_to_cm, cm_to_m, and complements
  assert.equal(task.items[0].givenText, '1 m = [   ] cm');
  assert.equal(task.items[0].solutionText, '1 m = 100 cm');
  assert.equal(task.items[1].givenText, '100 cm = [   ] m');
  assert.equal(task.items[1].solutionText, '100 cm = 1 m');
  assert(task.items[2].givenText.includes('cm + [   ] cm = 1 m'));
  assert(task.items[3].givenText.includes('cm + [   ] cm = 1 m'));
}
console.log('PASS: generateLaengenUmrechnenTask passed 100 iterations without numbers > 100.');

console.log('Testing generateLaengenVergleichTask...');
for (let iter = 0; iter < 100; iter++) {
  const task = generateLaengenVergleichTask(4);
  assert.equal(task.items.length, 4);
  assert.equal(task.solutionItems.length, 4);

  const ops = new Set();
  task.items.forEach((item, idx) => {
    ops.add(item.op);
    const numbersInLeft = (item.left.match(/\d+/g) || []).map(Number);
    const numbersInRight = (item.right.match(/\d+/g) || []).map(Number);
    for (const num of [...numbersInLeft, ...numbersInRight]) {
      assert(num <= 100, `Found number > 100 in comparison: ${num} in "${item.left} ${item.op} ${item.right}"`);
      assert(num >= 0, `Found negative number: ${num}`);
    }

    // Check operator logic
    const parseValueInCm = (str) => {
      if (str === '1 m') return 100;
      if (str.includes('+')) {
        const parts = str.split('+').map(p => parseValueInCm(p.trim()));
        return parts.reduce((a, b) => a + b, 0);
      }
      const match = str.match(/^(\d+)\s*cm$/);
      if (match) return parseInt(match[1], 10);
      throw new Error(`Cannot parse length: ${str}`);
    };

    const leftVal = parseValueInCm(item.left);
    const rightVal = parseValueInCm(item.right);
    assert(leftVal <= 100, `Internal left value > 100: ${leftVal}`);
    assert(rightVal <= 100, `Internal right value > 100: ${rightVal}`);

    if (leftVal < rightVal) assert.equal(item.op, '<');
    else if (leftVal > rightVal) assert.equal(item.op, '>');
    else assert.equal(item.op, '=');

    assert.equal(task.solutionItems[idx], `${item.prefix} ${item.left} ${item.op} ${item.right}`);
  });

  // Verify that <, >, = all appear in count=4
  assert(ops.has('<'), 'Should contain <');
  assert(ops.has('>'), 'Should contain >');
  assert(ops.has('='), 'Should contain =');
}
console.log('PASS: generateLaengenVergleichTask passed 100 iterations with valid ops and all signs present.');

console.log('Testing Preview rendering in student and solution roles...');
const useState = React.useState;
try {
  for (const role of ['student', 'solution']) {
    React.useState = (initial) => useState(initial === 'student' ? role : initial);
    const umrechnenTask = generateLaengenUmrechnenTask(4);
    const vergleichTask = generateLaengenVergleichTask(4);

    const html = renderToStaticMarkup(React.createElement(Preview, {
      rawContent: JSON.stringify({
        title: 'Längen Klasse 2',
        tasks: [umrechnenTask, vergleichTask],
      }),
      formValues: { fach: 'Mathematik', klassenstufe: '2' },
    }));

    assert(!html.includes('[object Object]'), 'Must not contain [object Object]');
    // Check lengths are rendered
    assert(html.includes('1 m = 100 cm') || html.includes('1 m = [   ] cm') || html.includes('Längen umrechnen'));
    assert(html.includes('Längen vergleichen'));

    if (role === 'solution') {
      assert(html.includes('1 m = 100 cm'));
      assert(html.includes('100 cm = 1 m'));
    }
  }
} finally {
  React.useState = useState;
}
console.log('PASS: Preview renders cleanly in both roles.');

// An actual centimeter on paper is 96 / 2.54 CSS pixels. Comparing the two
// endpoints catches a uniformly undersized ruler even when its labels agree.
const { LinealSVG, LaengenMessenCard } = require('../components/mathe/items/GeometrieItems.tsx');
const { getMathTaskGridCols, isScaleExemptMathTask } = require('../lib/mathWorksheetPagination.ts');
for (const colorMode of ['color', 'bw']) for (let lengthCm = 3; lengthCm <= 10; lengthCm++) {
  const html = renderToStaticMarkup(React.createElement(LinealSVG, { lengthCm, colorMode }));
  const line = html.match(/<line\b[^>]*>/)[0];
  const x1 = Number(line.match(/\bx1="([^"]+)"/)[1]);
  const x2 = Number(line.match(/\bx2="([^"]+)"/)[1]);
  assert(Math.abs(x2 - x1 - lengthCm * 96 / 2.54) < 0.001, 'Printed segment must have its stated length in centimeters');
  const card = renderToStaticMarkup(React.createElement(LaengenMessenCard, {
    data: { prefix: 'a)', lineLengthCm: lengthCm }, colorMode,
  }));
  assert(!/roten|farbigen/.test(card), 'Instruction must also work in black and white');
}
const measureTask = generateLaengenMessenTask(8);
assert.equal(getMathTaskGridCols(measureTask), 1, 'A full-size 10 cm ruler needs a full-width row');
assert(isScaleExemptMathTask(measureTask), 'Never shrink measurement exercises to fit');
console.log('PASS: physical ruler scale and color-independent measurement instructions.');
