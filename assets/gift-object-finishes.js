/* Local object finish recipes. The model and story remain untouched. */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.LoveGiftObjectFinishes=api;
})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const familyRows=[
    ['architectural','Архитектурные','Чёткая геометрия, спокойное движение и цвета материалов.'],
    ['night','Ночные','Холодный свет, мерцание города и силуэты на тёмном фоне.'],
    ['botanical','Ботанические','Оттенки сада: от молодой листвы до сухих лепестков.'],
    ['arcade','Аркадные','Яркие пиксели, чёткий контур и движение игрового предмета.'],
    ['celebratory','Праздничные','Светлые акценты для поздравлений, приглашений и признаний.'],
    ['paper','Бумажные','Приглушённые тона чернил, бумаги и ручной печати.']
  ];
  const families=Object.freeze(familyRows.map(([id,title,note])=>Object.freeze({id,title,note})));
  const rows=[
    ['blueprint','Голубой чертёж','architectural','wire','still','#86C8FF','Статичные голубые линии показывают геометрию модели без отвлечений.'],
    ['brass-compass','Латунный циркуль','architectural','wire','spin','#E7AD61','Тёплый каркас вращается, как деталь измерительного прибора.'],
    ['granite-study','Гранитный макет','architectural','voxel','still','#8D97A3','Серые блоки собираются в неподвижный архитектурный макет.'],
    ['vermilion-model','Киноварный макет','architectural','voxel','rock','#D46A54','Кирпичный объём слегка покачивается, чтобы были видны выступы и грани.'],
    ['milk-glass','Молочное стекло','architectural','cartoon','drift','#CDDCD9','Мягкий голубовато-белый силуэт свободно поворачивается в кадре.'],

    ['moon-silver','Лунное серебро','night','wire','float','#B8C5EE','Светлый серебристый каркас медленно поднимается и опускается.'],
    ['violet-haze','Сиреневые сумерки','night','voxel','drift','#A592EB','Холодный блочный объём поворачивается без резких оборотов.'],
    ['deep-sea','Глубокая вода','night','cartoon','float','#45C9D3','Бирюзовый силуэт плавно держится на плаву.'],
    ['neon-rain','Дождь над неоном','night','wire','rock','#F078BE','Розовый каркас мягко качается, как вывеска в дождь.'],
    ['cold-window','Свет в окне','night','voxel','rock','#638EE6','Синие блоки чуть отклоняются и возвращаются в центр.'],

    ['fern-wire','Жилка папоротника','botanical','wire','drift','#7DC885','Тонкие зелёные линии в свободном повороте напоминают жилки листа.'],
    ['mint-sculpture','Мятная фигурка','botanical','voxel','float','#9DD8AB','Блочный объём поднимается и опускается в светло-зелёном цвете.'],
    ['poppy-ink','Маковый силуэт','botanical','cartoon','rock','#ED736A','Красноватый силуэт с выраженным контуром покачивается в кадре.'],
    ['pressed-bloom','Сухой лепесток','botanical','wire','still','#BE819F','Линии пыльно-розового оттенка остаются на месте, как растение в гербарии.'],
    ['garden-plum','Садовая слива','botanical','cartoon','drift','#AD77A7','Приглушённый сливовый силуэт медленно разворачивается.'],

    ['coin-slot','Жетон автомата','arcade','voxel','spin','#F8C452','Золотистая блочная модель вращается, как жетон на экране игры.'],
    ['continue-screen','Экран продолжения','arcade','wire','spin','#59DBFF','Насыщенный голубой контур крутится вокруг своей оси.'],
    ['power-pink','Розовый бонус','arcade','cartoon','float','#FF82C3','Яркий фигурный силуэт парит, как бонус перед подбором.'],
    ['mint-sprite','Мятный спрайт','arcade','voxel','still','#67ECB2','Зелёные пиксели образуют неподвижную иконку игрового предмета.'],
    ['orange-level','Оранжевый уровень','arcade','cartoon','spin','#FF925C','Оранжевый объём с чётким контуром постоянно открывает новую сторону.'],

    ['birthday-spark','Бенгальская искра','celebratory','wire','float','#F8D17C','Поднимающиеся золотистые линии не заслоняют текст поздравления.'],
    ['ribbon-berry','Ягодная лента','celebratory','cartoon','rock','#EA6787','Тёплая розовая фигурка мягко качается, как украшение на ленте.'],
    ['party-cube','Конфетти из кубиков','celebratory','voxel','drift','#EF8E98','Розово-коралловые блоки медленно поворачиваются в кадре.'],
    ['champagne-edge','Свет шампанского','celebratory','wire','spin','#F5CA9B','Светло-персиковые линии собираются и проворачиваются вокруг центра.'],
    ['mint-toast','Мятный тост','celebratory','cartoon','drift','#ACE8C3','Бледно-зелёная модель поворачивается плавно, без резкого вращения.'],

    ['graphite-proof','Графитовый оттиск','paper','wire','still','#8F829F','Серо-лиловые линии остаются неподвижными, как оттиск карандаша.'],
    ['folio-night','Ночная типография','paper','wire','rock','#8BA6C1','Холодный чернильный каркас покачивается с небольшой амплитудой.'],
    ['cutout-umber','Вырезка из крафта','paper','cartoon','still','#D4A078','Тёплый плоский силуэт по впечатлению напоминает бумажную вырезку.'],
    ['lilac-stamp','Сиреневая печать','paper','voxel','still','#B69CB2','Бледные кубики собираются в плотный силуэт ручного штампа.'],
    ['rose-watercolor','Розовая акварель','paper','cartoon','float','#DFADBC','Пастельный розовый силуэт чуть всплывает, оставляя кадр спокойным.']
  ];
  const list=Object.freeze(rows.map(([id,title,family,modelStyle,modelLoop,accent,note])=>
    Object.freeze({id,title,family,modelStyle,modelLoop,accent,note})
  ));
  const byId=new Map(list.map(row=>[row.id,row]));
  function get(id){return byId.get(id)||null;}
  function apply(data,id){
    const finish=get(id);
    if(!finish || !data || typeof data!=='object' || Array.isArray(data))return null;
    const {modelStyle,modelLoop,accent}=finish;
    return {...data,modelStyle,modelLoop,accent};
  }
  return Object.freeze({list,families,get,apply});
});
