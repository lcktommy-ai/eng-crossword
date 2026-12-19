import type { LevelDefinition } from '../engine/types';

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    title: 'Fruit Basket 水果籃',
    difficulty: 'easy',
    rows: 7,
    cols: 7,
    words: [
      {
        id: 'l1-apple',
        word: 'APPLE',
        direction: 'across',
        row: 2,
        col: 0,
        meaningZh: '蘋果',
        phonetic: '/ˈæp.əl/',
        exampleEn: 'I eat a fresh red apple every morning.',
      },
      {
        id: 'l1-banana',
        word: 'BANANA',
        direction: 'down',
        row: 1,
        col: 0,
        meaningZh: '香蕉',
        phonetic: '/bəˈnɑː.nə/',
        exampleEn: 'Monkeys love eating sweet yellow bananas.',
      },
      {
        id: 'l1-pear',
        word: 'PEAR',
        direction: 'down',
        row: 1,
        col: 4,
        meaningZh: '梨子',
        phonetic: '/peər/',
        exampleEn: 'This green pear is very juicy.',
      },
      {
        id: 'l1-berry',
        word: 'BERRY',
        direction: 'across',
        row: 4,
        col: 2,
        meaningZh: '莓果',
        phonetic: '/ˈber.i/',
        exampleEn: 'She put a sweet berry on the cake.',
      },
    ],
    blanks: [
      { row: 2, col: 2 }, // P
      { row: 2, col: 4 }, // E (APPLE x PEAR)
      { row: 3, col: 0 }, // N
      { row: 5, col: 0 }, // N (duplicate N)
      { row: 4, col: 4 }, // R (PEAR x BERRY)
      { row: 4, col: 6 }, // Y
    ],
    distractors: [],
  },
  {
    id: 2,
    title: 'Study Desk 書桌用品',
    difficulty: 'easy',
    rows: 8,
    cols: 9,
    words: [
      {
        id: 'l2-clipboard',
        word: 'CLIPBOARD',
        direction: 'across',
        row: 3,
        col: 0,
        meaningZh: '寫字夾板；剪貼簿',
        phonetic: '/ˈklɪp.bɔːrd/',
        exampleEn: 'The teacher held a checklist on a clipboard.',
      },
      {
        id: 'l2-chalk',
        word: 'CHALK',
        direction: 'down',
        row: 3,
        col: 0,
        meaningZh: '粉筆',
        phonetic: '/tʃɔːk/',
        exampleEn: 'He wrote the answer with white chalk.',
      },
      {
        id: 'l2-map',
        word: 'MAP',
        direction: 'down',
        row: 1,
        col: 3,
        meaningZh: '地圖',
        phonetic: '/mæp/',
        exampleEn: 'We checked the map to find the library.',
      },
      {
        id: 'l2-book',
        word: 'BOOK',
        direction: 'down',
        row: 3,
        col: 4,
        meaningZh: '書本',
        phonetic: '/bʊk/',
        exampleEn: 'This English book has fun pictures.',
      },
      {
        id: 'l2-desk',
        word: 'DESK',
        direction: 'down',
        row: 3,
        col: 8,
        meaningZh: '書桌；課桌',
        phonetic: '/desk/',
        exampleEn: 'Keep your desk neat and tidy.',
      },
    ],
    blanks: [
      { row: 3, col: 0 }, // C (CLIPBOARD x CHALK)
      { row: 3, col: 1 }, // L
      { row: 3, col: 3 }, // P (CLIPBOARD x MAP)
      { row: 3, col: 5 }, // O
      { row: 3, col: 7 }, // R
      { row: 5, col: 4 }, // O (duplicate O)
      { row: 5, col: 8 }, // S
      { row: 6, col: 0 }, // L (duplicate L)
    ],
    distractors: [],
  },
  {
    id: 3,
    title: 'Daily Weather 天氣日常',
    difficulty: 'medium',
    rows: 7,
    cols: 7,
    words: [
      {
        id: 'l3-weather',
        word: 'WEATHER',
        direction: 'across',
        row: 2,
        col: 0,
        meaningZh: '天氣',
        phonetic: '/ˈweð.ər/',
        exampleEn: 'The weather is sunny and warm today.',
      },
      {
        id: 'l3-wind',
        word: 'WIND',
        direction: 'down',
        row: 2,
        col: 0,
        meaningZh: '風',
        phonetic: '/wɪnd/',
        exampleEn: 'A cool wind blew through the trees.',
      },
      {
        id: 'l3-storm',
        word: 'STORM',
        direction: 'down',
        row: 1,
        col: 3,
        meaningZh: '暴風雨',
        phonetic: '/stɔːrm/',
        exampleEn: 'Stay indoors during the heavy storm.',
      },
      {
        id: 'l3-rain',
        word: 'RAIN',
        direction: 'across',
        row: 4,
        col: 3,
        meaningZh: '雨；下雨',
        phonetic: '/reɪn/',
        exampleEn: 'Bring an umbrella in case of rain.',
      },
    ],
    blanks: [
      { row: 2, col: 0 }, // W (WEATHER x WIND)
      { row: 2, col: 2 }, // A
      { row: 2, col: 3 }, // T (WEATHER x STORM)
      { row: 2, col: 6 }, // R
      { row: 4, col: 0 }, // N
      { row: 4, col: 3 }, // R (STORM x RAIN)
      { row: 4, col: 5 }, // I
      { row: 5, col: 3 }, // M
    ],
    distractors: ['Z'],
  },
  {
    id: 4,
    title: 'Travel & City 旅遊與城市',
    difficulty: 'medium',
    rows: 8,
    cols: 8,
    words: [
      {
        id: 'l4-airport',
        word: 'AIRPORT',
        direction: 'across',
        row: 3,
        col: 0,
        meaningZh: '機場',
        phonetic: '/ˈeər.pɔːrt/',
        exampleEn: 'We arrived at the airport two hours early.',
      },
      {
        id: 'l4-boat',
        word: 'BOAT',
        direction: 'down',
        row: 0,
        col: 6,
        meaningZh: '小船',
        phonetic: '/boʊt/',
        exampleEn: 'They crossed the lake in a wooden boat.',
      },
      {
        id: 'l4-shop',
        word: 'SHOP',
        direction: 'across',
        row: 1,
        col: 4,
        meaningZh: '商店',
        phonetic: '/ʃɑːp/',
        exampleEn: 'Let us buy snacks at the corner shop.',
      },
      {
        id: 'l4-plane',
        word: 'PLANE',
        direction: 'down',
        row: 3,
        col: 3,
        meaningZh: '飛機',
        phonetic: '/pleɪn/',
        exampleEn: 'The plane landed smoothly on time.',
      },
      {
        id: 'l4-gate',
        word: 'GATE',
        direction: 'across',
        row: 7,
        col: 0,
        meaningZh: '登機門；大門',
        phonetic: '/ɡeɪt/',
        exampleEn: 'Our flight departs from gate twelve.',
      },
      {
        id: 'l4-room',
        word: 'ROOM',
        direction: 'down',
        row: 3,
        col: 5,
        meaningZh: '房間',
        phonetic: '/ruːm/',
        exampleEn: 'Our hotel room has a great city view.',
      },
    ],
    blanks: [
      { row: 1, col: 6 }, // O (SHOP x BOAT)
      { row: 3, col: 0 }, // A
      { row: 3, col: 3 }, // P (AIRPORT x PLANE)
      { row: 3, col: 5 }, // R (AIRPORT x ROOM)
      { row: 3, col: 6 }, // T (AIRPORT x BOAT)
      { row: 5, col: 3 }, // A
      { row: 5, col: 5 }, // O
      { row: 7, col: 3 }, // E (PLANE x GATE)
    ],
    distractors: ['K', 'V'],
  },
  {
    id: 5,
    title: 'Kitchen & Cooking 廚房料理',
    difficulty: 'hard',
    rows: 7,
    cols: 9,
    words: [
      {
        id: 'l5-kitchen',
        word: 'KITCHEN',
        direction: 'across',
        row: 1,
        col: 0,
        meaningZh: '廚房',
        phonetic: '/ˈkɪtʃ.ən/',
        exampleEn: 'The kitchen smells like freshly baked bread.',
      },
      {
        id: 'l5-knife',
        word: 'KNIFE',
        direction: 'down',
        row: 1,
        col: 0,
        meaningZh: '刀子',
        phonetic: '/naɪf/',
        exampleEn: 'Be careful when holding a sharp knife.',
      },
      {
        id: 'l5-cook',
        word: 'COOK',
        direction: 'down',
        row: 1,
        col: 3,
        meaningZh: '烹飪；廚師',
        phonetic: '/kʊk/',
        exampleEn: 'My dad loves to cook dinner on Sundays.',
      },
      {
        id: 'l5-fork',
        word: 'FORK',
        direction: 'across',
        row: 4,
        col: 0,
        meaningZh: '叉子',
        phonetic: '/fɔːrk/',
        exampleEn: 'Please pass me a clean fork.',
      },
      {
        id: 'l5-napkin',
        word: 'NAPKIN',
        direction: 'down',
        row: 1,
        col: 6,
        meaningZh: '餐巾紙',
        phonetic: '/ˈnæp.kɪn/',
        exampleEn: 'Wipe your hands with a paper napkin.',
      },
      {
        id: 'l5-pan',
        word: 'PAN',
        direction: 'across',
        row: 3,
        col: 6,
        meaningZh: '平底鍋',
        phonetic: '/pæn/',
        exampleEn: 'Heat a little oil in the frying pan.',
      },
    ],
    blanks: [
      { row: 1, col: 0 }, // K (KITCHEN x KNIFE)
      { row: 1, col: 3 }, // C (KITCHEN x COOK)
      { row: 1, col: 6 }, // N (KITCHEN x NAPKIN)
      { row: 2, col: 3 }, // O
      { row: 3, col: 0 }, // I
      { row: 3, col: 6 }, // P (NAPKIN x PAN)
      { row: 4, col: 0 }, // F (KNIFE x FORK)
      { row: 4, col: 3 }, // K (COOK x FORK)
      { row: 5, col: 6 }, // I
    ],
    distractors: ['Q', 'W'],
  },
  {
    id: 6,
    title: 'Nature & Adventure 自然探險',
    difficulty: 'hard',
    rows: 6,
    cols: 9,
    words: [
      {
        id: 'l6-sky',
        word: 'SKY',
        direction: 'across',
        row: 0,
        col: 3,
        meaningZh: '天空',
        phonetic: '/skaɪ/',
        exampleEn: 'Look at the bright stars in the night sky.',
      },
      {
        id: 'l6-sun',
        word: 'SUN',
        direction: 'down',
        row: 0,
        col: 3,
        meaningZh: '太陽',
        phonetic: '/sʌn/',
        exampleEn: 'The morning sun warmed our faces.',
      },
      {
        id: 'l6-mountain',
        word: 'MOUNTAIN',
        direction: 'across',
        row: 2,
        col: 0,
        meaningZh: '高山',
        phonetic: '/ˈmaʊn.tən/',
        exampleEn: 'We hiked up the tall mountain trail.',
      },
      {
        id: 'l6-map',
        word: 'MAP',
        direction: 'down',
        row: 2,
        col: 0,
        meaningZh: '地圖',
        phonetic: '/mæp/',
        exampleEn: 'Follow the trail marked on the map.',
      },
      {
        id: 'l6-tree',
        word: 'TREE',
        direction: 'down',
        row: 2,
        col: 4,
        meaningZh: '樹木',
        phonetic: '/triː/',
        exampleEn: 'Birds sang softly in the old oak tree.',
      },
      {
        id: 'l6-nest',
        word: 'NEST',
        direction: 'down',
        row: 2,
        col: 7,
        meaningZh: '鳥巢',
        phonetic: '/nest/',
        exampleEn: 'Two tiny eggs rested inside the nest.',
      },
      {
        id: 'l6-earth',
        word: 'EARTH',
        direction: 'across',
        row: 5,
        col: 4,
        meaningZh: '地球；泥土',
        phonetic: '/ɜːrθ/',
        exampleEn: 'We must protect our planet Earth.',
      },
    ],
    blanks: [
      { row: 0, col: 3 }, // S (SKY x SUN)
      { row: 0, col: 5 }, // Y
      { row: 2, col: 0 }, // M (MOUNTAIN x MAP)
      { row: 2, col: 3 }, // N (MOUNTAIN x SUN)
      { row: 2, col: 4 }, // T (MOUNTAIN x TREE)
      { row: 2, col: 6 }, // I
      { row: 2, col: 7 }, // N (MOUNTAIN x NEST)
      { row: 4, col: 4 }, // E
      { row: 5, col: 4 }, // E (TREE x EARTH)
      { row: 5, col: 7 }, // T (NEST x EARTH)
    ],
    distractors: ['B', 'L', 'Z'],
  },
];

export function getLevelById(id: number): LevelDefinition | undefined {
  return LEVELS.find((level) => level.id === id);
}
