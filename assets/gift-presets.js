/* Authored story cards; no remote generation or invented events. */
(function (root) {
  'use strict';
  const languages = Object.freeze({ru:'Русский',uk:'Українська',en:'English',it:'Italiano',es:'Español'});
  const original = [
    {id:'everyday',title:'Каждый мой день',description:'Тёплое письмо о тишине, смехе и простом счастье быть вместе.',motif:'heart',look:'blush',motion:'type',track:'original',accent:'#f1aaa9'},
    {id:'terminal',title:'Письмо.js',description:'Строки кода превращаются в признание, пока собирается сердце.',motif:'heart',look:'amber',motion:'type',track:'terminal',accent:'#f7be9d'},
    {id:'rain',title:'Дождь за окном',description:'Мягкий свет, рисующийся дождь и слова, которые согревают.',motif:'rain',look:'noir',motion:'dissolve',track:'quiet',accent:'#b6cfea'},
    {id:'moon',title:'Под одной луной',description:'Ночное письмо тому, кого хочется увидеть прямо сейчас.',motif:'moon',look:'celestial',motion:'reveal',track:'quiet',accent:'#cbc5ff'},
    {id:'orbit',title:'Своя орбита',description:'Тонкие линии, движение и тот самый человек, к которому тянет.',motif:'orbit',look:'paper',motion:'reveal',track:'bright',accent:'#af6e48'},
    {id:'stars',title:'Карта неба',description:'Из разрозненных огней проступает созвездие. Письмо о мелочах, которые остаются.',motif:'stars',look:'celestial',motion:'dissolve',track:'bright',accent:'#d9b5f1'}
  ];
  const stories = {
    everyday: {
      ru: [
        ['Когда становится тихо','Иногда между нами слишком много тишины.','Тогда я открываю нашу переписку.'],
        ['Что я запомнил','Я читаю что-нибудь совсем обычное.','А потом будто снова слышу, как ты смеёшься.'],
        ['Вот что важно','Иногда в середине дня ловлю себя на простой мысли:','Как же хочется тебя увидеть.'],
        ['Если бы ты знала…','Я не хочу идеальных дней.','Я хочу, чтобы в каждом моём обычном дне была ты.']
      ],
      uk: [
        ['Коли стає тихо','Іноді між нами забагато тиші.','Тоді я відкриваю наше листування.'],
        ['Що я запам’ятав','Читаю щось зовсім звичайне.','А потім наче знову чую, як ти смієшся.'],
        ['Ось що важливо','Іноді посеред дня ловлю себе на простій думці:','Як же хочеться тебе побачити.'],
        ['Якби ти знала…','Я не хочу ідеальних днів.','Я хочу, щоб у кожному моєму звичайному дні була ти.']
      ],
      en: [
        ['When things go quiet','Sometimes it gets a little too quiet between us.','So I open our messages.'],
        ['What stayed with me','I read something completely ordinary.','Then I can almost hear you laughing again.'],
        ['What matters','Sometimes, in the middle of my day, I catch myself thinking:','I really wish I could see you.'],
        ['If only you knew…','I don’t want perfect days.','I want you in every ordinary one.']
      ],
      it: [
        ['Quando cala il silenzio','A volte tra noi c’è troppo silenzio.','Allora riapro la nostra chat.'],
        ['Quello che mi è rimasto','Rileggo una cosa qualunque.','E mi sembra di sentirti ridere di nuovo.'],
        ['Quello che conta','A volte, nel bel mezzo della giornata, mi ritrovo a pensare:','Quanto vorrei vederti.'],
        ['Se solo sapessi…','Non voglio giornate perfette.','Voglio che tu ci sia in ogni mia giornata normale.']
      ],
      es: [
        ['Cuando todo se queda en silencio','A veces hay demasiado silencio entre nosotros.','Entonces abro nuestra conversación.'],
        ['Lo que me quedó','Leo algo de lo más normal.','Y casi puedo volver a oírte reír.'],
        ['Lo que importa','A veces, a mitad del día, me descubro pensando:','Cómo me gustaría verte.'],
        ['Si supieras…','No quiero días perfectos.','Quiero que estés en todos mis días corrientes.']
      ]
    },
    terminal: {
      ru: [
        ['Запуск','const письмо = [];','// Вслух выходит сложнее.'],
        ['Сигнал','if (вокруг.тихо()) {','  письмо.push("Мне хочется тебя услышать.");','}'],
        ['Без условий','// Ищу слова, которые не надо объяснять.','письмо.push("Хочу тебя увидеть.");'],
        ['Отправить','// Больше ничего не нужно запускать.','return "Я просто очень хочу быть рядом.";']
      ],
      uk: [
        ['Запуск','const лист = [];','// Уголос виходить складніше.'],
        ['Сигнал','if (навколо.тихо()) {','  лист.push("Мені хочеться тебе почути.");','}'],
        ['Без умов','// Шукаю слова, які не треба пояснювати.','лист.push("Хочу тебе побачити.");'],
        ['Надіслати','// Більше нічого запускати не треба.','return "Я просто дуже хочу бути поруч.";']
      ],
      en: [
        ['Boot','const letter = [];','// It’s harder to say out loud.'],
        ['Signal','if (world.isQuiet()) {','  letter.push("I wish I could hear you.");','}'],
        ['No conditions','// Looking for words that need no explanation.','letter.push("I want to see you.");'],
        ['Send','// Nothing else to run.','return "I just really want to be near you.";']
      ],
      it: [
        ['Avvio','const lettera = [];','// A voce è più difficile.'],
        ['Segnale','if (mondo.tace()) {','  lettera.push("Vorrei sentire la tua voce.");','}'],
        ['Senza condizioni','// Cerco parole che non hanno bisogno di spiegazioni.','lettera.push("Voglio vederti.");'],
        ['Invia','// Non serve eseguire altro.','return "Ho solo tanta voglia di starti vicino.";']
      ],
      es: [
        ['Inicio','const carta = [];','// En voz alta cuesta más.'],
        ['Señal','if (mundo.callado()) {','  carta.push("Me gustaría oír tu voz.");','}'],
        ['Sin condiciones','// Busco palabras que no haga falta explicar.','carta.push("Quiero verte.");'],
        ['Enviar','// No queda nada por ejecutar.','return "Solo tengo muchas ganas de estar a tu lado.";']
      ]
    },
    rain: {
      ru: [
        ['На стекле','Дождь рисует на стекле линии.','Ни одна не знает, куда свернёт.'],
        ['Тёплый свет','Я представляю, как мы пережидаем его у окна.','Куда нам спешить, если мы уже рядом?'],
        ['Не о погоде','Я бы поставил чайник.','А потом спросил бы, как ты на самом деле.'],
        ['Когда прояснится','И даже когда дождь кончится,','я всё равно попрошу тебя остаться ещё немного.']
      ],
      uk: [
        ['На склі','Дощ малює на склі лінії.','Жодна не знає, куди поверне.'],
        ['Тепле світло','Уявляю, як ми перечікуємо його біля вікна.','Куди нам поспішати, якщо ми вже поруч?'],
        ['Не про погоду','Я б поставив чайник.','А потім спитав би, як ти насправді.'],
        ['Коли проясниться','І навіть коли дощ скінчиться,','я все одно попрошу тебе залишитися ще трохи.']
      ],
      en: [
        ['On the glass','Rain draws lines across the window.','None of them knows where it will turn.'],
        ['A warm light','I picture us waiting it out by the window.','What’s the rush when we’re already together?'],
        ['Not about the weather','I’d put the kettle on.','Then I’d ask how you’re really doing.'],
        ['When it clears','And even when the rain stops,','I’ll still ask you to stay a little longer.']
      ],
      it: [
        ['Sul vetro','La pioggia disegna linee sul vetro.','Nessuna sa dove svolterà.'],
        ['Una luce calda','Ci immagino ad aspettare che passi, vicino alla finestra.','Che fretta c’è, se siamo già insieme?'],
        ['Non è per il tempo','Metterei su l’acqua.','Poi ti chiederei come stai davvero.'],
        ['Quando torna il sereno','E anche quando smetterà di piovere,','ti chiederò comunque di restare ancora un po’.']
      ],
      es: [
        ['Sobre el cristal','La lluvia dibuja líneas en la ventana.','Ninguna sabe hacia dónde va a girar.'],
        ['Una luz cálida','Nos imagino esperando a que escampe junto a la ventana.','¿Qué prisa hay si ya estamos juntos?'],
        ['No es por el tiempo','Pondría agua para el té.','Y luego te preguntaría cómo estás de verdad.'],
        ['Cuando escampe','Y aunque pare de llover,','te pediré que te quedes un poquito más.']
      ]
    },
    moon: {
      ru: [
        ['После полуночи','Ночью у мира убавляется громкость.','Своих мыслей становится слышно больше.'],
        ['Один вопрос','Я не знаю, видна ли тебе сейчас луна.','Но всё равно хочется спросить: ты ещё не спишь?'],
        ['До утра','Я бы рассказал тебе, о чём думаю.','На самом деле всё помещается в три слова.'],
        ['Те самые слова','Хочу тебя увидеть.','Даже если всего на пять минут.']
      ],
      uk: [
        ['Після півночі','Уночі світ стишує звук.','І власні думки чути краще.'],
        ['Одне запитання','Не знаю, чи бачиш ти зараз місяць.','Але все одно хочеться спитати: ти ще не спиш?'],
        ['До ранку','Я б розповів тобі, про що думаю.','Насправді все вміщується у три слова.'],
        ['Ті самі слова','Хочу тебе побачити.','Навіть якщо всього на п’ять хвилин.']
      ],
      en: [
        ['After midnight','At night the world turns its volume down.','My thoughts are easier to hear.'],
        ['One question','I don’t know if you can see the moon right now.','I still want to ask: are you awake?'],
        ['Until morning','I could tell you what I’m thinking about.','But the important part is simple.'],
        ['The important part','I want to see you.','Even if it’s only for five minutes.']
      ],
      it: [
        ['Dopo mezzanotte','Di notte il mondo abbassa il volume.','I pensieri si sentono meglio.'],
        ['Una domanda','Non so se in questo momento vedi la luna.','Ma mi viene da chiederti lo stesso: sei ancora sveglia?'],
        ['Fino a domani','Potrei raccontarti a cosa penso.','Ma la cosa importante è semplice.'],
        ['Quello che importa','Voglio vederti.','Anche solo per cinque minuti.']
      ],
      es: [
        ['Después de medianoche','De noche, el mundo baja el volumen.','Y se oyen mejor los pensamientos.'],
        ['Una pregunta','No sé si ahora puedes ver la luna.','Pero igual quiero preguntarte: ¿sigues despierta?'],
        ['Hasta mañana','Podría contarte en qué estoy pensando.','Pero lo importante es sencillo.'],
        ['Lo importante','Quiero verte.','Aunque solo sea por cinco minutos.']
      ]
    },
    stars: {
      ru: [
        ['Не все звёзды яркие','На карте неба много точек.','Самые важные вовсе не обязаны быть самыми яркими.'],
        ['Если соединить','Я думаю о маленьких вещах.','О том, как достаточно одного твоего сообщения, чтобы я улыбнулся.'],
        ['Без телескопа','Иногда замечаешь счастье только потом.','С тобой мне всё чаще удаётся заметить его сразу.'],
        ['Созвездие','Если мне однажды предложат загадать желание,','я лучше попрошу ещё один вечер с тобой.']
      ],
      uk: [
        ['Не всі зірки яскраві','На мапі неба багато точок.','Найважливіші зовсім не мусять бути найяскравішими.'],
        ['Якщо з’єднати','Я думаю про дрібниці.','Про те, як вистачає одного твого повідомлення, щоб я усміхнувся.'],
        ['Без телескопа','Іноді помічаєш щастя лише згодом.','З тобою мені дедалі частіше вдається помічати його одразу.'],
        ['Сузір’я','Якщо мені колись запропонують загадати бажання,','я краще попрошу ще один вечір з тобою.']
      ],
      en: [
        ['Not every star is bright','A map of the sky is full of dots.','The most important ones don’t have to be the brightest.'],
        ['Joining the dots','I think about the little things.','How a single message from you is enough to make me smile.'],
        ['No telescope needed','Sometimes you only recognize happiness afterward.','With you, I catch it happening more and more often.'],
        ['A constellation','If I ever get to make a wish,','I’d ask for one more evening with you.']
      ],
      it: [
        ['Non tutte le stelle brillano','Una mappa del cielo è piena di punti.','I più importanti non devono essere per forza i più luminosi.'],
        ['Unendo i punti','Penso alle piccole cose.','A come basta un tuo messaggio per farmi sorridere.'],
        ['Senza telescopio','A volte ti accorgi di essere felice solo dopo.','Con te mi capita sempre più spesso di accorgermene subito.'],
        ['Una costellazione','Se un giorno potrò esprimere un desiderio,','chiederò un’altra serata con te.']
      ],
      es: [
        ['No todas las estrellas brillan','Un mapa del cielo está lleno de puntos.','Los más importantes no tienen por qué ser los más brillantes.'],
        ['Si unimos los puntos','Pienso en las cosas pequeñas.','En cómo un solo mensaje tuyo basta para hacerme sonreír.'],
        ['Sin telescopio','A veces solo reconoces la felicidad después.','Contigo cada vez más la noto justo cuando pasa.'],
        ['Una constelación','Si algún día puedo pedir un deseo,','pediré una noche más contigo.']
      ]
    },
    orbit: {
      ru: [
        ['Своя траектория','Это письмо начиналось с прямой линии.','Потом я подумал о тебе, и она стала кругом.'],
        ['Лёгкое отклонение','Можно сколько угодно строить планы.','У меня всё равно один любимый поворот: в твою сторону.'],
        ['Что удерживает','Дело не в том, чтобы ходить по кругу.','С тобой мне хочется замечать, куда мы идём.'],
        ['Куда дальше','Не буду обещать тебе всю Вселенную.','Но ближайший хороший вечер хочу провести с тобой.']
      ],
      uk: [
        ['Своя траєкторія','Цей лист починався з прямої лінії.','Потім я подумав про тебе, і вона стала колом.'],
        ['Легке відхилення','Можна скільки завгодно будувати плани.','У мене все одно один улюблений поворот: у твій бік.'],
        ['Що тримає','Річ не в тому, щоб ходити по колу.','З тобою хочеться помічати, куди ми йдемо.'],
        ['Куди далі','Не обіцятиму тобі весь Всесвіт.','Але найближчий хороший вечір хочу провести з тобою.']
      ],
      en: [
        ['A path of its own','This letter started as a straight line.','Then I thought of you and it turned into a circle.'],
        ['A small detour','I could make all the plans in the world.','I’d still have one favorite turn: toward you.'],
        ['What keeps me here','It’s not about going around in circles.','With you, I want to pay attention to where we’re going.'],
        ['Where next','I’m not going to promise you the whole universe.','But I want to spend the next good evening with you.']
      ],
      it: [
        ['Una rotta tutta sua','Questa lettera era iniziata come una linea retta.','Poi ho pensato a te ed è diventata un cerchio.'],
        ['Una piccola deviazione','Potrei fare tutti i piani del mondo.','Avrei comunque una svolta preferita: quella verso di te.'],
        ['Quello che mi tiene qui','Non si tratta di girare in tondo.','Con te mi va di accorgermi di dove stiamo andando.'],
        ['E adesso?','Non ti prometto tutto l’universo.','Ma la prossima bella serata voglio passarla con te.']
      ],
      es: [
        ['Una trayectoria propia','Esta carta empezó como una línea recta.','Luego pensé en ti, y se convirtió en un círculo.'],
        ['Un pequeño desvío','Podría hacer todos los planes del mundo.','Seguiría teniendo un giro favorito: hacia ti.'],
        ['Lo que me sujeta','No se trata de dar vueltas en círculo.','Contigo quiero fijarme en hacia dónde vamos.'],
        ['¿Y ahora?','No voy a prometerte todo el universo.','Pero la próxima noche bonita la quiero pasar contigo.']
      ]
    }
  };
  // Each localized sequence is four authored scenes, encoded title|line in screen order.
  const extra = [
    ['sunday','Медленное воскресенье','Утро без будильника и свидание без расписания.','love','heart','blush','dissolve','quiet','#f0b9ac','petals',{
      ru:'Без будильника|Давай хоть одно утро не начнём со слов «я опаздываю». / На кухне|Пока греется чайник, выберем музыку, под которую хочется остаться дома. / Не по плану|Мне нравится мысль, что сегодня главное уже случилось: мы рядом. / Можно ещё|А если на часах вдруг полдень, будем считать, что утро только началось.',
      uk:'Без будильника|Хай хоч один ранок почнеться не зі слів «я запізнююся». / На кухні|Поки гріється чайник, оберемо музику, під яку хочеться лишитися вдома. / Не за планом|Мені подобається думка, що головне сьогодні вже сталося: ми поруч. / Можна ще|А якщо раптом уже полудень, вважатимемо, що ранок лише почався.',
      en:'No alarm|Let’s have one morning that doesn’t begin with “I’m late.” / In the kitchen|While the kettle heats, let’s pick music worth staying in for. / Off schedule|I like the idea that today’s important thing already happened: we’re together. / A little longer|And if it’s suddenly noon, let’s pretend the morning has only just begun.',
      it:'Senza sveglia|Facciamo che almeno una mattina non inizi con «Sono in ritardo». / In cucina|Mentre si scalda l’acqua scegliamo una musica che faccia venire voglia di restare a casa. / Fuori programma|Mi piace pensare che oggi sia già successo il meglio: siamo qui insieme. / Ancora un po’|E se di colpo è mezzogiorno, facciamo finta che la mattina sia appena cominciata.',
      es:'Sin despertador|Que al menos una mañana no empiece con «Llego tarde». / En la cocina|Mientras se calienta el agua, elijamos música que dé ganas de quedarse en casa. / Sin planes|Me gusta pensar que lo importante de hoy ya pasó: estamos juntos. / Un rato más|Y si resulta que es mediodía, hagamos como si la mañana acabara de empezar.'
    }],
    ['first-glance','Первый взгляд','Неловкость и смелость начать разговор.','love','stars','celestial','reveal','original','#e3b6ee','fireflies',{
      ru:'На секунду|Бывает, один взгляд перебивает целую мысль. / Черновик|Можно заранее придумать красивое начало разговора. / Без репетиции|Но рядом с тобой мне хочется начать с простого. / Первая фраза|Привет. Я не хочу, чтобы на этом всё закончилось.',
      uk:'На секунду|Буває, один погляд перебиває цілу думку. / Чернетка|Можна заздалегідь придумати гарний початок розмови. / Без репетиції|Та поруч із тобою хочеться почати з простого. / Перша фраза|Привіт. Я не хочу, щоб на цьому все закінчилося.',
      en:'For a second|A single glance can interrupt a whole train of thought. / First draft|I could plan the perfect opening to a conversation. / No rehearsal|But with you, I want to start with something simple. / The first line|Hi. I don’t want this to end here.',
      it:'Per un secondo|Basta uno sguardo per interrompere un pensiero intero. / Prima bozza|Potrei trovare in anticipo il modo perfetto di iniziare a parlare. / Senza prove|Con te, invece, mi va di partire da una cosa semplice. / La prima frase|Ciao. Non voglio che finisca qui.',
      es:'Por un segundo|A veces una sola mirada interrumpe todo un pensamiento. / Borrador|Podría preparar la forma perfecta de empezar a hablar. / Sin ensayo|Pero contigo quiero empezar por algo sencillo. / Primera frase|Hola. No quiero que esto se quede aquí.'
    }],
    ['little-lights','Маленькие огни','О чувствах, которые слышны в простых вопросах.','love','stars','celestial','dissolve','quiet','#f7d097','fireflies',{
      ru:'Не фейерверк|Не каждое чувство объявляет о себе громко. / Один вопрос|Иногда оно звучит так: «Напиши, когда доберёшься». / Тёплое место|Или так: «Садись ближе, здесь теплее». / Без громких слов|Вот в таких маленьких вещах я и хочу быть рядом с тобой.',
      uk:'Не феєрверк|Не кожне почуття заявляє про себе гучно. / Одне запитання|Іноді воно звучить так: «Напиши, як дістанешся». / Тепле місце|Або так: «Сідай ближче, тут тепліше». / Без гучних слів|Ось у таких дрібницях я й хочу бути поруч із тобою.',
      en:'Not fireworks|Not every feeling announces itself loudly. / One question|Sometimes it sounds like “Text me when you get there.” / A warm seat|Or “Come sit closer. It’s warmer here.” / Quiet words|Those are the little ways I want to be there for you.',
      it:'Niente fuochi d’artificio|Non tutti i sentimenti si fanno sentire a gran voce. / Una domanda|A volte suonano così: «Scrivimi quando arrivi». / Un posto caldo|Oppure: «Siediti qui vicino, fa più caldo». / Sottovoce|È in queste piccole cose che voglio starti vicino.',
      es:'Sin fuegos artificiales|No todos los sentimientos se anuncian a gritos. / Una pregunta|A veces suenan así: «Escríbeme cuando llegues». / Un sitio cálido|O así: «Siéntate más cerca, aquí se está más calentito». / En voz baja|En esas pequeñas cosas quiero estar a tu lado.'
    }],
    ['homeward','Дорога домой','Среди городского шума появляется одна ясная мысль.','love','orbit','amber','reveal','bright','#edb18a','film',{
      ru:'Город|На улице полно людей, голосов и света. / Поворот|Можно идти куда угодно и всё равно думать об одном человеке. / Без адреса|Иногда слово «домой» значит вовсе не улицу и номер. / Что значит|Для меня оно всё чаще значит: туда, где можно обнять тебя.',
      uk:'Місто|На вулиці повно людей, голосів і світла. / Поворот|Можна йти куди завгодно й однаково думати про одну людину. / Без адреси|Іноді слово «додому» зовсім не про вулицю й номер. / Що воно значить|Для мене дедалі частіше це означає: туди, де можна тебе обійняти.',
      en:'The city|The streets are full of people, voices, and lights. / One turn|You can head anywhere and still think of one person. / No address|Sometimes “home” doesn’t mean a street and a number. / What it means|More and more, it means somewhere I can hold you.',
      it:'La città|La strada è piena di persone, voci e luci. / Una svolta|Si può andare ovunque e continuare a pensare a una persona sola. / Senza indirizzo|A volte «casa» non vuol dire una via e un numero. / Che cosa vuol dire|Per me vuol dire sempre più spesso: dove posso abbracciarti.',
      es:'La ciudad|La calle está llena de gente, voces y luces. / Un giro|Puedes ir a cualquier parte y aun así pensar en una sola persona. / Sin dirección|A veces «casa» no significa una calle y un número. / Lo que significa|Para mí cada vez significa más: el sitio donde puedo abrazarte.'
    }],
    ['real-days','Без красивого фильтра','Близость не только для дней, когда всё получается.','love','heart','paper','dissolve','quiet','#b68c79','none',{
      ru:'Без фильтра|Невозможно каждый день быть лёгкими, весёлыми и красивыми. / Без экзамена|Мне не хочется, чтобы рядом со мной приходилось стараться казаться лучше. / Как есть|Можно уставать, спорить, смеяться посреди серьёзного разговора. / Настоящее|Мне нужна не открытка про нас. Мне хочется настоящих нас.',
      uk:'Без фільтра|Неможливо щодня бути легкими, веселими й красивими. / Без іспиту|Не хочу, щоб поруч зі мною треба було здаватися кращою. / Як є|Можна втомлюватися, сперечатися й сміятися посеред серйозної розмови. / Справжнє|Мені потрібна не листівка про нас. Мені хочеться справжніх нас.',
      en:'No filter|We can’t be carefree, cheerful, and picture-perfect every day. / No audition|I don’t want you to feel you have to impress me to stay close. / As we are|We can get tired, disagree, or laugh in the middle of a serious conversation. / The real thing|I don’t want a picture-perfect version of us. I want us, as we are.',
      it:'Senza filtro|Non possiamo essere spensierati, allegri e perfetti tutti i giorni. / Niente provini|Con me non devi sforzarti di sembrare migliore. / Come siamo|Possiamo stancarci, discutere e ridere nel mezzo di un discorso serio. / La cosa vera|Non voglio una cartolina su di noi. Voglio noi, come siamo.',
      es:'Sin filtro|No podemos estar alegres, ligeros e impecables todos los días. / Sin examen|No quiero que a mi lado tengas que esforzarte por parecer mejor. / Tal como somos|Podemos cansarnos, discutir y reírnos en mitad de una conversación seria. / De verdad|No quiero una postal de nosotros. Nos quiero tal como somos.'
    }],
    ['two-clocks','Два циферблата','Разные часовые пояса, одна минута для двоих.','distance','orbit','celestial','type','terminal','#a7b6f8','aurora',{
      ru:'Моё время|Здесь скоро закончится день. / Твоё время|У тебя часы могут показывать совсем другое. / Совпадение|Давай найдём одну минуту, которая принадлежит нам обоим. / Сейчас|Мне нравится, что её можно выбрать прямо сейчас.',
      uk:'Мій час|Тут скоро скінчиться день. / Твій час|Твій годинник може показувати зовсім інше. / Збіг|Знайдімо одну хвилину, що належить нам обом. / Зараз|Мені подобається, що її можна обрати просто зараз.',
      en:'My time|My day here is about to end. / Your time|Your clock may have something very different to say. / Overlap|Let’s find one minute that belongs to both of us. / Right now|I like that we can choose it right now.',
      it:'La mia ora|Qui la giornata sta per finire. / La tua ora|Il tuo orologio potrebbe segnare tutt’altro. / In comune|Troviamo un minuto che appartenga a entrambi. / Proprio adesso|Mi piace che possiamo sceglierlo proprio adesso.',
      es:'Mi hora|Aquí el día está a punto de acabar. / Tu hora|Tu reloj quizá marque algo muy distinto. / En común|Busquemos un minuto que nos pertenezca a los dos. / Ahora mismo|Me gusta que podamos elegirlo ahora mismo.'
    }],
    ['postcard','Открытка без марки','Слова издалека, которым не нужна почта.','distance','orbit','paper','reveal','original','#ad8a69','film',{
      ru:'Лицевая сторона|На открытках обычно показывают город. / Оборот|А я бы оставил пустую сторону для всего, что хотел бы показать тебе лично. / Вместо марки|Ни почта, ни границы здесь не нужны. / Получатель|Эта открытка уже на месте. Жаль, что я пока нет.',
      uk:'Лицьовий бік|На листівках зазвичай показують місто. / Зворот|А я б лишив порожній бік для всього, що хотів би показати тобі особисто. / Замість марки|Ні пошта, ні кордони тут не потрібні. / Одержувач|Листівка вже на місці. Шкода, що я поки ні.',
      en:'The front|A postcard usually shows you the city. / The back|I’d leave a blank side for everything I’d rather show you in person. / No stamp|No post office or border crossing needed. / Delivered|The postcard has arrived. I wish I had, too.',
      it:'Il davanti|Di solito una cartolina mostra la città. / Il retro|Io lascerei un lato vuoto per le cose che vorrei farti vedere di persona. / Senza francobollo|Non servono posta né confini. / Consegnata|La cartolina è arrivata. Vorrei esserci anch’io.',
      es:'El frente|Una postal suele enseñar la ciudad. / El reverso|Yo dejaría un lado en blanco para todo lo que querría enseñarte en persona. / Sin sello|No hacen falta correo ni fronteras. / Entregada|La postal ya llegó. Ojalá yo también.'
    }],
    ['voice-note','Сто секунд голоса','Письмо как пауза между звонками.','distance','rain','noir','type','quiet','#adc8ed','rain',{
      ru:'Запись|Голосовое могло бы начаться с тишины: не сразу находится главное. / Вдох|Потом я бы спросил, что у тебя было хорошего сегодня. / Не перебивать|И не торопил бы ответ. Мне хочется тебя услышать. / Отбой|Когда будет удобно, давай поговорим. Я буду рад твоему голосу.',
      uk:'Запис|Голосове могло б початися з тиші: головне знаходиться не одразу. / Вдих|Потім я б запитав, що в тебе сьогодні було хорошого. / Не перебивати|І не квапив би відповідь. Мені хочеться тебе почути. / Кінець зв’язку|Коли буде зручно, поговорімо. Мені буде приємно почути твій голос.',
      en:'Recording|A voice note might begin with silence. The important part takes a moment. / A breath|Then I’d ask what went well for you today. / No interruption|I wouldn’t hurry your answer. I want to hear you. / Signing off|Let’s talk whenever you’re free. I’d love to hear your voice.',
      it:'Registrazione|Un vocale potrebbe iniziare in silenzio. Per trovare il punto ci vuole un attimo. / Un respiro|Poi ti chiederei che cosa ti ha fatto bene oggi. / Senza interruzioni|Non metterei fretta alla risposta. Ho voglia di ascoltarti. / Fine messaggio|Parliamo quando ti va. Mi farà piacere sentire la tua voce.',
      es:'Grabando|Un audio podría empezar en silencio. Lo importante tarda un poco en salir. / Un respiro|Luego te preguntaría qué te ha ido bien hoy. / Sin interrumpir|No te metería prisa. Quiero escucharte. / Fin del mensaje|Hablemos cuando puedas. Me encantará oír tu voz.'
    }],
    ['countdown','До встречи','Не календарь, а ожидание обычных вещей вместе.','distance','heart','amber','type','terminal','#ffc393','film',{
      ru:'Без цифр|Мне не нужны большие цифры на экране, чтобы ждать встречи. / Список|В списке на тот день всего несколько вещей: увидеть тебя и никуда не спешить. / Без декораций|Подойдёт даже вокзал, двор или самый обычный перекрёсток. / Первая минута|У встречи пусть будет любое место. Главное, чтобы у неё были мы.',
      uk:'Без цифр|Мені не потрібні великі цифри на екрані, щоб чекати зустрічі. / Список|У списку на той день лише кілька речей: побачити тебе й нікуди не квапитися. / Без декорацій|Підійдуть навіть вокзал, двір чи звичайне перехрестя. / Перша хвилина|Місце зустрічі нехай буде будь-яким. Головне, щоб там були ми.',
      en:'No numbers|I don’t need big numbers on a screen to look forward to seeing you. / The list|That day’s list is short: see you and take our time. / No set dressing|A station, a courtyard, or any street corner will do. / The first minute|The meeting can happen anywhere. All it needs is us.',
      it:'Niente numeri|Non mi servono grandi cifre sullo schermo per aspettare di vederti. / La lista|Per quel giorno la lista è breve: vederti e non avere fretta. / Niente scenografia|Vanno bene una stazione, un cortile o un incrocio qualsiasi. / Il primo minuto|Possiamo vederci ovunque. Basta che ci siamo noi.',
      es:'Sin números|No necesito números grandes en una pantalla para tener ganas de verte. / La lista|La lista de ese día es breve: verte y no tener prisa. / Sin decorados|Sirve una estación, un patio o cualquier esquina. / El primer minuto|Podemos encontrarnos donde sea. Con que estemos tú y yo, basta.'
    }],
    ['same-sky','Один горизонт','Расстояние без обещаний, что скучать легко.','distance','moon','celestial','reveal','original','#b3c7ff','aurora',{
      ru:'Горизонт|Между нашими окнами может быть сколько угодно улиц. / Дальше|Не буду делать вид, что расстояние легко не замечать. / Ближе|Но есть вещи, до которых оно не дотягивается. / Одна из них|Вот это простое и упрямое «я о тебе думаю».',
      uk:'Горизонт|Між нашими вікнами може бути скільки завгодно вулиць. / Далі|Не вдаватиму, що відстань легко не помічати. / Ближче|Та є речі, до яких вона не дотягується. / Одна з них|Ось це просте й уперте «я про тебе думаю».',
      en:'The horizon|There can be as many streets as you like between our windows. / Farther|I won’t pretend distance is easy to ignore. / Closer|But there are things it can’t reach. / One of them|This simple, stubborn “I’m thinking of you.”',
      it:'L’orizzonte|Tra le nostre finestre possono esserci anche mille strade. / Più lontano|Non farò finta che sia facile dimenticare la distanza. / Più vicino|Ma ci sono cose a cui non arriva. / Una di queste|Questo semplice, ostinato «Ti penso».',
      es:'El horizonte|Puede haber un montón de calles entre nuestras ventanas. / Más lejos|No voy a fingir que la distancia se pueda ignorar fácilmente. / Más cerca|Pero hay cosas a las que no llega. / Una de ellas|Este sencillo y terco «Estoy pensando en ti».'
    }],
    ['backstage','За кулисами','Письмо другу, которому не надо показывать красивую версию себя.','friendship','stars','noir','reveal','bright','#d1c1a7','film',{
      ru:'На сцене|Когда спрашивают, как дела, так удобно отвечать: «Нормально». / За кулисами|С тобой можно сказать и всё остальное. / Без дублей|Даже если мысли скачут и я дважды начинаю с середины. / За это|Спасибо, что с тобой не приходится репетировать, как быть собой.',
      uk:'На сцені|Коли питають, як справи, так зручно відповідати: «Нормально». / За лаштунками|З тобою можна сказати й усе інше. / Без дублів|Навіть якщо думки скачуть і я двічі починаю із середини. / За це|Дякую, що з тобою не треба репетирувати, як бути собою.',
      en:'Onstage|When someone asks how things are, “Fine” is such an easy answer. / Backstage|With you I can tell the rest of the story. / No retakes|Even if I ramble and start in the middle twice. / For that|Thanks for being someone I don’t have to rehearse being myself around.',
      it:'Sul palco|Quando chiedono come va, «Bene» è una risposta così comoda. / Dietro le quinte|Con te posso raccontare anche tutto il resto. / Senza rifare la scena|Anche se perdo il filo e riparto due volte da metà. / Per questo|Grazie perché con te non devo fare le prove per essere me.',
      es:'En escena|Cuando preguntan cómo va todo, «Bien» es una respuesta tan fácil. / Entre bastidores|Contigo puedo contar también lo demás. / Sin repetir tomas|Aunque me líe y empiece dos veces por la mitad. / Por eso|Gracias por ser alguien con quien no tengo que ensayar cómo ser yo.'
    }],
    ['detour','Тот самый крюк','Дружеское приглашение на прогулку без маршрута.','friendship','orbit','paper','type','bright','#c28353','none',{
      ru:'Хороший маршрут|Не всякая прогулка обязана куда-то вести. / Ошибка карты|Если опять свернём не туда, назовём это экскурсией. / Стоит задержаться|Я, честно говоря, больше жду разговора, чем пункта назначения. / На выход|Собирайся. У меня есть отличный план: не составлять план.',
      uk:'Хороший маршрут|Не кожна прогулянка мусить кудись вести. / Помилка мапи|Якщо знову повернемо не туди, назвемо це екскурсією. / Варто затриматись|Я, чесно кажучи, більше чекаю на розмову, ніж на пункт призначення. / На вихід|Збирайся. Маю чудовий план: не складати плану.',
      en:'A good route|Not every walk has to lead somewhere. / Map error|If we take a wrong turn, let’s call it a guided tour. / Worth stopping|Honestly, I’m looking forward to the conversation more than the destination. / Out the door|Get ready. I have a great plan: not making one.',
      it:'Un buon percorso|Non tutte le passeggiate devono portare da qualche parte. / Errore di mappa|Se sbagliamo strada, chiamiamola visita guidata. / Vale una sosta|A dire il vero aspetto più la chiacchierata che la meta. / Si esce|Preparati. Ho un ottimo piano: non farne uno.',
      es:'Una buena ruta|No todos los paseos tienen que llevar a algún sitio. / Error de mapa|Si nos desviamos, digamos que es una visita guiada. / Vale una parada|La verdad, me apetece más la conversación que el destino. / A la calle|Prepárate. Tengo un plan estupendo: no hacer ninguno.'
    }],
    ['shared-silence','Можно помолчать','Поддержка без обязанности объяснять всё сразу.','friendship','moon','noir','dissolve','quiet','#bcc2d3','rain',{
      ru:'На минуту|Не всегда нужно сразу понимать, что сказать. / Без отчёта|Мне не нужен полный рассказ, чтобы побыть рядом. / Можем просто|Поговорим, если захочешь. Если нет, можно взять чай и помолчать. / Тишина|Так тоже выглядит дружба.',
      uk:'На хвилину|Не завжди треба одразу знати, що сказати. / Без звіту|Мені не потрібна повна розповідь, щоб побути поруч. / Можна просто|Поговоримо, як захочеш. Якщо ні, можна взяти чай і помовчати. / Тиша|Так теж виглядає дружба.',
      en:'For a minute|We don’t always need to know what to say right away. / No report|I don’t need the whole story to sit here with you. / We can just|We can talk if you want. If not, there’s tea and a bit of quiet. / The quiet|Friendship can look like that, too.',
      it:'Per un minuto|Non serve sapere sempre subito che cosa dire. / Nessun resoconto|Non mi serve sapere tutta la storia per stare qui con te. / Possiamo solo|Parliamo se ti va. Altrimenti, tè e un po’ di silenzio. / Il silenzio|Anche questa è amicizia.',
      es:'Por un minuto|No siempre hace falta saber qué decir enseguida. / Sin explicaciones|No necesito la historia entera para quedarme aquí contigo. / Podemos solo|Hablamos si quieres. Si no, un té y un poco de silencio. / El silencio|La amistad también puede ser eso.'
    }],
    ['team','Одна команда','О том, как друг делает трудное чуть легче.','friendship','orbit','amber','type','terminal','#dfa66e','film',{
      ru:'Без формы|У нашей команды нет формы, названия и кубков. / Тактика|Если у одного сложный день, второй не обязан чинить весь мир. / Первый ход|Иногда достаточно сказать: «Давай разделим это на две части». / Мы в деле|Мне нравится быть в одной команде с тобой.',
      uk:'Без форми|У нашої команди немає форми, назви й кубків. / Тактика|Якщо в одного важкий день, другий не мусить лагодити весь світ. / Перший хід|Іноді досить сказати: «Давай розділимо це на дві частини». / Ми в грі|Мені подобається бути з тобою в одній команді.',
      en:'No uniforms|Our team has no uniform, name, or trophies. / Game plan|When one of us has a rough day, the other doesn’t have to fix the world. / First move|Sometimes “Let’s split this into two parts” is enough. / In the game|I like being on your team.',
      it:'Senza divise|La nostra squadra non ha divise, nome o trofei. / Tattica|Se uno ha una brutta giornata, l’altro non deve aggiustare il mondo intero. / Prima mossa|A volte basta dire: «Facciamone due pezzi». / In campo|Mi piace giocare nella tua squadra.',
      es:'Sin uniformes|Nuestro equipo no tiene uniforme, nombre ni trofeos. / Táctica|Si uno tiene un mal día, el otro no tiene que arreglar el mundo. / Primera jugada|A veces basta con decir: «Vamos a dividir esto en dos». / En juego|Me gusta estar en tu equipo.'
    }],
    ['open-door','Открытая дверь','Простое приглашение вернуться к разговору.','friendship','heart','paper','reveal','none','#c99a7a','none',{
      ru:'Между сообщениями|Иногда время между сообщениями растягивается незаметно. / Не со счёта|Я не считаю, кто сколько раз написал первым. / Без церемоний|Если хочется поговорить, можно начать прямо с середины. / Приглашение|Дверь открыта. Расскажи любую мелочь, и начнём с неё.',
      uk:'Між повідомленнями|Іноді час між повідомленнями непомітно розтягується. / Без рахунку|Я не рахую, хто скільки разів написав першим. / Без церемоній|Якщо хочеться поговорити, можна почати просто із середини. / Запрошення|Двері відчинені. Розкажи будь-яку дрібницю, і почнемо з неї.',
      en:'Between messages|Sometimes the time between messages stretches without us noticing. / No scorecard|I’m not keeping track of who wrote first. / No ceremony|If you feel like talking, you can start right in the middle. / An invitation|The door’s open. Tell me any little thing, and we’ll start there.',
      it:'Tra i messaggi|A volte il tempo tra un messaggio e l’altro si allunga senza che ce ne accorgiamo. / Nessun punteggio|Non tengo il conto di chi ha scritto per primo. / Senza cerimonie|Se ti va di parlare, puoi cominciare direttamente da metà. / Un invito|La porta è aperta. Raccontami una cosa qualsiasi e partiamo da lì.',
      es:'Entre mensajes|A veces el tiempo entre mensajes se estira sin que nos demos cuenta. / Sin llevar la cuenta|No estoy contando quién escribió primero. / Sin ceremonias|Si quieres hablar, puedes empezar directamente por la mitad. / Una invitación|La puerta está abierta. Cuéntame cualquier cosa pequeña y empezamos por ahí.'
    }],
    ['anniversary','Ещё одна страница','Годовщина как повод оглянуться и выбрать будущее.','occasion','heart','blush','reveal','original','#e5a6ac','petals',{
      ru:'Дата на полях|Сегодняшнее число приятно обвести кружком. / Между датами|Но всё важное живёт между отметками календаря. / Следующая страница|Мне хочется оставить на ней место и обычным дням, и неожиданным поворотам. / С годовщиной|Я рад, что эту историю мы продолжаем писать вместе.',
      uk:'Дата на полях|Сьогоднішнє число приємно обвести кружечком. / Між датами|Та все важливе живе між позначками календаря. / Наступна сторінка|Хочу лишити на ній місце і звичайним дням, і несподіваним поворотам. / З річницею|Мені радісно, що ми далі пишемо цю історію разом.',
      en:'A date in the margin|Today’s date is worth circling. / Between dates|But the important things happen between marks on a calendar. / The next page|I want to leave room for ordinary days and unexpected turns alike. / Happy anniversary|I’m glad we’re still writing this story together.',
      it:'Una data a margine|Mi piace cerchiare la data di oggi. / Tra le date|Ma le cose importanti succedono tra un segno e l’altro del calendario. / La prossima pagina|Voglio lasciarci spazio per i giorni comuni e per le sorprese. / Buon anniversario|Mi fa felice continuare a scrivere questa storia insieme.',
      es:'Una fecha al margen|Da gusto rodear con un círculo la fecha de hoy. / Entre fechas|Pero lo importante pasa entre las marcas del calendario. / La siguiente página|Quiero dejar sitio para los días normales y para los giros inesperados. / Feliz aniversario|Me alegra que sigamos escribiendo esta historia juntos.'
    }],
    ['birthday','Свечи и выходной','Тёплое поздравление без списка того, что пора успеть.','occasion','stars','celestial','reveal','bright','#f4bb90','fireflies',{
      ru:'Твой день|Сегодня можно выбрать самую странную песню и поставить её первой. / Свечи|Если задуваешь свечи, совсем не обязательно говорить, чего хочется. / Без списка|Желаю в новом году жизни не только успевать, но и получать удовольствие. / С днём рождения|И пусть самый вкусный кусок будет твоим.',
      uk:'Твій день|Сьогодні можна обрати найдивнішу пісню й поставити її першою. / Свічки|Як задуватимеш свічки, зовсім не обов’язково казати, чого хочеться. / Без списку|Бажаю в новому році життя не лише встигати, а й отримувати задоволення. / З днем народження|І нехай найсмачніший шматочок буде твоїм.',
      en:'Your day|Today you get to put the weirdest song on first. / Candles|If you blow out candles, you don’t have to tell anyone what you wished for. / No checklist|I hope this year brings you time to enjoy things, not just get them done. / Happy birthday|And the best slice is yours.',
      it:'Il tuo giorno|Oggi puoi scegliere la canzone più strana e metterla per prima. / Candeline|Se spegni le candeline, non devi dire a nessuno che cosa hai desiderato. / Senza lista|Ti auguro un anno in cui non solo fare tutto, ma anche godertelo. / Buon compleanno|E la fetta più buona è tua.',
      es:'Tu día|Hoy puedes elegir la canción más rara y ponerla la primera. / Velas|Si soplas las velas, no tienes que contarle a nadie qué has pedido. / Sin lista|Ojalá este año tengas tiempo de disfrutar, no solo de hacer cosas. / Feliz cumpleaños|Y el trozo más rico es para ti.'
    }],
    ['new-chapter','Новая глава','Напутствие перед переменами, без лишнего давления.','occasion','orbit','paper','reveal','quiet','#c99c7f','aurora',{
      ru:'Пустая страница|Начинать с чистого листа бывает не так легко, как звучит. / Первые строки|Не обязательно сразу знать, чем закончится глава. / Свой темп|Можно написать одну строку и дать себе время на следующую. / Напутствие|Пусть этот поворот окажется твоим. И пусть рядом будут те, кто это понимает.',
      uk:'Чиста сторінка|Починати з чистого аркуша буває не так легко, як здається. / Перші рядки|Не обов’язково одразу знати, чим скінчиться розділ. / Свій темп|Можна написати один рядок і дати собі час на наступний. / Напуття|Хай цей поворот буде твоїм. І хай поруч будуть ті, хто це розуміє.',
      en:'A blank page|Starting over isn’t always as easy as it sounds. / The first lines|You don’t have to know how the chapter ends. / Your own pace|You can write one line, then give yourself time for the next. / A wish|May this turn be yours. May the people around you understand that.',
      it:'Una pagina bianca|Ricominciare non è sempre facile come sembra. / Le prime righe|Non devi sapere subito come finirà il capitolo. / I tuoi tempi|Puoi scrivere una riga e darti il tempo per la prossima. / Un augurio|Che questa svolta sia tua. E che accanto ci sia chi lo capisce.',
      es:'Una página en blanco|Empezar de cero no siempre es tan fácil como suena. / Primeras líneas|No hace falta saber ya cómo termina el capítulo. / A tu ritmo|Puedes escribir una línea y darte tiempo para la siguiente. / Un deseo|Que este giro sea tuyo. Y que tengas cerca a quien lo entienda.'
    }],
    ['thank-you','Не просто «спасибо»','Благодарность, в которой есть место конкретному поступку.','occasion','heart','paper','dissolve','none','#bf8d79','none',{
      ru:'Обычное слово|Слово «спасибо» удобно бросить на ходу. / Не на ходу|Но сейчас мне хочется остановиться и сказать его не мимоходом. / Что стоит за ним|Твоя забота имеет значение. Даже когда тебе кажется, что это мелочь. / Вот и всё|Спасибо, что захотелось сделать чей-то день немного легче.',
      uk:'Звичайне слово|Слово «дякую» зручно кинути на ходу. / Не на ходу|А зараз хочеться зупинитися й сказати його не побіжно. / Що за ним|Твоя турбота має значення. Навіть коли тобі здається, що це дрібниця. / Ось і все|Дякую, що тобі захотілося зробити чийсь день трохи легшим.',
      en:'An everyday word|“Thanks” is an easy thing to say in passing. / Not in passing|This time I want to stop long enough to mean it out loud. / What it means|Your kindness matters, even when it seems like a small thing to you. / That’s it|Thank you for wanting to make someone’s day a little easier.',
      it:'Una parola comune|È facile dire «grazie» di sfuggita. / Non di sfuggita|Stavolta voglio fermarmi e dirlo con calma, pensando a ciò che significa. / Che cosa c’è dietro|La tua attenzione conta, anche quando ti sembra una sciocchezza. / Tutto qui|Grazie per aver voluto rendere un po’ più leggera la giornata di qualcuno.',
      es:'Una palabra cotidiana|Es fácil decir «gracias» de pasada. / No de pasada|Hoy quiero pararme y decirlo con calma, sabiendo lo que significa. / Lo que hay detrás|Tu gesto importa, aunque a ti te parezca poca cosa. / Eso es todo|Gracias por querer hacerle el día un poco más fácil a alguien.'
    }],
    ['milestone','Пауза для победы','Не перепрыгивать сразу к следующей цели.','occasion','stars','amber','type','bright','#f1be7e','fireflies',{
      ru:'Отметка|Сделанное легко превратить в очередную галочку. / Секунду|Но не надо сразу открывать список следующих дел. / Оглянись|Ты дошёл до этой точки. Разреши себе заметить это. / За тебя|Сегодня можно просто порадоваться тому, что получилось.',
      uk:'Позначка|Зроблене легко перетворити на ще одну галочку. / Секунду|Але не треба одразу відкривати список наступних справ. / Озирнись|Ти вже тут. Дозволь собі це помітити. / За тебе|Сьогодні можна просто порадіти тому, що вдалося.',
      en:'A check mark|It’s easy to turn what you’ve done into another box ticked. / One second|You don’t have to open the next to-do list right away. / Look back|You made it to this point. Let yourself notice that. / Here’s to you|Today you can simply enjoy what worked out.',
      it:'Una spunta|È facile ridurre quel che hai fatto a un’altra casella spuntata. / Un secondo|Non serve aprire subito la prossima lista di cose da fare. / Guardati indietro|Sei qui. Concediti il tempo di accorgertene. / A te|Oggi puoi semplicemente goderti quello che è riuscito.',
      es:'Una casilla|Es fácil convertir lo que has hecho en otra casilla tachada. / Un segundo|No hace falta abrir enseguida la siguiente lista de tareas. / Mira atrás|Has llegado hasta aquí. Date tiempo para darte cuenta. / Por ti|Hoy puedes alegrarte sin más de lo que salió bien.'
    }]
  ];

  const loops = {everyday:'none',terminal:'none',rain:'rain',moon:'aurora',orbit:'none',stars:'fireflies'};
  const stickers = {sunday:'petal','first-glance':'heart',anniversary:'petal', birthday:'spark', milestone:'spark'};
  const editorial = root.LoveGiftLetterScripts;
  const list = Object.freeze([
    ...original.map(x=>({...x,category:x.id==='moon'?'distance':'love',loop:loops[x.id],sticker:'none'})),
    ...extra.map(([id,title,description,category,motif,look,motion,track,accent,loop])=>({id,title,description,category,motif,look,motion,track,accent,loop,sticker:stickers[id]||'none'})),
    ...(Array.isArray(editorial?.list) ? editorial.list : [])
  ].map(Object.freeze));
  for (const [id,,,,,,,,,,localized] of extra) {
    stories[id]=Object.fromEntries(Object.entries(localized).map(([lang,copy])=>[lang,copy.split(' / ').map(scene=>scene.split('|'))]));
  }
  function clean(value,max) {
    if (typeof value!=='string') return '';
    const input=value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/gu,' ').replace(/\s+/gu,' ').trim();
    let result='';
    for (const char of input) {
      if(result.length+char.length>max)break;
      result+=char;
    }
    return result.trimEnd();
  }
  function compose(options) {
    const values=options||{};
    const selected=list.find(x=>x.id===values.preset)||list[0];
    if(!Object.hasOwn(stories,selected.id)&&typeof editorial?.compose==='function') {
      const authored=editorial.compose(values);
      if(authored)return authored;
    }
    const language=Object.hasOwn(languages,values.language)?values.language:'ru';
    const timings=[0,8,17,26];
    const memory=clean(values.memory,145), feeling=clean(values.feeling,145);
    const scenes=stories[selected.id][language].map(([title,...lines],index)=>({title,lines,start:timings[index]}));
    if(memory)scenes[1].lines.push(memory);
    if(feeling)scenes[3].lines.splice(-1,0,feeling);
    const {motif,look,motion,track,accent,loop,sticker}=selected;
    return {recipient:clean(values.recipient,72),signature:clean(values.signature,72),scenes,duration:38,trackStart:0,accent,track,motif,look,motion,language,loop,sticker};
  }
  root.LoveGiftPresets=Object.freeze({list,compose,languages});
})(typeof window!=='undefined'?window:globalThis);
