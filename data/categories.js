'use strict';

// Question categories, grouped by type.
// A question lists category ids in its `categories` (data/questions/known-NN.js),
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
        id: 'natural',
        name: 'Естественные науки',
        description: 'Физика, химия, биология, астрономия и медицина.',
        icon: 'categories/natural.png',
        members: ['physics', 'chemistry', 'biology', 'astronomy', 'medicine'],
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
        id: 'astronomy',
        name: 'Астрономия',
        description: 'Планеты, Луна, Солнце, звёзды, галактики и астрономы.',
        icon: 'categories/astronomy.png',
      },
      {
        id: 'medicine',
        name: 'Медицина',
        description: 'Болезни, лекарства, обследования, знаменитые медики и история медицины.',
        icon: 'categories/medicine.png',
      },
      {
        id: 'animals',
        name: 'Животные',
        description: 'Звери, птицы, рыбы и их повадки.',
        icon: 'categories/animals.png',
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
        name: 'Политическая география',
        description: 'Столицы, государства, города, границы и достопримечательности.',
        icon: 'categories/countries.png',
      },
      {
        id: 'nature',
        name: 'Физическая география',
        description: 'Материки, горы, реки, озёра, моря, пустыни и острова.',
        icon: 'categories/nature.png',
      },
      {
        id: 'history',
        name: 'История',
        description: 'События, правители, войны и открытия прошлого.',
        icon: 'categories/history.png',
      },
      {
        id: 'culture',
        name: 'Искусство',
        description: 'Литература, кино, музыка, видеоигры и изобразительное искусство.',
        icon: 'categories/culture.png',
        members: ['literature', 'cinema', 'music', 'games', 'arts'],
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
        id: 'games',
        name: 'Видеоигры',
        description: 'Игры, консоли, персонажи и разработчики.',
        icon: 'categories/games.png',
      },
      {
        id: 'arts',
        icon: 'categories/art.png',
        name: 'Изобразительное искусство',
        description: 'Живопись, скульптура и архитектура.',
        members: ['painting', 'sculpture', 'architecture'],
      },
      {
        id: 'painting',
        name: 'Живопись',
        description: 'Художники, картины, жанры, техники и краски.',
        icon: 'categories/painting.png',
      },
      {
        id: 'sculpture',
        name: 'Скульптура',
        description: 'Скульпторы, статуи, памятники и материалы.',
        icon: 'categories/sculpture.png',
      },
      {
        id: 'architecture',
        name: 'Архитектура',
        description: 'Зодчие, здания, стили и архитектурные термины.',
        icon: 'categories/architecture.png',
      },
      {
        id: 'cultures',
        name: 'Культуры мира',
        description: 'Кухня, праздники, языки, религии, мифы и поверья разных народов.',
        icon: 'categories/cultures.png',
        members: ['food', 'holidays', 'language', 'beliefs'],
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
      {
        id: 'beliefs',
        name: 'Вера',
        description: 'Мифы, религии и поверья.',
        icon: 'categories/beliefs.png',
        members: ['religion', 'myths', 'superstitions'],
      },
      {
        id: 'religion',
        name: 'Религия',
        description: 'Священные книги, пророки, святые, обряды и праздники.',
        icon: 'categories/religion.png',
      },
      {
        id: 'myths',
        name: 'Мифы',
        description: 'Боги, герои, чудовища и сказочная нечисть.',
        icon: 'categories/myths.png',
      },
      {
        id: 'superstitions',
        name: 'Поверья',
        description: 'Приметы, гороскопы, гадания, обереги и народные обычаи.',
        icon: 'categories/superstitions.png',
      },
      {
        id: 'society',
        name: 'Общество и люди',
        description: 'Знаменитости, профессии, деньги и спорт.',
        icon: 'categories/society.png',
        members: ['celebrities', 'professions', 'money', 'sport'],
      },
      {
        id: 'celebrities',
        name: 'Знаменитости',
        description: 'Звёзды, их настоящие имена, семьи, прозвища и истории.',
        icon: 'categories/celebrities.png',
      },
      {
        id: 'professions',
        name: 'Профессии',
        description: 'Ремёсла, специальности, старинные занятия и профессии науки.',
        icon: 'categories/professions.png',
      },
      {
        id: 'money',
        name: 'Деньги и бизнес',
        description: 'Валюты, компании, биржи и экономика.',
        icon: 'categories/money.png',
      },
      {
        id: 'sport',
        name: 'Спорт',
        description: 'Чемпионы, рекорды, правила и турниры.',
        icon: 'categories/sport.png',
      },
      {
        id: 'tech',
        name: 'Техника',
        description: 'Транспорт, компьютеры, космонавтика и изобретения.',
        icon: 'categories/tech.png',
        members: ['transport', 'computers', 'cosmonautics', 'inventions'],
      },
      {
        id: 'transport',
        name: 'Транспорт',
        description: 'Машины, поезда, корабли и самолёты.',
        icon: 'categories/transport.png',
      },
      {
        id: 'computers',
        icon: 'categories/technology.png',
        name: 'Компьютеры и интернет',
        description: 'Устройства, программы, языки программирования, сеть, соцсети и кибербезопасность.',
      },
      {
        id: 'cosmonautics',
        name: 'Космонавтика',
        description: 'Космонавты, ракеты, корабли, станции и космические аппараты.',
        icon: 'categories/cosmonautics.png',
      },
      {
        id: 'inventions',
        name: 'Изобретения',
        description: 'Бытовые приборы, машины, оружие, изобретатели и история техники.',
        icon: 'categories/inventions.png',
      },
    ],
  },
  {
    id: 'era',
    name: 'Время',
    categories: [
      {
        id: 'ancient',
        icon: 'categories/ancient.png',
        name: 'Древний мир',
        description: 'До падения Рима: древние цивилизации и античность.',
      },
      {
        id: 'medieval',
        icon: 'categories/medieval.png',
        name: 'Средневековье',
        description: 'Примерно с V по XV век.',
      },
      {
        id: 'modernAge',
        icon: 'categories/modernAge.png',
        name: 'Новое время',
        description: 'Примерно с XVI по XIX век.',
      },
      {
        id: 'century20',
        icon: 'categories/century20.png',
        name: 'XX век',
        description: '1901–2000 годы.',
      },
      {
        id: 'century21',
        icon: 'categories/present.png',
        name: 'XXI век',
        description: 'С 2001 года до наших дней.',
      },
      {
        id: 'future',
        icon: 'categories/future.png',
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
        icon: 'categories/cis.png',
        name: 'СНГ',
        description: 'Россия и другие страны бывшего СССР.',
      },
      {
        id: 'foreign',
        icon: 'categories/foreign.png',
        name: 'Зарубежье',
        description: 'Всё, кроме стран СНГ.',
        members: ['europe', 'asia', 'africa', 'americas', 'oceania'],
      },
      {
        id: 'europe',
        icon: 'categories/europe.png',
        name: 'Европа',
        description: 'Европа, кроме стран СНГ.',
      },
      {
        id: 'asia',
        icon: 'categories/asia.png',
        name: 'Азия',
        description: 'Азия, кроме стран СНГ.',
      },
      {
        id: 'africa',
        icon: 'categories/africa.png',
        name: 'Африка',
        description: 'Страны и народы Африки.',
      },
      {
        id: 'americas',
        icon: 'categories/americas.png',
        name: 'Америка',
        description: 'Северная, Центральная и Южная Америка.',
      },
      {
        id: 'oceania',
        icon: 'categories/oceania.png',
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
        icon: 'categories/real.png',
        name: 'Реальный',
        description: 'То, что есть или было на самом деле.',
      },
      {
        id: 'fiction',
        icon: 'categories/fiction.png',
        name: 'Художественный',
        description: 'Книги, фильмы, мифы и игры: выдуманные миры и герои.',
      },
      {
        id: 'abstract',
        icon: 'categories/abstract.png',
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
        icon: 'categories/culture2.png',
        name: 'Высокая',
        description: 'Классика и наука: то, что изучают в школе и вузе и хранят в музеях.',
      },
      {
        id: 'folk',
        icon: 'categories/folk.png',
        name: 'Народная',
        description: 'Фольклор: сказки, былины, обряды, поверья и традиции.',
      },
      {
        id: 'mass',
        icon: 'categories/mass.png',
        name: 'Массовая',
        description: 'То, что знают все: эстрада, популярное кино, спорт, быт.',
      },
      {
        id: 'geek',
        icon: 'categories/geek.png',
        name: 'Гиковская',
        description: 'Игры, фантастика, супергерои, аниме, интернет и молодёжная культура.',
      },
    ],
  },
];

// Every category of every type, with the id of its type in `type`.
const CATEGORIES = CATEGORY_TYPES.flatMap((type) =>
  type.categories.map((category) => ({ ...category, type: type.id })));
