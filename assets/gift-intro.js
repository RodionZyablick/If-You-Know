/* Short, silent, dependency-free recipient introductions. */
(function(root,factory){
  'use strict';
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.LoveGiftIntro=api;
})(typeof window==='undefined'?null:window,function(root){
  'use strict';
  const kinds=Object.freeze(['none','envelope','stars','type','bloom','iris','ribbon','film']);
  const durations=Object.freeze({none:0,envelope:1850,stars:2040,type:1910,bloom:2000,iris:1700,ribbon:1770,film:2080});
  const names=Object.freeze({none:'Без интро',envelope:'Конверт',stars:'Созвездие',type:'Машинопись',bloom:'Лепестки',iris:'Диафрагма',ribbon:'Лента',film:'Киноплёнка'});
  const headers=Object.freeze({envelope:'ЛИЧНОЕ ПИСЬМО',stars:'ОДНО НЕБО',type:'СООБЩЕНИЕ ДЛЯ ТЕБЯ',bloom:'МАЛЕНЬКИЙ ПОДАРОК',iris:'СЕЙЧАС НАЧНЁТСЯ',ribbon:'ТОЛЬКО ДЛЯ ТЕБЯ',film:'НЕБОЛЬШАЯ ИСТОРИЯ'});
  function clean(raw,len){
    if(typeof raw!=='string')return '';
    return Array.from(raw.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ')).slice(0,len).join('').trim();
  }
  function normalize(input){
    const v=input&&typeof input==='object'?input:{};
    const kind=kinds.includes(v.kind)?v.kind:'none';
    return {kind,title:clean(v.title,72),note:clean(v.note,120),...((typeof v.accent==='string'&&/^#[0-9a-f]{6}$/i.test(v.accent))?{accent:v.accent}:{})};
  }
  function node(doc,name,klass,contents){
    const el=doc.createElement(name);
    el.className=klass;
    if(typeof contents==='string')el.textContent=contents;
    return el;
  }
  function mount(container,options={}){
    const intro=normalize(options.intro), reduced=root?.matchMedia?.('(prefers-reduced-motion: reduce)');
    let cancelled=false,finished=false,timer=0,stage=null;
    const finish=()=>{
      if(cancelled||finished)return;
      finished=true;
      clearTimeout(timer);
      reduced?.removeEventListener?.('change',reduceChanged);
      stage?.remove();
      options.onComplete?.();
    };
    const reduceChanged=event=>{if(event.matches)finish();};
    if(intro.kind==='none'||reduced?.matches||!container?.ownerDocument){
      // Do not call synchronously before a host can store the returned controller.
      timer=setTimeout(finish,0);
    }else{
      const doc=container.ownerDocument;
      stage=node(doc,'div','lgi');
      stage.dataset.intro=intro.kind;
      stage.setAttribute('role','region');stage.setAttribute('aria-label','Вступление к подарку');
      if(intro.accent)stage.style.setProperty('--lgi-accent',intro.accent);
      stage.style.setProperty('--lgi-run',durations[intro.kind]+'ms');
      const shapes=node(doc,'div','lgi-shapes');
      shapes.setAttribute('aria-hidden','true');
      for(let i=0;i<12;i++){
        const part=node(doc,'i','lgi-shape');
        part.style.setProperty('--i',String(i));
        shapes.append(part);
      }
      const heading=node(doc,'div','lgi-copy');
      const to=clean(options.recipient,72);
      heading.append(
        node(doc,'p','lgi-kicker',headers[intro.kind]),
        node(doc,'p','lgi-title',intro.title||(to?'Для тебя, '+to:'Это для тебя')),
        ...(intro.note?[node(doc,'p','lgi-note',intro.note)]:[])
      );
      const skip=node(doc,'button','lgi-skip','Пропустить');
      skip.type='button';skip.addEventListener('click',finish,{once:true});
      stage.append(shapes,heading,skip);
      stage.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();finish();}});
      container.append(stage);
      reduced?.addEventListener?.('change',reduceChanged);
      timer=setTimeout(finish,durations[intro.kind]);
    }
    return {destroy(){
      if(cancelled||finished)return;
      cancelled=true;clearTimeout(timer);
      reduced?.removeEventListener?.('change',reduceChanged);
      stage?.remove();
    }};
  }
  return Object.freeze({normalize,mount,kinds,names});
});
