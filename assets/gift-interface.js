(function (root) {
  'use strict';
  const layouts = Object.freeze({
    split:'Рядом с письмом', reverse:'Кадр слева', stage:'Полноэкранная сцена', poster:'Афиша',
    folio:'Разворот', strip:'Кадр над текстом', overlap:'Стеклянная панель', column:'Одна колонка'
  });
  const views = [
    ['afterglow','После дождя','split','royal','matte'],
    ['herbarium','Гербарий','split','moss','grain'],
    ['silence','Тихие страницы','split','ivory','matte'],
    ['seaside','У самого моря','reverse','azure','glass'],
    ['amber','Янтарное окно','reverse','umber','grain'],
    ['evening-blue','Синий час','reverse','midnight','glow'],
    ['night-ride','Ночной поезд','stage','midnight','glass'],
    ['fog-line','Линия тумана','stage','pine','glass'],
    ['last-light','Последний свет','stage','oxblood','glow'],
    ['print-room','Печатная мастерская','poster','ivory','grain'],
    ['matinee','Дневной сеанс','poster','cream','matte'],
    ['photo-night','Фотолаборатория','poster','graphite','glow'],
    ['daybook','Записи на полях','folio','cream','matte'],
    ['tide','Прилив','folio','azure','glass'],
    ['estuary','Где река замедляется','folio','pine','grain'],
    ['wide-shot','Широкий кадр','strip','graphite','matte'],
    ['film-sun','Кадры на солнце','strip','umber','glow'],
    ['rail-notes','Заметки в пути','strip','royal','matte'],
    ['frost','Запотевшее окно','overlap','petrol','glass'],
    ['projection','Проекционная','overlap','midnight','glow'],
    ['rose-hour','Розовый час','overlap','rose','glass'],
    ['margin','Чистый лист','column','ivory','matte'],
    ['soft-shore','Берег в тишине','column','moss','grain'],
    ['end-credits','После титров','column','oxblood','glow']
  ].map(([id,name,layout,palette,effect])=>Object.freeze({id,name,layout,palette,effect}));
  const types = Object.freeze(views);
  const lastKey = 'love.interface.last.v1';
  const pinKey = 'love.interface.pin.v1';
  const seenKey = 'love.interface.seen.v1';
  const read = (storage,key) => { try { return storage?.getItem(key); } catch { return null; } };
  const write = (storage,key,value) => {
    try {
      if(value)storage?.setItem(key,value);
      else storage?.removeItem(key);
    } catch {}
  };

  function byId(id){return types.find(view=>view.id===id);}
  function next(last,random=Math.random){
    const possible=types.filter(view=>view.id!==last);
    return possible[Math.floor(random()*possible.length)]||possible[0];
  }
  function forVisit(storage,random=Math.random){
    const pin=byId(read(storage,pinKey));
    if(pin)return pin;
    const last=read(storage,lastKey);
    let seen=new Set((read(storage,seenKey)||'').split(',').filter(byId));
    let choices=types.filter(view=>view.id!==last&&!seen.has(view.id));
    if(!choices.length){
      seen=new Set();
      choices=types.filter(view=>view.id!==last);
    }
    const view=choices[Math.floor(random()*choices.length)]||choices[0];
    seen.add(view.id);
    write(storage,seenKey,Array.from(seen).join(','));
    write(storage,lastKey,view.id);
    return view;
  }
  const api=Object.freeze({types,layouts,byId,next,forVisit});
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(!root?.document)return;

  const doc=root.document, html=doc.documentElement;
  let storage;
  try { storage=root.localStorage; } catch {}
  let current=forVisit(storage);
  function apply(view){
    current=view;
    for(const key of ['layout','palette','effect'])html.dataset[key]=view[key];
    write(storage,lastKey,view.id);
  }
  apply(current);

  doc.addEventListener('DOMContentLoaded',()=>{
    const menu=doc.getElementById('ge-appearance'), picker=doc.getElementById('ge-interface-select');
    const lock=doc.getElementById('ge-interface-lock'), title=doc.getElementById('ge-interface-current');
    const nextButton=doc.getElementById('ge-interface-next');
    const caption=doc.getElementById('ge-example-cover');
    if(!menu||!picker||!lock||!title||!nextButton)return;

    for(const [id,label] of Object.entries(layouts)){
      const group=doc.createElement('optgroup');
      group.label=label;
      for(const view of types.filter(row=>row.layout===id)){
        const option=doc.createElement('option');
        option.value=view.id;
        option.textContent=view.name;
        group.append(option);
      }
      picker.append(group);
    }
    function show(view){
      apply(view);
      picker.value=view.id;
      title.textContent=view.name;
      lock.checked=read(storage,pinKey)===view.id;
    }
    function select(view){
      if(lock.checked)write(storage,pinKey,view.id);
      if(doc.startViewTransition&&!root.matchMedia('(prefers-reduced-motion: reduce)').matches){
        doc.startViewTransition(()=>show(view));
      }else show(view);
    }
    picker.addEventListener('change',()=>{const view=byId(picker.value);if(view)select(view);});
    nextButton.addEventListener('click',()=>select(next(current.id)));
    lock.addEventListener('change',()=>write(storage,pinKey,lock.checked?current.id:null));
    menu.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary')?.focus();}
    });
    root.addEventListener('pageshow',event=>{if(event.persisted)show(forVisit(storage));});
    show(current);
    menu.hidden=false;
    if(!caption||!root.matchMedia)return;

    const reduced=root.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer=root.matchMedia('(hover: hover) and (pointer: fine)');
    let frame=0, scrollFrame=0;
    function scrollShift(){
      if(reduced.matches||scrollFrame)return;
      scrollFrame=root.requestAnimationFrame(()=>{
        scrollFrame=0;
        if(!['glass','glow'].includes(html.dataset.effect)){
          caption.style.removeProperty('--home-scroll-y');
          return;
        }
        const bounds=caption.getBoundingClientRect();
        if(bounds.height&&bounds.bottom>0&&bounds.top<root.innerHeight){
          const middle=(bounds.top+bounds.height/2)/Math.max(1,root.innerHeight);
          const shift=Math.min(7,Math.max(-7,(middle-.48)*12));
          caption.style.setProperty('--home-scroll-y',shift+'px');
        }
      });
    }
    function move(event){
      if(reduced.matches||!pointer.matches||frame)return;
      frame=root.requestAnimationFrame(()=>{
        frame=0;
        const bounds=caption.getBoundingClientRect();
        const x=Math.min(1,Math.max(0,(event.clientX-bounds.left)/bounds.width));
        const y=Math.min(1,Math.max(0,(event.clientY-bounds.top)/bounds.height));
        caption.style.setProperty('--home-light-x',100*x+'%');
        caption.style.setProperty('--home-light-y',100*y+'%');
        caption.style.setProperty('--home-shift-x',7*(.5-x)+'px');
        caption.style.setProperty('--home-shift-y',6*(.5-y)+'px');
      });
    }
    function reset(){
      root.cancelAnimationFrame(frame);
      frame=0;
      for(const name of ['--home-light-x','--home-light-y','--home-shift-x','--home-shift-y'])caption.style.removeProperty(name);
    }
    caption.addEventListener('pointermove',move);
    caption.addEventListener('pointerleave',reset);
    root.addEventListener('scroll',scrollShift,{passive:true});
    reduced.addEventListener?.('change',()=>{
      reset();root.cancelAnimationFrame(scrollFrame);scrollFrame=0;
      caption.style.removeProperty('--home-scroll-y');
      scrollShift();
    });
  },{once:true});
})(typeof window==='undefined'?null:window);
