'use strict';

// Story scenes, shown on the talk screen before and after floors.
//
// id: unique name; for a once-scene it is remembered in the browser as already seen.
// when: the moment the scene plays at:
//   runStart   — before the first floor of a run;
//   floorStart — when the player arrives at a floor (instead of a greeting);
//   floorWin   — after the player passes a floor (not the last one);
//   runLose    — after the run is lost on a floor;
//   runWin     — after the last floor is passed.
// floor: the floor the scene belongs to; without it the scene fits any floor.
// once: true — a one-time story scene: it is shown the first time it fits and never again.
// minRank / maxRank: the player's rank the scene needs — the highest floor reached in earlier
//   runs (0 before the first run). Lets characters treat a novice and a veteran differently.
// title: the caption above the picture; by default "Этаж N · <level name>".
// lines: what is said, one line per screen:
//   who:  the speaker's level (1 — Пёс … 10 — Слон);
//   mood: the speaker's picture — 'default', 'win' (the player did well), 'lose' (the player
//         failed); default when absent;
//   text: the line;
//   replies: the player's answer buttons; any of them goes on. Default: «Дальше».
//
// Which scene plays: of the scenes that fit, the first once-scene not seen yet;
// otherwise a random repeatable one; if none fits, nothing is shown.
const SCENES = [
  // ---------- Prologue ----------
  {
    id: 'intro',
    when: 'runStart',
    once: true,
    title: 'Пролог',
    lines: [
      { who: 8, text: 'Подойдите. Я профессор Сова, королевский учёный. Слушайте внимательно: повторять не стану.' },
      { who: 8, text: 'Слон завладел фиолетовым шаром и насылает злую магию на королевство. Силу шара сдерживает артефакт — но его сковывают девять печатей.' },
      { who: 8, text: 'Снять их можно только все за один день. Не успеете — к утру печати срастутся, и придётся начинать заново.' },
      { who: 8, text: 'Вам помогут скауты и ученики. Начнёте с самых простых печатей. Я в вас верю — не подведите.', replies: ['Не подведу', 'Слушаюсь, профессор'] },
    ],
  },

  // ---------- Greetings ----------
  {
    id: 'greet-1',
    when: 'floorStart',
    floor: 1,
    lines: [{ who: 1, text: 'Гав! Я Пёс! Тут какие-то печати. Их надо снять? Или погрызть? Давай вопросы!', replies: ['Давай!', 'Хороший пёс'] }],
  },
  {
    id: 'greet-2-academic',
    when: 'floorStart',
    floor: 2,
    minRank: 8,
    lines: [{ who: 2, mood: 'win', text: 'Ой… Вы настоящий академик?! И вы будете снимать печать… со мной?!', replies: ['С тобой', 'Помогай'] }],
  },
  {
    id: 'greet-2',
    when: 'floorStart',
    floor: 2,
    maxRank: 7,
    lines: [{ who: 2, text: 'Ой, ты настоящий скаут?! Я Котёнок. Я тоже стану скаутом, когда вырасту! Можно посмотреть, как ты снимаешь печать?', replies: ['Смотри', 'Будешь помогать'] }],
  },
  {
    id: 'greet-3',
    when: 'floorStart',
    floor: 3,
    lines: [{ who: 3, text: 'Ой! Здравствуйте! Я Свинка, учусь в школе скаутов. Я всё-всё законспектировала про эту печать. Ну… почти всё.', replies: ['Покажи конспект', 'Без паники'] }],
  },
  {
    id: 'greet-4',
    when: 'floorStart',
    floor: 4,
    lines: [{ who: 4, text: 'О-о-о, новая печать! Я Барсук, учусь в школе скаутов. Обожаю такие задачки — давай раскопаем её вместе!', replies: ['Раскопаем!', 'Погнали'] }],
  },
  {
    id: 'greet-5',
    when: 'floorStart',
    floor: 5,
    lines: [{ who: 5, text: 'Так-так… Новенький? Я Лиса, скаут. Посмотрим, на что ты способен, дорогуша.', replies: ['Смотри внимательно', 'Не отвлекай'] }],
  },
  {
    id: 'greet-6',
    when: 'floorStart',
    floor: 6,
    lines: [{ who: 6, text: 'Енот, скаут. Сегодня работаем вместе, напарник. Печать сама себя не снимет.', replies: ['Работаем', 'Я прикрою'] }],
  },
  {
    id: 'greet-7',
    when: 'floorStart',
    floor: 7,
    lines: [{ who: 7, text: 'Капитан скаутов Ворон. Мы на задании. Работаем молча и точно.', replies: ['Есть, капитан', 'Слушаюсь'] }],
  },
  {
    id: 'greet-8',
    when: 'floorStart',
    floor: 8,
    lines: [{ who: 8, text: 'Вы дошли до меня. Хорошо. Эта печать требует точности — не торопитесь.', replies: ['Не подведу', 'Слушаюсь, профессор'] }],
  },
  {
    id: 'greet-9',
    when: 'floorStart',
    floor: 9,
    lines: [{ who: 9, text: 'А, вот и ты. Я Осьминог, главный учёный королевства. Это последняя печать перед ним — самая трудная. Не бойся, я рядом.', replies: ['Начнём', 'Спасибо'] }],
  },
  {
    id: 'greet-10-first',
    when: 'floorStart',
    floor: 10,
    once: true,
    lines: [
      { who: 10, text: 'Так-так. Это ты ломаешь мои печати? Я думал, королевские учёные пришлют кого-то посерьёзнее.' },
      { who: 10, mood: 'lose', text: 'Шар показал мне тысячу таких, как ты. Ни один не дошёл до конца. Ну, попробуй, смертный.', replies: ['Посмотрим', 'Тебе конец'] },
    ],
  },
  {
    id: 'greet-10',
    when: 'floorStart',
    floor: 10,
    lines: [{ who: 10, text: 'Опять ты, смертный? Сила шара тебе не по зубам!', replies: ['Посмотрим', 'Тебе конец'] }],
  },

  // ---------- Floor passed ----------
  { id: 'win-1', when: 'floorWin', floor: 1, lines: [{ who: 1, mood: 'win', text: 'Гав! Печать сломалась! Это я? Это я! Ну, или ты.' }] },
  { id: 'win-2', when: 'floorWin', floor: 2, lines: [{ who: 2, mood: 'win', text: 'Ва-а-ау! Я всё видел! Когда вырасту, буду как ты!' }] },
  { id: 'win-3', when: 'floorWin', floor: 3, lines: [{ who: 3, mood: 'win', text: 'Получилось! Ой, надо срочно записать, как мы это сделали…' }] },
  { id: 'win-4', when: 'floorWin', floor: 4, lines: [{ who: 4, mood: 'win', text: 'Докопались! Слушай, это было здорово. Давай ещё как-нибудь!' }] },
  { id: 'win-5', when: 'floorWin', floor: 5, lines: [{ who: 5, mood: 'win', text: 'Мм, дорогуша, а ты умеешь удивлять. Я это запомню.' }] },
  { id: 'win-6', when: 'floorWin', floor: 6, lines: [{ who: 6, mood: 'win', text: 'Норм поработали, напарник. Дальше без меня — береги себя.' }] },
  { id: 'win-7', when: 'floorWin', floor: 7, lines: [{ who: 7, mood: 'win', text: 'Задание выполнено. Свободен. …Хорошая работа.' }] },
  { id: 'win-8', when: 'floorWin', floor: 8, lines: [{ who: 8, mood: 'win', text: 'Отлично. Дальше — к Осьминогу. Он ждёт вас.' }] },
  {
    id: 'win-9-first',
    when: 'floorWin',
    floor: 9,
    once: true,
    lines: [
      { who: 9, mood: 'win', text: 'Ты снял все девять. Я долго ждал этого дня.' },
      { who: 9, text: 'Теперь Слон встретит тебя сам. Иди. И помни: ты сильнее, чем думаешь.', replies: ['Иду'] },
    ],
  },
  { id: 'win-9', when: 'floorWin', floor: 9, lines: [{ who: 9, mood: 'win', text: 'Все печати сняты. Иди, друг мой. Я с тобой.' }] },

  // ---------- Run lost ----------
  {
    id: 'lose-first',
    when: 'runLose',
    once: true,
    title: 'Конец дня',
    lines: [
      { who: 8, mood: 'lose', text: 'Не вышло. Печати срастутся к утру — так было и будет, пока мы не справимся.' },
      { who: 8, text: 'Не отчаивайтесь. Завтра попробуем снова. Каждая попытка учит.', replies: ['До завтра'] },
    ],
  },
  { id: 'lose-1', when: 'runLose', floor: 1, lines: [{ who: 1, mood: 'lose', text: 'Гав-ха-ха! Ты проиграл псу! Ну, почти псу. Приходи завтра!' }] },
  { id: 'lose-2', when: 'runLose', floor: 2, lines: [{ who: 2, mood: 'lose', text: 'Ну во-о-от… Ты же придёшь завтра? Обещаешь?' }] },
  { id: 'lose-3', when: 'runLose', floor: 3, lines: [{ who: 3, mood: 'lose', text: 'Ой… Это я виновата, я не дописала конспект… Завтра допишу!' }] },
  { id: 'lose-4', when: 'runLose', floor: 4, lines: [{ who: 4, mood: 'lose', text: 'Эх! Не та нора. Ничего, завтра докопаем!' }] },
  { id: 'lose-5', when: 'runLose', floor: 5, lines: [{ who: 5, mood: 'lose', text: 'Ах, дорогуша… а я уже начала в тебя верить. Не разочаруй меня завтра.' }] },
  { id: 'lose-6', when: 'runLose', floor: 6, lines: [{ who: 6, mood: 'lose', text: 'Не вышло. Бывает. Завтра снова в деле, напарник.' }] },
  { id: 'lose-7', when: 'runLose', floor: 7, lines: [{ who: 7, mood: 'lose', text: 'Отступаем. Завтра на рассвете — снова.' }] },
  { id: 'lose-8', when: 'runLose', floor: 8, lines: [{ who: 8, mood: 'lose', text: 'Увы. Отдохните — завтра вы нужны мне собранным.' }] },
  { id: 'lose-9', when: 'runLose', floor: 9, lines: [{ who: 9, mood: 'lose', text: 'Ничего, друг мой. Ошибаются все. Даже я. Отдохни.' }] },
  { id: 'lose-10', when: 'runLose', floor: 10, lines: [{ who: 10, mood: 'lose', text: 'Ха-ха-ха! Я же говорил, смертный. Приходи завтра — я снова посмеюсь.' }] },

  // ---------- Run won ----------
  {
    id: 'victory-first',
    when: 'runWin',
    once: true,
    title: 'Победа',
    lines: [
      { who: 10, mood: 'win', text: 'Невозможно… Мой шар… он гаснет!' },
      { who: 9, mood: 'win', text: 'Всё кончено. Королевство свободно — благодаря тебе. Я горжусь тобой.', replies: ['Спасибо'] },
    ],
  },
  {
    id: 'victory',
    when: 'runWin',
    lines: [{ who: 10, mood: 'win', text: 'Опять?! Ты ещё пожалеешь, смертный!' }],
  },
];
