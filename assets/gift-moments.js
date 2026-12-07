(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LoveGiftMoments = api;
})(globalThis, function () {
  'use strict';

  const groups = Object.freeze({
    chance: 'Так вышло',
    home: 'Тепло дома',
    together: 'Просто вдвоём'
  });
  const art = Object.freeze({
    kitchen:'./assets/gift-moment-kitchen.webp',
    rain:'./assets/gift-moment-rain.webp',
    market:'./assets/gift-moment-market.webp',
    return:'./assets/gift-moment-return.webp',
    bench:'./assets/gift-moment-bench.webp',
    steps:'./assets/gift-view-steps.webp',
    coast:'./assets/gift-view-cliffs.webp',
    dusk:'./assets/gift-home-evening.webp',
    paper:'./assets/gift-view-paper.webp'
  });

  const items = Object.freeze([
    {
      id:'under-awning', title:'Переждём здесь', group:'chance', photo:'rain', track:'quiet', edition:'cinema', duration:27,
      note:'Случайный ливень по дороге за хлебом.',
      scenes:[
        ['Без зонта','Мы вышли за хлебом. Ты сказала: «Да тут на пять минут».'],
        ['Под навесом','Когда пошёл дождь, мы уместились под самым узким навесом на улице.','Одно плечо всё равно промокло.'],
        ['Дождь закончился','Ты рассказывала про подругу и ещё не дошла до смешного места.','Переход уже дважды загорелся зелёным.'],
        ['Домой','Хлеб был мокрым в одном углу. Мы съели его дома, пока заваривался чай.','Хорошо, что мы тогда вышли вместе.']
      ]
    },
    {
      id:'jam-toast', title:'Тост с вареньем', group:'home', photo:'kitchen', track:'catalog-morning', edition:'polaroid', duration:23,
      note:'Суббота, когда можно было никуда не спешить.',
      scenes:[
        ['Суббота','Ты пришла на кухню в разных носках. Я заметил и оставил это при себе.'],
        ['Два тоста','Свой тост я передержал. Ты отломила от своего половину и положила мне на тарелку.'],
        ['Варенье','Мы съели завтрак стоя у окна. Посуду оставили до обеда.'],
        ['Планы на день','Мне бы почаще вот так завтракать с тобой. Остальное придумаем.']
      ]
    },
    {
      id:'long-way', title:'Пойдём через парк?', group:'together', photo:'bench', track:'catalog-home', edition:'novel', duration:24,
      note:'Сто метров до дома и двадцать минут по дороге.',
      scenes:[
        ['До дома рукой подать','До подъезда было минуты две. Ты предложила пройтись через парк.'],
        ['Круг','Мы сделали один круг. Потом ещё один, потому что я всё никак не договорю.'],
        ['На скамейке','Твой телефон завибрировал. Ты посмотрела и сказала: «Потом отвечу».'],
        ['До завтра','Я уже знал, что завтра увижу тебя. Всё равно хотел ещё немного пройтись.']
      ]
    },
    {
      id:'mandarin', title:'Первый мандарин', group:'chance', photo:'market', track:'catalog-sunrise', edition:'letterpress', duration:25,
      note:'Один мандарин сбежал из пакета. Пришлось ловить.',
      scenes:[
        ['На рынке','Последний мандарин продавец кинул в пакет сверху. Он выскочил прямо под соседний прилавок.'],
        ['Поймали','Ты присела за ним и ударилась плечом. Я спросил, как плечо. Ты сказала: «А мандарин цел?»'],
        ['Попробовали','Мы почистили его на улице. Он оказался кислым, и ты сморщила нос.'],
        ['Ещё один','Каждый раз, когда чищу мандарин, хочется дать тебе первую дольку.']
      ]
    },
    {
      id:'porch-light', title:'Ты оставила свет', group:'home', photo:'return', track:'catalog-letters', edition:'novel', duration:24,
      note:'Просто знала, что я вернусь поздно.',
      scenes:[
        ['Поздно','Лифт снова застрял на первом. Я поднялся пешком и долго искал ключи.'],
        ['В прихожей','На вешалке висел твой шарф. Горела лампа, которую обычно гасим перед сном.'],
        ['На кухне','На столе была моя кружка. В телефоне твоё: «Разогрей суп, я сплю».'],
        ['Тихонько','Я ел на кухне и старался ложкой не звенеть. Спасибо за этот свет.']
      ]
    },
    {
      id:'worn-bench', title:'Как хорошо молчать', group:'together', photo:'bench', track:'none', edition:'notebook', duration:20,
      note:'Иногда целая прогулка умещается в пару фраз.',
      scenes:[
        ['Вечером','Ты спросила, как прошёл день. Я сказал: «Долго».'],
        ['На скамейке','Мы сели у воды. Ты подвинулась и отдала мне край своего свитера.'],
        ['Помолчали','Минут через десять ты спросила, не купить ли картошки на ужин.'],
        ['Пойдём','Мне очень нравится, что с тобой можно так.']
      ]
    },
    {
      id:'wrong-turn', title:'Свернули раньше', group:'chance', photo:'steps', track:'catalog-home', edition:'polaroid', duration:25,
      note:'Ошиблись поворотом и нашли лестницу в тёплом свете.',
      scenes:[
        ['Дорога','Ты сказала, что помнишь дорогу. Я уверенно свернул за угол.'],
        ['Лестница','Лестница вывела нас в чужой двор. Там сушились простыни, и пахло ужином.'],
        ['Снимок','Я снял, как ты спускаешься. Кадр вышел смазанный, у тебя видно только руку.'],
        ['В телефоне','Он у меня до сих пор. Я прекрасно помню, как ты на нём улыбаешься.']
      ]
    },
    {
      id:'cold-tea', title:'Чай успел остыть', group:'home', photo:'kitchen', track:'quiet', edition:'novel', duration:24,
      note:'Кружки поставили и увлеклись разговором.',
      scenes:[
        ['Заварить чай','Я спросил, налить ли тебе чаю. Ты сказала «да» и осталась на кухне.'],
        ['Разговор','Ты вспомнила, как однажды перепутала дни и пришла в школу в воскресенье.'],
        ['Пауза','Я засмеялся так, что пришлось сесть. Потом рассказал про своё воскресенье.'],
        ['По новой','В кружках всё остыло. Я налил ещё. Уже знал, что и этот вряд ли выпьем.']
      ]
    },
    {
      id:'wind-by-sea', title:'Ветер у моря', group:'together', photo:'coast', track:'catalog-orbit', edition:'cinema', duration:23,
      note:'Мы доехали до берега. Ветер сделал всё по-своему.',
      scenes:[
        ['Доехали','У воды был такой ветер, что я не мог открыть пакет с бутербродами.'],
        ['За скалой','Мы спрятались за камнем. Ты придерживала пакет, пока я раскладывал еду.'],
        ['Замёрзли','Сели тесно, чтобы согреться. Мне достался бутерброд с песком.'],
        ['Вернуться','Если захочешь как-нибудь повторить, я снова сделаю бутерброды.']
      ]
    },
    {
      id:'missed-bus', title:'Автобус ушёл', group:'chance', photo:'rain', track:'catalog-metro', edition:'cinema', duration:25,
      note:'Мы опоздали на автобус и пошли пешком.',
      scenes:[
        ['Остановка','Я ускорил шаг. Ты успела помахать автобусу вслед, хоть он уже свернул.'],
        ['Следующий через полчаса','Ты достала из кармана две жвачки и предложила идти пешком.'],
        ['Пешком','Я вдруг вспомнил все дворы по дороге. В одном ты остановилась завязать мне шарф.'],
        ['Дома','На следующий день мы вышли вовремя. Мне всё равно хотелось пройтись.']
      ]
    },
    {
      id:'a-sweater', title:'Свитер у меня', group:'home', photo:'return', track:'catalog-home', edition:'notebook', duration:21,
      note:'Одну вещь ты забыла. Вторая уже была моей.',
      scenes:[
        ['Ушла','Ты вышла за дверь и тут же вернулась за телефоном. Свитер так и остался на стуле.'],
        ['Сообщение','Я написал: «Свитер у меня». Ты ответила: «Можешь надеть».'],
        ['Рукава','Надел. Рукава короткие, зато очень тепло.'],
        ['На стуле','Я сложил его на тот же стул. Приходи, когда захочешь.']
      ]
    },
    {
      id:'one-more-minute', title:'Ещё минутку', group:'together', photo:'return', track:'quiet', edition:'novel', duration:22,
      note:'Стояли у двери и в третий раз прощались.',
      scenes:[
        ['Пока','Я уже сказал «пока» и убрал руки в карманы.'],
        ['Кстати','Ты вспомнила, что не показала мне смешное фото. Телефон пришлось достать снова.'],
        ['Опять пока','Потом мы ещё немного постояли у твоей двери. Никто уже ничего не рассказывал.'],
        ['Ночь','Домой я шёл с дурацкой улыбкой. Ты написала почти сразу: «Дошёл?»']
      ]
    },
    {
      id:'a-note', title:'Записка в кармане', group:'chance', photo:'paper', track:'catalog-letters', edition:'letterpress', duration:23,
      note:'Нашлась в куртке, которую давно не надевал.',
      scenes:[
        ['Снова холодно','Достал куртку из шкафа. В кармане шуршал сложенный листок.'],
        ['Твои буквы','«Молоко. Хлеб. Поцеловать тебя». С третьим пунктом ты поставила галочку.'],
        ['Нашлась','Я перечитал её в очереди и улыбнулся. Продавщица спросила, нужен ли пакет.'],
        ['Дальше со мной','Пакет взял. Записку сложил и положил обратно.']
      ]
    },
    {
      id:'last-slice', title:'Последний кусочек', group:'home', photo:'kitchen', track:'catalog-morning', edition:'polaroid', duration:22,
      note:'Домашние переговоры над последним кусочком пирога.',
      scenes:[
        ['На двоих','На тарелке остался один кусок. Мы оба сказали, что уже сыты.'],
        ['Две вилки','Через минуту ты принесла две вилки. Я успел подвинуть тарелку ближе.'],
        ['Крошки','Ты оставила мне край с хрустящей корочкой. Я видел.'],
        ['Завтра','Завтра куплю ещё. С краю отрежу тебе.']
      ]
    },
    {
      id:'a-song', title:'Дослушаем?', group:'together', photo:'dusk', track:'catalog-sunrise', edition:'cinema', duration:24,
      note:'Добрались домой как раз посреди любимой песни.',
      scenes:[
        ['Приехали','Я припарковался у дома. Песня дошла до твоего любимого места.'],
        ['В салоне','Ты потянулась выключить музыку, потом сама прибавила громкость.'],
        ['Три минуты','Мы дослушали до конца. За это время у соседей погас свет.'],
        ['С тех пор','С тех пор, когда она звучит по радио, мне первым делом хочется взять тебя за руку.']
      ]
    }
  ].map(item=>Object.freeze({
    ...item,
    scenes:Object.freeze(item.scenes.map(scene=>Object.freeze(scene)))
  })));

  const byId = new Map(items.map(item=>[item.id,item]));
  const storageKey='love.home.moments.v1';
  const get=id=>byId.get(id);
  const fromDemo=value=>typeof value==='string'&&value.startsWith('moment-')?get(value.slice(7)):undefined;
  const photo=item=>art[item.photo];
  const demoKey=item=>'moment-'+item.id;
  const formatDuration=value=>Math.floor(value/60)+':'+String(value%60).padStart(2,'0');

  function take(storage, previous, random=Math.random) {
    let record;
    try { record=JSON.parse(storage?.getItem(storageKey)); } catch {}
    const last=previous || record?.last;
    let seen=new Set(Array.isArray(record?.seen)?record.seen.filter(id=>byId.has(id)):[]);
    if (byId.has(last)) seen.add(last);
    let available=items.filter(item=>!seen.has(item.id));
    if (!available.length) {
      seen=new Set();
      available=items.filter(item=>item.id!==last);
    }
    const next=available[Math.floor(random()*available.length)]||available[0];
    seen.add(next.id);
    try { storage?.setItem(storageKey,JSON.stringify({last:next.id,seen:[...seen]})); } catch {}
    return next;
  }

  function data(item) {
    const times=[0, .24, .5, .74];
    return {
      coverTitle:item.title, recipient:'', signature:'', duration:item.duration, track:item.track,
      edition:item.edition, motion:'reveal', look:item.group==='chance'?'amber':item.group==='home'?'paper':'midnight',
      accent:item.group==='home'?'#f4c2a5':'#eac2b1', motif:'letter',
      scenes:item.scenes.map(([title,...lines],i)=>({title,lines,start:Math.round(times[i]*item.duration),...(i<2?{photoSlot:1}:{})}))
    };
  }

  function draft(item) {
    const film=data(item);
    const scenes=film.scenes.map(({photoSlot,...scene})=>scene);
    return {...film,scenes,story:{format:'letter',cover:item.note,cardDate:'',replies:false,envelopes:[]}};
  }

  return Object.freeze({items,groups,get,fromDemo,photo,demoKey,formatDuration,take,data,draft});
});
