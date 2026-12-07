(function(root,factory){
  const result=factory();
  if(typeof module==='object' && module.exports) module.exports=result;
  if(root) root.LoveTemplates=result;
})(typeof window==='object'?window:null,function(){
  'use strict';
  const catalog=[
    {id:'letter',label:'Письмо о любви',description:'Спокойное признание, без особого повода.'},
    {id:'valentine',label:'День влюблённых',description:'Личная валентинка вместо готовой открытки.'},
    {id:'birthday',label:'День рождения',description:'Тёплое поздравление, в котором главное — она.'},
    {id:'thankyou',label:'Сказать спасибо',description:'О том, что легко почувствовать и трудно произнести.'},
    {id:'distance',label:'На расстоянии',description:'Письмо для момента, когда хочется быть ближе.'},
    {id:'justbecause',label:'Просто так',description:'Маленький сюрприз на самый обычный день.'}
  ];
  const data = {
    ru:{
      moods:{
        tender:'Мне хочется, чтобы тебе стало немного теплее от этих слов.',
        bright:'Надеюсь, после этого письма ты улыбнёшься.',
        nostalgic:'Хорошие моменты не исчезают. Они возвращаются в мелочах.',
        cinematic:'Представь, что мир на секунду притих. Вот что я бы тогда сказал.'
      },
      letter:['Не всё можно сказать на ходу.','А это я хочу сказать точно: я люблю тебя.','Почти как код','Здесь вместо ответа на экране — то, что я хотел сказать тебе вслух.'],
      valentine:['Сегодня легко написать красивые слова.','Но самое простое звучит честнее всего: я люблю тебя.','Не просто открытка','У этой валентинки есть один адресат.'],
      birthday:['Сегодня твой день рождения.','Хочу, чтобы в новом году твоей жизни у тебя было больше дней, которые ты выбрала бы прожить ещё раз.','Сегодня твой день','Хочу, чтобы это маленькое письмо стало одним из хороших моментов дня.'],
      thankyou:['Есть вещи, за которые я не всегда успеваю сказать спасибо.','Хочу исправить это хотя бы этим письмом. Спасибо тебе.','То, что остаётся','Я ценю больше, чем успеваю произнести.'],
      distance:['Иногда особенно хочется оказаться рядом.','Сегодня не получается, но это письмо хотя бы может к тебе добраться.','Между нами','Даже когда мы не рядом, мне хочется делиться с тобой мелочами дня.'],
      justbecause:['Сегодня можно было бы и ничего не делать.','Но мне захотелось написать тебе. Просто потому, что ты есть.','Без повода','Иногда самый обычный день — самое подходящее время.'],
      chapterNames:['В начале','Между строк','Последняя строка'], memory:'В этом письме есть место для момента, который хочется помнить.', pause:'А дальше оставлю немного тишины для главного.'
    },
    uk:{
      moods:{
        tender:'Хочу, щоб від цих слів тобі стало трохи тепліше.',
        bright:'Сподіваюся, після цього листа ти усміхнешся.',
        nostalgic:'Хороші миті не зникають. Вони повертаються в дрібницях.',
        cinematic:'Уяви, що світ на мить стих. Ось що я сказав би тоді.'
      },
      letter:['Не все можна сказати між справами.','А це хочу сказати прямо: я тебе кохаю.','Майже як код','Замість відповіді на екрані тут те, що я хотів сказати тобі вголос.'],
      valentine:['Сьогодні легко написати красиві слова.','Та найпростіше звучить найщиріше: я тебе кохаю.','Не просто листівка','У цієї валентинки є лише одна адресатка.'],
      birthday:['Сьогодні твій день народження.','Хочу, щоб у новому році твого життя було більше днів, які ти захотіла б прожити ще раз.','Сьогодні твій день','Нехай цей маленький лист стане однією з добрих митей дня.'],
      thankyou:['Є речі, за які не завжди встигаю подякувати.','Хочу, щоб сьогодні це прозвучало: дякую тобі.','Те, що залишається','Я ціную більше, ніж встигаю сказати.'],
      distance:['Іноді особливо хочеться бути поруч.','Сьогодні не виходить, зате цей лист може до тебе дістатися.','Між нами','Навіть коли ми не поруч, хочеться ділитися з тобою дрібницями дня.'],
      justbecause:['Сьогодні можна було б нічого не робити.','Але мені захотілося написати тобі. Просто тому, що ти є.','Без приводу','Часом звичайний день — найкращий момент.'],
      chapterNames:['На початку','Між рядками','Останній рядок'], memory:'У цьому листі є місце для миті, яку хочеться пам’ятати.', pause:'А далі залишу трохи тиші для найважливішого.'
    },
    en:{
      moods:{
        tender:'I hope these words make your day feel a little warmer.',
        bright:'If this makes you smile, it has done exactly what I wanted.',
        nostalgic:'Good moments have a way of returning in the smallest details.',
        cinematic:'Imagine the world goes quiet for a second. Here’s what I’d say.'
      },
      letter:['Some things deserve more than a rushed message.','Here’s the one I want to say plainly: I love you.','Almost like code','There is no clever answer hiding here, just something I wanted to say aloud.'],
      valentine:['Today comes with a lot of big words.','I’ll keep mine simple: I love you. Happy Valentine’s Day.','Not just a card','This Valentine has one person in mind.'],
      birthday:['Today is your birthday.','I hope this next year gives you more days you would choose to live twice.','Today is your day','I hope this little letter becomes one good moment in it.'],
      thankyou:['I don’t always stop long enough to say thank you.','I wanted to do that here, properly. Thank you.','What stays','There’s more I appreciate than I say out loud.'],
      distance:['Sometimes I wish I could be there in person.','I can’t right now, but this little letter can cross the distance.','Between us','Even when we’re apart, I want to tell you about the little things in my day.'],
      justbecause:['There was no occasion for this.','I just wanted to write to you today. I’m glad you’re here.','No occasion','An ordinary day seems like a good enough reason.'],
      chapterNames:['At the start','Between the lines','One last line'], memory:'There’s room in this letter for a moment worth keeping.', pause:'I’ll leave a little quiet for the part that matters most.'
    },
    it:{
      moods:{
        tender:'Spero che queste parole ti facciano sentire un po’ più al caldo.',
        bright:'Se questo ti strappa un sorriso, allora ha fatto il suo lavoro.',
        nostalgic:'I bei momenti ritornano nei dettagli più piccoli.',
        cinematic:'Immagina che il mondo taccia per un secondo. Ecco cosa ti direi.'
      },
      letter:['Alcune cose meritano più di un messaggio di corsa.','Una su tutte voglio dirtela senza giri di parole: ti amo.','Quasi come codice','Non c’è una risposta da indovinare: solo parole che volevo dirti a voce.'],
      valentine:['Oggi abbondano le grandi parole.','Io scelgo le più semplici: ti amo. Buon San Valentino.','Non solo un biglietto','Questo biglietto di San Valentino è per una persona sola.'],
      birthday:['Oggi è il tuo compleanno.','Ti auguro un anno pieno di giorni che vorresti vivere due volte.','Oggi è il tuo giorno','Spero che questa lettera diventi un piccolo momento felice della giornata.'],
      thankyou:['Non sempre mi fermo il tempo necessario per dirti grazie.','Oggi volevo farlo con calma. Grazie.','Quello che rimane','Ci sono più cose che apprezzo di quante riesca a dire.'],
      distance:['A volte vorrei proprio essere lì con te.','Ora non posso, ma questa lettera può attraversare la distanza.','Tra noi','Anche da lontano ho voglia di raccontarti le piccole cose della giornata.'],
      justbecause:['Non c’era un motivo particolare.','Mi andava di scriverti oggi. Sono felice che tu ci sia.','Senza un motivo','Un giorno qualsiasi mi sembra già una ragione sufficiente.'],
      chapterNames:['All’inizio','Tra le righe','L’ultima riga'], memory:'In questa lettera c’è spazio per un momento da custodire.', pause:'Ora lascio un po’ di silenzio a ciò che conta di più.'
    },
    es:{
      moods:{
        tender:'Ojalá estas palabras hagan que tu día se sienta un poco más cálido.',
        bright:'Si esto te arranca una sonrisa, ya ha merecido la pena.',
        nostalgic:'Los buenos momentos vuelven en los detalles más pequeños.',
        cinematic:'Imagina que el mundo se queda en silencio un segundo. Esto es lo que te diría.'
      },
      letter:['Hay cosas que merecen algo más que un mensaje con prisa.','Esta quiero decirla sin rodeos: te quiero.','Casi como código','No hay una respuesta que adivinar, solo algo que quería decirte en voz alta.'],
      valentine:['Hoy sobran las grandes palabras.','Prefiero las sencillas: te quiero. Feliz San Valentín.','Algo más que una tarjeta','Esta nota de San Valentín solo tiene una destinataria.'],
      birthday:['Hoy es tu cumpleaños.','Te deseo un año lleno de días que elegirías vivir dos veces.','Hoy es tu día','Espero que esta carta sea uno de los buenos momentos del día.'],
      thankyou:['No siempre me detengo lo suficiente para darte las gracias.','Hoy quería hacerlo con calma. Gracias.','Lo que se queda','Aprecio más cosas de las que suelo decir en voz alta.'],
      distance:['A veces me gustaría de verdad estar ahí contigo.','Ahora no puedo, pero esta carta sí puede cruzar la distancia.','Entre nosotros','También desde lejos me apetece contarte las cosas pequeñas de mi día.'],
      justbecause:['No había ningún motivo especial.','Hoy me apetecía escribirte. Me alegra que estés aquí.','Porque sí','Un día cualquiera ya me parece un motivo suficiente.'],
      chapterNames:['Al principio','Entre líneas','La última línea'], memory:'En esta carta hay sitio para guardar un buen momento.', pause:'Dejo un poco de silencio para lo que más importa.'
    }
  };
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const limit=(s,n)=>typeof s==='string'?[...s.trim()].slice(0,n).join(''):'';
  function resolve(template,language){
    const d=own(data,language)?data[language]:data.ru;
    const k=catalog.some(item=>item.id===template)?template:'letter';
    return [d,d[k]];
  }
  function generate({template,mood,language,to,from,memory}={}){
    const [d,t]=resolve(template,language);
    const opener=own(d.moods,mood)?d.moods[mood]:t[0];
    const recipient=limit(to,36);
    const sender=limit(from,36);
    const middle=limit(memory,100);
    const identity=recipient?recipient+'. ':'';
    const sign=sender?'\n\n'+sender:'';
    const total=s=>[...s].length;
    const candidates=[
      identity+opener+(middle?' '+middle:'')+' '+t[1]+sign,
      identity+(middle?middle+' ':'')+t[1]+sign,
      identity+t[1]+sign,
      t[1]
    ];
    return candidates.find(s=>total(s)<=220)||limit(t[1],220);
  }
  function chapters({template,language}={}){
    const [d,t]=resolve(template,language);
    return [
      {title:t[2],text:t[3]},
      {title:d.chapterNames[0],text:t[0]},
      {title:d.chapterNames[1],text:d.memory},
      {title:d.chapterNames[2],text:d.pause}
    ];
  }
  return {catalog,generate,chapters};
});
