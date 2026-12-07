(function(){
  'use strict';
  const area=document.getElementById('gg-cards');
  const api=window.LoveGiftPresets;
  if(!area||!api?.list)return;
  const palette={
    everyday:['#ffcddd','#6b2c4d','#211324','M60 80 24 51C5 32 19 14 37 17c11 1 20 8 23 16 3-8 12-15 23-16 18-3 32 15 13 34L60 80Zm0-47L36 55l24 25 24-25-24-22Z'],
    terminal:['#ffd1ab','#794436','#1c1517','M60 28 44 15 25 19 13 33l4 22 19 17 24 17 26-17 18-18 3-21-15-14-19-4-13 13Zm0 0-26 8-21-3m47-5 25 8 22-3M17 55l43-11 44 10M36 72l24-28 26 28m-26 17V44'],
    rain:['#b8e3ff','#24516b','#111b2b','M15 68 63 27m-29 49 45-38m-26 44L89 51m-7 26 18-16M32 30l13-11m37 8 15-13M20 83h72m-64 6h50'],
    moon:['#d8d1ff','#45336f','#151429','M77 12A41 41 0 1 0 98 68 44 44 0 0 1 77 12Zm22 8 1 6 6 1-6 1-1 6-2-6-5-1 5-1 2-6ZM93 44v9m-4-5h8'],
    stars:['#dbd9ff','#444587','#12142c','M12 66 39 37l23 19 44-25m-67 6 17-21m6 40 16 26 28-21M12 62v8m-4-4h8m89-8v6m-3-3h6M79 77v10m-5-5h10'],
    orbit:['#e9d2ff','#4a3b75','#161326','M25 20 50 31l13-13 19 27 20 8-15 18-31 3-16-25-15-29ZM15 61c13-25 57-41 88-37M11 70c29 15 76-5 97-21']
  };
  // Original, hand-drawn cover glyphs; each depicts a different story object.
  const coverGlyphs={
    sunday:['M22 33h59v17a26 26 0 0 1-26 26H48a26 26 0 0 1-26-26Zm59 4h11a10 10 0 0 1 0 20H80M15 81h91M42 24c-8-8 9-12 1-22m14 22c-8-8 9-12 1-22m14 22c-8-8 9-12 1-22','#ffd0a1','#88494a','#2b1721','soft'],
    'first-glance':['M12 48C29 23 51 18 60 18s31 5 48 30C90 70 69 77 60 77s-31-7-48-29Z M74 48a14 14 0 1 1-28 0 14 14 0 0 1 28 0ZM57 16l3-12 3 12m27 8 9-10m-69 92 5-14','#c8d5ff','#4c49a0','#19182e','orbit'],
    'little-lights':['M46 48a15 15 0 1 1 28 0L67 59v9H53v-9l-7-11ZM54 74h12m-8 5h4M60 10v12m34 1-9 9m22 13H93M26 23l9 9M13 45h14M27 70l11-9m55 9-11-9','#ffd995','#a86232','#2c1b16','soft'],
    homeward:['M13 76h94M29 76V48L59 24l31 24v28M20 51l39-32 40 32M49 76V58h22v18M16 84c32 0 26 12 42 12m11-96 3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z','#ffcca3','#a65a40','#321e24','horizon'],
    'real-days':['M19 17h83v63H19Zm8 8h67v47H27Zm54 47 15 9M38 59l14-15 12 9 11-17 15 23m-22-24a5 5 0 1 1-10 0 5 5 0 0 1 10 0M43 86h33','#f2e2d5','#826052','#292227','grid'],
    'two-clocks':['M57 41a23 23 0 1 1-46 0 23 23 0 0 1 46 0Zm53 19a23 23 0 1 1-46 0 23 23 0 0 1 46 0ZM34 26v16l11 4m42-1v15l-10 9M21 75h13m55-53h13','#c0d7ff','#35558c','#17283b','orbit'],
    postcard:['M12 20h96v58H12Zm44 5v48m22-45h19v17H78ZM19 56l9-11 7 7 4-4 9 8m17 0h30m-30 8h30M40 30a4 4 0 1 1-8 0 4 4 0 0 1 8 0','#ffe0ad','#936445','#30221b','horizon'],
    'voice-note':['M50 39v-14a10 10 0 0 1 20 0v20a10 10 0 0 1-20 0v-6Zm32 1v5a22 22 0 0 1-44 0v-5m22 28v15m-14 1h28M13 42v13m9-15v17m78-17v17m9-15v13','#c4eef1','#316c74','#0e2931','grid'],
    countdown:['M34 14h52m-52 72h52M41 15v10c0 13 9 18 19 25 10-7 19-12 19-25V15M41 86V75c0-13 9-18 19-25 10 7 19 12 19 25v11M46 77l14-10 14 10M50 30h20','#ffdaa2','#9f542f','#2e1a17','orbit'],
    'same-sky':['M11 68h98m-98 8h98m-80-8a31 31 0 0 1 62 0M60 21v9m38 6-6 6M22 36l6 6m-8 45h80','#d9c9ff','#57579d','#20253f','horizon'],
    backstage:['M11 17h98v12H11zm3 13h41c-1 22-12 43-37 52M106 30H65c1 22 12 43 37 52M20 37c1 15 4 22 9 28m9-28c-1 10-2 21-6 26m68-26c-1 15-4 22-9 28m-9-28c1 10 2 21 6 26M33 83h54','#ffc8cb','#834668','#2b152a','soft'],
    detour:['M13 77 30 57l21 7 12-19-15-16 15-15 18 13-9 19 17 12 16-15M17 73a4 4 0 1 1-8 0 4 4 0 0 1 8 0m92-32a4 4 0 1 1-8 0 4 4 0 0 1 8 0M23 23v10m-5-5h10m69 48v10m-5-5h10','#ffde91','#9b6b34','#332417','grid'],
    'shared-silence':['M24 35h72v38H24Zm7-8h58l7 8H24Zm3 49v9m52-9v9M60 35v38m-25-8h15m20 0h15M80 22a13 13 0 1 1 7-18 17 17 0 0 0-7 18Z','#b9d6ed','#415d83','#202739','horizon'],
    team:['M16 30h41v25H16Zm47 17h41v25H63ZM28 42h16m-8-7v14m37 10h20m0-3 4 3-4 3M25 66l15 14 13-11m24-39 12-12 13 10','#fcdf9e','#947539','#352319','grid'],
    'open-door':['M31 82V21a3 3 0 0 1 3-3h52a3 3 0 0 1 3 3v61m-63 0h69M37 24l38-10v73L37 81Zm28 26h4m14-17h10m-10 10h15m-15 10h11','#f5d7b8','#9c5141','#312122','soft'],
    anniversary:['M13 22c20-5 32 0 47 12 15-12 27-17 47-12v52c-18-1-34 2-47 12-13-10-29-13-47-12Zm47 12v50M24 38c10-1 19 2 26 7m-26 4c10-1 19 2 26 7m20-11c7-5 16-8 26-7m-26 18c7-5 16-8 26-7','#ffe0d1','#a95667','#371d2a','soft'],
    birthday:['M23 52h74v25H23Zm7 0v-9h60v9m-67 9c7 10 13-8 21 0s14 8 22 0 14 8 21 0m-72 18h90M44 41V30m16 11V24m16 17V30M44 26c-4-4 2-10 2-10s4 6-2 10m16-6c-4-4 2-10 2-10s4 6-2 10m16-6c-4-4 2-10 2-10s4 6-2 10','#ffe0ad','#b75c5e','#351d26','party'],
    'new-chapter':['M30 12h47l15 15v59H30Zm47 0v15h15M42 37h36M42 48h31M42 59h23m15 14 22-22 7 7-22 22-10 2 3-9Z','#fbe2bd','#8d6946','#312822','grid'],
    'thank-you':['M22 70 15 52l11-9 14 13h26l9 8-9 8H51m18-2 20-19a8 8 0 0 1 11 12L77 87H42L22 70Zm22-31 6 5 9-12m19 8 5 4 7-10M60 18v-8m13 14 6-6m-31 6-6-6','#ffdbbb','#955855','#35202a','soft'],
    milestone:['M29 84V15m2 6c19-13 31 11 52 0v33c-22 10-33-13-52 0m-12 31h47m32-62 4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1Z','#ffe295','#a97630','#33261b','party'],
    rose:['M60 47c-20-8-26-19-20-27 5-7 15-4 20 3 6-7 13-12 20-3 6 8-2 19-20 27Zm0 0v39m0-9c-17 0-25-11-25-18 12 0 19 5 25 12m0-10c15 0 23-9 23-17-11 1-18 5-23 11','#ffd9e1','#8b4071','#341725','soft'],
    butterfly:['M60 49C44 16 20 15 13 29c-5 16 4 28 27 31-14 8-14 23-3 27 9 2 21-12 23-28 3 16 15 30 24 28 11-4 11-19-3-27 23-3 32-15 27-31-7-14-31-13-48 20Zm0 0-7-22m7 22 7-22','#ffd8ee','#88527e','#2c1935','party'],
    diamond:['M17 38 37 18h46l20 20-43 49-43-49Zm0 0h86M37 18l10 20 13-20 13 20 10-20M47 38l13 49 13-49','#d7ccff','#6668a8','#222442','orbit'],
    planet:['M87 50a27 27 0 1 1-54 0 27 27 0 0 1 54 0ZM31 49C17 55 9 62 13 67c6 9 37 6 68-8s48-28 42-33c-4-4-17-3-33 1M20 27l4-8m-8 4 12 2','#c6dcff','#515c9e','#222542','orbit'],
    infinity:['M60 50C44 20 21 27 17 43c-5 19 18 38 43 7 24-31 48-12 43 7-4 16-27 23-43-7Z','#f8bcf2','#84377f','#321839','grid'],
    snowflake:['M60 12v76M27 31l66 38M27 69l66-38m-43-8 10 9 10-9m-20 54 10-9 10 9M31 44l13-3-3-13m48 28-13 3 3 13M31 56l13 3-3 13m48-28-13-3 3-13','#d3f5fb','#4b728b','#1b3346','party'],
    crane:['M17 66 48 47 60 21l8 23 22-12-4 20 23 14-41 2-7 16-10-16-34-2Zm31-19 20 21m-8-47 2 29 24 2m-35 16 11-18 6 18','#f1d5b4','#84694a','#2e241d','horizon']
  };
  const ns='http://www.w3.org/2000/svg';
  const elt=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n;};
  const forModel={heart:'Каркасное сердце',rain:'Дождь',moon:'Луна',stars:'Созвездие',orbit:'Орбиты',rose:'Роза',butterfly:'Бабочка',diamond:'Кристалл',planet:'Планета',infinity:'Бесконечность',snowflake:'Снежинка',crane:'Журавлик'};
  const categories=[['all','Все'],['love','Романтика'],['distance','На расстоянии'],['friendship','Дружба'],['occasion','Повод'],['favorite','Избранное']];
  const originalCategory={everyday:'love',terminal:'love',rain:'love',moon:'distance',orbit:'love',stars:'love'};
  const byStyle={amber:palette.terminal,blush:palette.everyday,noir:palette.rain,celestial:palette.moon,paper:['#ffe3bb','#895758','#261a26']};
  const forObject={heart:'everyday',stars:'stars',rain:'rain',moon:'moon',orbit:'orbit'};
  const filters=document.getElementById('gg-filters'),search=document.getElementById('gg-search'),status=document.getElementById('gg-result-count'),random=document.getElementById('gg-random');
  const limit=Number(area.dataset.limit)||api.list.length;
  const key='love.gallery.favorites.v1';
  let favorite=new Set(), category='all', lastRandom='';
  try{const arr=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(arr))favorite=new Set(arr.filter(id=>typeof id==='string'));}catch{}
  if(filters){
    const requested=new URL(location.href).searchParams.get('category');
    if(categories.some(([id])=>id===requested))category=requested;
  }
  function cat(p){return p.category||originalCategory[p.id]||'love';}
  function labelFor(id){return categories.find(([value])=>value===id)?.[1]||'';}
  function simplify(value){return value.toLowerCase().replaceAll('ё','е').normalize('NFC');}
  function matching(){
    const terms=simplify(search?.value||'').trim().split(/\s+/).filter(Boolean);
    return api.list.filter(p=>{
      if(category==='favorite'&&!favorite.has(p.id))return false;
      if(category!=='all'&&category!=='favorite'&&cat(p)!==category)return false;
      const description=simplify([p.title,p.description,labelFor(cat(p)),forModel[p.motif]].join(' '));
      return terms.every(x=>description.includes(x));
    });
  }
  function svgNode(tag,attrs){
    const node=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    return node;
  }
  function artFor(item,variant){
    const chosen=palette[item.id],native=coverGlyphs[item.id], ins=coverGlyphs[item.motif];
    const [ink,light,bg]=variant?window.LoveGalleryMixes.palette(item.look):native?native.slice(1,4):chosen||byStyle[item.look]||palette.orbit;
    const d=variant?(ins?.[0]||(palette[forObject[item.motif]]||palette.orbit)[3]):native?.[0]||chosen?.[3]||ins?.[0]||(palette[forObject[item.motif]]||palette.orbit)[3];
    const pattern=variant?ins?.[4]||({heart:'soft',rain:'horizon',moon:'orbit',orbit:'orbit',stars:'party'}[item.motif]||'grid'):native?.[4]||({everyday:'soft',terminal:'grid',rain:'horizon',moon:'orbit',stars:'party',orbit:'orbit'}[item.id]||'grid');
    const art=elt('div','gg-card-art');
    art.dataset.pattern=pattern;
    art.style.setProperty('--gg-ink',ink);art.style.setProperty('--gg-light',light);art.style.setProperty('--gg-base',bg);
    const svg=svgNode('svg',{viewBox:'0 0 120 100','aria-hidden':'true','focusable':'false'});
    const glyph=svgNode('path',{d,fill:'none',stroke:'currentColor','stroke-width':variant?1.45:1.35,'stroke-linejoin':'round','stroke-linecap':'round',class:'gg-cover-glyph'});
    svg.append(svgNode('path',{d:'M9 22V9h13m76 0h13v13m0 55v13H98m-76 0H9V77',fill:'none',stroke:'currentColor','stroke-width':'.55','stroke-opacity':'.58',class:'gg-cover-frame'}),glyph);
    const seed=Array.from(variant?item.title:item.id).reduce((h,c)=>((h*33+c.codePointAt(0))>>>0),5381);
    for(let i=0;i<5;i++){
      const x=9+((seed>>>(i*3))%100),y=(i%2?8:87)+((seed>>>(i+4))%6);
      svg.append(svgNode('circle',{cx:x,cy:y,r:i%3===0?'.9':'.55',fill:'currentColor',opacity:i%2===0?'.58':'.3',class:'gg-cover-dot'}));
    }
    art.append(svg,elt('span','gg-model-label',variant?(forModel[item.motif]||'3D-рисунок'):(native?'Иллюстрация истории':forModel[item.motif]||'Личный кадр')));
    return art;
  }
  function cardFor(item){
    const card=elt('article','gg-card'),art=artFor(item),info=elt('div','gg-card-info');
    if(filters){
      const star=elt('button','gg-star');star.type='button';
      function check(){const saved=favorite.has(item.id);star.textContent=saved?'★':'☆';star.setAttribute('aria-pressed',String(saved));star.setAttribute('aria-label',(saved?'Убрать из избранного: ':'В избранное: ')+item.title);}
      check();
      star.addEventListener('click',()=>{
        if(favorite.has(item.id))favorite.delete(item.id);else favorite.add(item.id);
        try{localStorage.setItem(key,JSON.stringify([...favorite]));}catch{}
        if(category==='favorite'){render();filters.querySelector('[aria-pressed="true"]')?.focus();}else check();
      });
      art.append(star);
    }
    info.append(elt('p','gg-eyebrow',labelFor(cat(item))),elt(filters?'h2':'h3','gg-title',item.title),elt('p','',item.description));
    const actions=elt('div','gg-card-actions'), demo=elt('a','btn secondary','Смотреть демо'), edit=elt('a','btn primary','Взять за основу');
    demo.href='./terminal.html?demo='+encodeURIComponent(item.id);edit.href='./terminal.html?studio=1&p='+encodeURIComponent(item.id);
    demo.setAttribute('aria-label','Смотреть демо «'+item.title+'»');edit.setAttribute('aria-label','Взять за основу «'+item.title+'»');
    actions.append(demo,edit);info.append(actions);card.append(art,info);return card;
  }
  const mixes=window.LoveGalleryMixes;
  const mixPanel=document.getElementById('gg-mixer'),mixCount=document.getElementById('gg-mix-count'),mixStory=document.getElementById('gg-mix-story'),mixNew=document.getElementById('gg-mix-new'),mixResult=document.getElementById('gg-mix-result');
  let mixPreset='',recipe=null;
  const nextMix=mixes?.sequence(Math.floor(Math.random()*(mixes?.recipes.length||1)));
  function renderMixer(shown){
    if(!mixes||!mixPanel||!mixStory||!mixNew||!mixResult)return;
    mixPanel.hidden=false;
    if(mixCount)mixCount.textContent=String(mixes.count(api.list));
    const old=mixPreset;
    if(!shown.some(p=>p.id===mixPreset))mixPreset=shown[0]?.id||'';
    mixStory.replaceChildren(...shown.map(p=>{const option=elt('option','',p.title);option.value=p.id;return option;}));
    mixStory.value=mixPreset;
    mixStory.disabled=mixNew.disabled=!mixPreset;
    if(!mixPreset){mixResult.replaceChildren(elt('p','gg-empty','В этом разделе пока нет подходящего сюжета.'));return;}
    if(!recipe||!old)recipe=nextMix();
    paintMix();
  }
  function paintMix(){
    const preset=api.list.find(p=>p.id===mixPreset);
    if(!preset||!recipe)return;
    const card=elt('article','gg-mix-card'),art=artFor(recipe,true),body=elt('div','gg-mix-copy');
    const info=elt('div','gg-mix-scene');
    const eyebrow=elt('p','gg-eyebrow','СЮЖЕТ · '+preset.title);
    const title=elt('h3','gg-mix-title',recipe.title);
    const tags=elt('ul','gg-mix-tags');
    const parts=[...mixes.fields];
    for(const field of parts){
      const text=mixes.label(field,recipe[field]);
      if(!text)continue;
      tags.append(elt('li','',field==='introKind'&&recipe[field]!=='none'?'Интро: '+text:text));
    }
    const actions=elt('div','gg-card-actions'), demo=elt('a','btn secondary','Смотреть вариант'), edit=elt('a','btn primary','Открыть в студии');
    demo.href=mixes.url(preset.id,recipe,'demo'); edit.href=mixes.url(preset.id,recipe,'studio');
    actions.append(demo,edit);info.append(eyebrow,title,tags);body.append(info,actions);card.append(art,body);
    mixResult.replaceChildren(card);
  }
  if(mixes&&mixPanel&&mixStory&&mixNew){
    mixStory.addEventListener('change',()=>{mixPreset=mixStory.value;paintMix();});
    mixNew.addEventListener('click',()=>{recipe=nextMix();paintMix();});
  }
  function render(){
    const shown=matching();
    area.replaceChildren(...shown.slice(0,limit).map(cardFor));
    if(status)status.textContent='Шаблонов: '+shown.length;
    if(random)random.disabled=!shown.length;
    if(!shown.length)area.append(elt('p','gg-empty',category==='favorite'?'Здесь появятся шаблоны, которые ты отметил звёздочкой.':'Ничего не найдено. Попробуй другое слово или раздел.'));
    renderMixer(shown);
    if(filters)for(const btn of filters.children)btn.setAttribute('aria-pressed',String(btn.dataset.category===category));
  }
  if(filters){
    for(const [id,label] of categories){
      const btn=elt('button','gg-chip',label);btn.type='button';btn.dataset.category=id;
      btn.addEventListener('click',()=>{category=id;render();});filters.append(btn);
    }
    search?.addEventListener('input',render);
    random?.addEventListener('click',()=>{
      const shown=matching(),alternatives=shown.filter(p=>p.id!==lastRandom),pick=alternatives.length?alternatives:shown;
      if(!pick.length)return;const selected=pick[Math.floor(Math.random()*pick.length)];lastRandom=selected.id;
      location.assign('./terminal.html?demo='+encodeURIComponent(selected.id));
    });
  }
  render();
  const section=document.getElementById('gg-home');
  if(section){
    const hero=document.getElementById('welcome');
    new MutationObserver(()=>{section.hidden=hero.hidden;}).observe(hero,{attributes:true,attributeFilter:['hidden']});
  }
})();
