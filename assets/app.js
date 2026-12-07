(() => {
'use strict';
const $ = id => document.getElementById(id);
const {normalize,decode,url}=window.LoveShare;
let gift=decode(location.hash);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let data=gift||normalize({}), chapter=0, view='welcome', inPreview=false, typedFrame=0, startedFrom='', audioEpoch=0;
const score=$('score'), form=$('gift-form'),stage=$('stage');
const tracks={original:'./assets/score.mp3',quiet:'./assets/mood-quiet.mp3',bright:'./assets/mood-bright.mp3'};
let movieFrame=0,movieTime=0,movieLast=null,moviePaused=false,resumeSound=false,resumeTyping=null;
function filmDuration(){return ({slow:13300,normal:11000,fast:8400}[data.pace]||11000)+(chapter===3?2000:0);}
function moviePosition(x){$('film-progress').setAttribute('style','--film-progress:'+Math.max(0,Math.min(1,x)));}
function syncMovie(){stage.dataset.paused=moviePaused?'true':'false';$('film-pause').setAttribute('aria-pressed',String(moviePaused));$('film-pause').textContent=moviePaused?'Продолжить показ':'Пауза показа';}
function clearMovie(){cancelAnimationFrame(movieFrame);movieLast=null;}
function runMovie(t){
 if(view!=='stage'||reduce.matches||moviePaused)return;
 if(movieLast!==null)movieTime+=Math.min(150,t-movieLast);movieLast=t;
 const fraction=movieTime/filmDuration();moviePosition(fraction);
 if(fraction>=1){
  if(chapter<3){renderChapter(chapter+1,false);return;}
  $('film-status').textContent='КОНЕЦ ПИСЬМА';return;
 }
 movieFrame=requestAnimationFrame(runMovie);
}
score.volume=.66;
const stars='<path d="M33 52v15m-7-7h14M237 64v15m-7-7h14M73 197v12m-6-6h12M259 173v10m-5-5h10" stroke="currentColor" opacity=".7"/><circle cx="22" cy="152" r="2" fill="currentColor"/><circle cx="206" cy="208" r="2" fill="currentColor"/>';
const drawings=[
 '<path class="draw" pathLength="1" d="M75 159c19-66 68-12 65-68-3-41-47-18-29 15 14 25 73 4 72 41-1 28-44 37-58 8-13-28 37-58 90-49" stroke="currentColor" fill="none" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="140" cy="125" rx="123" ry="78" stroke="currentColor" opacity=".22" fill="none" transform="rotate(-17 140 125)"/>',
 '<path class="draw" pathLength="1" d="M46 162V87q53-16 94 15 41-31 94-15v75q-47-17-94 16-47-33-94-16ZM140 103v73M65 112q34-7 57 7m-57 13q34-7 57 7m39-20q23-14 56-7m-56 27q23-14 56-7" stroke="currentColor" fill="none" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>',
 '<path class="draw" pathLength="1" d="M172 47c-45 20-58 68-38 99s66 43 96 13c-15 42-67 60-105 41s-56-63-41-102 57-60 88-51Z" stroke="currentColor" fill="none" stroke-width="1.4"/><path d="M199 71v30m-15-15h30" stroke="currentColor" class="glow"/>',
 '<path class="draw" pathLength="1" d="M140 188s-77-44-77-88c0-34 44-54 77-15 33-39 77-19 77 15 0 44-77 88-77 88Z" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="140" cy="120" rx="121" ry="52" fill="none" stroke="currentColor" opacity=".36" transform="rotate(-26 140 120)"/>'
];
const book=[
 {title:'Всё началось с тебя', code:[['const world = ','«как обычно»',';'],['world.changed(','«ты»',');']], text:'Я помню не весь тот день. Но помню, что с тобой мне вдруг никуда не хотелось спешить.'},
 {title:'То, что я запомнил', code:[['memory.keep(','«этот момент»',');'],['time.pause(','«на секунду»',');']], text:'Я помню, как мы вышли под дождь. И как смешно потом было думать, что хороший день обязательно должен быть солнечным.'},
 {title:'Когда становится тихо', code:[['if (','«мы далеко»',') {'],['  i.keep(','«твой голос»','); }']], text:'Бывает, между нами слишком много тишины. Иногда я открываю нашу переписку просто чтобы вспомнить, как ты смеёшься.'},
 {title:'Если бы ты знала…', code:[['const answer = ','«ты»',';'],['heart.save(answer, ','«навсегда»',');']], text:'Мне не нужен идеальный день. Мне хочется, чтобы в обычном дне было место для тебя.'}
];
function display(which) { view=which; for(const id of ['welcome','stage','editor']) $(id).hidden=id!==which; }
function focus(id){ $(id).focus({preventScroll:true}); window.scrollTo({top:0,behavior:'instant'}); }
function setTheme(){ const root=document.documentElement;
 root.dataset.theme=data.theme;root.dataset.background=data.background||'orbit';root.dataset.finish=data.finish||'glass';
 root.setAttribute('style',data.accent?'--custom-accent:'+data.accent:'');
}
function syncAudio(){ const playing=!score.paused&&!score.ended; $('sound').setAttribute('aria-pressed',String(playing)); $('sound').querySelector('span').textContent=playing?'Звук вкл.':'Звук выкл.'; }
function stopAudio(reset=false){ audioEpoch++; score.pause(); if(reset&&score.readyState)score.currentTime=0; syncAudio(); }
function playAudio(){ const epoch=++audioEpoch; $('audio-msg').textContent=''; $('audio-msg').hidden=true; score.play().then(()=>{if(epoch===audioEpoch)syncAudio();}).catch(()=>{if(epoch===audioEpoch){$('audio-msg').hidden=false;$('audio-msg').textContent='Не удалось включить музыку. Можно продолжить без неё или попробовать снова.';syncAudio();}}); }
for(const ev of ['ended','pause','play'])score.addEventListener(ev,syncAudio);
function drawCode(rows) {
 cancelAnimationFrame(typedFrame);
 const lines=$('lines'); lines.replaceChildren();
 const runs=rows.map(([a,b,c])=>{
  const row=document.createElement('span'), hi=document.createElement('strong'), left=document.createTextNode(''),right=document.createTextNode('');
  const ghost=document.createElement('span'),ink=document.createElement('span');ghost.className='line-measure';ghost.textContent=a+b+c;ink.className='line-ink';ink.append(left,hi,right);row.append(ghost,ink);row.classList.toggle('pending',!reduce.matches);lines.append(row);return {row,nodes:[left,hi,right],parts:[a,b,c]};
 });
 const all=runs.reduce((v,run)=>v+run.parts.join('').length,0);
 let elapsed=0,last=performance.now();
 function render(t){
  if(!moviePaused)elapsed+=Math.min(100,t-last);last=t;
  let left=reduce.matches?all:Math.min(all,Math.floor(elapsed/({slow:49,normal:34,fast:23}[data.pace]||34)));
  let cursorSet=false;
  for(const run of runs){
   const visible=left>0||!cursorSet;run.row.classList.toggle('pending',!visible);
   let incomplete=false;
   run.parts.forEach((s,i)=>{const used=Math.min(left,s.length);run.nodes[i].textContent=s.slice(0,used);left-=used;if(used<s.length)incomplete=true;});
   const typing=incomplete&&!cursorSet;run.row.classList.toggle('typing',typing);if(typing)cursorSet=true;
  }
  if(cursorSet&&!moviePaused)typedFrame=requestAnimationFrame(render);
  else if(!cursorSet)resumeTyping=null;
 }
 resumeTyping=()=>{last=performance.now();cancelAnimationFrame(typedFrame);typedFrame=requestAnimationFrame(render);};
 render(last);
}
function renderChapter(n,moveFocus=true) {
 clearMovie();movieTime=0;moviePosition(0);
 chapter=n;stage.dataset.shot=String(n);$('film-status').textContent=['СЦЕНА · ВСТРЕЧА','СЦЕНА · ПАМЯТЬ','СЦЕНА · ТИШИНА','СЦЕНА · ФИНАЛ'][n];
 const wording=data.template?window.LoveTemplates.chapters(data):book;const item={...book[n],...wording[n]};
 $('chapter-num').textContent='ГЛАВА 0'+(n+1)+' / 04';
 $('chapter').textContent=item.title; $('chapter').lang=data.language||'ru';$('scene-prose').lang=data.language||'ru';
 let prose=n===1&&data.memory?data.memory:n===3&&data.message?data.message:item.text;
 if(n===3&&data.from)prose+='\n\n'+data.from;
 const sceneProse=$('scene-prose');sceneProse.textContent=prose;
 if(!reduce.matches&&!moviePaused&&sceneProse.animate){
  sceneProse.getAnimations?.().forEach(a=>a.cancel());
  sceneProse.animate([{opacity:.18,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
   {duration:n===3?1450:650,easing:'cubic-bezier(.2,.75,.3,1)'});
 }
 drawCode(item.code);
 $('scene-art').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 240">'+stars+drawings[n]+'</svg>';
 Array.from($('steps').children).forEach((el,i)=>{el.setAttribute('aria-label','Глава '+(i+1)+': '+wording[i].title);if(i===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
 $('prev').disabled=n===0;$('prev').style.visibility=n===0?'hidden':'';
 $('next').textContent=n===3?(inPreview?'В мастерскую':'К обложке'):'Дальше';
 if(moveFocus)focus('chapter');
 if(!reduce.matches&&!moviePaused)movieFrame=requestAnimationFrame(runMovie);
}
book.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.className='step';b.setAttribute('aria-label','Глава '+(i+1)+': '+item.title);b.addEventListener('click',()=>renderChapter(i));$('steps').append(b);});
function cover(){
 stopAudio(true);clearMovie();cancelAnimationFrame(typedFrame);data=gift||normalize({});setTheme();inPreview=false;display('welcome');focus('play');
}
function play(preview=false){
 inPreview=preview;setTheme();display('stage');
 const local=preview?window.LoveStudio?.localSource():null;
 $('audio-msg').hidden=true;
 const file=local||(data.music!==false&&data.track!=='none'?(tracks[data.track]||tracks.original):null);
 stopAudio(true);if(file&&score.getAttribute('src')!==file)score.src=file;
 else if(!file&&score.getAttribute('src')){score.removeAttribute('src');score.load?.();}
 const photo=preview?window.LoveStudio?.photoSource?.():null;
 $('scene-photo').hidden=!photo;if(photo)$('scene-photo').src=photo;else $('scene-photo').removeAttribute('src');
 moviePaused=false;resumeSound=false;syncMovie();$('film-pause').hidden=reduce.matches;

 $('sound').hidden=!file;
 renderChapter(0);if(file)playAudio();
}
function edit(trigger){
 startedFrom=trigger||startedFrom;stopAudio(true);clearMovie();cancelAnimationFrame(typedFrame);display('editor');window.LoveStudio?.refresh();focus('editor-title');
}
function values(){
 const fields=new FormData(form);
 return normalize({to:fields.get('to'),from:fields.get('from'),memory:fields.get('memory'),message:fields.get('message'),theme:fields.get('theme'),music:fields.get('track')!=='none',template:fields.get('template'),background:fields.get('background'),mood:fields.get('mood'),language:fields.get('language'),pace:fields.get('pace'),track:fields.get('track'),finish:fields.get('finish'),accent:fields.get('accent')});
}
function validateGift(){
 const fields=form.elements;
 fields.to.setCustomValidity(''); fields.message.setCustomValidity('');
 if(!fields.to.value.trim())fields.to.setCustomValidity('Укажи, для кого это письмо.');
 if(!fields.message.value.trim())fields.message.setCustomValidity('Добавь хотя бы одну свою строчку.');
 return form.reportValidity();
}
function renderCover(){
 $('dedication').textContent=gift&&gift.to?gift.to:'КОЕ-ЧТО ЛИЧНОЕ';
 $('intro').textContent=gift&&gift.to?'Кто-то собрал это письмо специально для тебя.':'Есть вещи, которые трудно сказать вслух. Я попробую рассказать их строчками кода.';
 $('play-label').textContent=gift?'Открыть моё письмо':'Открыть письмо';
}
renderCover();
window.addEventListener('hashchange',()=>{
 gift=decode(location.hash);renderCover();cover();
});
setTheme();
$('brand-home').addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();cover();}});
$('play').addEventListener('click',()=>play());
$('create').addEventListener('click',()=>edit('create'));
$('nav-create').addEventListener('click',()=>edit('nav-create'));
$('editor-close').addEventListener('click',()=>{cover();if(startedFrom)focus(startedFrom);});
$('home').addEventListener('click',()=>inPreview?edit():cover());
$('prev').addEventListener('click',()=>{if(chapter>0)renderChapter(chapter-1);});
$('next').addEventListener('click',()=>chapter<3?renderChapter(chapter+1):inPreview?edit():cover());
function holdMovie(hold){
 if(moviePaused===hold)return;
 moviePaused=hold;syncMovie();clearMovie();
 if(hold){
  cancelAnimationFrame(typedFrame);
  resumeSound=!score.paused&&!score.ended;
  if(resumeSound)stopAudio();
  $('scene-prose').getAnimations?.().forEach(a=>a.pause());
 } else {
  $('scene-prose').getAnimations?.().forEach(a=>a.play());
  resumeTyping?.();
  if(resumeSound)playAudio();
  movieFrame=requestAnimationFrame(runMovie);
 }
}
$('film-pause').addEventListener('click',()=>holdMovie(!moviePaused));
document.addEventListener?.('visibilitychange',()=>{
 if(document.hidden&&view==='stage'&&!reduce.matches)holdMovie(true);
});
window.addEventListener('keydown',e=>{
 if(view!=='stage'||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,select,textarea'))return;
 if(e.key==='ArrowLeft'&&chapter>0){e.preventDefault();renderChapter(chapter-1);}
 if(e.key==='ArrowRight'&&chapter<3){e.preventDefault();renderChapter(chapter+1);}
});
function centerCamera(){stage.style.setProperty?.('--camera-x','0px');stage.style.setProperty?.('--camera-y','0px');}
stage.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches||moviePaused)return;
 const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
 stage.style.setProperty('--camera-x',((e.clientX-r.left)/r.width-.5)*24+'px');
 stage.style.setProperty('--camera-y',((e.clientY-r.top)/r.height-.5)*18+'px');
});
stage.addEventListener('pointerleave',centerCamera);
$('sound').addEventListener('click',()=>{if(moviePaused){resumeSound=!resumeSound;if(resumeSound)holdMovie(false);return;}if(score.paused||score.ended)playAudio();else stopAudio();});
$('preview').addEventListener('click',()=>{data=values();play(true);});
form.addEventListener('input',e=>{if(typeof e.target.setCustomValidity==='function')e.target.setCustomValidity('');$('share-result').hidden=true;});
form.addEventListener('submit',e=>{
 e.preventDefault();if(!validateGift())return;
 $('gift-url').value=url(values(),location.href);
 const telegram=new URL('https://t.me/share/url');telegram.searchParams.set('url',$('gift-url').value);telegram.searchParams.set('text','Для тебя ✦');
 $('telegram').href=telegram.href;$('telegram').hidden=!/^https?:$/.test(location.protocol);
 $('share-result').hidden=false;$('copy-status').textContent='';
 $('gift-url').focus();$('gift-url').select();
 if(location.protocol==='file:')$('copy-status').textContent='Этот адрес работает только на твоём устройстве. Для отправки сначала опубликуй сайт.';
});
$('copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText($('gift-url').value);$('copy-status').textContent='Ссылка скопирована.';}
 catch{$('gift-url').focus();$('gift-url').select();$('copy-status').textContent='Ссылка выделена. Скопируй её вручную.';}
});
window.addEventListener('pagehide',()=>{stopAudio();clearMovie();});
window.LoveApp={values,validateGift,tracks,chapters(gift){return LoveTemplates.chapters(gift).map((c,i)=>({...c,code:book[i].code}));},releaseSound(u){if(score.getAttribute('src')===u){stopAudio(true);score.removeAttribute('src');score.load?.();}}};
})();
