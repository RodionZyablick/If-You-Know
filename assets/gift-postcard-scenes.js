(function () {
  'use strict';
  const root = document.querySelector('[data-pc-live]');
  if (!root) return;
  const asset = name => new URL('./assets/'+name, location.href).href;
  const cards = {
    light:{title:'Я оставил тебе свет',theme:'Тёплый свет',message:'Разогрей суп. Я рядом.'},
    museum:{title:'Музей наших мелочей',theme:'Личная коллекция',message:'Всё это я почему-то сохранил.'},
    pie:{title:'Половина тебе',theme:'Акварель',message:'Я тебе край оставил.'},
    glass:{title:'Стекло запотело',theme:'Дождь за окном',message:'Мне так хорошо с тобой.'}
  };
  const objects = [
    ['ticket','Билет','С той поездки, где мы заснули и проехали остановку.'],
    ['key','Ключ','Тот самый, который ты искала, пока он был у тебя в руке.'],
    ['sweet','Фантик','Я оставил тебе последнюю конфету. Почти добровольно.']
  ];
  const packet = document.querySelector('#pc-live-payload');
  let saved;
  try { saved=packet?JSON.parse(packet.textContent):null; } catch {}
  const received=!!saved&&Object.hasOwn(cards,saved.id);
  const drafts = Object.fromEntries(Object.entries(cards).map(([id,card])=>[id,{
    message:card.message,photo:'',notes:objects.map(row=>row[2]),items:[]
  }]));
  let id=received?saved.id:'light';
  if(received) drafts[id]=saved.draft;
  const images = received?saved.images:{
    light:asset('gift-moment-return.webp'),
    glass:asset('gift-moment-rain.webp'),
    pie:asset('gift-postcard-pie.webp')
  };

  function node(tag, className, value) {
    const item=document.createElement(tag);
    if(className)item.className=className;
    if(value)item.textContent=value;
    return item;
  }
  function button(label,action,cls='pl-button'){
    const control=node('button',cls,label);
    control.type='button';
    control.addEventListener('click',action);
    return control;
  }
  function figure(source,cls){
    const image=node('img',cls);
    image.src=source;image.alt='';image.decoding='async';
    return image;
  }
  function labeled(text,input){
    const label=node('label','',text);
    label.append(input);return label;
  }
  function note(value,cls='pl-note'){return node('p',cls,value);}
  const tabs=node('div','pl-tabs');
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Выбрать открытку');
  const options=node('div','pl-options');
  const scene=node('article','pl-scene');
  const title=node('h3','pl-title');
  const status=node('p','pl-status');
  status.setAttribute('role','status');
  const reset=button('С начала',()=>paint());
  const save=button('Скачать открытку',download,'pl-button pl-primary');
  const bar=node('div','pl-bar');
  bar.append(reset);
  if(!received)bar.append(save);
  root.replaceChildren();
  if(!received)root.append(tabs);
  const panel=node('div','pl-panel');
  const frame=node('div','pl-frame');
  frame.append(title,scene,bar);
  panel.append(frame);
  if(!received)panel.append(options);
  root.append(panel,status);
  root.classList.toggle('pl-received',received);

  if(!received)for(const [key,card] of Object.entries(cards)){
    const pick=button(card.title,()=>{
      id=key;status.textContent='';paintAll();
    },'pl-tab');
    pick.dataset.id=key;
    pick.append(node('small','',card.theme));
    tabs.append(pick);
  }

  function paintAll(){
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.id===id));
    title.textContent=cards[id].title;
    if(!received)edit();
    paint();
  }
  function paint(){
    scene.className='pl-scene pl-'+id;
    scene.replaceChildren();
    ({light:door,museum,pie,glass})[id](drafts[id]);
  }
  function finish(control,message){
    control.disabled=true;
    scene.classList.add('pl-open');
    message.hidden=false;
    message.tabIndex=-1;
    message.focus({preventScroll:true});
  }

  function door(draft){
    const photo=figure(images.light,'pl-backdrop');
    const door=node('div','pl-door');
    door.setAttribute('aria-hidden','true');
    door.append(node('i','pl-door-handle'));
    const message=note(draft.message,'pl-note pl-door-note');
    message.hidden=true;
    const open=button('Приоткрыть дверь',()=>finish(open,message));
    scene.append(photo,door,message,open);
  }

  function museum(draft){
    const display=node('div','pl-museum-row');
    const inscription=note(draft.message,'pl-museum-title');
    const caption=node('div','pl-caption');
    caption.setAttribute('aria-live','polite');
    caption.textContent='Выбери одну вещь.';
    objects.forEach(([key,name],i)=>{
      const control=button('',()=>{
        for(const item of display.children)item.setAttribute('aria-pressed',String(item===control));
        caption.replaceChildren(node('strong','',name),note(draft.notes[i]||''));
      },'pl-object');
      control.setAttribute('aria-pressed','false');
      control.append(draft.items[i]?figure(draft.items[i],'pl-object-photo'):node('span','pl-art pl-art-'+key,key==='key'?'⚿':''));
      control.append(node('span','',name));
      display.append(control);
    });
    scene.append(inscription,display,caption);
  }

  function pie(draft){
    const photo=figure(images.pie,'pl-backdrop');
    const message=note(draft.message,'pl-note pl-pie-note');
    message.hidden=true;
    let start=null;
    const piece=node('span','pl-pie-piece','♡');
    piece.setAttribute('aria-hidden','true');
    const share=button('Поделиться кусочком',()=>finish(share,message));
    piece.addEventListener('pointerdown',event=>{
      if(scene.classList.contains('pl-open')||event.button!==0)return;
      start=event.clientX;piece.setPointerCapture(event.pointerId);
    });
    piece.addEventListener('pointermove',event=>{
      if(start===null)return;
      piece.style.setProperty('--pull',Math.max(-70,Math.min(70,event.clientX-start))+'px');
    });
    function release(event){
      if(start!==null&&Math.abs(event.clientX-start)>22&&event.type==='pointerup')finish(share,message);
      start=null;
      piece.style.removeProperty('--pull');
    }
    piece.addEventListener('pointerup',release);
    piece.addEventListener('pointercancel',release);
    scene.append(photo,piece,message,share);
  }

  function glass(draft){
    const photo=figure(draft.photo||images.glass,'pl-backdrop');
    const message=note(draft.message,'pl-note pl-glass-note');
    message.hidden=true;
    const canvas=node('canvas','pl-fog');
    canvas.width=720;canvas.height=460;
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(ctx){
      const fade=ctx.createLinearGradient(0,0,720,460);
      fade.addColorStop(0,'#9daeba');fade.addColorStop(.6,'#849aa7');fade.addColorStop(1,'#667c89');
      ctx.fillStyle=fade;ctx.fillRect(0,0,720,460);
      for(let i=0;i<170;i++){
        ctx.beginPath();ctx.fillStyle=i%3?'#e4ecf63c':'#3e535754';
        ctx.arc(i*37%720,i*91%460,i%4+1,0,Math.PI*2);ctx.fill();
      }
    }
    let point=null, distance=0;
    function wipe(event){
      const rect=canvas.getBoundingClientRect();
      const next=[(event.clientX-rect.left)*canvas.width/rect.width,(event.clientY-rect.top)*canvas.height/rect.height];
      if(ctx){
        ctx.globalCompositeOperation='destination-out';
        ctx.beginPath();ctx.lineWidth=70;ctx.lineCap='round';ctx.lineJoin='round';
        ctx.moveTo(...(point||next));ctx.lineTo(next[0]+.1,next[1]);ctx.stroke();
      }
      if(point)distance+=Math.hypot(next[0]-point[0],next[1]-point[1]);
      if(distance>420)message.hidden=false;
      point=next;
    }
    canvas.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      canvas.setPointerCapture(event.pointerId);wipe(event);
    });
    canvas.addEventListener('pointermove',event=>{if(point)wipe(event);});
    for(const type of ['pointerup','pointercancel'])canvas.addEventListener(type,()=>{point=null;});
    const clear=button('Убрать запотевшее стекло',()=>finish(clear,message));
    scene.append(photo,canvas,message,clear);
  }

  function edit(){
    const draft=drafts[id];
    const message=node('textarea');
    message.maxLength=180;message.rows=3;message.value=draft.message;
    message.addEventListener('input',()=>{
      draft.message=message.value;
      const live=scene.querySelector('.pl-note, .pl-museum-title');
      if(live)live.textContent=draft.message;
    });
    options.replaceChildren(node('h3','','Твои детали'),labeled('Послание',message));
    if(id==='glass')addPhoto('Фото за стеклом',draft.photo,value=>{draft.photo=value;paint();});
    if(id==='museum')objects.forEach(([,name],i)=>{
      const entry=node('textarea');
      entry.maxLength=150;entry.rows=2;entry.value=draft.notes[i];
      entry.addEventListener('input',()=>{draft.notes[i]=entry.value;});
      options.append(labeled(name+' · подпись',entry));
      addPhoto(name+' · фото',draft.items[i],value=>{draft.items[i]=value;paint();});
    });
  }
  function addPhoto(label,current,apply){
    const photo=node('input');
    photo.type='file';photo.accept='image/png,image/jpeg,image/webp';
    let request=0;
    const clear=button('Убрать фото',()=>{request++;apply('');clear.hidden=true;});
    clear.hidden=!current;
    photo.addEventListener('change',async()=>{
      const picked=photo.files?.[0];
      photo.value='';
      if(!picked)return;
      if(picked.size>3*1024*1024||!['image/png','image/jpeg','image/webp'].includes(picked.type)){
        status.textContent='Выбери JPEG, PNG или WebP до 3 МБ.';return;
      }
      const selected=id, turn=++request;
      try{
        const value=await dataUrl(picked);
        const check=new Image();check.src=value;
        await check.decode();
        if(turn!==request)return;
        apply(value);
        if(selected===id){clear.hidden=false;status.textContent='Фото добавлено.';}
      }catch{status.textContent='Не удалось открыть фото.';}
    });
    options.append(labeled(label,photo),clear);
  }
  function dataUrl(file){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);reader.onerror=reject;
      reader.readAsDataURL(file);
    });
  }
  async function fetchAsset(url){
    const response=await fetch(url);
    if(!response.ok)throw new Error('Файл открытки пока недоступен.');
    return response;
  }
  async function download(){
    if(save.disabled)return;
    save.disabled=true;status.textContent='Собираю открытку…';
    try{
      const selected=id;
      const draft=JSON.parse(JSON.stringify(drafts[id]));
      const sources=Object.entries(images).filter(([key])=>key===selected&&(key!=='glass'||!draft.photo));
      const [stylesheet,script,local]=await Promise.all([
        fetchAsset(asset('gift-postcard-scenes.css')).then(response=>response.text()),
        fetchAsset(asset('gift-postcard-scenes.js')).then(response=>response.text()),
        Promise.all(sources.map(async([key,source])=>[key,await dataUrl(await (await fetchAsset(source)).blob())]))
      ]);
      const encoded=JSON.stringify({id:selected,draft,images:Object.fromEntries(local)}).replace(/</g,'\\u003c');
      const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Открытка для тебя</title><style>'+stylesheet+'</style><body class="pl-file"><main data-pc-live></main><script type="application/json" id="pc-live-payload">'+encoded+'</script><script>'+script.replace(/<\/script/gi,'<\\/script')+'</script></body></html>';
      const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
      const link=node('a');
      link.href=url;link.download='Открытка-'+selected+'.html';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),20000);
      status.textContent='Открытка скачана. Её можно отправить как файл и открыть в браузере.';
    }catch(error){status.textContent=error.message||'Не удалось собрать открытку.';}
    finally{save.disabled=false;}
  }
  paintAll();
})();
