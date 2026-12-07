(() => {
'use strict';
const $=id=>document.getElementById(id),form=$('gift-form'),f=form.elements;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const options=[
 ['orbit','Орбита'],['petals','Лепестки'],['city','Ночной город'],['dawn','Рассвет'],['stars','Звёзды'],['velvet','Бархат']
];
let frame=0,songRevision=0,previewURL=null,selectedAudio=null,photoRevision=0,photoURL=null,selectedPhoto=null;
function radio(list,name,value,label,desc,checked){
 const host=document.createElement('label');host.className=name+'-option';
 if(name==='background')host.dataset.background=value;
 const input=document.createElement('input');input.type='radio';input.name=name;input.value=value;input.checked=checked;host.append(input);
 const caption=document.createElement('strong');caption.textContent=label;host.append(caption);
 if(desc){const hint=document.createElement('span');hint.textContent=desc;host.append(hint);}
 list.append(host);
}
LoveTemplates.catalog.forEach(({id,label,description},i)=>radio($('template-list'),'template',id,label,description,i===0));
options.forEach(([id,label],i)=>radio($('background-list'),'background',id,label,'',i===0));
function fields(){
 return LoveShare.normalize({template:f.template.value,background:f.background.value,mood:f.mood.value,language:f.language.value,theme:f.theme.value,pace:f.pace.value,track:f.track.value,finish:f.finish?.value,accent:f.accent?.value,to:f.to.value,from:f.from.value,memory:f.memory.value,message:f.message.value});
}
function setText(id,value,hide=false){const el=$(id);el.textContent=value;if(hide)el.hidden=!value;}
function preview(animate=false){
 cancelAnimationFrame(frame);
 const v=fields(), list=LoveTemplates.chapters(v), msg=v.message||list[3].text;
 document.documentElement.dataset.theme=v.theme;document.documentElement.dataset.background=v.background;document.documentElement.dataset.finish=v.finish||'glass';
 $('live-art').dataset.background=v.background;$('live-art').dataset.finish=v.finish||'glass';$('live-art').setAttribute('style',v.accent?'--custom-accent:'+v.accent:'');
 $('live-title').lang=v.language;$('live-text').lang=v.language;
 setText('live-who',v.to||'КОЕ-ЧТО ЛИЧНОЕ');setText('live-title',list[3].title);setText('live-memory',v.memory,true);setText('live-from',v.from,true);
 if(!animate||reduced.matches){setText('live-text',msg);return;}
 const start=performance.now(),chars=Array.from(msg),duration=({slow:1650,normal:1000,fast:640}[v.pace]||1000);
 const loop=t=>{const n=Math.min(chars.length,Math.round((t-start)/duration*chars.length));setText('live-text',chars.slice(0,n).join(''));if(n<chars.length)frame=requestAnimationFrame(loop);};
 setText('live-text','');frame=requestAnimationFrame(loop);
}
function refresh(){preview(false);}
function syncExport(){
 $('export-options').hidden=!selectedAudio&&!selectedPhoto;
 $('include-song-label').hidden=!selectedAudio;
 $('include-photo-label').hidden=!selectedPhoto;
}
function notifyInput(el){el.dispatchEvent(new Event('input',{bubbles:true}));}
function suggest(){
 const {from,...v}=fields();
 f.message.value=LoveTemplates.generate(v);f.message.setCustomValidity('');
 // Mark any previous share link stale without resetting the typewriter effect.
 $('share-result').hidden=true;preview(true);$('draft-status').textContent='Черновик готов. Его можно отредактировать.';
}
form.addEventListener('input',e=>{
 if(e.target.id==='local-song'||e.isComposing)return;
 if(e.target===f.message)$('draft-status').textContent='';
 const limit={to:36,from:36,memory:100,message:220}[e.target.name];
 if(limit&&Array.from(e.target.value).length>limit){
  e.target.value=Array.from(e.target.value).slice(0,limit).join('');
  $('draft-status').textContent='Достигнут предел: '+limit+' символов.';
 }
 preview();
});
form.addEventListener('change',e=>{if(e.target.id!=='local-song'){ $('share-result').hidden=true;preview(); }});
$('generate').addEventListener('click',()=>{
 if(f.message.value.trim()&&!$('generate').dataset.confirm){$('generate').dataset.confirm='yes';$('generate').textContent='Заменить черновик?';$('draft-status').textContent='Твой текст пока не изменён. Нажми ещё раз, если хочешь заменить его.';return;}
 delete $('generate').dataset.confirm;$('generate').textContent='✦ Предложить текст';suggest();
});
form.addEventListener('input',e=>{if(e.target.id!=='local-song'&&$('generate').dataset.confirm){delete $('generate').dataset.confirm;$('generate').textContent='✦ Предложить текст';}});
$('local-song').addEventListener('change',async e=>{
 const rev=++songRevision,file=e.target.files[0];
 const status=$('song-status');
 if(previewURL){window.LoveApp.releaseSound(previewURL);URL.revokeObjectURL(previewURL);}
 previewURL=null;selectedAudio=null;$('include-song').checked=false;syncExport();
 if(!file){status.textContent='Личный трек убран. По ссылке доступна только музыка из каталога.';return;}
 status.textContent='Проверяю, может ли браузер проиграть этот трек…';
 const errors={'too-large':'Файл больше 24 МБ.','too-long':'Выбери песню не длиннее 15 минут.',timeout:'Браузер не успел открыть файл.',unsupported:'Браузер не поддерживает анализ.'};
 let metadata;
 try{metadata=await LoveMusic.probe(file);}catch(e){if(rev===songRevision)status.textContent=errors[e.code]||'Файл не проигрывается в этом браузере. Попробуй MP3.';return;}
 if(rev!==songRevision)return;
 previewURL=URL.createObjectURL(file);selectedAudio=file;$('include-song').checked=true;syncExport();
 status.textContent='Трек добавлен к показу. Подбираю настроение…';
 try{
  const info=await LoveMusic.analyze(file,metadata);if(rev!==songRevision)return;
  f.mood.value=info.mood;f.pace.value=info.pace;notifyInput(f.mood);
  status.textContent=(info.bpm?'Примерно '+Math.round(info.bpm)+' BPM. ':'')+'Своя музыка готова для предпросмотра и файла-подарка. По обычной ссылке останется трек из каталога.';
 }catch(e){
  if(rev===songRevision)status.textContent='Трек добавлен. Настроение и темп можно задать вручную. Чтобы отправить свою музыку, скачай файл-подарок.';
 }
});
$('local-photo').addEventListener('change',e=>{
 const rev=++photoRevision,file=e.target.files[0],status=$('photo-status'),image=$('live-image');
 if(photoURL)URL.revokeObjectURL(photoURL);photoURL=null;selectedPhoto=null;$('include-photo').checked=false;syncExport();image.src='./assets/letter-art.svg';$('live-art').classList.toggle('with-photo',false);
 if(!file){status.textContent='Фото убрано.';return;}
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){status.textContent='Выбери JPG, PNG или WebP до 5 МБ.';return;}
 const pending=URL.createObjectURL(file), test=new Image();
 test.onload=()=>{
  if(rev!==photoRevision){URL.revokeObjectURL(pending);return;}
  if(test.naturalWidth*test.naturalHeight>18e6){URL.revokeObjectURL(pending);status.textContent='Слишком большое разрешение. Уменьши фото до 18 Мп.';return;}
  selectedPhoto=file;photoURL=pending;$('include-photo').checked=true;syncExport();image.src=pending;$('live-art').classList.toggle('with-photo',true);
  status.textContent='Фото добавлено к предпросмотру и файлу-подарку. По обычной ссылке его не будет.';
 };
 test.onerror=()=>{URL.revokeObjectURL(pending);if(rev===photoRevision)status.textContent='Не получилось открыть изображение.';};test.src=pending;
});
$('portable').addEventListener('click',async()=>{
 if(!window.LoveApp.validateGift())return;
 const button=$('portable'),status=$('portable-status'),gift=window.LoveApp.values(),imageFile=$('include-photo').checked?selectedPhoto:null;
 let audioFile=$('include-song').checked?selectedAudio:null;
 button.disabled=true;status.textContent='Собираю отдельный файл-подарок…';
 try{
  if(!audioFile&&gift.music!==false&&gift.track!=='none'){
   const response=await fetch(window.LoveApp.tracks[gift.track]||window.LoveApp.tracks.original);
   if(!response.ok)throw Error('track');
   audioFile=await response.blob();
  }
  const done=await LovePortable.download({gift,chapters:window.LoveApp.chapters(gift),audioFile,imageFile});
  const media=[done.image?'фото':'',done.audio?'музыка':''].filter(Boolean).join(' и ');
  status.textContent='Файл готов ('+(done.bytes/1024/1024).toFixed(1)+' МБ; '+(media?'внутри '+media:'без фото и музыки')+'). Отправь скачанный HTML как документ.';
 }catch(error){
  const msg={'too-large':'Аудио и фото вместе слишком большие. Для итогового HTML предел 20 МБ. Попробуй укоротить песню или уменьшить фото.','unsupported-audio':'Для файла-подарка подойдёт MP3, WAV, OGG или M4A.','unsupported-image':'Для файла-подарка подойдёт JPG, PNG или WebP.','track':'Не удалось загрузить встроенный трек. Попробуй снова.'};
  status.textContent=msg[error.code||error.message]||'Не удалось собрать файл. Данные остались в редакторе.';
 }finally{button.disabled=false;}
});
window.LoveStudio={refresh,localSource:()=>previewURL,photoSource:()=>photoURL};
})();
