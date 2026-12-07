(function(){
  'use strict';
  const $=id=>document.getElementById(id),C=window.LoveGiftCatalog;
  const txt=(tag,label)=>{const e=document.createElement(tag);e.textContent=label;return e;};
  const lab=document.body.dataset.lab;
  if(lab==='music'){
    const player=new Audio();player.preload='none';
    const mood=$('gl-mood'),search=$('gl-search'),root=$('gl-tracks'),status=$('gl-status');
    let current='',active=false,epoch=0;
    function stop(){epoch++;active=false;current='';player.pause();}
    function render(){
      const q=search.value.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
      const matches=C.tracks.filter(t=>(!mood.value||t.mood===mood.value)&&t.title.toLocaleLowerCase('ru').replaceAll('ё','е').includes(q));
      root.replaceChildren();
      for(const t of matches){
        const row=txt('article',''),info=txt('div',''),listen=txt('button',t.id===current&&active?'Пауза':'Послушать'),pick=txt('a','Взять трек');
        row.className='gl-track';row.dataset.active=String(t.id===current&&active);listen.type='button';listen.className='gl-btn';listen.setAttribute('aria-label',(t.id===current&&active?'Пауза: ':'Послушать: ')+t.title);
        info.append(txt('p',t.moodLabel),txt('h2',t.title));pick.className='gl-btn gl-primary';pick.href='./terminal.html?studio=1&track='+encodeURIComponent(t.id);pick.setAttribute('aria-label','Взять трек «'+t.title+'»');
        listen.onclick=async()=>{
          if(current===t.id&&active){stop();status.textContent='Прослушивание остановлено.';render();return;}
          stop();const id=++epoch;current=t.id;player.src=t.path;active=true;status.textContent='Играет: '+t.title;render();
          try{await player.play();}catch{if(id===epoch){stop();status.textContent='Не получилось воспроизвести трек. Попробуй ещё раз.';render();}}
        };
        row.append(info,listen,pick);root.append(row);
      }
      if(!matches.length)root.append(txt('p','По этому поиску ничего нет.'));
    }
    function filter(){stop();status.textContent='';render();}
    mood.onchange=filter;search.oninput=filter;
    player.onended=()=>{stop();status.textContent='Трек закончился.';render();};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)filter();});
    window.addEventListener('pagehide',stop);render();
  }else if(lab==='objects'){
    const mod=window.LoveGiftObjects,finish=window.LoveGiftObjectFinishes;
    const stage=$('gl-object'),model=$('gl-model'),loop=$('gl-loop'),accent=$('gl-color'),btn=$('gl-pause'),link=$('gl-open');
    if(!mod||!stage||!model)return;
    const pref=matchMedia('(prefers-reduced-motion: reduce)'),
      radios=[...document.querySelectorAll('input[name="gl-render"]')],
      caption=$('gl-model-caption'),viewType=$('gl-view-type'),info=$('gl-object-status'),
      search=$('gl-object-search'), results=$('gl-model-results'),moreStyles=$('gl-more-styles'),extraSelected=$('gl-extra-selected');
    const curStyle=()=>radios.find(x=>x.checked)?.value||'wire';
    const core=new Set(['wire','voxel','cartoon']);
    const styleNames={wire:'Каркас',voxel:'Блоки',cartoon:'Мульт',ink:'Тушь',porcelain:'Фарфор',metal:'Полированный металл',
      neon:'Неон',paper:'Слоёная бумага',cel:'Сел-шейдинг',blueprint:'Чертёж',stained:'Витраж',obsidian:'Обсидиан',wood:'Резное дерево'};
    const setStyle=value=>radios.forEach(x=>x.checked=x.value===value);
    const loopNames={drift:'Дрейф',spin:'Оборот',rock:'Качание',float:'Парение',still:'Стоп-кадр'};
    const categories=Object.entries(mod.families),extras=new Set(categories.flatMap(([,ids])=>ids));
    const groups=[['Классика',Object.keys(mod.labels).filter(id=>!extras.has(id))],...categories];
    const fold=value=>String(value??'').trim().toLocaleLowerCase('ru').replaceAll('ё','е');
    const query=new URL(location.href).searchParams,isModel=id=>Object.hasOwn(mod.labels,id);
    let selected=isModel(query.get('model'))?query.get('model'):'heart';
    if(!isModel(selected))selected=Object.keys(mod.labels)[0];
    function populateModels(needle){
      const q=fold(needle),matches=new Set();
      model.replaceChildren();
      function appendGroup(title,ids){
        if(!ids.length)return;
        const group=document.createElement('optgroup');group.label=title;
        for(const key of ids){const o=txt('option',mod.labels[key]);o.value=key;group.append(o);}
        model.append(group);
      }
      for(const [title,ids] of groups){
        const kept=ids.filter(id=>!q||fold(mod.labels[id]).includes(q)||fold(title).includes(q));
        kept.forEach(id=>matches.add(id));appendGroup(title,kept);
      }
      if(!matches.has(selected))appendGroup('Текущая модель',[selected]);
      model.value=selected;
      if(results){results.hidden=!q;results.textContent=matches.size?'Найдено: '+matches.size:'Не найдено. Текущая модель сохранена.';}
    }
    populateModels('');
    if(mod.styles.includes(query.get('modelStyle'))){
      setStyle(query.get('modelStyle'));
      if(moreStyles&&!core.has(query.get('modelStyle')))moreStyles.open=true;
    }
    if(mod.loops.includes(query.get('modelLoop')))loop.value=query.get('modelLoop');
    const color=query.get('modelAccent')||query.get('accent')||'';
    if(/^#[\da-f]{6}$/i.test(color))accent.value=color;
    function settings(){return {motif:selected,modelStyle:curStyle(),modelLoop:loop.value,accent:accent.value};}
    const initial=mod.mount(stage,{...settings(),reduced:pref.matches});
    let paused=false,frame=0,last=0,lastPaint=-100,time=0,activeFinish=null,lastNote='';
    function tick(now){frame=0;if(last)time+=Math.min(.08,(now-last)/1000);last=now;if(now-lastPaint>=32){lastPaint=now;initial?.paint(Math.min(1,.46*time),time);}run();}
    function run(){if(!paused&&!pref.matches&&!document.hidden&&!frame&&initial&&loop.value!=='still')frame=requestAnimationFrame(tick);}
    function stop(){if(frame)cancelAnimationFrame(frame);last=0;frame=0;}
    function sync(){
      const state=settings(),params=new URLSearchParams({studio:'1',model:selected,modelStyle:state.modelStyle,modelLoop:state.modelLoop,modelAccent:state.accent});
      link.href='./terminal.html?'+params.toString();
      if(caption)caption.textContent=mod.labels[selected];
      const styleTitle=styleNames[state.modelStyle]||styleNames.wire;
      if(viewType)viewType.textContent=styleTitle;
      if(extraSelected){
        extraSelected.hidden=core.has(state.modelStyle);
        extraSelected.textContent=extraSelected.hidden?'':styleTitle;
      }
      initial?.update({...state,reduced:pref.matches});
      if(paused||pref.matches||loop.value==='still'||document.hidden){stop();initial?.paint(1,time);}else run();
      btn.disabled=!initial||pref.matches||loop.value==='still';
      btn.textContent=paused?'Продолжить':'Пауза';btn.setAttribute('aria-pressed',String(paused));
      const note=!initial?'Этот браузер не смог открыть 3D-предпросмотр. Письмо всё равно можно собрать.':
        pref.matches?'Анимация отключена настройками устройства. Модель можно поворачивать вручную.':'';
      if(info&&note!==lastNote){info.textContent=note;info.hidden=!note;lastNote=note;}
    }
    function markFinish(){
      document.querySelectorAll('[data-object-finish]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.objectFinish===activeFinish)));
    }
    const board=$('gl-finishes'),grid=$('gl-finish-grid'),family=$('gl-finish-family'),more=$('gl-finish-more'),count=$('gl-finish-count'),finishStatus=$('gl-finish-status');
    function clearFinish(){
      if(activeFinish){activeFinish=null;markFinish();if(finishStatus)finishStatus.textContent='Параметры изменены вручную.';}
      sync();
    }
    if(finish?.list?.length&&board&&grid&&family&&more&&count){
      board.hidden=false;
      for(const set of finish.families){const o=txt('option',set.title);o.value=set.id;family.append(o);}
      // Start with a cross-section from all categories instead of six identical tones.
      const mixed=Array.from({length:Math.max(...finish.families.map(g=>finish.list.filter(row=>row.family===g.id).length))},(_,index)=>
        finish.families.map(g=>finish.list.filter(row=>row.family===g.id)[index]).filter(Boolean)).flat();
      let visible=0;
      function render(){
        const rows=family.value==='all'?mixed:finish.list.filter(row=>row.family===family.value);
        grid.replaceChildren();
        for(const row of rows.slice(0,visible)){
          const el=txt('button',''),dot=txt('span',''),copy=txt('span','');
          el.type='button';el.className='gla-finish';el.dataset.objectFinish=row.id;el.title=row.note;
          dot.className='gla-finish-orb';dot.style.setProperty('--gla-swatch',row.accent);dot.setAttribute('aria-hidden','true');
          copy.className='gla-finish-info';copy.append(txt('strong',row.title),txt('small',styleNames[row.modelStyle]+' · '+loopNames[row.modelLoop]));
          el.append(dot,copy);grid.append(el);
          el.onclick=()=>{
            const state=finish.apply(settings(),row.id);
            if(!state)return;
            activeFinish=row.id;
            setStyle(state.modelStyle);
            loop.value=state.modelLoop;accent.value=state.accent;
            markFinish();sync();
            if(finishStatus)finishStatus.textContent='Примерено «'+row.title+'». '+row.note;
          };
        }
        markFinish();count.textContent='Показано '+Math.min(visible,rows.length)+' из '+rows.length;
        more.hidden=rows.length<=visible;
      }
      function reset(){visible=6;render();}
      family.onchange=reset;
      more.onclick=()=>{
        const previous=grid.children.length;visible+=6;render();
        grid.children[previous]?.focus({preventScroll:true});
      };
      reset();
    }
    if(search)search.oninput=()=>populateModels(search.value);
    model.onchange=()=>{if(isModel(model.value)){selected=model.value;time=0;last=0;sync();}};
    radios.forEach(x=>x.onchange=clearFinish);loop.onchange=clearFinish;accent.oninput=clearFinish;btn.onclick=()=>{paused=!paused;sync();};
    pref.addEventListener?.('change',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',stop);sync();
  }
})();
