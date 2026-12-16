'use strict';

// Questions whose main topic (the first category) is superstitions: Поверья.
// knownBy: the share of adults, in %, who recall the answer or confidently pick it among the options,
//   without guessing; rounded to 5 (1 and 99 at the ends). It sets the floor (see data/levels.js).
// categories: ids from data/categories.js: topics first (the first one is the main topic),
//   then time, place and world where they apply, then the culture layer where it applies.
// tags: English photo-search tags taken from the question, never from the answer.
// wrong: 3 wrong answers per plausibility level (1 = absurd, 2 = sensible, 3 = tricky).
// Each file adds itself to the shared global QUESTIONS object, keyed by its topic id.
window.QUESTIONS = window.QUESTIONS || {};

QUESTIONS.superstitions = [
  // Known by 99%
  {
    knownBy: 99,
    categories: ['superstitions', 'real', 'folk'],
    question: 'Какого цвета кошка, перебежавшая дорогу, по примете сулит неудачу?',
    tags: ['cat', 'road'],
    correct: 'Чёрная',
    wrong: {
      1: ['Зелёная', 'Фиолетовая', 'Синяя'],
      2: ['Белая', 'Рыжая', 'Серая'],
      3: ['Трёхцветная', 'Дымчатая', 'Пятнистая'],
    },
  },
  {
    knownBy: 99,
    categories: ['superstitions', 'holidays', 'cis', 'fiction', 'folk'],
    question: 'Как зовут бородатого старика, приносящего подарки на Новый год в России?',
    tags: ['newyear', 'gifts'],
    correct: 'Дед Мороз',
    wrong: {
      1: ['Кощей', 'Бармалей', 'Леший'],
      2: ['Санта-Клаус', 'Йоулупукки', 'Пер Ноэль'],
      3: ['Карачун', 'Зюзя', 'Дед Трескун'],
    },
  },
  {
    knownBy: 99,
    categories: ['superstitions', 'holidays', 'cis', 'fiction', 'folk'],
    question: 'Как зовут внучку новогоднего волшебника, сделанную из снега?',
    tags: ['granddaughter', 'snow'],
    correct: 'Снегурочка',
    wrong: {
      1: ['Баба Яга', 'Кикимора', 'Шапокляк'],
      2: ['Алёнушка', 'Василиса', 'Марья-искусница'],
      3: ['Снежная королева', 'Метелица', 'Зимушка'],
    },
  },
  // Known by 95%
  {
    knownBy: 95,
    categories: ['superstitions', 'real', 'folk'],
    question: 'По чему стучат, чтобы не сглазить?',
    tags: ['knock', 'jinx'],
    correct: 'По дереву',
    wrong: {
      1: ['По кастрюле', 'По батарее', 'По арбузу'],
      2: ['По стеклу', 'По железу', 'По камню'],
      3: ['По лбу', 'По пластику', 'По плитке'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'europe', 'americas', 'abstract', 'folk'],
    question: 'Какое число на Западе считают несчастливым?',
    tags: ['unlucky', 'number'],
    correct: '13',
    wrong: {
      1: ['Миллион', 'Ноль', 'Сто'],
      2: ['7', '3', '10'],
      3: ['666', '4', '12'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'animals', 'fiction', 'folk'],
    question: 'Кто, по поверью, приносит детей?',
    tags: ['babies', 'belief'],
    correct: 'Аист',
    wrong: {
      1: ['Пингвин', 'Крокодил', 'Ёжик'],
      2: ['Ворона', 'Голубь', 'Ласточка'],
      3: ['Журавль', 'Цапля', 'Лебедь'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'Что сжигают на Масленицу?',
    tags: ['carnival', 'burn'],
    correct: 'Чучело',
    wrong: {
      1: ['Носки', 'Учебники', 'Чайник'],
      2: ['Дрова', 'Солому', 'Хворост'],
      3: ['Венок', 'Метлу', 'Свечу'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'real', 'folk'],
    question: 'Что вешают над дверью на счастье?',
    tags: ['door', 'luck'],
    correct: 'Подкову',
    wrong: {
      1: ['Сосиску', 'Тапок', 'Утюг'],
      2: ['Колокольчик', 'Венок', 'Икону'],
      3: ['Веник', 'Пучок полыни', 'Сухоцвет'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'food', 'europe', 'fiction', 'folk'],
    question: 'Какое растение отпугивает вампиров?',
    tags: ['vampire', 'plant'],
    correct: 'Чеснок',
    wrong: {
      1: ['Огурец', 'Арбуз', 'Банан'],
      2: ['Лук', 'Перец', 'Хрен'],
      3: ['Осина', 'Шиповник', 'Рябина'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'holidays', 'europe', 'americas', 'real', 'folk'],
    question: 'Какой праздник, когда дети в костюмах ходят по домам и просят сладости?',
    tags: ['costumes', 'candy'],
    correct: 'Хэллоуин',
    wrong: {
      1: ['День налоговика', 'День шахтёра', 'День металлурга'],
      2: ['Масленица', 'Пасха', 'Новый год'],
      3: ['Колядки', 'День мёртвых', 'Пурим'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'Сколько цветов по русской традиции дарят на радостный повод?',
    tags: ['flowers', 'bouquet'],
    correct: 'Нечётное число',
    wrong: {
      1: ['Целый грузовик', 'Ноль', 'Миллион'],
      2: ['Чётное число', 'Ровно десять', 'Дюжину'],
      3: ['Ровно четыре', 'Ровно шесть', 'Ровно восемь'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'professions', 'real', 'folk'],
    question: 'Как называют человека, который составляет гороскопы?',
    tags: ['horoscope'],
    correct: 'Астролог',
    wrong: {
      1: ['Сантехник', 'Повар', 'Таксист'],
      2: ['Экстрасенс', 'Хиромант', 'Нумеролог'],
      3: ['Шаман', 'Медиум', 'Ясновидящий'],
    },
  },
  {
    knownBy: 95,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'Что делают девушки на Святки, чтобы узнать о женихе?',
    tags: ['girls', 'groom'],
    correct: 'Гадают',
    wrong: {
      1: ['Играют в футбол', 'Чинят машину', 'Пилят дрова'],
      2: ['Поют', 'Танцуют', 'Шьют'],
      3: ['Колядуют', 'Постятся', 'Прядут'],
    },
  },
  // Known by 90%
  {
    knownBy: 90,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Сколько знаков зодиака?',
    tags: ['zodiac'],
    correct: 'Двенадцать',
    wrong: {
      1: ['Сто', 'Миллион', 'Два'],
      2: ['Семь', 'Десять', 'Девять'],
      3: ['Тринадцать', 'Одиннадцать', 'Четырнадцать'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'real', 'folk'],
    question: 'Что, по примете, разбить — к семи годам несчастий?',
    tags: ['broken', 'superstition'],
    correct: 'Зеркало',
    wrong: {
      1: ['Арбуз', 'Пельмень', 'Сугроб'],
      2: ['Тарелку', 'Чашку', 'Вазу'],
      3: ['Окно', 'Часы', 'Лампочку'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какой знак зодиака изображают бараном?',
    tags: ['zodiac', 'ram'],
    correct: 'Овен',
    wrong: {
      1: ['Пингвин', 'Ёжик', 'Таракан'],
      2: ['Лев', 'Рак', 'Рыбы'],
      3: ['Телец', 'Козерог', 'Близнецы'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'food', 'europe', 'fiction', 'folk'],
    question: 'Из какого овоща делают фонарь Джека?',
    tags: ['lantern', 'jack'],
    correct: 'Тыква',
    wrong: {
      1: ['Горошек', 'Петрушка', 'Укроп'],
      2: ['Кабачок', 'Арбуз', 'Дыня'],
      3: ['Репа', 'Брюква', 'Свёкла'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'europe', 'fiction', 'folk'],
    question: 'Чем, по поверью, можно убить вампира?',
    tags: ['vampire', 'kill'],
    correct: 'Осиновым колом',
    wrong: {
      1: ['Подушкой', 'Бананом', 'Щекоткой'],
      2: ['Ножом', 'Ядом', 'Топором'],
      3: ['Серебряной пулей', 'Солью', 'Ладаном'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'europe', 'fiction', 'folk'],
    question: 'Чем, по поверью, можно убить оборотня?',
    tags: ['werewolf', 'kill'],
    correct: 'Серебряной пулей',
    wrong: {
      1: ['Подушкой', 'Щекоткой', 'Конфетой'],
      2: ['Ножом', 'Ядом', 'Стрелой'],
      3: ['Осиновым колом', 'Чесноком', 'Святой водой'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'К чему, по примете, свистеть в доме?',
    tags: ['whistle', 'house'],
    correct: 'К безденежью',
    wrong: {
      1: ['К снегопаду', 'К пятёрке', 'К выигрышу'],
      2: ['К ссоре', 'К гостям', 'К болезни'],
      3: ['К дождю', 'К разлуке', 'К пожару'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'real', 'folk'],
    question: 'По чему гадает хиромант?',
    tags: ['fortune', 'teller'],
    correct: 'По ладони',
    wrong: {
      1: ['По пяткам', 'По ушам', 'По носу'],
      2: ['По картам', 'По звёздам', 'По кофе'],
      3: ['По почерку', 'По лицу', 'По родинкам'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'Сколько длится Масленица?',
    tags: ['carnival', 'week'],
    correct: 'Неделю',
    wrong: {
      1: ['Год', 'Минуту', 'Век'],
      2: ['Один день', 'Три дня', 'Месяц'],
      3: ['Десять дней', 'Пять дней', 'Две недели'],
    },
  },
  {
    knownBy: 90,
    categories: ['superstitions', 'holidays', 'cis', 'real', 'folk'],
    question: 'Как называется славянский праздник летнего солнцестояния?',
    tags: ['solstice', 'slavic'],
    correct: 'Иван Купала',
    wrong: {
      1: ['День шахтёра', 'День рыбака', 'Хэллоуин'],
      2: ['Масленица', 'Коляда', 'Радуница'],
      3: ['Семик', 'Троица', 'Спас'],
    },
  },
  // Known by 85%
  {
    knownBy: 85,
    categories: ['superstitions', 'real', 'folk'],
    question: 'Через какое плечо плюют, чтобы не сглазить?',
    tags: ['shoulder', 'spit'],
    correct: 'Через левое',
    wrong: {
      1: ['Через голову', 'Через забор', 'Через трубу'],
      2: ['Через правое', 'Вперёд', 'Назад'],
      3: ['Через оба', 'Под ноги', 'Вверх'],
    },
  },
  {
    knownBy: 85,
    categories: ['superstitions', 'fiction', 'folk'],
    question: 'Сколько листочков у клевера, приносящего счастье?',
    tags: ['clover', 'luck'],
    correct: 'Четыре',
    wrong: {
      1: ['Сто', 'Ноль', 'Миллион'],
      2: ['Три', 'Два', 'Пять'],
      3: ['Шесть', 'Семь', 'Восемь'],
    },
  },
  {
    knownBy: 85,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'К чему, по примете, рассыпать соль?',
    tags: ['salt', 'spill'],
    correct: 'К ссоре',
    wrong: {
      1: ['К снегу', 'К пятёрке', 'К лотерее'],
      2: ['К деньгам', 'К гостям', 'К дождю'],
      3: ['К болезни', 'К разлуке', 'К пожару'],
    },
  },
  {
    knownBy: 85,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'К чему, по примете, чешется левая ладонь?',
    tags: ['palm', 'itch'],
    correct: 'К деньгам',
    wrong: {
      1: ['К снегу', 'К пятёрке', 'К футболу'],
      2: ['К гостям', 'К дороге', 'К ссоре'],
      3: ['К рукопожатию', 'К драке', 'К письму'],
    },
  },
  {
    knownBy: 85,
    categories: ['superstitions', 'europe', 'real', 'folk'],
    question: 'Как называются гадальные карты со «старшими арканами»?',
    tags: ['cards', 'fortune'],
    correct: 'Таро',
    wrong: {
      1: ['Уно', 'Монополия', 'Домино'],
      2: ['Пасьянс', 'Преферанс', 'Бридж'],
      3: ['Ленорман', 'Руны', 'И-цзин'],
    },
  },
  {
    knownBy: 85,
    categories: ['superstitions', 'cis', 'fiction', 'folk'],
    question: 'Что ищут в лесу в самую короткую ночь года?',
    tags: ['forest', 'night'],
    correct: 'Цветок папоротника',
    wrong: {
      1: ['Пельмени', 'Носки', 'Телефон'],
      2: ['Клад', 'Грибы', 'Землянику'],
      3: ['Разрыв-траву', 'Жар-птицу', 'Молодильные яблоки'],
    },
  },
  // Known by 80%
  {
    knownBy: 80,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'Что, по примете, нельзя давать в долг вечером?',
    tags: ['evening', 'loan'],
    correct: 'Деньги',
    wrong: {
      1: ['Слона', 'Самолёт', 'Луну'],
      2: ['Книги', 'Посуду', 'Одежду'],
      3: ['Ключи', 'Часы', 'Зонт'],
    },
  },
  {
    knownBy: 80,
    categories: ['superstitions', 'americas', 'real', 'folk'],
    question: 'Как называется индейский оберег с паутиной и перьями?',
    tags: ['feathers', 'web'],
    correct: 'Ловец снов',
    wrong: {
      1: ['Сачок', 'Мухобойка', 'Авоська'],
      2: ['Тотем', 'Бубен', 'Талисман'],
      3: ['Мандала', 'Вампум', 'Калумет'],
    },
  },
  // Known by 75%
  {
    knownBy: 75,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какой знак зодиака у родившихся 1 января?',
    tags: ['january', 'zodiac'],
    correct: 'Козерог',
    wrong: {
      1: ['Кабачок', 'Бублик', 'Пингвин'],
      2: ['Водолей', 'Стрелец', 'Рыбы'],
      3: ['Телец', 'Дева', 'Рак'],
    },
  },
  {
    knownBy: 75,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какой знак зодиака у родившихся 8 марта?',
    tags: ['march', 'zodiac'],
    correct: 'Рыбы',
    wrong: {
      1: ['Бублик', 'Кабачок', 'Пингвин'],
      2: ['Овен', 'Водолей', 'Телец'],
      3: ['Дева', 'Близнецы', 'Рак'],
    },
  },
  {
    knownBy: 75,
    categories: ['superstitions', 'cis', 'real', 'folk'],
    question: 'Как называются песни, которые поют на Святки, обходя дома?',
    tags: ['carols', 'houses'],
    correct: 'Колядки',
    wrong: {
      1: ['Рэп', 'Гимн', 'Опера'],
      2: ['Частушки', 'Былины', 'Романсы'],
      3: ['Веснянки', 'Купальские', 'Заклички'],
    },
  },
  // Known by 70%
  {
    knownBy: 70,
    categories: ['superstitions', 'real', 'folk'],
    question: 'Что, по примете, упало — к приходу гостя-мужчины?',
    tags: ['guest', 'fall'],
    correct: 'Нож',
    wrong: {
      1: ['Шкаф', 'Самолёт', 'Метеорит'],
      2: ['Тарелка', 'Кружка', 'Чашка'],
      3: ['Вилка', 'Ложка', 'Половник'],
    },
  },
  {
    knownBy: 70,
    categories: ['superstitions', 'americas', 'real', 'folk'],
    question: 'Какое животное, по примете, 2 февраля предсказывает приход весны?',
    tags: ['february', 'spring'],
    correct: 'Сурок',
    wrong: {
      1: ['Пингвин', 'Жираф', 'Крокодил'],
      2: ['Ёж', 'Медведь', 'Барсук'],
      3: ['Бобёр', 'Суслик', 'Хомяк'],
    },
  },
  // Known by 60%
  {
    knownBy: 60,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какой знак зодиака изображают кентавром?',
    tags: ['zodiac', 'centaur'],
    correct: 'Стрелец',
    wrong: {
      1: ['Пингвин', 'Ёжик', 'Таракан'],
      2: ['Козерог', 'Телец', 'Овен'],
      3: ['Скорпион', 'Водолей', 'Близнецы'],
    },
  },
  {
    knownBy: 60,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какой знак зодиака у родившихся 1 мая?',
    tags: ['may', 'zodiac'],
    correct: 'Телец',
    wrong: {
      1: ['Пингвин', 'Бублик', 'Кабачок'],
      2: ['Овен', 'Близнецы', 'Рак'],
      3: ['Дева', 'Козерог', 'Лев'],
    },
  },
  // Known by 50%
  {
    knownBy: 50,
    categories: ['superstitions', 'asia', 'real', 'folk'],
    question: 'Какое животное открывает китайский гороскоп?',
    tags: ['chinese', 'horoscope'],
    correct: 'Крыса',
    wrong: {
      1: ['Пингвин', 'Жираф', 'Кенгуру'],
      2: ['Тигр', 'Дракон', 'Бык'],
      3: ['Кот', 'Белка', 'Хорёк'],
    },
  },
  {
    knownBy: 50,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какой знак зодиака идёт сразу после Девы?',
    tags: ['zodiac', 'order'],
    correct: 'Весы',
    wrong: {
      1: ['Пингвин', 'Бублик', 'Чайник'],
      2: ['Рыбы', 'Овен', 'Близнецы'],
      3: ['Скорпион', 'Лев', 'Стрелец'],
    },
  },
  // Known by 25%
  {
    knownBy: 25,
    categories: ['superstitions', 'asia', 'real', 'folk'],
    question: 'Как называется синий оберег-глаз, популярный в Турции?',
    tags: ['turkey', 'eye'],
    correct: 'Назар',
    wrong: {
      1: ['Бублик', 'Пончик', 'Помидор'],
      2: ['Ловец снов', 'Хамса', 'Амулет'],
      3: ['Глаз Гора', 'Скарабей', 'Анкх'],
    },
  },
  {
    knownBy: 25,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Как называется астрологическая карта на момент рождения?',
    tags: ['birth', 'astrology'],
    correct: 'Натальная карта',
    wrong: {
      1: ['Метрика', 'Справка', 'Паспорт'],
      2: ['Гороскоп', 'Зодиак', 'Эфемериды'],
      3: ['Синастрия', 'Транзит', 'Хорар'],
    },
  },
  // Known by 15%
  {
    knownBy: 15,
    categories: ['superstitions', 'asia', 'real', 'folk'],
    question: 'Какой цвет считается цветом траура в Китае?',
    tags: ['china', 'mourning'],
    correct: 'Белый',
    wrong: {
      1: ['Клетчатый', 'Полосатый', 'Радужный'],
      2: ['Чёрный', 'Серый', 'Фиолетовый'],
      3: ['Красный', 'Жёлтый', 'Синий'],
    },
  },
  {
    knownBy: 15,
    categories: ['superstitions', 'asia', 'real', 'folk'],
    question: 'Какое число считается несчастливым в Китае и Японии?',
    tags: ['china', 'japan'],
    correct: '4',
    wrong: {
      1: ['Миллион', 'Ноль', 'Сто'],
      2: ['13', '7', '3'],
      3: ['8', '6', '2'],
    },
  },
  // Known by 10%
  {
    knownBy: 10,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какое созвездие Солнце пересекает, но астрологи не включают его в зодиак?',
    tags: ['constellation', 'sun'],
    correct: 'Змееносец',
    wrong: {
      1: ['Пингвин', 'Чайник', 'Бублик'],
      2: ['Орион', 'Большая Медведица', 'Кассиопея'],
      3: ['Кит', 'Секстант', 'Волопас'],
    },
  },
  // Known by 5%
  {
    knownBy: 5,
    categories: ['superstitions', 'ancient', 'europe', 'fiction', 'folk'],
    question: 'Какой камень, по поверью древних греков, защищает от опьянения?',
    tags: ['wine', 'stone'],
    correct: 'Аметист',
    wrong: {
      1: ['Кирпич', 'Гравий', 'Щебень'],
      2: ['Рубин', 'Изумруд', 'Сапфир'],
      3: ['Гранат', 'Топаз', 'Опал'],
    },
  },
  {
    knownBy: 5,
    categories: ['superstitions', 'asia', 'africa', 'real', 'folk'],
    question: 'Как называется амулет в виде ладони с глазом в центре?',
    tags: ['palm', 'eye'],
    correct: 'Хамса',
    wrong: {
      1: ['Варежка', 'Перчатка', 'Прихватка'],
      2: ['Ловец снов', 'Подкова', 'Анкх'],
      3: ['Мизрах', 'Мезуза', 'Скарабей'],
    },
  },
  {
    knownBy: 5,
    categories: ['superstitions', 'abstract', 'folk'],
    question: 'Какая планета в современной астрологии управляет Скорпионом?',
    tags: ['scorpio', 'astrology'],
    correct: 'Плутон',
    wrong: {
      1: ['Татуин', 'Набу', 'Пандора'],
      2: ['Венера', 'Юпитер', 'Сатурн'],
      3: ['Марс', 'Нептун', 'Уран'],
    },
  },
  // Known by 1%
  {
    knownBy: 1,
    categories: ['superstitions', 'ancient', 'europe', 'real', 'folk'],
    question: 'Как назывались гадания по полёту птиц в Древнем Риме?',
    tags: ['birds', 'rome'],
    correct: 'Ауспиции',
    wrong: {
      1: ['Аплодисменты', 'Чипсы', 'Пельмени'],
      2: ['Хиромантия', 'Нумерология', 'Астрология'],
      3: ['Сивиллины книги', 'Омены', 'Лектистернии'],
    },
  },
  {
    knownBy: 1,
    categories: ['superstitions', 'ancient', 'asia', 'real', 'folk'],
    question: 'Как называется китайская книга гаданий по 64 гексаграммам?',
    tags: ['hexagrams', 'china'],
    correct: 'И-цзин',
    wrong: {
      1: ['Тамагочи', 'Тетрис', 'Покемон'],
      2: ['Фэншуй', 'Тайцзи', 'Дао'],
      3: ['Ба-цзы', 'Лю-жэнь', 'Тай-и'],
    },
  },
];
