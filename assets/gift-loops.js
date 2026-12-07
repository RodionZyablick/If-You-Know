/* First-party, pauseable décor. Does not fetch media or own a playback timer. */
(function (root, build) {
  'use strict';
  const api=build();
  if(typeof module==='object'&&module.exports) module.exports=api;
  if(root) root.LoveGiftLoops=api;
})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const labels=Object.freeze({none:'Без живого фона',aurora:'Северное сияние',rain:'Дождь за стеклом',petals:'Лепестки',fireflies:'Светлячки',film:'Киноплёнка'});
  const counts=Object.freeze({none:0,aurora:3,rain:22,petals:12,fireflies:16,film:3});
  const seed=Object.freeze({none:1,aurora:98163,rain:17983,petals:484837,fireflies:628236,film:863937});
  const choose=(x)=>typeof x==='string'&&Object.hasOwn(labels,x)?x:'none';
  function describe(loop){
    loop=choose(loop);
    let s=seed[loop];
    const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
    return Array.from({length:counts[loop]},(_,i)=>{
      const f=rand(),speed=rand(),x=Math.round((rand()*108-4)*10)/10,y=Math.round((rand()*97-2)*10)/10;
      const duration=loop==='rain'?1.5+speed*2.8:loop==='petals'?9+speed*12:loop==='fireflies'?11+speed*16:16+speed*16;
      return{
        x,y,
        size:loop==='rain'?Math.round(22+f*46):loop==='petals'?Math.round(5+f*10):2+Math.round(f*4),
        op:.2+f*.58,duration,offset:-duration*((i*0.61803398875)%1),
        spin:Math.round(rand()*360), drift:Math.round(rand()*52-26),tone:i%3
      };
    });
  }
  function mount(node, options){
    if(!node?.ownerDocument||typeof node.append!=='function')return null;
    const doc=node.ownerDocument,stage=doc.createElement('div');
    stage.className='lgl-stage';
    stage.setAttribute('aria-hidden','true');stage.dataset.playing='false';
    let selected, reduced=false,destroyed=false,playing=false;
    node.append(stage);
    function playback(){stage.dataset.playing=String(playing&&!reduced);}
    function update(next={}){
      if(destroyed)return;
      if(Object.hasOwn(next,'reduced')) {reduced=Boolean(next.reduced);playback();}
      const loop=Object.hasOwn(next,'loop')?choose(next.loop):(selected??'none');
      if(loop===selected)return;
      selected=loop;stage.dataset.loop=loop;
      const parts=describe(loop).map((p,i)=>{
        const el=doc.createElement('i');el.className='lgl-part';el.dataset.tone=String(p.tone);
        for(const [key,val] of Object.entries({
          '--lgl-x':p.x+'%','--lgl-y':p.y+'%','--lgl-sz':p.size+'px','--lgl-opacity':p.op.toFixed(2),
          '--lgl-duration':p.duration.toFixed(2)+'s','--lgl-offset':p.offset.toFixed(2)+'s',
          '--lgl-spin':p.spin+'deg','--lgl-drift':p.drift+'px','--lgl-index':i
        }))el.style.setProperty(key,String(val));
        return el;
      });
      stage.replaceChildren(...parts);
    }
    function setPlaying(value){if(!destroyed){playing=Boolean(value);playback();}}
    update(options);
    return{update,setPlaying,destroy(){if(!destroyed){destroyed=true;stage.remove();}}};
  }
  return Object.freeze({mount,labels,describe});
});
