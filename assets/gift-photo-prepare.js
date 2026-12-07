(function(root){
  'use strict';
  if(!root)return;
  const MIB=1024*1024,MAX_FILE=12*MIB,MAX_RESULT=2*MIB,MAX_PIXELS=40e6,MAX_UNCHANGED_PIXELS=25e6;
  const LONG_EDGE=1920,MAX_AXIS=16384;
  const FILE_ERROR='Не удалось прочитать фотографию. Выбери JPG, PNG или WebP.';
  const PHOTO_FORMAT='Поддерживаются только фото JPG, PNG и WebP.';
  const HEIC_ERROR='HEIC/HEIF не поддерживается. Сохрани фото как JPG, PNG или WebP.';
  const SIZE_ERROR='Фото должно быть не больше 12 МБ.';
  const PIXEL_ERROR='Фото слишком большое по разрешению. Уменьши его перед добавлением.';
  const COMPRESS_ERROR='Не удалось уменьшить фото до 2 МБ. Попробуй другое изображение.';
  const SOF=new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
  function ascii(bytes,start,s){
    for(let i=0;i<s.length;i++)if(bytes[start+i]!==s.charCodeAt(i))return false;
    return true;
  }
  function jpegSize(bytes,view){
    let at=2;
    while(at<bytes.length){
      if(bytes[at++]!==0xff)break;
      while(bytes[at]===0xff)at++;
      const marker=bytes[at++];
      if(marker===0xd9||marker===0xda||marker===0||at+2>bytes.length)break;
      const len=view.getUint16(at);
      if(len<2||at+len>bytes.length)break;
      if(SOF.has(marker)&&len>=8)
        return [view.getUint16(at+5),view.getUint16(at+3)];
      at+=len;
    }
    throw new Error(FILE_ERROR);
  }
  function webpSize(bytes,view,fileSize){
    // The still-image size comes from the required first image or extended header.
    const riffSize=view.getUint32(4,true)+8,chunkSize=view.getUint32(16,true);
    if(riffSize>fileSize||20+chunkSize+(chunkSize%2)>riffSize)throw new Error(FILE_ERROR);
    if(ascii(bytes,12,'VP8X')&&chunkSize===10&&bytes.length>=30){
      const u24=i=>bytes[i]+bytes[i+1]*256+bytes[i+2]*65536;
      return [1+u24(24),1+u24(27),Boolean(bytes[20]&2)];
    }
    if(ascii(bytes,12,'VP8L')&&chunkSize>=5&&bytes[20]===0x2f&&bytes.length>=25){
      const bits=view.getUint32(21,true);
      if(bits>>>29)throw new Error(FILE_ERROR);
      return [1+(bits&0x3fff),1+((bits>>>14)&0x3fff)];
    }
    if(ascii(bytes,12,'VP8 ')&&chunkSize>=10&&bytes.length>=30&&!(bytes[20]&1)&&
       bytes[23]===0x9d&&bytes[24]===0x01&&bytes[25]===0x2a)
      return [view.getUint16(26,true)&0x3fff,view.getUint16(28,true)&0x3fff];
    throw new Error(FILE_ERROR);
  }
  async function bytesOf(file,end){
    return new Uint8Array(await file.slice(0,end).arrayBuffer());
  }
  async function dimensions(file){
    const bytes=await bytesOf(file,64);
    const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    if(bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff){
      // SOF follows metadata; cap header scanning to avoid copying an entire large file.
      const header=await bytesOf(file,MIB);
      return jpegSize(header,new DataView(header.buffer,header.byteOffset,header.byteLength));
    }
    if(bytes[0]===137&&ascii(bytes,1,'PNG\r\n\x1a\n')){
      if(bytes.length<33||view.getUint32(8)!==13||!ascii(bytes,12,'IHDR'))throw new Error(FILE_ERROR);
      return [view.getUint32(16),view.getUint32(20)];
    }
    if(ascii(bytes,0,'RIFF')&&ascii(bytes,8,'WEBP')){
      if(bytes.length<20)throw new Error(FILE_ERROR);
      return webpSize(bytes,view,file.size);
    }
    if(/\.(heic|heif|heics|heifs)$/i.test(file.name||'')||/^image\/hei[cf](?:-sequence)?$/i.test(file.type||'')||
       (ascii(bytes,4,'ftyp')&&['heic','heix','hevc','hevx','mif1','msf1'].some(brand=>ascii(bytes,8,brand))))
      throw new Error(HEIC_ERROR);
    throw new Error(PHOTO_FORMAT);
  }
  function checkDimensions(w,h,max){
    if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0)throw new Error(FILE_ERROR);
    if(w>MAX_AXIS||h>MAX_AXIS||w*h>max)throw new Error(PIXEL_ERROR);
  }
  async function decode(file){
    if(typeof root.createImageBitmap==='function'){
      try{
        // Native decoder applies EXIF orientation exactly once before canvas drawing.
        const bitmap=await root.createImageBitmap(file,{imageOrientation:'from-image'});
        return {photo:bitmap,w:bitmap.width,h:bitmap.height,release:()=>bitmap.close()};
      }catch(_){/* Safari and some browsers require HTMLImageElement decoding. */}
    }
    const photo=new root.Image();
    const url=root.URL.createObjectURL(file);
    try{
      await new Promise((resolve,reject)=>{
        const timer=root.setTimeout(()=>finish(new Error(FILE_ERROR)),12000);
        function finish(error){
          root.clearTimeout(timer);photo.onload=photo.onerror=null;
          if(error)reject(error);else resolve();
        }
        photo.onload=()=>finish();
        photo.onerror=()=>finish(new Error(FILE_ERROR));
        photo.src=url;
      });
      return {photo,w:photo.naturalWidth,h:photo.naturalHeight,release:()=>{photo.removeAttribute('src');root.URL.revokeObjectURL(url);}};
    }catch(error){
      photo.removeAttribute('src');root.URL.revokeObjectURL(url);
      throw error;
    }
  }
  async function prepare(file){
    if(!file||typeof file.slice!=='function'||!Number.isSafeInteger(file.size)||file.size<=0)
      throw new Error(FILE_ERROR);
    if(file.size>MAX_FILE)throw new Error(SIZE_ERROR);
    const [width,height,animated]=await dimensions(file);
    checkDimensions(width,height,file.size<=MAX_RESULT?MAX_UNCHANGED_PIXELS:MAX_PIXELS);
    // The scene's existing image decoder and signature/type checks still run on this result.
    if(file.size<=MAX_RESULT)return file;
    if(animated)throw new Error('Большой анимированный WebP нельзя уменьшить как фото. Выбери неподвижный кадр.');
    let decoded,canvas;
    try{
      decoded=await decode(file);
      checkDimensions(decoded.w,decoded.h,MAX_PIXELS);
      canvas=root.document.createElement('canvas');
      const ctx=canvas.getContext('2d',{alpha:false});
      if(!ctx)throw new Error(COMPRESS_ERROR);
      for(const edge of [LONG_EDGE,1536,1200,960]){
        const ratio=Math.min(1,edge/Math.max(decoded.w,decoded.h));
        canvas.width=Math.max(1,Math.round(decoded.w*ratio));
        canvas.height=Math.max(1,Math.round(decoded.h*ratio));
        // JPEG cannot store alpha: use a deliberate white matte instead of browser-default black.
        ctx.fillStyle='#fff';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.drawImage(decoded.photo,0,0,canvas.width,canvas.height);
        for(const quality of [.86,.72,.58]){
          const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
          if(blob&&blob.type==='image/jpeg'&&blob.size>3&&blob.size<=MAX_RESULT){
            const bytes=await bytesOf(blob,3);
            if(bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff)throw new Error(COMPRESS_ERROR);
            const base=(file.name||'photo').replace(/\.[^.]+$/,'')||'photo';
            return new root.File([blob],base+'.jpg',{type:'image/jpeg',lastModified:file.lastModified});
          }
        }
        if(ratio===1&&canvas.width<=960&&canvas.height<=960)break;
      }
      throw new Error(COMPRESS_ERROR);
    }finally{
      if(canvas){canvas.width=0;canvas.height=0;}
      if(decoded)decoded.release();
    }
  }
  root.LoveGiftPhotoPrepare=Object.freeze({prepare});
})(typeof window!=='undefined'?window:null);
