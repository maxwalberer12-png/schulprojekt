// One reproducible entry point; each test runs in an isolated process.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const started = Date.now();
const results = [];
const reportDir = path.resolve(root, process.env.QA_REPORT_DIR || 'output/math');
fs.mkdirSync(reportDir, { recursive: true });
const files = fs.readdirSync(path.join(root, 'tests')).filter(name =>
  /^(math_|achsensymmetrie|diagramm|geld|halbschriftlich|laengen|m[134]_|runden|tabelle|uhrzeit|verdoppeln).*\.test\.cjs$/.test(name)
  || name === 'task_type_selection.test.cjs'
).sort();

// Explicit scope reporting for QA clarity (TASK-021):
// Excluded suites are not a waiver of separate UI/PDF acceptance.
const allCjsTests = fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.test.cjs')).sort();
const excludedTests = allCjsTests.filter(name => !files.includes(name));
console.log(`[qa:math] Discovered ${files.length} fast math core suites (isolated offline execution).`);
console.log(`[qa:math] Excluded ${excludedTests.length} tests outside math core / requiring browser or UI lifecycle:\n  ` + excludedTests.map(t => `- ${t}`).join('\n  '));
const checks = [
  ['TypeScript', [path.join(root, 'node_modules/typescript/bin/tsc'), '--noEmit']],
  ...files.map(name => [name, [path.join(root, 'tests', name)]]),
];
for (const [name, args] of checks) {
  const start = Date.now();
  const child = spawnSync(process.execPath, args, {
    cwd: root, windowsHide: true, encoding: 'utf8', timeout: 180000,
    maxBuffer: 8 * 1024 * 1024, env: { ...process.env, QA_REPORT_DIR: reportDir },
  });
  const passed = child.status === 0 && !child.error;
  results.push({ name, passed, durationMs: Date.now() - start });
  fs.writeFileSync(path.join(reportDir, name.replace(/[^a-zA-Z0-9._-]/g, '_') + '.log'),
    (child.stdout || '') + (child.stderr || '') + (child.error ? String(child.error) : ''));
  console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`);
}
const failed = results.filter(result => !result.passed);
fs.writeFileSync(path.join(reportDir, 'checks.json'), JSON.stringify({
  checkedAt: new Date().toISOString(), durationMs: Date.now() - started,
  scope: 'offline-math; not live UI/PDF or complete curriculum acceptance',
  includedTests: files, excludedTests,
  status: failed.length ? 'failed' : 'passed', results,
}, null, 2));
console.log(`${results.length - failed.length}/${results.length} checks passed; ${reportDir}`);
process.exitCode = failed.length ? 1 : 0;
