const fs=require('node:fs'),assert=require('node:assert/strict');
const shell=fs.readFileSync('components/dashboard/DashboardShell.tsx','utf8');
const preview=fs.readFileSync('components/ArbeitsblattPreview.tsx','utf8');
assert(shell.includes('id="dashboard-worksheet-controls"'),'Global app header must provide worksheet control slot');
assert(preview.includes('WorksheetHeaderPortal'),'Preview controls must portal into global app header');
console.log('PASS global worksheet header mounting contract');
