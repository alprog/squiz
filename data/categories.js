'use strict';

// Question categories.
// id: key of the category in the QUESTIONS object (data/questions/*.js).
// A category may exist before its questions are written.
const CATEGORIES = [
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
    id: 'sovietCinema',
    name: 'Советское кино',
    description: 'Фильмы, мультфильмы, актёры и крылатые фразы.',
    icon: 'categories/ru_cinema.png',
  },
  {
    id: 'cinema',
    name: 'Мировое кино',
    description: 'Голливуд и не только: фильмы, режиссёры, премии.',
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
];
