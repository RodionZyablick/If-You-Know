(function(root){
  'use strict';
  function encode(width,height,frames,delayCentiseconds=9){
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>480||height>600||
       !Array.isArray(frames)||frames.length<2||frames.length>36||
       !Number.isInteger(delayCentiseconds)||delayCentiseconds<5||delayCentiseconds>100)
      throw new Error('Неподдерживаемый размер GIF.');
    const chunks=[],byte=(...values)=>chunks.push(Uint8Array.from(values));
    const word=n=>[n&255,n>>8];
    byte(71,73,70,56,57,97,...word(width),...word(height),247,0,0);
    const palette=new Uint8Array(768);
    for(let i=0;i<256;i++){
      palette[3*i]=Math.round((i>>5)*255/7);
      palette[3*i+1]=Math.round(((i>>2)&7)*255/7);
      palette[3*i+2]=(i&3)*85;
    }
    chunks.push(palette);
    byte(33,255,11,78,69,84,83,67,65,80,69,50,46,48,3,1,0,0,0);
    for(const rgba of frames){
      if(!ArrayBuffer.isView(rgba)||rgba.length!==width*height*4)throw new Error('Кадр GIF повреждён.');
      byte(33,249,4,4,...word(delayCentiseconds),0,0,44,0,0,0,0,...word(width),...word(height),0,8);
      let block=new Uint8Array(256),used=1,bits=9,buffer=0,count=0,next=258;
      const table=new Map();
      function flush(){if(used>1){block[0]=used-1;chunks.push(block.slice(0,used));}block=new Uint8Array(256);used=1;}
      function octet(value){block[used++]=value;if(used===256)flush();}
      function write(code){
        buffer|=code<<count;count+=bits;
        while(count>=8){octet(buffer&255);buffer>>>=8;count-=8;}
      }
      function color(i){
        return (Math.round(rgba[i]*7/255)<<5)|(Math.round(rgba[i+1]*7/255)<<2)|Math.round(rgba[i+2]*3/255);
      }
      write(256);
      let prefix=color(0);
      for(let i=4;i<rgba.length;i+=4){
        const suffix=color(i),key=(prefix<<8)|suffix,existing=table.get(key);
        if(existing!==undefined){prefix=existing;continue;}
        write(prefix);
        if(next===(1<<bits)&&bits<12)bits++;
        if(next<4096){table.set(key,next++);}
        else {write(256);table.clear();bits=9;next=258;}
        prefix=suffix;
      }
      write(prefix);
      if(next===(1<<bits)&&bits<12)bits++;
      write(257);
      if(count)octet(buffer&255);
      flush();byte(0);
    }
    byte(59);
    return new Blob(chunks,{type:'image/gif'});
  }
  const api=Object.freeze({encode});
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.LoveGiftPostcardGif=api;
})(typeof window!=='undefined'?window:null);
