(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.LoveGiftPostcardLibrary=api;
})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const W=360,H=460,T=Math.PI*2;
  // Each row is a named design with its own editorial concept and drawable motif.
  const groups=[
    ['celestial','Космос','#171633','#f9e5bf','#d79bd6','#8055a0','Georgia',[
      ['sky','Орбита','moon','Даже на другой орбите я бы всё равно нашёл тебя.'],
      ['star-map','Карта звёзд','constellation','Не надо искать наше созвездие. Давай придумаем его сами.'],
      ['comet-mail','Почта с кометы','comet','Этот хвост света оставляю тебе на память.'],
      ['first-light','Первый свет','sun','До рассвета ещё час. Мне нравится, что он только наш.'],
      ['eclipse','Затмение','eclipse','В ту минуту весь остальной мир мог подождать.']]],
    ['botanical','Ботаника','#f1e3ad','#252415','#915428','#a37743','Georgia',[
      ['press','Гербарий','flower','Я бы положил этот день между страницами, чтобы не забыть.'],
      ['fern','Тень папоротника','fern','Сохрани эту зелёную минуту, когда мы никуда не спешили.'],
      ['poppy','Мак на обочине','bloom','Я заметил цветок по дороге домой и почему-то сразу подумал о тебе.'],
      ['orchard','Ветка из сада','branch','Тот сад я помню по запаху. И по тому, как ты взяла меня за руку.'],
      ['seed','Семечко','seed','Мне нравится, как из маленького «привет» выросло столько всего.']]],
    ['collage','Бумага и коллаж','#ebc5ae','#392528','#9e334c','#86515b','Georgia',[
      ['stamp','Адрес на обороте','stamp','Не знаю индекс, но знаю, кому это письмо.'],
      ['paper-plane','Бумажный самолёт','plane','Пусть доберётся до тебя даже туда, куда не умею добираться я.'],
      ['train-ticket','Старый билет','ticket','Я сохранил билет. На нём почему-то вся поездка целиком.'],
      ['folded-heart','Сгибы бумаги','heart','Кажется, я мысленно написал это письмо ещё до нашей встречи.'],
      ['photo-strip','Фотополоска','photo','Жаль, что на снимке не слышно, как мы смеялись.']]],
    ['pixel','Пиксели','#24214b','#f9ecd0','#fb8bb2','#7463aa','monospace',[
      ['extra-life','Дополнительная жизнь','pixel-heart','С тобой даже обычный день ощущается как пройденный уровень.'],
      ['pixel-cat','Сохранённый кот','cat','Кот велел сказать, что я соскучился. Сам я, конечно, стесняюсь.'],
      ['pixel-moon','Луна в 8 бит','moon','Ещё один уровень. На этот раз просто посидим и посмотрим на луну.'],
      ['pixel-portal','Портал домой','portal','Быстрее всего домой получается через твой голос.'],
      ['bonus-star','Звезда за смелость','star','Вот тебе звезда за тот день, когда ты первой сказала «пошли».']]],
    ['gothic','Готика','#231721','#f5d2cb','#d0738f','#855569','Georgia',[
      ['rose-thorn','Роза и шипы','rose','Даже в самую странную ночь мне всё ещё хочется быть рядом.'],
      ['cathedral','Под высоким сводом','arch','У этой тишины хороший звук. Давай постоим ещё немного.'],
      ['vow-lock','Ключ от ночи','key','У меня осталось место для всего, чего мы ещё не сказали.'],
      ['moth','Мотылёк у окна','moth','Если заметишь свет в моём окне, это я снова засиделся с мыслями о тебе.'],
      ['candle','Последняя свеча','candle','Не задувай пока. Мне нравится видеть твоё лицо в этом свете.']]],
    ['cartoon','Мультяшные','#f6cc9e','#432639','#bd4967','#8f5566','system-ui',[
      ['blushing-cloud','Облако краснеет','cloud','Я пытался придумать умную фразу, но получилось только «скучаю».'],
      ['hugging-beans','Двое на диване','duo','Сегодня отличный день, чтобы вместе ничего не делать.'],
      ['cat-surprise','Кот принёс письмо','cat','Кот занял моё место. На всякий случай отправляю письмо вместо объятия.'],
      ['cherry-pair','Вишни на двоих','cherries','Оставил тебе самую вкусную. В этот раз правда оставил.'],
      ['balloon-note','Записка на шарике','balloon','Если он вдруг улетит, поймаю другой и напишу то же самое.']]],
    ['editorial','Журнальные','#ebd7c3','#30242b','#a44f68','#921d4d','Georgia',[
      ['front-page','На первой полосе','news','Главная новость дня: я снова запомнил какую-то твою мелочь.'],
      ['tape-a','Сторона А','cassette','Этот день стоит послушать ещё раз. Особенно в самом конце.'],
      ['exhibit','Этикетка в музее','frame','Экспонат: самый обычный вечер. Ценность: невозможно пересчитать.'],
      ['margin-note','На полях','margin','Я люблю наши разговоры, которые начинаются совсем не о том.'],
      ['coffee-ring','Пятно от кофе','coffee','В следующий раз возьмём два. И никуда не будем спешить.']]],
    ['weather','Погода','#182a37','#f1ecdf','#91c9bf','#557b90','Georgia',[
      ['shared-rain','Один зонт','umbrella','Под тем зонтом места было мало. Хорошо, что мы всё равно поместились.'],
      ['window-rain','Дождь у окна','raindrop','За окном опять дождь. Жалко, что в этот раз мы не рядом.'],
      ['snow-quiet','Снег и тишина','snow','Снег сделал улицу тихой. Теперь слышно, как ты идёшь навстречу.'],
      ['afterglow','Когда вышло солнце','rainbow','Даже после самого серого дня есть что тебе рассказать.'],
      ['wind-note','Ветер с берега','waves','Мне так и не удалось унести с собой море. Держи хотя бы эту строку.']]],
    ['ocean','Море','#11363a','#e5f0df','#9ad5be','#4c8991','Georgia',[
      ['shell-kept','Ракушка из кармана','shell','В этой ракушке не море. В ней тот день, который мы не хотели заканчивать.'],
      ['paper-boat','Лодка на волне','boat','Если переправляться, то в хорошей компании. Желательно в твоей.'],
      ['lighthouse','Окно маяка','lighthouse','Есть свет, который узнаёшь издалека. У тебя именно такой.'],
      ['tide','Прилив','waves','Вода уходит и возвращается. Я тоже возвращаюсь мыслями к тебе.'],
      ['sea-glass','Морское стекло','gem','Нашёл на берегу маленький цвет. Решил оставить его тебе.']]],
    ['festival','Праздник','#4b2037','#fff0cf','#f8ae8c','#db7797','system-ui',[
      ['wish','Загадай желание','candle','Загадай что-нибудь для себя. За нас я уже загадал.'],
      ['confetti','Конфетти','sparkles','Пусть сегодня останется хотя бы один повод смеяться без причины.'],
      ['midnight-toast','Полуночный тост','glass','За то, что мы всё ещё удивляем друг друга.'],
      ['gift-wrap','Лента на подарке','ribbon','Открой позже, если не хочется прямо сейчас. Тепло подождёт.'],
      ['fairground','Ярмарочный фонарь','lantern','Давай оставим фонарь гореть, пока не закончится этот вечер.']]]
  ];
  const families=groups.map(([id,name])=>Object.freeze({id,name}));
  const templates=Array.from({length:5},(_,i)=>groups.map(([family,group,paper,ink,accent,line,font,entries])=>{
    const [id,name,motif,words]=entries[i];
    return Object.freeze({id,name,label:name.toUpperCase(),family,group,paper,ink,accent,line,font,motif,words,rank:i});
  })).flat();
  const byId=Object.freeze(Object.fromEntries(templates.map(x=>[x.id,x])));
  const library=Object.freeze(templates);
  const get=id=>Object.hasOwn(byId,id)?byId[id]:null;
  const filter=id=>id==='all'?library:library.filter(x=>x.family===id);
  const box=(c,x,y,w,h,r=0)=>{c.beginPath();if(r&&typeof c.roundRect==='function')c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);};
  const oval=(c,x,y,rx,ry,angle=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,angle,0,T);};
  const path=(c,points,close=false)=>{
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();
  };
  const mark=(c,x,y,r,n=4,fill=true)=>{
    path(c,Array.from({length:n*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/n,k=i%2?r*.37:r;return[x+k*Math.cos(a),y+k*Math.sin(a)];}),true);
    if(fill)c.fill();else c.stroke();
  };
  const edge=(c,pts)=>{path(c,pts);c.stroke();};
  const disk=(c,x,y,r)=>{oval(c,x,y,r,r);c.fill();};
  const mirror=(c,y,x,length)=>{for(const sign of [-1,1])edge(c,[[x,0],[x+length*sign,y]]);};
  function ornament(c,d,a){
    const drift=Math.sin(a),shift=Math.cos(a),old=c.lineWidth;c.lineWidth=2.4;
    c.lineCap='round';c.lineJoin='round';c.strokeStyle=d.ink;c.fillStyle=d.accent;
    c.save();c.translate(0,drift*4);
    switch(d.motif){
      case 'moon':case 'eclipse':case 'sun':{
        const r=d.motif==='eclipse'?44:42; disk(c,0,0,r);
        if(d.motif!=='sun'){c.fillStyle=d.paper;disk(c,17+drift*6,-11,d.motif==='eclipse'?41:35);}
        c.strokeStyle=d.ink;oval(c,0,0,r+8,r+8);c.stroke();
        if(d.motif==='sun'){for(let i=0;i<8;i++){const t=i*T/8;edge(c,[[57*Math.cos(t),57*Math.sin(t)],[69*Math.cos(t),69*Math.sin(t)]]);}}
        break;
      }
      case 'constellation':{
        const points=[[-68,27],[-43,-15],[-5,-35],[26,-12],[58,-42],[62,18],[20,45]];
        edge(c,points);edge(c,[[26,-12],[20,45]]);
        points.forEach(([x,y],i)=>mark(c,x,y,5+2*Math.sin(a+i)));break;
      }
      case 'comet':{
        c.strokeStyle=d.accent;
        for(let i=0;i<5;i++){c.beginPath();c.moveTo(-76,35+i*6);c.quadraticCurveTo(-47+drift*7,31+i*2,30+i*2,-13-i*2);c.stroke();}
        disk(c,37,-19,23);c.strokeStyle=d.ink;mark(c,37,-19,12,4,false);break;
      }
      case 'fern':case 'branch':case 'flower':case 'bloom':{
        c.rotate(drift*.06);edge(c,[[-15,61],[0,21],[3,-11],[16,-56]]);
        let end=d.motif==='fern'?6:d.motif==='branch'?4:3;
        for(let i=0;i<end;i++)for(const dir of [-1,1]){oval(c,dir*(17+i),39-i*14,21-i*1.7,4.7,-dir*.48);c.fill();}
        if(d.motif==='bloom'||d.motif==='flower'){
          for(let i=0;i<6;i++){const t=i*T/6;oval(c,10+17*Math.cos(t),-41+16*Math.sin(t),15,8,t);c.fill();}
          c.fillStyle=d.ink;disk(c,10,-41,5);
        }break;
      }
      case 'seed':{
        oval(c,-20,32,28,19,-.44);c.fill();edge(c,[[-24,49],[-4,30],[8,2],[7,-25]]);
        oval(c,-12,-17,22,9,.52);c.fill();oval(c,24,-35,22,9,-.54);c.fill();break;
      }
      case 'stamp':case 'ticket':case 'photo':case 'frame':case 'margin':case 'news':{
        c.rotate(drift*.037+(d.motif==='photo'?.16:-.1));
        const dims={stamp:[92,112],ticket:[150,77],photo:[114,128],frame:[96,113],margin:[117,121],news:[130,119]},[w,h]=dims[d.motif];
        box(c,-w/2,-h/2,w,h,7);c.fill();c.stroke();
        box(c,-w/2+10,-h/2+10,w-20,h-20,2);c.stroke();
        if(d.motif==='ticket'){edge(c,[[27,-29],[27,29]]);mark(c,-25,0,19,5,false);}
        else if(d.motif==='photo'||d.motif==='frame'){disk(c,-20,-15,14);edge(c,[[-39,24],[-14,-7],[3,9],[19,-1],[37,24]]);}
        else if(d.motif==='stamp'){mark(c,0,0,27,5,false);for(let i=-3;i<=3;i++)edge(c,[[w/2-4,i*13],[w/2+3,i*13]]);}
        else for(let i=0;i<6;i++){const y=-41+i*15;edge(c,[[-34,y],[d.motif==='margin'&&i%2?4:35,y]]);}
        break;
      }
      case 'plane':{
        c.rotate(.12+drift*.07);path(c,[[-72,8],[63,-35],[39,41],[5,19],[-8,45],[-13,15]],true);c.fill();c.stroke();
        edge(c,[[-13,15],[63,-35],[5,19]]);break;
      }
      case 'heart':case 'pixel-heart':{
        if(d.motif==='pixel-heart'){
          const cells=['01100110','11111111','11111111','01111110','00111100','00011000'];
          cells.forEach((s,y)=>[...s].forEach((v,x)=>{if(v==='1')c.fillRect(-56+x*14,-39+y*14,13,13);}));
        }else{
          c.beginPath();c.moveTo(0,53);c.bezierCurveTo(-112,-19,-44,-83,0,-35);c.bezierCurveTo(44,-83,112,-19,0,53);c.fill();c.stroke();
          edge(c,[[0,53],[0,-35],[-52,-10]]);edge(c,[[0,-35],[52,-10]]);
        }break;
      }
      case 'cat':{
        if(d.family==='pixel'){
          const rows=['100000001','110000011','111111111','111111111','101111101','111101111','011111110'];
          rows.forEach((s,y)=>[...s].forEach((v,x)=>{if(v==='1')c.fillRect(-54+x*12,-45+y*12,12,12);}));
        }else{
          path(c,[[-44,-2],[-42,-51],[-13,-23],[19,-25],[46,-53],[47,-2],[34,26],[0,38],[-30,27]],true);c.fill();c.stroke();
          c.fillStyle=d.ink;disk(c,-20,-2,4);disk(c,20,-2,4);mirror(c,13,0,11);
        }break;
      }
      case 'star':mark(c,0,0,60,5);break;
      case 'portal':for(let i=0;i<5;i++){box(c,-61+i*11,-62+i*11,122-i*22,124-i*22,8);c.stroke();}mark(c,0,0,22,4);break;
      case 'rose':{
        edge(c,[[4,57],[-4,17],[8,-26]]);oval(c,-21,20,24,7,-.4);c.fill();oval(c,22,2,22,7,-.5);c.fill();
        for(let i=5;i>0;i--){oval(c,4,-26,8+i*6,6+i*4,i*.42+drift*.15);if(i===5)c.fill();c.stroke();}break;
      }
      case 'arch':{
        for(let i=0;i<3;i++){const x=51-i*12,y=-62+i*16;c.beginPath();c.moveTo(-x,46);c.lineTo(-x,2);c.quadraticCurveTo(-x,-36,0,y);c.quadraticCurveTo(x,-36,x,2);c.lineTo(x,46);c.stroke();}
        mark(c,0,-6,16,4);break;
      }
      case 'key':oval(c,-28,-24,28,22,-.4);c.stroke();edge(c,[[-6,-9],[49,44],[57,35],[43,22],[49,16],[25,-5]]);break;
      case 'moth':{
        c.rotate(drift*.06);
        for(const s of [-1,1]){oval(c,s*31,-16,36,18,s*.5);c.fill();c.stroke();oval(c,s*26,16,25,11,s*-.43);c.fill();c.stroke();}
        oval(c,0,1,6,36);c.stroke();break;
      }
      case 'candle':{
        box(c,-19,-5,38,67,7);c.fill();c.stroke();edge(c,[[0,-6],[0,-19]]);
        c.beginPath();c.moveTo(0,-49);c.bezierCurveTo(37,-16,-22,-12,0,-49+drift*6);c.fill();c.stroke();break;
      }
      case 'cloud':{
        for(const [x,y,r] of [[-46,1,25],[-17,-15,34],[18,-22,32],[44,3,27],[0,11,43]])disk(c,x,y,r);
        c.fillStyle=d.ink;disk(c,-15,-3,4);disk(c,15,-3,4);c.beginPath();c.arc(0,3,10,.25,2.9);c.stroke();break;
      }
      case 'duo':{
        for(const s of [-1,1]){
          oval(c,25*s,6,29,43,s*(.3+drift*.055));c.fill();c.stroke();
          edge(c,[[s*35,-2],[s*29,-7],[s*23,-2]]);
        }mark(c,0,-62,13,4);break;
      }
      case 'cherries':{
        edge(c,[[-39,20],[-18,-26],[4,-55],[36,22]]);
        oval(c,21,-54,29,7,-.36);c.fill();disk(c,-37,28,24);disk(c,37,29,24);break;
      }
      case 'balloon':{
        oval(c,0,-22,42,51,drift*.09);c.fill();c.stroke();c.beginPath();c.moveTo(0,31);c.quadraticCurveTo(27+drift*15,53,-7,70);c.stroke();break;
      }
      case 'cassette':{
        box(c,-69,-38,138,76,12);c.fill();c.stroke();box(c,-49,-21,98,42,5);c.stroke();
        for(const x of [-31,31]){oval(c,x,0,14,14);c.stroke();mark(c,x,0,7,4,false);}break;
      }
      case 'coffee':oval(c,0,0,54,41,-.19);c.stroke();oval(c,0,0,44,32,-.19);c.stroke();oval(c,61,-3,15,12,-.15);c.stroke();disk(c,-43,47,4);break;
      case 'umbrella':{
        c.beginPath();c.moveTo(-66,3);c.quadraticCurveTo(-38,-84,0,-57);c.quadraticCurveTo(43,-75,66,3);
        c.quadraticCurveTo(43,-10,22,6);c.quadraticCurveTo(0,-9,-22,6);c.quadraticCurveTo(-44,-10,-66,3);c.fill();c.stroke();
        c.beginPath();c.moveTo(0,-67);c.lineTo(0,47);c.quadraticCurveTo(10,69,24,52);c.stroke();break;
      }
      case 'raindrop':{
        c.beginPath();c.moveTo(0,-62);c.bezierCurveTo(-88,38,-45,68,0,63);c.bezierCurveTo(45,68,88,38,0,-62);c.fill();c.stroke();
        edge(c,[[-19,39],[-29,23],[-22,12]]);break;
      }
      case 'snow':for(let i=0;i<6;i++){c.rotate(T/6);edge(c,[[0,0],[0,-62]]);edge(c,[[-12,-49],[0,-42],[12,-49]]);}break;
      case 'rainbow':for(let i=0;i<5;i++){c.beginPath();c.arc(0,28,58-i*9,Math.PI,2*Math.PI);c.stroke();}break;
      case 'waves':for(let i=0;i<4;i++){c.beginPath();c.moveTo(-79,28-i*20);c.bezierCurveTo(-30,52-i*20,21,-6-i*20,79,20-i*20);c.stroke();}break;
      case 'shell':{
        c.beginPath();c.moveTo(0,48);c.bezierCurveTo(-146,-34,-28,-68,0,-56);c.bezierCurveTo(28,-68,146,-34,0,48);c.fill();c.stroke();
        for(let x=-58;x<=58;x+=15)edge(c,[[0,48],[x,-31+Math.abs(x)*.14]]);break;
      }
      case 'boat':{
        c.rotate(drift*.08);
        path(c,[[-64,19],[68,19],[44,54],[-37,54]],true);c.fill();c.stroke();
        path(c,[[0,-59],[-49,9],[0,9]],true);c.fill();c.stroke();
        path(c,[[10,-45],[51,9],[10,9]],true);c.stroke();break;
      }
      case 'lighthouse':{
        path(c,[[-23,57],[-13,-28],[13,-28],[24,57]],true);c.fill();c.stroke();
        box(c,-14,-43,28,18,4);c.stroke();edge(c,[[-21,-43],[0,-59],[21,-43]]);
        edge(c,[[15,-35],[64,-54],[68,-31],[18,-32]]);break;
      }
      case 'gem':{
        const points=[[-46,-23],[-15,-54],[40,-37],[58,12],[21,48],[-37,35]];
        path(c,points,true);c.fill();c.stroke();edge(c,[[-46,-23],[22,-14],[40,-37]]);edge(c,[[58,12],[22,-14],[-37,35]]);break;
      }
      case 'sparkles':for(let i=0;i<12;i++){const t=i*T/12;mark(c,Math.cos(t)*(42+8*drift),Math.sin(t)*(42+8*shift),8+i%5,4);}mark(c,0,0,23,5);break;
      case 'glass':{
        for(const s of [-1,1]){c.save();c.translate(s*31,0);c.rotate(s*.22);
          c.beginPath();c.moveTo(-22,-47);c.lineTo(-16,-1);c.quadraticCurveTo(0,15,16,-1);c.lineTo(22,-47);c.closePath();c.stroke();
          edge(c,[[0,5],[0,51],[-17,51],[17,51]]);edge(c,[[-18,-20],[18,-20]]);c.restore();}
        break;
      }
      case 'ribbon':{
        box(c,-54,-23,108,79,6);c.fill();c.stroke();edge(c,[[0,-23],[0,56]]);edge(c,[[-54,5],[54,5]]);
        for(const s of [-1,1]){oval(c,s*20,-40,26,12,s*.54);c.stroke();}break;
      }
      case 'lantern':{
        oval(c,0,2,48,59);c.fill();c.stroke();
        for(const rx of [15,32]){oval(c,0,2,rx,59);c.stroke();}
        edge(c,[[-25,-54],[25,-54]]);edge(c,[[0,61],[0,75]]);break;
      }
      default:mark(c,0,0,51,5);
    }
    c.restore();c.lineWidth=old;
  }
  function field(c,d,a){
    const z=Math.sin(a),n=d.rank;
    c.strokeStyle=d.line;c.fillStyle=d.accent;c.lineWidth=1;c.globalAlpha=.56;
    switch(d.family){
      case 'celestial':
        for(let i=0;i<18;i++)disk(c,24+(i*47)%312,111+(i*31)%164,1+i%2*.72);
        for(let i=0;i<3;i++){oval(c,180,203,105-i*10,40+i*5,-.48+i*.45);c.stroke();}break;
      case 'botanical':
        for(let i=0;i<9;i++)edge(c,[[28,120+i*18],[330,120+i*18]]);
        for(let i=0;i<8;i++)disk(c,35+(i*109)%290,113+(i*49)%165,1.35);break;
      case 'collage':
        c.save();c.translate(182,208);c.rotate(-.24+z*.016);box(c,-130,-78,252,151);c.stroke();c.rotate(.42);box(c,-106,-78,219,161);c.stroke();c.restore();break;
      case 'pixel':
        for(let y=113;y<289;y+=14)for(let x=29;x<332;x+=14)if((x+y)%3===0)c.fillRect(x,y,3,3);
        box(c,81,125,198,153);c.stroke();break;
      case 'gothic':
        for(let i=0;i<4;i++){c.beginPath();c.moveTo(54+i*16,288);c.quadraticCurveTo(42+i*22,150,180,113+i*10);c.quadraticCurveTo(316-i*22,150,306-i*16,288);c.stroke();}break;
      case 'cartoon':
        for(let i=0;i<12;i++)disk(c,36+(i*79)%277,116+(i*67)%172,2+i%4);
        oval(c,180,202,129,90,-.09);c.stroke();break;
      case 'editorial':
        for(let i=0;i<6;i++)edge(c,[[36+i*9,118],[36+i*9,288]]);
        for(let i=0;i<5;i++)edge(c,[[303-i*10,118],[303-i*10,288]]);break;
      case 'weather':
        for(let i=0;i<16;i++){const x=39+(i*67)%281,y=122+(i*31+n*23)%158;edge(c,[[x,y+z*8],[x-6,y+11+z*8]]);}break;
      case 'ocean':
        for(let i=0;i<7;i++){c.beginPath();c.moveTo(28,173+i*16);c.bezierCurveTo(100,150+i*16+z*9,244,199+i*16-z*9,333,172+i*16);c.stroke();}break;
      case 'festival':
        for(let i=0;i<19;i++){const x=34+(i*59)%292,y=114+(i*37)%174;mark(c,x,y,3+i%5,4);}break;
    }
    c.globalAlpha=1;
  }
  function layout(c,d,a){
    c.fillStyle=d.paper;c.fillRect(0,0,W,H);field(c,d,a);c.strokeStyle=d.line;c.lineWidth=1;
    const borders={celestial:14,botanical:23,collage:0,pixel:12,gothic:16,cartoon:16,editorial:0,weather:18,ocean:20,festival:18};
    const pad=borders[d.family];
    if(pad){box(c,pad,pad,W-pad*2,H-pad*2,d.family==='cartoon'?22:0);c.stroke();}
    else {edge(c,[[20,22],[340,22]]);edge(c,[[20,438],[340,438]]);}
    if(d.family==='gothic'||d.family==='festival'||d.family==='pixel'){box(c,24,24,312,412);c.stroke();}
    if(d.family==='botanical'||d.family==='editorial'){edge(c,[[31,107],[329,107]]);edge(c,[[31,407],[329,407]]);}
    c.fillStyle=d.ink;c.textBaseline='alphabetic';
    c.textAlign=['gothic','cartoon','festival'].includes(d.family)?'center':'left';
    const x=c.textAlign==='center'?180:32;
    c.font='700 9px system-ui';c.fillText(d.group.toUpperCase()+' / '+String(d.rank+1).padStart(2,'0'),x,45);
    c.font='29px '+d.font;c.fillText(d.name,x,88,294);
    c.save();c.translate(180,207);
    if(d.family==='collage')c.rotate(-.085);
    if(d.family==='cartoon')c.scale(1.11,1.11);
    if(d.family==='editorial')c.scale(.9,.9);
    ornament(c,d,a);
    c.restore();
  }
  return Object.freeze({templates:library,families:Object.freeze(families),get,filter,layout});
});
