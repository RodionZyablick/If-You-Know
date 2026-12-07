/* Original library. No remote streaming, account, or lookup. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.LoveGiftCatalog=api;})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const tracks=[
    ['terminal','Ночной терминал','cinema','Кино','terminal-score.mp3'],
    ['original','Тихие строки','tender','Нежное','score.mp3'],
    ['quiet','Далёкий свет','night','Атмосфера','mood-quiet.mp3'],
    ['bright','После дождя','bright','Светлое','mood-bright.mp3'],
    ['catalog-morning','Первый свет','tender','Нежное','catalog-morning.mp3'],
    ['catalog-orbit','На орбите','night','Атмосфера','catalog-orbit.mp3'],
    ['catalog-metro','Город после полуночи','cinema','Кино','catalog-metro.mp3'],
    ['catalog-home','Там, где ждут','tender','Нежное','catalog-home.mp3'],
    ['catalog-snow','Тихий снег','night','Атмосфера','catalog-snow.mp3'],
    ['catalog-letters','Письма из ящика','cinema','Кино','catalog-letters.mp3'],
    ['catalog-sunrise','Ещё одно утро','bright','Светлое','catalog-sunrise.mp3']
  ].map(([id,title,mood,moodLabel,name])=>Object.freeze({id,title,mood,moodLabel,path:'./assets/'+name}));
  const looks=Object.freeze(['amber','noir','blush','celestial','paper','midnight','porcelain','emerald','coral','lavender','neon','monochrome']);
  const motifs=Object.freeze(['heart','stars','rain','moon','orbit','rose','butterfly','diamond','planet','infinity','snowflake','crane','letter','lantern','present','cat','fox','bear','rabbit','duck','owl','frog','whale','fish','turtle','mushroom','cactus','tree','pine','palm','cloud','sun','comet','rocket','ufo','castle','cottage','bridge','coffee','cupcake','candle','key','camera','compass','hourglass','seashell','jellyfish','carousel','gramophone','firefly','typewriter','swan','gothheart']);
  const modelStyles=Object.freeze(['wire','voxel','cartoon','ink','porcelain','metal','neon','paper','cel','blueprint','stained','obsidian','wood']);
  const loops=Object.freeze(['drift','spin','rock','float','still']);
  const trackPath=(id)=>id==='none'?'':tracks.find(t=>t.id===id)?.path;
  function seed(presets,rng=Math.random){
    const from=a=>a[Math.max(0,Math.min(a.length-1,Math.floor(rng()*a.length)))];
    const p=from(presets?.list||[]);
    if(!p||typeof presets?.compose!=='function')return null;
    const soundtrack=from(tracks),look=from(looks);
    return {preset:p.id,data:{...presets.compose({preset:p.id,language:'ru'}),look,motif:from(motifs),modelLoop:from(loops.slice(0,4)),track:soundtrack.id}};
  }
  return Object.freeze({tracks:Object.freeze(tracks),looks,motifs,modelStyles,loops,trackPath,seed});
});
