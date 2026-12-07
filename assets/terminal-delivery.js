(function (root, factory) {
  'use strict';
  const api = factory(root?.LoveGiftCatalog || (typeof module==='object'&&module.exports?require('./gift-catalog.js'):null));
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LoveTerminalDelivery = api;
})(typeof window !== 'undefined' ? window : null, function (catalog) {
  'use strict';
  const CATALOG = Object.freeze({ terminal:'terminal-score.mp3', original:'score.mp3', quiet:'mood-quiet.mp3', bright:'mood-bright.mp3', none:'' });
  const ID = /^[A-Za-z0-9_-]{22,48}$/;
  function trackPath(key) {
    const path=catalog?.trackPath(key);if(typeof path==='string')return path;
    const name = Object.hasOwn(CATALOG, key) ? CATALOG[key] : CATALOG.terminal;
    return name ? './assets/' + name : '';
  }
  function embeddedJson(value) {
    return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, ch => '\\u'+ch.charCodeAt(0).toString(16).padStart(4,'0'));
  }
  function validId(value){ return typeof value==='string'&&ID.test(value); }
  function isOldLink(hash){ return typeof hash==='string'&&hash.startsWith('#gift='); }
  function giftUrl(id, base){
    if(!validId(id)) throw new Error('Сервер вернул некорректный адрес.');
    const u=new URL('./terminal.html',base);u.searchParams.set('gift',id);return u.href;
  }
  function filelessUrl(draft, base, instance){
    const payload={...draft};
    checkOfflineStory(payload);
    if(payload.afterword){
      const text=typeof payload.afterword.text==='string'?payload.afterword.text.trim():'';
      if(text)payload.afterword={text};
      else delete payload.afterword;
    }
    const bytes=new TextEncoder().encode(JSON.stringify(payload));
    if(bytes.length>4300)throw new Error('Письмо слишком длинное для ссылки без загрузки. Сократи текст или опубликуй обычную ссылку.');
    const fragment=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const url=new URL('./terminal.html',base);
    if(instance)url.searchParams.set('delivery',instance);
    url.hash='film='+fragment;return url.href;
  }
  const messageKey=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
  function giftMessages(data){
    return (data.scenes||[]).flatMap(scene=>scene.lines||[]).concat(
      data.story?.cover||'',data.afterword?.text||'',...(data.story?.envelopes||[]).map(row=>row.text||'')
    ).map(value=>String(value).trim()).filter(messageKey);
  }
  function personalDelivery(data,examples=new Set()){
    const recipient=String(data.recipient??'').trim();
    if(!messageKey(recipient))throw new Error('Добавь имя или личное обращение в поле «Для кого» на вкладке «Сцены».');
    const texts=giftMessages(data);
    if(!texts.length)throw new Error('Добавь своё послание в одну из глав или в конверт.');
    const personal=texts.find(value=>!examples.has(messageKey(value)));
    if(!personal)throw new Error('Добавь хотя бы одну свою фразу. Сейчас в подарке только текст из примеров.');
    const title=String(data.coverTitle||data.scenes?.find(scene=>scene.title?.trim())?.title||'Личное письмо').trim();
    return {recipient,title,excerpt:personal.slice(0,96)+(personal.length>96?'…':'')};
  }
  function deliveryLabel(details){
    return details?'Для '+details.recipient+' · '+details.title+' · «'+details.excerpt+'»':'';
  }
  function checkOfflineStory(data) {
    if (data.story?.envelopes?.some(row=>row.opensAt != null)) {
      throw new Error('Конверты с датой открытия требуют опубликованной ссылки. Для черновика можно скачать .gift.json.');
    }
    if (data.story?.replies) throw new Error('Ответ получательницы доступен по опубликованной ссылке.');
  }
  function readFileless(hash){
    if(!hash?.startsWith('#film='))return null;
    const wire=hash.slice(6);
    if(wire.length>5750||wire.length%4===1||!/^[-_a-zA-Z0-9]+$/.test(wire))return null;
    try{
      const b=atob(wire.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-wire.length%4)%4));
      const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(b,c=>c.charCodeAt(0))));
      if(!value || !Array.isArray(value.scenes) || !value.scenes.length || value.scenes.length>12 || value.scenes.some(x=>!x||!Array.isArray(x.lines)))return null;
      return value;
    }catch{return null;}
  }
  function safeMediaPath(path,id,expected) {
    if(typeof path!=='string'||!validId(id))return '';
    const prefix='/api/terminal/gifts/'+id+'/';
    if(!path.startsWith(prefix))return '';
    const suffix=path.slice(prefix.length);
    if(!/^(audio|photo|voice|voice[23]|moment[1-5])$/.test(suffix))return '';
    return (!expected||suffix===expected)?path:'';
  }
  function formFor(data, audio, photo, moments=[], voice=null, delivery=null, extraVoices=[]) {
    const form=new FormData(); form.set('data', JSON.stringify(data));
    if(delivery) form.set('delivery',JSON.stringify(delivery));
    if(audio) form.set('audio',audio); if(photo) form.set('photo',photo); if(voice) form.set('voice',voice);
    for(let i=0;i<2;i++){
      if(extraVoices[i]&&data.story&&data.scenes?.some(scene=>scene.chapter?.voiceSlot===i+2))form.set('voice'+(i+2),extraVoices[i]);
    }
    const referenced=photoSlots(data);
    for(let i=0;i<5;i++)if(moments[i]&&referenced.has(i+1))form.set('moment'+(i+1),moments[i]);
    return form;
  }
  function photoSlots(data) {
    const sceneSlots=(data.scenes||[]).flatMap(scene=>data.story?[scene.photoSlot,scene.chapter?.stampSlot]:[scene.photoSlot]);
    return new Set([...sceneSlots,data.story?.stampSlot].filter(Boolean));
  }
  function checkFile(kind,file) {
    if(!file) return;
    const cap = (kind==='audio'?12:kind==='voice'?6:kind==='moment'||kind.startsWith('voice')?2:3)*1024*1024;
    const isSound=kind==='audio'||kind.startsWith('voice');
    const extension = isSound ? /\.(mp3|wav|ogg|m4a|webm)$/i : /\.(jpe?g|png|webp)$/i;
    if (!extension.test(file.name||'')) throw new Error(isSound ? 'Выбери MP3, WAV, OGG, M4A или WebM.' : 'Выбери JPG, PNG или WebP.');
    if (!file.size || file.size > cap) throw new Error(kind==='audio' ? 'Размер трека: до 12 МБ.' : kind==='voice'?'Размер голоса: до 6 МБ.': kind==='moment'?'Размер фото для сцены: до 2 МБ.':kind.startsWith('voice')?'Размер дополнительной записи: до 2 МБ.':'Размер фотографии: до 3 МБ.');
  }
  function standalone({ css, player, data, audioUrl, photoUrl, momentUrls, voiceUrl, extraVoiceUrls }) {
    return '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Если бы ты знала</title>' +
      '<style>'+css.replace(/<\/style/gi,'<\\/style')+'</style><body><main class="th-standalone"><button type="button" id="play" class="th-btn th-primary">Смотреть фильм</button><div id="film"></div><p class="th-watermark">Если бы ты знала</p></main><div id="intro"></div>' +
      '<script id="payload" type="application/json">'+embeddedJson({data,audioUrl,photoUrl,momentUrls,voiceUrl,extraVoiceUrls})+'</script>' +
      '<script>'+player.replace(/<\/script/gi,'<\\/script')+'</script><script>' +
      'const data=JSON.parse(document.getElementById("payload").textContent);const dest=document.getElementById("film");const story=data.data.story&&window.LoveGiftStory;const controller=story?window.LoveGiftStory.mount(dest,data):window.LoveTerminalFilm.mount(dest,data);' +
      'const button=document.getElementById("play"),main=document.querySelector("main");if(window.LoveGiftIntro&&data.data.intro&&data.data.intro.kind!=="none"){main.inert=true;window.LoveGiftIntro.mount(document.getElementById("intro"),{intro:data.data.intro,recipient:data.data.recipient,onComplete:function(){main.inert=false;button.focus()}})}' +
      'if(story)button.hidden=true;button.addEventListener("click",function(){this.hidden=true;controller.play()});</script></body></html>';
  }
  return Object.freeze({ trackPath, embeddedJson, validId, isOldLink, giftUrl, filelessUrl, readFileless, safeMediaPath, formFor, photoSlots, giftMessages, messageKey, personalDelivery, deliveryLabel, checkFile, checkOfflineStory, standalone });
});
