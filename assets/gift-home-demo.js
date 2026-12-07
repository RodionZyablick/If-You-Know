(function () {
  'use strict';

  const el=id=>document.getElementById(id);
  const model=window.LoveGiftMoments;
  const open=el('ge-example-play');
  const close=el('ge-example-close');
  const next=el('ge-example-next');
  const filmNext=el('ge-example-film-next');
  const poster=el('ge-example-cover');
  const film=el('ge-example-film');
  const player=el('ge-example-player');
  const wrapper=el('ge-example');
  if(!model||!open||!close||!next||!filmNext||!poster||!film||!player||!wrapper)return;

  const scripts=['gift-catalog','gift-film-editions','gift-objects','terminal-film'];
  const styles=['terminal-film','gift-film-editions','gift-objects'];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const seconds=el('ge-example-length');
  const image=el('ge-example-image');
  const caption=el('ge-example-title');
  const description=el('ge-example-note');
  const filmTitle=el('ge-example-film-title');
  const full=el('ge-example-full');
  const memory=new Map();
  const storage={
    getItem(key){
      if(memory.has(key))return memory.get(key);
      try{return window.localStorage.getItem(key);}
      catch{return null;}
    },
    setItem(key,value){
      memory.set(key,value);
      try{window.localStorage.setItem(key,value);}catch{}
    }
  };
  let loading=false;
  let generation=0;
  let current;
  let controller;
  let playerModules;
  let transition;

  function destination(item){
    return './terminal.html?demo='+encodeURIComponent(model.demoKey(item));
  }

  function display(item, animated=false){
    generation++;
    current=item;
    wrapper.dataset.moment=item.id;
    caption.textContent=item.title;
    description.textContent=item.note;
    image.setAttribute('src',model.photo(item));
    seconds.dateTime='PT'+item.duration+'S';
    seconds.textContent=model.formatDuration(item.duration);
    open.href=destination(item);
    full.href=open.href;
    filmTitle.textContent=item.title;
    if(animated&&!reduced.matches&&typeof caption.parentElement?.animate==='function'){
      transition?.cancel();
      transition=caption.parentElement.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
    }
  }

  function closeFilm(focus){
    controller?.destroy();
    controller=null;
    delete wrapper.dataset.open;
    film.hidden=true;
    poster.hidden=false;
    if(focus)focus.focus({preventScroll:true});
  }

  function showAnother(focus){
    if(!film.hidden)closeFilm();
    display(model.take(storage,current?.id),true);
    focus?.focus({preventScroll:true});
  }
  next.addEventListener('click',()=>showAnother(next));
  filmNext.addEventListener('click',()=>showAnother(next));
  close.addEventListener('click',()=>closeFilm(open));
  window.addEventListener('pageshow',event=>{
    if(event.persisted&&film.hidden)showAnother();
  });

  function loadStyle(name){
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href='./assets/'+name+'.css';
    const loaded=new Promise((resolve,reject)=>{
      link.addEventListener('load',resolve,{once:true});
      link.addEventListener('error',reject,{once:true});
    });
    document.head.append(link);
    return loaded;
  }

  async function loadPlayer(){
    const loadScripts=async()=>{for(const name of scripts)await import('./'+name+'.js');};
    await Promise.all([loadScripts(),...styles.map(loadStyle)]);
    return window.LoveTerminalFilm;
  }

  open.addEventListener('click',async event=>{
    if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(loading)return;
    const opening=generation;
    const selected=current;
    const link=open.href;
    loading=true;
    open.setAttribute('aria-busy','true');
    try{
      const engine=await (playerModules ||= loadPlayer());
      if(opening!==generation)return;
      controller=engine.mount(player,{
        data:model.data(selected),
        momentUrls:[model.photo(selected)],
        audioUrl:window.LoveGiftCatalog.trackPath(selected.track),
        muted:true
      });
      wrapper.dataset.open='true';
      poster.hidden=true;
      film.hidden=false;
      close.focus({preventScroll:true});
      controller.play();
    }catch{
      if(opening===generation)window.location.assign(link);
    }finally{
      loading=false;
      open.removeAttribute('aria-busy');
    }
  });

  function renderCollection(){
    const grid=el('ge-moments-grid');
    const filters=el('ge-moments-filters');
    const more=el('ge-moments-more');
    const status=el('ge-moments-status');
    if(!grid||!filters||!more||!status)return;
    let group='';
    let expanded=false;

    function card(item){
      const tile=document.createElement('article');
      tile.className='ge-moment-card';
      const image=document.createElement('img');
      image.src=model.photo(item);
      image.loading='lazy';
      image.decoding='async';
      image.alt='';
      image.width=1200;
      image.height=800;
      const body=document.createElement('div');
      const heading=document.createElement('h3');
      const open=document.createElement('a');
      open.href=destination(item);
      open.textContent=item.title;
      heading.append(open);
      const note=document.createElement('p');
      note.textContent=item.note;
      const use=document.createElement('a');
      use.className='ge-moment-use';
      use.href='./projects.html?moment='+encodeURIComponent(item.id)+'#gp-new';
      use.textContent='Взять за основу';
      use.setAttribute('aria-label','Взять за основу «'+item.title+'»');
      body.append(heading,note,use);
      tile.append(image,body);
      return tile;
    }

    function render(){
      const matches=group?model.items.filter(item=>item.group===group):model.items;
      const shown=expanded?matches:matches.slice(0,6);
      grid.replaceChildren(...shown.map(card));
      status.textContent='Показано историй: '+shown.length+' из '+matches.length+'.';
      more.hidden=shown.length===matches.length;
      if(!more.hidden)more.textContent='Показать все '+matches.length+' моментов';
    }

    filters.addEventListener('click',event=>{
      const button=event.target.closest('button[data-group]');
      if(!button||button.dataset.group===group)return;
      group=button.dataset.group;
      expanded=false;
      for(const control of filters.querySelectorAll('button'))control.setAttribute('aria-pressed',String(control===button));
      render();
    });
    more.addEventListener('click',()=>{
      expanded=true;
      const firstNew=grid.children.length;
      render();
      grid.children[firstNew]?.querySelector('a')?.focus({preventScroll:true});
    });
    filters.hidden=false;
    render();
  }

  display(model.take(storage));
  next.hidden=false;
  renderCollection();
})();
