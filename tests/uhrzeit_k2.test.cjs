const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

require('./verdoppeln_render.test.cjs');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const {
  generateAnalogClockGrade2Task,
  generateZeigerEinzeichnenGrade2Task,
  generateZeitspannenGrade2Task,
} = require('../lib/generators/mathe/klasse2Generator.ts');

console.log('Testing generateAnalogClockGrade2Task...');
for (let iter = 0; iter < 100; iter++) {
  const task = generateAnalogClockGrade2Task(4);
  assert.equal(task.instruction, 'Die Uhr zeigt zweimal am Tag dieselbe Zeigerstellung. Trage beide Uhrzeiten ein.');

  task.solutionItems.forEach((sol) => {
    assert(sol.includes('0–11 Uhr:'), `Solution item must include 0–11 Uhr: ${sol}`);
    assert(sol.includes('12–23 Uhr:'), `Solution item must include 12–23 Uhr: ${sol}`);
    assert(!sol.includes('Vormittag:'), `Must not include Vormittag: ${sol}`);
    assert(!sol.includes('Nachmittag:'), `Must not include Nachmittag: ${sol}`);
  });

  task.items.forEach((item) => {
    if (item.minutes === 50) {
      assert(item.textDescription.includes('10 vor'), `50 min should be "10 vor": ${item.textDescription}`);
    } else if (item.minutes === 40) {
      assert(item.textDescription.includes('20 vor'), `40 min should be "20 vor": ${item.textDescription}`);
    }
  });
}
console.log('PASS: generateAnalogClockGrade2Task instructions and solution items verified.');

console.log('Testing generateZeigerEinzeichnenGrade2Task verbalTime...');
for (let iter = 0; iter < 200; iter++) {
  const task = generateZeigerEinzeichnenGrade2Task(4);
  task.items.forEach((item) => {
    assert(!item.verbalTime.includes('50 nach'), `verbalTime must not say 50 nach: ${item.verbalTime}`);
    assert(!item.verbalTime.includes('40 nach'), `verbalTime must not say 40 nach: ${item.verbalTime}`);
    if (item.minutes === 50) {
      assert(item.verbalTime.startsWith('10 vor'), `Expected "10 vor ...", got ${item.verbalTime}`);
    } else if (item.minutes === 40) {
      assert(item.verbalTime.startsWith('20 vor'), `Expected "20 vor ...", got ${item.verbalTime}`);
    }
  });
}
console.log('PASS: generateZeigerEinzeichnenGrade2Task uses proper "vor" wording for minutes > 30.');

console.log('Testing ArbeitsblattPreview rendering for clock & time span cards...');
const useState = React.useState;
try {
  for (const role of ['student', 'solution']) {
    React.useState = (initial) => useState(initial === 'student' ? role : initial);
    const clockTask = generateAnalogClockGrade2Task(2);
    const zeigerTask = generateZeigerEinzeichnenGrade2Task(2);
    const spanTask = generateZeitspannenGrade2Task(2);

    const html = renderToStaticMarkup(React.createElement(Preview, {
      rawContent: JSON.stringify({
        title: 'Uhrzeit Klasse 2',
        tasks: [clockTask, zeigerTask, spanTask],
      }),
      formValues: { fach: 'Mathematik', klassenstufe: '2' },
    }));

    // Must not contain [object Object]
    assert(!html.includes('[object Object]'), 'Must not contain [object Object]');

    // Check clock labels
    assert(html.includes('0–11 Uhr:'), 'Should render 0–11 Uhr:');
    assert(html.includes('12–23 Uhr:'), 'Should render 12–23 Uhr:');
    assert(!html.includes('morgens:'), 'Must not render morgens:');
    assert(!html.includes('abends:'), 'Must not render abends:');

    // Check time span box
    assert(html.includes('min-w-[60px]'), 'Answer box must have min-w-[60px]');
    assert(html.includes('<span class="font-bold text-slate-800 shrink-0">min</span>'), 'Must display "min" unit');

    if (role === 'student') {
      // In student mode, box is empty
      assert(html.includes('border-dashed bg-white text-transparent'), 'Student box must be empty dashed');
    } else {
      // In solution mode, box has number
      assert(html.includes('border-slate-600 text-blue-700 bg-blue-50/60') || html.includes('border-black text-black bg-white'));
    }
  }
} finally {
  React.useState = useState;
}
console.log('PASS: Preview renders correctly in student and solution roles with 60px box, unit min, and clean labels.');
