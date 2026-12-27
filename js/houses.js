// Everything that differs between the four houses: names, messages, colours and rewards.
'use strict';

const LINES = {
  slytherin: {
    focus: [
      'Sssilence. We are ssstudying.',
      'Ambition begins with one page.',
      'Eyes on your work, not on me.',
      'Cunning is mostly preparation.',
    ],
    short: [
      'Ssstretch. You have no idea how good it feels.',
      'Drink some water.',
      'Let your eyes wander to the far wall.',
    ],
    long: ['The castle can wait. Go for a walk.', 'Well earned. Ressst.', 'Even serpents bask.'],
    nap: ['I was only resting my eyes.', 'Ssso, shall we continue?'],
  },
  gryffindor: {
    focus: ['Courage! One page at a time.', 'Roar later. Read now.', 'Brave hearts finish what they start.'],
    short: ['Shake out that mane.', 'Stretch those paws!', 'Go and drink some water.'],
    long: ['A proper rest for a proper lion.', 'Go for a run outside!', 'You were very brave today.'],
    nap: ['Even lions nap. A lot.', 'Is it time to charge again?'],
  },
  ravenclaw: {
    focus: [
      'Curious minds go far.',
      'Keep your eyes on the page and your head in the clouds.',
      'One good question at a time.',
    ],
    short: ['Spread your wings for a minute.', 'Look at the horizon.', 'Even clever birds need water.'],
    long: ['Let the ideas settle. Rest.', 'A walk is good for thinking.', 'The stars will wait for you.'],
    nap: ['I was thinking with my eyes closed.', 'Shall we take off again?'],
  },
  hufflepuff: {
    focus: ['Steady work wins the day.', 'Dig in! You are doing well.', 'Slow and kind gets it done.'],
    short: ['Snack time? Always snack time.', 'Have some water, friend.', 'Wiggle those toes.'],
    long: ['You worked hard. Rest well.', 'Go and visit a friend.', 'The garden grows while you rest.'],
    nap: ['Just a little nap in my burrow.', 'Ready to dig in again?'],
  },
};

const CONFETTI = {
  slytherin: ['#2fc878', '#c9d4cf', '#12854a', '#ffffff', '#8debb6'],
  gryffindor: ['#d3222b', '#ffbf3d', '#fff0b8', '#f28a22', '#ffffff'],
  ravenclaw: ['#4f7dff', '#d9985c', '#ffffff', '#9fb6f0', '#ffe0c0'],
  hufflepuff: ['#1f1608', '#ffffff', '#e8791c', '#fff3b0', '#5d7f24'],
};

const HOUSES = {
  gryffindor: ['Gryffindor', 'Tower sounds', 'Lion'],
  hufflepuff: ['Hufflepuff', 'Burrow sounds', 'Badger'],
  ravenclaw: ['Ravenclaw', 'Tower sounds', 'Eagle'],
  slytherin: ['Slytherin', 'Dungeon sounds', 'Snake'],
};
const houseName = () => HOUSES[S.house][0];
function renderHouse() {
  document.body.dataset.house = S.house;
  $('title').textContent = houseName() + ' focus timer';
  $('soundsT').textContent = HOUSES[S.house][1];
  $('skinsT').textContent = HOUSES[S.house][2];
  document.querySelectorAll('#houses button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.h === S.house));
}
document.querySelectorAll('#houses button').forEach(
  (b) =>
    (b.onclick = () => {
      S.house = b.dataset.h;
      quip = '';
      save();
      render();
      drawScene(tide);
      drawAnimal(swimAt);
    }),
);

const GIFTS = {
  slytherin: [
    'The silver snake',
    'A shoal of fish in the lake',
    'Glowing jellyfish',
    'The emerald snake',
    'A winged golden ball',
    'The golden snake',
    'Sunken treasure',
    'The black and gold snake',
  ],
  gryffindor: [
    'The golden lion',
    'Floating lanterns',
    'A phoenix',
    'The white lion',
    'A winged golden ball',
    'The scarlet lion',
    'A sword in the stone',
    'The shadow lion',
  ],
  ravenclaw: [
    'The bronze eagle',
    'Shooting stars',
    'Flying books',
    'The sapphire eagle',
    'A winged golden ball',
    'The silver eagle',
    'A lost crown',
    'The midnight eagle',
  ],
  hufflepuff: [
    'The classic badger',
    'Butterflies',
    'Glowing mushrooms',
    'The honey badger',
    'A winged golden ball',
    'The golden badger',
    'A golden cup',
    'The night badger',
  ],
};
// [id, name, points needed, colours: body, dark, light, mane, second mane, outline]. The snake has its colours in the CSS.
const SKINS = {
  slytherin: [
    ['silver', 'Silver', 0],
    ['emerald', 'Emerald', 300],
    ['gold', 'Gold', 1000],
    ['black', 'Black and gold', 2500],
  ],
  gryffindor: [
    ['golden', 'Golden', 0, '#eeb04a #b0741f #ffe3a0 #c4441c #8f2413 #3a0d08'],
    ['white', 'White', 300, '#f3ece0 #b9ab98 #ffffff #d9b36a #a87d35 #3a2418'],
    ['scarlet', 'Scarlet', 1000, '#d8392b #8c1a17 #ffb08a #ffc33d #f08a1f #2c0506'],
    ['shadow', 'Shadow', 2500, '#4a3438 #241519 #8a6a6c #f3b133 #c46f12 #0d0405'],
  ],
  ravenclaw: [
    ['bronze', 'Bronze', 0, '#b9783f #6e4320 #ffe6c4 #d79a5e #8a5527 #1d1009'],
    ['sapphire', 'Sapphire', 300, '#3f73e0 #1f3f96 #dfe9ff #6b9bff #2a55bd #060d2a'],
    ['silver', 'Silver', 1000, '#c3cede #7685a0 #ffffff #e3eaf5 #97a6c0 #10182e'],
    ['midnight', 'Midnight', 2500, '#38406b #1b2143 #f0c08e #4f5a94 #d9985c #04060f'],
  ],
  hufflepuff: [
    ['classic', 'Classic', 0, '#6f6a62 #1f1a14 #fff8e6 #f0a80f #a8a298 #120d06'],
    ['honey', 'Honey', 300, '#b9762a #5a3510 #fff0cf #2a1d0a #e0a24e #2a1704'],
    ['golden', 'Golden', 1000, '#edb01c #7d5200 #fffbe8 #1f1608 #ffdc6b #3a2600'],
    ['night', 'Night', 2500, '#2b2621 #0f0c09 #ffe08a #e8791c #57493a #000000'],
  ],
};
const PART = ['body', 'dark', 'light', 'mane', 'mane2', 'line'];
const paint = (e, colours) => colours.split(' ').forEach((c, i) => e.style.setProperty('--r-' + PART[i], c));
const mySkin = () => (S.house === 'slytherin' ? S.skin : S.skinOf[S.house]);
function wearSkin(id) {
  if (S.house === 'slytherin') S.skin = id;
  else S.skinOf = { ...S.skinOf, [S.house]: id };
}
