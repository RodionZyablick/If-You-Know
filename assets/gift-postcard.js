(function(root){
  'use strict';
  const library=root?.LoveGiftPostcardLibrary ?? (typeof module==='object'&&module.exports?require('./gift-postcard-library.js'):null);
  const W=360,H=460,FRAMES=28,DELAY=9,PERIOD=FRAMES*DELAY*10,TAU=Math.PI*2;
  const designs=Object.freeze({
    sky:{label:'ОРБИТА',serial:'СИГНАЛ 01 / ПИСЬМО ИЗДАЛЕКА',paper:'#171633',ink:'#f9e5bf',accent:'#d79bd6',line:'#8055a0',words:'Даже на другой орбите я бы всё равно нашёл тебя.'},
    press:{label:'ГЕРБАРИЙ',serial:'ЛИСТ 02 / ПОЛЕВЫЕ ЗАМЕТКИ',paper:'#f1e3ad',ink:'#252415',accent:'#915428',line:'#a37743',words:'Я бы положил этот день между страницами, чтобы не забыть.'}
  });
  const suggestions=Object.freeze({
    sky:['Если день уходит в темноту, мне всегда хочется найти твоё окно.','Из всех точек на карте неба я бы снова выбрал ту, где мы встретились.','Мне нравится думать, что даже издалека мы смотрим на одну луну.'],
    press:['Забери эту открытку. Я бы оставил её между страниц, где у нас всё только начиналось.','Если бы можно было засушить момент, я бы выбрал тот, в котором ты смеёшься.','Собираю маленькие вещи, которые напоминают о тебе. Эта открытка из той же коллекции.']
  });
  const get=id=>library?.get(id)||(Object.hasOwn(designs,id)?designs[id]:null);
  const stars=Array.from({length:30},(_,i)=>[25+(i*97)%310,130+(i*61)%163,(i%3+1)*.46,i/7]);
  const ellipse=(ctx,x,y,rx,ry,rot=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,TAU);};
  const line=(ctx,a,b,c,d)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
  function sky(ctx,a,d){
    for(const [x,y,r,p] of stars){ctx.globalAlpha=.45+.4*Math.sin(a+p);ctx.fillStyle=d.ink;ellipse(ctx,x,y,r,r);ctx.fill();}
    ctx.globalAlpha=1;
    for(const [rx,ry,rot] of [[105,33,-.32],[77,59,.44],[42,85,-.45]]){
      ctx.strokeStyle=d.line;ellipse(ctx,180,213,rx,ry,rot);ctx.stroke();
    }
    ctx.strokeStyle=d.accent;
    for(const r of [37,42]){ellipse(ctx,180,213,r,r);ctx.stroke();}
    ctx.fillStyle=d.accent;ellipse(ctx,180,213,27,27);ctx.fill();
    ctx.fillStyle=d.paper;ellipse(ctx,190,203,24,24);ctx.fill();
    ctx.fillStyle=d.ink;ellipse(ctx,180+100*Math.cos(a),213+31*Math.sin(a),4,4);ctx.fill();
    ctx.fillStyle=d.accent;ellipse(ctx,180+52*Math.sin(a),213+52*Math.cos(a),3,3);ctx.fill();
  }
  function press(ctx,a,d){
    const sway=.105*Math.sin(a);
    ctx.save();ctx.translate(180,285);ctx.rotate(sway);
    ctx.strokeStyle='#466137';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(-31,-60,13,-120);ctx.stroke();
    for(const [x,y,s] of [[-8,-28,-1],[-16,-48,1],[-15,-73,-1],[-7,-99,1]]){
      ctx.fillStyle=s===1?'#6b763d':'#858c49';ellipse(ctx,x+16*s,y-8,20,6,-.55*s);ctx.fill();
    }
    ctx.translate(13,-120);
    const bloom=1+.13*Math.sin(a);
    for(let i=0;i<9;i++){
      const q=i*TAU/9;
      ctx.fillStyle=i%2?'#b67840':'#c69656';ellipse(ctx,15*bloom*Math.cos(q),15*bloom*Math.sin(q),11*bloom,4.8*bloom,q);ctx.fill();
    }
    ctx.fillStyle='#6a3d2a';ellipse(ctx,0,0,7,7);ctx.fill();ctx.restore();
    ctx.strokeStyle=d.accent;ctx.globalAlpha=.55;
    for(const [x,y] of [[114,160],[240,208],[92,228],[266,156]]){const yy=y+4*Math.sin(a+x);line(ctx,x-3,yy,x+3,yy);line(ctx,x,yy-3,x,yy+3);}
    ctx.globalAlpha=1;
  }
  function textLines(ctx,value,width){
    const rows=[];let current='';
    for(const word of value.trim().split(/\s+/)){
      if(!word)continue;
      const test=current?current+' '+word:word;
      if(ctx.measureText(test).width<=width){current=test;continue;}
      if(current){rows.push(current);current='';}
      for(const letter of Array.from(word)){
        if(current&&ctx.measureText(current+letter).width>width){rows.push(current);current='';}
        current+=letter;
      }
    }
    if(current)rows.push(current);
    return rows;
  }
  function draw(ctx,{style,words,by},fraction){
    const d=Object.hasOwn(designs,style)?designs[style]:get(style),a=fraction*TAU;
    if(!d)return;
    if(!Object.hasOwn(designs,style)){library.layout(ctx,d,a);}
    else{
      ctx.fillStyle=d.paper;ctx.fillRect(0,0,W,H);
      ctx.strokeStyle=d.line;ctx.lineWidth=1;ctx.strokeRect(15.5,15.5,329,429);
      line(ctx,29,108,331,108);line(ctx,29,413,331,413);
      ctx.fillStyle=d.ink;ctx.textAlign='left';ctx.textBaseline='alphabetic';
      ctx.font='700 9px system-ui';ctx.fillText(d.serial,31,43);
      ctx.font='34px Georgia,serif';ctx.fillText(d.label,29,87);
      ({sky,press}[style])(ctx,a,d);
    }
    ctx.fillStyle=d.ink;ctx.textAlign='center';
    let rows,chosen;
    for(const size of [22,20,18,16,14,12]){
      chosen=size;ctx.font=size+'px Georgia,serif';rows=textLines(ctx,words||'…',285);
      if(rows.length*(size+3)<=84)break;
    }
    const capacity=Math.floor(84/(chosen+3));
    if(rows.length>capacity)rows.splice(capacity-1,Infinity,rows.slice(capacity-1).join(' '));
    const advance=chosen+3,baseline=355-(rows.length-2)*advance/2;
    rows.forEach((row,i)=>ctx.fillText(row,180,baseline+i*advance,285));
    ctx.textAlign='left';ctx.font='italic 13px Georgia,serif';
    ctx.fillText(by||'Если бы ты знала…',31,433,285);
  }
  function nextSuggestion(style,value){
    const entry=get(style);
    if(!entry)return '';
    const options=Object.hasOwn(suggestions,style)?suggestions[style]:[entry.words,
      'Хочется оставить тебе на память этот момент. Ты знаешь, какой.',
      'Сохрани эту открытку. А всё остальное я лучше скажу при встрече.'];
    return options[(options.indexOf(value)+1)%options.length];
  }
  if(typeof module==='object'&&module.exports)module.exports=Object.freeze({nextSuggestion,suggestions,draw});
  if(!root?.document)return;
  const $=id=>root.document.getElementById(id);
  if(!$('pc-canvas'))return;
  const canvas=$('pc-canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const words=$('pc-line'),by=$('pc-by'),status=$('pc-status'),motion=$('pc-motion'),save=$('pc-save'),button=$('pc-export');
  if(!ctx){status.textContent='Этот браузер не смог открыть холст.';button.disabled=true;motion.disabled=true;return;}
  const systemMotion=root.matchMedia('(prefers-reduced-motion: reduce)');
  const count=$('pc-count'),suggest=$('pc-suggest'),gallery=$('pc-gallery'),family=$('pc-family'),more=$('pc-more');
  function updateCount(){if(count)count.textContent=words.value.length+' / '+words.maxLength;}
  let style='sky',frame=null,paused=systemMotion.matches,custom=false,override=false,revision=0,outputUrl='';
  const current=()=>({style,words:words.value.trim().slice(0,100),by:by.value.trim().slice(0,24)});
  function tick(time){
    draw(ctx,current(),(time%PERIOD)/PERIOD);
    frame=root.requestAnimationFrame(tick);
  }
  function update(){
    if(frame!==null)root.cancelAnimationFrame(frame);
    frame=null;motion.textContent=paused?'Включить анимацию':'Остановить анимацию';
    motion.setAttribute('aria-pressed',String(!paused));
    draw(ctx,current(),.18);
    if(!paused)frame=root.requestAnimationFrame(tick);
  }
  function invalidate(){
    revision++;
    if(outputUrl)root.URL.revokeObjectURL(outputUrl);
    outputUrl='';save.removeAttribute('href');save.hidden=true;status.textContent='';
  }
  function selectStyle(next,go=false){
    const entry=get(next);
    if(!entry)return;
    if(style!==next){
      style=next;
      if(!custom)words.value=entry.words;
      const label=entry.name || (style==='press'?'Гербарий':'Орбита');
      const selected=$('pc-selected');if(selected)selected.textContent=label;
      canvas.setAttribute('aria-label','Открытка «'+label+'»');
      updateCount();
      root.document.querySelectorAll('[data-style]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.style===style)));
      invalidate();update();
    }
    if(go){
      words.focus?.({preventScroll:true});
      $('pc-editor')?.scrollIntoView?.({block:'start'});
    }
  }
  root.document.querySelectorAll('[data-style]').forEach(el=>el.addEventListener('click',()=>selectStyle(el.dataset.style)));
  if(library&&gallery&&family&&more){
    const doc=root.document,list=$('pc-collection'),fallback=doc.querySelector?.('.pc-modes');
    const limit=10;let countShown=0,entries=library.templates;
    const templateCount=$('pc-template-count');
    for(const group of library.families){
      const option=doc.createElement('option');option.value=group.id;option.textContent=group.name;family.append(option);
    }
    const thumbs=new Map();
    function renderTemplate(item){
      if(thumbs.has(item.id)){
        const button=thumbs.get(item.id);button.setAttribute('aria-pressed',String(item.id===style));return button;
      }
      const button=doc.createElement('button'),thumb=doc.createElement('canvas'),caption=doc.createElement('span');
      button.type='button';button.className='pc-card';button.dataset.style=item.id;
      button.setAttribute('aria-pressed',String(item.id===style));
      thumb.width=106;thumb.height=136;thumb.setAttribute('aria-hidden','true');
      const paint=thumb.getContext('2d',{alpha:false});
      if(paint){paint.scale(thumb.width/W,thumb.height/H);draw(paint,{style:item.id,words:item.words,by:''},.21);}
      caption.textContent=item.name;button.append(thumb,caption);
      button.addEventListener('click',()=>selectStyle(item.id,true));
      thumbs.set(item.id,button);return button;
    }
    function expand(){
      const end=Math.min(entries.length,countShown+limit);
      for(let i=countShown;i<end;i++)gallery.append(renderTemplate(entries[i]));
      countShown=end;more.hidden=countShown>=entries.length;
      templateCount.textContent='Показано '+countShown+' из '+entries.length;
    }
    function reset(){
      entries=library.filter(family.value);countShown=0;gallery.replaceChildren();expand();
    }
    family.addEventListener('change',reset);more.addEventListener('click',expand);
    if(fallback)fallback.hidden=true;
    list.hidden=false;reset();
  }
  words.addEventListener('input',()=>{custom=true;updateCount();invalidate();update();});
  if(suggest){
    suggest.hidden=false;
    suggest.addEventListener('click',()=>{
      words.value=nextSuggestion(style,words.value);custom=true;updateCount();invalidate();update();
      status.textContent='Вариант подставлен. Его можно отредактировать.';
    });
  }
  by.addEventListener('input',()=>{invalidate();update();});
  motion.addEventListener('click',()=>{override=true;paused=!paused;update();});
  systemMotion.addEventListener?.('change',e=>{if(!override){paused=e.matches;update();}});
  button.addEventListener('click',async()=>{
    invalidate();const at=revision,card=current();button.disabled=true;
    status.textContent='Собираю GIF на этом устройстве…';
    try{
      const out=root.document.createElement('canvas');out.width=W;out.height=H;
      const drawOn=out.getContext('2d',{alpha:false,willReadFrequently:true}),frames=[];
      if(!drawOn)throw new Error();
      for(let index=0;index<FRAMES;index++){
        if(index%4===0)await new Promise(resolve=>root.setTimeout(resolve,0));
        if(at!==revision)return;
        draw(drawOn,card,index/FRAMES);frames.push(drawOn.getImageData(0,0,W,H).data);
      }
      const blob=root.LoveGiftPostcardGif.encode(W,H,frames,DELAY);
      if(at!==revision)return;
      outputUrl=root.URL.createObjectURL(blob);
      save.href=outputUrl;save.hidden=false;status.textContent='Готово. Сохрани открытку как GIF.';
    }catch(_){if(at===revision)status.textContent='Не удалось собрать открытку в этом браузере.';}
    finally{button.disabled=false;}
  });
  updateCount();update();
})(typeof window==='undefined'?null:window);
