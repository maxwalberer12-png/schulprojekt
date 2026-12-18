const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(
    this,
    name.startsWith('@/') ? path.join(root, name.slice(2)) : name,
    ...args
  );
};

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (mod, filename) =>
    mod._compile(
      ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
          target: ts.ScriptTarget.ES2020,
        },
      }).outputText,
      filename
    );
}

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const {
  MATH_PAGE1_BUDGET,
  MATH_SUBSEQUENT_BUDGET,
  isMathWorksheet,
  isCompositeSingleMathTask,
  estimateMathTaskHeight,
  estimateMathPageHeight,
  paginateMathTasks,
} = require('../lib/mathWorksheetPagination.ts');

function renderPreview(data, formValues, solution = false) {
  const originalUseState = React.useState;
  try {
    React.useState = (initial) =>
      originalUseState(initial === 'student' && solution ? 'solution' : initial);
    return renderToStaticMarkup(
      React.createElement(Preview, {
        rawContent: JSON.stringify(data),
        formValues,
      })
    );
  } finally {
    React.useState = originalUseState;
  }
}

// 1. Höhenschätzung skaliert mit tatsächlicher Teilaufgabenanzahl statt starrer 175px-Pauschale
{
  const makeSachaufgabe = (count) => ({
    id: 1,
    type: 'sachaufgaben_k4',
    title: 'Mehrschrittige Sachaufgaben',
    instruction: 'Löse mit Frage, Rechnung und Antwort.',
    items: Array.from({ length: count }, (_, i) => ({
      text: `Aufgabe ${i + 1}: Eine Schulklasse kauft ${i + 2} Hefte zu je 3 Euro.`,
      question: 'Wie viel kostet alles zusammen?',
    })),
    solutionItems: Array.from(
      { length: count },
      (_, i) => `Rechnung: ${(i + 2) * 3} € | Antwort: Es kostet ${(i + 2) * 3} Euro.`
    ),
  });

  const h1 = estimateMathTaskHeight(makeSachaufgabe(1));
  const h2 = estimateMathTaskHeight(makeSachaufgabe(2));
  const h3 = estimateMathTaskHeight(makeSachaufgabe(3));
  const h4 = estimateMathTaskHeight(makeSachaufgabe(4));

  assert(h1 > 200, `1 Sachaufgabe muss realistisch hoch geschätzt werden (war ${h1})`);
  assert(h2 > h1 + 180, '2 Sachaufgaben müssen deutlich höher als 1 Sachaufgabe sein');
  assert(h3 > h2 + 180, '3 Sachaufgaben müssen deutlich höher als 2 Sachaufgaben sein');
  assert(h3 <= MATH_PAGE1_BUDGET, `3 Sachaufgaben sollen auf Seite 1 passen (${h3} <= ${MATH_PAGE1_BUDGET})`);
  assert(h4 > MATH_PAGE1_BUDGET, `4 strukturierte Sachaufgaben müssen das Seite-1-Budget überschreiten (${h4} > ${MATH_PAGE1_BUDGET})`);

  // Kompakte Klasse-1-Rechengeschichten (2-spaltige Karten)
  const makeCompactRechengeschichte = (count) => ({
    id: 2,
    type: 'rechengeschichten',
    title: 'Rechengeschichten',
    instruction: 'Schreibe Rechnung und Antwort.',
    items: Array.from({ length: count }, (_, i) => ({
      prefix: `${String.fromCharCode(97 + i)})`,
      storyLines: ['Tim hat 4 Äpfel.', 'Er bekommt 3 Äpfel dazu.'],
      question: 'Wie viele Äpfel hat Tim?',
      icon: 'apples',
      num1: 4,
      num2: 3,
      operation: '+',
      result: 7,
      unit: 'Äpfel',
      answerSentence: 'Tim hat 7 Äpfel.',
    })),
  });

  const rg2 = estimateMathTaskHeight(makeCompactRechengeschichte(2));
  const rg4 = estimateMathTaskHeight(makeCompactRechengeschichte(4));
  const rg6 = estimateMathTaskHeight(makeCompactRechengeschichte(6));
  assert(rg4 > rg2 && rg6 > rg4, 'Kompakte Rechengeschichten müssen zeilenweise mit der Anzahl wachsen');
}

// 2. Große einzelne Aufgabenblöcke werden wiederholt an Teilaufgaben-Grenzen geteilt,
//    solutionItems bleibt strikt parallel zu items.
{
  const totalItems = 8;
  const bigSachaufgaben = {
    id: 1,
    type: 'sachaufgaben_k4',
    title: 'Sachaufgaben im Alltag',
    instruction: 'Notiere Rechnung und Antwortsatz.',
    items: Array.from({ length: totalItems }, (_, i) => ({
      text: `Sachaufgabe #${i + 1}: Im Sportverein sind ${(i + 2) * 12} Kinder.`,
      question: `Frage #${i + 1}: Wie viele Kinder sind es?`,
    })),
    solutionItems: Array.from(
      { length: totalItems },
      (_, i) => `Lösung #${i + 1}: ${(i + 2) * 12} Kinder`
    ),
  };

  const pages = paginateMathTasks([bigSachaufgaben], { isTwoPageMode: false });
  assert.equal(pages.length, 3, '8 große Sachaufgaben müssen wiederholt in 3 Seiten (3 + 3 + 2) geteilt werden');

  const flattenedItems = [];
  const flattenedSolutions = [];

  pages.forEach((pageTasks, pageIdx) => {
    const budget = pageIdx === 0 ? MATH_PAGE1_BUDGET : MATH_SUBSEQUENT_BUDGET;
    const pageH = estimateMathPageHeight(pageTasks);
    assert(
      pageH <= budget,
      `Seite ${pageIdx + 1} überschreitet Budget: ${pageH} > ${budget}`
    );

    for (const t of pageTasks) {
      assert(Array.isArray(t.items) && t.items.length > 0, 'Jeder Abschnitt muss items enthalten');
      assert(Array.isArray(t.solutionItems), 'Jeder Abschnitt muss solutionItems behalten');
      assert.equal(
        t.items.length,
        t.solutionItems.length,
        `solutionItems muss auf Seite ${pageIdx + 1} exakt dieselbe Länge wie items haben`
      );
      flattenedItems.push(...t.items);
      flattenedSolutions.push(...t.solutionItems);
    }
  });

  assert.equal(flattenedItems.length, totalItems, 'Keine Teilaufgabe darf verloren gehen oder doppelt sein');
  assert.equal(flattenedSolutions.length, totalItems, 'Keine Lösung darf verloren gehen oder doppelt sein');
  flattenedItems.forEach((it, idx) => {
    assert(it.text.includes(`#${idx + 1}:`), `Reihenfolge der Teilaufgaben bei Index ${idx} verletzt`);
    assert(
      flattenedSolutions[idx].includes(`#${idx + 1}:`),
      `Parallelität von solutionItems bei Index ${idx} verletzt`
    );
  });
}

// 3. Spärlich gefüllte Seite 1 wird vor dem Seitenumbruch mit passenden Teilaufgaben aufgefüllt
{
  const shortTask = {
    id: 1,
    type: 'kopfrechnen',
    title: 'Kopfrechnen',
    instruction: 'Rechne im Kopf.',
    items: ['12 + 5 = ___', '18 - 6 = ___', '9 + 8 = ___'],
    solutionItems: ['12 + 5 = 17', '18 - 6 = 12', '9 + 8 = 17'],
  };
  const fourSachaufgaben = {
    id: 2,
    type: 'sachaufgaben',
    title: 'Sachaufgaben',
    instruction: 'Löse die Aufgaben.',
    items: Array.from({ length: 4 }, (_, i) => `Sachaufgabe ${i + 1}`),
    solutionItems: Array.from({ length: 4 }, (_, i) => `Antwort ${i + 1}`),
  };

  const pages = paginateMathTasks([shortTask, fourSachaufgaben], { isTwoPageMode: false });
  assert.equal(pages.length, 2, 'Kurze Aufgabe + 4 Sachaufgaben sollen auf 2 Seiten verteilt werden');
  assert.equal(pages[0].length, 2, 'Seite 1 soll neben der kurzen Aufgabe bereits die ersten Sachaufgaben aufnehmen');
  assert.equal(pages[0][1].items.length, 3, 'Seite 1 fasst 3 der 4 Sachaufgaben im Budget');
  assert.equal(pages[0][1].solutionItems.length, 3);
  assert.equal(pages[1].length, 1);
  assert.equal(pages[1][0].items.length, 1, 'Seite 2 erhält die verbleibende 4. Sachaufgabe');
  assert.equal(pages[1][0].solutionItems[0], 'Antwort 4');
}

// 4. Zweitseitenmodus halbiert eine bereits auf 1 Seite passende Aufgabe NICHT in zwei halbleere Seiten
{
  const compactTasks = [
    {
      id: 1,
      type: 'kopfrechnen',
      title: 'Kopfrechnen',
      instruction: 'Rechne aus.',
      items: ['3 + 4 = ___', '7 + 2 = ___', '9 - 5 = ___'],
      solutionItems: ['7', '9', '4'],
    },
    {
      id: 2,
      type: 'zahlenmauern',
      title: 'Zahlenmauern',
      instruction: 'Ergänze die fehlenden Steine.',
      items: ['[10 | 4, 6]', '[12 | 5, 7]', '[15 | 8, 7]'],
      solutionItems: ['10', '12', '15'],
    },
    {
      id: 3,
      type: 'rechendreiecke',
      title: 'Rechendreiecke',
      instruction: 'Berechne die Außenzahlen.',
      items: ['1, 2, 3', '2, 3, 4', '3, 4, 5'],
      solutionItems: ['3, 5, 4', '5, 7, 6', '7, 9, 8'],
    },
  ];

  const totalH = estimateMathPageHeight(compactTasks);
  assert(totalH < 500, `Kompaktes Blatt sollte deutlich unter 500px liegen (war ${totalH})`);

  const twoPageResult = paginateMathTasks(compactTasks, { isTwoPageMode: true });
  assert.equal(
    twoPageResult.length,
    1,
    'Ein kompaktes 1-Seiten-Blatt darf im Zweitseitenmodus nicht blind in 2 halbleere Seiten zerschnitten werden'
  );
}

// 5. Zusammenhängende Einzelgrafiken bleiben unteilbar, Fach-Guard schützt Deutsch
{
  assert.equal(
    isCompositeSingleMathTask({ id: 1, type: 'balkendiagramm_k3', title: 'Diagramm', instruction: '', items: [1, 2, 3] }),
    true
  );
  assert.equal(
    isMathWorksheet({ fach: 'Deutsch' }, []),
    false,
    'Deutsch-Arbeitsblätter dürfen nicht als Mathematik-Blatt behandelt werden'
  );
  assert.equal(
    isMathWorksheet({ fach: 'Mathematik' }, []),
    true
  );

  // SSR-Prüfung über ArbeitsblattPreview (Schüler- und Lösungsblatt)
  const worksheet = {
    titel: 'Mathe-Paginierungstest',
    tasks: [
      {
        id: 1,
        type: 'sachaufgaben_k4',
        title: 'Mehrschrittige Sachaufgaben',
        instruction: 'Löse sorgfältig.',
        items: Array.from({ length: 6 }, (_, i) => ({
          text: `Im Bus sitzen ${10 + i} Kinder. An der Haltestelle steigen 4 Kinder ein.`,
          question: 'Wie viele Kinder sind jetzt im Bus?',
          calculation: `${10 + i} + 4 = ${14 + i}`,
          answerText: `Es sind ${14 + i} Kinder im Bus.`,
        })),
        solutionItems: Array.from(
          { length: 6 },
          (_, i) => `Rechnung: ${10 + i} + 4 = ${14 + i} | Antwort: Es sind ${14 + i} Kinder im Bus.`
        ),
      },
    ],
  };

  const studentHtml = renderPreview(
    worksheet,
    { fach: 'Mathematik', klasse: '4', seitenumfang: '2 Seiten (Ausführlich)' },
    false
  );
  const solutionHtml = renderPreview(
    worksheet,
    { fach: 'Mathematik', klasse: '4', seitenumfang: '2 Seiten (Ausführlich)' },
    true
  );

  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(studentHtml), 'Schülerblatt frei von Artefakten');
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(solutionHtml), 'Lösungsblatt frei von Artefakten');
  assert(studentHtml.includes('Seite 1 von 2') && studentHtml.includes('Seite 2 von 2'), '6 Sachaufgaben verteilen sich sauber auf 2 Seiten');
  assert(solutionHtml.includes('Es sind 19 Kinder im Bus.'), 'Letzte Lösung auf Seite 2 ist vollständig vorhanden');

  // Scope-Regression: Mathematik erhält Scope-Markierung und kompakte Print-Klassen an der Fußzeile
  assert(
    studentHtml.includes('data-math-sheet="true"') && studentHtml.includes('is-math-sheet'),
    'Mathematik-Schülerblatt muss Scope-Markierung an der Print-Area besitzen'
  );
  assert(
    studentHtml.includes('print:mt-2 print:pt-1.5'),
    'Mathematik-Schülerblatt muss kompakte print:mt-2 print:pt-1.5 Klassen an der Fußzeile besitzen'
  );
  assert(
    solutionHtml.includes('print:mt-2 print:pt-1.5'),
    'Mathematik-Lösungsblatt muss kompakte print:mt-2 print:pt-1.5 Klassen an der Fußzeile besitzen'
  );

  // Gegenprobe Deutsch: Keine Scope-Markierung, keine kompakten Overrides, Standardabstände mt-4 pt-2 bleiben
  const deutschWorksheet = {
    titel: 'Deutsch Lesetest',
    tasks: [
      {
        id: 1,
        type: 'lesetext',
        title: 'Lesetext',
        instruction: 'Lies die Sätze.',
        items: ['Der Frosch hüpft in den Teich.'],
        solutionItems: ['Der Frosch hüpft in den Teich.'],
      },
    ],
  };

  const deutschStudentHtml = renderPreview(
    deutschWorksheet,
    { fach: 'Deutsch', klasse: '2', seitenumfang: '1 Seite (Standard)' },
    false
  );
  const deutschSolutionHtml = renderPreview(
    deutschWorksheet,
    { fach: 'Deutsch', klasse: '2', seitenumfang: '1 Seite (Standard)' },
    true
  );

  assert(
    !/data-math-sheet="true"/.test(deutschStudentHtml.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '')) &&
      !/class="[^"]*\b(?:is-math-sheet|math-scope)\b/.test(deutschStudentHtml),
    'Deutsch-Schülerblatt darf keine Mathematik-Scope-Markierung tragen'
  );
  assert(
    !/data-math-sheet="true"/.test(deutschSolutionHtml.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '')) &&
      !/class="[^"]*\b(?:is-math-sheet|math-scope)\b/.test(deutschSolutionHtml),
    'Deutsch-Lösungsblatt darf keine Mathematik-Scope-Markierung tragen'
  );
  assert(
    !deutschStudentHtml.includes('print:mt-2') && !deutschStudentHtml.includes('print:pt-1.5'),
    'Deutsch-Schülerblatt darf keine kompakten print:mt-2/print:pt-1.5 Klassen erhalten'
  );
  assert(
    !deutschSolutionHtml.includes('print:mt-2') && !deutschSolutionHtml.includes('print:pt-1.5'),
    'Deutsch-Lösungsblatt darf keine kompakten print:mt-2/print:pt-1.5 Klassen erhalten'
  );
  assert(
    deutschStudentHtml.includes('arbeitsblatt-footer') &&
      deutschStudentHtml.includes('mt-4') &&
      deutschStudentHtml.includes('pt-2'),
    'Deutsch-Schülerblatt behält unverändert die arbeitsblatt-footer-Klasse und Abstände mt-4 pt-2'
  );
  assert(
    deutschSolutionHtml.includes('arbeitsblatt-footer') &&
      deutschSolutionHtml.includes('mt-4') &&
      deutschSolutionHtml.includes('pt-2'),
    'Deutsch-Lösungsblatt behält unverändert die arbeitsblatt-footer-Klasse und Abstände mt-4 pt-2'
  );
}

// 6. Klasse 2 Kleines 1x1 (M2-04): 6 Aufgaben pro gewähltem Typ paginieren sauber auf mehrere Seiten
{
  const { generateUniversalMathArbeitsblatt } = require('../lib/generators/mathe/universalMathGenerator.ts');
  const m204Data = generateUniversalMathArbeitsblatt({
    grade: 2,
    thema: 'k2_einmaleins_kern',
    selectedTaskTypes: [
      'einmaleins_punktefeld',
      'einmaleins',
      'einmaleins_kernaufgaben',
      'einmaleins_tauschaufgaben',
    ],
    tasksPerLevel: 6,
  });

  assert.deepEqual(
    m204Data.tasks.map((t) => t.type),
    [
      'einmaleins_punktefeld',
      'einmaleins',
      'einmaleins_kernaufgaben',
      'einmaleins_tauschaufgaben',
    ],
    'Alle 4 gewählten 1x1-Typen müssen ohne Typkollision erhalten bleiben'
  );

  const m204Pages = paginateMathTasks(m204Data.tasks, { isTwoPageMode: false });
  assert(
    m204Pages.length >= 2,
    `4 Blöcke à 6 Aufgaben in k2_einmaleins_kern müssen auf mindestens 2 Seiten aufgeteilt werden (war ${m204Pages.length})`
  );

  let totalPaginatedItems = 0;
  let totalPaginatedSolutions = 0;
  for (const page of m204Pages) {
    for (const task of page) {
      totalPaginatedItems += task.items.length;
      totalPaginatedSolutions += task.solutionItems.length;
      assert.equal(task.items.length, task.solutionItems.length);
    }
  }
  assert.equal(totalPaginatedItems, 24, 'Alle 24 Teilaufgaben müssen über die Seiten erhalten bleiben');
  assert.equal(totalPaginatedSolutions, 24, 'Alle 24 Lösungen müssen parallel erhalten bleiben');

  const m204StudentHtml = renderPreview(
    m204Data,
    { fach: 'Mathematik', klasse: '2', seitenumfang: '1 Seite (Standard)' },
    false
  );
  const m204SolutionHtml = renderPreview(
    m204Data,
    { fach: 'Mathematik', klasse: '2', seitenumfang: '1 Seite (Standard)' },
    true
  );

  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(m204StudentHtml), 'M2-04 Schülerblatt frei von Artefakten');
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(m204SolutionHtml), 'M2-04 Lösungsblatt frei von Artefakten');
  assert(
    m204StudentHtml.includes('Seite 1 von 2') && m204StudentHtml.includes('Seite 2 von 2'),
    'M2-04 Schülerblatt muss explizite Seiten 1 und 2 mit korrekter Fußzeile rendern'
  );
  const nameHeaderCount = (m204StudentHtml.match(/Name:/g) || []).length;
  assert(nameHeaderCount >= 2, `Jede Schülerseite braucht den wiederholten Kopf mit Name/Datum/Klasse (gefunden: ${nameHeaderCount})`);
  assert(!m204StudentHtml.includes('Umkehr 1:'), 'M2-04 darf keine ungefragten Divisionsaufgaben (Umkehr 1) rendern');
}

// 7. Klasse 2 Orientierung im Hunderterraum & Stellenwerte (Z/E): 3 bzw. 6 Aufgaben pro Typ
{
  const { generateUniversalMathArbeitsblatt } = require('../lib/generators/mathe/universalMathGenerator.ts');

  // Fall A: 3 Teilaufgaben je Typ (Review-Fall: Hundertertafel, Hunderterfeld, Zehnerstangen, Stellenwert Z/E, Nachbarzahlen)
  const m2Stellen3 = generateUniversalMathArbeitsblatt({
    grade: 2,
    thema: 'k2_zr100_orientierung',
    selectedTaskTypes: [
      'hundertertafel',
      'hunderterfeld_punkte',
      'zehnerstangen_einer',
      'stellenwert_ze',
      'nachbarzahlen_k2',
    ],
    tasksPerLevel: 3,
  });

  assert.deepEqual(
    m2Stellen3.tasks.map((t) => t.type),
    [
      'hundertertafel',
      'hunderterfeld_punkte',
      'zehnerstangen_einer',
      'stellenwert_ze',
      'nachbarzahlen_k2',
    ],
    'Alle 5 Stellenwert-/Orientierungstypen müssen erhalten bleiben'
  );

  // Nachvollziehbare, kalibrierte Höhenschätzung:
  // - Hunderterfeld- und Stellenwertkarten mit 10 Punktreihen und 2 Gleichungszeilen benötigen > 500px für 3 Karten (2 Zeilen à 275px + Header)
  const hHunderterfeld3 = estimateMathTaskHeight(m2Stellen3.tasks[1]);
  const hStellenwert3 = estimateMathTaskHeight(m2Stellen3.tasks[3]);
  const hZehnerstangen3 = estimateMathTaskHeight(m2Stellen3.tasks[2]);

  assert(
    hHunderterfeld3 > 500,
    `Hunderterfeld mit 3 Aufgaben muss 2 Rasterzeilen à 275px realistisch abbilden (war ${hHunderterfeld3})`
  );
  assert(
    hStellenwert3 > 500,
    `Stellenwert Z/E mit 3 Aufgaben muss 2 Rasterzeilen à 275px realistisch abbilden (war ${hStellenwert3})`
  );
  assert(
    hZehnerstangen3 > 180,
    `Zehnerstangen & Einerwürfel mit 3 Aufgaben darf nicht in den zu niedrigen Fallback fallen (war ${hZehnerstangen3})`
  );

  const pages3 = paginateMathTasks(m2Stellen3.tasks, { isTwoPageMode: false });
  assert.equal(
    pages3.length,
    3,
    `3 Aufgaben je Typ müssen exakt 3 logische Seiten füllen, ohne dass Seite 2 überläuft (war ${pages3.length})`
  );

  let totalItems3 = 0;
  let totalSolutions3 = 0;
  pages3.forEach((pageTasks, pageIdx) => {
    const budget = pageIdx === 0 ? MATH_PAGE1_BUDGET : MATH_SUBSEQUENT_BUDGET;
    const pageH = estimateMathPageHeight(pageTasks);
    assert(
      pageH <= budget,
      `Seite ${pageIdx + 1} überschreitet Budget: ${pageH} > ${budget}`
    );

    for (const t of pageTasks) {
      assert(Array.isArray(t.items) && t.items.length > 0, 'Jeder Abschnitt muss items enthalten');
      assert(Array.isArray(t.solutionItems), 'Jeder Abschnitt muss solutionItems enthalten');
      assert.equal(
        t.items.length,
        t.solutionItems.length,
        `solutionItems muss auf Seite ${pageIdx + 1} exakt parallel zu items sein`
      );
      totalItems3 += t.items.length;
      totalSolutions3 += t.solutionItems.length;
    }
  });

  assert.equal(totalItems3, 15, 'Alle 15 Teilaufgaben (3 * 5) müssen erhalten bleiben');
  assert.equal(totalSolutions3, 15, 'Alle 15 Lösungen müssen parallel erhalten bleiben');

  const studentHtml3 = renderPreview(
    m2Stellen3,
    { fach: 'Mathematik', klasse: '2', seitenumfang: '1 Seite (Standard)' },
    false
  );
  const solutionHtml3 = renderPreview(
    m2Stellen3,
    { fach: 'Mathematik', klasse: '2', seitenumfang: '1 Seite (Standard)' },
    true
  );

  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(studentHtml3), 'Schülerblatt frei von Artefakten');
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(solutionHtml3), 'Lösungsblatt frei von Artefakten');
  assert(
    studentHtml3.includes('Seite 1 von 3') &&
      studentHtml3.includes('Seite 2 von 3') &&
      studentHtml3.includes('Seite 3 von 3'),
    'Schülerblatt muss konsistente Fußzeilen für alle 3 Seiten rendern'
  );
  assert(
    solutionHtml3.includes('Seite 1 von 3') &&
      solutionHtml3.includes('Seite 2 von 3') &&
      solutionHtml3.includes('Seite 3 von 3'),
    'Lösungsblatt muss konsistente Fußzeilen für alle 3 Seiten rendern'
  );
  const headerCount3 = (studentHtml3.match(/Name:/g) || []).length;
  assert(headerCount3 >= 3, `Jede der 3 Seiten braucht den Namenskopf (gefunden: ${headerCount3})`);

  const studentFooterCount3 = (studentHtml3.match(/class="arbeitsblatt-footer\s/g) || []).length;
  const solutionFooterCount3 = (solutionHtml3.match(/class="arbeitsblatt-footer\s/g) || []).length;
  assert.equal(studentFooterCount3, 3, 'Schülerblatt muss auf allen 3 Seiten die dedizierte arbeitsblatt-footer-Klasse rendern');
  assert.equal(solutionFooterCount3, 3, 'Lösungsblatt muss auf allen 3 Seiten die dedizierte arbeitsblatt-footer-Klasse rendern');

  const page3Height = estimateMathPageHeight(pages3[2]);
  assert(
    MATH_SUBSEQUENT_BUDGET - page3Height >= 24,
    `Seite 3 muss zusätzlich zum bereits reservierten Kopf-/Fußbereich mindestens 24px unter dem Inhaltsbudget bleiben (war ${MATH_SUBSEQUENT_BUDGET - page3Height}px)`
  );

  // Fall B: 6 Teilaufgaben je Typ (Volle Auslastung / Mehrseiten-Verteilung)
  const m2Stellen6 = generateUniversalMathArbeitsblatt({
    grade: 2,
    thema: 'k2_zr100_orientierung',
    selectedTaskTypes: [
      'hundertertafel',
      'hunderterfeld_punkte',
      'zehnerstangen_einer',
      'stellenwert_ze',
      'nachbarzahlen_k2',
    ],
    tasksPerLevel: 6,
  });

  assert.equal(m2Stellen6.tasks.length, 5);

  const pages6 = paginateMathTasks(m2Stellen6.tasks, { isTwoPageMode: false });
  assert(
    pages6.length >= 4,
    `6 Aufgaben je Typ müssen auf mindestens 4 Seiten aufgeteilt werden (war ${pages6.length})`
  );

  let totalItems6 = 0;
  let totalSolutions6 = 0;
  pages6.forEach((pageTasks, pageIdx) => {
    const budget = pageIdx === 0 ? MATH_PAGE1_BUDGET : MATH_SUBSEQUENT_BUDGET;
    const pageH = estimateMathPageHeight(pageTasks);
    assert(
      pageH <= budget,
      `Seite ${pageIdx + 1} bei count=6 überschreitet Budget: ${pageH} > ${budget}`
    );

    for (const t of pageTasks) {
      assert(Array.isArray(t.items) && t.items.length > 0);
      assert(Array.isArray(t.solutionItems));
      assert.equal(t.items.length, t.solutionItems.length);
      totalItems6 += t.items.length;
      totalSolutions6 += t.solutionItems.length;
    }
  });

  assert.equal(totalItems6, 30, 'Alle 30 Teilaufgaben (6 * 5) müssen erhalten bleiben');
  assert.equal(totalSolutions6, 30, 'Alle 30 Lösungen müssen parallel erhalten bleiben');

  const studentHtml6 = renderPreview(
    m2Stellen6,
    { fach: 'Mathematik', klasse: '2', seitenumfang: '1 Seite (Standard)' },
    false
  );
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(studentHtml6));
  const headerCount6 = (studentHtml6.match(/Name:/g) || []).length;
  assert(headerCount6 >= pages6.length, 'Jede Seite bei count=6 braucht den Namenskopf');
}

// 8. Regression: generateHundertertafelTask liefert für count=1, 3, 4, 6, 10 exakt die gewünschte Anzahl
//    mit parallelen solutionItems und unabhängig validierten Zahlenbeziehungen
{
  const { generateHundertertafelTask } = require('../lib/generators/mathe/klasse2Generator.ts');

  const testCounts = [1, 3, 4, 6, 10];
  for (const requestedCount of testCounts) {
    const task = generateHundertertafelTask(requestedCount);

    assert.equal(task.type, 'hundertertafel');
    assert.equal(
      task.items.length,
      requestedCount,
      `generateHundertertafelTask(${requestedCount}) muss exakt ${requestedCount} items liefern (war ${task.items.length})`
    );
    assert.equal(
      task.solutionItems.length,
      requestedCount,
      `generateHundertertafelTask(${requestedCount}) muss exakt ${requestedCount} solutionItems liefern (war ${task.solutionItems.length})`
    );

    const crossCenters = [];

    task.items.forEach((item, idx) => {
      const sol = task.solutionItems[idx];
      const expectedPrefix = `${String.fromCharCode(97 + idx)})`;
      assert.equal(
        item.prefix,
        expectedPrefix,
        `Prefix bei Index ${idx} muss '${expectedPrefix}' sein (war '${item.prefix}')`
      );
      assert(
        sol.startsWith(expectedPrefix),
        `Lösung bei Index ${idx} muss mit '${expectedPrefix}' beginnen (war '${sol}')`
      );

      if (item.type === 'kreuz') {
        crossCenters.push(item.center);
        assert(
          item.center >= 12 && item.center <= 89,
          `Kreuz-Mittelpunkt ${item.center} muss im sicheren Bereich 12..89 liegen`
        );
        assert.equal(item.top, item.center - 10, 'Oben muss center - 10 sein');
        assert.equal(item.bottom, item.center + 10, 'Unten muss center + 10 sein');
        assert.equal(item.left, item.center - 1, 'Links muss center - 1 sein');
        assert.equal(item.right, item.center + 1, 'Rechts muss center + 1 sein');
        assert.equal(item.zehner, Math.floor(item.center / 10), 'Zehner = floor(center / 10)');
        assert.equal(item.einer, item.center % 10, 'Einer = center % 10');
        assert(item.top >= 1 && item.bottom <= 100, 'Kreuz darf Zahlenraum 1..100 nicht verlassen');
        assert(
          sol.includes(`Oben: ${item.top}`) &&
            sol.includes(`Unten: ${item.bottom}`) &&
            sol.includes(`Links: ${item.left}`) &&
            sol.includes(`Rechts: ${item.right}`) &&
            sol.includes(`${item.zehner}Z + ${item.einer}E`),
          `Lösungsstring für Kreuz unvollständig oder fehlerhaft: ${sol}`
        );
      } else if (item.type === 'raetsel') {
        assert(item.zehner >= 2 && item.zehner <= 8, 'Zahlenrätsel Zehner im Bereich 2..8');
        assert(item.einer >= 1 && item.einer <= 9, 'Zahlenrätsel Einer im Bereich 1..9');
        assert.equal(item.solution, item.zehner * 10 + item.einer, 'Lösung = Z*10 + E');
        assert(
          sol.includes(`${item.solution}`) && sol.includes(`${item.zehner}Z + ${item.einer}E`),
          `Lösungsstring für Rätsel unvollständig: ${sol}`
        );
      } else if (item.type === 'nachbarzehner') {
        assert(item.num >= 10 && item.num <= 99, 'Nachbarzehner-Ausgangszahl im ZR 100');
        assert.equal(item.lowerZehner, Math.floor(item.num / 10) * 10, 'Vorgängerzehner');
        assert.equal(item.upperZehner, item.lowerZehner + 10, 'Nachfolgerzehner');
        assert(
          item.lowerZehner < item.num && item.num < item.upperZehner,
          `Nachbarzehner-Ordnung verletzt: ${item.lowerZehner} < ${item.num} < ${item.upperZehner}`
        );
        assert(
          sol.includes(`${item.num}`) &&
            sol.includes(`${item.lowerZehner}`) &&
            sol.includes(`${item.upperZehner}`),
          `Lösungsstring für Nachbarzehner unvollständig: ${sol}`
        );
      } else {
        assert.fail(`Unerwarteter Aufgabentyp in Hundertertafel: ${item.type}`);
      }
    });

    // Keine Doppelungen bei Kreuzmittelpunkten im selben Aufgabensatz
    const uniqueCrossCenters = new Set(crossCenters);
    assert.equal(
      uniqueCrossCenters.size,
      crossCenters.length,
      `Kreuz-Mittelpunkte dürfen sich nicht wiederholen (gefunden: ${crossCenters.join(', ')})`
    );

    // Bisherige erste 4 Formen bei count >= 4 beibehalten
    if (requestedCount >= 4) {
      assert.equal(task.items[0].type, 'kreuz');
      assert.equal(task.items[1].type, 'raetsel');
      assert.equal(task.items[2].type, 'kreuz');
      assert.equal(task.items[3].type, 'nachbarzehner');
    }
  }
}

// 9. Klasse 1 Zahlzerlegung & Verliebte Zahlen (k1_zr10_zerlegung):
//    6 Aufgabentypen (schuettelboxen, rechenhaeuser, rechendreiecke, zahlenmauern, zwanzigerfeld, kopfrechnen)
//    mit count=3 und count=6.
{
  const { generateUniversalMathArbeitsblatt } = require('../lib/generators/mathe/universalMathGenerator.ts');

  const selectedTypes = [
    'schuettelboxen',
    'rechenhaeuser',
    'rechendreiecke',
    'zahlenmauern',
    'zwanzigerfeld',
    'kopfrechnen',
  ];

  // Fall A: count = 3 (Review-Fall mit 6 Typen à 3 Aufgaben)
  const m1Zerlegung3 = generateUniversalMathArbeitsblatt({
    grade: 1,
    thema: 'k1_zr10_zerlegung',
    selectedTaskTypes: selectedTypes,
    tasksPerLevel: 3,
  });

  assert.deepEqual(
    m1Zerlegung3.tasks.map((t) => t.type),
    selectedTypes,
    'Alle 6 Zahlzerlegungstypen müssen ohne Typkollision in gewählter Reihenfolge erhalten bleiben'
  );

  // Validiere die kalibrierten Höhenprofile:
  // - Rechendreiecke mit 175-Zeichen-Anweisung und 122px SVG-Karten muss > 200px sein
  // - Rechenhäuser mit 4 Stockwerken muss > 165px sein
  // - Schüttelboxen mit 3 Aufgaben muss > 145px sein
  // - Zahlenmauern mit 3 Aufgaben muss > 135px sein
  // - Gesamthöhe aller 6 Aufgabenblöcke inklusive Abständen überschreitet das Seite-1-Budget (900px),
  //   sodass eine 1-seitige Stauchung mit nachfolgendem Fußzeilen-Überlauf physikalisch ausgeschlossen ist.
  const hSchuettelbox = estimateMathTaskHeight(m1Zerlegung3.tasks[0]);
  const hRechenhaus = estimateMathTaskHeight(m1Zerlegung3.tasks[1]);
  const hRechendreieck = estimateMathTaskHeight(m1Zerlegung3.tasks[2]);
  const hZahlenmauer = estimateMathTaskHeight(m1Zerlegung3.tasks[3]);
  const totalH3 = estimateMathPageHeight(m1Zerlegung3.tasks);

  assert(
    hRechendreieck > 200,
    `Rechendreieck mit 175-Zeichen-Anweisung und 122px-Karten muss realistisch geschätzt werden (war ${hRechendreieck})`
  );
  assert(
    hRechenhaus > 165,
    `Rechenhaus mit 4 Stockwerken muss realistisch hoch geschätzt werden (war ${hRechenhaus})`
  );
  assert(
    hSchuettelbox > 145,
    `Schüttelbox mit 3 Aufgaben muss > 145px liegen (war ${hSchuettelbox})`
  );
  assert(
    hZahlenmauer > 135,
    `Zahlenmauer mit 3 Aufgaben muss > 135px liegen (war ${hZahlenmauer})`
  );
  assert(
    totalH3 > MATH_PAGE1_BUDGET,
    `Gesamthöhe aller 6 Aufgabenblöcke (${totalH3}px) muss das Seite-1-Budget (${MATH_PAGE1_BUDGET}px) überschreiten`
  );

  const pages3 = paginateMathTasks(m1Zerlegung3.tasks, { isTwoPageMode: false });
  assert(
    pages3.length >= 2,
    `6 Typen à 3 Aufgaben müssen auf mindestens 2 Seiten verteilt werden (war ${pages3.length})`
  );
  assert.equal(
    pages3.length,
    2,
    `6 Typen à 3 Aufgaben müssen sich optimal auf genau 2 logische Seiten verteilen (war ${pages3.length})`
  );

  let totalItems3 = 0;
  let totalSolutions3 = 0;
  pages3.forEach((pageTasks, pageIdx) => {
    const budget = pageIdx === 0 ? MATH_PAGE1_BUDGET : MATH_SUBSEQUENT_BUDGET;
    const pageH = estimateMathPageHeight(pageTasks);
    assert(
      pageH <= budget,
      `Seite ${pageIdx + 1} bei count=3 überschreitet Budget: ${pageH} > ${budget}`
    );

    for (const t of pageTasks) {
      assert(Array.isArray(t.items) && t.items.length > 0, 'Jeder Block muss items enthalten');
      assert(Array.isArray(t.solutionItems), 'Jeder Block muss solutionItems enthalten');
      assert.equal(
        t.items.length,
        t.solutionItems.length,
        `solutionItems muss auf Seite ${pageIdx + 1} exakt parallel zu items sein`
      );
      totalItems3 += t.items.length;
      totalSolutions3 += t.solutionItems.length;
    }
  });

  assert.equal(totalItems3, 18, 'Alle 18 Teilaufgaben (6 Typen * 3) müssen vollständig erhalten bleiben');
  assert.equal(totalSolutions3, 18, 'Alle 18 Lösungen müssen parallel erhalten bleiben');

  function assertConcreteZerlegungIntegrity(originalTasks, paginatedPages, label) {
    const reassembledById = new Map();
    let prevTaskId = 0;

    paginatedPages.forEach((pageTasks, pageIdx) => {
      assert(pageTasks.length > 0, `${label}: Seite ${pageIdx + 1} darf nicht leer sein`);
      for (const slice of pageTasks) {
        assert(
          slice.id >= prevTaskId,
          `${label}: Aufgabenreihenfolge verletzt auf Seite ${pageIdx + 1} (${slice.id} < ${prevTaskId})`
        );
        const isCont = reassembledById.has(slice.id);
        if (isCont) {
          assert.equal(
            slice.id,
            prevTaskId,
            `${label}: Geteilter Aufgabenblock #${slice.id} muss unmittelbar auf der Folgeseite fortgesetzt werden`
          );
          assert(
            /\(Fortsetzung\)$/i.test(slice.title || ''),
            `${label}: Fortsetzungsblock auf Seite ${pageIdx + 1} benötigt "(Fortsetzung)" im Abschnittstitel (war "${slice.title}")`
          );
        } else {
          assert(
            !/\(Fortsetzung\)$/i.test(slice.title || ''),
            `${label}: Erster Teilabschnitt von Block #${slice.id} darf kein "(Fortsetzung)" tragen`
          );
          reassembledById.set(slice.id, {
            type: slice.type,
            items: [],
            solutionItems: [],
          });
        }
        prevTaskId = slice.id;
        const entry = reassembledById.get(slice.id);
        entry.items.push(...slice.items);
        entry.solutionItems.push(...slice.solutionItems);
      }
    });

    assert.equal(reassembledById.size, originalTasks.length, `${label}: Anzahl der Aufgabenblöcke muss erhalten bleiben`);

    for (const orig of originalTasks) {
      const reassembled = reassembledById.get(orig.id);
      assert(reassembled, `${label}: Aufgabenblock #${orig.id} (${orig.type}) fehlt`);
      assert.deepEqual(
        reassembled.items,
        orig.items,
        `${label}: Konkrete items von ${orig.type} müssen in exakter Reihenfolge erhalten bleiben`
      );
      assert.deepEqual(
        reassembled.solutionItems,
        orig.solutionItems,
        `${label}: Konkrete solutionItems von ${orig.type} müssen exakt parallel zu items erhalten bleiben`
      );

      reassembled.items.forEach((item, idx) => {
        const sol = String(reassembled.solutionItems[idx] || '');
        const expectedPrefix = `${String.fromCharCode(97 + idx)})`;
        assert(
          sol.startsWith(expectedPrefix),
          `${label}: Lösung ${orig.type}[${idx}] muss mit "${expectedPrefix}" beginnen (war "${sol}")`
        );

        if (orig.type === 'schuettelboxen') {
          assert.equal(item.prefix, expectedPrefix);
          assert.equal(item.leftCount + item.rightCount, item.total);
          assert(item.total >= 5 && item.total <= 10);
          assert(sol.includes(`${item.leftCount} + ${item.rightCount} = ${item.total}`));
        } else if (orig.type === 'rechenhaeuser') {
          assert.equal(item.prefix, expectedPrefix);
          assert(item.roof >= 3 && item.roof <= 10);
          assert(Array.isArray(item.floors) && item.floors.length >= 3);
          for (const fl of item.floors) {
            assert.equal(fl.left + fl.right, item.roof);
            assert(sol.includes(`[${fl.left} | ${fl.right}]`));
          }
        } else if (orig.type === 'rechendreiecke') {
          assert.equal(item.prefix, expectedPrefix);
          const [a, b, c] = item.solutions.inner;
          const [ab, bc, ca] = item.solutions.outer;
          assert.equal(a + b, ab);
          assert.equal(b + c, bc);
          assert.equal(c + a, ca);
        } else if (orig.type === 'zahlenmauern') {
          assert.equal(item.prefix, expectedPrefix);
          const [base, mid, top] = item.solutions;
          assert.equal(base[0] + base[1], mid[0]);
          assert.equal(base[1] + base[2], mid[1]);
          assert.equal(mid[0] + mid[1], top[0]);
        } else if (orig.type === 'zwanzigerfeld') {
          assert.equal(item.prefix, expectedPrefix);
          assert.equal(item.num1 + item.num2, item.result);
          assert(item.result <= 10);
          assert(sol.includes(`${item.num1} + ${item.num2} = ${item.result}`));
        } else if (orig.type === 'kopfrechnen') {
          assert(typeof item === 'string' && item.startsWith(expectedPrefix));
        }
      });
    }
  }

  assertConcreteZerlegungIntegrity(m1Zerlegung3.tasks, pages3, 'K1-Zerlegung-count3');
  assert.deepEqual(
    pages3.map((p) => p.map((t) => t.type)),
    [
      ['schuettelboxen', 'rechenhaeuser', 'rechendreiecke'],
      ['zahlenmauern', 'zwanzigerfeld', 'kopfrechnen'],
    ],
    'K1 count=3 verteilt die 6 einzeiligen Blöcke geordnet 3+3 auf 2 Seiten'
  );

  const studentHtml3 = renderPreview(
    m1Zerlegung3,
    { fach: 'Mathematik', klasse: '1', seitenumfang: '1 Seite (Standard)' },
    false
  );
  const solutionHtml3 = renderPreview(
    m1Zerlegung3,
    { fach: 'Mathematik', klasse: '1', seitenumfang: '1 Seite (Standard)' },
    true
  );

  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(studentHtml3), 'Schülerblatt frei von Artefakten');
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(solutionHtml3), 'Lösungsblatt frei von Artefakten');
  assert(
    studentHtml3.includes('Seite 1 von 2') && studentHtml3.includes('Seite 2 von 2'),
    'Schülerblatt muss explizite Fußzeilen "Seite 1 von 2" und "Seite 2 von 2" rendern'
  );
  assert(
    solutionHtml3.includes('Seite 1 von 2') && solutionHtml3.includes('Seite 2 von 2'),
    'Lösungsblatt muss explizite Fußzeilen "Seite 1 von 2" und "Seite 2 von 2" rendern'
  );

  const headerCount3 = (studentHtml3.match(/Name:/g) || []).length;
  assert(headerCount3 >= 2, `Jede der 2 Seiten braucht den Namenskopf (gefunden: ${headerCount3})`);

  const studentFooterCount3 = (studentHtml3.match(/class="arbeitsblatt-footer\s/g) || []).length;
  const solutionFooterCount3 = (solutionHtml3.match(/class="arbeitsblatt-footer\s/g) || []).length;
  assert.equal(studentFooterCount3, 2, 'Schülerblatt muss auf beiden Seiten die arbeitsblatt-footer-Klasse rendern');
  assert.equal(solutionFooterCount3, 2, 'Lösungsblatt muss auf beiden Seiten die arbeitsblatt-footer-Klasse rendern');

  // Fall B: count = 6 (Vollauslastung: 6 Typen à 6 Aufgaben = 36 Teilaufgaben)
  const m1Zerlegung6 = generateUniversalMathArbeitsblatt({
    grade: 1,
    thema: 'k1_zr10_zerlegung',
    selectedTaskTypes: selectedTypes,
    tasksPerLevel: 6,
  });

  assert.equal(m1Zerlegung6.tasks.length, 6);

  const pages6 = paginateMathTasks(m1Zerlegung6.tasks, { isTwoPageMode: false });
  assert(
    pages6.length <= 3,
    `6 Aufgaben je Typ (alle 6 Zerlegungstypen) verteilen sich effizient auf maximal 3 Seiten (war ${pages6.length})`
  );

  let totalItems6 = 0;
  let totalSolutions6 = 0;
  pages6.forEach((pageTasks, pageIdx) => {
    const budget = pageIdx === 0 ? MATH_PAGE1_BUDGET : MATH_SUBSEQUENT_BUDGET;
    const pageH = estimateMathPageHeight(pageTasks);
    assert(
      pageH <= budget,
      `Seite ${pageIdx + 1} bei count=6 überschreitet Budget: ${pageH} > ${budget}`
    );

    for (const t of pageTasks) {
      assert(Array.isArray(t.items) && t.items.length > 0);
      assert(Array.isArray(t.solutionItems));
      assert.equal(t.items.length, t.solutionItems.length);
      totalItems6 += t.items.length;
      totalSolutions6 += t.solutionItems.length;
    }
  });

  assert.equal(totalItems6, 36, 'Alle 36 Teilaufgaben (6 * 6) müssen erhalten bleiben');
  assert.equal(totalSolutions6, 36, 'Alle 36 Lösungen müssen parallel erhalten bleiben');
  assertConcreteZerlegungIntegrity(m1Zerlegung6.tasks, pages6, 'K1-Zerlegung-count6');

  const studentHtml6 = renderPreview(
    m1Zerlegung6,
    { fach: 'Mathematik', klasse: '1', seitenumfang: '1 Seite (Standard)' },
    false
  );
  const solutionHtml6 = renderPreview(
    m1Zerlegung6,
    { fach: 'Mathematik', klasse: '1', seitenumfang: '1 Seite (Standard)' },
    true
  );
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(studentHtml6));
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(solutionHtml6));
  for (let pNum = 1; pNum <= pages6.length; pNum++) {
    assert(
      studentHtml6.includes(`Seite ${pNum} von ${pages6.length}`),
      `Schülerblatt bei count=6 muss Seitenfußzeile Seite ${pNum} von ${pages6.length} rendern`
    );
  }
  const headerCount6 = (studentHtml6.match(/Name:/g) || []).length;
  assert(headerCount6 >= pages6.length, 'Jede Seite bei count=6 braucht den Namenskopf');

  // Fall C: Standardtypen (erste 3 Typen je 6 Aufgaben: schuettelboxen, rechenhaeuser, rechendreiecke)
  const m1ZerlegungDefault = generateUniversalMathArbeitsblatt({
    grade: 1,
    thema: 'k1_zr10_zerlegung',
    selectedTaskTypes: ['schuettelboxen', 'rechenhaeuser', 'rechendreiecke'],
    tasksPerLevel: 6,
  });

  const pagesDefault = paginateMathTasks(m1ZerlegungDefault.tasks, { isTwoPageMode: false });
  assert.equal(pagesDefault.length, 2, 'Standard-Zerlegungsblatt (3 Typen à 6) nutzt 2 Seiten');
  assertConcreteZerlegungIntegrity(m1ZerlegungDefault.tasks, pagesDefault, 'K1-Zerlegung-default');

  // Seite 2 darf nicht nur die Rechendreiecke allein enthalten, während Seite 1 doppelt so voll ist:
  assert(
    pagesDefault[1].length >= 2 && pagesDefault[1][0].type === 'rechenhaeuser',
    'Seite 2 beim Standard-Zerlegungsblatt übernimmt zeilenbündig die zweite Zeile der Rechenhäuser mit "(Fortsetzung)"'
  );
  assert.equal(pagesDefault[0][1].items.length, 3, 'Seite 1 behält die erste 3er-Zeile der Rechenhäuser');
  assert.equal(pagesDefault[1][0].items.length, 3, 'Seite 2 erhält die zweite 3er-Zeile der Rechenhäuser');

  const studentHtmlDefault = renderPreview(
    m1ZerlegungDefault,
    { fach: 'Mathematik', klasse: '1', seitenumfang: '1 Seite (Standard)' },
    false
  );
  assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(studentHtmlDefault));
  const sequentialPages = paginateMathTasks(m1ZerlegungDefault.tasks, { isTwoPageMode: false, fillPagesSequentially: true });
  const continuationTitles = sequentialPages.flat().filter(task => task.title.includes('(Fortsetzung)')).map(task => task.title);
  assert(continuationTitles.length > 0, 'The overflowing task requires an explicit continuation title');
  for (const title of continuationTitles) {
    assert(studentHtmlDefault.includes(title), `Sequential preview must render the actual continuation title: ${title}`);
  }
}

{
  const { generateEnglishDialogue } = require('../lib/generators/englisch/dialogueListening.ts');
  const { EnglishDialogueSection } = require('../components/englisch/EnglishSentencesReadingSection.tsx');
  const { reflowMathPagesFromMeasurements, verifyMathPaginationIntegrity } = require('../lib/mathWorksheetPagination.ts');
  const { toLocalRenderableTask } = require('../lib/generators/englisch/localTaskContract.ts');
  const dialogue = { ...generateEnglishDialogue({ grade: 4, topic: 'school', count: 4 }), id: 1 };
  const measurement = {
    taskId: '1', totalHeightPx: 700, headerHeightPx: 80, continuationHeaderHeightPx: 60,
    bodyHeightPx: 620, itemCount: 4, gridCols: 1,
    itemHeightsByPrefixPx: Object.fromEntries(dialogue.items.map(item => [item.id, 155])),
  };
  const pages = reflowMathPagesFromMeasurements([dialogue], { tasks: { 1: measurement } }, {
    page1Budget: 500, subsequentBudget: 500,
  });
  assert.ok(pages.length > 1, 'The dialogue must span multiple pages');
  assert.equal(verifyMathPaginationIntegrity([dialogue], pages).valid, true);
  for (const [task] of pages) {
    const renderableTask = toLocalRenderableTask(task);
    assert.deepEqual(renderableTask.dialogueWordBank ?? renderableTask.items[0].wordBank, dialogue.items[0].wordBank);
    const html = renderToStaticMarkup(React.createElement(EnglishDialogueSection, {
      task: renderableTask, colorMode: 'bw', showSolutions: false,
    }));
    assert.ok(html.includes('Word Bank:'), 'Every dialogue page needs the shared word bank');
    assert.ok(!html.includes('data-english-answer'), 'Student pages must keep the dialogue blanks');
  }
}

console.log('PASS: math_pagination.test.cjs');

// Real length-sheet proportions: keeping the discovery block whole must not
// leave one short item alone just because the preceding page is below 500px.
{
 const { reflowMathPagesFromMeasurements } = require('../lib/mathWorksheetPagination.ts')
 const tasks = [1,2,3].map(id => ({id,type:'laengen_komma_k3',title:'Längen',instruction:'Rechne.',items:['a','b','c'],solutionItems:['A','B','C']}))
 tasks.push({id:4,type:'laengen_entdecken_k3',title:'Längen untersuchen',instruction:'Rechne.',items:['a)','b)','c)'].map(prefix=>({prefix,level:'AB_I'})),solutionItems:['A','B','C']})
 const snapshot={tasks:Object.fromEntries([130,185,157,491].map((height,i)=>[String(i+1),{taskId:String(i+1),totalHeightPx:height,headerHeightPx:47,bodyHeightPx:height-47,itemCount:3,gridCols:1,...(i===3?{continuationHeaderHeightPx:24,itemHeightsByPrefixPx:{'a)':148,'b)':148,'c)':148}}:{})}]))}
 const pages=reflowMathPagesFromMeasurements(tasks,snapshot,{page1Budget:900,subsequentBudget:900,isTwoPageMode:true})
 assert.deepEqual(pages.map(p=>p.map(t=>t.id)),[[1,2,3],[4]])
 assert.deepEqual(pages[1][0].items,tasks[3].items)
 assert.deepEqual(pages[1][0].solutionItems,['A','B','C'])
}

// TASK-005 Tests: inspectMathWorksheetLayout oversizedTasks detection
{
  const { inspectMathWorksheetLayout } = require('../lib/mathWorksheetPagination.ts');
  // Multi-item task (e.g. 2 items) where DOM measurement of chunk or single row exceeds budget
  const multiItemTask = {
    id: 't_oversized_multi',
    type: 'sachaufgaben',
    title: 'Riesige Sachaufgabe',
    instruction: 'Lies genau.',
    items: ['Aufgabe A mit sehr viel Text', 'Aufgabe B mit sehr viel Text'],
    solutionItems: ['Lösung A', 'Lösung B'],
  };
  const snapshot = {
    tasks: {
      't_oversized_multi': {
        taskId: 't_oversized_multi',
        totalHeightPx: 1200,
        headerHeightPx: 100,
        bodyHeightPx: 1100,
        itemCount: 2,
        gridCols: 1,
        itemHeightsByPrefixPx: {},
      },
    },
  };
  const layout = inspectMathWorksheetLayout([multiItemTask], { isTwoPageMode: false, page1Budget: 900, subsequentBudget: 900 }, snapshot);
  assert.equal(layout.oversizedTasks.length, 1, 'oversizedTasks muss auch bei items.length > 1 erkannt werden');
  assert.equal(layout.oversizedTasks[0].taskId, 't_oversized_multi');
  assert.equal(layout.oversizedTasks[0].measuredHeightPx, 1200);
  assert.equal(layout.singlePageOverflow, true, 'singlePageOverflow muss true sein');
  assert.equal(typeof layout.oversizedTasks[0].scaleExempt, 'boolean', 'scaleExempt muss boolean sein');
}

// TASK-005 Tests: verifyMathPaginationIntegrity checking duplicates/missing IDs & non-contiguous/unlabeled chunks
{
  const { verifyMathPaginationIntegrity } = require('../lib/mathWorksheetPagination.ts');

  // 1) Duplicate task IDs in originalTasks
  const dupOriginals = [
    { id: 'task1', type: 'plus', title: 'Plus 1', items: [1, 2] },
    { id: 'task1', type: 'plus', title: 'Plus 2', items: [3, 4] },
  ];
  const resDup = verifyMathPaginationIntegrity(dupOriginals, [dupOriginals]);
  assert.equal(resDup.valid, false, 'Doppelte Task-IDs in originalTasks müssen als ungültig erkannt werden');
  assert(resDup.mismatches.some(m => m.includes('Duplicate or missing task id')), 'Fehlermeldung für Duplicate or missing task id erwartet');

  // 2) Missing / empty task ID in originalTasks
  const missingIdOriginals = [
    { id: '', type: 'plus', title: 'Plus', items: [1, 2] },
  ];
  const resMissing = verifyMathPaginationIntegrity(missingIdOriginals, [missingIdOriginals]);
  assert.equal(resMissing.valid, false, 'Leere/fehlende Task-ID muss als ungültig erkannt werden');
  assert(resMissing.mismatches.some(m => m.includes('Duplicate or missing task id')), 'Fehlermeldung für fehlende ID erwartet');

  // 3) Non-contiguous chunks across pages
  const validOriginals = [
    { id: 't1', type: 'plus', title: 'Plus 1', items: [1, 2] },
    { id: 't2', type: 'minus', title: 'Minus 2', items: [3, 4] },
  ];
  const nonContiguousPages = [
    [{ id: 't1', type: 'plus', title: 'Plus 1', items: [1] }],
    [{ id: 't2', type: 'minus', title: 'Minus 2', items: [3, 4] }],
    [{ id: 't1', type: 'plus', title: 'Plus 1 (Fortsetzung)', items: [2] }],
  ];
  const resNonContig = verifyMathPaginationIntegrity(validOriginals, nonContiguousPages);
  assert.equal(resNonContig.valid, false, 'Nicht zusammenhängende Chunks müssen als ungültig erkannt werden');
  assert(resNonContig.mismatches.some(m => m.toLowerCase().includes('contiguous') || m.toLowerCase().includes('non-contiguous') || m.includes('t1')), 'Fehlermeldung für nicht-zusammenhängenden Chunk');

  // 4) Continuation chunk missing (Fortsetzung) in title
  const unlabeledContinuationPages = [
    [{ id: 't1', type: 'plus', title: 'Plus 1', items: [1] }],
    [{ id: 't1', type: 'plus', title: 'Plus 1', items: [2] }, { id: 't2', type: 'minus', title: 'Minus 2', items: [3, 4] }],
  ];
  const resUnlabeled = verifyMathPaginationIntegrity(validOriginals, unlabeledContinuationPages);
  assert.equal(resUnlabeled.valid, false, 'Fortsetzungs-Chunk ohne (Fortsetzung) im Titel muss ungültig sein');
  assert(resUnlabeled.mismatches.some(m => m.includes('(Fortsetzung)')), 'Fehlermeldung für fehlendes (Fortsetzung)');

  // 5) Valid split continuation
  const validSplitPages = [
    [{ id: 't1', type: 'plus', title: 'Plus 1', items: [1] }],
    [{ id: 't1', type: 'plus', title: 'Plus 1 (Fortsetzung)', items: [2] }, { id: 't2', type: 'minus', title: 'Minus 2', items: [3, 4] }],
  ];
  const resValid = verifyMathPaginationIntegrity(validOriginals, validSplitPages);
  assert.equal(resValid.valid, true, 'Valide Teilung mit (Fortsetzung) muss integer und valide sein');
  assert.equal(resValid.mismatches.length, 0);
}
