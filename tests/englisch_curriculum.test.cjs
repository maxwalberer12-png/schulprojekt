require('./hsu_curriculum.test.cjs')
const assert=require('node:assert/strict'),e=require('../lib/curriculum/englisch/englisch.ts')
const oracle={pencil:'Bleistift',pen:'Kugelschreiber',ruler:'Lineal',rubber:'Radiergummi',book:'Buch',schoolbag:'Schultasche',chair:'Stuhl',table:'Tisch',cat:'Katze',dog:'Hund',horse:'Pferd',bird:'Vogel',fish:'Fisch',duck:'Ente',rabbit:'Kaninchen',mouse:'Maus'}
assert.equal(e.ENGLISH_WORDS.length,16);for(const w of e.ENGLISH_WORDS){assert.equal(w.de,oracle[w.en]);assert(w.id);assert(['school','animals'].includes(w.topic));assert(/^[a-z]+$/.test(w.en))}
assert.equal(new Set(e.ENGLISH_WORDS.map(w=>w.id)).size,16);assert.equal(new Set(e.ENGLISH_WORDS.map(w=>w.de)).size,16)
for(const grade of [3,4]){assert.equal(e.getEnglishTopics(grade).length,2);assert(e.getEnglishTopics(grade).every(t=>t.source.includes('/3/englisch/zweistuendig')))}
assert.deepEqual(e.getEnglishTopics(1),[]);assert.equal(e.ENGLISH_VARIANT,'en-GB');assert.equal(e.ENGLISH_TASK_TYPE,'english_matching')
console.log('PASS TASK-043: independent 16-pair bilingual oracle, en-GB and actual paired-grade source')
