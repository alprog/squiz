'use strict';

// Question categories, grouped by type.
// A question lists category ids in its `categories` (data/questions/level-NN.js),
// so ids are unique across all types.
// required: every question has at least one category of this type.
// A category may exist before its questions are written.
const CATEGORY_TYPES = [
  {
    id: 'topic',
    name: 'Тема',
    required: true,
    categories: [
      {
        id: 'history',
        name: 'История',
        description: 'События, правители, войны и открытия прошлого.',
        icon: 'categories/history.png',
      },
      {
        id: 'geography',
        name: 'География',
        description: 'Страны, столицы, реки, горы и океаны.',
        icon: 'categories/geography.png',
      },
      {
        id: 'literature',
        name: 'Литература',
        description: 'Писатели, книги, герои и цитаты.',
        icon: 'categories/literature.png',
      },
      {
        id: 'cinema',
        name: 'Кино',
        description: 'Фильмы и мультфильмы, актёры, режиссёры, премии и крылатые фразы.',
        icon: 'categories/cinema.png',
      },
      {
        id: 'music',
        name: 'Музыка',
        description: 'Композиторы, исполнители, песни и инструменты.',
        icon: 'categories/music.png',
      },
      {
        id: 'science',
        name: 'Наука',
        description: 'Открытия, учёные, изобретения и законы природы.',
        icon: 'categories/science.png',
      },
      {
        id: 'animals',
        name: 'Животные',
        description: 'Звери, птицы, рыбы и их повадки.',
        icon: 'categories/animals.png',
      },
      {
        id: 'sport',
        name: 'Спорт',
        description: 'Чемпионы, рекорды, правила и турниры.',
        icon: 'categories/sport.png',
      },
      {
        id: 'games',
        name: 'Видеоигры',
        description: 'Игры, консоли, персонажи и разработчики.',
        icon: 'categories/games.png',
      },
      {
        id: 'beliefs',
        name: 'Мифы и религии',
        description: 'Боги, легенды, религии, приметы и гороскопы.',
        icon: 'categories/beliefs.png',
      },
      {
        id: 'money',
        name: 'Деньги и бизнес',
        description: 'Валюты, компании, биржи и экономика.',
        icon: 'categories/money.png',
      },
      {
        id: 'space',
        name: 'Космос',
        description: 'Планеты, звёзды, галактики, Вселенная и полёты в космос.',
        icon: 'categories/space.png',
      },
      {
        id: 'transport',
        name: 'Транспорт',
        description: 'Машины, поезда, корабли и самолёты.',
        icon: 'categories/transport.png',
      },
      {
        id: 'celebrities',
        name: 'Знаменитости',
        description: 'Звёзды, их настоящие имена, семьи, прозвища и истории.',
        icon: 'categories/celebrities.png',
      },
      {
        id: 'food',
        name: 'Еда и кухня',
        description: 'Блюда разных стран, продукты и рецепты.',
        icon: 'categories/food.png',
      },
    ],
  },
  {
    id: 'era',
    name: 'Время',
    categories: [
      {
        id: 'ancient',
        name: 'Древний мир',
        description: 'До падения Рима: древние цивилизации и античность.',
      },
      {
        id: 'medieval',
        name: 'Средневековье',
        description: 'Примерно с V по XV век.',
      },
      {
        id: 'modernAge',
        name: 'Новое время',
        description: 'Примерно с XVI по XIX век.',
      },
      {
        id: 'century20',
        name: 'XX век',
        description: '1901–2000 годы.',
      },
      {
        id: 'century21',
        name: 'XXI век',
        description: 'С 2001 года до наших дней.',
      },
      {
        id: 'future',
        name: 'Будущее',
        description: 'Прогнозы, фантастика и то, чего ещё не было.',
      },
    ],
  },
  {
    id: 'place',
    name: 'Место',
    categories: [
      {
        id: 'cis',
        name: 'СНГ',
        description: 'Россия и другие страны бывшего СССР.',
      },
      {
        id: 'europe',
        name: 'Европа',
        description: 'Европа, кроме стран СНГ.',
      },
      {
        id: 'asia',
        name: 'Азия',
        description: 'Азия, кроме стран СНГ.',
      },
      {
        id: 'africa',
        name: 'Африка',
        description: 'Страны и народы Африки.',
      },
      {
        id: 'americas',
        name: 'Америка',
        description: 'Северная, Центральная и Южная Америка.',
      },
      {
        id: 'oceania',
        name: 'Океания и Антарктида',
        description: 'Австралия, острова Тихого океана и Антарктида.',
      },
    ],
  },
  {
    id: 'world',
    name: 'Мир',
    categories: [
      {
        id: 'real',
        name: 'Реальный',
        description: 'То, что есть или было на самом деле.',
      },
      {
        id: 'fiction',
        name: 'Художественный',
        description: 'Книги, фильмы, мифы и игры: выдуманные миры и герои.',
      },
      {
        id: 'abstract',
        name: 'Абстрактный',
        description: 'Числа, понятия, правила и законы.',
      },
    ],
  },
];

// Every category of every type, with the id of its type in `type`.
const CATEGORIES = CATEGORY_TYPES.flatMap((type) =>
  type.categories.map((category) => ({ ...category, type: type.id })));
