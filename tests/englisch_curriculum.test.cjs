require('./hsu_curriculum.test.cjs')
const assert=require('node:assert/strict'),e=require('../lib/curriculum/englisch/englisch.ts')
const oracle={
 pencil:'Bleistift',pen:'Kugelschreiber',ruler:'Lineal',rubber:'Radiergummi',book:'Buch',schoolbag:'Schultasche',chair:'Stuhl',table:'Tisch',
 cat:'Katze',dog:'Hund',horse:'Pferd',bird:'Vogel',fish:'Fisch',duck:'Ente',rabbit:'Kaninchen',mouse:'Maus',
 red:'rot',blue:'blau',green:'grün',yellow:'gelb',orange:'orange',purple:'lila',black:'schwarz',white:'weiß',
 mother:'Mutter',father:'Vater',sister:'Schwester',brother:'Bruder',head:'Kopf',hand:'Hand',foot:'Fuß',nose:'Nase',
 apple:'Apfel',bread:'Brot',cheese:'Käse',milk:'Milch',water:'Wasser',cake:'Kuchen',banana:'Banane',egg:'Ei',
 jacket:'Jacke',trousers:'Hose',jumper:'Pullover',hat:'Hut',sunny:'sonnig',rainy:'regnerisch',windy:'windig',snowy:'verschneit',
 football:'Fußball',tennis:'Tennis',music:'Musik',dance:'tanzen',swim:'schwimmen',read:'lesen',paint:'malen',bike:'Fahrrad',
 three:'drei',seven:'sieben',eight:'acht',twelve:'zwölf',twenty:'zwanzig',clock:'Uhr',morning:'Morgen',evening:'Abend',
 monday:'Montag',tuesday:'Dienstag',friday:'Freitag',sunday:'Sonntag',spring:'Frühling',summer:'Sommer',autumn:'Herbst',winter:'Winter',
 house:'Haus',room:'Zimmer',kitchen:'Küche',garden:'Garten',window:'Fenster',door:'Tür',bed:'Bett',sofa:'Sofa',
 school:'Schule',park:'Park',shop:'Geschäft',bakery:'Bäckerei',street:'Straße',bridge:'Brücke',station:'Bahnhof',cinema:'Kino',
 birthday:'Geburtstag',party:'Feier',present:'Geschenk',candle:'Kerze',christmas:'Weihnachten',easter:'Ostern',star:'Stern',tree:'Baum',
}
const allowedTopics=['school','animals','colours_numbers','family_body','food_drinks','clothes_weather','hobbies','numbers_time','days_seasons','at_home','in_town','festivals']
assert.equal(e.ENGLISH_WORDS.length,96);for(const w of e.ENGLISH_WORDS){assert.equal(w.de,oracle[w.en]);assert(w.id);assert(allowedTopics.includes(w.topic));assert(/^[a-z]+$/.test(w.en))}
assert.equal(new Set(e.ENGLISH_WORDS.map(w=>w.id)).size,96);assert.equal(new Set(e.ENGLISH_WORDS.map(w=>w.de)).size,96)
for(const grade of [3,4]){assert.equal(e.getEnglishTopics(grade).length,12);assert(e.getEnglishTopics(grade).every(t=>t.source.includes('/3/englisch/zweistuendig')))}
assert.deepEqual(e.getEnglishTopics(1),[]);assert.equal(e.ENGLISH_VARIANT,'en-GB');assert.equal(e.ENGLISH_TASK_TYPE,'english_matching')
console.log('PASS TASK-043: independent 96-pair bilingual oracle across 12 en-GB topics and paired-grade source')
