(function(root,factory){
  'use strict';
  const api=factory(root?.LoveGiftCatalog||(typeof module==='object'&&module.exports?require('./gift-catalog.js'):null));
  if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.LoveGiftVariant=api;
})(typeof window!=='undefined'?window:null,function(catalog){
  'use strict';
  const rules=[
    ['look',catalog?.looks],['motif',catalog?.motifs],['modelLoop',catalog?.loops],
    ['motion',['type','reveal','dissolve']],['loop',['none','aurora','rain','petals','fireflies','film']],
    ['sticker',['none','heart','spark','petal']],['introKind',['none','envelope','stars','type','bloom','iris','ribbon','film']]
  ];
  const accents={amber:'#f7be9d',noir:'#f2c8aa',blush:'#ffa8bc',celestial:'#a6bbff',paper:'#a65468',midnight:'#a0b8ff',porcelain:'#b64f72',emerald:'#72eaca',coral:'#ffafc2',lavender:'#d6aaff',neon:'#ef7cd9',monochrome:'#fafafa'};
  function parse(value){
    if(typeof value!=='string'||value.length>100||!/^[a-z.]+$/.test(value))return null;
    const parts=value.split('.');
    if(parts.length!==rules.length||parts.some((part,i)=>!rules[i][1]?.includes(part)))return null;
    return Object.fromEntries(rules.map(([key],i)=>[key,parts[i]]));
  }
  function apply(data,variant){
    if(!variant)return data;
    const {introKind,...options}=variant;
    return {...data,...options,accent:accents[options.look]||data.accent,intro:{kind:introKind,title:'',note:''}};
  }
  return Object.freeze({parse,apply});
});
