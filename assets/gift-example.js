(function (root) {
  'use strict';
  const title='Помнишь тот вечер?';
  const track='./assets/mood-quiet.mp3';
  const photos=Object.freeze({
    dusk:'./assets/gift-home-evening.webp',
    paper:'./assets/gift-view-paper.webp',
    cliffs:'./assets/gift-view-cliffs.webp',
    steps:'./assets/gift-view-steps.webp'
  });
  function photo(name){return Object.hasOwn(photos,name)?photos[name]:photos.dusk;}
  function data(){
    return {
      duration:24, edition:'cinema', look:'midnight', motion:'reveal', motif:'lantern', accent:'#b6caff', track:'quiet',
      scenes:[
        {start:0,title,lines:['Шёл дождь. Мы пропустили свою остановку.'],photoSlot:1},
        {start:6,title:'Город за окном',lines:['Огни растекались по стеклу.','А ты продолжала рассказывать свою историю.'],photoSlot:1},
        {start:13,title:'Вот что осталось',lines:['Я забыл, куда мы ехали.','И до сих пор помню, как ты смеялась.']},
        {start:19,title:'Если бы ты знала…',lines:['Как мне хочется ещё одного такого вечера.']}
      ]
    };
  }
  root.LoveGiftExample=Object.freeze({title,track,photo,data});
})(window);
