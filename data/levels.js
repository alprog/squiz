'use strict';

// Difficulty levels 1–10.
// knownBy: approximate share of adults (in %) who should know the answer.
// questions: [min, max] — how many questions the floor lasts (right or wrong, each one counts);
//   the exact number and where the events go are random for each run (see makeFloorLayout in script.js).
// budget: the floor's price in hearts, the errors expected on it (owner, 2026-12-19, floors.html);
//   makeFloorLayout in script.js spends it on the questions, the special question and the events.
// image: the default portrait; after an answer it turns to *_win (right) or *_lose (wrong)
//   until the next question. moods lists extra variants for a mood (one is picked at random).
// icon: the character's small flat SVG figure (images/icons/characters/NN.svg), shown in the stats.
// Greetings and farewells are story scenes: see data/scenes.js.
// phrases: in-game lines — ask (new question), correct / wrong (player's answer), timeout.
const LEVELS = [
  {
    level: 1,
    name: 'Балбес',
    character: 'Дурковатый пёс',
    description: 'То, что знают все: хватит бытового опыта.',
    knownBy: 99,
    questions: [10, 10],
    budget: 1.2,
    image: 'images/characters/01_default.png',
    icon: 'images/icons/characters/01.svg',
    phrases: {
      ask: ['Гав! Вопрос!', 'Апорт! То есть… отвечай!', 'Я забыл ответ. А ты?', 'Гав-гав! Ну?'],
      correct: ['Гав! Молодец!', 'Ура! А что мы делаем?', 'Хвост сам виляет!', 'Хороший человек!'],
      wrong: ['Гав-ха-ха!', 'Мимо! Как я мимо миски!', 'Ха-ха, печать не грызётся!', 'Даже я знал! Кажется.'],
      timeout: ['Гав? Ты уснул?', 'Я тоже всё забываю!'],
    },
  },
  {
    level: 2,
    name: 'Новичок',
    character: 'Любознательный котёнок',
    description: 'Факты на слуху, знакомые по новостям, фильмам и разговорам.',
    knownBy: 90,
    questions: [10, 10],
    budget: 1.5,
    image: 'images/characters/02_default.png',
    icon: 'images/icons/characters/02.svg',
    phrases: {
      ask: ['Ух ты, новая печать!', 'А эту как снимать?', 'Я бы ни за что не догадался. А ты?', 'Покажи, как ты это делаешь!'],
      correct: ['Ва-а-ау! Откуда ты знаешь?!', 'Ты самый лучший скаут!', 'Я тоже так хочу научиться!', 'Ух ты! Печать треснула!'],
      wrong: ['Ой… не получилось…', 'Печать не поддалась… *шмыг*', 'Ну во-о-от…', 'Ты же сможешь в следующий раз?'],
      timeout: ['Ты задумался? Я тоже так делаю…', 'Ой, время кончилось…'],
    },
  },
  {
    level: 3,
    name: 'Любитель',
    character: 'Смышлёная свинка',
    description: 'Школьная база, которую помнят почти все.',
    knownBy: 80,
    questions: [10, 10],
    budget: 1.8,
    image: 'images/characters/03_default.png',
    icon: 'images/icons/characters/03.svg',
    phrases: {
      ask: ['Так, сейчас… где-то тут было…', 'Это есть в конспекте! Кажется.', 'Ой, а это я не дописала…', 'Вы знаете? Я — почти.'],
      correct: ['Ой, правильно! Записываю!', 'Ура! То есть… кхм, верно.', 'Я так и думала! Почти.', 'Пять! Ой, это же не экзамен…'],
      wrong: ['Ой… я же это записывала…', 'Кажется, я перепутала страницы…', 'Неловко вышло…', 'Простите, это я сбила вас с толку!'],
      timeout: ['Ой, время! Я не успела дописать!', 'Мы… мы задумались.'],
    },
  },
  {
    level: 4,
    name: 'Бывалый',
    character: 'Находчивый барсук',
    description: 'Знания, которые есть у большинства, но не всегда лежат на поверхности.',
    knownBy: 65,
    questions: [10, 10],
    budget: 2.1,
    image: 'images/characters/04_default.png',
    icon: 'images/icons/characters/04.svg',
    phrases: {
      ask: ['Ух, интересная! Как думаешь?', 'Копаем глубже!', 'Вот это задачка! Давай!', 'А если вот так зайти?'],
      correct: ['Да-а-а! Докопались!', 'Вот это я понимаю!', 'Обожаю, когда получается!', 'Ещё! Давай ещё!'],
      wrong: ['Эх, не та нора! Ничего!', 'Ого, не вышло! Интересно почему!', 'Не беда, копаем дальше!', 'Хм! Зайдём с другой стороны!'],
      timeout: ['Эй, не спи — копаем!', 'Время! Ну ничего, ещё накопаем!'],
    },
  },
  {
    level: 5,
    name: 'Знаток',
    character: 'Хитрая лиса',
    description: 'Детали, которые многие успели забыть.',
    knownBy: 50,
    questions: [10, 10],
    budget: 2.4,
    image: 'images/characters/05_default.png',
    icon: 'images/icons/characters/05.svg',
    phrases: {
      ask: ['Ну-ка, удиви меня.', 'Эта с подвохом, дорогуша.', 'Покажи, какой ты умный.', 'Я смотрю, дорогуша.'],
      correct: ['Мм, а ты интересный.', 'Неплохо, дорогуша. Очень неплохо.', 'Умеешь произвести впечатление.', 'Ловко. Мне нравится.'],
      wrong: ['Хм. Я ожидала большего.', 'Ах, дорогуша… жаль.', 'Как разочаровывающе.', 'А я уже начала в тебя верить.'],
      timeout: ['Заставляешь даму ждать?', 'Тик-так, дорогуша.'],
    },
  },
  {
    level: 6,
    name: 'Эксперт',
    character: 'Проницательный енот',
    description: 'Широкий кругозор: выручает привычка читать и замечать детали.',
    knownBy: 35,
    questions: [10, 10],
    budget: 2.8,
    image: 'images/characters/06_default.png',
    icon: 'images/icons/characters/06.svg',
    phrases: {
      ask: ['Так, напарник, следующая.', 'Что думаешь? Я пока в тупике.', 'Держим темп, напарник.', 'Ну-ка, разберём эту.'],
      correct: ['Норм поработали!', 'Вот это командная работа.', 'Чётко, напарник.', 'Есть! Идём дальше.'],
      wrong: ['Ничего, мы в одной лодке.', 'Бывает. Вместе разгребём.', 'Не кисни, напарник.', 'Промах. Держимся.'],
      timeout: ['Напарник, ты со мной?', 'Время ушло. Собрались.'],
    },
  },
  {
    level: 7,
    name: 'Мастер',
    character: 'Искусный ворон',
    description: 'Для тех, кто интересуется темой больше обычного.',
    knownBy: 25,
    questions: [10, 10],
    budget: 3.2,
    image: 'images/characters/07_default.png',
    icon: 'images/icons/characters/07.svg',
    phrases: {
      ask: ['Следующая печать.', 'Сосредоточься.', 'Докладывай.', 'Работаем.'],
      correct: ['Принято.', 'Чисто.', 'Хорошо. Дальше.', 'Печать поддаётся.'],
      wrong: ['Отставить.', 'Ошибка. Собраться.', 'Кар. Неприемлемо.', 'Повторять не буду.'],
      timeout: ['Время вышло. Соберись.', 'Задержка недопустима.'],
    },
  },
  {
    level: 8,
    name: 'Академик',
    character: 'Учёная сова',
    description: 'Нужно по-настоящему увлекаться темой.',
    knownBy: 15,
    questions: [10, 10],
    budget: 3.6,
    image: 'images/characters/08_default.png',
    icon: 'images/icons/characters/08.svg',
    phrases: {
      ask: ['Внимательно, пожалуйста.', 'Не торопитесь. Думайте.', 'Следующий вопрос.', 'Соберитесь, это важно.'],
      correct: ['Верно. Хорошая работа.', 'Отлично. Продолжайте.', 'Именно так.', 'Я знала, что вы справитесь.'],
      wrong: ['Неверно. Не отчаивайтесь.', 'Ошибка. Сделайте выводы.', 'Нет. Спокойно, продолжаем.', 'Увы. Но я по-прежнему в вас верю.'],
      timeout: ['Время вышло. Соберитесь.', 'Нерешительность — тоже ошибка.'],
    },
  },
  {
    level: 9,
    name: 'Профессор',
    character: 'Мудрый осьминог',
    description: 'Для тех, кто глубоко в теме: второстепенные имена, точные даты, внутреннее устройство вещей.',
    knownBy: 5,
    questions: [10, 10],
    budget: 4,
    image: 'images/characters/09_default.png',
    icon: 'images/icons/characters/09.svg',
    phrases: {
      ask: ['Не спеши, друг мой.', 'Ты знаешь больше, чем думаешь.', 'Прислушайся к себе.', 'Эта печать стара, как море.'],
      correct: ['Я горжусь тобой.', 'Вот видишь. Ты сильнее, чем думаешь.', 'Хорошо, друг мой. Очень хорошо.', 'Печать дрогнула. Молодец.'],
      wrong: ['Ничего. Я рядом.', 'Ошибаются все. Даже я.', 'Спокойно. Дыши.', 'Это ещё не конец, друг мой.'],
      timeout: ['Время уходит, но я не тороплю.', 'Не бойся ошибиться.'],
    },
  },
  {
    level: 10,
    name: 'Гений',
    character: 'Всезнающий слон',
    description: 'Редкие факты, известные очень немногим.',
    knownBy: 1,
    questions: [10, 10],
    budget: 4.4,
    image: 'images/characters/10_default.png',
    icon: 'images/icons/characters/10.svg',
    // A right answer always shows the Elephant taking damage (owner, 2026-12-20); 10_win2.png
    // (slumped) is not used.
    phrases: {
      ask: ['Ответь, если посмеешь.', 'Этого не знает никто, кроме меня.', 'Узри своё бессилие.', 'Шар шепчет мне: ты ошибёшься.'],
      correct: ['Невозможно!', 'Ты… ещё пожалеешь!', 'Случайность, смертный!', 'Мой шар… тускнеет?!'],
      wrong: ['Ха-ха-ха! Ничтожество!', 'Так я и предвидел.', 'Склонись, смертный.', 'Королевство будет моим!'],
      timeout: ['Время работает на меня.', 'Страх сковал тебя, смертный?'],
    },
  },
];
