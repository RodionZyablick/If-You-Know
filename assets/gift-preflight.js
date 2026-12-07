/* Delivery preflight describes this draft, without fetching or publishing it. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.LoveGiftPreflight=api;})(typeof window==='undefined'?null:window,function(){
  'use strict';
  function inspect({data={},files={},momentFiles=[],voiceDuration,online=false}={}){
    const scenes=Array.isArray(data.scenes)?data.scenes:[];
    const slots=[...new Set(scenes.map(s=>s?.photoSlot).filter(x=>Number.isInteger(x)&&x>=1&&x<=5))].sort((a,b)=>a-b);
    const missing=slots.filter(i=>!momentFiles[i-1]);
    const unused=momentFiles.flatMap((f,i)=>f&&!slots.includes(i+1)?[i+1]:[]);
    const hasVoice=Boolean(files.voice);
    const afterword=data.afterword;
    const hasAfterword=Boolean(afterword?.text?.trim()||afterword?.photo&&files.photo||afterword?.voice&&files.voice);
    const track=files.audio?'свой трек':data.track==='none'?'без музыки':'трек из каталога';
    const personal=Boolean(files.audio||files.photo||hasVoice||(slots.length>missing.length));
    const warnings=[];
    if(missing.length)warnings.push('Без фото остались назначенные кадры: '+missing.join(', ')+'. Там будет рисунок или фото для финала.');
    if(unused.length)warnings.push('Фото без сцены не попадут в подарок: '+unused.join(', ')+'. Они останутся в файле проекта.');
    if(scenes.some(scene=>!momentFiles[scene?.photoSlot-1]&&!(scene?.lines||[]).some(text=>typeof text==='string'&&text.trim())))warnings.push('Есть сцены без текста и фото. Проверь, что это задумано.');
    if(afterword?.photo&&!files.photo)warnings.push('Для сюрприза отмечено фото, но личный кадр не добавлен.');
    if(afterword?.voice&&!hasVoice)warnings.push('Для сюрприза отмечен голос, но голосовое не добавлено.');
    if(hasVoice&&!afterword?.voice&&Number.isFinite(voiceDuration)&&Number(data.voiceStart||0)+voiceDuration>Number(data.duration||0)+.2)warnings.push('Голос длиннее оставшейся части фильма. Перенеси его начало или увеличь длительность.');
    if(!online&&personal)warnings.push('Онлайн-публикация сейчас недоступна. Чтобы сохранить личные файлы, скачай HTML-подарок.');
    const details=[
      'В фильме: '+scenes.length+' сцен; '+track+'; '+(slots.length-missing.length)+' фото в сценах'+(files.photo?' и отдельное финальное фото':'')+'.',
      hasVoice?(afterword?.voice?'Голосовое откроется в сюрпризе после фильма.':'Голос начнётся на '+Number(data.voiceStart||0).toLocaleString('ru')+' секунде. Музыка на это время приглушится.'):'Отдельная голосовая дорожка не добавлена.',
      ...(hasAfterword?['Сюрприз откроется по кнопке после последней сцены.']:[]),
      online?'Короткая ссылка: выбранные файлы попадут к зрителю после публикации. Доступ получит любой со ссылкой.':'Короткая ссылка с вложениями: недоступна.',
      'Ссылка без загрузки: текст, эффект и трек из каталога. Личные фото, трек и голос не входят.',
      'HTML-подарок: выбранные файлы включены. Открывай его в браузере, а не во встроенном предпросмотре мессенджера.'
    ];
    return {title:warnings.length?'Есть что проверить перед отправкой.':'У черновика нет обнаруженных пропусков.',details,warnings};
  }
  return Object.freeze({inspect});
});
