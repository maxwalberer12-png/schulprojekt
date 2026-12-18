import {
  ENGLISH_SOURCE,
  type EnglishTopicId,
  type EnglishSentenceTask,
  type EnglishReadingTask,
} from '../../curriculum/englisch/englisch'
import { localCount } from '../localRandom'

interface SentenceSpec {
  id: string
  before: string
  answer: string
  after: string
  hintDe: string
}

interface ReadingSpec {
  title: string
  passage: string
  statements: { id: string; text: string; isTrue: boolean }[]
}

const SENTENCE_BANKS: Record<EnglishTopicId, SentenceSpec[]> = {
  school: [
    { id: 'sc1', before: 'I write in my exercise book with a ', answer: 'pencil', after: '.', hintDe: 'Bleistift' },
    { id: 'sc2', before: 'Please open your English ', answer: 'book', after: ' on page ten.', hintDe: 'Buch' },
    { id: 'sc3', before: 'I put my books into my ', answer: 'schoolbag', after: '.', hintDe: 'Schultasche' },
    { id: 'sc4', before: 'I draw a straight line with a ', answer: 'ruler', after: '.', hintDe: 'Lineal' },
    { id: 'sc5', before: 'I sit on my ', answer: 'chair', after: ' in the classroom.', hintDe: 'Stuhl' },
    { id: 'sc6', before: 'I can rub out a mistake with my ', answer: 'rubber', after: '.', hintDe: 'Radiergummi' },
  ],
  animals: [
    { id: 'an1', before: 'A ', answer: 'fish', after: ' can swim in the water.', hintDe: 'Fisch' },
    { id: 'an2', before: 'A ', answer: 'bird', after: ' has wings and can fly.', hintDe: 'Vogel' },
    { id: 'an3', before: 'My pet ', answer: 'dog', after: ' loves to run in the park.', hintDe: 'Hund' },
    { id: 'an4', before: 'A ', answer: 'rabbit', after: ' has long ears and eats carrots.', hintDe: 'Kaninchen' },
    { id: 'an5', before: 'The brown ', answer: 'horse', after: ' lives on a farm.', hintDe: 'Pferd' },
    { id: 'an6', before: 'Our little ', answer: 'cat', after: ' likes to sleep on the sofa.', hintDe: 'Katze' },
  ],
  colours_numbers: [
    { id: 'co1', before: 'The grass in the garden is ', answer: 'green', after: '.', hintDe: 'grün' },
    { id: 'co2', before: 'The sun in the sky is ', answer: 'yellow', after: '.', hintDe: 'gelb' },
    { id: 'co3', before: 'A ripe strawberry is ', answer: 'red', after: '.', hintDe: 'rot' },
    { id: 'co4', before: 'On a sunny day the sky is ', answer: 'blue', after: '.', hintDe: 'blau' },
    { id: 'co5', before: 'Fresh snow in winter is ', answer: 'white', after: '.', hintDe: 'weiß' },
    { id: 'co6', before: 'The night sky is very ', answer: 'black', after: '.', hintDe: 'schwarz' },
  ],
  family_body: [
    { id: 'fb1', before: 'My ', answer: 'mother', after: ' reads a story with me.', hintDe: 'Mutter' },
    { id: 'fb2', before: 'My ', answer: 'father', after: ' cooks dinner on Sunday.', hintDe: 'Vater' },
    { id: 'fb3', before: 'I have five fingers on each ', answer: 'hand', after: '.', hintDe: 'Hand' },
    { id: 'fb4', before: 'I wear a warm hat on my ', answer: 'head', after: '.', hintDe: 'Kopf' },
    { id: 'fb5', before: 'My little ', answer: 'sister', after: ' is six years old.', hintDe: 'Schwester' },
    { id: 'fb6', before: 'I smell a flower with my ', answer: 'nose', after: '.', hintDe: 'Nase' },
  ],
  food_drinks: [
    { id: 'fd1', before: 'For breakfast I drink a glass of ', answer: 'milk', after: '.', hintDe: 'Milch' },
    { id: 'fd2', before: 'A sweet red ', answer: 'apple', after: ' is a healthy snack.', hintDe: 'Apfel' },
    { id: 'fd3', before: 'I eat a slice of ', answer: 'bread', after: ' with butter.', hintDe: 'Brot' },
    { id: 'fd4', before: 'When I am thirsty I drink cold ', answer: 'water', after: '.', hintDe: 'Wasser' },
    { id: 'fd5', before: 'At my birthday party we eat chocolate ', answer: 'cake', after: '.', hintDe: 'Kuchen' },
    { id: 'fd6', before: 'A ', answer: 'banana', after: ' is yellow and sweet.', hintDe: 'Banane' },
  ],
  clothes_weather: [
    { id: 'cw1', before: 'When it is cold I wear my warm ', answer: 'jumper', after: '.', hintDe: 'Pullover' },
    { id: 'cw2', before: 'It is ', answer: 'sunny', after: ' today, so we play outside.', hintDe: 'sonnig' },
    { id: 'cw3', before: 'Take an umbrella because it is ', answer: 'rainy', after: '.', hintDe: 'regnerisch' },
    { id: 'cw4', before: 'In winter I put on my thick ', answer: 'jacket', after: '.', hintDe: 'Jacke' },
    { id: 'cw5', before: 'He wears blue ', answer: 'trousers', after: ' to school.', hintDe: 'Hose' },
    { id: 'cw6', before: 'It is very ', answer: 'windy', after: ', so we can fly a kite.', hintDe: 'windig' },
  ],
  hobbies: [
    { id: 'ho1', before: 'Tom plays ', answer: 'football', after: ' with his friends.', hintDe: 'Fußball' },
    { id: 'ho2', before: 'In summer I like to ', answer: 'swim', after: ' in the lake.', hintDe: 'schwimmen' },
    { id: 'ho3', before: 'I ride my new ', answer: 'bike', after: ' to the park.', hintDe: 'Fahrrad' },
    { id: 'ho4', before: 'Emma loves to ', answer: 'read', after: ' exciting books.', hintDe: 'lesen' },
    { id: 'ho5', before: 'We listen to happy ', answer: 'music', after: ' in the afternoon.', hintDe: 'Musik' },
    { id: 'ho6', before: 'In art class we ', answer: 'paint', after: ' colourful pictures.', hintDe: 'malen' },
  ],
  numbers_time: [
    { id: 'nt1', before: 'There are ', answer: 'seven', after: ' days in one week.', hintDe: 'sieben' },
    { id: 'nt2', before: 'A year has ', answer: 'twelve', after: ' months.', hintDe: 'zwölf' },
    { id: 'nt3', before: 'Look at the ', answer: 'clock', after: ' on the wall!', hintDe: 'Uhr' },
    { id: 'nt4', before: 'In the ', answer: 'morning', after: ' I eat breakfast.', hintDe: 'Morgen' },
    { id: 'nt5', before: 'Ten plus ten is ', answer: 'twenty', after: '.', hintDe: 'zwanzig' },
    { id: 'nt6', before: 'In the ', answer: 'evening', after: ' I brush my teeth and go to bed.', hintDe: 'Abend' },
  ],
  days_seasons: [
    { id: 'ds1', before: 'The school week starts on ', answer: 'monday', after: '.', hintDe: 'Montag' },
    { id: 'ds2', before: 'In ', answer: 'summer', after: ' it is warm and we have holidays.', hintDe: 'Sommer' },
    { id: 'ds3', before: 'In ', answer: 'autumn', after: ' the leaves turn red and yellow.', hintDe: 'Herbst' },
    { id: 'ds4', before: 'In ', answer: 'winter', after: ' it often snows.', hintDe: 'Winter' },
    { id: 'ds5', before: 'Flowers grow in ', answer: 'spring', after: '.', hintDe: 'Frühling' },
    { id: 'ds6', before: 'We do not have school on ', answer: 'sunday', after: '.', hintDe: 'Sonntag' },
  ],
  at_home: [
    { id: 'ah1', before: 'We cook our meals in the ', answer: 'kitchen', after: '.', hintDe: 'Küche' },
    { id: 'ah2', before: 'At night I sleep in my ', answer: 'bed', after: '.', hintDe: 'Bett' },
    { id: 'ah3', before: 'Our family sits on the ', answer: 'sofa', after: ' in the living room.', hintDe: 'Sofa' },
    { id: 'ah4', before: 'There are flowers and a tree in our ', answer: 'garden', after: '.', hintDe: 'Garten' },
    { id: 'ah5', before: 'Please close the ', answer: 'door', after: ' when you come in.', hintDe: 'Tür' },
    { id: 'ah6', before: 'I look out of the ', answer: 'window', after: ' to see the weather.', hintDe: 'Fenster' },
  ],
  in_town: [
    { id: 'it1', before: 'We buy fresh bread at the ', answer: 'bakery', after: '.', hintDe: 'Bäckerei' },
    { id: 'it2', before: 'Trains stop at the railway ', answer: 'station', after: '.', hintDe: 'Bahnhof' },
    { id: 'it3', before: 'On Saturday we watch a film at the ', answer: 'cinema', after: '.', hintDe: 'Kino' },
    { id: 'it4', before: 'Children play football in the green ', answer: 'park', after: '.', hintDe: 'Park' },
    { id: 'it5', before: 'Cars drive over the ', answer: 'bridge', after: ' across the river.', hintDe: 'Brücke' },
    { id: 'it6', before: 'Every morning I walk to ', answer: 'school', after: '.', hintDe: 'Schule' },
  ],
  festivals: [
    { id: 'fe1', before: 'Happy ', answer: 'birthday', after: ' to you!', hintDe: 'Geburtstag' },
    { id: 'fe2', before: 'I wrap a nice ', answer: 'present', after: ' for my friend.', hintDe: 'Geschenk' },
    { id: 'fe3', before: 'In December we celebrate ', answer: 'christmas', after: '.', hintDe: 'Weihnachten' },
    { id: 'fe4', before: 'We put a shining ', answer: 'star', after: ' on top of the tree.', hintDe: 'Stern' },
    { id: 'fe5', before: 'In spring children look for eggs at ', answer: 'easter', after: '.', hintDe: 'Ostern' },
    { id: 'fe6', before: 'There is a bright ', answer: 'candle', after: ' on the birthday cake.', hintDe: 'Kerze' },
  ],
}

const READING_BANKS: Record<EnglishTopicId, ReadingSpec> = {
  school: {
    title: 'Mia’s Classroom',
    passage: 'Hello, I am Mia. My schoolbag is blue. Inside my schoolbag I have an English book, a yellow pencil, a ruler and a white rubber. My chair is next to the window.',
    statements: [
      { id: 'r1', text: 'Mia’s schoolbag is blue.', isTrue: true },
      { id: 'r2', text: 'Mia has a yellow pencil in her schoolbag.', isTrue: true },
      { id: 'r3', text: 'Mia has a green rubber.', isTrue: false },
      { id: 'r4', text: 'Mia’s chair is next to the window.', isTrue: true },
      { id: 'r5', text: 'Mia has no English book.', isTrue: false },
      { id: 'r6', text: 'Mia has a ruler inside her schoolbag.', isTrue: true },
    ],
  },
  animals: {
    title: 'Ben’s Pets',
    passage: 'Ben loves animals. At home he has a small brown dog and a white rabbit. The rabbit likes carrots. Ben does not have a cat, because his sister likes birds better.',
    statements: [
      { id: 'r1', text: 'Ben has a small brown dog.', isTrue: true },
      { id: 'r2', text: 'Ben’s rabbit is black.', isTrue: false },
      { id: 'r3', text: 'The rabbit likes carrots.', isTrue: true },
      { id: 'r4', text: 'Ben has two cats at home.', isTrue: false },
      { id: 'r5', text: 'Ben’s sister likes birds.', isTrue: true },
      { id: 'r6', text: 'Ben loves animals.', isTrue: true },
    ],
  },
  colours_numbers: {
    title: 'Leo’s Picture',
    passage: 'Leo paints a big picture. The sky is blue and the sun is yellow. There is a green tree and a red house. In front of the house sits a black cat.',
    statements: [
      { id: 'r1', text: 'In Leo’s picture the sky is blue.', isTrue: true },
      { id: 'r2', text: 'The sun is purple.', isTrue: false },
      { id: 'r3', text: 'The tree is green.', isTrue: true },
      { id: 'r4', text: 'The house is red.', isTrue: true },
      { id: 'r5', text: 'A white cat sits in front of the house.', isTrue: false },
      { id: 'r6', text: 'Leo paints a big picture.', isTrue: true },
    ],
  },
  family_body: {
    title: 'Lucy’s Family',
    passage: 'Hi, my name is Lucy. I live with my mother, my father and my little brother Sam. Sam is five years old. He has a funny nose and big brown eyes.',
    statements: [
      { id: 'r1', text: 'Lucy has a little brother named Sam.', isTrue: true },
      { id: 'r2', text: 'Sam is ten years old.', isTrue: false },
      { id: 'r3', text: 'Lucy lives with her mother and father.', isTrue: true },
      { id: 'r4', text: 'Sam has big brown eyes.', isTrue: true },
      { id: 'r5', text: 'Lucy has three sisters in the text.', isTrue: false },
      { id: 'r6', text: 'Sam has a funny nose.', isTrue: true },
    ],
  },
  food_drinks: {
    title: 'Sunday Breakfast',
    passage: 'On Sunday morning our family eats breakfast together. Mum eats bread and cheese. Dad drinks coffee. I eat a banana and an egg, and I drink cold milk.',
    statements: [
      { id: 'r1', text: 'The family eats breakfast together on Sunday.', isTrue: true },
      { id: 'r2', text: 'Mum eats bread and cheese.', isTrue: true },
      { id: 'r3', text: 'The child drinks hot tea.', isTrue: false },
      { id: 'r4', text: 'The child eats a banana and an egg.', isTrue: true },
      { id: 'r5', text: 'Dad drinks cold milk in the text.', isTrue: false },
      { id: 'r6', text: 'The child drinks cold milk.', isTrue: true },
    ],
  },
  clothes_weather: {
    title: 'A Rainy Day',
    passage: 'Today it is rainy and windy. Oliver puts on his blue jacket, warm trousers and a green jumper. He does not need sunglasses today because it is not sunny.',
    statements: [
      { id: 'r1', text: 'Today the weather is rainy and windy.', isTrue: true },
      { id: 'r2', text: 'Oliver wears a blue jacket.', isTrue: true },
      { id: 'r3', text: 'Oliver wears a red jumper.', isTrue: false },
      { id: 'r4', text: 'Today is very sunny.', isTrue: false },
      { id: 'r5', text: 'Oliver puts on warm trousers.', isTrue: true },
      { id: 'r6', text: 'Oliver does not need sunglasses today.', isTrue: true },
    ],
  },
  hobbies: {
    title: 'After School',
    passage: 'After school Sophie likes to ride her bike in the park. On Tuesday she plays tennis with her friend Max. In the evening she likes to read books and listen to music.',
    statements: [
      { id: 'r1', text: 'Sophie rides her bike in the park.', isTrue: true },
      { id: 'r2', text: 'On Tuesday Sophie plays tennis with Max.', isTrue: true },
      { id: 'r3', text: 'Sophie plays football on Tuesday.', isTrue: false },
      { id: 'r4', text: 'In the evening Sophie reads books.', isTrue: true },
      { id: 'r5', text: 'Sophie does not like music.', isTrue: false },
      { id: 'r6', text: 'Sophie listens to music in the evening.', isTrue: true },
    ],
  },
  numbers_time: {
    title: 'Tim’s School Day',
    passage: 'In the morning Tim wakes up at seven o’clock. School starts at eight o’clock. At twelve o’clock Tim eats lunch. In the evening he goes to bed at eight o’clock.',
    statements: [
      { id: 'r1', text: 'Tim wakes up at seven o’clock.', isTrue: true },
      { id: 'r2', text: 'School starts at eight o’clock.', isTrue: true },
      { id: 'r3', text: 'Tim eats lunch at three o’clock.', isTrue: false },
      { id: 'r4', text: 'Tim eats lunch at twelve o’clock.', isTrue: true },
      { id: 'r5', text: 'Tim goes to bed in the morning.', isTrue: false },
      { id: 'r6', text: 'Tim goes to bed at eight o’clock in the evening.', isTrue: true },
    ],
  },
  days_seasons: {
    title: 'Four Seasons',
    passage: 'Hannah’s favourite season is summer because she can swim every day. On Friday she goes to the park. In winter it is cold, and in autumn the wind blows the leaves.',
    statements: [
      { id: 'r1', text: 'Hannah’s favourite season is summer.', isTrue: true },
      { id: 'r2', text: 'On Friday Hannah goes to the park.', isTrue: true },
      { id: 'r3', text: 'In winter it is hot.', isTrue: false },
      { id: 'r4', text: 'In autumn the wind blows the leaves.', isTrue: true },
      { id: 'r5', text: 'Hannah’s favourite season is winter.', isTrue: false },
      { id: 'r6', text: 'Hannah can swim in summer.', isTrue: true },
    ],
  },
  at_home: {
    title: 'Our House',
    passage: 'We live in a white house with a green garden. My room has a big window and a blue bed. Downstairs there is a warm kitchen and a cosy sofa in the living room.',
    statements: [
      { id: 'r1', text: 'The house is white.', isTrue: true },
      { id: 'r2', text: 'There is a green garden.', isTrue: true },
      { id: 'r3', text: 'The bed in the room is red.', isTrue: false },
      { id: 'r4', text: 'There is a cosy sofa in the living room.', isTrue: true },
      { id: 'r5', text: 'The room has no window.', isTrue: false },
      { id: 'r6', text: 'The kitchen is downstairs.', isTrue: true },
    ],
  },
  in_town: {
    title: 'Saturday in Town',
    passage: 'On Saturday Anna walks along the street with her dad. First they buy bread at the bakery. Next they walk over the bridge to the park. In the afternoon they go to the cinema.',
    statements: [
      { id: 'r1', text: 'Anna walks in town with her dad on Saturday.', isTrue: true },
      { id: 'r2', text: 'First they buy bread at the bakery.', isTrue: true },
      { id: 'r3', text: 'They go to the railway station first.', isTrue: false },
      { id: 'r4', text: 'They walk over the bridge to the park.', isTrue: true },
      { id: 'r5', text: 'In the afternoon they go to school.', isTrue: false },
      { id: 'r6', text: 'In the afternoon they go to the cinema.', isTrue: true },
    ],
  },
  festivals: {
    title: 'Emma’s Birthday Party',
    passage: 'Today is Emma’s ninth birthday! There are nine candles on her cake. Her friends bring a big present and sing a song. In winter Emma also loves Christmas and the Christmas tree.',
    statements: [
      { id: 'r1', text: 'Today is Emma’s ninth birthday.', isTrue: true },
      { id: 'r2', text: 'There are nine candles on her cake.', isTrue: true },
      { id: 'r3', text: 'There are twenty candles on her cake.', isTrue: false },
      { id: 'r4', text: 'Emma’s friends bring a present.', isTrue: true },
      { id: 'r5', text: 'Emma does not like Christmas.', isTrue: false },
      { id: 'r6', text: 'Emma loves Christmas in winter.', isTrue: true },
    ],
  },
}

export function generateEnglishSentences({
  grade,
  topic = 'school',
  count = 4,
  seed = 0,
}: {
  grade: number
  topic?: string
  count?: number
  seed?: number
}): EnglishSentenceTask {
  if (grade !== 3 && grade !== 4) throw new Error('English sentences support grades 3/4')
  const bank = SENTENCE_BANKS[topic as EnglishTopicId]
  if (!bank) throw new Error('Unknown English topic')
  const n = localCount(count)
  const start = (Number.isFinite(seed) ? seed >>> 0 : 0) % bank.length
  const selected = Array.from({ length: n }, (_, i) => bank[(start + i) % bank.length])
  const shift = selected.length > 1 ? ((start % (selected.length - 1)) + 1) : 0
  const wordBank = [...selected.slice(shift), ...selected.slice(0, shift)].map(s => s.answer)

  const items = selected.map((s, i) => ({
    id: `eng-sent-${topic}-${seed}-${i + 1}`,
    before: s.before,
    after: s.after,
    hintDe: s.hintDe,
    wordBank: i === 0 ? wordBank : [],
  }))

  return {
    id: `eng-sent-${topic}-${seed}`,
    type: 'english_sentences',
    title: 'Complete the sentences',
    instruction: 'Lies die englischen Sätze und setze das passende Wort aus der Word Bank ein.',
    items,
    solutionItems: items.map((item, i) => ({ id: item.id, answer: selected[i].answer })),
    criteria: ['Jedes Wort aus der Word Bank passt genau einmal in einen Satz.'],
    source: ENGLISH_SOURCE,
    language: 'en-GB',
  }
}

export function generateEnglishReading({
  grade,
  topic = 'school',
  count = 4,
  seed = 0,
}: {
  grade: number
  topic?: string
  count?: number
  seed?: number
}): EnglishReadingTask {
  if (grade !== 3 && grade !== 4) throw new Error('English reading supports grades 3/4')
  const bank = READING_BANKS[topic as EnglishTopicId]
  if (!bank) throw new Error('Unknown English topic')
  const n = localCount(count)
  const start = (Number.isFinite(seed) ? seed >>> 0 : 0) % bank.statements.length
  const selected = Array.from({ length: n }, (_, i) => bank.statements[(start + i) % bank.statements.length])

  const items = selected.map((s, i) => ({
    id: `eng-read-${topic}-${seed}-${i + 1}`,
    passageTitle: i === 0 ? bank.title : undefined,
    passage: i === 0 ? bank.passage : undefined,
    statement: s.text,
  }))

  return {
    id: `eng-read-${topic}-${seed}`,
    type: 'english_reading',
    title: `Read and tick: ${bank.title}`,
    instruction: 'Lies den kurzen englischen Text. Kreuze an, ob jeder Satz richtig (True) oder falsch (False) ist.',
    items,
    solutionItems: items.map((item, i) => ({ id: item.id, isTrue: selected[i].isTrue })),
    criteria: ['Aussagen ausschließlich anhand des Textes prüfen (True = richtig, False = falsch).'],
    source: ENGLISH_SOURCE,
    language: 'en-GB',
  }
}
