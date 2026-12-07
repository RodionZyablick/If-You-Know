/* Terminal Film: a single timeline drives the letter, cuts and optional soundtrack. */
(function (root) {
  'use strict';
  var DEMO = Object.freeze({
    recipient: 'Для той, кто делает этот мир теплее',
    signature: 'Тот самый человек',
    duration: 38,
    accent: '#f7a9be',
    motif: 'heart',
    look: 'amber',
    motion: 'type',
    loop: 'none',
    sticker: 'none',
    scenes: [
      {title:'Сначала всё было тихо',start:0,lines:['// сохранить этот вечер', 'const evening = "ты и я";', 'listen(evening);']},
      {title:'Я запомнил не всё',start:8,lines:['// только как ты смеялась', 'const memory = "уже темнело, а мы всё говорили";', 'replay(memory);']},
      {title:'Потом я понял',start:17,lines:['if (world.getsQuiet()) {', '  lookFor(you);', '}']},
      {title:'Если бы ты знала…',start:26,lines:['// сколько обычных дней', 'стали любимыми только потому,', 'что в них была ты.']}
    ]
  });
  var DEFAULT_AUDIO = './assets/terminal-score.mp3';
  var transcriptSequence=0;
  var sceneNames = ['ОЖИДАНИЕ','ВОСПОМИНАНИЕ','ПРИБЛИЖЕНИЕ','ПИСЬМО'];
  var artCaptions = ['Сигнал в тишине','Координаты момента','Ближе, чем кажется','Последний кадр'];
  var segmented = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
  function chars(s){return segmented ? Array.from(segmented.segment(s), function(x){return x.segment;}) : Array.from(s);}
  function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n));}
  function finite(x,def){return x !== null && x !== '' && Number.isFinite(Number(x)) ? Number(x) : def;}
  function choice(value,allowed,fallback){return allowed.indexOf(value)!==-1?value:fallback;}
  function normalize(input){
    var d=input || DEMO;
    var source=Array.isArray(d.scenes) && d.scenes.length ? d.scenes.slice(0,12) : DEMO.scenes;
    var duration=clamp(finite(d.duration,DEMO.duration), Math.max(4,source.length*1.5),180);
    var last=0;
    var scenes=source.map(function(it,i){
      it=it || {};
      var start=i===0 ? 0 : clamp(finite(it.start,i*duration/source.length),last+1,duration-(source.length-i));
      last=start;
      var lines=Array.isArray(it.lines)?it.lines.slice(0,7).map(function(s){return String(s ?? '').slice(0,420);}).filter(function(s){return s.trim();}):[];
      var shot={title:String(it.title || ('Кадр '+(i+1))).slice(0,120),lines:lines.length?lines:['…'],start:start};
      if(Number.isInteger(it.photoSlot)&&it.photoSlot>=1&&it.photoSlot<=5)shot.photoSlot=it.photoSlot;
      return shot;
    });
    var trackStart=clamp(finite(d.trackStart,0),0,3600);
    var trackEnd=d.trackEnd==null || d.trackEnd==='' ? null : clamp(finite(d.trackEnd,trackStart+duration),trackStart+0.1,7200);
    var afterword=d.afterword && typeof d.afterword==='object'?d.afterword:{};
    return {letterStyle:root.LoveGiftLetterCustom?.clean(d.letterStyle)||{},afterword:{
        text:typeof afterword.text==='string'?afterword.text.trim().slice(0,280):'',
        photo:afterword.photo===true,voice:afterword.voice===true
      },recipient:String(d.recipient || '').slice(0,100),signature:String(d.signature || '').slice(0,100),duration:duration,scenes:scenes,voiceStart:clamp(finite(d.voiceStart,0),0,Math.max(0,duration-.01)),accent:/^#[0-9a-f]{6}$/i.test(d.accent)?d.accent:DEMO.accent,trackStart:trackStart,trackEnd:trackEnd,track:d.track===undefined?'original':d.track,
      motif:choice(d.motif,['heart','stars','rain','moon','orbit','rose','butterfly','diamond','planet','infinity','snowflake','crane','letter','lantern','present','cat','fox','bear','rabbit','duck','owl','frog','whale','fish','turtle','mushroom','cactus','tree','pine','palm','cloud','sun','comet','rocket','ufo','castle','cottage','bridge','coffee','cupcake','candle','key','camera','compass','hourglass','seashell','jellyfish','carousel','gramophone','firefly','typewriter','swan','gothheart'],'heart'),
      modelAccent:typeof d.modelAccent==='string' && /^#[0-9a-f]{6}$/i.test(d.modelAccent)?d.modelAccent:null,
      modelStyle:choice(d.modelStyle,['wire','voxel','cartoon','ink','porcelain','metal','neon','paper','cel','blueprint','stained','obsidian','wood'],'wire'),
      edition:root.LoveGiftFilmEditions?.get(d.edition).id || 'terminal',
      modelLoop:choice(d.modelLoop,['drift','spin','rock','float','still'],'drift'),
      look:choice(d.look,['amber','noir','blush','celestial','paper','midnight','porcelain','emerald','coral','lavender','neon','monochrome'],'amber'),
      motion:choice(d.motion,['type','reveal','dissolve'],'type'),
      loop:choice(d.loop,['none','aurora','rain','petals','fireflies','film'],'none'),
      sticker:choice(d.sticker,['none','heart','spark','petal'],'none')};
  }
  function shotAt(d,t){for(var i=d.scenes.length-1;i>0;i--)if(t>=d.scenes[i].start)return i;return 0;}
  function timecode(t){
    var s=Math.floor(Math.max(t,0));
    return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  }
  var lens = `<svg viewBox="0 0 380 348" fill="none" aria-hidden="true">
    <g class="ltf-orbit" stroke="currentColor" stroke-width=".8">
      <circle cx="190" cy="174" r="132" opacity=".15"/><circle cx="190" cy="174" r="104" opacity=".26" stroke-dasharray="1 6"/>
      <ellipse cx="190" cy="174" rx="150" ry="56" transform="rotate(-30 190 174)" opacity=".45"/>
      <ellipse cx="190" cy="174" rx="141" ry="69" transform="rotate(26 190 174)" opacity=".32"/>
      <path d="M190 28V51M190 297v23M31 174h26m266 0h26M64 62l22 21m205 194 23 23" opacity=".38"/>
      <circle cx="280" cy="69" r="4" fill="currentColor" stroke="none"/><circle cx="85" cy="231" r="2.9" fill="currentColor" stroke="none"/><circle cx="327" cy="201" r="2" fill="currentColor" stroke="none"/>
    </g>
    <g stroke="currentColor" class="ltf-heart" stroke-linecap="round" stroke-linejoin="round">
      <path class="ltf-heart-behind" d="M190 260C164 238 104 196 103 154c-1-50 53-62 87-24 34-38 88-26 87 24-1 42-61 84-87 106Z" opacity=".33" stroke-width="10"/>
      <path class="ltf-heart-wire" pathLength="1" d="M190 260C164 238 104 196 103 154c-1-50 53-62 87-24 34-38 88-26 87 24-1 42-61 84-87 106Z" stroke-width="1.5"/>
      <path class="ltf-wave" pathLength="1" d="M69 174h76l10-11 11 19 13-36 13 58 12-34 10 7h97" stroke-width="1.1"/>
    </g>
  </svg>`;
  function mount(el, options){
    if (!el || typeof el.append !== 'function') throw new TypeError('Film container required');
    options=Object.assign({},options);
    var d=normalize(options.data), t=0, playing=false, started=Boolean(options.startTime), muted=Boolean(options.muted);
    if (started) t=clamp(finite(options.startTime,0),0,d.duration);
    var transcriptOpen=Boolean(options.staticTranscript);
    var frame=0, last=0, active=-1, seekFocus=false, rowNodes=[], bits=[], src='', artwork=null;
    var audioGeneration=0,audioPending=false,audioProblem=false,audioAttemptAt=-1000,previousAudioSync=0;
    var reduced=root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)');
    var panel=document.createElement('section');
    panel.className='ltf'; panel.setAttribute('aria-label','Киношное письмо «Терминал»');
    panel.innerHTML=`<div class="ltf-bar"><span><i></i>НЕОТПРАВЛЕННОЕ ПИСЬМО</span><span class="ltf-bar-secondary">ТЕРМИНАЛ / ЛИЧНЫЙ АРХИВ</span><span class="ltf-counter"></span></div>
      <div class="ltf-screen">
        <div class="ltf-loop-slot" aria-hidden="true"></div>
        <div class="ltf-stars" aria-hidden="true"></div>
        <svg class="ltf-paper-flight" viewBox="0 0 70 46" fill="none" aria-hidden="true"><path d="M2 19 68 2 44 43 29 27 2 19Z" fill="currentColor" fill-opacity=".23" stroke="currentColor" stroke-width="2"/><path d="m29 27 32-21-22 26-8 10-2-15Z" fill="currentColor" fill-opacity=".48" stroke="currentColor" stroke-width="1.5"/></svg>
        <div class="ltf-composition">
          <div class="ltf-copy">
            <p class="ltf-recipient"></p>
            <h2 class="ltf-title" tabindex="-1"></h2>
            <div class="ltf-window">
              <div class="ltf-tab" aria-hidden="true"><span><i></i><i></i><i></i></span><span>letter.js</span><span class="ltf-scene-id"></span></div>
              <div class="ltf-lines" aria-hidden="true"></div>
              <p class="ltf-transcript" aria-live="off"></p>
            </div>
            <p class="ltf-signature" hidden></p>
          </div>
          <figure class="ltf-figure"><div class="ltf-lens"><div class="ltf-object-slot"></div><div class="ltf-fallback">${lens}</div></div><img class="ltf-photo" alt="Фото из письма" hidden><div class="ltf-personal-art" hidden><canvas class="ltf-personal-canvas" width="600" height="300" role="img" aria-label="Рисунок автора" hidden></canvas><span class="ltf-personal-symbol" hidden></span></div><div class="ltf-sticker-slot" aria-hidden="true"></div><span class="ltf-brackets" aria-hidden="true"></span><figcaption><span class="ltf-art-caption"></span><span class="ltf-reel">REC ●</span></figcaption></figure>
        </div>
      </div>
      <div class="ltf-controls">
        <button class="ltf-play" type="button"><span aria-hidden="true">▷</span><span>Запустить фильм</span></button>
        <div class="ltf-seek"><div class="ltf-time" aria-hidden="true"><span></span><span></span></div><input type="range" min="0" step="0.1" value="0" aria-label="Позиция фильма"><div class="ltf-cues" aria-label="Перейти к кадру"></div></div>
        <div class="ltf-actions"><button class="ltf-text-toggle" type="button" aria-label="Показать текст кадра без анимации" aria-pressed="false">Текст</button><button class="ltf-sound" type="button" aria-pressed="false">♫ <span>Звук</span></button><button class="ltf-edit" type="button" hidden>Редактировать</button></div>
      </div>
      <p class="ltf-audio-note" role="status" hidden></p>
      <div class="ltf-afterword">
        <button type="button" class="ltf-afterword-button" aria-expanded="false" hidden>Открыть сюрприз</button>
        <section class="ltf-afterword-content" aria-label="Сюрприз" hidden>
          <p class="ltf-afterword-text" hidden></p>
          <img class="ltf-afterword-photo" alt="Фото из сюрприза" hidden>
          <audio class="ltf-afterword-voice" controls preload="none" aria-label="Голосовое послание" hidden></audio>
        </section>
      </div>`;
    el.append(panel);
    var q=function(s){return panel.querySelector(s);};
    var screen=q('.ltf-screen'), counter=q('.ltf-counter'), title=q('.ltf-title'), rec=q('.ltf-recipient'),
      signature=q('.ltf-signature'), caption=q('.ltf-art-caption'), id=q('.ltf-scene-id'),
      photo=q('.ltf-photo'), code=q('.ltf-lines'), transcript=q('.ltf-transcript'), progress=q('input'), cues=q('.ltf-cues'),
      playBtn=q('.ltf-play'), playLabel=playBtn.lastElementChild, playIcon=playBtn.firstElementChild, sound=q('.ltf-sound'),
      textToggle=q('.ltf-text-toggle'), edit=q('.ltf-edit'), audioNote=q('.ltf-audio-note'), times=q('.ltf-time').children,
      lensNode=q('.ltf-lens'), objectSlot=q('.ltf-object-slot'), loopSlot=q('.ltf-loop-slot'), stickerSlot=q('.ltf-sticker-slot');
    var personalArt=q('.ltf-personal-art'), personalCanvas=q('.ltf-personal-canvas'), personalSymbol=q('.ltf-personal-symbol');
    var afterwordButton=q('.ltf-afterword-button'),afterwordContent=q('.ltf-afterword-content'),
      afterwordText=q('.ltf-afterword-text'),afterwordPhoto=q('.ltf-afterword-photo'),afterwordVoice=q('.ltf-afterword-voice');
    var revealed=false;
    var serial=++transcriptSequence;
    var transcriptId='ltf-transcript-'+serial;
    afterwordContent.setAttribute('id','ltf-afterword-'+serial);
    afterwordButton.setAttribute('aria-controls','ltf-afterword-'+serial);
    transcript.setAttribute('id',transcriptId);
    textToggle.setAttribute('aria-controls',transcriptId);
    var backdrop=createDecoration(loopSlot,'LoveGiftLoops','loop');
    var stickers=createDecoration(stickerSlot,'LoveGiftStickers','sticker');
    var audio=new Audio();
    audio.preload='metadata';
    var voice=null, voiceSrc='', voicePending=false, voiceProblem=false, voiceGeneration=0;
    var voiceAttemptAt=-1000, voiceActive=false, duckFallback=false, ordinaryVolume=1;
    function duck(on){
      if(voiceActive===on)return;
      voiceActive=on;
      if(on){
        ordinaryVolume=Number.isFinite(audio.volume)?audio.volume:1;
        duckFallback=false;
        if(ordinaryVolume>0){
          var target=ordinaryVolume*.24;
          try{audio.volume=target;duckFallback=Math.abs(audio.volume-target)>.03;}catch(_){duckFallback=true;}
        }
        if(duckFallback)audio.muted=true;
      }else{
        if(duckFallback)audio.muted=false;
        else if(Number.isFinite(ordinaryVolume)){try{audio.volume=ordinaryVolume;}catch(_){}}
        duckFallback=false;
      }
    }
    function stopVoice(){
      var wasPending=voicePending;
      voiceGeneration++;voicePending=false;voiceAttemptAt=-1000;
      if(voice&&(!voice.paused||wasPending))voice.pause();
      duck(false);
    }
    function currentVoice(){
      return voice && voiceSrc && playing && !muted && t>=d.voiceStart && t<d.duration &&
        (!Number.isFinite(voice.duration) || t-d.voiceStart<voice.duration);
    }
    function voiceNotice(){
      voiceProblem=true;
      showAudioNote('Голос не запустился. Нажми «Звук», чтобы попробовать снова.');
      sound.dataset.retry='true';
    }
    function syncVoice(force,explicit){
      if(!voice)return;
      var target=t-d.voiceStart;
      if(target>=0 && t<d.duration && (!Number.isFinite(voice.duration)||target<voice.duration)){
        try{
          if((force&&target>0)||(voice.readyState>=1&&(force||Math.abs(voice.currentTime-target)>.35)))voice.currentTime=target;
        }catch(_){}
      }
      if(!currentVoice()){
        if(!voice.paused||voicePending||voiceActive)stopVoice();
        return;
      }
      if(explicit)voiceProblem=false;
      if(!voice.paused||voicePending||voiceProblem || (!explicit&&performance.now()-voiceAttemptAt<=400))return;
      voiceAttemptAt=performance.now();
      var gen=++voiceGeneration;
      voicePending=true;
      try{
        Promise.resolve(voice.play()).then(function(){
          if(gen!==voiceGeneration)return;
          voicePending=false;
          if(currentVoice()&&!voice.paused)duck(true);
        }).catch(function(err){
          if(gen!==voiceGeneration)return;
          voicePending=false;duck(false);
          if(!err||err.name!=='AbortError')voiceNotice();
        });
      }catch(_){voicePending=false;duck(false);voiceNotice();}
    }
    function syncSound(force,explicit){audioSync(force,explicit);syncVoice(force,explicit);}
    function onVoicePlaying(){if(currentVoice()&&!voice.paused)duck(true);}
    function onVoiceSilent(){duck(false);}
    function onVoiceError(){duck(false);if(currentVoice())voiceNotice();}
    function onVoiceMetadata(){syncVoice(true,false);}
    function dropVoice(){
      if(!voice)return;
      stopVoice();
      voice.removeEventListener('playing',onVoicePlaying);
      ['pause','ended','waiting','emptied'].forEach(function(event){voice.removeEventListener(event,onVoiceSilent);});
      voice.removeEventListener('error',onVoiceError);
      voice.removeEventListener('loadedmetadata',onVoiceMetadata);
      voice.removeAttribute('src');voice.load();voice=null;
    }
    function readVoice(){
      var next=!d.afterword.voice&&typeof options.voiceUrl==='string'?options.voiceUrl:'';
      if(next===voiceSrc)return;
      dropVoice();voiceSrc=next;voiceProblem=false;voiceAttemptAt=-1000;
      if(!next)return;
      voice=new Audio();voice.preload='metadata';
      voice.addEventListener('playing',onVoicePlaying);
      ['pause','ended','waiting','emptied'].forEach(function(event){voice.addEventListener(event,onVoiceSilent);});
      voice.addEventListener('error',onVoiceError);
      voice.addEventListener('loadedmetadata',onVoiceMetadata);
      voice.src=next;voice.load();
    }

    function audioTarget(){ return d.trackStart+t; }
    function audible(){var target=audioTarget();return Boolean(src && !muted && (d.trackEnd===null || target<d.trackEnd) && (!Number.isFinite(audio.duration) || target<audio.duration));}
    function showAudioNote(message){
      audioNote.textContent=message || '';
      audioNote.hidden=!message;
    }
    function audioSync(force, explicit){
      if(!audible()){
        if(!audio.paused || audioPending){ audioGeneration++; audioPending=false; audio.pause(); }
        return;
      }
      var target=audioTarget();
      try{if ((force && target>0) || (audio.readyState >= 1 && (force || Math.abs(audio.currentTime-target)>.35))) audio.currentTime=target;}catch(_){}
      if(!playing) return;
      if(explicit){ audioProblem=false; showAudioNote(''); }
      if(audio.paused && !audioPending && !audioProblem && (explicit || performance.now()-audioAttemptAt>400)){
        audioAttemptAt=performance.now();
        var gen=++audioGeneration;
        audioPending=true;
        Promise.resolve(audio.play()).then(function(){if (gen===audioGeneration) audioPending=false;}).catch(function(err){
          if (gen!==audioGeneration) return;
          audioPending=false;
          if(err && err.name==='AbortError')return;
          audioProblem=true;
          showAudioNote('Музыка не запустилась. Нажми «Звук», чтобы попробовать снова.');
          sound.dataset.retry='true';
        });
      }
    }
    function setTranscript(open){
      transcriptOpen=Boolean(open);
      panel.dataset.transcript=String(transcriptOpen);
      textToggle.setAttribute('aria-pressed',String(transcriptOpen));
      // Restore the exact current animation frame on exit, without touching audio.
      if(!transcriptOpen)paint();
    }
    function applyStyle(){
      panel.dataset.edition=d.edition;
      panel.dataset.modelStyle=d.modelStyle;
      const creative=root.LoveGiftFilmEditions?.get(d.edition);
      const secondary=q('.ltf-bar-secondary'), tab=q('.ltf-tab>span:nth-child(2)');
      if(secondary)secondary.textContent=creative&&d.edition!=='terminal'?creative.label.toLocaleUpperCase('ru'):'ТЕРМИНАЛ / ЛИЧНЫЙ АРХИВ';
      if(tab)tab.textContent=creative?.tab||'letter.js';
      panel.setAttribute('aria-label',creative&&d.edition!=='terminal'?'Письмо: '+creative.label:'Киношное письмо «Терминал»');
      panel.dataset.look=d.look;panel.dataset.motion=d.motion;panel.dataset.motif=d.motif;panel.dataset.modelLoop=d.modelLoop;panel.dataset.loop=d.loop;panel.dataset.sticker=d.sticker;
      panel.style.setProperty('--ltf-accent',d.accent);
      const custom=d.letterStyle;
      const values={letterFont:custom.font,letterAlign:custom.align,letterSize:custom.size,letterInk:custom.textColor};
      for(const [key,value] of Object.entries(values)){
        if(value)panel.dataset[key]=value;
        else delete panel.dataset[key];
      }
      panel.style.setProperty('--custom-letter-scale',String((custom.size||100)/100));
      panel.style.setProperty('--custom-letter-ink',custom.textColor||'');
      panel.style.setProperty('--custom-letter-art',custom.artColor||d.modelAccent||d.accent);
      personalSymbol.textContent=custom.symbol||'';
      personalSymbol.hidden=!custom.symbol;
      personalCanvas.hidden=!custom.drawing?.length;
      root.LoveGiftLetterCustom?.paint(personalCanvas,custom.drawing||[],custom.artColor||d.modelAccent||d.accent);
    }
    function hasPersonalArt(){
      return Boolean(d.letterStyle.symbol||d.letterStyle.drawing?.length);
    }
    function artStyle(){
      return {motif:d.motif,modelStyle:d.modelStyle,accent:d.modelAccent||d.accent,motion:d.motion,modelLoop:d.modelLoop,reduced:Boolean(reduced && reduced.matches)};
    }
    function disposeArt(){
      if(artwork){try{artwork.destroy();}catch(_){}artwork=null;}
      if(lensNode)delete lensNode.dataset.artReady;
    }
    function updateArt(){
      if(hasPersonalArt()){disposeArt();return;}
      if(!objectSlot || !lensNode || !root.LoveGiftObjects || typeof root.LoveGiftObjects.mount!=='function')return;
      try{
        if(artwork)artwork.update(artStyle());
        else{
          artwork=root.LoveGiftObjects.mount(objectSlot,artStyle());
          if(artwork)lensNode.dataset.artReady='true';
        }
      }catch(_){disposeArt();}
    }
    function createDecoration(slot,api,key){
      var instance=null,previous=null;
      function dispose(){
        if(instance){try{instance.destroy();}catch(_){}instance=null;}
        previous=null;
      }
      function sync(canPlay){
        var next=Boolean(canPlay && playing && d[key]!=='none' && !(reduced && reduced.matches));
        if(!instance || next===previous)return;
        try{instance.setPlaying(next);previous=next;}catch(_){dispose();}
      }
      function update(){
        if(!slot || !root[api] || typeof root[api].mount!=='function')return;
        if(d[key]==='none'){dispose();return;}
        var settings={reduced:Boolean(reduced && reduced.matches)};
        settings[key]=d[key];
        try{
          if(instance)instance.update(settings);
          else instance=root[api].mount(slot,settings);
          previous=null;
        }catch(_){dispose();}
      }
      return {update:update,sync:sync,dispose:dispose};
    }
    function readFiles(){
      var newSrc=options.audioUrl===undefined?(d.track==='none'?'':(d.track==='quiet'?'./assets/mood-quiet.mp3':d.track==='bright'?'./assets/mood-bright.mp3':DEFAULT_AUDIO)):(options.audioUrl || '');
      if (src!==newSrc){
        audioGeneration++; audioPending=false; audioProblem=false; audioAttemptAt=-1000; src=newSrc;
        audio.pause(); if(src)audio.src=src;else audio.removeAttribute('src');
        audio.load(); showAudioNote(''); delete sound.dataset.retry;
      }
      readVoice();
      sound.hidden=!src&&!voiceSrc;
      sound.setAttribute('aria-pressed',String(muted));
      sound.lastElementChild.textContent=muted?'Без звука':'Звук';
      edit.hidden=typeof options.onEdit!=='function';
    }
    function buildCues(){
      progress.max=String(d.duration);
      var frag=document.createDocumentFragment();
      d.scenes.forEach(function(scene,i){
        var btn=document.createElement('button');
        btn.type='button';
        btn.className='ltf-cue';
        btn.title=scene.title;
        btn.setAttribute('aria-label','Кадр '+(i+1)+': '+scene.title);
        btn.textContent=String(i+1).padStart(2,'0');
        btn.addEventListener('click',function(){seek(scene.start);});
        frag.append(btn);
      });
      cues.replaceChildren(frag);
    }
    function drawScene(i){
      active=i;
      var scene=d.scenes[i], lastScene=i===d.scenes.length-1;
      screen.dataset.shot=String(lastScene?3:i%3);
      counter.textContent='КАДР '+String(i+1).padStart(2,'0')+' / '+String(d.scenes.length).padStart(2,'0');
      title.textContent=scene.title;
      rec.textContent=d.recipient || 'КОЕ-ЧТО ЛИЧНОЕ';
      caption.textContent=lastScene?artCaptions[3]:artCaptions[i%3];
      id.textContent=lastScene?sceneNames[3]:sceneNames[i%3];
      transcript.textContent=scene.lines.join('\n');
      signature.textContent=d.signature?'— '+d.signature:'';
      signature.hidden=!lastScene || !d.signature;
      var frag=document.createDocumentFragment();
      rowNodes=[];bits=[];
      scene.lines.forEach(function(line,j) {
        var row=document.createElement('div'), n=document.createElement('span'), full=document.createElement('span'), ink=document.createElement('span');
        row.className='ltf-line'; row.dataset.side=(i+j)%2?'right':'left';
        n.className='ltf-linenum';n.textContent=String(j+1).padStart(2,'0');
        full.className='ltf-line-space';full.textContent=line;
        ink.className='ltf-line-ink'; if(line.trimStart().startsWith('//')) ink.classList.add('ltf-comment');
        row.append(n,full,ink);frag.append(row);rowNodes.push(ink);bits.push(chars(line));
      });
      code.replaceChildren(frag);
      Array.from(cues.children).forEach(function(btn,j){if(i===j)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current');});
    }
    var chosenPhoto='', failedPhotos=new Set();
    function pickPhoto(scene,lastScene){
      var slots=Array.isArray(options.momentUrls)?options.momentUrls:[];
      var moment=scene.photoSlot&&typeof slots[scene.photoSlot-1]==='string'?slots[scene.photoSlot-1]:'';
      var legacy=lastScene&&!d.afterword.photo&&typeof options.photoUrl==='string'?options.photoUrl:'';
      if(moment&&!failedPhotos.has(moment))return moment;
      return failedPhotos.has(legacy)?'':legacy;
    }
    function photoReady(candidate){
      if(candidate!==chosenPhoto){
        photo.hidden=true; chosenPhoto=candidate;
        if(candidate)photo.setAttribute('src',candidate);else photo.removeAttribute('src');
      }
      // A pending request can keep rendering the previous image even after
      // changing the src attribute. Only the matching, completed request counts.
      return Boolean(chosenPhoto&&photo.complete&&photo.naturalWidth>0&&
        (typeof photo.currentSrc!=='string'||photo.currentSrc===photo.src));
    }
    function availableAfterword(){
      return Boolean(d.afterword.text||d.afterword.photo&&options.photoUrl||d.afterword.voice&&options.voiceUrl);
    }
    function closeAfterword(){
      if(!revealed)return;
      revealed=false;
      afterwordContent.hidden=true;
      afterwordButton.setAttribute('aria-expanded','false');
      afterwordButton.textContent='Открыть сюрприз';
      if(afterwordVoice.getAttribute('src')){
        afterwordVoice.pause?.();
        afterwordVoice.removeAttribute('src');
        afterwordVoice.load?.();
      }
      afterwordPhoto.removeAttribute('src');
    }
    afterwordButton.addEventListener('click',function(){
      if(t<d.duration-.005||!availableAfterword())return;
      if(revealed){closeAfterword();return;}
      revealed=true;
      afterwordContent.hidden=false;
      afterwordButton.setAttribute('aria-expanded','true');
      afterwordButton.textContent='Скрыть сюрприз';
      afterwordText.textContent=d.afterword.text;
      afterwordText.hidden=!d.afterword.text;
      var image=d.afterword.photo&&options.photoUrl;
      var sound=d.afterword.voice&&options.voiceUrl;
      if(image)afterwordPhoto.setAttribute('src',image);
      if(sound)afterwordVoice.setAttribute('src',sound);
      afterwordPhoto.hidden=!image;
      afterwordVoice.hidden=!sound;
      afterwordContent.scrollIntoView?.({block:'nearest'});
    });
    function paint(){
      var i=shotAt(d,t), scene=d.scenes[i], lastScene=i===d.scenes.length-1;
      if (i!==active) drawScene(i);
      var span=(lastScene?d.duration:d.scenes[i+1].start)-scene.start;
      var local=t-scene.start;
      var cutSpan=clamp(span*.18,.18,.65);
      var cut=!started || (reduced && reduced.matches) ? 1 : clamp(local/cutSpan,0,1);
      screen.style.setProperty('--ltf-cut',String(cut));
      var motionReduced=Boolean(reduced && reduced.matches);
      if(d.edition==='postal'||d.edition==='folklore'){
        var glide=(!started||motionReduced)?1:clamp(local/Math.min(1.7,span*.48),0,1);
        screen.style.setProperty('--ltf-paper-x',String(-20+glide*155)+'%');
        screen.style.setProperty('--ltf-paper-fade',String(Math.sin(glide*Math.PI)*.82));
      }
      var len=bits.reduce(function(sum,a){return sum+a.length+7;},0);
      var reveal=Math.max(.32,span*.76);
      var lead=Math.min(span*.09,.30);
      var glyphProgress=clamp((local-lead)/reveal,0,1)*len;
      var prior=0;
      if(!transcriptOpen)bits.forEach(function(a,k){
        var complete=!started || motionReduced;
        var phase,shown;
        if(d.motion==='type'){
          shown=complete?a.length:clamp(Math.floor(glyphProgress-prior),0,a.length);
          phase=complete?1:clamp((glyphProgress-prior)/Math.min(Math.max(a.length,5),9),0,1);
        }else{
          var stagger=(span*.64)/Math.max(bits.length,1);
          var enter=clamp(stagger*.74,.16,d.motion==='reveal'?.55:1.05);
          if(d.motion==='dissolve')enter*=1.65;
          phase=complete?1:clamp((local-lead-k*stagger)/enter,0,1);
          shown=phase>0?a.length:0;
        }
        var node=rowNodes[k];
        if(node._count!==shown){node.textContent=a.slice(0,shown).join('');node._count=shown;}
        node.style.setProperty('--ltf-line-progress',String(phase));
        node.classList.toggle('ltf-cursor',d.motion==='type' && playing && shown>0 && shown<a.length);
        prior+=a.length+7;
      });
      var candidate=pickPhoto(scene,lastScene);
      var hasMoment=scene.photoSlot&&Array.isArray(options.momentUrls)&&candidate&&candidate===options.momentUrls[scene.photoSlot-1];
      var canShowPhoto=photoReady(candidate) && (hasMoment||local>=Math.min(1,span*.35));
      photo.alt=hasMoment?'Фото из этой сцены':'Фото из письма';
      photo.hidden=!canShowPhoto;
      screen.classList.toggle('ltf-has-photo',canShowPhoto);
      screen.classList.toggle('ltf-has-moment',Boolean(canShowPhoto&&hasMoment));
      var showingPersonal=hasPersonalArt()&&!canShowPhoto;
      personalArt.hidden=!showingPersonal;
      if(showingPersonal)panel.dataset.personalArt='true';
      else delete panel.dataset.personalArt;
      if(stickerSlot)stickerSlot.hidden=canShowPhoto||showingPersonal;
      stickers.sync(!canShowPhoto&&!showingPersonal);
      if(artwork&&!canShowPhoto){
        var artCut=!started || motionReduced ? 1 : clamp(local/Math.min(2.45,span*.48),0,1);
        try{artwork.paint({time:t,sceneTime:local,cut:artCut,sceneIndex:i,playing:playing,reduced:motionReduced});}
        catch(_){disposeArt();}
      }
      var nearEnd=t>=d.duration-.005;
      afterwordButton.hidden=!nearEnd||!availableAfterword();
      if(afterwordButton.hidden)closeAfterword();
      panel.dataset.playing=String(playing);
      backdrop.sync(true);
      panel.dataset.started=String(started);
      var label=playing?'Пауза':nearEnd?'Смотреть сначала':started?'Продолжить':'Запустить фильм';
      if(playLabel.textContent!==label){
        playLabel.textContent=label;
        playIcon.textContent=playing?'Ⅱ':nearEnd?'↺':'▷';
      }
      if(!seekFocus)progress.value=String(t);
      progress.style.setProperty('--ltf-progress',100*t/d.duration+'%');
      var current=timecode(t), total=timecode(d.duration);
      if(times[0].textContent!==current || times[1].textContent!==total){
        times[0].textContent=current;times[1].textContent=total;
        progress.setAttribute('aria-valuetext',current+' из '+total);
      }
    }
    function tick(now) {
      frame=0;
      if(!playing)return;
      t=clamp(t+(now-last)/1000,0,d.duration);
      last=now;
      if(t>=d.duration){pause();return;}
      if(now-previousAudioSync>=90){previousAudioSync=now;syncSound(false,false);}
      paint();
      frame=root.requestAnimationFrame(tick);
    }
    function play(){
      if(playing)return;
      if(t>=d.duration-.005)t=0;
      started=true;
      playing=true;
      last=performance.now();
      previousAudioSync=last;
      syncSound(true,true);
      paint();
      frame=root.requestAnimationFrame(tick);
    }
    function pause(){
      playing=false;
      if(frame)root.cancelAnimationFrame(frame);
      frame=0;last=0;
      audioGeneration++;audioPending=false;
      audio.pause();stopVoice();
      paint();
    }
    function seek(time){
      started=true;
      t=clamp(finite(time,0),0,d.duration);
      last=performance.now();
      if(t>=d.duration && playing){pause();return;}
      syncSound(true,false);
      paint();
    }
    function update(next){
      next=next || {};
      var beforeTrackStart=d.trackStart, beforeTrackEnd=d.trackEnd, beforeSrc=src, beforePhoto=options.photoUrl, beforeMoments=options.momentUrls, beforeVoice=voiceSrc, beforeVoiceStart=d.voiceStart;
      var prevPersonal=hasPersonalArt(),prevMotif=d.motif,prevModelStyle=d.modelStyle,prevModelAccent=d.modelAccent,prevModelLoop=d.modelLoop,prevMotion=d.motion,prevAccent=d.accent,prevLoop=d.loop,prevSticker=d.sticker;
      options=Object.assign(options,next);
      if(Object.prototype.hasOwnProperty.call(next,'data')||beforePhoto!==options.photoUrl||beforeVoice!==options.voiceUrl)closeAfterword();
      if(Object.prototype.hasOwnProperty.call(next,'data')){
        d=normalize(options.data);t=clamp(t,0,d.duration);active=-1;
        applyStyle();
        if(hasPersonalArt()!==prevPersonal || d.motif!==prevMotif || d.modelStyle!==prevModelStyle || d.modelAccent!==prevModelAccent || d.modelLoop!==prevModelLoop || d.motion!==prevMotion || d.accent!==prevAccent)updateArt();
        if(d.loop!==prevLoop)backdrop.update();
        if(d.sticker!==prevSticker)stickers.update();
        buildCues();
      }
      if(Object.prototype.hasOwnProperty.call(next,'staticTranscript'))setTranscript(next.staticTranscript);
      if (beforePhoto!==options.photoUrl || beforeMoments!==options.momentUrls)failedPhotos.clear();
      readFiles();
      if(beforeTrackStart!==d.trackStart || beforeTrackEnd!==d.trackEnd || beforeSrc!==src || beforeVoice!==voiceSrc || beforeVoiceStart!==d.voiceStart)syncSound(true,false);
      if(playing && t>=d.duration)pause();else paint();
    }
    function onHide(){if(document.hidden){if(playing)pause();if(revealed)afterwordVoice.pause?.();}}
    function onMotionPref(){updateArt();backdrop.update();stickers.update();paint();}
    function onMetadata(){audioSync(true,false);}
    function onAudioError(){
      if(!src || !started || muted)return;
      audioProblem=true;
      showAudioNote('Не удалось загрузить музыку. Фильм можно смотреть без звука.');
      sound.dataset.retry='true';
    }
    function destroy(){
      pause();
      closeAfterword();
      document.removeEventListener('visibilitychange',onHide);
      if(reduced && reduced.removeEventListener)reduced.removeEventListener('change',onMotionPref);
      disposeArt();
      backdrop.dispose();
      stickers.dispose();
      audio.removeEventListener('loadedmetadata',onMetadata);
      audio.removeEventListener('error',onAudioError);
      audio.removeAttribute('src');audio.load();dropVoice();
      photo.removeEventListener('load',paint);photo.removeEventListener('error',onPhotoError);
      photo.removeAttribute('src');
      panel.remove();
    }
    playBtn.addEventListener('click',function(){playing?pause():play();});
    textToggle.addEventListener('click',function(){setTranscript(!transcriptOpen);});
    sound.addEventListener('click',function(){
      if(sound.dataset.retry){delete sound.dataset.retry;audioProblem=false;voiceProblem=false;showAudioNote('');if(audio.error)audio.load();if(voice&&voice.error)voice.load();if(playing)syncSound(true,true);else play();return;}
      muted=!muted;
      readFiles();
      syncSound(true,true);
    });
    edit.addEventListener('click',function(){pause();if(typeof options.onEdit==='function')options.onEdit({time:t,sceneIndex:shotAt(d,t)});});
    progress.addEventListener('pointerdown',function(){seekFocus=true;});
    progress.addEventListener('change',function(){seekFocus=false;seek(progress.value);});
    progress.addEventListener('pointerup',function(){seekFocus=false;});
    progress.addEventListener('pointercancel',function(){seekFocus=false;});
    progress.addEventListener('blur',function(){seekFocus=false;});
    progress.addEventListener('input',function(){seek(progress.value);});
    progress.addEventListener('keydown',function(event){
      if(event.altKey || event.ctrlKey || event.metaKey)return;
      var target;
      var step=event.shiftKey?5:1, page=Math.max(3,d.duration*.1);
      switch(event.key){
        case 'ArrowRight':case 'ArrowUp':target=t+step;break;
        case 'ArrowLeft':case 'ArrowDown':target=t-step;break;
        case 'PageUp':target=t+page;break;
        case 'PageDown':target=t-page;break;
        case 'Home':target=0;break;
        case 'End':target=d.duration;break;
        default:return;
      }
      event.preventDefault();seekFocus=false;seek(target);
    });
    document.addEventListener('visibilitychange',onHide);
    if(reduced && reduced.addEventListener)reduced.addEventListener('change',onMotionPref);
    audio.addEventListener('loadedmetadata',onMetadata);
    audio.addEventListener('error',onAudioError);
    photo.addEventListener('load',paint);
    function onPhotoError(){
      if(!chosenPhoto || !photo.complete || photo.naturalWidth>0)return;
      if(photo.currentSrc&&photo.currentSrc!==photo.src)return;
      failedPhotos.add(chosenPhoto);paint();
    }
    photo.addEventListener('error',onPhotoError);
    panel.dataset.transcript=String(transcriptOpen);
    textToggle.setAttribute('aria-pressed',String(transcriptOpen));
    applyStyle();
    updateArt();
    backdrop.update();
    stickers.update();
    readFiles();
    buildCues();
    paint();
    return {play:play,pause:pause,seek:seek,update:update,destroy:destroy,getState:function(){return {time:t,duration:d.duration,playing:playing,sceneIndex:shotAt(d,t),muted:muted,staticTranscript:transcriptOpen};}};
  }
  var api={mount:mount,demo:DEMO,normalize:normalize,shotAt:shotAt,timecode:timecode};
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.LoveTerminalFilm=api;
})(typeof window!=='undefined'?window:globalThis);
