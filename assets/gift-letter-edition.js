(function(){
  'use strict';
  const data=window.LoveGiftLetterScripts,cards=document.getElementById('gl-cards');
  if(!data||!cards)return;
  const isLetters=document.body.dataset.letterView==='letters';
  const filter=document.getElementById('gl-filter'),count=document.getElementById('gl-count');
  const search=document.getElementById('gl-search'),more=document.getElementById('gl-more');
  const sections=[['all','Все'],['love','Любовь'],['distance','Расстояние'],['friendship','Дружба'],['occasion','Повод']];
  const ns='http://www.w3.org/2000/svg';
  const el=(tag,cls,value)=>{
    const node=document.createElement(tag);if(cls)node.className=cls;if(value)node.textContent=value;return node;
  };
  function svgNode(tag,attrs){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;}
  // Original cover artwork: the glyph usually depicts a concrete prop of the letter.
  const art={
    gothic:['vault','#1f1427','#6f324b','M15 92V44C15 23 41 8 60 5c18 4 45 18 45 39v48m-9 0V46c0-17-20-30-36-34-17 4-36 17-36 34v46m36-75v75M16 76h88M35 79V53l25-19 25 19v26m-50-26 25 16 25-16'],
    runes:['stone','#1d3433','#527472','M17 15h86v72H17Zm28 0v72m31-72v72M17 51h86M30 23v20m0-11 8-9m-8 46 8-11m-8 11 8 9m15-42 7-13 7 13-7 8Zm8 20v21m-7-15 7 15 7-15m15-30 7-8 7 8-7 8Zm7 21a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z'],
    writer:['paper','#352521','#775048','M25 12h66v78H25Zm9 0v78M42 31h38m-38 9h31m-31 9h38m-38 9h24m-24 9h28m9 7 27-46 7 4-27 46-9 7Zm-28-18 19-6m-18 5 18 5'],
    designer:['grid','#373147','#746186','M13 14h95v75H13Zm7 8h79v60H20Zm0 13h79m-79 12h79m-79 12h79m-79 12h79M33 22v60m13-60v60m13-60v60m13-60v60m13-60v60M77 40h21v20H77Z'],
    punk:['slant','#2f161d','#a54548','M14 29h92v13a7 7 0 0 0 0 14v14H14V56a7 7 0 0 0 0-14Zm23 4v33m17-28v23m20-22-20 20m21-21v22m12-21-3 15m5 3-2 2M22 19l11 4m63-4-10 4m-65 59 12-4m61 4-10-4'],
    jazz:['beam','#30221b','#825347','M20 17h80v65H20Zm40 0v65m-40-25h80m-84 25h88M34 68h19l-3 11H37Zm19 1h7a4 4 0 1 1 0 8h-9m19-16V29l15-4v23m-15-1c-8-3-11 7 0 7m15-6c-8-3-11 7 0 7'],
    arcade:['pixels','#271733','#874882','M14 19h90v55H14Zm11 9h68v35H25Zm20 46-5 13h38l-5-13M43 45h8m-4-4v8m25 1h1m8-8h2M54 56l7-6 7 6m-3-20v3m-9-3v3'],
    radio:['beam','#15243d','#4560a0','M12 39h96v43H12Zm11 11h56v17H23Zm7 9h42m-34-6v12m10-12v12m10-12v12m10-12v12m20 1a7 7 0 1 0 14 0 7 7 0 0 0-14 0M25 39 82 13m-4-4 14 1-8 12'],
    city:['grid','#192033','#514764','M11 18h98v49H11Zm8 6h81v35H19Zm0 13h81m-81 11h81M43 24v35m32-35v35M18 76h86M34 67v20m52-20v20m-24-56h7m-7 13h7m-7 11h7m-43-26h10m-10 12h10m-10 11h10'],
    origami:['paper','#3b2d22','#856345','M8 65 47 45l15-25 8 23 31-12-14 24 26 10-44 4-9 16-11-16Zm39-20 22 24M62 20l-1 37 26-2m-38 14 12-12 8 12M101 31l-22 22'],
    botanical:['garden','#311a26','#9d4864','M59 51c-11 0-23-7-23-20 0-9 9-18 22-18 12 0 23 10 23 19 0 11-8 18-22 19Zm0-1v40m0-19c-16 0-27-6-31-19 14 0 23 4 31 13m0 18c14-1 22-6 27-17-15 0-22 5-27 11M58 23c-8-6-15 5-5 13 9 8 14-3 13-6m-3-7h7'],
    winter:['stone','#263447','#577990','M60 10v80M26 30l68 40m-68 0 68-40m-45-9 11 8 11-8M49 79l11-8 11 8M35 28l3 11-11 2m58-13-3 11 11 2M27 60l11 2-3 10m58-12-11 2 3 10'],
    cinema:['frame','#3a251a','#985b42','M12 20h96v60H12Zm11 18h74v26H23Zm-8-12h7v5h-7m14-5h7v5h-7m14-5h7v5h-7m14-5h7v5h-7m14-5h7v5h-7m14-5h7v5h-7m14-5h7v5h-7M20 71h10m11 0h10m11 0h10m11 0h10M55 43l16 8-16 8Z'],
    planetarium:['orbit','#172349','#4b67af','M82 50a22 22 0 1 1-44 0 22 22 0 0 1 44 0ZM36 47C18 53 9 62 11 68c3 10 35 8 66-3s50-29 44-36c-4-5-17-4-34 0m13 29 4 8m-6-2 8-4m-89-36 9 5m-5 2 3-9'],
    theatre:['vault','#341c2c','#92506c','M12 16h96v14H12Zm4 16h37c0 22-14 38-34 48m84-48H67c0 22 14 38 34 48M29 38c2 13 1 23-4 33m65-33c-2 13-1 23 4 33M34 84h52m-40-4V62h26v18m-22-23h19m-15-12h12'],
    repair:['paper','#2c2343','#7a60a4','M16 20h88v45H62L49 81V65H16Zm22 23c2-9 14-10 22 0 8-10 20-9 22 0-1 4-3 9-22 15-19-6-21-11-22-15Zm22 0-4 5 7 4-3 6m-39 30h77'],
    confetti:['pixels','#43232c','#b66a54','M17 75h86M60 9v14m0 27v15M29 30l14 12m34-1 14-12M21 54h15m47 0h15M52 36l8-10 8 10 12 2-9 7 1 12-12-6-12 6 1-12-9-7Zm-33-15 8 4m71 1 7-5M31 65l5 7m46-7-5 7'],
    workshop:['beam','#17362d','#3a8a6b','M12 83h97M24 83h39m-18-2V66l25-27-6 12h27V31H72L43 64m31-33V20h11v11m-14 21c3 12 13 12 19 0m-20 14-7 9m13-8v9m9-10 7 8m-26-56 6-7 6 7'],
    coast:['garden','#173a3d','#478c86','M10 41c18-12 25 12 42 0 17-12 25 12 42 0 6-4 11-5 16-2M10 57c18-12 25 12 42 0 17-12 25 12 42 0 6-4 11-5 16-2M10 73c18-12 25 12 42 0 17-12 25 12 42 0 6-4 11-5 16-2m-62-47 16-13 13 5 6 10-14 11Z'],
    home:['frame','#372920','#8d6449','M12 17h95v68H12Zm9 9h78v43H21Zm0 33 22-20 14 11 17-16 25 23M21 77h46m23 0h10m-54-26a8 8 0 1 1 16 0 8 8 0 0 1-16 0Zm9 8v16m0-2h8m-8-5h6']
  };
  const looks={
    noir:['vault','#1d1526','#594158'],midnight:['orbit','#182741','#4c568e'],porcelain:['paper','#373044','#78667d'],
    blush:['garden','#392335','#985670'],amber:['beam','#362514','#836045'],celestial:['orbit','#1e2443','#6261a1'],
    lavender:['stone','#302246','#695494'],monochrome:['grid','#22242d','#64677a'],paper:['paper','#382b27','#725746'],
    coral:['slant','#432631','#aa5d58'],emerald:['garden','#123835','#4c8061'],neon:['pixels','#321b3c','#754493']
  };
  function modelCover(item){
    const A=window.LoveGiftObjects;
    if(!A?.model||!A.project)return art[({heart:'gothic',gothheart:'gothic',cat:'arcade',candle:'workshop'})[item.motif]]||art.origami;
    const mesh=A.model(item.motif,'wire');
    const yaw=item.look==='neon'?-.31:item.look==='monochrome'?.10:-.18;
    const points=mesh.points.map(p=>A.project(p,.08,yaw));
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const scale=Math.min(104/Math.max(maxX-minX,1),80/Math.max(maxY-minY,1));
    const coordinate=([x,y])=>[62+(x-(minX+maxX)/2)*scale,50+(y-(minY+maxY)/2)*scale].map(v=>Math.round(v*10)/10).join(' ');
    let edges=mesh.lines||mesh.edges||[];
    if(edges.length>185)edges=[...edges].sort((a,b)=>(b[2]||0)-(a[2]||0)).slice(0,185);
    const d=edges.map(([a,b])=>'M'+coordinate(points[a])+'L'+coordinate(points[b])).join('');
    return [...(looks[item.look]||looks.paper),d];
  }
  function picture(item){
    const [pattern,base,glow,d]=art[item.cover]||modelCover(item);
    const cover=el('div','gl-art');cover.dataset.pattern=pattern;
    cover.style.setProperty('--gl-art-base',base);cover.style.setProperty('--gl-art-glow',glow);cover.style.setProperty('--gl-art-ink',item.accent);
    cover.setAttribute('aria-hidden','true');
    const svg=svgNode('svg',{viewBox:'0 0 124 100',focusable:'false'});
    svg.append(svgNode('path',{d,fill:'none',stroke:'currentColor','stroke-width':'1.45','stroke-linecap':'round','stroke-linejoin':'round'}));
    cover.append(svg);return cover;
  }
  function anchor(title,href,primary=false){const a=el('a',primary?'gl-btn gl-primary':'gl-btn',title);a.href=href;return a;}
  function frame(item,index){
    const body=el('article','gl-card');body.id='letter-'+item.id;
    const display=el('div','gl-card-content'),detail=el('div','gl-card-detail');
    const cover=picture(item),code=el('span','gl-art-index',String(index+1).padStart(2,'0'));cover.append(code);
    const meta=el('p','gl-card-meta',item.voice),title=el('h3','gl-card-title',item.title);
    detail.append(meta,title,el('p','gl-card-deck',item.description));display.append(detail);
    if(isLetters){
      const reader=el('details','gl-reader');const label=el('summary','','Прочитать письмо целиком');reader.append(label);
      const text=el('div','gl-letter-text');
      for(const scene of data.compose({preset:item.id}).scenes){const section=el('section','gl-letter-scene');section.append(el('h4','',scene.title));for(const line of scene.lines)section.append(el('p','',line));text.append(section);}
      reader.append(text);display.append(reader);
    }
    const actions=el('div','gl-actions');actions.append(anchor('Смотреть демо',data.demoURL(item.id)),anchor('Взять в Студию',data.studioURL(item.id),true));
    if(!isLetters)actions.append(anchor('Читать письмо','./letters.html#letter-'+encodeURIComponent(item.id)));
    display.append(actions);body.append(cover,display);return body;
  }
  const page=18;
  const displayList=[...data.list.filter(item=>item.shelf==='afterhours'),...data.list.filter(item=>item.shelf!=='afterhours')];
  const hashId=/^#letter-[a-z0-9-]+$/.test(location.hash)?location.hash.slice(8):'';
  const initial=displayList.findIndex(item=>item.id===hashId);
  let active='all',limit=more?Math.max(page,initial+1):data.list.length;
  const simplify=value=>value.toLowerCase().replaceAll('ё','е');
  function paint(){
    const terms=simplify(search?.value||'').trim().split(/\s+/).filter(Boolean);
    const matched=displayList.filter(item=>{
      if(active!=='all'&&item.category!==active)return false;
      const text=simplify([item.title,item.voice,item.description,sections.find(row=>row[0]===item.category)?.[1],window.LoveGiftObjects?.labels?.[item.motif]].join(' '));
      return terms.every(term=>text.includes(term));
    });
    const shown=matched.slice(0,limit);
    cards.replaceChildren(...shown.map(item=>frame(item,displayList.indexOf(item))));
    if(!shown.length)cards.append(el('p','gl-empty','Ничего не найдено. Попробуй другое слово или сбрось фильтр.'));
    count.textContent='Показано: '+shown.length+' из '+matched.length+' по фильтру · '+data.list.length+' всего';
    if(more)more.hidden=shown.length>=matched.length;
    for(const chip of filter.children)chip.setAttribute('aria-pressed',String(chip.dataset.category===active));
  }
  for(const [id,label] of sections){const button=el('button','gl-chip',label);button.type='button';button.dataset.category=id;
    button.addEventListener('click',()=>{active=id;if(more)limit=page;paint();});filter.append(button);
  }
  search?.addEventListener('input',()=>{if(more)limit=page;paint();});
  more?.addEventListener('click',()=>{const old=cards.children.length;limit+=page;paint();const next=cards.children[old];if(next){next.setAttribute('tabindex','-1');next.focus();}});
  const feature=document.getElementById('gl-feature');
  if(feature){const selected=data.list.find(item=>item.id==='four-signs');if(selected)feature.children[1].replaceWith(picture(selected));}
  paint();
  if(isLetters&&/^#letter-[a-z0-9-]+$/.test(location.hash)){
    const target=document.getElementById(location.hash.slice(1));
    if(target){const reader=target.querySelector('details');if(reader)reader.open=true;target.scrollIntoView({block:'start'});}
  }
})();
