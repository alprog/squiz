'use strict';

// Question categories, grouped by type.
// A question lists category ids in its `categories` (data/questions/level-NN.js),
// so ids are unique across all types.
// required: every question has at least one category of this type.
// A category may exist before its questions are written.
// A group is a category with `members`: ids of categories of the same type, or of other groups.
// Questions never list a group; a question is in a group if it is in any of its members.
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
        members: ['countries', 'nature'],
      },
      {
        id: 'countries',
        name: 'Страны и города',
        description: 'Столицы, государства, города, границы и достопримечательности.',
        icon: 'categories/countries.png',
      },
      {
        id: 'nature',
        name: 'Природа Земли',
        description: 'Материки, горы, реки, озёра, моря, пустыни и острова.',
        icon: 'categories/nature.png',
      },
      {
        id: 'culture',
        name: 'Культура',
        description: 'Литература, кино, музыка и видеоигры.',
        icon: 'categories/culture.png',
        members: ['literature', 'cinema', 'music', 'games'],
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
        description: 'Естественные науки и космос.',
        icon: 'categories/science.png',
        members: ['natural', 'space'],
      },
      {
        id: 'natural',
        name: 'Естественные науки',
        description: 'Физика, химия и биология.',
        icon: 'categories/natural.png',
        members: ['physics', 'chemistry', 'biology'],
      },
      {
        id: 'physics',
        name: 'Физика',
        description: 'Законы природы, силы, свет, звук, электричество и физики.',
        icon: 'categories/physics.png',
      },
      {
        id: 'chemistry',
        name: 'Химия',
        description: 'Элементы, вещества, реакции и химики.',
        icon: 'categories/chemistry.png',
      },
      {
        id: 'biology',
        name: 'Биология',
        description: 'Клетки, тело человека, растения, генетика и эволюция.',
        icon: 'categories/biology.png',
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
        name: 'Вера',
        description: 'Мифы, религии и поверья.',
        icon: 'categories/beliefs.png',
        members: ['religion', 'myths', 'superstitions'],
      },
      {
        id: 'myths',
        name: 'Мифы',
        description: 'Боги, герои, чудовища и сказочная нечисть.',
        icon: 'categories/myths.png',
      },
      {
        id: 'religion',
        name: 'Религия',
        description: 'Священные книги, пророки, святые, обряды и праздники.',
        icon: 'categories/religion.png',
      },
      {
        id: 'superstitions',
        name: 'Поверья',
        description: 'Приметы, гороскопы, гадания, обереги и народные обычаи.',
        icon: 'categories/superstitions.png',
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
        members: ['astronomy', 'cosmonautics'],
      },
      {
        id: 'astronomy',
        name: 'Астрономия',
        description: 'Планеты, Луна, Солнце, звёзды, галактики и астрономы.',
        icon: 'categories/astronomy.png',
      },
      {
        id: 'cosmonautics',
        name: 'Космонавтика',
        description: 'Космонавты, ракеты, корабли, станции и космические аппараты.',
        icon: 'categories/cosmonautics.png',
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
      {
        id: 'holidays',
        name: 'Праздники и традиции',
        description: 'Праздники разных стран, обряды, свадьбы и народные обычаи.',
        icon: 'categories/holidays.png',
      },
      {
        id: 'language',
        name: 'Язык и слова',
        description: 'Происхождение слов, фразеологизмы, крылатые выражения, правила и алфавиты.',
        icon: 'categories/language.png',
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
        id: 'foreign',
        name: 'Зарубежье',
        description: 'Всё, кроме стран СНГ.',
        members: ['europe', 'asia', 'africa', 'americas', 'oceania'],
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
  {
    id: 'layer',
    name: 'Пласт культуры',
    categories: [
      {
        id: 'high',
        name: 'Высокая',
        description: 'Классика и наука: то, что изучают в школе и вузе и хранят в музеях.',
      },
      {
        id: 'folk',
        name: 'Народная',
        description: 'Фольклор: сказки, былины, обряды, поверья и традиции.',
      },
      {
        id: 'mass',
        name: 'Массовая',
        description: 'То, что знают все: эстрада, популярное кино, спорт, быт.',
      },
      {
        id: 'geek',
        name: 'Гиковская',
        description: 'Игры, фантастика, супергерои, аниме, интернет и молодёжная культура.',
      },
    ],
  },
];

// Every category of every type, with the id of its type in `type`.
const CATEGORIES = CATEGORY_TYPES.flatMap((type) =>
  type.categories.map((category) => ({ ...category, type: type.id })));
