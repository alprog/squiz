'use strict';

// Question categories, grouped by type.
// A question lists category ids in its `categories` (data/questions/<topic>.js),
// so ids are unique across all types.
// required: every question has at least one category of this type.
// A category may exist before its questions are written.
// A group is a category with `members`: ids of categories of the same type, or of other groups.
// Questions never list a group; a question is in a group if it is in any of its members.
// icon: our small flat SVG (icons/categories/<id>.svg), shown in the stats.
// logo: the large painted picture (categories/*.png), on the choice screen and on badges.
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
        icon: 'icons/categories/natural.svg',
        logo: 'categories/natural.png',
        members: ['physics', 'chemistry', 'biology', 'astronomy', 'medicine'],
      },
      {
        id: 'physics',
        name: 'Физика',
        description: 'Законы природы, силы, свет, звук, электричество и физики.',
        icon: 'icons/categories/physics.svg',
        logo: 'categories/physics.png',
      },
      {
        id: 'chemistry',
        name: 'Химия',
        description: 'Элементы, вещества, реакции и химики.',
        icon: 'icons/categories/chemistry.svg',
        logo: 'categories/chemistry.png',
      },
      {
        id: 'biology',
        name: 'Биология',
        description: 'Клетки, тело человека, растения, генетика и эволюция.',
        icon: 'icons/categories/biology.svg',
        logo: 'categories/biology.png',
      },
      {
        id: 'astronomy',
        name: 'Астрономия',
        description: 'Планеты, Луна, Солнце, звёзды, галактики и астрономы.',
        icon: 'icons/categories/astronomy.svg',
        logo: 'categories/astronomy.png',
      },
      {
        id: 'medicine',
        name: 'Медицина',
        description: 'Болезни, лекарства, обследования, знаменитые медики и история медицины.',
        icon: 'icons/categories/medicine.svg',
        logo: 'icons/categories/medicine.svg', // no painted picture yet
      },
      {
        id: 'animals',
        name: 'Животные',
        description: 'Звери, птицы, рыбы и их повадки.',
        icon: 'icons/categories/animals.svg',
        logo: 'categories/animals.png',
      },
      {
        id: 'geography',
        name: 'География',
        description: 'Страны, столицы, реки, горы и океаны.',
        icon: 'icons/categories/geography.svg',
        logo: 'categories/geography.png',
        members: ['countries', 'nature'],
      },
      {
        id: 'countries',
        name: 'Политическая география',
        description: 'Столицы, государства, города, границы и достопримечательности.',
        icon: 'icons/categories/countries.svg',
        logo: 'categories/countries.png',
      },
      {
        id: 'nature',
        name: 'Физическая география',
        description: 'Материки, горы, реки, озёра, моря, пустыни и острова.',
        icon: 'icons/categories/nature.svg',
        logo: 'categories/nature.png',
      },
      {
        id: 'history',
        name: 'История',
        description: 'События, правители, войны и открытия прошлого.',
        icon: 'icons/categories/history.svg',
        logo: 'categories/history.png',
      },
      {
        id: 'culture',
        name: 'Искусство',
        description: 'Литература, кино, музыка, видеоигры и изобразительное искусство.',
        icon: 'icons/categories/culture.svg',
        logo: 'categories/culture.png',
        members: ['literature', 'cinema', 'music', 'games', 'arts'],
      },
      {
        id: 'literature',
        name: 'Литература',
        description: 'Писатели, книги, герои и цитаты.',
        icon: 'icons/categories/literature.svg',
        logo: 'categories/literature.png',
      },
      {
        id: 'cinema',
        name: 'Кино',
        description: 'Фильмы и мультфильмы, актёры, режиссёры, премии и крылатые фразы.',
        icon: 'icons/categories/cinema.svg',
        logo: 'categories/cinema.png',
      },
      {
        id: 'music',
        name: 'Музыка',
        description: 'Композиторы, исполнители, песни и инструменты.',
        icon: 'icons/categories/music.svg',
        logo: 'categories/music.png',
      },
      {
        id: 'games',
        name: 'Видеоигры',
        description: 'Игры, консоли, персонажи и разработчики.',
        icon: 'icons/categories/games.svg',
        logo: 'categories/games.png',
      },
      {
        id: 'arts',
        icon: 'icons/categories/arts.svg',
        logo: 'categories/art.png',
        name: 'Изобразительное искусство',
        description: 'Живопись, скульптура и архитектура.',
        members: ['painting', 'sculpture', 'architecture'],
      },
      {
        id: 'painting',
        name: 'Живопись',
        description: 'Художники, картины, жанры, техники и краски.',
        icon: 'icons/categories/painting.svg',
        logo: 'icons/categories/painting.svg', // no painted picture yet
      },
      {
        id: 'sculpture',
        name: 'Скульптура',
        description: 'Скульпторы, статуи, памятники и материалы.',
        icon: 'icons/categories/sculpture.svg',
        logo: 'icons/categories/sculpture.svg', // no painted picture yet
      },
      {
        id: 'architecture',
        name: 'Архитектура',
        description: 'Зодчие, здания, стили и архитектурные термины.',
        icon: 'icons/categories/architecture.svg',
        logo: 'icons/categories/architecture.svg', // no painted picture yet
      },
      {
        id: 'cultures',
        name: 'Культуры мира',
        description: 'Кухня, праздники, языки, религии, мифы и поверья разных народов.',
        icon: 'icons/categories/cultures.svg',
        logo: 'icons/categories/cultures.svg', // no painted picture yet
        members: ['food', 'holidays', 'language', 'beliefs'],
      },
      {
        id: 'food',
        name: 'Еда и кухня',
        description: 'Блюда разных стран, продукты и рецепты.',
        icon: 'icons/categories/food.svg',
        logo: 'categories/food.png',
      },
      {
        id: 'holidays',
        name: 'Праздники и традиции',
        description: 'Праздники разных стран, обряды, свадьбы и народные обычаи.',
        icon: 'icons/categories/holidays.svg',
        logo: 'categories/holidays.png',
      },
      {
        id: 'language',
        name: 'Язык и слова',
        description: 'Происхождение слов, фразеологизмы, крылатые выражения, правила и алфавиты.',
        icon: 'icons/categories/language.svg',
        logo: 'categories/language.png',
      },
      {
        id: 'beliefs',
        name: 'Вера',
        description: 'Мифы, религии и поверья.',
        icon: 'icons/categories/beliefs.svg',
        logo: 'categories/beliefs.png',
        members: ['religion', 'myths', 'superstitions'],
      },
      {
        id: 'religion',
        name: 'Религия',
        description: 'Священные книги, пророки, святые, обряды и праздники.',
        icon: 'icons/categories/religion.svg',
        logo: 'categories/religion.png',
      },
      {
        id: 'myths',
        name: 'Мифы',
        description: 'Боги, герои, чудовища и сказочная нечисть.',
        icon: 'icons/categories/myths.svg',
        logo: 'categories/myths.png',
      },
      {
        id: 'superstitions',
        name: 'Поверья',
        description: 'Приметы, гороскопы, гадания, обереги и народные обычаи.',
        icon: 'icons/categories/superstitions.svg',
        logo: 'categories/superstitions.png',
      },
      {
        id: 'society',
        name: 'Общество и люди',
        description: 'Знаменитости, профессии, деньги и спорт.',
        icon: 'icons/categories/society.svg',
        logo: 'icons/categories/society.svg', // no painted picture yet
        members: ['celebrities', 'professions', 'money', 'sport'],
      },
      {
        id: 'celebrities',
        name: 'Знаменитости',
        description: 'Звёзды, их настоящие имена, семьи, прозвища и истории.',
        icon: 'icons/categories/celebrities.svg',
        logo: 'icons/categories/celebrities.svg', // no painted picture yet
      },
      {
        id: 'professions',
        name: 'Профессии',
        description: 'Ремёсла, специальности, старинные занятия и профессии науки.',
        icon: 'icons/categories/professions.svg',
        logo: 'icons/categories/professions.svg', // no painted picture yet
      },
      {
        id: 'money',
        name: 'Деньги и бизнес',
        description: 'Валюты, компании, биржи и экономика.',
        icon: 'icons/categories/money.svg',
        logo: 'categories/money.png',
      },
      {
        id: 'sport',
        name: 'Спорт',
        description: 'Чемпионы, рекорды, правила и турниры.',
        icon: 'icons/categories/sport.svg',
        logo: 'categories/sport.png',
      },
      {
        id: 'tech',
        name: 'Техника',
        description: 'Транспорт, компьютеры, космонавтика и изобретения.',
        icon: 'icons/categories/tech.svg',
        logo: 'icons/categories/tech.svg', // no painted picture yet
        members: ['transport', 'computers', 'cosmonautics', 'inventions'],
      },
      {
        id: 'transport',
        name: 'Транспорт',
        description: 'Машины, поезда, корабли и самолёты.',
        icon: 'icons/categories/transport.svg',
        logo: 'icons/categories/transport.svg', // no painted picture yet
      },
      {
        id: 'computers',
        icon: 'icons/categories/computers.svg',
        logo: 'categories/technology.png',
        name: 'Компьютеры и интернет',
        description: 'Устройства, программы, языки программирования, сеть, соцсети и кибербезопасность.',
      },
      {
        id: 'cosmonautics',
        name: 'Космонавтика',
        description: 'Космонавты, ракеты, корабли, станции и космические аппараты.',
        icon: 'icons/categories/cosmonautics.svg',
        logo: 'categories/cosmonautics.png',
      },
      {
        id: 'inventions',
        name: 'Изобретения',
        description: 'Бытовые приборы, машины, оружие, изобретатели и история техники.',
        icon: 'icons/categories/inventions.svg',
        logo: 'icons/categories/inventions.svg', // no painted picture yet
      },
    ],
  },
  {
    id: 'era',
    name: 'Время',
    categories: [
      {
        id: 'ancient',
        icon: 'icons/categories/ancient.svg',
        logo: 'categories/ancient.png',
        name: 'Древний мир',
        description: 'До падения Рима: древние цивилизации и античность.',
      },
      {
        id: 'medieval',
        icon: 'icons/categories/medieval.svg',
        logo: 'categories/medieval.png',
        name: 'Средневековье',
        description: 'Примерно с V по XV век.',
      },
      {
        id: 'modernAge',
        icon: 'icons/categories/modernAge.svg',
        logo: 'categories/modernAge.png',
        name: 'Новое время',
        description: 'Примерно с XVI по XIX век.',
      },
      {
        id: 'century20',
        icon: 'icons/categories/century20.svg',
        logo: 'categories/century20.png',
        name: 'XX век',
        description: '1901–2000 годы.',
      },
      {
        id: 'century21',
        icon: 'icons/categories/century21.svg',
        logo: 'categories/present.png',
        name: 'XXI век',
        description: 'С 2001 года до наших дней.',
      },
      {
        id: 'future',
        icon: 'icons/categories/future.svg',
        logo: 'categories/future.png',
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
        icon: 'icons/categories/cis.svg',
        logo: 'categories/cis.png',
        name: 'СНГ',
        description: 'Россия и другие страны бывшего СССР.',
      },
      {
        id: 'foreign',
        icon: 'icons/categories/foreign.svg',
        logo: 'categories/foreign.png',
        name: 'Зарубежье',
        description: 'Всё, кроме стран СНГ.',
        members: ['europe', 'asia', 'africa', 'americas', 'oceania'],
      },
      {
        id: 'europe',
        icon: 'icons/categories/europe.svg',
        logo: 'categories/europe.png',
        name: 'Европа',
        description: 'Европа, кроме стран СНГ.',
      },
      {
        id: 'asia',
        icon: 'icons/categories/asia.svg',
        logo: 'categories/asia.png',
        name: 'Азия',
        description: 'Азия, кроме стран СНГ.',
      },
      {
        id: 'africa',
        icon: 'icons/categories/africa.svg',
        logo: 'categories/africa.png',
        name: 'Африка',
        description: 'Страны и народы Африки.',
      },
      {
        id: 'americas',
        icon: 'icons/categories/americas.svg',
        logo: 'categories/americas.png',
        name: 'Америка',
        description: 'Северная, Центральная и Южная Америка.',
      },
      {
        id: 'oceania',
        icon: 'icons/categories/oceania.svg',
        logo: 'categories/oceania.png',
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
        icon: 'icons/categories/real.svg',
        logo: 'categories/real.png',
        name: 'Реальный',
        description: 'То, что есть или было на самом деле.',
      },
      {
        id: 'fiction',
        icon: 'icons/categories/fiction.svg',
        logo: 'categories/fiction.png',
        name: 'Художественный',
        description: 'Книги, фильмы, мифы и игры: выдуманные миры и герои.',
      },
      {
        id: 'abstract',
        icon: 'icons/categories/abstract.svg',
        logo: 'categories/abstract.png',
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
        icon: 'icons/categories/high.svg',
        logo: 'categories/culture2.png',
        name: 'Высокая',
        description: 'Классика и наука: то, что изучают в школе и вузе и хранят в музеях.',
      },
      {
        id: 'folk',
        icon: 'icons/categories/folk.svg',
        logo: 'categories/folk.png',
        name: 'Народная',
        description: 'Фольклор: сказки, былины, обряды, поверья и традиции.',
      },
      {
        id: 'mass',
        icon: 'icons/categories/mass.svg',
        logo: 'categories/mass.png',
        name: 'Массовая',
        description: 'То, что знают все: эстрада, популярное кино, спорт, быт.',
      },
      {
        id: 'geek',
        icon: 'icons/categories/geek.svg',
        logo: 'categories/geek.png',
        name: 'Гиковская',
        description: 'Игры, фантастика, супергерои, аниме, интернет и молодёжная культура.',
      },
    ],
  },
];

// Every category of every type, with the id of its type in `type`.
const CATEGORIES = CATEGORY_TYPES.flatMap((type) =>
  type.categories.map((category) => ({ ...category, type: type.id })));
