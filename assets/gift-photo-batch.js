(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.LoveGiftPhotoBatch=api;
})(typeof window!=='undefined'?window:null,function(){
  'use strict';
  const LIMIT=5;
  function plan({files,occupied,assignments}){
    if(!Array.isArray(files)||!files.length||!Array.isArray(occupied)||occupied.length!==LIMIT||
       !Array.isArray(assignments)||!assignments.length||assignments.length>12||
       assignments.some(x=>!Number.isInteger(x)||x<0||x>LIMIT))
      throw new Error('Не удалось подготовить фотографии. Выбери их ещё раз.');
    const next=[...assignments],reserved=new Set(next.filter(Boolean));
    // A saved text-only draft may still reference an empty slot. Don't give it a new meaning.
    const empty=occupied.flatMap((present,i)=>present||reserved.has(i+1)?[]:[i]);
    if(!empty.length)throw new Error('Нет свободных слотов. Освободи ненужный кадр и его привязку к сцене.');
    let assigned=0;
    const slots=empty.slice(0,files.length);
    for(const index of slots){
      const scene=next.indexOf(0);
      if(scene!==-1){next[scene]=index+1;assigned++;}
    }
    return {slots,assignments:next,assigned,skipped:files.length-slots.length};
  }
  async function checkSignature(file){
    const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
    const chars=(a,b)=>String.fromCharCode(...bytes.slice(a,b));
    const jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
    const png=bytes[0]===137&&chars(1,8)==='PNG\r\n\x1a\n';
    const webp=chars(0,4)==='RIFF'&&chars(8,12)==='WEBP';
    if(!(jpeg||png||webp))throw new Error('Файл должен быть фото в формате JPG, PNG или WebP.');
  }
  async function stage(files,slots,prepare,dispose){
    const entries=[];
    try{
      // Decode serially to avoid five full-resolution phone photos in memory at once.
      for(let i=0;i<slots.length;i++){
        try{entries.push({index:slots[i],...await prepare(files[i])});}
        catch(error){throw new Error('Фото '+(i+1)+' не добавлено. '+(error?.message||'Не удалось открыть файл.')+' Подборка не изменила черновик.');}
      }
      return entries;
    }catch(error){
      for(const row of entries)if(row.url)dispose(row.url);
      throw error;
    }
  }
  return Object.freeze({plan,stage,checkSignature});
});
