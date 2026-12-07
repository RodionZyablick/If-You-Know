/* Browser-local real-time 9:16 gift export. No external services or uploads. */
(function(root,factory){
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.LoveGiftVideo=api;
})(typeof window==='undefined'?null:window,function(root){
  'use strict';
  const W=720,H=1280,FPS=30,MAX_SECONDS=90,MAX_OUTPUT=52*1024*1024;
  const MIME=Object.freeze([
    'video/mp4;codecs=avc1.42001f,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4'
  ]);
  const unsupported='Этот браузер не умеет записывать MP4. Отправь ссылку или скачай интерактивный HTML.';
  const badAudio='Не удалось воспроизвести музыку для экспорта. Проверь, что трек открывается в плеере.';
  const badVoice='Не удалось воспроизвести голос для экспорта. Открой запись в плеере или выбери другой файл.';
  const stress='Не удалось записать MP4. Освободи память, вернись на вкладку и попробуй снова.';
  let running=false;
  const clean=(x,n)=>Array.from(x==null?'':String(x)).slice(0,n).join('');
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const n=(x,d)=>x!==null&&x!==''&&Number.isFinite(Number(x))?Number(x):d;
  function capabilities(){
    if(!root?.HTMLCanvasElement?.prototype?.captureStream||!root.MediaStream||!root.MediaRecorder?.isTypeSupported)return {supported:false,mimeType:'',reason:unsupported};
    const mimeType=MIME.find(type=>{try{return root.MediaRecorder.isTypeSupported(type);}catch{return false;}})||'';
    return {supported:Boolean(mimeType),mimeType,reason:mimeType?'':unsupported};
  }
  function timeline(data={}){
    const duration=clamp(n(data.duration,38),4,MAX_SECONDS);
    const intro=data.intro&&data.intro.kind!=='none'&&data.intro.kind?1.65:0;
    const rows=Array.isArray(data.scenes)?data.scenes.slice(0,12):[];
    const scenes=rows.map((s,i)=>({title:clean(s?.title,65),lines:Array.isArray(s?.lines)?s.lines.slice(0,6).map(x=>clean(x,145)):[],
      start:i===0?0:clamp(n(s?.start,0),0,duration),photoSlot:Number.isInteger(s?.photoSlot)&&s.photoSlot>=1&&s.photoSlot<=5?s.photoSlot:0})).sort((a,b)=>a.start-b.start);
    if(!scenes.length)scenes.push({title:'Если бы ты знала…',lines:[''],start:0,photoSlot:0});
    const trackStart=clamp(n(data.trackStart,0),0,899.5);
    const trackLength=clamp(n(data.trackEnd,trackStart+duration)-trackStart,0,duration);
    const voiceStart=clamp(n(data.voiceStart,0),0,Math.max(0,duration-.2));
    return {duration,intro,total:duration+intro,scenes,trackStart,trackLength,voiceStart};
  }
  function sceneAt(plan,time){
    for(let i=plan.scenes.length-1;i>=1;i--)if(time>=plan.scenes[i].start)return i;
    return 0;
  }
  function allowed(raw,kind){
    if(!raw)return '';
    try{
      const u=new URL(raw,root.location.href);
      if((u.protocol==='https:'||u.protocol==='http:')&&u.origin===root.location.origin)return u.href;
      if(u.protocol==='blob:'&&u.origin===root.location.origin)return u.href;
      if(u.protocol==='data:'&&((kind==='audio'&&/^data:(?:audio\/[-+\w.]+|application\/octet-stream);base64,/i.test(raw))||(kind==='image'&&/^data:image\/(?:png|jpe?g|webp);base64,/i.test(raw))))return u.href;
    }catch{}
    throw new Error('В проекте есть недоступный медиафайл. Подключи его заново.');
  }
  function abort(){
    const e=new Error('Экспорт отменён.');e.name='AbortError';return e;
  }
  function timeout(p,ms,message){
    return new Promise((resolve,reject)=>{
      const id=setTimeout(()=>reject(new Error(message)),ms);
      Promise.resolve(p).then(x=>{clearTimeout(id);resolve(x);},e=>{clearTimeout(id);reject(e);});
    });
  }
  function loadImage(url){
    if(!url)return Promise.resolve(null);
    return timeout(new Promise((resolve,reject)=>{
      const img=new root.Image();
      img.onload=()=>{
        try{
          const iw=img.naturalWidth,ih=img.naturalHeight;
          if(!iw||!ih||iw*ih>25_000_000)throw new Error('Фото слишком большое для экспорта.');
          // Keep one decoded original at a time. Recording retains only the
          // actual crop, not five full-resolution phone photographs.
          const still=root.document.createElement('canvas');still.width=590;still.height=388;
          const target=still.getContext('2d');
          if(!target)throw new Error(stress);
          const ratio=Math.max(still.width/iw,still.height/ih);
          target.drawImage(img,(still.width-iw*ratio)/2,(still.height-ih*ratio)/2,iw*ratio,ih*ratio);
          resolve(still);
        }catch(error){reject(error);}
        finally{img.onload=img.onerror=null;img.removeAttribute('src');}
      };
      img.onerror=()=>reject(new Error('Не удалось открыть одно из фото для MP4.'));
      img.src=url;
    }),8000,'Не удалось загрузить фото для MP4.');
  }
  function readAudio(element,message=badAudio){
    if(element.readyState>=1&&Number.isFinite(element.duration))return Promise.resolve();
    return timeout(new Promise((resolve,reject)=>{
      element.addEventListener('loadedmetadata',()=>Number.isFinite(element.duration)?resolve():reject(new Error(message)),{once:true});
      element.addEventListener('error',()=>reject(new Error(message)),{once:true});
    }),9000,message);
  }
  function seekAudio(element,time,message=badAudio){
    if(Math.abs(element.currentTime-time)<.04)return Promise.resolve();
    return timeout(new Promise((resolve,reject)=>{
      element.addEventListener('seeked',resolve,{once:true});
      element.addEventListener('error',()=>reject(new Error(message)),{once:true});
      element.currentTime=time;
    }),5500,message);
  }
  // A linear export uses the same theme families with its own
  // contrast-tuned colors; it does not record the interactive DOM.
  const LOOKS=Object.freeze({
    amber:      ['#180e12','#6b374d','#fff2e8','#ffe1cd','#ffd3ac'],
    noir:       ['#0e1017','#343848','#f9f2e9','#ede6eb','#d2d6e1'],
    blush:      ['#2a1023','#824356','#fff0f4','#fde3eb','#ffbbc8'],
    celestial:  ['#0c122a','#2c3f83','#eef4ff','#dfeaff','#c0ccff'],
    paper:      ['#e9cda9','#faecd8','#331b18','#432927','#733831'],
    midnight:   ['#080b1b','#152248','#eff2fe','#e1e9ff','#a9bafb'],
    porcelain:  ['#ebd9d7','#fff3ed','#291b26','#46303d','#82496b'],
    emerald:    ['#071c16','#194a39','#effcf1','#dcf3e4','#9de4c0'],
    coral:      ['#351622','#78444b','#fff4ed','#ffe6dd','#ffbca9'],
    lavender:   ['#23162f','#57427b','#f9f2ff','#efe4fb','#dac9ff'],
    neon:       ['#151025','#4c1c57','#fff0fb','#f7dfef','#6cf0da'],
    monochrome: ['#121212','#4a4a4a','#fafafa','#e9e9e9','#f0f0f0']
  });
  function palette(look,accent){
    const key=Object.hasOwn(LOOKS,look)?look:'blush';
    const [background,glow,ink,detail,letterAccent]=LOOKS[key];
    const light=key==='paper'||key==='porcelain';
    const artAccent=typeof accent==='string'&&/^#[a-f0-9]{6}$/i.test(accent)?accent:letterAccent;
    return {background,glow,ink,detail,artAccent,letterAccent,rule:light?'#23152338':'#ffffff37'};
  }
  function wholeLines(ctx,str,limit){
    const pieces=String(str).split('\n');
    const lines=[];
    for(const line of pieces){
      let part='';
      for(const char of line){
        if(part&&ctx.measureText(part+char).width>limit){
          const cut=part.lastIndexOf(' ');
          if(cut>6){lines.push(part.slice(0,cut));part=part.slice(cut+1);}
          else {lines.push(part);part='';}
        }
        part+=char;
      }
      lines.push(part);
    }
    return lines;
  }
  function label(ctx,text,opts){
    if(!text)return;
    const lines=wholeLines(ctx,text,opts.width);
    const count=Math.min(lines.length,opts.max);
    for(let i=0;i<count;i++){
      let line=lines[i].trim();
      if(i===count-1&&lines.length>count){while(line&&ctx.measureText(line+'…').width>opts.width)line=line.slice(0,-1);line+='…';}
      ctx.fillText(line,opts.x,opts.y+i*opts.pitch);
    }
  }
  function crop(ctx,img,x,y,w,h){
    ctx.save();ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,26);else ctx.rect(x,y,w,h);ctx.clip();
    ctx.drawImage(img,x,y,w,h);
    ctx.restore();
    ctx.strokeStyle='#ffffff42';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);
  }
  function mark(ctx,x,y,accent,time){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(time*.75)*.12);
    ctx.strokeStyle=accent;ctx.lineWidth=2.7;
    for(let j=0;j<4;j++){ctx.beginPath();ctx.ellipse(0,0,162,54+j*12,j*.65,0,Math.PI*2);ctx.globalAlpha=.16;ctx.stroke();}
    ctx.globalAlpha=.95;ctx.beginPath();ctx.moveTo(0,98);
    ctx.bezierCurveTo(-175,-18,-80,-111,0,-30);
    ctx.bezierCurveTo(80,-111,175,-18,0,98);ctx.stroke();
    ctx.restore();
  }
  function makePainter(ctx,data,plan,photos,final){
    const {background,glow,ink,detail,artAccent,letterAccent,rule}=palette(data.look,data.accent);
    const tone=clean(data.recipient,72);
    return function draw(t){
      const body=Math.max(0,t-plan.intro),intro=t<plan.intro;
      const i=sceneAt(plan,body),s=plan.scenes[i],last=i===plan.scenes.length-1;
      const shot=s.photoSlot?photos[s.photoSlot-1]:(last?final:null);
      const img=shot||(last?final:null);
      const grad=ctx.createRadialGradient(W*.55,H*.28,0,W*.55,H*.39,870);
      grad.addColorStop(0,glow);grad.addColorStop(1,background);
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      ctx.strokeStyle=rule;ctx.lineWidth=2;ctx.strokeRect(30,42,W-60,H-84);
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle=letterAccent;ctx.font='600 22px system-ui';
      ctx.fillText(tone?clean('ДЛЯ '+tone.toUpperCase(),78):'ЕСЛИ БЫ ТЫ ЗНАЛА',W/2,95,W-130);
      ctx.globalAlpha=intro?Math.min(1,.35+t*.65):1;
      if(!intro&&img)crop(ctx,img,65,153,590,388);
      else mark(ctx,W/2,intro?390:345,artAccent,t);
      ctx.fillStyle=ink;ctx.font='600 46px Georgia, serif';
      label(ctx,intro?clean(data.intro?.title,72)||'Тебе оставили письмо':s.title,{x:W/2,y:600,pitch:53,width:565,max:2});
      ctx.fillStyle=detail;ctx.font='500 30px system-ui';
      const prose=intro?clean(data.intro?.note,120):s.lines.join('\n');
      let pitch=40, limit=9;
      if(!intro){
        for(const size of [30,26,22,19,16]){
          ctx.font='500 '+size+'px system-ui';pitch=Math.ceil(size*1.25);limit=Math.floor(356/pitch);
          if(wholeLines(ctx,prose,560).length<=limit)break;
        }
      }
      label(ctx,prose,{x:W/2,y:intro?762:747,pitch,width:560,max:limit});
      if(!intro&&last&&data.signature){
        ctx.font='italic 26px Georgia, serif';ctx.fillStyle=letterAccent;
        ctx.fillText(clean(data.signature,72),W/2,1129,560);
      }
      ctx.globalAlpha=1;
      ctx.fillStyle=rule;ctx.fillRect(84,1185,552,4);
      ctx.fillStyle=letterAccent;ctx.fillRect(84,1185,552*clamp(t/plan.total,0,1),4);
      ctx.font='500 18px system-ui';ctx.fillStyle=detail;
      ctx.fillText(intro?'ПИСЬМО':String(i+1).padStart(2,'0')+' / '+String(plan.scenes.length).padStart(2,'0'),W/2,1212);
    };
  }
  async function verifyMp4(blob){
    if(!blob||blob.size<36)return false;
    const bytes=new Uint8Array(await blob.slice(0,64).arrayBuffer());
    const four=(a)=>String.fromCharCode(...bytes.slice(a,a+4));
    return four(4)==='ftyp'||(four(4)==='free'&&four(12)==='ftyp');
  }
  async function poster({data={},photoUrl='',momentUrls=[],sceneIndex=0}={}){
    const canvas=root?.document?.createElement('canvas');
    if(!canvas||typeof canvas.toBlob!=='function')throw new Error('Браузер не может сохранить кадр в JPEG.');
    canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw new Error('Браузер не может нарисовать кадр.');
    const plan=timeline(data),photos=Array(5).fill(null);
    const index=clamp(Math.trunc(n(sceneIndex,0)),0,plan.scenes.length-1);
    const slot=plan.scenes[index].photoSlot;
    try {
      if(slot&&momentUrls[slot-1])photos[slot-1]=await loadImage(allowed(momentUrls[slot-1],'image'));
      const final=!photos[slot-1]&&index===plan.scenes.length-1&&photoUrl&&!data.afterword?.photo?await loadImage(allowed(photoUrl,'image')):null;
      const draw=makePainter(ctx,data,plan,photos,final);
      draw(plan.intro+plan.scenes[index].start+.0001);
      const output=await timeout(new Promise((resolve,reject)=>canvas.toBlob(
        data=>data?.size?resolve(data):reject(new Error('Не удалось собрать кадр.')),'image/jpeg',.92
      )),8000,'Не удалось сохранить кадр вовремя.');
      const magic=new Uint8Array(await output.slice(0,3).arrayBuffer());
      if(output.type!=='image/jpeg'||magic[0]!==0xff||magic[1]!==0xd8||magic[2]!==0xff){
        throw new Error('Браузер вернул другой формат вместо JPEG. Файл не сохранён.');
      }
      return output;
    }finally{canvas.width=1;canvas.height=1;}
  }
  async function render({data={},audioUrl='',voiceUrl='',photoUrl='',momentUrls=[],onProgress,signal}={}){
    const support=capabilities();
    if(!support.supported)throw new Error(support.reason);
    if(running)throw new Error('Экспорт уже идёт. Дождись окончания.');
    if(signal?.aborted)throw abort();
    if(root.document.hidden)throw new Error('Для экспорта оставь вкладку открытой.');
    const plan=timeline(data);
    const audioSrc=allowed(audioUrl,'audio');
    const voiceSrc=data.afterword?.voice?'':allowed(voiceUrl,'audio');
    const finalSrc=data.afterword?.photo?'':allowed(photoUrl,'image');
    const selected=new Set(plan.scenes.map(x=>x.photoSlot).filter(Boolean));
    const cleanUrls=Array.from({length:5},(_,i)=>selected.has(i+1)?allowed(momentUrls[i],'image'):'');
    const AudioContext=root.AudioContext||root.webkitAudioContext;
    if((audioSrc||voiceSrc)&&!AudioContext)throw new Error(voiceSrc?badVoice:badAudio);
    running=true;
    let canvas,ctx,capture,stream,ac,channel,recorder,frame,watchdog,stopWatchdog,terminate,removeAbort,removeVis;
    const chunks=[],tracks=[];
    let bytes=0,lastTime=0;
    try{
      const interrupted=new Promise((_,reject)=>{terminate=reject;});
      interrupted.catch(()=>{});
      const watch=(p)=>Promise.race([p,interrupted]);
      const cancel=()=>terminate(abort());
      const hidden=()=>{if(root.document.hidden)terminate(new Error('Вкладка свернулась. Чтобы видео не прерывалось, запусти экспорт ещё раз и оставь её открытой.'));};
      signal?.addEventListener('abort',cancel,{once:true});removeAbort=()=>signal?.removeEventListener('abort',cancel);
      root.document.addEventListener('visibilitychange',hidden);removeVis=()=>root.document.removeEventListener('visibilitychange',hidden);
      canvas=root.document.createElement('canvas');canvas.width=W;canvas.height=H;
      ctx=canvas.getContext('2d',{alpha:false});
      if(!ctx)throw new Error(unsupported);
      // Unlock each requested channel on the initiating click. The mix is
      // connected only to the encoder, not to the device speakers.
      let music,voice,resume=Promise.resolve();
      if((audioSrc&&plan.trackLength>0)||voiceSrc){
        ac=new AudioContext();channel=ac.createMediaStreamDestination();
        resume=timeout(ac.resume(),4500,voiceSrc?badVoice:badAudio);
        resume.catch(()=>{});
        const makeTrack=(url,start,offset,length,level,message)=>{
          const element=root.document.createElement('audio');
          element.preload='auto';element.playsInline=true;
          const source=ac.createMediaElementSource(element),gain=ac.createGain();
          gain.gain.value=level;source.connect(gain);gain.connect(channel);
          element.src=url;
          const track={element,source,gain,start,offset,length,end:Infinity,message,started:false,confirmed:false};
          tracks.push(track);
          track.armed=timeout(element.play(),9000,message).then(()=>element.pause());
          track.armed.catch(()=>{});
          return track;
        };
        if(audioSrc&&plan.trackLength>0)music=makeTrack(audioSrc,plan.intro,plan.trackStart,plan.trackLength,0.65,badAudio);
        if(voiceSrc)voice=makeTrack(voiceSrc,plan.intro+plan.voiceStart,0,plan.duration-plan.voiceStart,0.82,badVoice);
      }
      const selectedImages=[];
      for(const url of [finalSrc,...cleanUrls])selectedImages.push(await watch(loadImage(url)));
      await watch(Promise.all([resume,...tracks.map(x=>x.armed)]));
      for(const track of tracks){
        track.element.addEventListener('error',()=>terminate(new Error(track.message)),{once:true});
        await watch(readAudio(track.element,track.message));
        if(track.offset>=track.element.duration)throw new Error(track===voice?badVoice:'Начало выбранного отрывка выходит за конец трека.');
        track.end=track.start+Math.min(track.length,track.element.duration-track.offset);
        await watch(seekAudio(track.element,track.offset,track.message));
      }
      const [final,...photos]=selectedImages;
      const draw=makePainter(ctx,data,plan,photos,final);
      draw(0);
      capture=canvas.captureStream(FPS);
      stream=new root.MediaStream([...capture.getVideoTracks(),...(channel?.stream.getAudioTracks()||[])]);
      for(const mimeType of MIME){
        if(!root.MediaRecorder.isTypeSupported(mimeType))continue;
        try {recorder=new root.MediaRecorder(stream,{mimeType,videoBitsPerSecond:3200000,audioBitsPerSecond:128000});break;}
        catch{}
      }
      if(!recorder)throw new Error(unsupported);
      const publishProgress=(x)=>{try{if(typeof onProgress==='function')onProgress(x);}catch{}};
      const recorded=new Promise((resolve,reject)=>{
        recorder.addEventListener('dataavailable',e=>{
          if(!e.data?.size)return;
          bytes+=e.data.size;
          if(bytes>MAX_OUTPUT){terminate(new Error('Ролик оказался слишком большим. Сделай фильм короче.'));return;}
          chunks.push(e.data);
        });
        recorder.addEventListener('error',()=>reject(new Error(stress)),{once:true});
        recorder.addEventListener('stop',()=>lastTime+0.25<plan.total?reject(new Error(stress)):resolve(new Blob(chunks,{type:'video/mp4'})),{once:true});
      });
      recorded.catch(()=>{});
      recorder.start(800);
      const started=root.performance.now();
      let ducked=false;
      const tick=(now)=>{
        const time=Math.max(0,(now-started)/1000);lastTime=time;
        try{
          draw(Math.min(time,plan.total));
          if(music&&voice){
            const next=time>=voice.start&&time<voice.end&&!voice.element.ended;
            if(next!==ducked){ducked=next;music.gain.gain.setTargetAtTime(ducked?0.16:0.65,ac.currentTime,0.035);}
          }
          for(const track of tracks){
            if(!track.started&&time>=track.start){
              track.started=true;
              timeout(track.element.play(),5000,track.message).then(()=>{track.confirmed=true;}).catch(()=>terminate(new Error(track.message)));
            }
            if(track.started&&time>=track.end&&!track.element.paused)track.element.pause();
          }
          publishProgress(clamp(time/plan.total,0,.99));
          if(time>=plan.total){
            if(recorder.state!=='inactive')recorder.stop();
            stopWatchdog=setTimeout(()=>terminate(new Error(stress)),6500);
            return;
          }
          frame=root.requestAnimationFrame(tick);
        }catch{terminate(new Error(stress));}
      };
      frame=root.requestAnimationFrame(tick);
      watchdog=setTimeout(()=>terminate(new Error(stress)),(plan.total+14)*1000);
      const output=await watch(recorded);
      for(const track of tracks)if(!track.confirmed)throw new Error(track.message);
      if(!(await watch(verifyMp4(output))))throw new Error('Браузер вернул другой формат вместо MP4. Файл не сохранён.');
      publishProgress(1);
      return output;
    }finally{
      if(frame!=null)root.cancelAnimationFrame(frame);clearTimeout(watchdog);clearTimeout(stopWatchdog);
      removeAbort?.();removeVis?.();
      try{if(recorder?.state!=='inactive')recorder?.stop();}catch{}
      for(const track of tracks){
        try{track.element.pause();track.element.removeAttribute('src');track.element.load();}catch{}
        try{track.source.disconnect();track.gain.disconnect();}catch{}
      }
      try{channel?.disconnect();}catch{}
      for(const tracks of [stream,capture,channel?.stream])try{for(const t of tracks?.getTracks()||[])t.stop();}catch{}
      try{ac?.close().catch(()=>{});}catch{}
      if(canvas){canvas.width=1;canvas.height=1;}
      running=false;
    }
  }
  return Object.freeze({capabilities,render,poster,timeline,sceneAt,verifyMp4,palette});
});
