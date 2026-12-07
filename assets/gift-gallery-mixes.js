/* A small curated palette of design pairings. The count measures combinations, not written stories. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.LoveGalleryMixes=api;
})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const fields=Object.freeze(['look','motif','modelLoop','motion','loop','sticker','introKind']);
  const looks={
    amber:['Янтарь','#ffc397','#70422d','#221414'],
    noir:['Нуар','#d7dff1','#566383','#141923'],
    blush:['Розовый свет','#fad0df','#773d66','#281629'],
    celestial:['Ночное небо','#d6d9ff','#524aa7','#151936'],
    paper:['Тёплая бумага','#ffe1b4','#8c5f42','#332018'],
    midnight:['Полночь','#b4caff','#3f4f9b','#111b39'],
    porcelain:['Фарфор','#ffe2e6','#a45b7d','#3c273b'],
    emerald:['Изумруд','#a8f5d7','#247a68','#0e2c25'],
    coral:['Коралловый','#ffb7a1','#aa4e59','#401b24'],
    lavender:['Лаванда','#e8cfff','#785296','#29193c'],
    neon:['Неон','#ffa9f4','#90277b','#281232'],
    monochrome:['Монохром','#f1edf7','#626779','#1a1d26']
  };
  const models=Object.freeze({heart:'Сердце',stars:'Созвездие',rain:'Дождь',moon:'Луна',orbit:'Орбиты',rose:'Роза',butterfly:'Бабочка',diamond:'Кристалл',planet:'Планета',infinity:'Бесконечность',snowflake:'Снежинка',crane:'Журавлик'});
  const behavior=Object.freeze({drift:'Дрейф 3D',spin:'Оборот 3D',rock:'Покачивание 3D',float:'Парение 3D',still:'Статичный 3D'});
  const motions=Object.freeze({type:'Машинопись текста',reveal:'Раскрытие текста',dissolve:'Мягкий переход'});
  const backgrounds=Object.freeze({none:'Чистый фон',aurora:'Сияние',rain:'Фоновый дождь',petals:'Лепестки',fireflies:'Светлячки',film:'Зерно плёнки'});
  const stickers=Object.freeze({none:'Без наклейки',heart:'Знак-сердце',spark:'Знак-искра',petal:'Знак-лепесток'});
  const intros=Object.freeze({none:'Без интро',envelope:'Конверт',stars:'Созвездие',type:'Машинопись',bloom:'Расцвет',iris:'Диафрагма',ribbon:'Лента',film:'Киноплёнка'});
  const labels=Object.freeze({look:Object.freeze(Object.fromEntries(Object.entries(looks).map(([id,entry])=>[id,entry[0]]))),motif:models,modelLoop:behavior,motion:motions,loop:backgrounds,sticker:stickers,introKind:intros});
  const rows=[
    ['Жук в неоне','neon','butterfly','drift','type','film','spark','type'],
    ['Письмо в саду','porcelain','rose','rock','reveal','petals','petal','envelope'],
    ['Маленький спутник','midnight','planet','spin','type','aurora','spark','iris'],
    ['Бумажный полёт','paper','crane','float','reveal','none','none','ribbon'],
    ['Городской дождь','noir','rain','still','dissolve','rain','none','film'],
    ['Свет в стекле','lavender','diamond','rock','reveal','aurora','spark','iris'],
    ['Контур на плёнке','amber','heart','drift','type','film','none','film'],
    ['Бабочка на заре','coral','butterfly','float','dissolve','petals','heart','bloom'],
    ['Полночный сад','emerald','rose','spin','reveal','fireflies','petal','bloom'],
    ['Хрустальное небо','monochrome','snowflake','still','reveal','none','none','iris'],
    ['На дальней орбите','celestial','orbit','spin','dissolve','aurora','none','stars'],
    ['Тёплый знак','blush','heart','rock','reveal','petals','heart','ribbon'],
    ['Звёздная карта','celestial','stars','drift','type','fireflies','spark','stars'],
    ['Красная нить','coral','infinity','rock','reveal','film','heart','none'],
    ['Луна над крышей','midnight','moon','float','dissolve','rain','none','envelope'],
    ['Снежная тишина','lavender','snowflake','float','dissolve','none','spark','none'],
    ['Камень и чернила','noir','diamond','spin','type','film','none','type'],
    ['Почтовый штемпель','paper','heart','still','reveal','film','heart','envelope'],
    ['Изумрудный журавлик','emerald','crane','drift','type','aurora','none','ribbon'],
    ['Геометрия чувств','neon','infinity','spin','type','fireflies','spark','type'],
    ['Тихий метеор','monochrome','stars','still','dissolve','none','none','stars'],
    ['Роза к утру','amber','rose','rock','dissolve','petals','petal','bloom'],
    ['Спящий город','celestial','moon','still','type','fireflies','none','film'],
    ['Планета из фарфора','porcelain','planet','drift','reveal','aurora','petal','iris']
  ];
  const recipes=Object.freeze(rows.map(([title,...values])=>Object.freeze({
    title,...Object.fromEntries(fields.map((field,i)=>[field,values[i]]))
  })));
  function encode(recipe){
    const out=fields.map(k=>recipe?.[k]);
    if(!out.every((v,i)=>typeof v==='string'&&Object.hasOwn(labels[fields[i]],v)))return '';
    return out.join('.');
  }
  function url(preset,recipe,mode='studio'){
    if(typeof preset!=='string'||!/^[a-z][a-z0-9-]{0,31}$/.test(preset))return '';
    const v=encode(recipe);if(!v)return '';
    return './terminal.html?'+(mode==='demo'?'demo='+encodeURIComponent(preset):'studio=1&p='+encodeURIComponent(preset))+'&variant='+encodeURIComponent(v);
  }
  function count(presets){
    return new Set((Array.isArray(presets)?presets:[]).map(p=>p?.id).filter(id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(id))).size*
      new Set(recipes.map(encode).filter(Boolean)).size;
  }
  function label(field,value){return labels[field]?.[value]||'';}
  function palette(look){return (looks[look]||looks.amber).slice(1);}
  function sequence(start=0){
    let index=Math.min(recipes.length-1,Math.max(0,Number.isFinite(start)?Math.floor(start):0));
    return function next(){const result=recipes[index];index=(index+1)%recipes.length;return result;};
  }
  return Object.freeze({fields,recipes,encode,url,count,label,palette,sequence});
});
