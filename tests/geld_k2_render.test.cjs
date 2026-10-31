require('./verdoppeln_render.test.cjs');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const { parseGeldKlasse2ItemData } = require('../components/ArbeitsblattPreview.tsx');
assert.equal(parseGeldKlasse2ItemData({ euro: 58, cent: 60 }).type, 'convert_to_comma');
assert.equal(parseGeldKlasse2ItemData({ bills: [5], coins: [0.5], euro: 5, cent: 50 }).type, 'count');
const useState = React.useState;
try {
  for (const role of ['student', 'solution']) {
    React.useState = initial => useState(initial === 'student' ? role : initial);
    const html = renderToStaticMarkup(React.createElement(Preview, {
      rawContent: JSON.stringify({ title: 'Geld', tasks: [
        { id: 1, type: 'geld_komma', title: 'Geldbeträge in Kommaschreibweise', instruction: 'Wandle die Geldbeträge in die Kommaschreibweise um.', items: [{ prefix: 'a)', euro: 58, cent: 60, commaStr: '58,60 €' }], solutionItems: ['a) 58 € 60 ct = 58,60 €'] },
        { id: 2, type: 'geld_rueckgeld', title: 'Rechnen mit Geld: Rückgeld an der Kasse', instruction: 'Berechne das Rückgeld.', items: [{ prefix: 'a)', itemDesc: 'Kartenspiel', price: 5, paidWith: 20, change: 15 }], solutionItems: ['a) Kartenspiel kostet 5 € | Gezahlt: 20 € | Rückgeld: 15 €'] },
      ] }), formValues: { fach: 'Mathematik', klassenstufe: '2' },
    }));
    const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    assert(!html.includes('[object Object]'));
    assert(text.includes('58 € 60 ct'), 'Source amount must remain visible');
    assert(text.includes('Kartenspiel') && text.includes('5 €') && text.includes('20 €-Schein'), 'Checkout data must use dedicated card');
    if (role === 'solution') assert(text.includes('58,60 €') && text.includes('15 €'));
    else assert(!text.includes('58,60 €') && !text.includes('15 €'), 'Answers must stay hidden');
  }
} finally { React.useState = useState; }
console.log('PASS: grade 2 money conversion and change render solvable tasks in both roles');
