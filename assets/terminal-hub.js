(function () {
  'use strict';
  const el=id=>document.getElementById(id);
  const D=window.LoveTerminalDelivery;
  const storyModel=window.LoveGiftStoryData;
  const vault=window.LoveGiftVault;
  if(D.isOldLink(location.hash)){location.replace(new URL('./classic.html'+location.hash,location.href));return;}
  const poster=el('th-cover'),room=el('th-workroom'),editor=el('th-editor'),filmBox=el('th-film');
  const notice=el('th-message'),mode=el('th-workmode');
  const query=new URL(location.href).searchParams;
  const viewId=query.get('gift');
  const demoKey=query.get('demo')||query.get('p')||'terminal';
  const studioKey=query.get('p');
  const presets=window.LoveGiftPresets,catalog=window.LoveGiftCatalog;
  const modelKey=query.get('model'),trackKey=query.get('track'),loopKey=query.get('modelLoop'),modelStyleKey=query.get('modelStyle'),accentKey=query.get('accent'),modelAccentKey=query.get('modelAccent');
  const validModel=!!catalog?.motifs.includes(modelKey);
  const validTrack=typeof catalog?.trackPath(trackKey)==='string';
  const remix=query.get('remix')==='1'?catalog?.seed(presets):null;
  const autoStudio=query.get('studio')==='1';
  const projectRequested=autoStudio&&query.has('project');
  const projectId=projectRequested?query.get('project'):null;
  let namedMeta=null, namedSave=null;
  const namedPanel=el('th-project-panel');
  const projectAction=el('th-project-list');
  const storyEntry=autoStudio&&query.get('story')==='1'&&!!storyModel;
  const storyDemo=!autoStudio&&query.get('demo')==='two-sides'&&!!storyModel;
  const photoEntry=autoStudio&&query.get('photos')==='1';
  const quickEntry=autoStudio&&query.get('quick')==='1';
  const quickPanel=el('th-quick'), quickForm=el('th-quick-form');
  const mobileEditor=el('th-mobile-edit'), mobileFilm=el('th-mobile-film');
  let savedDraft=false, quickBusy=false, editorScroll=0;
  const blankEntry=autoStudio&&query.get('start')==='blank'&&!studioKey&&!query.has('demo')&&!remix;
  let freshPhotoDraft=blankEntry&&photoEntry;
  const variantApi=window.LoveGiftVariant;
  const variantPreset=autoStudio?studioKey:query.get('demo');
  const variant=variantPreset&&presets?.list?.some(row=>row.id===variantPreset)?variantApi?.parse(query.get('variant')):null;
  const isFileless=location.hash.startsWith('#film=');
  const isReceiver=viewId!==null||isFileless;
  const previousExample={
    recipient:'',signature:'',duration:38,accent:'#f7be9d',track:'terminal',trackStart:0,
    scenes:[
      {title:'Инициализация',start:0,lines:['const письмо = create();','// Пробую сказать это иначе.','open(письмо);']},
      {title:'Сигнал',start:8,lines:['let вечер = "самый обычный";','if (рядом(ты)) {','  вечер = "тот, который я запомню";','}']},
      {title:'То, что остаётся',start:17,lines:['const момент = вспомнить("как мы не хотели прощаться");','письмо.keep(момент);','// У некоторых минут нет конца.']},
      {title:'Если бы ты знала…',start:26,lines:['// Остальное не поместилось в код.','Мне с тобой спокойно.','Я хочу ещё много таких вечеров.','return "с тобой";']}
    ]
  };
  const evening=query.get('demo')==='evening'?window.LoveGiftExample:null;
  const moments=window.LoveGiftMoments;
  const featuredMoment=moments?.fromDemo(query.get('demo'));
  const featuredArt=featuredMoment?moments.photo(featuredMoment):'';
  const eveningArt=evening?.photo(query.get('art'));
  const presetMeta=storyDemo?{title:'То, чего ты не знала',description:'Одно воспоминание с двух сторон и два конверта в финале.'}:evening?{title:evening.title,description:'Четыре сцены, музыка и один вечер, который хочется запомнить.'}
    :featuredMoment?{title:featuredMoment.title,description:featuredMoment.note}:presets?.list?.find(item=>item.id===demoKey);
  function compose(key){if(key==='evening'&&evening)return evening.data();const moment=moments?.fromDemo(key);if(moment)return moments.data(moment);return presets?.compose({preset:key,language:'ru'})||copy(previousExample);}
  const example=storyDemo?window.LoveTerminalStudio.normalize(storyModel.starter()):!autoStudio&&variant?variantApi.apply(compose(demoKey),variant):compose(demoKey);
  const draftKey=projectRequested?null:storyEntry?'love.terminal.story.v1':'love.terminal.draft.v1';
  function applyEntryPicks(value){
    if(validModel){
      value.motif=modelKey;
      if(catalog.modelStyles?.includes(modelStyleKey))value.modelStyle=modelStyleKey;
      if(catalog.loops.includes(loopKey))value.modelLoop=loopKey;
      if(/^#[a-f\d]{6}$/i.test(accentKey||''))value.accent=accentKey;
      if(/^#[a-f\d]{6}$/i.test(modelAccentKey||''))value.modelAccent=modelAccentKey;
    }
    if(validTrack){value.track=trackKey;value.trackStart=0;delete value.trackEnd;}
    return value;
  }
  function startingDraft(){
    if(storyEntry)return window.LoveTerminalStudio.normalize(storyModel.starter());
    if(blankEntry)return window.LoveTerminalStudio.normalize(applyEntryPicks({
      duration:12, scenes:[{title:'',lines:[''],start:0}], language:'ru',
      track:'none', edition:photoEntry?'polaroid':'novel', motion:'reveal', motif:'letter'
    }));
    if(variant)return variantApi.apply(compose(variantPreset),variant);
    const explicit=studioKey||query.has('demo')||remix;
    const value=remix?.data||compose(studioKey||(query.has('demo')?demoKey:'everyday'));
    if(!explicit&&!value.edition){
      value.edition='novel'; value.motion='reveal';
    }
    return applyEntryPicks(value);
  }
  let enabled=false,controller=null,studio=null,draft=startingDraft(),received=null,modeName='cover';
  let localPreview=null, previewReturn=null, revision=0, applyingProject=false;
  const files={audio:null,photo:null,voice:null,voice2:null,voice3:null},urls={audio:'',photo:'',voice:'',voice2:'',voice3:''};
  const activeTasks={audio:0,photo:0,voice:0,voice2:0,voice3:0},mediaInfo={audio:null,voice:null,voice2:null,voice3:null,photo:null};
  const momentFiles=Array(5).fill(null),momentUrls=Array(5).fill(''),momentJobs=Array(5).fill(0);
  let activeIntro=null,mediaPending=0,videoDelivery=null;
  function touchDraft(){
    revision++;
    videoDelivery?.invalidate();
    return revision;
  }
  function showIntro(data){
    const slot=el('th-opening'),def=window.LoveGiftIntro;
    if(activeIntro){activeIntro.destroy();activeIntro=null;}
    if(!slot||!def||!data?.intro||data.intro.kind==='none')return;
    const previous=document.activeElement;
    const regions=['th-header','th-preview-bar','th-main','th-footer'].map(el).filter(Boolean);
    regions.forEach(node=>node.inert=true);
    activeIntro=def.mount(slot,{intro:data.intro,recipient:data.recipient,onComplete(){
      activeIntro?.destroy();activeIntro=null;regions.forEach(node=>node.inert=false);
      const target=previous?.isConnected&&previous!==document.body&&!isReceiver&&!localPreview?previous:el('th-play');
      target?.focus({preventScroll:true});
    }});
  }
  function copy(x){return JSON.parse(JSON.stringify(x));}
  function alertAt(node,message){
    node.textContent=message||'';node.hidden=!message;
  }
  function showRoom(label){
    poster.hidden=true;room.hidden=false;mode.textContent=label;window.scrollTo(0,0);
  }
  function builtIn(data){return D.trackPath(data.track||'terminal');}
  function options(data,extra){
    return {data,audioUrl:extra.audioUrl??builtIn(data),photoUrl:extra.photoUrl||'',momentUrls:extra.momentUrls||[],voiceUrl:extra.voiceUrl||'',onEdit:extra.onEdit,onPlaybackError:message=>alertAt(el('th-playback'),message||'Не удалось воспроизвести звук. Показ без звука доступен.')};
  }
  function newFilm(data,extra){
    controller?.destroy();filmBox.replaceChildren();alertAt(el('th-playback'),'');
    room.classList?.remove('gs-story-enabled');
    controller=window.LoveTerminalFilm.mount(filmBox,options(data,extra)); return controller;
  }
  function openFilm(){
    if(isReceiver && !received)return;
    modeName=localPreview?'preview-film':'film';editor.hidden=true;room.classList?.remove('th-authoring');videoDelivery?.pause();showRoom(isReceiver||localPreview?'ЛИЧНЫЙ ПОКАЗ':(presetMeta?.title||'ДЕМО').toLocaleUpperCase('ru'));
    const movie=localPreview?.movie||(isReceiver?received:{data:example,momentUrls:[featuredArt||eveningArt].filter(Boolean)});
    if(movie.data.story && window.LoveGiftStory){
      openStory(movie);
      return;
    }
    newFilm(movie.data,movie).play();
    filmBox.focus({preventScroll:true});
  }
  function openStory(movie, chapter){
    controller?.destroy();
    alertAt(el('th-playback'),'');
    room.classList.add('gs-story-enabled');
    const shared=isReceiver&&D.validId(viewId);
    const extra=shared?{
      readStory:async()=>(await transmit(endpoint+'/'+viewId)).data.story,
      onReply:async (text,file,chapter)=>{
        const form=new FormData();
        form.set('text',text);
        form.set('chapter',String(chapter));
        if(file)form.set('attachment',file);
        await transmit(endpoint+'/'+viewId+'/reply',{method:'POST',body:form});
      },
      bookmark:'love.terminal.read.'+viewId
    }:{};
    controller=window.LoveGiftStory.mount(filmBox,{...movie,...extra,startChapter:chapter});
    if(storyDemo){
      const nav=document.createElement('div'),edit=document.createElement('a');
      nav.className='gs-demo-actions';
      edit.className='th-nav';edit.href='./terminal.html?studio=1&story=1';
      edit.textContent='Собрать свою историю';
      nav.append(edit);filmBox.append(nav);
    }
  }
  function persistentRevocations(){
    try {const value=JSON.parse(localStorage.getItem('love.terminal.publications.v1')||'{}');return value && typeof value==='object' && !Array.isArray(value)?value:{};}catch{return {};}
  }
  function saveRevocations(items){
    try{localStorage.setItem('love.terminal.publications.v1',JSON.stringify(items));}catch{}
  }
  function returnCover(){
    studio?.stopMusicPreview?.();controller?.pause();videoDelivery?.pause();modeName=localPreview?'preview-cover':'cover';room.classList?.remove('th-authoring');room.hidden=true;poster.hidden=false;
    window.scrollTo(0,0);el('th-play').focus({preventScroll:true});
  }
  function mobileView(view,{focus=false,restore=true}={}){
    if(!room.dataset||!mobileEditor||!mobileFilm||modeName!=='studio')return;
    const before=room.dataset.mobileView;
    room.dataset.mobileView=view;
    mobileEditor.setAttribute('aria-pressed',String(view==='editor'));
    mobileFilm.setAttribute('aria-pressed',String(view==='film'));
    if(before===view||!window.matchMedia?.('(max-width: 1079px)').matches)return;
    if(view==='film'){
      editorScroll=window.scrollY;
      window.scrollTo(0,0);
      if(focus)filmBox.focus({preventScroll:true});
    }else{
      controller?.pause();
      if(focus)mobileEditor.focus({preventScroll:true});
      if(restore)window.scrollTo(0,editorScroll);
    }
  }
  function editPaused({sceneIndex=0}={}){
    controller?.pause();editor.hidden=false;mobileView('editor',{restore:false});studio?.focus(sceneIndex);
  }
  function updatePreview(readyData=draft){
    if(modeName!=='studio'||!controller)return;
    controller.update(options(readyData,{audioUrl:urls.audio||builtIn(readyData),photoUrl:urls.photo,momentUrls:[...momentUrls],voiceUrl:urls.voice,onEdit:editPaused}));
  }
  function loadSaved(){
    if(!storyEntry&&(studioKey||query.has('demo')||remix))return;
    try {
      const candidate=window.LoveTerminalStudio.loadDraft?.(draftKey);
      if(candidate&&Array.isArray(candidate.scenes)&&candidate.scenes.length){
        const defaults=blankEntry?compose('everyday'):draft;
        draft=window.LoveTerminalStudio.normalize(applyEntryPicks(Object.assign(copy(defaults),candidate)));
        freshPhotoDraft=false;savedDraft=true;
      }
    } catch{}
  }
  function openStudio(){
    if(isReceiver||localPreview||quickBusy||(projectRequested&&!namedMeta))return;
    if(quickPanel)quickPanel.hidden=true;
    modeName='studio';room.classList?.add('th-authoring');showRoom(remix?'ПОДБОРКА / ГОТОВЫЙ ЧЕРНОВИК':'МОНТАЖНАЯ / ПРЕДПРОСМОТР');editor.hidden=false;editor.dataset&&(editor.dataset.uiLook=draft.look||'amber');
    mobileView('editor',{restore:false});
    newFilm(draft,{audioUrl:urls.audio||builtIn(draft),photoUrl:urls.photo,momentUrls:[...momentUrls],voiceUrl:urls.voice,onEdit:editPaused});
    const fresh=!studio;
    if(fresh)studio=window.LoveTerminalStudio.mount(editor,{
      data:draft,draftKey,startManual:blankEntry||quickEntry||storyEntry||projectRequested,autoPlacePhotos:freshPhotoDraft,
      preset:remix?.preset||studioKey||(query.has('demo')?demoKey:'everyday'),publishEnabled:enabled,publishDays:30,namedProject:projectRequested,
      onChange(data){touchDraft();draft=copy(data);if(editor.dataset)editor.dataset.uiLook=draft.look||'amber';invalidateDeliveryCheck();if(!applyingProject){updatePreview();namedSave?.mark();}},
      onMedia:changeMedia,onMusicAuditionStart:()=>controller?.pause(),onMoment:changeMoment,onMomentBatch:window.LoveGiftPhotoBatch?changeMomentBatch:undefined,onIntroPreview:()=>showIntro(draft),
      onPreview({time=0,sceneIndex}={}){
        if(draft.story){
          startLocalPreview(document.activeElement,time ? sceneIndex : undefined);
          return;
        }
        controller.pause();controller.seek(time);
        if(window.matchMedia?.('(max-width: 1079px)').matches)mobileView('film',{focus:true});
        else (el('th-side-caption')||filmBox).scrollIntoView({block:'start'});
        controller.play();
      },
      onPublish:()=>publish(),onTextLink:()=>offlineLink(draft),onDownload:download,onClose:returnCover,
      onRecipientPreview:startLocalPreview,
      onSaveProject:projectRequested?undefined:saveProject,
      onRestoreProject:projectRequested?undefined:restoreProject,
      onLoadProject:projectRequested?undefined:importProject,
      onExportProject:exportProject,
      onClearProject:projectRequested?undefined:clearProject,
      onCopyProject:vault?.createNamed?copyToNamed:undefined,
      onDeliveryCheck:deliveryCheck
    });
    if(fresh&&namedMeta){
      studio.setMoments?.(momentFiles.map(file=>file?{name:file.name}:null));
      for(const key of Object.keys(files))if(files[key])studio.setMedia(key,mediaInfo[key]);
    }
    studio.setPublishEnabled?.(enabled,enabled?'':'Онлайн-публикация недоступна. Можно скачать файл-подарок.');
    renderPublications();renderDeliveryTools();
  }
  const coverTitle=el('th-title');
  const defaultCover=coverTitle?.innerHTML;
  const coverTag=el('th-codetag'),coverCaption=el('th-poster-label');
  const initialCoverTag=coverTag?.textContent,initialCoverCaption=coverCaption?.textContent;
  function setCover(data){
    if(!coverTitle)return;
    const title=typeof data?.coverTitle==='string'?data.coverTitle.trim().slice(0,72):'';
    if(title)coverTitle.textContent=title;
    else coverTitle.innerHTML=defaultCover;
    const style=window.LoveGiftFilmEditions?.get(data?.edition);
    poster.dataset.edition=style?.id||'terminal';
    if(coverTag)coverTag.textContent=style&&style.id!=='terminal'?style.label:initialCoverTag;
    if(coverCaption)coverCaption.textContent=style&&style.id!=='terminal'?style.tab:initialCoverCaption;
  }
  const previewSharePanel=el('th-preview-share');
  let previewLinkData=null,previewSharing=false;
  let sampleMessages;
  function identifyGift(data){
    if(!sampleMessages){
      const defaults=[previousExample,window.LoveGiftExample?.data(),storyModel?.starter()];
      for(const item of moments?.items||[])defaults.push(moments.draft(item));
      const languages=Object.keys(presets?.languages||{ru:true});
      for(const item of presets?.list||[])for(const language of languages)defaults.push(presets.compose({preset:item.id,language}));
      sampleMessages=new Set(defaults.filter(Boolean).flatMap(D.giftMessages).map(D.messageKey));
    }
    return D.personalDelivery(data,sampleMessages);
  }
  function offlineLink(data){
    const identity=identifyGift(data);
    if(studio?.getDelivery?.().protected)throw new Error('Для отдельного кода нужна опубликованная ссылка.');
    return {kind:'lite',url:D.filelessUrl(data,location.href,window.crypto?.randomUUID?.()),identity};
  }
  function renderPreviewShare(){
    if(!previewSharePanel||!localPreview)return;
    const hasFiles=!!(files.audio||files.photo||files.voice||files.voice2||files.voice3||momentFiles.some(Boolean));
    el('th-preview-hosted').hidden=!enabled;
    el('th-preview-hosted').disabled=previewSharing||typeof previewLinkData?.revoke==='function';
    el('th-preview-lite').disabled=previewSharing||previewLinkData?.kind==='lite'||typeof previewLinkData?.revoke==='function';
    el('th-preview-other').disabled=previewSharing;
    el('th-preview-exit').disabled=previewSharing;
    el('th-preview-revoke').disabled=previewSharing;
    const delivery=studio?.getDelivery?.() || {days:30,protected:false};
    el('th-preview-share-info').textContent=(enabled
      ? 'Срок действия ссылки: '+delivery.days+' дн. Текст'+(hasFiles?' и выбранные файлы загрузятся на сайт':' загрузится на сайт')+'. '
      : 'Публикация на сервере недоступна. Ссылка без загрузки содержит сам текст. ')+(hasFiles?'В ссылке без загрузки фото, свой звук и голос не сохранятся. ':'')+(delivery.protected?'Для открытия потребуется отдельный код.':'Подарок доступен по ссылке.');
    const code=el('th-preview-code');
    if(code){
      code.hidden=!previewLinkData?.accessCode;
      code.textContent=previewLinkData?.accessCode?'Код открытия: '+previewLinkData.accessCode+' · Передай его отдельно.':'';
    }
    const label=el('th-preview-identity');
    if(label)label.textContent=D.deliveryLabel(previewLinkData?.identity);
    el('th-preview-link-result').hidden=!previewLinkData;
    if(previewLinkData){
      el('th-preview-link').value=previewLinkData.url;
      el('th-preview-open').href=previewLinkData.url;
      el('th-preview-revoke').hidden=typeof previewLinkData.revoke!=='function';
    }else{
      el('th-preview-link').value='';
      el('th-preview-open').removeAttribute('href');
    }
  }
  function clearPreviewShare(){
    previewLinkData=null;
    if(!previewSharePanel)return;
    previewSharePanel.hidden=true;
    el('th-preview-send').setAttribute('aria-expanded','false');
    alertAt(el('th-preview-share-status'),'');
  }
  function openPreviewShare(){
    if(!localPreview)return;
    if(!previewSharePanel){exitLocalPreview('share');return;}
    const willOpen=previewSharePanel.hidden;
    previewSharePanel.hidden=!willOpen;
    el('th-preview-send').setAttribute('aria-expanded',String(willOpen));
    renderPreviewShare();
    if(willOpen)el(enabled?'th-preview-hosted':'th-preview-lite').focus({preventScroll:true});
  }
  async function makePreviewLink(kind){
    if(!localPreview||previewSharing||(kind==='hosted'&&!enabled)||typeof previewLinkData?.revoke==='function')return;
    previewSharing=true;renderPreviewShare();
    const status=el('th-preview-share-status');
    alertAt(status,kind==='hosted'?'Публикую отдельную копию подарка…':'');
    try{
      previewLinkData=kind==='hosted'?await publish(localPreview.movie.data):offlineLink(localPreview.movie.data);
      renderPreviewShare();
      el('th-preview-copy').focus({preventScroll:true});
      alertAt(status,kind==='hosted'?'Короткая ссылка готова. Её можно отозвать.':'Ссылка готова. Вложений в ней нет; отозвать её нельзя.');
    }catch(e){alertAt(status,e.message||'Ссылку не удалось создать.');}
    finally{previewSharing=false;renderPreviewShare();}
  }
  function startLocalPreview(returnFocus=document.activeElement, chapter){
    if(isReceiver||localPreview)return;
    clearPreviewShare();previewReturn=returnFocus;
    localPreview={
      movie:{data:copy(draft),audioUrl:urls.audio||builtIn(draft),photoUrl:urls.photo,momentUrls:[...momentUrls],voiceUrl:urls.voice,extraVoiceUrls:[urls.voice2,urls.voice3]},
      labels:['th-kicker','th-intro','th-play-label'].map(id=>[id,el(id).textContent]),
      hidden:['th-header','th-create','th-footer','th-demo-meta'].map(id=>[id,el(id).hidden])
    };
    for(const [id] of localPreview.hidden)el(id).hidden=true;
    el('th-kicker').textContent=draft.recipient?'ДЛЯ '+draft.recipient:'ЛИЧНЫЙ ПОКАЗ';
    el('th-intro').textContent='Тебе оставили короткий фильм. Лучше открыть его со звуком.';
    el('th-play-label').textContent='Смотреть фильм';
    el('th-preview-bar').hidden=false;
    document.body.classList.add('th-receiver','th-local-preview');
    editor.hidden=true;
    setCover(localPreview.movie.data);
    if(localPreview.movie.data.story&&window.LoveGiftStory){
      modeName='preview-film';room.classList?.remove('th-authoring');showRoom('ЛИЧНЫЙ ПОКАЗ');
      openStory(localPreview.movie,chapter);
    }else{
      returnCover();showIntro(localPreview.movie.data);
    }
  }
  function exitLocalPreview(destination){
    if(!localPreview||previewSharing)return;
    clearPreviewShare();
    for(const [id,text] of localPreview.labels)el(id).textContent=text;
    for(const [id,wasHidden] of localPreview.hidden)el(id).hidden=wasHidden;
    localPreview=null;el('th-preview-bar').hidden=true;
    document.body.classList.remove('th-receiver','th-local-preview');
    setCover(example);openStudio();
    if(destination==='share')studio?.openDelivery?.();
    else if(previewReturn?.isConnected){previewReturn.scrollIntoView({block:'nearest'});previewReturn.focus({preventScroll:true});}
    previewReturn=null;
  }
  function snapshot(){return {data:copy(draft),audio:files.audio,photo:files.photo,voice:files.voice,...(namedMeta?{delivery:studio?.getDelivery?.()}:{}),...(files.voice2?{voice2:files.voice2}:{}),...(files.voice3?{voice3:files.voice3}:{}),moments:[...momentFiles]};}
  function projectStatus(state,error){
    const status=el('th-project-state');
    if(!status)return;
    const labels={loading:'Открываю проект…',pending:'Есть новые правки…',saving:'Сохраняю проект…',saved:'Сохранено в этом браузере',error:error?.message||'Не удалось сохранить'};
    status.dataset.state=state;
    status.textContent=labels[state];
    el('th-project-retry').hidden=!(state==='error'&&namedSave&& !['conflict','archived','missing'].includes(error?.code));
    el('th-project-copy').hidden=!(state==='error'&&namedMeta);
  }
  async function bootNamed(){
    namedPanel.hidden=false;
    poster.hidden=true;
    projectStatus('loading');
    try{
      if(!vault?.validProjectId(projectId))throw new Error('Такого проекта в этом браузере нет.');
      const project=await vault.getNamed(projectId);
      if(project.meta.archived)throw new Error('Проект в архиве. Его можно вернуть из списка проектов.');
      const autosave=window.LoveGiftProjectAutosave;
      let localSession;
      try{localSession=window.sessionStorage;}catch{}
      const cached=autosave.recover(projectId,project.meta.revision,localSession);
      if(cached){
        project.data=cached.data;
        project.delivery=cached.delivery;
      }
      await applyProject(project,revision);
      namedMeta=project.meta;
      el('th-project-title').textContent=namedMeta.name;
      freshPhotoDraft=draft.story?.format==='album';
      openStudio();
      studio.setDelivery?.(project.delivery);
      namedSave=autosave.create({id:projectId,revision:namedMeta.revision,store:vault,storage:localSession,snapshot,status:projectStatus});
      projectStatus('saved');
      if(cached)namedSave.mark();
    }catch(error){projectStatus('error',error);}
  }
  async function copyToNamed(){
    if(mediaPending)throw new Error('Дождись проверки вложений.');
    const source=snapshot();
    source.delivery=studio?.getDelivery?.();
    const name=namedMeta?'Копия · '+namedMeta.name:(draft.coverTitle||draft.scenes[0]?.title||'Черновик');
    const copy=await requireVault().createNamed(source,name);
    const destination=new URL('./terminal.html',location.href);
    destination.searchParams.set('studio','1');
    destination.searchParams.set('project',copy.id);
    location.assign(destination.href);
  }
  if(projectRequested){
    el('th-project-retry')?.addEventListener('click',()=>{void namedSave?.retry().catch(()=>{});});
    el('th-project-copy')?.addEventListener('click',async event=>{
      const control=event.currentTarget;
      if(control.disabled)return;
      control.disabled=true;
      try{await copyToNamed();}
      catch(error){projectStatus('error',error);}
      finally{control.disabled=false;}
    });
    projectAction?.addEventListener('click',async event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!namedSave)return;
      event.preventDefault();
      if(mediaPending){projectStatus('error',new Error('Дождись проверки вложений.'));return;}
      try{await namedSave.flush();}
      catch{return;}
      location.assign(projectAction.href);
    });
    const flush=()=>{void namedSave?.flush().catch(()=>{});};
    window.addEventListener('pagehide',flush);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
  }
  function requireVault(){if(!vault)throw new Error('Проекты пока недоступны. Обнови страницу и попробуй ещё раз.');return vault;}
  async function saveProject(){await requireVault().save(snapshot());return 'Черновик и выбранные файлы сохранены только в этом браузере.';}
  async function clearProject(){await requireVault().clear();return 'Сохранённая копия удалена. Открытый черновик остался.';}
  async function restoreProject(){
    const at=revision,stored=await requireVault().load();
    if(!stored)throw new Error('Сохранённой копии ещё нет. Сначала нажми «Сохранить черновик целиком».');
    await applyProject(stored,at);
    return 'Восстановлена сохранённая копия с вложениями.';
  }
  async function importProject(file){
    const at=revision,stored=await requireVault().decode(file);await applyProject(stored,at);
    return 'Проект открыт. Если он понадобится после перезагрузки, сохрани его в браузере.';
  }
  async function exportProject(){
    const blob=await requireVault().encode(snapshot());
    downloadBlob(blob,(namedMeta?.name?.replace(/[\\/:*?"<>|]+/g,'-')||'Если-бы-ты-знала')+'.gift.json');
    return 'Файл проекта скачан. Он содержит текст и вложения, не пересылай его вместо подарка.';
  }
  async function prepareMedia(kind,file){
    mediaPending++;
    try{return await prepareMediaFile(kind,file);}
    finally{mediaPending--;}
  }
  async function prepareMediaFile(kind,file){
    if(!file)return {file:null,url:'',summary:{}};
    if(kind==='moment'&&window.LoveGiftPhotoPrepare)file=await window.LoveGiftPhotoPrepare.prepare(file);
    D.checkFile(kind,file);
    const url=URL.createObjectURL(file);
    try {
      const sound=kind==='audio'||kind.startsWith('voice');
      const duration=sound?await metadata(url,/\.webm$/i.test(file.name)):await imageMetadata(url);
      const summary={name:file.name,duration:sound?duration:undefined};
      if(kind.startsWith('voice')&&duration>90)throw new Error('Выбери голосовую запись длиной до 90 секунд.');
      if(kind==='audio' && duration>900)throw new Error('Выбери аудиофайл длиной до 15 минут.');
      if(kind==='audio' && duration<=150)summary.peaks=await peaks(file).catch(()=>null);
      return {file,url,summary};
    }catch(error){URL.revokeObjectURL(url);throw error;}
  }
  async function applyProject(stored,at){
    if(at!==revision||localPreview)throw new Error('Черновик изменился. Повтори восстановление, если хочешь заменить его.');
    const kinds=stored.voice2||stored.voice3||files.voice2||files.voice3?Object.keys(files):['audio','photo','voice'];
    const results=await Promise.allSettled([
      ...kinds.map(kind=>prepareMedia(kind,stored[kind])),
      ...momentFiles.map((_,i)=>prepareMedia('moment',stored.moments?.[i]))
    ]);
    const issue=results.find(result=>result.status==='rejected');
    const previous=at!==revision||isReceiver||localPreview;
    if(issue||previous){
      for(const item of results)if(item.status==='fulfilled'&&item.value.url)URL.revokeObjectURL(item.value.url);
      if(issue)throw issue.reason;
      throw new Error('Черновик изменился. Повтори восстановление, если хочешь заменить его.');
    }
    touchDraft();applyingProject=true;
    const old=[...kinds.map(kind=>urls[kind]),...momentUrls];
    try{
      draft=window.LoveTerminalStudio.normalize(stored.data);
      for(let i=0;i<kinds.length;i++){
        const kind=kinds[i],entry=results[i].value;
        files[kind]=entry.file;urls[kind]=entry.url;mediaInfo[kind]=entry.summary;
        activeTasks[kind]++;
      }
      for(let i=0;i<5;i++){const row=results[i+kinds.length].value;momentFiles[i]=row.file;momentUrls[i]=row.url;momentJobs[i]++;}
      studio?.setData(draft);
      studio?.setMoments?.(momentFiles.map(file=>file?{name:file.name}:null));
      for(let i=0;i<kinds.length;i++)studio?.setMedia(kinds[i],results[i].value.summary);
      if(studio)draft=studio.getData();
      if(editor.dataset)editor.dataset.uiLook=draft.look||'amber';
      if(draftKey)try {localStorage.setItem(draftKey,JSON.stringify(draft));}catch{}
    }finally{applyingProject=false;}
    invalidateDeliveryCheck();updatePreview();
    for(const url of old)if(url)URL.revokeObjectURL(url);
  }
  function openQuickGift(){
    if(!quickPanel||!quickForm)return;
    room.hidden=true;
    quickPanel.hidden=false;
    el('th-quick-existing').hidden=!savedDraft;
    quickForm.elements.namedItem('recipient').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  quickForm?.addEventListener('submit',async event=>{
    event.preventDefault();
    const elements=quickForm.elements;
    const recipient=elements.namedItem('recipient').value.trim();
    const line=elements.namedItem('line').value.replace(/\s*\n\s*/g,' ').trim();
    const moments=Array.from(elements.namedItem('photos').files);
    const submit=quickForm.querySelector('[type="submit"]');
    if(submit.disabled)return;
    const status=el('th-quick-status');
    if(!recipient||!line||moments.length>3){
      alertAt(status,moments.length>3?'Выбери до трёх фото.':'Добавь имя и хотя бы одну фразу.');
      return;
    }
    submit.disabled=true;quickBusy=true;
    quickForm.setAttribute('aria-busy','true');
    alertAt(status,'Собираю подарок…');
    const scenes=Array.from({length:Math.max(1,moments.length)},(_,i)=>({
      title:i===moments.length-1||!moments.length?'Для тебя':'Воспоминание',
      lines:[i===Math.max(0,moments.length-1)?line:''],
      start:i*6,
      ...(moments.length?{photoSlot:i+1}:{})
    }));
    const data={recipient,scenes,duration:scenes.length*6,track:'quiet',edition:moments.length?'polaroid':'novel',
      look:moments.length?'midnight':'paper',motion:'reveal',motif:'stars',language:'ru'};
    try{
      await applyProject({data,moments},revision);
      const url=new URL(location.href);
      url.searchParams.delete('quick');
      url.searchParams.set('start','blank');
      try{window.history.replaceState(null,'',url);}catch{}
      alertAt(status,'');
      quickForm.reset();quickPanel.hidden=true;room.hidden=false;
      startLocalPreview(editor.querySelector('[data-td="headline"]'));
    }catch(error){
      alertAt(status,error?.message||'Не удалось собрать подарок. Проверь фотографии и попробуй снова.');
    }finally{
      submit.disabled=false;quickBusy=false;
      quickForm.removeAttribute('aria-busy');
    }
  });
  async function changeMedia({kind,file}) {
    if(!Object.hasOwn(files,kind))return;
    touchDraft();
    const stamp=++activeTasks[kind],prepared=await prepareMedia(kind,file);
    if(stamp!==activeTasks[kind]){if(prepared.url)URL.revokeObjectURL(prepared.url);return;}
    touchDraft();
    const old=urls[kind];files[kind]=prepared.file;urls[kind]=prepared.url;mediaInfo[kind]=prepared.summary;
    invalidateDeliveryCheck();updatePreview();
    if(old)URL.revokeObjectURL(old);
    namedSave?.mark(true);
    return file?prepared.summary:null;
  }
  async function changeMoment({index,file}){
    if(!Number.isInteger(index)||index<0||index>4)throw new Error('Неверная позиция кадра.');
    touchDraft();
    const job=++momentJobs[index],prepared=await prepareMedia('moment',file);
    if(job!==momentJobs[index]){if(prepared.url)URL.revokeObjectURL(prepared.url);return;}
    touchDraft();
    const old=momentUrls[index];momentFiles[index]=prepared.file;momentUrls[index]=prepared.url;
    invalidateDeliveryCheck();updatePreview();if(old)URL.revokeObjectURL(old);namedSave?.mark(true);return file?prepared.summary:null;
  }
  async function changeMomentBatch({files,assignments,sceneCount}){
    const batch=window.LoveGiftPhotoBatch;
    if(!batch||modeName!=='studio'||localPreview||mediaPending||sceneCount!==assignments?.length||sceneCount!==draft.scenes.length)
      throw new Error('Подожди, пока студия закончит проверку файлов, и попробуй ещё раз.');
    const before=draft.scenes.map(scene=>scene.photoSlot||0);
    if(before.some((slot,i)=>slot!==assignments[i]))throw new Error('Сцены изменились. Выбери фото ещё раз.');
    const plan=batch.plan({files,assignments,occupied:momentFiles});
    const at=touchDraft();
    let staged;
    mediaPending++;
    try{
      staged=await batch.stage(files,plan.slots,async file=>{
        if(!window.LoveGiftPhotoPrepare){
          D.checkFile('moment',file);
          await batch.checkSignature(file);
        }
        return prepareMediaFile('moment',file);
      },url=>URL.revokeObjectURL(url));
    }finally{mediaPending--;}
    if(revision!==at||modeName!=='studio'||localPreview){
      for(const row of staged)if(row.url)URL.revokeObjectURL(row.url);
      throw new Error('Черновик изменился. Выбери фото ещё раз.');
    }
    for(const row of staged){
      momentFiles[row.index]=row.file;momentUrls[row.index]=row.url;momentJobs[row.index]++;
    }
    if(staged.length)namedSave?.mark(true);
    const idle=staged.length-plan.assigned;
    return {
      moments:momentFiles.map(file=>file?{name:file.name}:null),assignments:plan.assignments,
      message:'Добавлено: '+staged.length+'. По сценам: '+plan.assigned+'.'
        +(idle?' Без сцены: '+idle+'. Можно расставить вручную.':'')
        +(plan.skipped?' Не поместилось: '+plan.skipped+'.':'')
    };
  }
  function metadata(url, seekEnd=false) {
    return new Promise((resolve,reject)=>{
      const audio=document.createElement('audio');audio.preload='metadata';let done=false;
      const timer=setTimeout(()=>finish(new Error('Не удалось проверить длительность трека.')),8000);
      function finish(error) {if(done)return;done=true;clearTimeout(timer);const d=audio.duration;audio.removeAttribute('src');if(error)reject(error);else resolve(d);}
      const readable=()=>Number.isFinite(audio.duration)&&audio.duration>0;
      audio.addEventListener('loadedmetadata',()=>{
        if(readable()){finish();return;}
        if(seekEnd){
          audio.addEventListener('durationchange',()=>{if(readable())finish();});
          audio.currentTime=1e8;
        }else finish(new Error('Не удалось прочитать длительность.'));
      },{once:true});
      audio.addEventListener('error',()=>finish(new Error('Браузер не смог прочитать этот звук. Попробуй MP3.')),{once:true});
      audio.src=url;
    });
  }
  function imageMetadata(url){
    return new Promise((resolve,reject)=>{
      const pic=new Image();
      const timer=setTimeout(()=>finish(new Error('Не удалось проверить фотографию.')),8000);
      function finish(error){
        clearTimeout(timer);pic.onload=pic.onerror=null;
        if(error)reject(error);else resolve();
      }
      pic.onload=()=>finish(pic.naturalWidth*pic.naturalHeight<=25e6?null:new Error('Фото слишком большое по разрешению.'));
      pic.onerror=()=>finish(new Error('Не удалось открыть фотографию.'));
      pic.src=url;
    });
  }
  async function peaks(file) {
    // Bounded decode prevents highly compressed, very long songs from stalling the editor.
    if(file.size>8*1024*1024)return null;
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return null;
    const context=new Context();
    try{
      const decoded=await context.decodeAudioData(await file.arrayBuffer());
      const samples=decoded.getChannelData(0),count=66;
      const bands=Array.from({length:count},(_,i)=>{
        const start=Math.floor(samples.length*i/count),end=Math.floor(samples.length*(i+1)/count),step=Math.max(1,Math.floor((end-start)/512));let p=0;
        for(let j=start;j<end;j+=step)p=Math.max(p,Math.abs(samples[j]));return p;
      });
      const m=Math.max(...bands,.1);return bands.map(x=>x/m);
    }finally{await context.close().catch(()=>{});}
  }
  const endpoint='./api/terminal/gifts';
  async function transmit(url,opt={}) {
    const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...opt});
    if(response.ok)return response.status===204?null:response.json();
    let reason='';
    try{reason=(await response.json()).error;}catch{}
    const specific={envelope_after_expiry:'Конверт открывается после окончания ссылки. Выбери больший срок или измени дату.',invalid_code:'Код не подошёл. Проверь раскладку и регистр.',already_replied:'Ответ на этот подарок уже отправлен.',no_reply:'Ответа пока нет.',code_required:'Для открытия нужен отдельный код.'};
    const errors={400:'Проверь порядок сцен и границы отрывка.',404:'Подарок недоступен: ссылка могла истечь или быть отозвана.',410:'Срок действия этого подарка истёк.',413:'Файлы превышают допустимый размер.',415:'Сервер не смог подтвердить формат файла.',429:'Слишком много публикаций. Попробуй позже.',503:'Онлайн-публикация сейчас недоступна.'};
    const error=new Error(specific[reason]||errors[response.status]||'Не удалось выполнить запрос. Попробуй ещё раз.');
    error.code=reason;error.status=response.status;
    throw error;
  }
  async function revoke(id,token) {
    await transmit(endpoint+'/'+encodeURIComponent(id),{method:'DELETE',headers:{Authorization:'Bearer '+token}});
    const items=persistentRevocations();delete items[id];saveRevocations(items);renderPublications();
  }
  async function publish(data=copy(draft)) {
    const identity=identifyGift(data);
    if(!enabled)throw new Error('Онлайн-публикация сейчас недоступна.');
    const story=data.story;
    const card={subtitle:story?.cardDate,signature:data.signature};
    const delivery=story?studio?.getDelivery?.():null;
    const result=await transmit(endpoint,{method:'POST',body:D.formFor(data,files.audio,files.photo,momentFiles,files.voice,delivery,[files.voice2,files.voice3])});
    const href=D.giftUrl(result.id,location.href);
    const items=persistentRevocations();
    if(typeof result.revokeToken==='string'){
      items[result.id]={token:result.revokeToken,expiresAt:result.expiresAt,accessCode:result.accessCode,replies:story?.replies,card,identity,...(namedMeta?{projectId:namedMeta.id}:{})};saveRevocations(items);renderPublications(true);
    }
    return {url:href,identity,expiresAt:result.expiresAt,accessCode:result.accessCode,revoke:()=>revoke(result.id,result.revokeToken)};
  }
  function renderPublications(reveal=false) {
    document.getElementById('th-saved-links')?.remove();
    const items=Object.entries(persistentRevocations()).filter(([id,item])=>D.validId(id)&&item&&typeof item.token==='string'&&(!namedMeta||item.projectId===namedMeta.id));
    if(!items.length)return;
    const box=document.createElement('details');box.id='th-saved-links';box.open=reveal;
    const title=document.createElement('summary');title.textContent='Опубликованные ссылки и QR-открытки';box.append(title);
    const hint=document.createElement('p');hint.textContent='QR ведёт к тому же подарку и действует, пока работает опубликованная ссылка. Открой скачанный SVG в браузере и распечатай.';box.append(hint);
    for (const [id,item] of items.reverse().slice(0,20)) {
      const p=document.createElement('p'),a=document.createElement('a'),button=document.createElement('button');
      a.href=D.giftUrl(id,location.href);a.textContent='Открыть подарок';a.target='_blank';a.rel='noopener';
      button.type='button';button.className='th-nav';button.textContent='Отозвать ссылку';
      button.addEventListener('click',async()=>{button.disabled=true;try{await revoke(id,item.token);}catch(e){button.disabled=false;button.textContent=e.message;}});
      const qr=document.createElement('button');qr.type='button';qr.className='th-nav';qr.textContent='Открытка с QR';
      qr.addEventListener('click',()=>{try{
        const url=new URL('./',location.href);url.searchParams.set('gift',id);
        downloadBlob(new Blob([window.LoveGiftQR.card(url.href,item.card)],{type:'image/svg+xml'}),'Если-бы-ты-знала-открытка.svg');
      }catch(e){qr.textContent=e.message;}});
      const label=document.createElement('strong');
      label.textContent=(D.deliveryLabel(item.identity)||'Ранее опубликованный подарок')+' · '+id.slice(-6);
      p.append(label,document.createElement('br'),a,' ',qr,' ',button);
      if(item.accessCode){
        const code=document.createElement('span');
        code.textContent=' Код открытия: '+item.accessCode;
        p.append(code);
      }
      box.append(p);
      if(item.replies)box.append(replyPanel(id,item.token));
    }
    editor.append(box);
  }
  function replyPanel(id,token){
    const area=document.createElement('div'),check=document.createElement('button');
    area.className='th-reply-panel';check.className='th-nav';check.type='button';check.textContent='Проверить ответ';
    const result=document.createElement('div');
    result.setAttribute('role','status');
    const headers={Authorization:'Bearer '+token};
    check.addEventListener('click',async()=>{
      check.disabled=true;
      const prior=result.querySelector('a[data-local-file]');
      if(prior)URL.revokeObjectURL(prior.href);
      result.textContent='Проверяю…';
      try{
        const address=endpoint+'/'+id+'/reply';
        const reply=await transmit(address,{headers});
        result.replaceChildren();
        if(reply.chapterTitle){
          const title=document.createElement('strong');title.textContent=reply.chapterTitle;result.append(title);
        }
        if(reply.original){
          const original=document.createElement('blockquote');
          original.textContent=reply.original;
          result.append(original);
        }
        const copy=document.createElement('p');
        copy.textContent=reply.text||'Ответ с вложением';
        copy.style.whiteSpace='pre-wrap';result.append(copy);
        if(reply.attachment){
          const file=await fetch(address+'-media',{headers,cache:'no-store'});
          if(!file.ok)throw new Error('Вложение не удалось открыть.');
          if(!result.isConnected)return;
          const media=await file.blob();
          const name={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','audio/mp4':'m4a','audio/webm':'webm','audio/mpeg':'mp3','audio/wav':'wav','audio/ogg':'ogg'}[media.type];
          if(!name)throw new Error('Формат вложения не распознан.');
          const download=document.createElement('a');
          download.dataset.localFile='';download.className='th-nav';
          download.href=URL.createObjectURL(media);
          download.download='Ответ-на-подарок.'+name;
          download.textContent='Скачать вложение';
          result.append(download);
        }
      }catch(error){result.textContent=error.message;}
      finally{check.disabled=false;}
    });
    area.append(check,result);
    return area;
  }
  function invalidateDeliveryCheck(){
    const result=el('th-check-result');if(!result||result.hidden)return;
    const fields=checkDelivery();fillDeliveryCheck(result,fields);
  }
  function checkDelivery(){
    return window.LoveGiftPreflight?.inspect({data:draft,files,momentFiles,voiceDuration:mediaInfo.voice?.duration,online:enabled});
  }
  function fillDeliveryCheck(result,fields){
    if(!fields)return;
    result.hidden=false;result.replaceChildren();
    const title=document.createElement('p');title.textContent=fields.title;result.append(title);
    const list=document.createElement('ul');
    for(const row of fields.details){const item=document.createElement('li');item.textContent=row;list.append(item);}
    result.append(list);
    if(fields.warnings.length){
      const box=document.createElement('ul');box.className='th-check-warnings';
      for(const warning of fields.warnings){const item=document.createElement('li');item.textContent=warning;box.append(item);}
      result.append(box);
    }
  }
  function deliveryCheck(){
    const panel=el('th-check-result');if(!panel)return;
    const box=el('th-check-tools');if(box)box.hidden=false;
    fillDeliveryCheck(panel,checkDelivery());panel.scrollIntoView?.({block:'nearest'});
  }
  function renderCheckPanel(){
    if(el('th-check-tools')||!window.LoveGiftPreflight)return;
    const box=document.createElement('section');box.id='th-check-tools';box.className='th-video-tools';
    const title=document.createElement('h3');title.textContent='Проверка перед отправкой';
    const hint=document.createElement('p');hint.textContent='Проверка черновика ничего не публикует. Она покажет, какие материалы получит зритель.';
    const result=document.createElement('div');result.id='th-check-result';result.hidden=true;result.setAttribute('role','status');
    box.hidden=true;
    box.append(title,hint,result);
    const parent=editor.querySelector?.('[data-pane="share"]')||editor;parent.prepend?.(box);
  }
  function renderDeliveryTools(){
    renderCheckPanel();
    if(el('th-video-tools'))return;
    const engine=window.LoveGiftVideo;
    if(!engine)return;
    const cap=engine.capabilities(),box=document.createElement('section');
    box.id='th-video-tools';box.className='th-video-tools';
    const heading=document.createElement('h3');heading.textContent='Вертикальный MP4';
    const help=document.createElement('p');help.textContent='Упрощённый видеомонтаж. Сюрприз откроется в интерактивном письме по ссылке или в HTML-файле.';
    const idleStatus=cap.supported?'Во время записи оставь эту вкладку открытой.':cap.reason;
    const changedStatus='Черновик изменился. Собери новый MP4.';
    const status=document.createElement('p');status.setAttribute('role','status');status.textContent=idleStatus;
    const start=document.createElement('button');start.type='button';start.className='th-nav';start.textContent='Собрать MP4';start.disabled=!cap.supported;
    const cancel=document.createElement('button');cancel.type='button';cancel.className='th-nav';cancel.textContent='Отменить';cancel.hidden=true;
    const meter=document.createElement('progress');meter.max=100;meter.hidden=true;meter.setAttribute('aria-label','Ход экспорта видео');
    const ready=document.createElement('div');ready.className='th-video-ready';ready.hidden=true;
    const save=document.createElement('a');save.className='th-nav';save.download='Если-бы-ты-знала.mp4';save.textContent='Скачать MP4';
    const preview=document.createElement('details');preview.className='th-mp4-preview';
    const summary=document.createElement('summary');summary.textContent='Посмотреть готовый ролик';
    const clip=document.createElement('video');clip.controls=true;clip.playsInline=true;clip.preload='none';clip.setAttribute('aria-label','Предпросмотр готового MP4');
    preview.append(summary,clip);ready.append(save,preview);
    let job=null,outputUrl='',outputRevision=-1;
    function discardOutput(){
      ready.hidden=true;save.removeAttribute('href');preview.open=false;
      if(!outputUrl)return;
      clip.pause();clip.removeAttribute('src');clip.load();
      URL.revokeObjectURL(outputUrl);outputUrl='';outputRevision=-1;
    }
    videoDelivery={
      pause(){clip.pause();},
      invalidate(){
        const active=job&&!job.signal.aborted;
        if(!active&&!outputUrl)return;
        if(active)job.abort();
        discardOutput();status.textContent=changedStatus;
      }
    };
    window.addEventListener?.('pagehide',()=>{
      job?.abort();discardOutput();status.textContent=idleStatus;
    });
    preview.addEventListener('toggle',()=>{
      if(preview.open&&outputUrl&&outputRevision===revision){if(clip.src!==outputUrl)clip.src=outputUrl;}
      else clip.pause();
    });
    save.addEventListener('click',event=>{
      if(!outputUrl||outputRevision!==revision){event.preventDefault();discardOutput();status.textContent=changedStatus;return;}
      status.textContent='Проверь, сохранил ли браузер файл в загрузках.';
    });
    cancel.addEventListener('click',()=>{
      if(job&&!job.signal.aborted){job.abort();status.textContent='Экспорт отменён.';}
    });
    start.addEventListener('click',async()=>{
      if(job)return;
      if(mediaPending){status.textContent='Дождись проверки выбранных файлов и нажми ещё раз.';return;}
      discardOutput();
      const at=revision,running=new AbortController();job=running;start.disabled=true;cancel.hidden=false;meter.hidden=false;meter.value=0;
      status.textContent='Подготавливаю кадры и звук…';controller?.pause();
      try{
        const blob=await engine.render({data:copy(draft),audioUrl:urls.audio||builtIn(draft),photoUrl:urls.photo,momentUrls:[...momentUrls],voiceUrl:urls.voice,signal:running.signal,onProgress(value){
          if(running.signal.aborted||at!==revision)return;
          meter.value=Math.max(0,Math.min(100,Math.round(value*100)));
          const recording='Запись видео. Оставь вкладку открытой.';
          if(status.textContent!==recording)status.textContent=recording;
        }});
        if(running.signal.aborted||at!==revision)return;
        if(!/^video\/mp4(?:;|$)/i.test(blob.type))throw new Error('Браузер не создал MP4.');
        outputUrl=URL.createObjectURL(blob);outputRevision=at;save.href=outputUrl;ready.hidden=false;
        status.textContent='Ролик готов. Теперь нажми «Скачать MP4» или сначала посмотри его.';
      }catch(e){
        if(!running.signal.aborted&&at===revision)
          status.textContent=e?.name==='AbortError'?'Экспорт отменён.':(e?.message||'Не удалось собрать MP4.');
      }finally{job=null;cancel.hidden=true;start.disabled=!cap.supported;meter.hidden=true;}
    });
    const posterBtn=document.createElement('button');posterBtn.className='th-nav';posterBtn.type='button';posterBtn.textContent='Скачать обложку JPG';posterBtn.hidden=typeof engine.poster!=='function';
    posterBtn.addEventListener('click',async()=>{
      if(mediaPending){status.textContent='Дождись проверки выбранных файлов и нажми ещё раз.';return;}
      posterBtn.disabled=true;
      try{const result=await engine.poster({data:copy(draft),photoUrl:urls.photo,momentUrls:[...momentUrls],sceneIndex:0});downloadBlob(result,'Если-бы-ты-знала-обложка.jpg');status.textContent='Обложка готова.';}
      catch(error){status.textContent=error?.message||'Обложка не сохранилась.';}finally{posterBtn.disabled=false;}
    });
    box.append(heading,help,start,cancel,posterBtn,meter,status,ready);
    (editor.querySelector?.('[data-pane="share"]')||editor).append(box);
  }
  function asData(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(new Error('Файл не удалось прочитать.'));r.readAsDataURL(blob);});}
  async function asset(path,kind='text'){const r=await fetch(path);if(!r.ok)throw new Error('Не удалось подготовить файл. Обнови страницу и попробуй снова.');return r[kind]();}
  async function download() {
    const data=copy(draft),audio=files.audio,photo=files.photo,voice=files.voice,music=builtIn(data),moments=[...momentFiles];
    if(studio?.getDelivery?.().protected)throw new Error('Для отдельного кода нужна опубликованная ссылка.');
    D.checkOfflineStory(data);
    const fonts=window.LoveGiftLetterCustom?.fonts || {};
    const fontKeys=data.story? [data.letterStyle?.font,...data.scenes.map(scene=>scene.chapter?.style?.font).filter(Boolean),'literata','golos']:[data.letterStyle?.font];
    const selectedFonts=[...new Set(fontKeys)].map(key=>fonts[key]).filter(Boolean);
    const extra=data.story?Promise.all([asset('./assets/gift-story.css'),asset('./assets/gift-story-data.js'),asset('./assets/gift-story.js')]):Promise.resolve(['','','']);
    const fontAssets=Promise.all(selectedFonts.map(async font=>({
      font,url:await asset('./assets/'+font.file,'blob').then(asData),terms:await asset('./assets/'+font.license)
    })));
    const [shell,filmStyle,editionStyle,objectStyle,loopStyle,stickerStyle,introStyle,customStyle,editions,objects,loops,stickers,intro,custom,player,audioUrl,photoUrl,momentData,voiceUrl,extraVoiceUrls,[storyStyle,storyData,storyPlayer],availableFonts]=await Promise.all([
      asset('./assets/terminal-hub.css'),asset('./assets/terminal-film.css'),asset('./assets/gift-film-editions.css'),asset('./assets/gift-objects.css'),asset('./assets/gift-loops.css'),asset('./assets/gift-stickers.css'),asset('./assets/gift-intro.css'),asset('./assets/gift-letter-custom.css'),
      asset('./assets/gift-film-editions.js'),asset('./assets/gift-objects.js'),asset('./assets/gift-loops.js'),asset('./assets/gift-stickers.js'),asset('./assets/gift-intro.js'),asset('./assets/gift-letter-custom.js'),asset('./assets/terminal-film.js'),
      audio?asData(audio):music?asset(music,'blob').then(asData):'',photo?asData(photo):'',Promise.all(moments.map((file,i)=>file&&D.photoSlots(data).has(i+1)?asData(file):'')),voice?asData(voice):'',Promise.all([files.voice2,files.voice3].map((file,i)=>file&&data.story&&data.scenes.some(s=>s.chapter?.voiceSlot===i+2)?asData(file):'')),extra,fontAssets
    ]);
    const portableStyle=availableFonts.reduce((css,{font,url,terms})=>css.replace('./'+font.file,url)+'\n/*\n'+terms.replaceAll('*/','* /')+'\n*/',customStyle);
    const html=D.standalone({css:[shell,filmStyle,editionStyle,objectStyle,loopStyle,stickerStyle,introStyle,portableStyle,storyStyle].join('\n'),player:[editions,objects,loops,stickers,intro,custom,player,storyData,storyPlayer].join(';\n'),data,audioUrl,photoUrl,momentUrls:momentData,voiceUrl,extraVoiceUrls});
    downloadBlob(new Blob([html],{type:'text/html;charset=utf-8'}),'Если бы ты знала.html');
  }
  function downloadBlob(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.download=name;a.href=url;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),45000);
  }
  async function receiver(){
    document.body.classList.add('th-receiver');
    for(const id of ['th-nav','th-create','th-footer','th-demo-meta'])el(id).hidden=true;
    el('th-play').disabled=true;el('th-play-label').textContent='Загружаю подарок…';
    el('th-kicker').textContent='ЛИЧНЫЙ ПОКАЗ';el('th-intro').textContent='Тебе оставили короткий фильм. Лучше открыть его со звуком.';
    try {
      if(viewId===null&&isFileless){
        const payload=D.readFileless(location.hash);
        if(!payload)throw new Error('В адресе подарка ошибка.');
        received={data:window.LoveTerminalStudio.normalize(payload)};
      }else{
        if(!D.validId(viewId))throw new Error('В адресе подарка ошибка.');
        received=await transmit(endpoint+'/'+encodeURIComponent(viewId));
      }
      if(!received?.data?.scenes?.length)throw new Error('Не удалось прочитать подарок.');
      received.audioUrl=D.safeMediaPath(received.audioUrl,viewId,'audio')||builtIn(received.data);
      received.photoUrl=D.safeMediaPath(received.photoUrl,viewId,'photo');
      received.extraVoiceUrls=[2,3].map((slot,i)=>D.safeMediaPath(received.extraVoiceUrls?.[i],viewId,'voice'+slot));
      received.voiceUrl=D.safeMediaPath(received.voiceUrl,viewId,'voice');
      received.momentUrls=Array.from({length:5},(_,i)=>D.safeMediaPath(received.momentUrls?.[i],viewId,'moment'+(i+1)));
      setCover(received.data);
      if(received.data.recipient)el('th-kicker').textContent='ДЛЯ '+received.data.recipient;
      el('th-play').hidden=false;el('th-play').disabled=false;el('th-play-label').textContent='Смотреть фильм';
      const secret=el('th-secret');
      if(secret)secret.hidden=true;
      alertAt(notice,'');
      if(received.data.story&&window.LoveGiftStory){
        modeName='film';editor.hidden=true;showRoom('ЛИЧНЫЙ ПОКАЗ');openStory(received);
      }else showIntro(received.data);
    } catch(error){
      received=null;el('th-play').hidden=true;
      if(error.code==='code_required'&&el('th-secret')){
        el('th-secret').hidden=false;
        el('th-title').textContent='Письмо с кодом';
        el('th-intro').textContent='Введи код, который тебе передал автор подарка.';
        el('th-secret').elements.code.focus();
        alertAt(notice,'');
      }else alertAt(notice,error.message||'Подарок не найден. Попроси отправителя проверить ссылку.');
    }
  }
  async function capabilities(){
    try{enabled=(await transmit('./api/terminal/capabilities')).enabled===true;}catch{enabled=false;}
    studio?.setPublishEnabled?.(enabled,enabled?'':'Онлайн-публикация недоступна. Можно скачать файл-подарок.');
    invalidateDeliveryCheck();renderPreviewShare();
  }
  el('th-secret')?.addEventListener('submit',async event=>{
    event.preventDefault();
    const form=event.currentTarget,button=form.querySelector('button');
    if(button.disabled)return;
    button.disabled=true;
    alertAt(notice,'');
    try{
      const code=form.elements.code.value.trim();
      await transmit(endpoint+'/'+viewId+'/unlock',{method:'POST',headers:{'X-Gift-Code':code}});
      form.reset();
      await receiver();
    }catch(error){
      alertAt(notice,error.message);
      form.elements.code.select();
    }finally{button.disabled=false;}
  });
  filmBox.tabIndex=-1;
  mobileEditor?.addEventListener('click',()=>mobileView('editor',{focus:true}));
  mobileFilm?.addEventListener('click',()=>mobileView('film',{focus:true}));
  el('th-preview-exit').addEventListener('click',()=>exitLocalPreview());
  el('th-preview-send')?.addEventListener('click',openPreviewShare);
  el('th-preview-other')?.addEventListener('click',()=>exitLocalPreview('share'));
  el('th-preview-hosted')?.addEventListener('click',()=>makePreviewLink('hosted'));
  el('th-preview-lite')?.addEventListener('click',()=>makePreviewLink('lite'));
  el('th-preview-copy')?.addEventListener('click',async()=>{
    const result=previewLinkData;if(!result)return;
    const status=el('th-preview-share-status'),input=el('th-preview-link');
    try{
      await navigator.clipboard.writeText(result.url);
      if(previewLinkData===result)alertAt(status,'Ссылка скопирована. Теперь её можно отправить.');
    }catch{
      if(previewLinkData!==result)return;
      input.focus();input.select();alertAt(status,'Скопируй выделенную ссылку.');
    }
  });
  el('th-preview-revoke')?.addEventListener('click',async()=>{
    if(!localPreview||previewSharing||typeof previewLinkData?.revoke!=='function')return;
    previewSharing=true;renderPreviewShare();
    const status=el('th-preview-share-status');
    try{await previewLinkData.revoke();previewLinkData=null;alertAt(status,'Ссылка отозвана.');}
    catch(e){alertAt(status,e.message||'Не удалось отозвать ссылку.');}
    finally{previewSharing=false;renderPreviewShare();if(!previewLinkData)el('th-preview-hosted').focus({preventScroll:true});}
  });
  el('th-play').addEventListener('click',openFilm);
  el('th-back').addEventListener('click',returnCover);
  el('th-nav').addEventListener('click',openStudio);
  el('th-create').addEventListener('click',openStudio);
  if(isReceiver)receiver();else if(projectRequested){capabilities();void bootNamed();}else {
    if(query.has('demo')&&presetMeta){
      setCover(example);
      if(featuredArt||eveningArt)el('th-poster-image')?.setAttribute('src',featuredArt||eveningArt);
      el('th-kicker').textContent='ГОТОВЫЙ ПРИМЕР · '+presetMeta.title.toLocaleUpperCase('ru');
      el('th-intro').textContent=presetMeta.description;
      el('th-demo-meta').textContent='ПРИМЕР · '+Math.round(example.duration)+' СЕКУНД';
      el('th-poster-label').textContent=presetMeta.title.toLocaleUpperCase('ru');
      if(featuredMoment){
        const create=el('th-create');
        const use=document.createElement('a');
        use.href='./projects.html?moment='+encodeURIComponent(featuredMoment.id)+'#gp-new';
        use.id='th-create';use.className='th-btn';use.textContent='Взять за основу';
        create.replaceWith(use);
      }
      if(demoKey!=='terminal'&&(!example.edition||example.edition==='terminal'))el('th-codetag').textContent='ИНТЕРАКТИВНОЕ ПИСЬМО';
    }
    loadSaved();capabilities();
    if(autoStudio){
      openStudio();
      if(quickEntry)openQuickGift();
      else if(photoEntry)studio?.openPhotos?.();
    }
    else if(storyDemo){
      modeName='film';editor.hidden=true;showRoom('ПРИМЕР ПОДАРКА');
      openStory({data:example,momentUrls:['./assets/gift-home-evening.webp'],audioUrl:builtIn(example)});
    }else if(variant||example.edition&&example.edition!=='terminal')showIntro(example);
  }
})();
