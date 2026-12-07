(function(root){
  'use strict';
  const fonts=Object.freeze({
    literata:Object.freeze({label:'Literata',file:'literata.woff',license:'literata-ofl.txt'}),
    golos:Object.freeze({label:'Golos Text',file:'golos-text.woff',license:'golos-text-ofl.txt'}),
    atelier:Object.freeze({label:'Noto Serif Display',file:'letter-atelier-display-regular.woff',license:'letter-atelier-ofl.txt'}),
    mono:Object.freeze({label:'Letter Mono',file:'gift-mono.woff',license:'plex-mono-ofl.txt'}),
    rounded:Object.freeze({label:'Letter Rounded',file:'gift-rounded.woff',license:'comfortaa-ofl.txt'})
  });
  const alignments=Object.freeze({left:'По левому краю',center:'По центру',right:'По правому краю'});
  const sizes=Object.freeze([90,100,115,130]);
  const alphabet='0123456789abcdefghijklmnopqrstuvwxyz';
  const maxStrokes=18,maxStrokeLength=112,maxDrawingLength=1400;
  const hasOwn=(object,key)=>Object.prototype.hasOwnProperty.call(object,key);
  const colors=['textColor','artColor'];
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  function cleanSymbol(input){
    if(typeof input!=='string')return '';
    const value=input.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,'').trim();
    const units=segmenter?Array.from(segmenter.segment(value),item=>item.segment):Array.from(value);
    let result='';
    for(const unit of units.slice(0,6)){
      if(result.length+unit.length>32)break;
      result+=unit;
    }
    return result;
  }
  function clean(value){
    if(!value||typeof value!=='object'||Array.isArray(value))return null;
    const out={};
    if(value.font!=null){
      if(typeof value.font!=='string'||!hasOwn(fonts,value.font))return null;
      out.font=value.font;
    }
    if(value.align!=null){
      if(typeof value.align!=='string'||!hasOwn(alignments,value.align))return null;
      out.align=value.align;
    }
    if(value.size!=null){
      if(!sizes.includes(value.size))return null;
      out.size=value.size;
    }
    for(const key of colors){
      if(value[key]!=null){
        if(typeof value[key]!=='string'||!/^#[a-f0-9]{6}$/i.test(value[key]))return null;
        out[key]=value[key].toLowerCase();
      }
    }
    if(value.symbol!=null){
      if(typeof value.symbol!=='string'||cleanSymbol(value.symbol)!==value.symbol)return null;
      if(value.symbol)out.symbol=value.symbol;
    }
    if(value.drawing!=null){
      if(!Array.isArray(value.drawing)||value.drawing.length>maxStrokes)return null;
      let total=0;
      for(const stroke of value.drawing){
        if(typeof stroke!=='string'||stroke.length%2||stroke.length<2||stroke.length>maxStrokeLength||!/^[0-9a-z]+$/.test(stroke))return null;
        total+=stroke.length;
        if(total>maxDrawingLength)return null;
      }
      if(value.drawing.length)out.drawing=value.drawing.slice();
    }
    return out;
  }
  function point(x,y){
    const unit=value=>alphabet[Math.round(Math.min(1,Math.max(0,value))*35)];
    return unit(x)+unit(y);
  }
  function paint(canvas,drawing,color){
    const ctx=canvas?.getContext?.('2d');
    if(!ctx)return;
    const {width,height}=canvas;
    const margin=6;
    const x=index=>margin+alphabet.indexOf(index)*(width-2*margin)/35;
    const y=index=>margin+alphabet.indexOf(index)*(height-2*margin)/35;
    ctx.clearRect(0,0,width,height);
    ctx.strokeStyle=color;
    ctx.fillStyle=color;
    ctx.lineWidth=Math.max(2,width/120);
    ctx.lineJoin='round';
    ctx.lineCap='round';
    for(const stroke of drawing){
      const startX=x(stroke[0]),startY=y(stroke[1]);
      ctx.beginPath();
      if(stroke.length===2){
        ctx.arc(startX,startY,ctx.lineWidth/2,0,2*Math.PI);
        ctx.fill();
        continue;
      }
      ctx.moveTo(startX,startY);
      for(let i=2;i<stroke.length;i+=2)ctx.lineTo(x(stroke[i]),y(stroke[i+1]));
      ctx.stroke();
    }
  }
  const api=Object.freeze({fonts,alignments,sizes,maxStrokes,maxStrokeLength,maxDrawingLength,cleanSymbol,clean,point,paint});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.LoveGiftLetterCustom=api;
})(typeof window==='undefined'?globalThis:window);
