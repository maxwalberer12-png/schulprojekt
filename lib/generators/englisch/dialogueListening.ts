import {
  ENGLISH_SOURCE,
  type EnglishTopicId,
  type EnglishDialogueTask,
  type EnglishListeningTask,
} from '../../curriculum/englisch/englisch'
import { localCount } from '../localRandom'

/** [situation, [speaker, text][], answer] — the gap is written as ___ (exactly once). */
type DialogueSpec = [string, [string, string][], string]
/** [question, three options, correct index, teacher read-aloud script] */
type ListeningSpec = [string, [string, string, string], number, string]

const DIALOGUES: Record<EnglishTopicId, DialogueSpec[]> = {
  school: [
    ['Morning greeting', [['Tom', 'Good morning, Mia!'], ['Mia', 'Good ___, Tom!']], 'morning'],
    ['Borrowing a ruler', [['Tom', 'Can I borrow your ruler, please?'], ['Mia', 'Yes, here you ___.'], ['Tom', 'Thank you!']], 'are'],
    ['In the schoolbag', [['Mia', 'What is in your schoolbag?'], ['Tom', 'I have two ___ and a pencil case.']], 'books'],
    ['English lesson', [['Miss Brown', 'Open your books, please.'], ['Mia', 'Which ___, Miss Brown?'], ['Miss Brown', 'Page ten.']], 'page'],
    ['A mistake', [['Mia', 'I wrote the wrong letter in pencil.'], ['Tom', 'Use my ___ to rub it out.']], 'rubber'],
    ['Behind the desk', [['Tom', 'Where can I sit?'], ['Mia', 'On the ___ behind the desk.']], 'chair'],
  ],
  animals: [
    ['Talking about pets', [['Mia', 'Have you got a pet?'], ['Tom', 'Yes, I have a ___ called Rex. He barks.'], ['Mia', 'I love dogs!']], 'dog'],
    ['On the farm', [['Tom', 'Look at the farm! What is that?'], ['Mia', 'It is a ___. It says moo.']], 'cow'],
    ['Animal quiz', [['Mia', 'Can a fish fly?'], ['Tom', 'No, it ___. A bird can fly.']], "can't"],
    ['At the zoo', [['Tom', 'What does a rabbit eat?'], ['Mia', 'It eats ___.']], 'carrots'],
    ['By the pond', [['Mia', 'What is that in the pond?'], ['Tom', 'It is a ___. Listen! It says quack.']], 'duck'],
    ['Under the table', [['Tom', 'What is under the table?'], ['Mia', 'Our pet ___. Listen, she says meow.']], 'cat'],
  ],
  colours_numbers: [
    ['My bag', [['Mia', 'What colour is your bag?'], ['Tom', 'It is the same colour as the sky. It is ___.']], 'blue'],
    ['Counting', [['Tom', 'Can you count to five?'], ['Mia', 'Yes! One, two, ___, four, five.']], 'three'],
    ['Colour quiz', [['Mia', 'Is the sun blue?'], ['Tom', 'No, the sun is ___, like a banana.']], 'yellow'],
    ['Party time', [['Tom', 'My birthday is today. I am ten!'], ['Mia', 'Happy ___, Tom!']], 'birthday'],
    ['Paint pots', [['Mia', 'What colour do blue and yellow paint make?'], ['Tom', 'They make ___.']], 'green'],
    ['Pairs of socks', [['Tom', 'There are two pairs of socks. How many socks is that?'], ['Mia', 'That is ___ socks.']], 'four'],
  ],
  family_body: [
    ['A family photo', [['Mia', 'Who is that woman?'], ['Tom', 'That is my ___. She is my mum\'s mum.']], 'grandma'],
    ['The five senses', [['Mia', 'What do you see with?'], ['Tom', 'I see with my ___.']], 'eyes'],
    ['Brothers and sisters', [['Mia', 'How many brothers have you got?'], ['Tom', 'I have one ___ and one sister.']], 'brother'],
    ['Music game', [['Tom', 'Clap your ___!'], ['Mia', 'OK! Clap, clap, clap.']], 'hands'],
    ['Guess the sound', [['Mia', 'What do you hear with?'], ['Tom', 'I hear with my ___.']], 'ears'],
    ['Dad’s dad', [['Tom', 'Who is the man next to your dad?'], ['Mia', 'That is my ___. He is my dad’s dad.']], 'grandad'],
  ],
  food_drinks: [
    ['At breakfast', [['Mia', 'What would you like to drink?'], ['Tom', 'A glass of ___, please.']], 'milk'],
    ['Hungry!', [['Tom', "I'm hungry. Can I have a sandwich?"], ['Mia', 'Yes, ___ you are.']], 'here'],
    ['Favourite food', [['Mia', 'Do you like pizza?'], ['Tom', 'Yes, I ___ it!']], 'like'],
    ['Fruit bowl', [['Tom', 'Would you like an apple or a banana?'], ['Mia', 'An ___, please.']], 'apple'],
    ['A bowl of soup', [['Mia', 'I’ve got some soup. Can I have a ___, please?'], ['Tom', 'Of course! You can eat your soup with this.']], 'spoon'],
    ['Making toast', [['Tom', 'What do we put in the toaster?'], ['Mia', 'Two slices of ___.']], 'bread'],
  ],
  clothes_weather: [
    ['A cold day', [['Mia', 'It is cold today.'], ['Tom', 'Put on your ___ and your scarf.']], 'coat'],
    ['The weather', [['Tom', 'What is the weather like?'], ['Mia', 'It is ___. Take your umbrella.']], 'rainy'],
    ['New things', [['Mia', 'What is that?'], ['Tom', 'Look at my new ___! They are for my feet.']], 'shoes'],
    ['Sunny day', [['Mia', 'Is it sunny?'], ['Tom', 'Yes! Let\'s wear our ___ on our heads.']], 'hats'],
    ['Cold hands', [['Tom', 'My fingers are cold.'], ['Mia', 'Put on your ___ to keep your hands warm.']], 'gloves'],
    ['At the door', [['Mia', 'My feet are wet. There are puddles everywhere!'], ['Tom', 'Wear your ___ next time. They keep your feet dry.']], 'wellies'],
  ],
  hobbies: [
    ['Free time', [['Mia', 'What do you like doing?'], ['Tom', 'I like playing ___ with my friends.']], 'football'],
    ['Riding a bike', [['Tom', 'Can you ride a bike?'], ['Mia', 'Yes, I ___. Can you?']], 'can'],
    ['Music', [['Mia', 'Do you like music?'], ['Tom', 'Yes, I play the ___. It has black and white keys.']], 'piano'],
    ['My hobby', [['Tom', 'What is your hobby?'], ['Mia', 'I love ___ pictures with my pencils.']], 'drawing'],
    ['At the pool', [['Mia', 'What do you do at the pool?'], ['Tom', 'I ___. I can go from one end to the other.']], 'swim'],
    ['At the library', [['Tom', 'What do you like doing at the library?'], ['Mia', 'I like reading ___. I always take one home.']], 'books'],
  ],
  numbers_time: [
    ['Telling the time', [['Mia', 'What is the time?'], ['Tom', 'The short hand is on 3. It is three ___.']], "o'clock"],
    ['Adding up', [['Tom', 'What is ten plus five?'], ['Mia', 'Ten plus five is ___.']], 'fifteen'],
    ['Clock quiz', [['Mia', 'How many minutes are in an hour?'], ['Tom', 'There are ___ minutes.']], 'sixty'],
    ['Number game', [['Tom', 'What comes after nineteen?'], ['Mia', 'That is easy! It is ___.']], 'twenty'],
    ['Half past', [['Tom', 'The long hand is on six. The short hand is between two and three.'], ['Mia', 'It is half ___ two.']], 'past'],
    ['A dozen eggs', [['Mia', 'There are six eggs in each box. How many are in two boxes?'], ['Tom', 'There are ___ eggs.']], 'twelve'],
  ],
  days_seasons: [
    ['Which day?', [['Mia', 'Yesterday was Sunday. What day is it today?'], ['Tom', 'Then today is ___.']], 'Monday'],
    ['Which season?', [['Tom', 'The leaves are red and orange. Which season is it?'], ['Mia', 'It is ___.']], 'autumn'],
    ['Snow!', [['Mia', 'When do we make snowmen?'], ['Tom', 'In ___, when it snows.']], 'winter'],
    ['The week', [['Tom', 'How many days are in a week?'], ['Mia', 'There are ___ days.']], 'seven'],
    ['After Friday', [['Tom', 'Today is Friday. What day is it tomorrow?'], ['Mia', 'Tomorrow is ___.']], 'Saturday'],
    ['In the garden', [['Mia', 'In which season do we have our long school holiday?'], ['Tom', 'In ___. We can play outside in the sun.']], 'summer'],
  ],
  at_home: [
    ['Where is the cat?', [['Mia', 'Where is the cat?'], ['Tom', 'It is sleeping on the ___ in the living room.']], 'sofa'],
    ['Bedtime', [['Tom', 'Where do you sleep?'], ['Mia', 'I sleep in my ___ in the bedroom.']], 'bed'],
    ['Cooking', [['Mia', 'What is your mum doing?'], ['Tom', 'She is cooking in the ___.']], 'kitchen'],
    ['Washing', [['Tom', 'Where do you wash your hands?'], ['Mia', 'In the ___.']], 'bathroom'],
    ['Doing homework', [['Mia', 'Where do you do your homework?'], ['Tom', 'I sit at my ___ and write.']], 'desk'],
    ['It’s dark', [['Tom', 'It is dark in here. I want to read.'], ['Mia', 'Switch on the ___ next to your book.']], 'lamp'],
  ],
  in_town: [
    ['Shopping', [['Tom', 'Where can I buy bread?'], ['Mia', 'Go to the ___ next to the park.']], 'shop'],
    ['Going to school', [['Mia', 'How do we get to school?'], ['Tom', 'We take the ___. It stops at the corner.']], 'bus'],
    ['Asking the way', [['Tom', 'Excuse me, where is the park?'], ['Mia', 'Go ___ and turn left at the school.']], 'straight'],
    ['A film', [['Mia', 'Where can we see a film?'], ['Tom', 'At the ___.']], 'cinema'],
    ['Borrowing a book', [['Tom', 'Where can I borrow a book?'], ['Mia', 'At the ___. You can take it home and bring it back next week.']], 'library'],
    ['At the station', [['Mia', 'How do we get to the next town from this railway station?'], ['Tom', 'We take the ___. It leaves from platform two.']], 'train'],
  ],
  festivals: [
    ['Christmas', [['Tom', 'Merry ___, Mia!'], ['Mia', 'Thank you for my present!']], 'Christmas'],
    ['Halloween', [['Tom', 'What do children wear at Halloween?'], ['Mia', 'They wear ___ costumes.']], 'scary'],
    ['Easter', [['Mia', 'What do you do at Easter?'], ['Tom', 'We look for ___ eggs in the garden.']], 'chocolate'],
    ['Birthday', [['Tom', 'What do we light on a birthday cake?'], ['Mia', 'We light ___.']], 'candles'],
    ['Birthday invitations', [['Tom', 'Are you having a birthday ___?'], ['Mia', 'Yes. Come to my house on Saturday!']], 'party'],
    ['Wrapping a gift', [['Mia', 'What are you wrapping?'], ['Tom', 'A ___ for Dad. He can open it on his birthday.']], 'present'],
  ],
}

const LISTENINGS: Record<EnglishTopicId, ListeningSpec[]> = {
  school: [
    ['What does Tom put in his schoolbag?', ['a ruler', 'a rubber', 'a book'], 2, 'Tom: I put my book into my schoolbag. Then I close it.'],
    ['What does Mia need?', ['a pencil', 'a chair', 'a ruler'], 2, "Mia: Oh no! I can't draw a straight line. Can I have your ruler, please?"],
    ['Which page do the children open?', ['page five', 'page ten', 'page twelve'], 1, 'Miss Brown: Good morning, children. Open your English books on page ten.'],
    ['Where does Tom sit?', ['on a chair', 'on the floor', 'on the desk'], 0, 'Tom: In the classroom I sit on my chair next to the window.'],
    ['What did Mia leave at home?', ['her pencil case', 'her schoolbag', 'her lunch box'], 2, 'Mia: I have my schoolbag and my pencil case. Oh no! My lunch box is still at home.'],
    ['What does the class do after break?', ['reads a story', 'plays a game', 'draws a picture'], 0, 'Miss Brown: Before break we can draw. After break, please sit down and read the story on page six.'],
  ],
  animals: [
    ['Which animal does Mia have?', ['a cat', 'a dog', 'a rabbit'], 2, 'Mia: I have a rabbit. It has long ears and loves carrots.'],
    ['What can the bird do?', ['swim', 'fly', 'run'], 1, 'Look at the bird in the tree! It can fly high in the sky.'],
    ['Where does the horse live?', ['on a farm', 'in a house', 'in the water'], 0, 'The brown horse lives on a farm with the cows.'],
    ['What does the cat like?', ['swimming', 'sleeping on the sofa', 'eating carrots'], 1, 'Our little cat likes sleeping on the sofa all day.'],
    ['How many ducks are on the pond now?', ['two', 'three', 'four'], 0, 'There were three ducks on the pond. One flew away. Now I can see two.'],
    ['Which animal is under the tree?', ['a dog', 'a rabbit', 'a sheep'], 2, 'A rabbit runs past the tree. A dog is by the gate. There is a sheep under the tree.'],
  ],
  colours_numbers: [
    ['What colour is the bag?', ['red', 'green', 'blue'], 1, 'Look at my new bag. It is green.'],
    ['How many pencils has Tom got?', ['six', 'seven', 'eight'], 1, 'Tom: I have got seven pencils in my pencil case.'],
    ['What colour is the snow?', ['white', 'black', 'yellow'], 0, 'It is winter. The snow is white.'],
    ['Which number does Mia say?', ['twelve', 'thirteen', 'fifteen'], 1, 'Mia: My house number is thirteen.'],
    ['What colour is Tom’s balloon?', ['orange', 'blue', 'green'], 0, 'Tom: Mia has a green balloon, but mine is orange.'],
    ['How many blue pencils are on the table?', ['two', 'four', 'six'], 0, 'There are six pencils on the table. Four are red and two are blue.'],
  ],
  family_body: [
    ['Who reads a story with Mia?', ['her mother', 'her father', 'her sister'], 1, 'Mia: Every evening my father reads a story with me.'],
    ['How old is Tom\'s sister?', ['five', 'seven', 'six'], 2, 'Tom: My little sister is six years old.'],
    ['What does Tom smell with?', ['his nose', 'his hand', 'his ears'], 0, 'Tom: I smell the flowers with my nose.'],
    ['What does Mia wear on her head?', ['gloves', 'a hat', 'a scarf'], 1, 'Mia: It is cold, so I wear a warm hat on my head.'],
    ['Who is next to Dad in the photo?', ['Mia’s aunt', 'Mia’s brother', 'Mia’s grandad'], 2, 'Mia: Here is my dad. That is Grandad next to him. My brother is in front of them.'],
    ['What does Tom hurt?', ['his arm', 'his knee', 'his foot'], 1, 'Tom: I fell in the playground. I can move my arm, but my knee hurts.'],
  ],
  food_drinks: [
    ['What does Tom drink for breakfast?', ['milk', 'water', 'juice'], 0, 'Tom: For breakfast I drink a glass of milk.'],
    ['What does Mia eat?', ['an apple', 'a banana', 'bread with butter'], 2, 'Mia: I am hungry. I eat bread with butter.'],
    ["What is Tom's favourite food?", ['cake', 'pizza', 'soup'], 1, 'Tom: My favourite food is pizza.'],
    ['What do they drink at the picnic?', ['hot tea', 'cold water', 'orange juice'], 1, 'It is a hot day at the picnic. We drink cold water.'],
    ['What does Mia put in her sandwich?', ['cheese', 'jam', 'egg'], 0, 'Mia: I like jam on toast, but today I put cheese in my sandwich.'],
    ['Which fruit does Tom choose?', ['a pear', 'a banana', 'an orange'], 2, 'There are pears and oranges in the bowl. Tom takes an orange.'],
  ],
  clothes_weather: [
    ['What is the weather like?', ['sunny', 'rainy', 'snowy'], 1, 'Look out of the window. It is raining.'],
    ['What does Tom put on?', ['a coat', 'shorts', 'sandals'], 0, 'It is very cold today. Tom puts on his coat.'],
    ["What colour are Mia's shoes?", ['red', 'blue', 'black'], 1, 'Mia: My new shoes are blue.'],
    ['What does Mia take to school?', ['a hat', 'sunglasses', 'an umbrella'], 2, 'It is raining. Mia takes her umbrella to school.'],
    ['What does Tom forget?', ['his scarf', 'his gloves', 'his boots'], 1, 'Tom: I have my scarf and my boots, but I left my gloves at home. My hands are cold.'],
    ['What is the weather like now?', ['windy', 'foggy', 'snowy'], 0, 'It snowed yesterday, but it is very windy now. Look at the trees!'],
  ],
  hobbies: [
    ['What does Tom like doing?', ['reading', 'playing football', 'drawing'], 1, 'Tom: On Saturdays I play football with my friends.'],
    ['What can Mia play?', ['the guitar', 'the drum', 'the piano'], 2, 'Mia: I can play the piano.'],
    ['What does Tom do on Sunday?', ['rides his bike', 'swims', 'paints'], 0, 'Tom: On Sunday I ride my bike in the park.'],
    ["What is Mia's hobby?", ['dancing', 'singing', 'drawing'], 2, 'Mia: I love drawing. I draw animals.'],
    ['What does Mia do after school today?', ['reads a comic', 'plays tennis', 'goes swimming'], 0, 'Mia: I play tennis on Tuesdays. Today is Monday, so I go home and read a comic.'],
    ['What does Tom do with his sister?', ['plays a board game', 'makes a model', 'dances'], 1, 'Tom: I like board games, but today my sister and I make a model boat.'],
  ],
  numbers_time: [
    ['What time does school start?', ['nine o\'clock', 'eight o\'clock', 'ten o\'clock'], 1, "School starts at eight o'clock."],
    ['How many children are in the class?', ['twenty', 'twenty-two', 'twenty-five'], 1, 'There are twenty-two children in our class.'],
    ['What is ten plus ten?', ['twenty', 'ten', 'thirty'], 0, 'Mia: Ten plus ten is twenty.'],
    ['When does Tom go to bed?', ['at nine', 'at seven', 'at eight'], 2, "Tom: I go to bed at eight o'clock."],
    ['When does the bus leave?', ['at half past four', 'at four', 'at half past five'], 0, 'It is four now. Our bus leaves at half past four.'],
    ['Which number is on Mia’s badge?', ['fourteen', 'forty', 'four'], 1, 'Mia: My badge has the number forty on it. Tom’s badge says fourteen.'],
  ],
  days_seasons: [
    ['Which day is it?', ['Monday', 'Friday', 'Sunday'], 1, 'Today is Friday. Tomorrow is Saturday.'],
    ['Which season is it?', ['spring', 'summer', 'winter'], 0, 'The first flowers are coming out. It is spring.'],
    ['What does Mia do in summer?', ['makes a snowman', 'collects leaves', 'goes swimming'], 2, 'Mia: In summer I go swimming in the lake.'],
    ["When is Tom's football training?", ['on Tuesday', 'on Wednesday', 'on Thursday'], 1, 'Tom: I have football training on Wednesday.'],
    ['On which day is the school trip?', ['Thursday', 'Saturday', 'Tuesday'], 0, 'We need our lunch boxes for the school trip. Remember, we are going on Thursday.'],
    ['In which season does Mia collect leaves?', ['spring', 'summer', 'autumn'], 2, 'Mia: In autumn I pick up colourful leaves and put them in my book.'],
  ],
  at_home: [
    ['Where is the cat?', ['on the sofa', 'in the bed', 'in the kitchen'], 0, 'The cat is sleeping on the sofa.'],
    ['Where is Dad?', ['in the garden', 'in the kitchen', 'in the bathroom'], 1, 'Dad is in the kitchen. He is cooking dinner.'],
    ["What is in Mia's bedroom?", ['a table', 'a bath', 'a bed and a lamp'], 2, 'Mia: In my bedroom there is a bed and a lamp.'],
    ['Where does Tom do his homework?', ['at the desk', 'in the garden', 'on the sofa'], 0, 'Tom does his homework at his desk.'],
    ['Where are Mia’s shoes?', ['under the bed', 'by the front door', 'next to the sofa'], 1, 'Mia: My shoes are by the front door. My slippers are under the bed.'],
    ['What does Tom switch on?', ['the lamp', 'the television', 'the radio'], 0, 'The room is dark and Tom wants to read. He switches on the lamp.'],
  ],
  in_town: [
    ['How does Tom go to school?', ['by bus', 'by car', 'by bike'], 2, 'Tom: I go to school by bike.'],
    ['Where does the girl want to go?', ['the library', 'the cinema', 'the park'], 0, 'Excuse me, where is the library? I want a new book.'],
    ['Which way is the park?', ['turn left', 'turn right', 'go back'], 1, 'Go straight on, then turn right at the school. The park is there.'],
    ['What does Mia buy at the shop?', ['apples', 'bread', 'milk'], 0, 'Mia buys apples at the shop.'],
    ['Where is the post office?', ['opposite the school', 'next to the library', 'behind the station'], 1, 'The station is opposite the school. The post office is next to the library.'],
    ['Where does Tom wait for Mia?', ['at the bus stop', 'at the park gate', 'at the library door'], 2, 'Tom: I get off the bus and walk past the park gate. I wait for Mia at the library door.'],
  ],
  festivals: [
    ['Which festival is it?', ['Easter', 'Halloween', 'Christmas'], 2, 'We put lights on the tree. We open presents. It is Christmas!'],
    ['What do the children get at Easter?', ['fireworks', 'chocolate eggs', 'presents'], 1, 'At Easter the children look for chocolate eggs.'],
    ['What does Mia wear at Halloween?', ['a witch costume', 'a coat', 'a hat'], 0, 'At Halloween I wear a witch costume.'],
    ["What is on Tom's birthday cake?", ['seven candles', 'nine candles', 'eleven candles'], 1, 'Tom is nine today. Nine candles are on his cake.'],
    ['Where does Mia find an Easter egg?', ['under a bush', 'next to the door', 'in a basket'], 0, 'Mia: I looked by the door first. Then I found an Easter egg under a bush and put it in my basket.'],
    ['What does Tom make for the party?', ['a cake', 'a paper hat', 'a card'], 2, 'Tom: Dad makes the cake. I make a card with a picture of balloons on the front.'],
  ],
}

const startIndex = (seed: number, len: number) => (Number.isFinite(seed) ? seed >>> 0 : 0) % len

export function generateEnglishDialogue({
  grade,
  topic = 'school',
  count = 4,
  seed = 0,
}: {
  grade: number
  topic?: string
  count?: number
  seed?: number
}): EnglishDialogueTask {
  if (grade !== 3 && grade !== 4) throw new Error('English dialogues support grades 3/4')
  const bank = DIALOGUES[topic as EnglishTopicId]
  if (!bank) throw new Error('Unknown English topic')
  const n = localCount(count)
  const start = startIndex(seed, bank.length)
  const selected = Array.from({ length: n }, (_, i) => bank[(start + i) % bank.length])
  const shift = selected.length > 1 ? 1 + (start % (selected.length - 1)) : 0
  const answers = selected.map(s => s[2])
  const wordBank = [...answers.slice(shift), ...answers.slice(0, shift)]

  const items = selected.map((s, i) => ({
    id: `eng-dlg-${topic}-${seed}-${i + 1}`,
    situation: s[0],
    lines: s[1].map(([speaker, text]) => ({ speaker, text })),
    wordBank: i === 0 ? wordBank : [],
  }))

  return {
    id: `eng-dlg-${topic}-${seed}`,
    type: 'english_dialogue',
    title: 'Complete the dialogues',
    instruction: 'Lies die kurzen Gespräche. Setze in jeder Sprechblase das passende Wort aus der Word Bank ein.',
    items,
    solutionItems: items.map((item, i) => ({ id: item.id, answer: selected[i][2] })),
    criteria: ['Jedes Wort aus der Word Bank passt genau in ein Gespräch.'],
    source: ENGLISH_SOURCE,
    language: 'en-GB',
  }
}

export function generateEnglishListening({
  grade,
  topic = 'school',
  count = 4,
  seed = 0,
}: {
  grade: number
  topic?: string
  count?: number
  seed?: number
}): EnglishListeningTask {
  if (grade !== 3 && grade !== 4) throw new Error('English listening supports grades 3/4')
  const bank = LISTENINGS[topic as EnglishTopicId]
  if (!bank) throw new Error('Unknown English topic')
  const n = localCount(count)
  const start = startIndex(seed, bank.length)
  const selected = Array.from({ length: n }, (_, i) => bank[(start + i) % bank.length])

  // Student items contain NO script — the read-aloud text lives only in solutionItems.
  const items = selected.map((s, i) => ({
    id: `eng-lis-${topic}-${seed}-${i + 1}`,
    question: s[0],
    options: [...s[1]],
  }))

  return {
    id: `eng-lis-${topic}-${seed}`,
    type: 'english_listening',
    title: 'Listen and tick',
    instruction: 'Die Lehrkraft liest jeden Text zweimal langsam vor. Kreuze die richtige Antwort an (A, B oder C).',
    items,
    solutionItems: items.map((item, i) => ({ id: item.id, correctIndex: selected[i][2], script: selected[i][3] })),
    criteria: ['Die Lehrkraft liest den Text auf der Lösungsseite (Teacher Read-Aloud Script) zweimal vor.'],
    source: ENGLISH_SOURCE,
    language: 'en-GB',
  }
}
