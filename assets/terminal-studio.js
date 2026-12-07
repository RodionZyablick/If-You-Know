/* Terminal director's desk: buildless, local-first authoring. */
(function (global) {
  'use strict';
  const custom = global.LoveGiftLetterCustom;
  const storyModel = global.LoveGiftStoryData || (typeof module === 'object' && module.exports ? require('./gift-story-data.js') : null);
  const DRAFT_KEY = 'love.terminal.draft.v1';
  const editions = global.LoveGiftFilmEditions || (typeof module==='object'&&module.exports?require('./gift-film-editions.js'):null);
  const finishes=global.LoveGiftObjectFinishes;
  const styles = Object.freeze({
    motif: Object.freeze([['heart','Сердце'],['stars','Созвездие'],['rain','Дождь'],['moon','Луна'],['orbit','Орбита'],['rose','Роза'],['butterfly','Бабочка'],['diamond','Бриллиант'],['planet','Планета'],['infinity','Бесконечность'],['snowflake','Снежинка'],['crane','Журавлик'],['letter','Конверт'],['lantern','Фонарь'],['present','Подарок'],['cat','Кот'],['fox','Лиса'],['bear','Медвежонок'],['rabbit','Кролик'],['duck','Утка'],['owl','Сова'],['frog','Лягушка'],['whale','Кит'],['fish','Рыбка'],['turtle','Черепашка'],['mushroom','Гриб'],['cactus','Кактус'],['tree','Дерево'],['pine','Ёлка'],['palm','Пальма'],['cloud','Облако'],['sun','Солнце'],['comet','Комета'],['rocket','Ракета'],['ufo','Тарелка'],['castle','Замок'],['cottage','Домик'],['bridge','Мостик'],['coffee','Кофе'],['cupcake','Капкейк'],['candle','Свеча'],['key','Ключ'],['camera','Фотоаппарат'],['compass','Компас'],['hourglass','Песочные часы'],['seashell','Ракушка'],['jellyfish','Медуза'],['carousel','Карусель'],['gramophone','Граммофон'],['firefly','Банка со светлячками'],['typewriter','Печатная машинка'],['swan','Лебедь'],['gothheart','Готическое сердце']]),
    modelStyle: Object.freeze([['wire','Каркас'],['voxel','Пиксельный объём'],['cartoon','Мультфильм'],['ink','Тушь'],['porcelain','Фарфор'],['metal','Полированный металл'],['neon','Неон'],['paper','Слоёная бумага'],['cel','Сел-шейдинг'],['blueprint','Чертёж'],['stained','Витраж'],['obsidian','Обсидиан'],['wood','Резное дерево']]),
    edition: Object.freeze(editions?.list.map(row=>[row.id,row.label]) || [['terminal','Терминал']]),
    look: Object.freeze([['amber','Тёплый янтарь'],['noir','Нуар'],['blush','Розовый свет'],['celestial','Космос'],['paper','Бумага'],['midnight','Полночь'],['porcelain','Фарфор'],['emerald','Изумруд'],['coral','Коралл'],['lavender','Лаванда'],['neon','Неон'],['monochrome','Монохром']]),
    modelLoop: Object.freeze([['drift','Свободное движение'],['spin','Вращение'],['rock','Покачивание'],['float','Парение'],['still','Без движения']]),
    motion: Object.freeze([['type','Построчный набор'],['reveal','Строка целиком'],['dissolve','Мягкое проявление']]),
    loop: Object.freeze([['none','Без движения'],['aurora','Северное сияние'],['rain','Дождь'],['petals','Лепестки'],['fireflies','Светлячки'],['film','Киноплёнка']]),
    sticker: Object.freeze([['none','Без акцента'],['heart','Сердце'],['spark','Искра'],['petal','Лепесток']]),
    language: Object.freeze([['ru','Русский'],['uk','Українська'],['en','English'],['it','Italiano'],['es','Español']])
  });
  const introStyles = Object.freeze([
    ['none','Без вступления'],['envelope','Конверт'],['stars','Созвездие'],['type','Печать'],
    ['bloom','Цветение'],['iris','Диафрагма'],['ribbon','Лента'],['film','Киноплёнка']
  ]);
  const introChoice = key => introStyles.some(([kind]) => kind === key) ? key : 'none';
  const validPhotoSlot = key => Number.isInteger(key) && key >= 1 && key <= 5 ? key : 0;
  function normalizeIntro(value) {
    const info = value && typeof value === 'object' ? value : {};
    const intro = {kind:introChoice(info.kind),title:typeof info.title === 'string' ? info.title.slice(0,72) : '',
      note:typeof info.note === 'string' ? info.note.slice(0,120) : ''};
    if (typeof info.accent === 'string' && /^#[0-9a-f]{6}$/i.test(info.accent)) intro.accent = info.accent;
    return intro;
  }
  const progressStages = Object.freeze([
    Object.freeze({id:'foundation',panel:'scenes',label:'Основа',next:'К оформлению',target:'sound'}),
    Object.freeze({id:'design',panel:'sound',label:'Оформление',next:'К отправке',target:'share'}),
    Object.freeze({id:'delivery',panel:'share',label:'Отправка',next:'К способам отправки',target:'share'})
  ]);
  function progressRoute(panel, canDeliver) {
    const stages = canDeliver ? progressStages : progressStages.slice(0, 2);
    const active = stages.find(stage=>stage.panel===panel) || stages[0];
    const next = active.panel==='sound'&&!canDeliver ? {label:'К сценам',target:'scenes'} : {label:active.next,target:active.target};
    return {stages,active,next};
  }
  function progressSummary(data, media = {}, moments = []) {
    const count = data.scenes.length;
    const sceneLabel = count===1 ? '1 сцена' : count<5 ? count+' сцены' : count+' сцен';
    const duration = Math.round(data.duration);
    const time = Math.floor(duration/60)+':'+String(duration%60).padStart(2,'0');
    const slots = new Set(data.scenes.map(scene=>scene.photoSlot).filter(slot=>slot&&moments[slot-1]?.name));
    const photos = slots.size + Number(!!media.photo?.name);
    const audio = media.audio?.name ? 'Своя музыка' : data.track==='none' ? 'Без музыки' : 'Трек из каталога';
    return [sceneLabel,time,audio,...(photos ? ['Фото: '+photos] : []),...(media.voice?.name ? ['Голосовое'] : [])].join(' · ');
  }
  const categories = Object.freeze([
    ['love','Любовь'],['distance','На расстоянии'],['friendship','Для друзей'],['occasion','Повод и настроение']
  ]);
  const categoryOf = value => categories.some(([key]) => key === value) ? value : 'love';
  const choice = (field, value) => styles[field].some(([key]) => key === value) ? value : styles[field][0][0];
  const builtInTracks = [
    {id:'terminal',title:'Терминал',mood:'original',moodLabel:'Авторская музыка',path:'./assets/terminal-score.mp3'},
    {id:'original',title:'Тихие строки',mood:'piano',moodLabel:'Фортепиано',path:'./assets/score.mp3'},
    {id:'quiet',title:'Далёкий свет',mood:'ambient',moodLabel:'Эмбиент',path:'./assets/mood-quiet.mp3'},
    {id:'bright',title:'После дождя',mood:'bright',moodLabel:'Лёгкая мелодия',path:'./assets/mood-bright.mp3'}
  ];
  function catalogTracks() {
    const fromCatalog = Array.isArray(global.LoveGiftCatalog?.tracks) ? global.LoveGiftCatalog.tracks : [];
    const choices = new Map(builtInTracks.map(track=>[track.id,track]));
    for (const row of fromCatalog) {
      if (!row || !/^[a-z0-9_-]{1,40}$/.test(row.id) || row.id==='none' ||
          typeof row.title!=='string' || !row.title.trim() ||
          typeof row.path!=='string' || !/^\.\/assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:mp3|ogg|m4a|wav)$/i.test(row.path)) continue;
      const mood=typeof row.mood==='string' && /^[a-z0-9_-]{1,40}$/.test(row.mood) ? row.mood : 'misc';
      choices.set(row.id,{id:row.id,title:row.title.slice(0,100),path:row.path,mood,
        moodLabel:typeof row.moodLabel==='string' && row.moodLabel.trim() ? row.moodLabel.slice(0,64) : 'Разное'});
    }
    return [...choices.values()];
  }
  const validTrack = id => id==='none' || catalogTracks().some(track=>track.id===id);
  const copy = value => JSON.parse(JSON.stringify(value));
  const keep = (value, min, max) => Math.min(max, Math.max(min, value));
  const finite = (value, fallback) => Number.isFinite(Number(value)) && value !== '' && value != null ? Number(value) : fallback;
  const round = value => Math.round(value * 10) / 10;

  function loadDraft(key) {
    try {
      const value = JSON.parse(global.localStorage.getItem(key || DRAFT_KEY));
      return value && typeof value === 'object' && Array.isArray(value.scenes) && value.scenes.length ? value : null;
    } catch (_) { return null; }
  }

  function normalize(source) {
    const data = source && typeof source === 'object' ? copy(source) : {};
    const list = Array.isArray(data.scenes) && data.scenes.length ? data.scenes.slice(0, 12) : [{ title:'Начало', lines:[''], start:0 }];
    data.duration = round(keep(finite(data.duration, 26), Math.max(4, list.length * 2), 90));
    data.scenes = list.map((item, i) => {
      const scene = item && typeof item === 'object' ? item : {};
      const normalized = {...scene, title:String(scene.title || '').slice(0, 65), lines:Array.isArray(scene.lines) && scene.lines.length ? scene.lines.slice(0, 6).map(s => String(s).slice(0, 145)) : [''], start:i ?  round(keep(finite(scene.start, i * 5), 2 * i, data.duration - (list.length - i) * 2)) : 0 };
      if (scene.chapter != null) {
        const chapter = storyModel?.cleanChapter(scene.chapter);
        if (chapter) normalized.chapter = chapter;
        else delete normalized.chapter;
      }
      delete normalized.photoSlot;
      const slot = validPhotoSlot(scene.photoSlot);
      if (slot) normalized.photoSlot = slot;
      return normalized;
    });
    for (let i = 1; i < data.scenes.length; i++) data.scenes[i].start = round(Math.max(data.scenes[i].start, data.scenes[i - 1].start + 2));
    const story = storyModel?.clean(data.story);
    if (story) data.story = story;
    else delete data.story;
    data.coverTitle = typeof data.coverTitle==='string' ? data.coverTitle.trim().slice(0,72) : '';
    data.intro = normalizeIntro(data.intro);
    const letterStyle=custom?.clean(data.letterStyle);
    if(letterStyle&&Object.keys(letterStyle).length)data.letterStyle=letterStyle;
    else delete data.letterStyle;
    const afterword = data.afterword;
    if(afterword && typeof afterword==='object' && !Array.isArray(afterword)){
      const text=typeof afterword.text==='string'?afterword.text.slice(0,280):'';
      const photo=afterword.photo===true, voice=afterword.voice===true;
      if(text.trim()||photo||voice)data.afterword={text,photo,voice};
      else delete data.afterword;
    }else delete data.afterword;
    data.recipient = String(data.recipient || '').slice(0, 72);
    data.signature = String(data.signature || '').slice(0, 72);
    Object.keys(styles).forEach(key => { data[key] = choice(key, data[key]); });
    if(typeof data.modelAccent!=='string' || !/^#[0-9a-f]{6}$/i.test(data.modelAccent))delete data.modelAccent;
    data.accent = /^#[0-9a-f]{6}$/i.test(data.accent || '') ? data.accent : '#ed997e';
    if (data.voiceStart != null && Number.isFinite(Number(data.voiceStart))) data.voiceStart = round(keep(Number(data.voiceStart),0,data.duration-0.5));
    else delete data.voiceStart;
    if (!validTrack(data.track)) data.track = 'terminal';
    data.trackStart = round(keep(finite(data.trackStart, 0), 0, 899.5));
    if (data.trackEnd != null) data.trackEnd = round(keep(finite(data.trackEnd, data.trackStart + 0.5), data.trackStart + 0.5, 900));
    return data;
  }

  function mount(container, hooks = {}) {
    if (!container) throw new TypeError('Missing Terminal studio container');
    let data = normalize(hooks.data);
    let current = 0, panel = 'scenes', sceneMode = hooks.startManual ? 'manual' : 'quick', saving = 0, stopped = false;
    let candidate = null, quickUndo = null, textLinkResult = '', textLinkBusy = false, textLinkRevision = -1, sharing = false;
    let projectBusy = '', projectConfirmation = '', projectFile = null, projectStatusRevision = 0, receiverBusy = false, deliveryBusy = false;
    let publishEnabled = hooks.publishEnabled !== false, publishExplanation = '';
    let published = null, busy = false, downloading = false, audioPending = false, photoPending = false, voicePending = false, revision = 0;
    const media = { audio: {}, photo: {}, voice: {}, voice2: {}, voice3: {} };
    const tracks = catalogTracks();
    let previewAudio = null, auditionId = '', auditionEpoch = 0, remixUndo = null;
    const sequence = { audio:0, photo:0, voice:0, voice2:0, voice3:0 };
    const moments = Array(5).fill(null);
    const momentProgress = new Set();
    const hasMomentHook = typeof hooks.onMoment === 'function';
    const hasMomentBatch = typeof hooks.onMomentBatch === 'function';
    const canDeliver = ['onPublish','onDownload','onTextLink','onRecipientPreview','onDeliveryCheck'].some(key=>typeof hooks[key]==='function');
    let momentBatchPending = false, autoPlacePhotos = Boolean(hooks.autoPlacePhotos);
    const momentBusy = () => momentBatchPending || momentProgress.size > 0;
    container.classList.add('td-shell');
    container.innerHTML = `
      <header class="td-heading">
        <div><p class="td-kicker"><span></span> РЕЖИССЁРСКАЯ СТУДИЯ</p><h2 tabindex="-1" data-td="headline">Сними своё <em>письмо.</em></h2><p>Собери сцены, подложи музыку и отправь готовый подарок.</p></div>
        <button type="button" class="td-button td-preview" data-td="preview">▷ Смотреть с начала</button>
      </header>
      <details class="td-project" data-td="project">
        <summary>Проект и резервные копии</summary>
        <div class="td-project-body">
          <p class="td-help" data-td="legacy-saving">Автосохранение текста и настроек работает отдельно. Чтобы сохранить ещё фото и музыку, нажми «Сохранить черновик целиком».</p>
          <p class="td-help" data-td="named-saving" hidden>Проект со всеми вложениями сохраняется автоматически. Для отдельной резервной копии скачай .gift.json.</p>
          <button type="button" class="td-button" data-td="project-copy" hidden>Сохранить как проект</button>
          <div class="td-project-grid">
            <div class="td-card" data-td="browser-project-card">
              <h3>В этом браузере</h3>
              <p class="td-help">Сохранённая копия включает выбранные файлы и остаётся только в этом браузере. Она не публикуется. При очистке данных браузера копия пропадёт.</p>
              <div class="td-project-actions">
                <button type="button" class="td-button td-primary" data-td="project-save">Сохранить черновик целиком</button>
                <button type="button" class="td-button" data-td="project-restore">Восстановить сохранённый</button>
                <button type="button" class="td-button td-project-delete" data-td="project-clear">Удалить сохранённую копию</button>
              </div>
            </div>
            <div class="td-card" data-td="file-project-card">
              <h3>Резервная копия .gift.json</h3>
              <p class="td-help">Файл проекта можно открыть на другом устройстве. Он может содержать личный текст, фото и музыку без шифрования. Для отправки получателю используй раздел «Отправка».</p>
              <div class="td-project-actions">
                <button type="button" class="td-button" data-td="project-export">Скачать .gift.json</button>
                <button type="button" class="td-button" data-td="project-import">Импортировать .gift.json</button>
                <input type="file" data-td="project-file" accept=".gift.json,.json,application/json" aria-label="Выбрать файл проекта .gift.json" hidden>
              </div>
            </div>
          </div>
          <div class="td-project-confirm" data-td="project-confirm" role="group" aria-labelledby="td-project-question" hidden>
            <p class="td-help" id="td-project-question" data-td="project-question"></p>
            <div class="td-file-row"><button type="button" class="td-button td-primary" data-td="project-yes">Продолжить</button><button type="button" class="td-button" data-td="project-no">Отмена</button></div>
          </div>
          <p class="td-help td-project-status" data-td="project-status" role="status"></p>
        </div>
      </details>
      <section class="td-progress" aria-labelledby="td-progress-title">
        <div class="td-progress-main">
          <p class="td-progress-kicker td-kicker">МАРШРУТ СОЗДАНИЯ</p>
          <h3 id="td-progress-title" class="td-progress-title">Твой подарок</h3>
          <p class="td-progress-summary" data-td="progress-summary"></p>
        </div>
        <ol class="td-progress-steps" aria-label="Этапы создания">
          ${progressStages.map((stage,index)=>`<li${stage.panel==='share'&&!canDeliver?' hidden':''}><button type="button" class="td-progress-step" data-stage="${stage.id}"><span class="td-progress-number" aria-hidden="true">0${index+1}</span><span>${stage.label}</span></button></li>`).join('')}
        </ol>
        <button type="button" class="td-button td-primary td-progress-next" data-td="progress-next">${progressStages[0].next}</button>
      </section>
      <div class="td-tabs" role="group" aria-label="Разделы студии" data-td="tab-bar">
        <button type="button" aria-pressed="true" data-panel="scenes"><strong>01</strong> Сцены</button>
        <button type="button" aria-pressed="false" data-panel="sound"><strong>02</strong> Звук и кадр</button>
        <button type="button" aria-pressed="false" data-panel="share"><strong>03</strong> Отправка</button>
        <button type="button" class="td-button td-mobile-preview" data-td="sticky-preview" aria-label="Смотреть фильм с начала" title="Смотреть фильм с начала"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m9 5 10 7-10 7z"/></svg></button>
      </div>
      <section class="td-panel" tabindex="-1" data-pane="scenes" aria-label="Монтаж сцен">
        <div class="td-mode" role="group" aria-label="Как собрать историю" data-td="mode-group">
          <button type="button" data-scene-mode="quick" aria-pressed="true"><strong>Быстро</strong><small>Три детали и готовая раскадровка</small></button>
          <button type="button" data-scene-mode="manual" aria-pressed="false"><strong>Вручную</strong><small>Каждая сцена и секунда под твоим контролем</small></button>
        </div>
        <div class="td-basic td-identity" data-td="identity">
          <label>Для кого<input type="text" maxlength="72" data-field="recipient" placeholder="Имя или обращение" autocomplete="off"></label>
          <label>Подпись<input type="text" maxlength="72" data-field="signature" placeholder="Кто собрал письмо" autocomplete="off"></label>
          <label>Язык фильма<select data-field="language"></select></label>
        </div>
        <section class="td-card gs-story-settings" data-td="story-settings" hidden>
          <h3>Как откроется подарок</h3>
          <label>Формат<select data-field="story-format"></select></label>
          <div class="gs-story-settings" data-td="story-options" hidden>
            <div class="td-basic">
              <label>Заголовок на обложке<input data-field="story-title" maxlength="72" placeholder="То, чего ты не знала"></label>
              <label>Дата или короткая подпись на QR-открытке<input data-field="story-card-date" maxlength="40" placeholder="Наш вечер · 7 декабря"></label>
            </div>
            <label>Текст на обложке<textarea data-field="story-cover" rows="2" maxlength="320" placeholder="Я хочу рассказать тебе кое-что…"></textarea></label>
            <label>Печать на обложке<select data-field="story-stamp"></select></label>
            <p class="td-help">Для печати можно загрузить фото подписи или рисунка в «Из наших моментов» и выбрать его здесь.</p>
            <details data-td="story-final">
              <summary>Конверты в финале</summary>
              <p class="td-help">Добавь записку или HTTPS-ссылку на подарок. Дату вводи по своему местному времени. Датированные конверты открываются по опубликованной ссылке.</p>
              <div class="gs-envelope-editor" data-td="story-envelopes"></div>
              <button type="button" class="td-button" data-td="add-envelope">Добавить конверт</button>
            </details>
            <label class="td-check"><input type="checkbox" data-field="story-replies"> Разрешить один ответ от получательницы</label>
            <p class="td-help">Ответ появится в «Опубликованные ссылки» после отправки и может содержать текст и один файл.</p>
          </div>
        </section>
        <div class="td-quick" data-mode-pane="quick">
          <div class="td-quick-copy"><p class="td-kicker">КОНСТРУКТОР ИСТОРИИ</p><h3>С чего всё началось?</h3><p class="td-help">Выбери сюжет, впиши ваш момент и самое важное, что хочешь сказать.</p></div>
          <div class="td-basic td-preset-fields">
            <label>Раздел<select data-td="preset-category" aria-controls="td-preset-select"></select></label>
            <label>Шаблон<select data-td="preset" id="td-preset-select" aria-describedby="td-story-note"></select></label>
          </div>
          <p id="td-story-note" class="td-help td-story-note" data-td="preset-description"></p>
          <div class="td-basic">
            <label>Что вы вспоминаете?<textarea data-td="memory" maxlength="140" rows="2" placeholder="Например, гуляли до рассвета"></textarea></label>
            <label>Что хочется сказать?<textarea data-td="feeling" maxlength="140" rows="2" placeholder="Например, мне рядом с тобой спокойно"></textarea></label>
          </div>
          <div class="td-file-row"><button type="button" class="td-button td-primary" data-td="compose">Подготовить сцены</button><button type="button" class="td-button" data-td="quick-revert" hidden>Вернуть прежние сцены</button></div>
          <p class="td-help td-story-status" role="status" data-td="quick-status"></p>
          <div data-td="candidate" class="td-candidate" hidden>
            <p class="td-kicker">ПРЕДПРОСМОТР / СЦЕНЫ ЕЩЁ НЕ ЗАМЕНЕНЫ</p>
            <ol data-td="candidate-scenes"></ol>
            <label class="td-check"><input type="checkbox" data-td="use-preset-look"> Использовать и оформление сюжета. Музыка и фото не изменятся.</label>
            <button type="button" class="td-button" data-td="apply-story">Заменить сцены этим вариантом</button>
          </div>
        </div>
        <details class="td-moments" data-td="moments" hidden>
          <summary>Из наших моментов <span data-td="moment-count"></span></summary>
          <div class="td-moments-body">
            <p class="td-help">Добавь до пяти фотографий. Можно назначить фото вручную или распределить свободные кадры по порядку. Уже написанные строки и кадры на месте.</p>
            <div class="td-moment-batch" data-td="moment-batch" hidden>
              <div><h3>Выбрать несколько фото</h3><p class="td-help" data-td="moment-batch-hint" id="td-moment-batch-hint">JPEG, PNG или WebP до 12 МиБ. Большие файлы уменьшатся на устройстве перед загрузкой. Уже выбранные фото не заменятся.</p></div>
              <label class="td-file">Выбрать из галереи<input type="file" multiple data-td="moment-batch-input" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" aria-describedby="td-moment-batch-hint td-moment-batch-status"></label>
              <p class="td-help" role="status" data-td="moment-batch-status" id="td-moment-batch-status"></p>
            </div>
            <div class="td-moment-grid" data-td="moment-grid"></div>
            <button type="button" class="td-button" data-td="place-moments">Распределить фото по сценам</button>
            <p class="td-help" role="status" data-td="moment-status"></p>
          </div>
        </details>
        <div class="td-scene-grid" data-mode-pane="manual" hidden>
          <div class="td-cutlist"><h3>Раскадровка</h3><div data-td="scene-list" class="td-scenes" role="group" aria-label="Выбрать сцену"></div><button type="button" class="td-button td-add" data-td="add-scene">+ Добавить сцену</button><label class="td-end">Конец фильма, сек. <input aria-label="Конец фильма, сек." type="number" step="0.1" min="4" max="90" data-field="duration"></label></div>
          <div class="td-edit">
            <div class="td-edit-title"><p data-td="scene-badge" class="td-kicker"></p><button type="button" class="td-button" data-td="preview-scene">▷ С этого кадра</button></div>
            <div class="td-basic td-scene-fields"><label>Название сцены<input maxlength="65" type="text" data-field="scene-title"></label><label>Начало, сек.<input type="number" step="0.1" data-field="scene-start"></label></div>
            <label data-td="scene-photo-row" hidden>Фото в этой сцене<select data-field="scene-photo" aria-describedby="td-scene-photo-help"></select></label>
            <p id="td-scene-photo-help" class="td-help" data-td="scene-photo-help" hidden></p>
            <label>Строки сцены<textarea rows="4" data-field="scene-lines" maxlength="875" aria-describedby="td-line-note"></textarea></label>
            <details class="td-card gs-story-settings" data-td="story-chapter" hidden>
              <summary>Интерактив этой главы</summary>
              <label>Вторая сторона истории<textarea data-field="chapter-perspective" maxlength="900" rows="3" placeholder="Что ты почувствовал в тот момент?"></textarea></label>
              <div class="gs-story-settings" data-td="chapter-clue" hidden>
                <label>Подсказка к следующей главе<textarea data-field="chapter-clue" maxlength="220" rows="2"></textarea></label>
                <label>Ответ для перехода<input data-field="chapter-answer" maxlength="80" placeholder="Оставь пустым, чтобы идти дальше по кнопке"></label>
              </div>
              <label>Появление главы<select data-field="chapter-effect"></select></label>
              <label>Фото подписи или рисунка поверх кадра<select data-field="chapter-stamp"></select></label>
              <label>Голос в главе<select data-field="chapter-voice">
                <option value="0">Без голоса</option><option value="1">Основная запись</option><option value="2">Запись 2</option><option value="3">Запись 3</option>
              </select></label>
              <p class="td-help">Добавь файл или запиши голос в разделе «Звук и кадр». Там же можно настроить рисунок и шрифт для выбранной главы.</p>
            </details>
            <p class="td-help" id="td-line-note">Каждая новая строка появляется отдельно. До 6 строк, до 145 знаков на строку.</p><div class="td-file-row td-scene-actions"><button type="button" class="td-button" data-td="scene-earlier">Раньше</button><button type="button" class="td-button" data-td="scene-later">Позже</button><button type="button" class="td-button" data-td="scene-remove">Удалить сцену</button></div>
          </div>
        </div>
      </section>
      <section class="td-panel" tabindex="-1" data-pane="sound" aria-label="Музыка и личный кадр" hidden>
        <section class="td-card td-personal-letter" data-td="personal-letter" aria-labelledby="td-personal-title">
          <div class="td-visual-title">
            <div><h3 id="td-personal-title">Текст и свой рисунок</h3><p class="td-help">Настройки применяются ко всему письму. На сценах без фото рисунок и символ заменяют 3D-модель.</p></div>
            <button type="button" class="td-button" data-td="personal-preview">Посмотреть сцену</button>
          </div>
          <label data-td="letter-scope" hidden>Где применить настройки<select data-field="letter-scope">
            <option value="all">Во всём подарке</option><option value="chapter">В выбранной главе</option>
          </select></label>
          <div class="td-basic">
            <label>Шрифт<select data-field="letter-font"></select></label>
            <label>Размер<select data-field="letter-size"></select></label>
            <label>Выравнивание<select data-field="letter-align"></select></label>
          </div>
          <div class="td-personal-palette">
            <fieldset>
              <legend>Цвет текста</legend>
              <label class="td-check"><input type="checkbox" data-field="letter-ink-enabled"> Свой цвет текста</label>
              <input type="color" data-field="letter-ink" aria-label="Цвет текста">
            </fieldset>
            <fieldset>
              <legend>Цвет рисунка</legend>
              <label class="td-check"><input type="checkbox" data-field="letter-art-enabled"> Свой цвет рисунка</label>
              <input type="color" data-field="letter-art" aria-label="Цвет рисунка и символа">
            </fieldset>
          </div>
          <div>
            <label>Свои символы<input type="text" data-field="letter-symbol" maxlength="32" placeholder="Инициалы, знак или эмодзи"></label>
            <div class="td-symbol-options" data-td="symbol-options" aria-label="Готовые символы" role="group"></div>
          </div>
          <div>
            <h4>Рисунок от руки</h4>
            <p class="td-help">Нарисуй мышью или пальцем. Последнюю линию можно отменить.</p>
            <canvas class="td-drawing-board" width="600" height="300" data-td="drawing-board" role="img" aria-label="Рисунок от руки"></canvas>
            <div class="td-drawing-tools">
              <button type="button" class="td-button" data-td="drawing-undo">Убрать последнюю линию</button>
              <button type="button" class="td-button" data-td="drawing-clear">Очистить рисунок</button>
              <button type="button" class="td-button" data-td="drawing-restore" hidden>Вернуть рисунок</button>
            </div>
            <p data-td="drawing-status" class="td-help" role="status"></p>
          </div>
          <button type="button" class="td-button" data-td="letter-reset">Вернуть настройки стиля</button>
        </section>
        <section class="td-card td-intro">
          <div class="td-visual-title"><div><h3>Индивидуальное интро</h3><p class="td-help">Вступление появится при открытии подарка. Музыка начнётся после нажатия кнопки просмотра.</p></div><button type="button" class="td-button" data-td="intro-preview">Проверить интро</button></div>
          <div class="td-basic td-intro-options">
            <label>Стиль вступления<select data-field="intro-kind"></select></label>
            <label data-td="intro-accent-row">Свет вступления<input type="color" data-field="intro-accent" value="#ed997e"></label>
          </div>
          <label>Название на обложке<input type="text" data-field="cover-title" maxlength="72" placeholder="Если бы ты знала…"></label>
          <div class="td-basic" data-td="intro-copy">
            <label>Заголовок<input type="text" data-field="intro-title" maxlength="72" placeholder="Например: Только для тебя"></label>
            <label>Личная строка<input type="text" data-field="intro-note" maxlength="120" placeholder="Например: До последнего кадра"></label>
          </div>
        </section>
        <div class="td-card td-visual">
          <div class="td-visual-title"><div><h3>Как выглядит фильм</h3><p class="td-help">Мотив меняет рисунок в кадре. Палитра задаёт свет, а появление текста меняет ритм сцен.</p></div><button type="button" class="td-button" data-td="preview-look">Проверить в плеере</button></div>
          <div class="td-edition-control"><label>Стиль письма<select data-field="edition" aria-describedby="td-edition-hint"></select></label><p id="td-edition-hint" data-td="edition-hint" class="td-help"></p></div>
          <fieldset class="td-look"><legend>Палитра</legend><div data-td="look-list" class="td-swatch-grid" role="group" aria-label="Палитра фильма"></div></fieldset>
          <div class="td-file-row td-remix"><button type="button" class="td-button" data-td="remix-look">Попробовать новый стиль</button><button type="button" class="td-button" data-td="remix-undo" hidden>Вернуть стиль</button></div>
          <p class="td-help" data-td="remix-status" role="status"></p>
          <div class="td-basic td-visual-controls">
            <div class="td-model-finish" data-td="model-finish">
              <label>Оформление 3D-модели<select data-field="model-finish" aria-describedby="td-model-finish-note"></select></label>
              <p class="td-help" id="td-model-finish-note" data-td="model-finish-note" role="status">Готовое сочетание движения, цвета и стиля. Сцены и текст не меняются.</p>
            </div>
            <label>3D-рисунок в кадре<select data-field="motif"></select></label>
            <label>Как рисуется модель<select data-field="modelStyle"></select></label>
            <label>Движение 3D-рисунка<select data-field="modelLoop"></select></label>
            <div class="td-model-color">
              <label>Цвет 3D-модели<input type="color" aria-label="Цвет 3D-модели" data-field="model-accent"></label>
              <button type="button" class="td-button" data-td="reset-model-accent">Цвет сцены</button>
            </div>
            <label>Появление строк<select data-field="motion"></select></label>
            <label>Движение фона<select data-field="loop" aria-describedby="td-loop-help"></select></label>
            <label>GIF-акцент<select data-field="sticker" aria-describedby="td-loop-help"></select></label>
          </div>
          <p id="td-loop-help" class="td-help td-loop-help">Фон и GIF-акцент видны в плеере. При системной настройке «Уменьшение движения» эффекты не анимируются.</p>
        </div>
        <div class="td-media-grid">
          <div class="td-card">
            <h3>Звук</h3><p class="td-help">Трек заиграет после нажатия «Смотреть». В конце выбранного фрагмента музыка остановится.</p>
            <label class="td-track">Трек из каталога<select data-field="track"><option value="terminal">Терминал · оригинальная музыка</option><option value="original">Тихие строки · фортепиано</option><option value="quiet">Далёкий свет · эмбиент</option><option value="bright">После дождя · светлая мелодия</option><option value="none">Без музыки</option><option value="__custom" hidden>Играет своя песня</option></select></label>
            <details class="td-music" data-td="music-catalog">
              <summary>Найти музыку по настроению</summary>
              <div class="td-basic td-music-filters">
                <label>Название или настроение<input type="search" data-td="music-search" autocomplete="off" placeholder="Например: нежная"></label>
                <label>Настроение<select data-td="music-mood"></select></label>
              </div>
              <p class="td-help" data-td="music-count" role="status"></p>
              <p class="td-help" data-td="music-status" role="status"></p>
              <div class="td-music-results" data-td="music-results" aria-label="Найденные треки"></div>
            </details>
            <div class="td-file-row" data-td="audio-row"><label class="td-file">Добавить свою песню<input type="file" data-file="audio" accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,.mp3,.m4a,.wav,.ogg"></label><button type="button" class="td-button" data-clear="audio" hidden>Убрать</button></div>
            <p class="td-help" data-td="audio-status" role="status">MP3, M4A, WAV или OGG до 12 МБ.</p>
            <div class="td-wave" data-td="wave" hidden aria-hidden="true"></div>
            <div class="td-cue-box" data-td="cue-box"><p class="td-help">Монтажные метки. Время трека учитывает начало выбранного отрывка.</p><div class="td-cue-strip" data-td="cue-strip" aria-label="Начало каждой сцены по музыке" role="group"></div>
              <label class="td-track-time" data-td="cue-time-row"><span data-td="cue-time-label">Метка по времени трека</span><input data-field="cue-time" type="number" min="0" max="990" step="0.1" inputmode="decimal" aria-describedby="td-cue-status"></label>
              <p id="td-cue-status" class="td-help" data-td="cue-status" role="status"></p></div>
            <div class="td-basic td-trim"><label>Начало трека, сек.<input type="number" step="0.1" min="0" max="899.5" data-field="trackStart"></label><label>Конец фрагмента, сек.<input type="number" min="0.5" max="900" step="0.1" data-field="trackEnd" placeholder="Как в треке"></label></div>
          </div>
          <div class="td-card">
            <h3>Личный кадр</h3><p class="td-help">Фото откроется в финале фильма.</p>
            <div class="td-file-row" data-td="photo-row"><label class="td-file">Добавить фото<input type="file" data-file="photo" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"></label><button type="button" class="td-button" data-clear="photo" hidden>Убрать</button></div>
            <p class="td-help" data-td="photo-status" role="status">JPEG, PNG или WebP до 3 МБ.</p>
            <label class="td-color">Акцент сцен <input type="color" data-field="accent" value="#ed997e"></label>
            <p class="td-help">Текст сохраняется в этом браузере, файлы можно сохранить через «Проект и резервные копии».</p>
          </div>
          <div class="td-card td-voice-card" data-td="voice-row">
            <div>
              <h3>Голосовое послание</h3>
              <p class="td-help">Добавь готовую запись с признанием, воспоминанием или поздравлением. Пока звучит голос, музыка становится тише.</p>
              <div class="td-file-row"><label class="td-file">Добавить голос<input type="file" data-file="voice" accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/webm,.mp3,.m4a,.wav,.ogg,.webm" aria-describedby="td-voice-status"></label><button type="button" class="td-button" data-clear="voice" hidden>Убрать голос</button></div>
              <div class="gs-story-settings" data-td="extra-voices" hidden>
                <div class="td-file-row" data-td="voice2-row"><label class="td-file">Загрузить запись 2<input type="file" data-file="voice2" accept=".mp3,.m4a,.wav,.ogg,.webm"></label><button type="button" data-clear="voice2" class="td-button" hidden>Убрать запись 2</button></div>
                <p class="td-help" data-td="voice2-status" role="status">До 2 МБ.</p>
                <div class="td-file-row" data-td="voice3-row"><label class="td-file">Загрузить запись 3<input type="file" data-file="voice3" accept=".mp3,.m4a,.wav,.ogg,.webm"></label><button type="button" data-clear="voice3" class="td-button" hidden>Убрать запись 3</button></div>
                <p class="td-help" data-td="voice3-status" role="status">До 2 МБ.</p>
                <label data-td="record-slot-label" hidden>Куда сохранить запись с микрофона<select data-field="record-slot">
                  <option value="voice">Основная запись</option><option value="voice2">Запись 2</option><option value="voice3">Запись 3</option>
                </select></label>
              </div>
              <div class="td-file-row"><button type="button" class="td-button" data-td="record-voice" hidden>Записать голос</button></div>
              <p class="td-help" role="status" data-td="record-status"></p>
              <p id="td-voice-status" class="td-help td-voice-status" data-td="voice-status" role="status">MP3, WAV, OGG или M4A до 6 МБ.</p>
            </div>
            <div class="td-voice-controls" data-td="voice-controls" hidden>
              <label>Голос с какой секунды фильма?<input type="number" step="0.1" min="0" max="89.5" data-field="voiceStart" inputmode="decimal" aria-describedby="td-voice-cue"></label>
              <p id="td-voice-cue" class="td-help" data-td="voice-cue" role="status"></p>
              <div class="td-file-row"><button type="button" class="td-button" data-td="voice-preview">Послушать в фильме</button><button type="button" class="td-button" data-td="voice-finale">Перенести в финал</button></div>
            </div>
          </div>
        </div>
        <section class="td-card td-afterword" aria-labelledby="td-afterword-title">
          <h3 id="td-afterword-title">Сюрприз после фильма</h3>
          <p class="td-help">После последней сцены появится кнопка «Открыть сюрприз». Можно оставить приглашение, отложить финальное фото или голосовое.</p>
          <label>Скрытая записка<textarea data-field="afterword-text" rows="3" maxlength="280" placeholder="В субботу, в семь, там же?"></textarea></label>
          <label class="td-check"><input type="checkbox" data-field="afterword-photo"> Показать личный кадр в сюрпризе</label>
          <label class="td-check"><input type="checkbox" data-field="afterword-voice"> Оставить голосовое для сюрприза</label>
          <p class="td-help" data-td="afterword-status" role="status"></p>
        </section>
      </section>
      <section class="td-panel" tabindex="-1" data-pane="share" aria-label="Способы отправки подарка" hidden>
        <div class="td-card td-receiver-preview" data-td="receiver-preview-card">
          <div><h3>Проверить перед отправкой</h3><p class="td-help">Увидишь текущий черновик, включая выбранные фото, музыку и голос, так, как его увидит получатель. Ничего не публикуется.</p></div>
          <button type="button" class="td-button" data-td="receiver-preview">Посмотреть глазами получателя</button>
          <p class="td-help" data-td="receiver-preview-status" role="status"></p>
        </div>
        <div class="td-card td-delivery-check" data-td="delivery-check-card" hidden>
          <div><h3>Проверка доставки</h3><p class="td-help">Это не отправка получателю. Посмотри, что будет доступно по ссылке.</p></div>
          <button type="button" class="td-button" data-td="delivery-check">Проверить доставку</button>
          <p class="td-help" data-td="delivery-check-status" role="status"></p>
        </div>
        <div class="td-delivery-intro">
          <h3>Как вручить письмо?</h3>
          <p class="td-help">Ссылка открывается сразу в браузере. Файл можно переслать документом, если не хочешь публиковать письмо.</p>
        </div>
        <div class="td-delivery-grid">
          <div class="td-card" data-td="online-card">
            <p class="td-kicker">С ВЛОЖЕНИЯМИ</p><h3>Подарок по ссылке</h3>
            <p class="td-help">При публикации текст и выбранные файлы загрузятся на сайт. Подарок сможет открыть любой, у кого есть ссылка. Не добавляй чужие фото или музыку без разрешения.</p>
            <p class="td-help" data-td="publish-lifetime"></p>
            <p class="td-help td-media-summary" data-td="publish-media"></p>
            <button type="button" class="td-button td-primary" data-td="publish">Опубликовать ссылку</button>
            <p class="td-help" role="status" data-td="publish-status"></p>
            <div class="gs-story-settings" data-td="story-delivery" hidden>
              <label>Срок действия ссылки<select data-field="story-days">
                <option value="7">7 дней</option><option value="30" selected>30 дней</option><option value="90">90 дней</option>
              </select></label>
              <label class="td-check"><input type="checkbox" data-field="story-protected"> Открывать по отдельному коду</label>
            </div>
            <div class="td-published" data-td="published" hidden>
              <p class="td-help" data-td="publication-code" hidden></p>
              <label>Ссылка для получателя <input type="url" readonly data-td="public-url" spellcheck="false"></label>
              <p class="td-help" data-td="hosted-identity"></p>
              <p class="td-help td-snapshot-note" id="td-hosted-snapshot" data-td="hosted-snapshot"></p>
              <p class="td-help td-snapshot-old" id="td-hosted-old" data-td="hosted-old" hidden>Предыдущая версия. Для последних правок опубликуй новую ссылку.</p>
              <div class="td-file-row td-share-actions" aria-describedby="td-hosted-snapshot td-hosted-old">
                <button type="button" class="td-button td-primary" data-td="share-hosted" hidden>Поделиться…</button>
                <button type="button" class="td-button" data-td="copy-url">Скопировать</button>
                <a class="td-button" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" data-td="telegram-hosted">В Telegram</a>
                <a class="td-button" target="_blank" rel="noopener noreferrer" data-td="open-url">Открыть как получатель</a>
                <button type="button" class="td-button" data-td="revoke" hidden>Отозвать ссылку</button>
              </div>
              <p class="td-help" data-td="expiry"></p>
            </div>
          </div>
          <div class="td-card" data-td="text-link-card">
            <p class="td-kicker">БЕЗ ЗАГРУЗКИ</p><h3>Лёгкая ссылка</h3>
            <p class="td-help">Текст и настройки записываются в саму ссылку, а не в отдельный файл на сайте. Не отправляй так конфиденциальное: любой с адресом может прочитать подарок.</p>
            <p class="td-help">Песня только из каталога. Личные фото, музыка и голос не переносятся. У ссылки нет срока действия и её нельзя отозвать.</p>
            <button type="button" class="td-button" data-td="text-link">Ссылка без загрузки файлов</button>
            <p class="td-help" role="status" data-td="text-link-status"></p>
            <div class="td-published" data-td="text-link-result" hidden>
              <p class="td-help" data-td="text-identity"></p>
              <label>Лёгкая ссылка <input type="url" readonly data-td="text-url" spellcheck="false"></label>
              <p class="td-help td-snapshot-note" id="td-text-snapshot">В этой ссылке нет вложений: фото, своей музыки или голоса.</p>
              <p class="td-help td-snapshot-old" id="td-text-old" data-td="text-old" hidden>Предыдущая версия. Собери лёгкую ссылку заново, чтобы включить правки.</p>
              <div class="td-file-row td-share-actions" aria-describedby="td-text-snapshot td-text-old">
                <button type="button" class="td-button td-primary" data-td="share-text" hidden>Поделиться…</button>
                <button type="button" class="td-button" data-td="copy-text-url">Скопировать</button>
                <a class="td-button" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" data-td="telegram-text">В Telegram</a>
                <a class="td-button" target="_blank" rel="noopener noreferrer" data-td="open-text-url">Открыть как получатель</a>
              </div>
            </div>
          </div>
          <div class="td-card" data-td="download-card">
            <p class="td-kicker">БЕЗ ПУБЛИКАЦИИ</p><h3>Отправить файлом</h3>
            <p class="td-help">Файл-подарок включает выбранные музыку, фото и голос. Перешли его как документ. Получателю лучше открыть файл в браузере: некоторые мессенджеры показывают только статичное превью.</p>
            <button type="button" class="td-button" data-td="download">Скачать HTML-подарок</button>
            <p class="td-help" role="status" data-td="download-status"></p>
          </div>
        </div>
      </section>
      <footer class="td-footer"><span data-td="save" role="status"></span><button type="button" class="td-button td-close" data-td="close">Закрыть студию</button></footer>`;

    const at = key => container.querySelector('[data-td="' + key + '"]');
    const field = name => container.querySelector('[data-field="' + name + '"]');
    const fileInput = name => container.querySelector('[data-file="' + name + '"]');
    const clearButton = name => container.querySelector('[data-clear="' + name + '"]');
    const controls = [...container.querySelectorAll('[data-panel]')];
    const panes = [...container.querySelectorAll('[data-pane]')];
    const progressControls = [...container.querySelectorAll('[data-stage]')];
    const modeControls = [...container.querySelectorAll('[data-scene-mode]')];
    const modePanes = [...container.querySelectorAll('[data-mode-pane]')];
    const presets = global.LoveGiftPresets;
    const presetList = (() => {
      try {
        const raw = typeof presets?.list === 'function' ? presets.list() : presets?.list;
        const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.entries(raw).map(([id, p]) => typeof p === 'string' ? {id,label:p} : {...p,id}) : [];
        return list.map(p => typeof p === 'string' ? {id:p,label:p,category:'love'} : {id:p?.id || p?.key || p?.value || p?.slug, label:p?.label || p?.title || p?.name, description:p?.description, category:categoryOf(p?.category)}).filter(p => typeof p.id === 'string' && p.id);
      } catch (_) { return []; }
    })();
    const quickEnabled = presetList.length && typeof presets?.compose === 'function';
    const listen = [];
    function event(target, type, callback) {
      target.addEventListener(type, callback);
      listen.push(() => target.removeEventListener(type, callback));
    }

    const swatches = styles.look.map(([key,label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'td-swatch';
      button.dataset.look = key;
      const sample = document.createElement('span');
      sample.className = 'td-swatch-sample';
      sample.setAttribute('aria-hidden','true');
      button.append(sample, document.createTextNode(label));
      event(button,'click',() => { clearRemix(); data.look = key; paintLook(); changed(); });
      return button;
    });
    at('look-list').replaceChildren(...swatches);
    function option(value,label) {
      const node = document.createElement('option');
      node.value = value;
      node.textContent = label;
      return node;
    }
    function selectOptions(element, options) {
      element.replaceChildren(...options.map(([value,label]) => option(value,label)));
      if(options.length) element.value = options[0][0];
    }
    const drawingBoard=at('drawing-board');
    let chapterStyleScope=false;
    const currentStyle=()=>chapterStyleScope ? data.scenes[current]?.chapter?.style : data.letterStyle;
    const blankChapter=()=>({ perspective:'', clue:'', answer:'', effect:'fade', voice:false });
    let activeStroke='', drawingPointer=null, clearedDrawing=null;
    function paintDrawing(drawing=currentStyle()?.drawing||[]){
      custom?.paint(drawingBoard,drawing,currentStyle()?.artColor||data.modelAccent||data.accent);
      if(!custom)return;
      at('drawing-undo').disabled=!drawing.length;
      at('drawing-clear').disabled=!drawing.length;
      at('drawing-restore').hidden=!clearedDrawing;
    }
    function paintLetter(){
      if(!custom)return;
      const style=currentStyle()||{};
      const scope=at('letter-scope');
      if (scope) scope.hidden=!data.story;
      field('letter-font').value=style.font||'';
      field('letter-size').value=style.size?String(style.size):'';
      field('letter-align').value=style.align||'';
      field('letter-symbol').value=style.symbol||'';
      field('letter-ink-enabled').checked=Boolean(style.textColor);
      field('letter-ink').value=style.textColor||'#f4d9cb';
      field('letter-ink').disabled=!style.textColor;
      field('letter-art-enabled').checked=Boolean(style.artColor);
      field('letter-art').value=style.artColor||data.modelAccent||data.accent;
      field('letter-art').disabled=!style.artColor;
      paintDrawing();
    }
    function setLetter(style){
      const clean=custom.clean(style);
      if(!clean)return false;
      const destination = chapterStyleScope ? (data.scenes[current].chapter ||= blankChapter()) : data;
      const key = chapterStyleScope ? 'style' : 'letterStyle';
      if(Object.keys(clean).length)destination[key]=clean;
      else delete destination[key];
      changed();
      return true;
    }
    function updateLetterFields(){
      const symbol=custom.cleanSymbol(field('letter-symbol').value);
      // Keep leading or trailing spaces under the caret until the field loses focus.
      setLetter({
        ...currentStyle(),
        font:field('letter-font').value||null,
        size:Number(field('letter-size').value)||null,
        align:field('letter-align').value||null,
        symbol,
        textColor:field('letter-ink-enabled').checked?field('letter-ink').value:null,
        artColor:field('letter-art-enabled').checked?field('letter-art').value:null,
      });
      field('letter-ink').disabled=!field('letter-ink-enabled').checked;
      field('letter-art').disabled=!field('letter-art-enabled').checked;
      paintDrawing();
    }
    function setDrawing(drawing){
      if(!setLetter({...currentStyle(),drawing}))return false;
      paintDrawing();
      return true;
    }
    function boardPoint(ev){
      const box=drawingBoard.getBoundingClientRect();
      return custom.point((ev.clientX-box.left)/box.width,(ev.clientY-box.top)/box.height);
    }
    function drawPoint(ev){
      const point=boardPoint(ev);
      if(activeStroke.length<custom.maxStrokeLength&&!activeStroke.endsWith(point))activeStroke+=point;
      paintDrawing([...(currentStyle()?.drawing||[]),activeStroke]);
    }
    if(custom){
      event(field('letter-scope'),'change',ev=>{
        chapterStyleScope=ev.target.value==='chapter';
        clearedDrawing=null;activeStroke='';drawingPointer=null;
        paintLetter();
      });
      selectOptions(field('letter-font'),[['','Шрифт выбранного стиля'],...Object.entries(custom.fonts).map(([key,font])=>[key,font.label])]);
      selectOptions(field('letter-size'),[['','Размер выбранного стиля'],...custom.sizes.map(size=>[String(size),size+'%'])]);
      selectOptions(field('letter-align'),[['','Выравнивание стиля'],...Object.entries(custom.alignments)]);
      for(const key of ['font','size','align','ink-enabled','art-enabled'])event(field('letter-'+key),'change',updateLetterFields);
      for(const key of ['ink','art','symbol'])event(field('letter-'+key),'input',updateLetterFields);
      event(field('letter-symbol'),'blur',()=>{field('letter-symbol').value=currentStyle()?.symbol||'';});
      for(const [symbol,label] of [['♡','Сердце'],['✦','Звезда'],['∞','Бесконечность'],['☾','Луна'],['∿','Волна'],['❋','Цветок']]){
        const button=document.createElement('button');
        button.type='button';button.className='td-button';button.textContent=symbol;
        button.setAttribute('aria-label','Поставить символ «'+label+'»');
        event(button,'click',()=>{field('letter-symbol').value=symbol;updateLetterFields();});
        at('symbol-options').append(button);
      }
      event(drawingBoard,'pointerdown',ev=>{
        if(drawingPointer!==null||ev.button!==0)return;
        const current=currentStyle()?.drawing||[];
        if(current.length>=custom.maxStrokes){
          at('drawing-status').textContent='Достигнут лимит линий. Убери последнюю или очисти рисунок.';
          return;
        }
        drawingPointer=ev.pointerId;
        activeStroke='';
        drawingBoard.setPointerCapture?.(drawingPointer);
        drawPoint(ev);
      });
      event(drawingBoard,'pointermove',ev=>{if(ev.pointerId===drawingPointer)drawPoint(ev);});
      event(drawingBoard,'pointerup',ev=>{
        if(ev.pointerId!==drawingPointer)return;
        drawPoint(ev);
        drawingPointer=null;
        const drawing=[...(currentStyle()?.drawing||[]),activeStroke];
        activeStroke='';
        if(setDrawing(drawing)){
          clearedDrawing=null;
          paintDrawing();
          at('drawing-status').textContent='';
        }else{
          paintDrawing();
          at('drawing-status').textContent='Рисунок достиг лимита. Убери линию, чтобы продолжить.';
        }
      });
      function cancelStroke(ev){
        if(ev.pointerId!==drawingPointer)return;
        drawingPointer=null;activeStroke='';paintDrawing();
      }
      event(drawingBoard,'pointercancel',cancelStroke);
      event(drawingBoard,'lostpointercapture',cancelStroke);
      event(at('drawing-undo'),'click',()=>setDrawing((currentStyle()?.drawing||[]).slice(0,-1)));
      event(at('drawing-clear'),'click',()=>{
        clearedDrawing=currentStyle()?.drawing;
        setDrawing([]);
      });
      event(at('drawing-restore'),'click',()=>{
        const drawing=clearedDrawing||[];
        clearedDrawing=null;setDrawing(drawing);
      });
      event(at('personal-preview'),'click',()=>preview(current,data.scenes[current].start));
      event(at('letter-reset'),'click',()=>{
        const {drawing,symbol}=data.letterStyle||{};
        setLetter({drawing,symbol});paintLetter();
      });
    }else at('personal-letter').hidden=true;

    function paintPresetOptions() {
      const select = at('preset');
      const before = select.value;
      const group = at('preset-category').value;
      const visible = group === 'all' ? presetList : presetList.filter(entry => entry.category === group);
      const labelFor = entry => typeof entry.label === 'string' ? entry.label : entry.label?.ru || entry.id;
      if (group === 'all') {
        const sections = [];
        for (const [key,label] of categories) {
          const entries = visible.filter(entry => entry.category === key);
          if(!entries.length) continue;
          const section = document.createElement('optgroup');
          section.label = label;
          section.append(...entries.map(entry => option(entry.id,labelFor(entry))));
          sections.push(section);
        }
        select.replaceChildren(...sections);
      } else {
        select.replaceChildren(...visible.map(entry => option(entry.id,labelFor(entry))));
      }
      select.value = visible.some(entry => entry.id === before) ? before : visible[0]?.id || '';
      paintPreset();
    }
    selectOptions(field('track'),[...tracks.map(row=>[row.id,row.title+' · '+row.moodLabel]),['none','Без музыки'],['__custom','Играет своя песня']]);
    field('track').querySelector('[value="__custom"]').hidden = true;
    const moodChoices=[...new Map(tracks.map(({mood,moodLabel})=>[mood,moodLabel])).entries()];
    selectOptions(at('music-mood'),[['all','Все настроения'],...moodChoices]);
    ['language','motif','modelLoop','modelStyle','edition','motion','loop','sticker'].forEach(key => selectOptions(field(key),styles[key]));
    const finishField=field('model-finish');
    if(finishes){
      finishField.append(option('','Своё оформление'));
      for(const family of finishes.families){
        const group=document.createElement('optgroup');group.label=family.title;
        finishes.list.filter(item=>item.family===family.id).forEach(item=>group.append(option(item.id,item.title)));
        finishField.append(group);
      }
    }else at('model-finish').hidden=true;
    if (quickEnabled) {
      const groups = categories.flatMap(([key,label]) => {
        const count = presetList.filter(entry => entry.category === key).length;
        return count ? [[key,label + ' (' + count + ')']] : [];
      });
      selectOptions(at('preset-category'),[['all','Все шаблоны ('+presetList.length+')'],...groups]);
      paintPresetOptions();
    } else { sceneMode = 'manual'; at('mode-group').hidden = true; }
    selectOptions(field('intro-kind'),introStyles);
    at('moments').hidden = !hasMomentHook && !hasMomentBatch;
    at('moment-batch').hidden = !hasMomentBatch;
    at('moment-grid').hidden = !hasMomentHook;
    at('scene-photo-row').hidden = !hasMomentHook && !hasMomentBatch;
    at('intro-preview').hidden = typeof hooks.onIntroPreview !== 'function';
    const momentRows = moments.map((_, index) => {
      const block = document.createElement('div');
      block.className = 'td-moment-tile';
      const picker = document.createElement('label');
      picker.className = 'td-file';
      picker.textContent = 'Фото ' + (index + 1);
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';
      picker.append(input);
      const detail = document.createElement('p');
      detail.className = 'td-help td-moment-label';
      detail.textContent = 'Не выбрано';
      detail.setAttribute('role','status');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'td-button';
      remove.textContent = 'Убрать фото ' + (index + 1);
      remove.hidden = true;
      block.append(picker,detail,remove);
      if (hasMomentHook) {
        event(input,'change',() => { if (input.files?.[0]) void changeMoment(index,input.files[0]); });
        event(remove,'click',() => { void changeMoment(index,null); });
      }
      return {block,input,detail,remove};
    });
    at('moment-grid').replaceChildren(...momentRows.map(row=>row.block));
    const canPreview = typeof hooks.onPreview === 'function';
    at('tab-bar').classList.toggle('td-tabs-with-preview',canPreview);
    for (const key of ['preview','sticky-preview','preview-scene','preview-look']) at(key).hidden = !canPreview;

    const remixFields=['look','motif','modelLoop','motion','loop','sticker','accent'];
    const remixes=[
      {look:'porcelain',motif:'rose',modelLoop:'rock',motion:'reveal',loop:'petals',sticker:'petal',accent:'#c86484'},
      {look:'midnight',motif:'planet',modelLoop:'spin',motion:'type',loop:'aurora',sticker:'spark',accent:'#a1baff'},
      {look:'emerald',motif:'crane',modelLoop:'float',motion:'dissolve',loop:'fireflies',sticker:'none',accent:'#72eaca'},
      {look:'coral',motif:'butterfly',modelLoop:'drift',motion:'reveal',loop:'petals',sticker:'heart',accent:'#ff8ca1'},
      {look:'lavender',motif:'diamond',modelLoop:'rock',motion:'dissolve',loop:'aurora',sticker:'spark',accent:'#d6aaff'},
      {look:'neon',motif:'infinity',modelLoop:'spin',motion:'type',loop:'film',sticker:'none',accent:'#ef7cd9'},
      {look:'monochrome',motif:'snowflake',modelLoop:'still',motion:'reveal',loop:'none',sticker:'none',accent:'#ffffff'}
    ];
    function clearRemix() {
      remixUndo = null;
      at('remix-undo').hidden = true;
      at('remix-status').textContent = '';
    }
    function remixStyle() {
      if (!remixUndo) remixUndo=Object.fromEntries(remixFields.map(key=>[key,data[key]]));
      const previous=remixes.findIndex(entry=>entry.look===data.look);
      Object.assign(data,remixes[(previous+1)%remixes.length]);
      at('remix-undo').hidden=false;
      at('remix-status').textContent='Стиль изменён. Текст, фотографии, вступление и музыка остались.'
      fill();changed();
    }
    function undoRemix() {
      if(!remixUndo)return;
      Object.assign(data,remixUndo);
      clearRemix();fill();changed();
      at('remix-status').textContent='Прежний стиль восстановлен.';
      at('remix-look').focus();
    }
    function paintModelFinish(){
      const chosen=finishes?.list.find(row=>data.modelAccent&&row.accent.toLowerCase()===data.modelAccent.toLowerCase()&&row.modelStyle===data.modelStyle&&row.modelLoop===data.modelLoop);
      finishField.value=chosen?.id||'';
      field('model-accent').value=data.modelAccent||data.accent;
      at('reset-model-accent').disabled=!data.modelAccent;
      at('model-finish-note').textContent=chosen?.note||'Готовое сочетание движения, цвета и стиля. Сцены и текст не меняются.';
    }
    function paintLook() {
      paintModelFinish();
      field('edition').value=data.edition;
      field('modelStyle').value=data.modelStyle;
      at('edition-hint').textContent=editions?.get(data.edition).hint || '';
      swatches.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.look === data.look)));
    }
    function renderMode() {
      modeControls.forEach(el => el.setAttribute('aria-pressed',String(el.dataset.sceneMode === sceneMode)));
      modePanes.forEach(el => { el.hidden = el.dataset.modePane !== sceneMode; });
    }
    function useMode(mode) {
      sceneMode = quickEnabled && mode === 'quick' ? 'quick' : 'manual';
      renderMode();
    }
    function paintPreset() {
      const description = presetList.find(p => p.id === at('preset').value)?.description;
      at('preset-description').textContent = typeof description === 'string' ? description : description?.[data.language] || description?.ru || '';
    }
    function discardCandidate() {
      candidate = null;
      at('candidate').hidden = true;
      at('use-preset-look').checked = false;
      at('candidate-scenes').replaceChildren();
      at('quick-status').textContent = '';
    }
    function showCandidate() {
      at('candidate-scenes').replaceChildren(...candidate.scenes.map((scene,index) => {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = scene.title || 'Сцена ' + (index + 1);
        const lines = document.createElement('span');
        lines.textContent = scene.lines.join('\n');
        item.append(title,lines);
        return item;
      }));
      at('candidate').hidden = false;
      at('quick-status').textContent = 'Проверь текст и примени вариант, если он тебе подходит.';
    }
    function syncQuickUndo() {
      at('quick-revert').hidden = !quickUndo;
    }
    function sceneEdited() {
      quickUndo = null;
      syncQuickUndo();
      changed();
    }

    function cancelPendingTextSave() {
      global.clearTimeout(saving);
      saving = 0;
    }
    function saveNow() {
      cancelPendingTextSave();
      if (!hooks.draftKey) return;
      try {
        global.localStorage.setItem(hooks.draftKey, JSON.stringify(data));
        at('save').textContent = 'Черновик сохранён на этом устройстве';
      } catch (_) { at('save').textContent = 'Не удалось сохранить черновик в браузере'; }
    }
    function updateShareActions() {
      at('hosted-old').hidden = !published || published.revision===revision;
      at('text-old').hidden = !textLinkResult || textLinkRevision===revision;
      for(const [key,url] of [['hosted',published?.url],['text',textLinkResult]]) {
        const button=at('share-'+key);
        const current=key==='hosted'?published?.revision===revision:textLinkRevision===revision;
        button.hidden=!url||!current||!canShareURL(url);
        button.disabled=sharing;
        at('telegram-'+key).hidden=!current;
        at(key==='hosted'?'copy-url':'copy-text-url').disabled=!current;
      }
    }
    function markPreviousLinks() {
      if (published && !busy) at('publish-status').textContent = 'Ссылка ведёт на предыдущую опубликованную версию.';
      if (textLinkResult && !textLinkBusy) at('text-link-status').textContent = 'Ссылка содержит предыдущую версию. Собери новую, чтобы включить правки.';
      updateShareActions();
    }
    function changed() {
      revision += 1;
      if (hooks.draftKey) {
        global.clearTimeout(saving);
        saving = global.setTimeout(saveNow, 300);
      }
      markPreviousLinks();
      drawProgress();
      if (typeof hooks.onChange === 'function') hooks.onChange(copy(data));
    }
    function drawProgress() {
      const route = progressRoute(panel,canDeliver);
      progressControls.forEach(node => {
        if(node.dataset.stage===route.active.id)node.setAttribute('aria-current','step');
        else node.removeAttribute('aria-current');
      });
      const next = at('progress-next');
      next.textContent = route.next.label;
      at('progress-summary').textContent = progressSummary(data,media,moments);
    }
    function goProgress(name) {
      if(momentBatchPending || name==='share'&&!canDeliver)return;
      usePanel(name);
      const pane=panes.find(node=>node.dataset.pane===name);
      if(pane){pane.focus({preventScroll:true});pane.scrollIntoView({block:'start',behavior:'auto'});}
    }
    function renderTab() {
      renderMode();
      controls.forEach(node => node.setAttribute('aria-pressed', String(node.dataset.panel === panel)));
      panes.forEach(node => { node.hidden = node.dataset.pane !== panel; });
      drawProgress();
    }
    function paintList() {
      const listBox = at('scene-list');
      if (listBox.childElementCount !== data.scenes.length) {
        listBox.replaceChildren(...data.scenes.map((_, i) => {
          const item = document.createElement('button');
          item.className = 'td-scene';
          item.type = 'button';
          item.dataset.scene = String(i);
          item.append(document.createElement('span'), document.createElement('b'), document.createElement('small'));
          return item;
        }));
      }
      data.scenes.forEach((scene, i) => {
        const node = listBox.children[i];
        node.setAttribute('aria-pressed', String(i === current));
        node.children[0].textContent = String(i + 1).padStart(2, '0');
        node.children[1].textContent = scene.title.trim() || 'Сцена ' + (i + 1);
        node.children[2].textContent = scene.start.toLocaleString('ru') + ' с';
      });
    }
    function paintScene() {
      current = keep(current, 0, data.scenes.length - 1);
      const selected = data.scenes[current];
      clampVoiceAfterEdit();
      at('scene-badge').textContent = 'МОНТАЖ / ' + String(current + 1).padStart(2, '0');
      field('scene-title').value = selected.title;
      field('scene-lines').value = selected.lines.join('\n');
      field('scene-start').value = selected.start;
      field('scene-start').disabled = current === 0;
      field('scene-start').min = current ? round(data.scenes[current - 1].start + 2) : 0;
      field('scene-start').max = round((data.scenes[current + 1]?.start ?? data.duration) - 2);
      const last = data.scenes[data.scenes.length - 1].start;
      field('duration').min = round(last + 2);
      at('add-scene').disabled = data.scenes.length >= 12 || last > 86;
      at('scene-earlier').disabled = current === 0;
      at('scene-later').disabled = current === data.scenes.length - 1;
      at('scene-remove').disabled = data.scenes.length === 1;
      paintList();
      paintVoice();
      if (hasMomentHook || hasMomentBatch) {
        const slot = validPhotoSlot(selected.photoSlot);
        const select = field('scene-photo');
        selectOptions(select,[['0','Нет отдельного фото'],...moments.map((m,i)=>[String(i+1),'Фото '+(i+1)+(m?.name?' · '+m.name:' · не выбрано')])]);
        select.value = String(slot);
        const hint = at('scene-photo-help');
        hint.hidden = !slot || !!moments[slot-1]?.name;
        hint.textContent = hint.hidden ? '' : 'Слот пуст. Добавь фото в «Из наших моментов», иначе на сцене будет обычное оформление.';
      }
      paintCues();
      paintChapterFields();
    }

    function paintStoryOptions(rebuild = false) {
      if (!storyModel || !at('story-settings')) return;
      const story=data.story;
      at('story-options').hidden=!story;
      at('story-delivery').hidden=!story;
      at('extra-voices').hidden=!story;
      field('story-format').value=story?.format || '';
      if (!story) {
        chapterStyleScope=false;
        field('letter-scope').value='all';
      } else if (rebuild) {
        field('story-title').value=data.coverTitle || '';
        field('story-cover').value=story.cover;
        field('story-card-date').value=story.cardDate;
        field('story-replies').checked=story.replies;
        drawEnvelopes();
      }
      paintChapterFields();
      paintLetter();
    }

    function paintChapterFields() {
      if (!storyModel || !at('story-chapter')) return;
      at('story-chapter').hidden=!data.story;
      if (!data.story) return;
      const chapter=data.scenes[current].chapter || blankChapter();
      field('chapter-perspective').value=chapter.perspective;
      field('chapter-clue').value=chapter.clue;
      field('chapter-answer').value=chapter.answer || '';
      field('chapter-effect').value=chapter.effect;
      field('chapter-voice').value=String(chapter.voiceSlot || (chapter.voice ? 1 : 0));
      at('chapter-clue').hidden=data.story.format!=='quest';
      const stampOptions=[['0','Обычная печать'],...moments.map((item,i)=>[String(i+1),'Фото '+(i+1)+(item?.name?' · '+item.name:' · не выбрано')])];
      selectOptions(field('chapter-stamp'),stampOptions);
      field('chapter-stamp').value=String(chapter.stampSlot||0);
      selectOptions(field('story-stamp'),stampOptions);
      field('story-stamp').value=String(data.story.stampSlot||0);
      if (chapterStyleScope) {
        clearedDrawing=null;activeStroke='';drawingPointer=null;
        paintLetter();
      }
    }

    function drawEnvelopes() {
      const rows=data.story?.envelopes || [];
      at('add-envelope').disabled=rows.length>=6;
      at('story-envelopes').replaceChildren(...rows.map((row,i)=>{
        const card=document.createElement('fieldset');
        card.className='td-card';
        const legend=document.createElement('legend');
        legend.textContent='Конверт '+(i+1);
        card.append(legend);
        const controls=[
          ['title','input','text','Название',72],
          ['text','textarea','','Текст внутри',1500],
          ['link','input','url','Ссылка на подарок',400],
          ['opensAt','input','datetime-local','Дата и время открытия',0]
        ];
        for(const [key,tag,type,labelText,max] of controls){
          const label=document.createElement('label');
          label.textContent=labelText;
          const input=document.createElement(tag);
          if(type)input.type=type;
          if(max)input.maxLength=max;
          if(key==='opensAt' && row.opensAt!=null){
            const atTime=new Date(row.opensAt);
            input.value=new Date(row.opensAt-atTime.getTimezoneOffset()*60000).toISOString().slice(0,16);
          }else if(key!=='opensAt')input.value=row[key] || '';
          input.addEventListener(key==='opensAt'?'change':'input',()=>{
            let value=input.value;
            if(key==='opensAt')value=value?new Date(value).getTime():null;
            else value=storyModel.cleanText(value,max);
            if(key==='link' && value && !storyModel.clean({...data.story,envelopes:[{...row,link:value}]})){
              input.setCustomValidity('Нужна полная HTTPS-ссылка.');
              return;
            }
            input.setCustomValidity('');
            row[key]=value;
            changed();
          });
          if(key==='link')input.addEventListener('blur',()=>{
            if(!input.validity.valid){input.value=row.link;input.setCustomValidity('');}
          });
          card.append(label);
          label.append(input);
        }
        const remove=document.createElement('button');
        remove.type='button';
        remove.className='td-button';
        remove.textContent='Удалить конверт';
        remove.addEventListener('click',()=>{
          if ((row.text || row.link || row.title) && !global.confirm('Удалить этот конверт из черновика?')) return;
          rows.splice(i,1);drawEnvelopes();changed();at('add-envelope').focus();
        });
        card.append(remove);
        return card;
      }));
    }

    if (storyModel && at('story-settings')) {
      at('story-settings').hidden=false;
      selectOptions(field('story-format'),[['','Фильм с таймлайном'],...Object.entries(storyModel.formats)]);
      selectOptions(field('chapter-effect'),Object.entries(storyModel.effects));
      event(field('story-format'),'change',ev=>{
        const value=ev.target.value;
        if (!value && (data.story?.envelopes.length || data.story?.cover || data.story?.replies) &&
            !global.confirm('Убрать обложку, конверты и ответы? Настройки отдельных глав сохранятся.')){
          ev.target.value=data.story.format;
          return;
        }
        if(value){
          data.story={...data.story,format:value,envelopes:data.story?.envelopes || [],cover:data.story?.cover || '',cardDate:data.story?.cardDate || '',replies:data.story?.replies===true};
          useMode('manual');
        }else delete data.story;
        paintStoryOptions(true);changed();drawPublish();
      });
      for(const [name,key,limit] of [['cover','cover',320],['card-date','cardDate',40]]) event(field('story-'+name),'input',ev=>{
        data.story[key]=storyModel.cleanText(ev.target.value,limit);changed();
      });
      event(field('story-title'),'input',ev=>{
        data.coverTitle=storyModel.cleanText(ev.target.value,72);
        field('cover-title').value=data.coverTitle;changed();
      });
      event(field('story-replies'),'change',ev=>{data.story.replies=ev.target.checked;changed();});
      event(field('story-days'),'change',()=>{changed();drawPublish();});
      event(field('story-protected'),'change',changed);
      event(at('add-envelope'),'click',()=>{
        if(data.story.envelopes.length>=6)return;
        data.story.envelopes.push({title:'',text:'',link:'',opensAt:null});
        drawEnvelopes();changed();
        at('story-envelopes').lastElementChild?.querySelector('input')?.focus();
      });
      for(const [key,limit] of [['perspective',900],['clue',220],['answer',80],['effect',16]]){
        event(field('chapter-'+key),key==='effect'?'change':'input',ev=>{
          const row=data.scenes[current].chapter ||= blankChapter();
          row[key]=storyModel.cleanText(ev.target.value,limit);
          sceneEdited();
        });
      }
      for(const [name,where] of [['story-stamp','story'],['chapter-stamp','chapter']])event(field(name),'change',ev=>{
        const row=where==='story'?data.story:(data.scenes[current].chapter ||= blankChapter());
        const value=Number(ev.target.value);
        if(value)row.stampSlot=value;
        else delete row.stampSlot;
        changed();
      });
      event(field('chapter-voice'),'change',ev=>{
        const row=data.scenes[current].chapter ||= blankChapter();
        delete row.voiceSlot;
        row.voice=false;
        if(Number(ev.target.value))row.voiceSlot=Number(ev.target.value);
        sceneEdited();
      });
    }

    function paintIntro() {
      const intro = data.intro;
      field('intro-kind').value = intro.kind;
      field('cover-title').value = data.coverTitle;
      const off = intro.kind === 'none';
      at('intro-copy').hidden = off;
      at('intro-accent-row').hidden = off;
      at('intro-preview').disabled = off;
      field('intro-title').value = intro.title;
      field('intro-note').value = intro.note;
      field('intro-accent').value = intro.accent || data.accent;
    }
    function paintCues() {
      const strip = at('cue-strip');
      strip.replaceChildren(...data.scenes.map((scene,i)=>{
        const mark=document.createElement('button');
        mark.type='button';
        mark.className='td-cue-mark';
        mark.setAttribute('aria-pressed',String(i===current));
        const time = Math.round((data.trackStart+scene.start)*10)/10;
        mark.textContent = (i+1)+'. '+time.toLocaleString('ru')+' с';
        mark.title = scene.title.trim() || 'Сцена '+(i+1);
        mark.dataset.cueIndex=String(i);
        return mark;
      }));
      const selected = data.scenes[current] || data.scenes[0];
      const cue = field('cue-time');
      cue.min = current ? round(data.trackStart + data.scenes[current-1].start + 2) : data.trackStart;
      cue.max = current ? round(data.trackStart + (data.scenes[current+1]?.start ?? data.duration) - 2) : data.trackStart;
      cue.value = round(data.trackStart + selected.start);
      cue.disabled = current === 0;
      at('cue-time-label').textContent = 'Сцена '+(current+1)+': начало по времени трека, сек.';
      const trimEnd = data.trackEnd ?? media.audio.duration;
      at('cue-status').textContent = Number.isFinite(trimEnd) && Number(cue.value)>=trimEnd
        ? 'Эта сцена начинается после конца выбранного трека.' : current===0 ? 'Первая сцена начинается вместе с выбранным отрывком.' : '';
    }
    function paintMoments() {
      if (!hasMomentHook && !hasMomentBatch) return;
      const count = moments.filter(Boolean).length;
      const picker = at('moment-batch-input');
      picker.disabled = count===5 || !!projectBusy || audioPending || photoPending || voicePending || momentBusy();
      at('moment-batch').setAttribute('aria-busy', String(momentBatchPending));
      at('moment-batch-hint').textContent = count===5
        ? 'Все пять мест заняты. Убери отдельное фото, чтобы добавить новое.'
        : 'Свободных слотов: '+(5-count)+' из 5. JPEG, PNG или WebP до 12 МиБ. Большие фото уменьшатся на устройстве перед загрузкой. Прежние фото и назначенные сцены сохранятся.';
      for (const node of [at('identity'),...modePanes,panes.find(pane=>pane.dataset.pane==='sound')]) {
        if(node) node.inert=momentBatchPending;
      }
      at('close').disabled=momentBatchPending;
      at('moment-count').textContent = count+'/5';
      at('place-moments').disabled = !count || !!projectBusy || momentBusy();
      momentRows.forEach(({input,detail,remove},index)=>{
        if (!momentProgress.has(index)) detail.textContent = moments[index]?.name || 'Не выбрано';
        input.disabled = !!projectBusy || momentBatchPending || momentProgress.has(index);
        remove.hidden = !moments[index]?.name;
        remove.disabled = input.disabled;
      });
    }
    function setMoments(values) {
      for(let i=0;i<5;i++) {
        const name = values?.[i]?.name;
        moments[i] = typeof name === 'string' && name ? {name} : null;
      }
      paintMoments();paintScene();drawPublish();
    }
    async function changeMoment(index,file) {
      if (!hasMomentHook || projectBusy || momentBatchPending || momentProgress.has(index)) return;
      const row = momentRows[index];
      momentProgress.add(index);
      row.detail.textContent = file ? 'Проверяю фото…' : 'Убираю фото…';
      drawPublish();
      let failed;
      try {
        const result=await hooks.onMoment({index,file});
        if (stopped) return;
        moments[index]=file ? {name:result?.name || file.name} : null;
        revision++;markPreviousLinks();
      } catch(error) { failed=errorText(error,'Не удалось открыть это фото.'); }
      finally {
        if (!stopped) {
          momentProgress.delete(index);
          row.input.value='';
          paintScene();drawPublish();
          if(failed) row.detail.textContent=failed + (moments[index]?.name ? ' Осталось прежнее фото: '+moments[index].name+'.' : '');
        }
      }
    }
    async function changeMomentBatch(files) {
      if (!hasMomentBatch || projectBusy || audioPending || photoPending || voicePending || momentBusy() || !files.length) return;
      const assignment = data.scenes.map(scene=>validPhotoSlot(scene.photoSlot));
      const names = moments.map(photo=>photo?.name || '');
      const before = revision;
      const status = at('moment-batch-status');
      momentBatchPending = true;
      status.textContent = 'Проверяю '+files.length+' фото…';
      drawPublish();
      try {
        const result = await hooks.onMomentBatch({files,assignments:assignment.slice(),sceneCount:assignment.length});
        if (stopped) return;
        const placed = result?.assignments;
        const all = result?.moments;
        if (before!==revision) throw new Error('Сцены изменились во время добавления. Повтори выбор фото.');
        if(!Array.isArray(placed)||placed.length!==assignment.length||!Array.isArray(all)||all.length!==5||
          placed.some((slot,i)=> (slot!==0&&validPhotoSlot(slot)!==slot)||(assignment[i]&&slot!==assignment[i])||
            (!assignment[i]&&slot&&!all[slot-1]?.name))||
          all.some((photo,i)=> (photo!=null&&(typeof photo.name!=='string'||!photo.name)) || (names[i]&&names[i]!==photo?.name))) {
          throw new Error('Не удалось применить набор фотографий. Прежние сцены не изменены.');
        }
        for(let i=0;i<5;i++) moments[i]=all[i]?{name:all[i].name}:null;
        placed.forEach((slot,i)=>{if(slot)data.scenes[i].photoSlot=slot;});
        const addedSlots = all.flatMap((photo,i)=>photo&&!names[i]?[i+1]:[]);
        const remainingSlots = addedSlots.filter(slot=>!placed.includes(slot));
        const extra = autoPlacePhotos ? placeMomentSlots(remainingSlots) : 0;
        field('duration').value=data.duration;
        paintScene();sceneEdited();
        const unplaced = remainingSlots.length - extra;
        const skipped = files.length - addedSlots.length;
        status.textContent = extra
          ? 'Добавлено: '+addedSlots.length+'. По сценам: '+(addedSlots.length-unplaced)+'.'
            +(unplaced?' Без сцены: '+unplaced+'.':'')+(skipped?' Не поместилось: '+skipped+'.':'')
          : result.message || 'Фотографии добавлены без замены прежних.';
      } catch(error) {
        if(!stopped) status.textContent=errorText(error,'Не удалось добавить фотографии. Попробуй выбрать их снова.');
      } finally {
        momentBatchPending=false;
        if(!stopped)drawPublish();
      }
    }
    function placeMomentSlots(slots) {
      let placed=0;
      for (const slot of slots) {
        let scene = data.scenes.find(item=>!validPhotoSlot(item.photoSlot));
        if (!scene) {
          const last=data.scenes.at(-1).start;
          if(data.scenes.length>=12 || last>86) continue;
          const start=round(Math.min(88,Math.max(last+2,data.duration-2)));
          data.duration=round(Math.min(90,Math.max(data.duration,start+5)));
          scene={title:'Наш момент '+slot,lines:[''],start};
          data.scenes.push(scene);
        }
        scene.photoSlot=slot;placed++;
      }
      return placed;
    }
    function placeMoments() {
      if (projectBusy || momentBusy()) return;
      const assigned = new Set(data.scenes.map(scene=>validPhotoSlot(scene.photoSlot)).filter(Boolean));
      const unused = moments.flatMap((m,i)=>m && !assigned.has(i+1) ? [i+1] : []);
      const placed = placeMomentSlots(unused);
      if(placed){field('duration').value=data.duration;paintScene();sceneEdited();drawPublish();}
      at('moment-status').textContent = placed
        ? 'Фото добавлены: '+placed+'. '+ (placed<unused.length?'Для остальных не хватило сцен или времени.':'Подписи можно настроить в режиме «Вручную».')
        : unused.length ? 'Не хватило сцен или времени. Сократи фильм или переназначь фото вручную.' : 'Все выбранные фото уже назначены.';
    }

    function paintAfterwordStatus(){
      const missingPhoto=data.afterword?.photo&&!media.photo.name;
      const missingVoice=data.afterword?.voice&&!media.voice.name;
      at('afterword-status').textContent=[
        missingPhoto?'Добавь фото в «Личный кадр».':'',
        missingVoice?'Добавь голосовое послание.':''
      ].filter(Boolean).join(' ');
    }
    function voiceTime() {
      const fallback = data.scenes.at(-1)?.start || 0;
      return round(keep(finite(data.voiceStart,fallback),0,data.duration-0.5));
    }
    function paintVoice() {
      const own = !!media.voice.name;
      const start = voiceTime();
      const input = field('voiceStart');
      input.max = round(data.duration-0.5);
      input.value = start;
      at('voice-controls').hidden = !own || data.afterword?.voice===true;
      at('voice-preview').disabled = voicePending || !own;
      at('voice-preview').hidden = !canPreview;
      at('voice-finale').disabled = voicePending || start===round(data.scenes.at(-1).start);
      const end = Number.isFinite(media.voice.duration) ? round(start+media.voice.duration) : null;
      at('voice-cue').textContent = end!=null && end>data.duration
        ? 'Фильм заканчивается на '+data.duration.toLocaleString('ru')+' с. Остаток послания не прозвучит: начни его раньше или продли фильм.'
        : own ? 'Начало на '+start.toLocaleString('ru')+' с. Музыка станет тише на время послания.' : '';
    }
    function clampVoiceAfterEdit() {
      if (data.voiceStart != null) data.voiceStart = voiceTime();
    }

    function updateAuditionButtons() {
      at('music-results').querySelectorAll('[data-audition]').forEach(button=>{
        const playing=button.dataset.audition===auditionId;
        button.textContent=playing?'Стоп':'Слушать';
        button.setAttribute('aria-pressed',String(playing));
      });
    }
    function stopMusicPreview(message='') {
      auditionEpoch++;
      auditionId='';
      if(previewAudio) {
        previewAudio.pause();
        previewAudio.removeAttribute('src');
        previewAudio.load();
      }
      at('music-status').textContent=message;
      updateAuditionButtons();
    }
    async function listenTrack(track) {
      if (auditionId===track.id) { stopMusicPreview(); return; }
      stopMusicPreview();
      if (typeof global.Audio!=='function') { at('music-status').textContent='Звук недоступен в этом браузере.';return; }
      if (typeof hooks.onMusicAuditionStart==='function') hooks.onMusicAuditionStart();
      const turn=++auditionEpoch;
      if (!previewAudio) previewAudio=new global.Audio();
      previewAudio.preload='none';
      previewAudio.volume=0.65;
      const src=track.path;
      auditionId=track.id;
      previewAudio.src=src;
      previewAudio.onended=()=>{if(turn===auditionEpoch)stopMusicPreview();};
      previewAudio.onerror=()=>{if(turn===auditionEpoch)stopMusicPreview('Не удалось загрузить трек.');};
      at('music-status').textContent='Предпросмотр: '+track.title+'.';
      updateAuditionButtons();
      try { await previewAudio.play(); }
      catch (_) { if(turn===auditionEpoch)stopMusicPreview('Не удалось начать прослушивание. Попробуй ещё раз.'); }
    }
    function drawCatalog() {
      const query=at('music-search').value.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
      const mood=at('music-mood').value;
      const visible=tracks.filter(track=>(mood==='all'||track.mood===mood) &&
        (track.title+' '+track.moodLabel).toLocaleLowerCase('ru').replaceAll('ё','е').includes(query));
      const playing=auditionId && visible.some(track=>track.id===auditionId);
      if(auditionId&&!playing) stopMusicPreview();
      const tray=at('music-results');
      const oldFocus=document.activeElement?.dataset?.pickTrack;
      tray.replaceChildren(...visible.map(track=>{
        const row=document.createElement('div');row.className='td-music-row';
        const text=document.createElement('div');
        const title=document.createElement('b');title.textContent=track.title;
        const tag=document.createElement('small');tag.textContent=track.moodLabel;
        text.append(title,tag);
        const listen=document.createElement('button');listen.type='button';listen.className='td-button';
        listen.dataset.audition=track.id;
        listen.setAttribute('aria-label','Предпросмотр: '+track.title);
        listen.onclick=()=>void listenTrack(track);
        const select=document.createElement('button');select.type='button';select.className='td-button';
        select.dataset.pickTrack=track.id;
        const chosen=data.track===track.id&&!media.audio.name;
        select.textContent=chosen?'Выбран':'Выбрать';select.disabled=!!media.audio.name;
        select.setAttribute('aria-pressed',String(chosen));
        select.setAttribute('aria-label','Выбрать: '+track.title);
        select.onclick=()=>{
          if(media.audio.name)return;
          data.track=track.id;
          paintAudio();changed();
        };
        row.append(text,listen,select);
        return row;
      }));
      at('music-count').textContent=visible.length?'Найдено: '+visible.length:'Подходящих треков нет.';
      updateAuditionButtons();
      if(oldFocus)tray.querySelectorAll('[data-pick-track]').forEach(el=>{if(el.dataset.pickTrack===oldFocus)el.focus();});
    }
    function paintAudio() {
      const own = !!media.audio.name;
      field('track').disabled = own;
      field('track').querySelector('[value="__custom"]').hidden = !own;
      field('track').value = own ? '__custom' : (validTrack(data.track) ? data.track : 'terminal');
      const max = Number.isFinite(media.audio.duration) && media.audio.duration >= 0.5 ? Math.min(900, Math.floor(media.audio.duration * 10) / 10) : 900;
      field('trackStart').max = String(Math.max(0, max - 0.5));
      field('trackEnd').max = String(max);
      field('trackEnd').min = String(Math.min(max, data.trackStart + 0.5));
      field('trackStart').value = data.trackStart;
      field('trackEnd').value = data.trackEnd ?? '';
      field('trackStart').disabled = field('trackEnd').disabled = !own && data.track === 'none';
      const box = at('wave');
      const peaks = Array.isArray(media.audio.peaks) ? media.audio.peaks.slice(0, 86) : [];
      box.hidden = !peaks.length;
      if (peaks.length) box.replaceChildren(...peaks.map((value, i) => {
        const node = document.createElement('i');
        node.style.setProperty('--td-peak', (keep(finite(value, 0), 0, 1) * 100) + '%');
        const point = (i + 0.5) * (media.audio.duration || max) / peaks.length;
        node.classList.toggle('td-peak-out', point < data.trackStart || (data.trackEnd != null && point >= data.trackEnd));
        return node;
      }));
      else box.replaceChildren();
      paintCues();drawCatalog();
    }
    const projectActions = Object.freeze({
      save:['onSaveProject','Сохраняю проект в браузере…','Сохранённая копия готова.'],
      restore:['onRestoreProject','Открываю сохранённый проект…','Сохранённый проект восстановлен.'],
      clear:['onClearProject','Удаляю сохранённую копию…','Сохранённая копия удалена. Текущий черновик не изменился.'],
      copy:['onCopyProject','Создаю отдельный проект…','Проект сохранён.'],
      export:['onExportProject','Готовлю резервную копию…','Резервная копия подготовлена. Проверь загрузки браузера.'],
      import:['onLoadProject','Проверяю файл проекта…','Проект из файла открыт.']
    });
    function setProjectStatus(message) {
      if (stopped) return;
      projectStatusRevision += 1;
      at('project-status').textContent = String(message || '');
    }
    function paintProject() {
      let available = false;
      for (const [kind,[hook]] of Object.entries(projectActions)) {
        const button = at('project-' + kind);
        button.hidden = typeof hooks[hook] !== 'function';
        button.disabled = !!projectBusy || audioPending || photoPending || voicePending || momentBusy();
        available ||= !button.hidden;
      }
      at('browser-project-card').hidden = ['save','restore','clear'].every(kind => at('project-'+kind).hidden);
      at('file-project-card').hidden = at('project-export').hidden && at('project-import').hidden;
      at('project').hidden = !available;
      at('legacy-saving').hidden = hooks.namedProject === true;
      at('named-saving').hidden = hooks.namedProject !== true;
      at('project-yes').disabled = !!projectBusy || audioPending || photoPending || voicePending || momentBusy();
      at('project-no').disabled = !!projectBusy;
    }
    function draftMediaLabels() {
      const extra=data.story?['voice2','voice3'].filter((key,i)=>media[key].name&&data.scenes.some(scene=>scene.chapter?.voiceSlot===i+2)).length:0;
      const labels = [extra&&('дополнительных записей: '+extra),media.audio.name && 'своя песня', media.photo.name && 'финальное фото', media.voice.name && 'голосовое послание'].filter(Boolean);
      const momentCount=moments.filter((m,i)=>m && (data.story?.stampSlot===i+1 || data.scenes.some(scene=>scene.photoSlot===i+1 || (data.story&&scene.chapter?.stampSlot===i+1)))).length;
      if(momentCount)labels.push('фото сцен: '+momentCount);
      return labels;
    }
    function drawPublish() {
      const action = at('publish');
      const online = typeof hooks.onPublish === 'function';
      const offline = typeof hooks.onDownload === 'function';
      const embedded = typeof hooks.onTextLink === 'function';
      at('online-card').hidden = !online;
      at('download-card').hidden = !offline;
      at('text-link-card').hidden = !embedded;
      const canReceivePreview = typeof hooks.onRecipientPreview === 'function';
      const canCheckDelivery = typeof hooks.onDeliveryCheck === 'function';
      at('delivery-check-card').hidden = !canCheckDelivery;
      at('delivery-check').disabled = deliveryBusy || !!projectBusy || audioPending || photoPending || voicePending || momentBusy();
      at('receiver-preview-card').hidden = !canReceivePreview;
      at('receiver-preview').disabled = receiverBusy || !!projectBusy || audioPending || photoPending || voicePending || momentBusy();
      controls.find(node => node.dataset.panel === 'share').hidden = !online && !offline && !embedded && !canReceivePreview && !canCheckDelivery;
      at('text-link').disabled = textLinkBusy || !!projectBusy || momentBatchPending;
      action.disabled = busy || !!projectBusy || !publishEnabled || audioPending || photoPending || voicePending || momentBusy();
      const ownMedia = draftMediaLabels();
      updateShareActions();
      at('publish-media').textContent = ownMedia.length ? 'В ссылку войдут: текст, ' + ownMedia.join(' и ') + '.' : 'В ссылку войдут: текст и настройки. Личные файлы не выбраны.';
      const days = Number(data.story ? field('story-days')?.value : hooks.publishDays);
      at('publish-lifetime').textContent = Number.isFinite(days) && days > 0 ? 'Срок жизни ссылки: ' + new Intl.NumberFormat('ru').format(days) + ' дн.' : '';
      paintMoments();
      paintAfterwordStatus();
      if (!publishEnabled && !busy) at('publish-status').textContent = publishExplanation || 'Публикация сейчас недоступна.';
      at('download').disabled = downloading || !!projectBusy || audioPending || photoPending || voicePending || momentBusy();
      paintProject();
      drawProgress();
    }
    function fill() {
      ['recipient','signature','duration','accent','language','motif','modelLoop','motion','loop','sticker'].forEach(id => { field(id).value = data[id]; });
      paintLook();
      paintStoryOptions(true);
      paintIntro();
      paintLetter();
      field('afterword-text').value=data.afterword?.text||'';
      field('afterword-photo').checked=data.afterword?.photo===true;
      field('afterword-voice').checked=data.afterword?.voice===true;
      paintPreset();
      paintScene();
      paintAudio();
      drawPublish();
    }
    function usePanel(name) {
      if(name!=='sound' && auditionId)stopMusicPreview();
      panel = name;
      renderTab();
    }
    function useScene(i) {
      if (!Number.isInteger(i) || i < 0 || i >= data.scenes.length) return;
      current = i;
      paintScene();
    }
    function preview(sceneIndex, time) {
      if(momentBatchPending)return;
      stopMusicPreview();
      if (typeof hooks.onPreview === 'function') hooks.onPreview({sceneIndex, time});
    }
    function errorText(error, fallback) {
      return typeof error?.message === 'string' && error.message ? error.message : fallback;
    }

    function dismissProject(actionFocus = false) {
      const previous = projectConfirmation;
      projectConfirmation = '';
      projectFile = null;
      at('project-file').value = '';
      at('project-confirm').hidden = true;
      if (actionFocus && previous) at('project-' + previous).focus();
    }
    function askProject(kind, file = null) {
      if (projectBusy || audioPending || photoPending || voicePending || momentBusy()) return;
      projectConfirmation = kind;
      projectFile = file;
      const notes = {
        restore:['Заменить открытый черновик и выбранные файлы сохранённой версией?','Восстановить'],
        clear:['Удалить сохранённую копию вместе с её файлами? Текущий черновик и ранее опубликованные ссылки останутся.','Удалить копию'],
        import:['Открыть «' + (file?.name || 'файл проекта') + '» вместо текущего черновика?','Открыть проект']
      };
      at('project-question').textContent = notes[kind][0];
      at('project-yes').textContent = notes[kind][1];
      at('project-confirm').hidden = false;
      setProjectStatus('');
      at('project-no').focus();
    }
    async function runProject(kind, file = null) {
      if (projectBusy || audioPending || photoPending || voicePending || momentBusy()) return;
      const [hook,working,success] = projectActions[kind];
      if (typeof hooks[hook] !== 'function') return;
      const returnFocus = projectConfirmation === kind;
      dismissProject();
      projectBusy = kind;
      drawPublish();
      setProjectStatus(working);
      const statusRevision = projectStatusRevision;
      try {
        const result = await (kind === 'import' ? hooks[hook](file) : hooks[hook]());
        if (stopped) return;
        if (statusRevision === projectStatusRevision) setProjectStatus(typeof result === 'string' ? result : result?.message || success);
      } catch (error) {
        if (!stopped) setProjectStatus(errorText(error,'Не удалось выполнить действие с проектом.'));
      } finally {
        if (!stopped) {
          projectBusy = '';
          drawPublish();
          if (returnFocus && at('project').open) at('project-' + kind).focus();
        }
      }
    }
    for (const kind of ['save','export','copy']) event(at('project-'+kind),'click',() => runProject(kind));
    for (const kind of ['restore','clear']) event(at('project-'+kind),'click',() => askProject(kind));
    event(at('project-import'),'click',() => {
      if (!projectBusy && !audioPending && !photoPending && !voicePending && !momentBusy()) at('project-file').click();
    });
    event(at('project-file'),'change',ev => {
      const file = ev.target.files?.[0];
      if (file) askProject('import',file);
    });
    event(at('project-yes'),'click',() => { if (projectConfirmation) runProject(projectConfirmation,projectFile); });
    event(at('project-no'),'click',() => dismissProject(true));
    event(at('project'),'toggle',() => { if (!at('project').open && !projectBusy) dismissProject(); });

    event(at('receiver-preview'),'click',async () => {
      if (receiverBusy || projectBusy || audioPending || photoPending || voicePending || momentBusy() || typeof hooks.onRecipientPreview !== 'function') return;
      stopMusicPreview();
      receiverBusy = true;
      drawPublish();
      at('receiver-preview-status').textContent = 'Открываю локальный предпросмотр…';
      try {
        const result = await hooks.onRecipientPreview();
        if (!stopped) at('receiver-preview-status').textContent = typeof result === 'string' ? result : result?.message || '';
      } catch (error) {
        if (!stopped) at('receiver-preview-status').textContent = errorText(error,'Не удалось открыть предпросмотр.');
      } finally {
        if (!stopped) { receiverBusy = false; drawPublish(); }
      }
    });

    event(at('delivery-check'),'click',async () => {
      if (typeof hooks.onDeliveryCheck !== 'function' || at('delivery-check').disabled) return;
      deliveryBusy = true;drawPublish();
      try {
        const result = await hooks.onDeliveryCheck();
        if (!stopped) at('delivery-check-status').textContent = typeof result === 'string' ? result : result?.message || '';
      } catch(error) {
        if (!stopped) at('delivery-check-status').textContent = errorText(error,'Не удалось открыть проверку.');
      } finally { if (!stopped) { deliveryBusy = false;drawPublish(); } }
    });

    progressControls.forEach(node=>event(node,'click',()=>{
      const stage=progressStages.find(stage=>stage.id===node.dataset.stage);
      if(stage)goProgress(stage.panel);
    }));
    event(at('progress-next'),'click',()=>goProgress(progressRoute(panel,canDeliver).next.target));
    controls.forEach(node => event(node,'click',() => {
      const nav = at('tab-bar');
      const mobile = typeof global.matchMedia === 'function' && global.matchMedia('(max-width:690px)').matches;
      const pinned = mobile && nav.getBoundingClientRect().top <= (parseFloat(global.getComputedStyle(nav).top) || 0) + 2;
      usePanel(node.dataset.panel);
      if (pinned) panes.find(pane => pane.dataset.pane === panel)?.scrollIntoView({block:'start',behavior:'auto'});
    }));
    modeControls.forEach(node => event(node,'click',() => useMode(node.dataset.sceneMode)));
    for (const key of ['memory','feeling']) event(at(key),'input',discardCandidate);
    event(at('preset'),'change',() => { discardCandidate(); paintPreset(); });
    event(at('preset-category'),'change',() => { discardCandidate(); paintPresetOptions(); });
    event(at('remix-look'),'click',remixStyle);
    event(at('remix-undo'),'click',undoRemix);
    ['motif','modelLoop','motion','language','loop','sticker'].forEach(key => event(field(key),'change',ev => {
      if(key!=='language')clearRemix();
      data[key] = choice(key,ev.target.value);
      if(key === 'language') { discardCandidate(); paintPreset(); }
      if(key==='modelLoop')paintModelFinish();
      changed();
    }));
    event(at('compose'),'click',() => {
      if (!quickEnabled) return;
      discardCandidate();
      const memory = at('memory').value.trim();
      const feeling = at('feeling').value.trim();
      if (!memory && !feeling) {
        at('quick-status').textContent = 'Добавь хотя бы одну личную деталь: ваш момент или то, что хочется сказать.';
        at('memory').focus();
        return;
      }
      try {
        const result = presets.compose({preset:at('preset').value,language:data.language,recipient:data.recipient.trim(),signature:data.signature.trim(),memory,feeling});
        if (!result || !Array.isArray(result.scenes) || !result.scenes.length) throw new Error('missing scenes');
        candidate = normalize({...result,loop:result.loop ?? data.loop});
        showCandidate();
      } catch (_) { at('quick-status').textContent = 'Не удалось подготовить сцены. Можно собрать их вручную.'; }
    });
    event(at('apply-story'),'click',() => {
      if (!candidate) return;
      const lookKeys = ['look','motif','modelLoop','modelStyle','edition','motion','accent','loop'];
      const useLook = at('use-preset-look').checked;
      quickUndo = {scenes:copy(data.scenes),duration:data.duration,
        priorLook:useLook ? Object.fromEntries(lookKeys.map(key => [key,data[key]])) : null,
        appliedLook:useLook ? Object.fromEntries(lookKeys.map(key => [key,candidate[key]])) : null};
      if(useLook) {clearRemix();lookKeys.forEach(key => { data[key] = candidate[key]; });}
      data.scenes = candidate.scenes;
      data.duration = candidate.duration;
      current = 0;
      discardCandidate(); fill(); syncQuickUndo(); changed();
      at('quick-status').textContent = 'Черновик обновлён. Посмотри фильм или доведи отдельные строки во вкладке «Вручную».';
      at('compose').focus();
    });
    event(at('quick-revert'),'click',() => {
      if (!quickUndo) return;
      data.scenes = quickUndo.scenes;
      data.duration = quickUndo.duration;
      if (quickUndo.priorLook) Object.keys(quickUndo.priorLook).forEach(key => {
        if (data[key] === quickUndo.appliedLook[key]) data[key] = quickUndo.priorLook[key];
      });
      quickUndo = null;
      current = 0;
      discardCandidate(); fill(); syncQuickUndo(); changed();
      at('quick-status').textContent = 'Прежние сцены возвращены.';
      at('compose').focus();
    });
    event(at('scene-list'),'click',ev => {
      const button = ev.target.closest('button[data-scene]');
      if (button) useScene(Number(button.dataset.scene));
    });
    event(at('add-scene'),'click',() => {
      const start = round(Math.min(88, Math.max(data.scenes.at(-1).start + 2, data.duration - 2)));
      if (data.scenes.length >= 12 || start - data.scenes.at(-1).start < 2) return;
      data.duration = round(Math.min(90, Math.max(data.duration, start + 6)));
      data.scenes.push({title:'Новая сцена',lines:[''],start});
      field('duration').value = data.duration;
      useScene(data.scenes.length - 1);
      field('scene-title').focus();
      field('scene-title').select();
      sceneEdited();
    });
    const move = shift => {
      const dest = current + shift;
      if (dest < 0 || dest >= data.scenes.length) return;
      const a = data.scenes[current], b = data.scenes[dest];
      data.scenes[current] = {...b, start:a.start};
      data.scenes[dest] = {...a, start:b.start};
      useScene(dest);
      at('scene-list').children[dest].focus();
      sceneEdited();
    };
    event(at('scene-earlier'),'click',() => move(-1));
    event(at('scene-later'),'click',() => move(1));
    event(at('scene-remove'),'click',() => {
      if (data.scenes.length <= 1 || !global.confirm('Удалить эту сцену из черновика?')) return;
      data.scenes.splice(current,1);
      data.scenes[0].start = 0;
      useScene(Math.min(current,data.scenes.length - 1));
      at('scene-list').children[current].focus();
      sceneEdited();
    });
    event(at('preview'),'click',() => preview(0, 0));
    event(at('moment-batch-input'),'change',() => {
      const picker=at('moment-batch-input');
      const files=Array.from(picker.files||[]);
      picker.value='';
      void changeMomentBatch(files);
    });
    event(at('place-moments'),'click',placeMoments);
    event(field('scene-photo'),'change',ev => {
      const scene=data.scenes[current];
      const slot=validPhotoSlot(Number(ev.target.value));
      if(slot)scene.photoSlot=slot;else delete scene.photoSlot;
      paintScene();sceneEdited();drawPublish();
    });
    function changeAfterword(){
      const text=field('afterword-text').value.slice(0,280);
      const photo=field('afterword-photo').checked;
      const voice=field('afterword-voice').checked;
      if(text.trim()||photo||voice)data.afterword={text,photo,voice};
      else delete data.afterword;
      paintVoice();paintAfterwordStatus();changed();
    }
    event(field('afterword-text'),'input',changeAfterword);
    event(field('afterword-photo'),'change',changeAfterword);
    event(field('afterword-voice'),'change',changeAfterword);
    event(field('cover-title'),'input',ev=>{
      data.coverTitle=ev.target.value.slice(0,72);
      const input=field('story-title');if(input)input.value=data.coverTitle;
      changed();
    });
    event(field('edition'),'change',ev=>{
      clearRemix();data.edition=choice('edition',ev.target.value);
      const picked=editions?.get(data.edition);
      if(picked){data.look=picked.look;field('motion').value=data.motion=data.edition==='terminal'?'type':'reveal';}
      if(data.edition==='voxel'||data.edition==='cartoon')data.modelStyle=data.edition;
      paintLook();changed();
    });
    event(finishField,'change',ev=>{
      const next=finishes?.get(ev.target.value);
      if(!next){paintModelFinish();return;}
      clearRemix();
      data.modelStyle=next.modelStyle;data.modelLoop=next.modelLoop;data.modelAccent=next.accent;
      field('modelStyle').value=data.modelStyle;field('modelLoop').value=data.modelLoop;
      paintModelFinish();changed();
    });
    event(field('model-accent'),'input',ev=>{clearRemix();data.modelAccent=ev.target.value;paintModelFinish();changed();});
    event(at('reset-model-accent'),'click',()=>{clearRemix();delete data.modelAccent;paintModelFinish();changed();field('model-accent').focus();});
    event(field('modelStyle'),'change',ev=>{data.modelStyle=choice('modelStyle',ev.target.value);paintModelFinish();changed();});
    event(field('intro-kind'),'change',ev => { data.intro.kind=introChoice(ev.target.value);paintIntro();changed(); });
    for(const part of ['title','note','accent']) event(field('intro-'+part),'input',ev => {
      data.intro[part]=ev.target.value;changed();
    });
    event(at('intro-preview'),'click',() => { stopMusicPreview();if(typeof hooks.onIntroPreview==='function') hooks.onIntroPreview(); });
    event(at('cue-strip'),'click',ev=>{
      const button=ev.target.closest('button[data-cue-index]');
      if(!button)return;
      const index=Number(button.dataset.cueIndex);
      useScene(index);
      if(index>0)field('cue-time').focus();
      else at('cue-strip').children[0]?.focus();
    });
    event(field('cue-time'),'change',ev=>{
      if(current===0)return;
      const input=ev.target;
      const currentTime=data.trackStart+data.scenes[current].start;
      const picked=keep(finite(input.value,currentTime),Number(input.min),Number(input.max));
      data.scenes[current].start=round(picked-data.trackStart);
      paintScene();sceneEdited();
    });
    event(at('sticky-preview'),'click',() => preview(0, 0));
    event(at('preview-look'),'click',() => preview(current, data.scenes[current].start));
    event(at('preview-scene'),'click',() => preview(current, data.scenes[current].start));
    event(at('close'),'click',() => { if(momentBatchPending)return;stopMusicPreview();if (typeof hooks.onClose === 'function') hooks.onClose(); });
    at('close').hidden = typeof hooks.onClose !== 'function';
    ['recipient','signature','accent'].forEach(name => event(field(name),'input',ev => { data[name] = ev.target.value; if(name !== 'accent') discardCandidate(); else {clearRemix();paintModelFinish();} changed(); }));
    event(field('scene-title'),'input',ev => { data.scenes[current].title = ev.target.value; paintList(); sceneEdited(); });
    event(field('scene-lines'),'input',ev => {
      const next = ev.target.value.split(/\r?\n/).slice(0, 6).map(s => s.slice(0, 145));
      const checked = next.join('\n');
      if (ev.target.value !== checked) {
        const offset = ev.target.selectionStart;
        ev.target.value = checked;
        ev.target.setSelectionRange(offset, offset);
      }
      data.scenes[current].lines = next;
      sceneEdited();
    });
    event(field('scene-start'),'change',ev => {
      const el = ev.target;
      data.scenes[current].start = round(keep(finite(el.value, data.scenes[current].start), Number(el.min), Number(el.max)));
      paintScene(); sceneEdited();
    });
    event(field('duration'),'change',ev => {
      data.duration = round(keep(finite(ev.target.value, data.duration), Number(ev.target.min), 90));
      ev.target.value = data.duration;
      paintScene(); sceneEdited();
    });
    event(at('music-search'),'input',drawCatalog);
    event(at('music-mood'),'change',drawCatalog);
    event(at('music-catalog'),'toggle',()=>{if(!at('music-catalog').open)stopMusicPreview();});
    if (typeof document.addEventListener==='function') event(document,'visibilitychange',()=>{if(document.hidden)stopMusicPreview();});
    event(field('track'),'change',ev => {
      if (!validTrack(ev.target.value)) return;
      data.track = ev.target.value; paintAudio(); changed();
    });
    event(field('trackStart'),'change',ev => {
      data.trackStart = round(keep(finite(ev.target.value, 0), 0, Number(ev.target.max)));
      if (data.trackEnd != null && data.trackEnd < data.trackStart + 0.5) {
        data.trackEnd = Math.min(Number(field('trackEnd').max), round(data.trackStart + 0.5));
      }
      paintAudio(); changed();
    });
    event(field('trackEnd'),'change',ev => {
      if (ev.target.value === '') delete data.trackEnd;
      else data.trackEnd = round(keep(finite(ev.target.value, data.trackStart + 0.5), Number(ev.target.min), Number(ev.target.max)));
      paintAudio(); changed();
    });
    event(field('voiceStart'),'change',ev => {
      data.voiceStart = round(keep(finite(ev.target.value,voiceTime()),0,data.duration-0.5));
      paintVoice();changed();
    });
    event(at('voice-finale'),'click',() => {
      if (!media.voice.name || voicePending) return;
      data.voiceStart = data.scenes.at(-1).start;
      paintVoice();changed();
    });
    event(at('voice-preview'),'click',() => {
      if (!media.voice.name || voicePending) return;
      const start = voiceTime();
      const i = data.scenes.reduce((last,scene,index)=>scene.start<=start?index:last,0);
      preview(Math.max(0,i),start);
    });
    function setMedia(kind, details = {}) {
      if (!(kind in media) || stopped) return;
      media[kind] = details || {};
      clearButton(kind).hidden = !media[kind].name;
      const length = Number.isFinite(media[kind].duration) ? ' · ' + new Intl.NumberFormat('ru',{maximumFractionDigits:1}).format(media[kind].duration) + ' с' : '';
      at(kind + '-status').textContent = media[kind].name ? media[kind].name + length : kind === 'audio' ? 'Свой трек не выбран.' : kind === 'voice' ? 'MP3, WAV, OGG или M4A до 6 МБ.' : 'Личное фото не выбрано.';
      if (kind === 'audio') {
        const oldStart = data.trackStart, oldEnd = data.trackEnd;
        const max = Number.isFinite(media.audio.duration) && media.audio.duration >= 0.5 ? Math.min(900, Math.floor(media.audio.duration * 10) / 10) : 900;
        data.trackStart = round(keep(data.trackStart, 0, Math.max(0,max - 0.5)));
        if (data.trackEnd != null) data.trackEnd = round(keep(data.trackEnd, data.trackStart + 0.5, max));
        paintAudio();
        if (oldStart !== data.trackStart || oldEnd !== data.trackEnd) changed();
      } else if (kind === 'voice') {
        if (media.voice.name && data.voiceStart == null) {
          data.voiceStart = voiceTime();
          changed();
        }
        paintVoice();
      }
      drawPublish();
    }
    async function changeFile(kind, file) {
      if (projectBusy || momentBatchPending || (kind.startsWith('voice') && voicePending)) { fileInput(kind).value = ''; return; }
      if (kind.startsWith('voice') && file?.size > (kind==='voice'?6:2)*1024*1024) {
        at(kind+'-status').textContent = 'Голосовая запись должна весить не больше '+(kind==='voice'?6:2)+' МБ.';
        fileInput(kind).value = '';
        return;
      }
      if(kind==='audio' && auditionId)stopMusicPreview();
      const count = ++sequence[kind];
      if (kind === 'audio') audioPending = true; else if (kind.startsWith('voice')) voicePending = true; else photoPending = true;
      at(kind + '-status').textContent = file ? 'Проверяю файл…' : 'Убираю файл…';
      clearButton(kind).disabled = true;
      fileInput(kind).disabled = true;
      drawPublish();
      try {
        const details = await hooks.onMedia({kind, file});
        if (sequence[kind] !== count || stopped) return;
        setMedia(kind, file ? {...(details || {}),name:details?.name || file.name} : {});
        revision += 1;
        markPreviousLinks();
      } catch (error) {
        if (sequence[kind] !== count || stopped) return;
        at(kind + '-status').textContent = errorText(error, 'Не удалось открыть этот файл.') + (media[kind].name ? ' Остался прежний файл: ' + media[kind].name + '.' : '');
      } finally {
        if (sequence[kind] === count && !stopped) {
          if (kind === 'audio') audioPending = false; else if (kind.startsWith('voice')) voicePending = false; else photoPending = false;
          clearButton(kind).disabled = false;
          fileInput(kind).disabled = false;
          fileInput(kind).value = '';
          paintVoice();drawPublish();
        }
      }
    }
    ['audio','photo','voice','voice2','voice3'].forEach(kind => {
      if(!at(kind+'-row'))return;
      at(kind + '-row').hidden = typeof hooks.onMedia !== 'function';
      if (typeof hooks.onMedia === 'function') {
        event(fileInput(kind),'change',ev => { if (ev.target.files[0]) changeFile(kind, ev.target.files[0]); });
        event(clearButton(kind),'click',() => changeFile(kind,null));
      }
    });

    const recordButton=at('record-voice');
    let recording=null, requestingMic=false, finishRecording=()=>{}, recordLimit=0;
    const recorderTypes=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'];
    const recordType=recorderTypes.find(type=>global.MediaRecorder?.isTypeSupported?.(type));
    const recordStatus=()=>at('record-status');
    if(recordButton && recordType && global.navigator?.mediaDevices?.getUserMedia && typeof hooks.onMedia==='function'){
      recordButton.hidden=false;
      if(at('record-slot-label'))at('record-slot-label').hidden=false;
      event(recordButton,'click',async()=>{
        const status=recordStatus();
        if(recording){
          finishRecording(true);
          return;
        }
        if(requestingMic||projectBusy||voicePending||momentBatchPending)return;
        const slot=data.story?field('record-slot').value:'voice';
        if(media[slot].name && !global.confirm('Заменить эту голосовую записку новой записью?'))return;
        requestingMic=true;
        recordButton.disabled=true;
        stopMusicPreview();
        hooks.onMusicAuditionStart?.();
        let stream;
        try{
          stream=await global.navigator.mediaDevices.getUserMedia({audio:true});
          if(stopped||document.hidden){stream.getTracks().forEach(track=>track.stop());return;}
          const recorder=new global.MediaRecorder(stream,{mimeType:recordType,audioBitsPerSecond:48000});
          const chunks=[];
          const stopTracks=()=>stream.getTracks().forEach(track=>track.stop());
          let keepRecording=true;
          finishRecording=save=>{
            keepRecording=save;
            if(recorder.state!=='inactive')recorder.stop();
            stopTracks();
          };
          recorder.addEventListener('dataavailable',event=>{if(event.data.size)chunks.push(event.data);});
          recorder.addEventListener('error',()=>{
            finishRecording(false);
            status.textContent='Запись прервалась. Попробуй записать ещё раз.';
          });
          recorder.addEventListener('stop',async()=>{
            stopTracks();global.clearTimeout(recordLimit);
            recording=null;
            recordButton.textContent='Записать голос';
            if(!keepRecording||stopped){recordButton.disabled=false;return;}
            const type=recorder.mimeType.split(';')[0];
            const ext=type==='audio/mp4'?'m4a':type==='audio/ogg'?'ogg':'webm';
            const file=new File(chunks,'Голосовая-записка.'+ext,{type});
            if(!file.size){status.textContent='Запись пуста. Попробуй ещё раз.';return;}
            recordButton.disabled=true;
            status.textContent='';
            await changeFile(slot,file);
            recordButton.disabled=false;
          },{once:true});
          recorder.start();
          recording=recorder;
          recordButton.textContent='Остановить и сохранить';
          status.textContent='Идёт запись до 60 секунд.';
          recordLimit=global.setTimeout(()=>finishRecording(true),60000);
        }catch(error){
          stream?.getTracks().forEach(track=>track.stop());
          status.textContent=error.name==='NotAllowedError'?'Микрофон недоступен. Можно загрузить готовую запись.':'Не удалось начать запись.';
        }finally{
          requestingMic=false;
          recordButton.disabled=false;
        }
      });
      event(global,'pagehide',()=>{if(recording)finishRecording(false);});
      event(document,'visibilitychange',()=>{
        if(document.hidden&&recording){finishRecording(false);recordStatus().textContent='Запись остановлена при смене вкладки.';}
      });
    }

    function safeURL(value) {
      const url = new URL(value, global.location.href);
      if (!['https:','http:'].includes(url.protocol) || url.username || url.password) throw new Error('Публикация не вернула рабочую ссылку.');
      return url.href;
    }
    function canShareURL(url) {
      const nav=global.navigator;
      if(typeof nav?.share!=='function')return false;
      try { return typeof nav.canShare!=='function'||nav.canShare({url}); }
      catch (_) { return false; }
    }
    function telegramURL(url) {
      const address=new URL('https://t.me/share/url');
      address.searchParams.set('url',url);
      return address.href;
    }
    async function shareCreatedLink(kind) {
      const hosted=kind==='hosted';
      const url=hosted?published?.url:textLinkResult;
      if(!url || sharing || !canShareURL(url) || (hosted?published?.revision:textLinkRevision)!==revision)return;
      const status=at(hosted?'publish-status':'text-link-status');
      const current=()=>!stopped&&url===(hosted?published?.url:textLinkResult);
      sharing=true;updateShareActions();
      try {
        await global.navigator.share({url});
        if(current())status.textContent='Ссылка передана в меню «Поделиться».';
      } catch(error) {
        if(current())status.textContent=error?.name==='AbortError'
          ? 'Меню «Поделиться» закрыто.' : 'Не удалось открыть меню. Скопируй ссылку или открой её в Telegram.';
      } finally { sharing=false;if(!stopped)updateShareActions(); }
    }
    event(at('share-hosted'),'click',()=>shareCreatedLink('hosted'));
    event(at('share-text'),'click',()=>shareCreatedLink('text'));
    event(at('publish'),'click',async () => {
      if (busy || projectBusy || !publishEnabled || audioPending || photoPending || voicePending || momentBusy() || typeof hooks.onPublish !== 'function') return;
      const publishedRevision = revision;
      const attachments=draftMediaLabels();
      busy = true; drawPublish();
      at('publish-status').textContent = 'Публикую снимок подарка…';
      try {
        const output = await hooks.onPublish();
        if (stopped) return;
        const result = typeof output === 'string' ? {url:output} : output || {};
        if (!result.url) throw new Error('Не удалось получить ссылку для получателя.');
        const url = safeURL(result.url);
        published = {...result,url,revision:publishedRevision};
        at('hosted-identity').textContent=global.LoveTerminalDelivery?.deliveryLabel(result.identity)||'';
        at('hosted-snapshot').textContent=attachments.length
          ? 'В этом подарке есть вложения: '+attachments.join(', ')+'.'
          : 'В этом подарке только текст и настройки, без личных файлов.';
        at('telegram-hosted').href=telegramURL(url);
        at('public-url').value = url;
        at('open-url').href = url;
        at('revoke').hidden = typeof result.revoke !== 'function';
        at('published').hidden = false;
        const code=at('publication-code');
        if (code) {
          code.hidden=!result.accessCode;
          code.textContent=result.accessCode?'Код открытия: '+result.accessCode+' · Передай его отдельно от ссылки.':'';
        }
        const expiry = result.expiresAt ? new Date(result.expiresAt) : null;
        at('expiry').textContent = expiry && Number.isFinite(expiry.valueOf()) ? 'Откроется до ' + expiry.toLocaleString('ru',{dateStyle:'medium',timeStyle:'short'}) + '.' : '';
        at('publish-status').textContent = publishedRevision === revision ? 'Ссылка готова. Новые правки не меняют эту версию.' : 'Ссылка готова. Правки во время публикации остались в черновике.';
      } catch (error) {
        if (!stopped) at('publish-status').textContent = errorText(error, 'Не удалось опубликовать подарок.');
      } finally {
        if (!stopped) { busy = false; drawPublish(); }
      }
    });
    event(at('copy-url'),'click',async () => {
      if (!published || published.revision!==revision) return;
      try {
        await global.navigator.clipboard.writeText(published.url);
        at('publish-status').textContent = 'Ссылка скопирована.';
      } catch (_) {
        at('public-url').focus(); at('public-url').select();
        at('publish-status').textContent = 'Скопируй выделенную ссылку вручную.';
      }
    });
    event(at('text-link'),'click',async () => {
      if (textLinkBusy || projectBusy || momentBatchPending || typeof hooks.onTextLink !== 'function') return;
      const selectedRevision = revision;
      textLinkBusy = true; drawPublish();
      at('text-link-status').textContent = 'Собираю лёгкую ссылку…';
      try {
        const output = await hooks.onTextLink();
        if (stopped) return;
        const raw = typeof output === 'string' ? output : output?.url;
        if (!raw) throw new Error('Не удалось собрать лёгкую ссылку.');
        textLinkResult = safeURL(raw);
        at('text-identity').textContent=global.LoveTerminalDelivery?.deliveryLabel(output?.identity)||'';
        textLinkRevision=selectedRevision;
        at('telegram-text').href=telegramURL(textLinkResult);
        at('text-url').value = textLinkResult;
        at('open-text-url').href = textLinkResult;
        at('text-link-result').hidden = false;
        at('text-link-status').textContent = selectedRevision === revision ? 'Ссылка готова. Личные файлы, включая голос, в неё не входят.' : 'Ссылка собрана без правок, внесённых после нажатия.';
      } catch (error) {
        if (!stopped) at('text-link-status').textContent = errorText(error,'Не удалось собрать лёгкую ссылку.');
      } finally { if (!stopped) { textLinkBusy = false; drawPublish(); } }
    });
    event(at('copy-text-url'),'click',async () => {
      if (!textLinkResult || textLinkRevision!==revision) return;
      try {
        await global.navigator.clipboard.writeText(textLinkResult);
        if (!stopped) at('text-link-status').textContent = 'Ссылка скопирована.';
      } catch (_) {
        if (stopped) return;
        at('text-url').focus(); at('text-url').select();
        at('text-link-status').textContent = 'Скопируй выделенную ссылку вручную.';
      }
    });
    event(at('revoke'),'click',async () => {
      if (!published || typeof published.revoke !== 'function' || at('revoke').disabled) return;
      if (!global.confirm('Отозвать эту ссылку? Получатель больше не сможет открыть подарок по ней.')) return;
      const target = published;
      at('revoke').disabled = true;
      try {
        await target.revoke();
        if (published === target && !stopped) {
          published = null; at('published').hidden = true;
          at('public-url').value = '';
          at('open-url').removeAttribute('href');
          at('telegram-hosted').removeAttribute('href');updateShareActions();
          at('publish-status').textContent = 'Ссылка отозвана.';
        }
      } catch (error) {
        if (!stopped) at('publish-status').textContent = errorText(error, 'Не удалось отозвать ссылку. Попробуй ещё раз.');
      } finally { if (!stopped) at('revoke').disabled = false; }
    });
    event(at('download'),'click',async () => {
      if (downloading || projectBusy || audioPending || photoPending || voicePending || momentBusy() || typeof hooks.onDownload !== 'function') return;
      downloading = true; drawPublish();
      at('download-status').textContent = 'Готовлю самостоятельный файл…';
      try {
        await hooks.onDownload();
        if (!stopped) at('download-status').textContent = 'Файл подготовлен. Проверь загрузки браузера.';
      } catch (error) {
        if (!stopped) at('download-status').textContent = errorText(error, 'Не удалось собрать файл-подарок.');
      } finally { if (!stopped) { downloading = false; drawPublish(); } }
    });
    event(global,'pagehide',() => { stopMusicPreview();if (saving) saveNow(); });
    renderTab();
    fill();
    if (hooks.draftKey) at('save').textContent = 'Изменения текста сохраняются в этом браузере';

    return {
      setData(value) {
        if(recording)finishRecording(false);
        cancelPendingTextSave();stopMusicPreview();clearRemix();
        chapterStyleScope=false;if(field('letter-scope'))field('letter-scope').value='all';
        clearedDrawing=null;drawingPointer=null;activeStroke='';
        data = normalize(value); autoPlacePhotos = false; revision += 1; markPreviousLinks();
        discardCandidate(); quickUndo = null; syncQuickUndo(); fill();
      },
      setProjectStatus,
      setDelivery(value = {}) {
        if(field('story-days'))field('story-days').value=String([7,30,90].includes(value.days)?value.days:30);
        if(field('story-protected'))field('story-protected').checked=value.protected===true;
        drawPublish();
      },
      getDelivery() {
        return { days:data.story?Number(field('story-days').value):30, protected:!!(data.story&&field('story-protected').checked) };
      },
      getData() { return copy(data); },
      setMedia,
      setMoments,
      stopMusicPreview,
      setScene:useScene,
      openDelivery() { goProgress('share'); },
      openPhotos() {
        if(!hasMomentBatch)return;
        usePanel('scenes');
        const group=at('moments');
        group.open=true;
        group.scrollIntoView({block:'start',behavior:'auto'});
        at('moment-batch-input').focus({preventScroll:true});
      },
      focus(index) {
        usePanel('scenes');
        if (Number.isInteger(index)) { useMode('manual'); useScene(index); }
        at('headline').focus({preventScroll:true});
        container.scrollIntoView({block:'start',behavior:'auto'});
      },
      setPublishEnabled(enabled, explanation = '') {
        publishEnabled = Boolean(enabled);
        publishExplanation = explanation;
        if (publishEnabled && !published) at('publish-status').textContent = '';
        drawPublish();
      },
      destroy() {
        if(recording)finishRecording(false);
        stopMusicPreview();
        if (saving) saveNow();
        stopped = true;
        listen.splice(0).forEach(cleanup => cleanup());
        container.classList.remove('td-shell');
        container.replaceChildren();
      }
    };
  }
  global.LoveTerminalStudio = Object.freeze({mount,loadDraft,normalize,DRAFT_KEY,progressRoute,progressSummary});
})(window);
