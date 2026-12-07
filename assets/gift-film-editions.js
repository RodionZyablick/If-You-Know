/* Editions change the typography and staging, independently of the original palette selector. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.LoveGiftFilmEditions=api;})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const entries=[
    ['terminal','Терминал','Построчный код','letter.js','amber'],
    ['novel','Роман','Страница романа','Из личного архива','paper'],
    ['editorial','Арт-журнал','Редакционная вёрстка','Личный выпуск','monochrome'],
    ['gothic','Готическое письмо','Сургуч и витраж','Письмо на ночь','noir'],
    ['runic','Рунический свод','Камень и знаки','Начертано для тебя','emerald'],
    ['voxel','Пиксельный мир','Кубики и игровая рамка','Наш мир','emerald'],
    ['cartoon','Мультфильм','Рисованные титры','Рисованная история','coral'],
    ['polaroid','Фотоальбом','Карточки моментальной печати','На обороте снимка','porcelain'],
    ['letterpress','Высокая печать','Типографское письмо','Частное письмо','paper'],
    ['silent','Немое кино','Интертитры и рамка','Интертитр','monochrome'],
    ['neonpop','Ночной поп','Неоновая афиша','Ночь на частоте','neon'],
    ['comic','Комикс','Панели и баблы','Следующая панель','coral'],
    ['notebook','Блокнот','Тетрадные линейки','Из блокнота','porcelain'],
    ['cinema','Широкий экран','Письмо как киносеанс','Сцена','noir'],
    ['stargazer','Звёздный атлас','Картография неба','Карта для двоих','celestial'],
    ['folklore','Сказание','Орнамент на бумаге','Личное сказание','paper'],
    ['ink','Тушь','Мазки и свободное поле','Чернила','monochrome'],
    ['botanical','Ботанический альбом','Листы и рисунки','Вложенный лист','emerald'],
    ['watercolor','Акварель','Мягкая бумага и краска','На влажной бумаге','lavender'],
    ['typographic','Типографика','Большие буквы и сетка','Текст в фокусе','monochrome'],
    ['postal','Воздушная почта','Почтовые штемпели','Письмо авиапочтой','paper']
  ].map(([id,label,hint,tab,look])=>Object.freeze({id,label,hint,tab,look}));
  const byId=new Map(entries.map(e=>[e.id,e]));
  const get=id=>byId.get(id)||entries[0];
  return Object.freeze({list:Object.freeze(entries),get});
});
