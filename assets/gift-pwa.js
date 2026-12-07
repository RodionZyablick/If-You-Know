(function(){
  'use strict';
  const button=document.getElementById('gift-install');
  const hint=document.getElementById('gift-install-hint');
  const recipient=new URL(location.href).searchParams.has('gift')||/^#(?:film|gift)=/.test(location.hash);
  if(recipient){if(button)button.hidden=true;return;}
  if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{});
  let before=null;
  const already=window.matchMedia?.('(display-mode: standalone)')?.matches||navigator.standalone;
  if(already&&button)button.hidden=true;
  window.addEventListener('beforeinstallprompt',e=>{if(!button||already)return;e.preventDefault();before=e;button.hidden=false;});
  button?.addEventListener('click',async()=>{
    if(!before){if(hint){hint.hidden=false;hint.textContent='На Android открой сайт в Chrome и в меню выбери «Установить приложение» или «Добавить на главный экран», если пункт доступен.';}return;}
    const request=before;before=null;
    try{await request.prompt();const result=await request.userChoice;if(result?.outcome==='accepted')button.hidden=true;}catch{if(hint){hint.hidden=false;hint.textContent='Попробуй пункт установки в меню браузера.';}}
  });
  window.addEventListener('appinstalled',()=>{before=null;if(button)button.hidden=true;if(hint)hint.hidden=true;});
})();
