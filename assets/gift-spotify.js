(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;if(!root)return;
  const document=root.document;
  const search=document.getElementById('gl-spotify-search');
  const listen=document.getElementById('gl-spotify-listen');
  const status=document.getElementById('gl-spotify-status');
  const shell=document.getElementById('gl-spotify-player');
  if(!search||!listen||!status||!shell)return;
  search.addEventListener('submit',event=>{
    event.preventDefault();
    const href=api.searchUrl(document.getElementById('gl-spotify-name').value);
    if(!href)return;
    // Local tab only navigates on explicit Search; no per-keystroke requests.
    root.location.assign(href);
  });
  listen.addEventListener('submit',event=>{
    event.preventDefault();
    const key=api.trackId(document.getElementById('gl-spotify-url').value);
    if(!key){status.textContent='Вставь ссылку на песню из Spotify: open.spotify.com/track/…';return;}
    const frame=document.createElement('iframe');
    frame.src='https://open.spotify.com/embed/track/'+key;
    frame.title='Отдельный проигрыватель Spotify';
    frame.allow='encrypted-media; fullscreen';
    frame.referrerPolicy='no-referrer';
    frame.width='100%';frame.height='152';frame.className='gl-spotify-frame';
    const fallback=document.createElement('a');
    fallback.href='https://open.spotify.com/track/'+key;fallback.target='_blank';fallback.rel='noopener noreferrer';
    fallback.textContent='Открыть трек в Spotify';shell.replaceChildren(frame,fallback);
    status.textContent='Плеер открыт отдельно. Этот трек не добавлен в подарок.';
  });
})(typeof window!=='undefined'?window:null,function(){
  'use strict';
  const host='https://open.spotify.com';
  function searchUrl(value){
    const term=typeof value==='string'?value.trim().slice(0,120):'';
    return term?host+'/search/'+encodeURIComponent(term):'';
  }
  function trackId(value){
    try {
      const u=new URL(String(value).trim());
      if(u.origin!==host||u.username||u.password)return '';
      return /^\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?track\/([a-z\d]{22})\/?$/i.exec(u.pathname)?.[1]||'';
    }catch{return '';}
  }
  return Object.freeze({searchUrl,trackId});
});
