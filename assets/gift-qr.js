/* Byte-mode QR v5-L for short gift URLs. All computation is local. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.LoveGiftQR=api;})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const n=37,cap=108,ecc=26;
  function mul(x,y){
    let z=0;
    while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&256)x^=285;}
    return z;
  }
  function correction(data){
    let g=[1],root=1;
    for(let k=0;k<ecc;k++){
      const next=Array(g.length+1).fill(0);
      g.forEach((v,i)=>{next[i]^=v;next[i+1]^=mul(v,root);});g=next;root=mul(root,2);
    }
    const rem=[...data,...Array(ecc).fill(0)];
    for(let i=0;i<data.length;i++){const lead=rem[i];if(lead)for(let j=0;j<g.length;j++)rem[i+j]^=mul(g[j],lead);}
    return rem.slice(-ecc);
  }
  function matrix(link){
    const url=new URL(link);
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw new Error('Нужна обычная онлайн-ссылка.');
    const raw=new TextEncoder().encode(url.href);
    if(raw.length>106)throw new Error('Для QR нужна короткая опубликованная ссылка.');
    const bits=[];
    const add=(v,len)=>{for(let i=len-1;i>=0;i--)bits.push((v>>>i)&1);};
    add(4,4);add(raw.length,8);for(const b of raw)add(b,8);
    add(0,Math.min(4,cap*8-bits.length));
    while(bits.length%8)bits.push(0);
    const code=[];
    for(let i=0;i<bits.length;i+=8)code.push(bits.slice(i,i+8).reduce((a,b)=>(a<<1)|b,0));
    while(code.length<cap)code.push((code.length-Math.ceil(bits.length/8))%2===0?236:17);
    const packed=[...code,...correction(code)];
    const m=Array.from({length:n},()=>Array(n).fill(null));
    const set=(x,y,bit)=>{if(x>=0&&x<n&&y>=0&&y<n)m[y][x]=Number(bit);};
    for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
    for(const [x,y] of [[3,3],[n-4,3],[3,n-4]])for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
      const d=Math.max(Math.abs(i),Math.abs(j));set(x+i,y+j,d!==2&&d!==4);
    }
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)set(30+i,30+j,Math.max(Math.abs(i),Math.abs(j))!==1);
    // Fixed mask 0, L-level format (BCH with fixed XOR).
    const fmt=0x77c4,b=i=>(fmt>>>i)&1;
    for(let i=0;i<6;i++)set(8,i,b(i));
    set(8,7,b(6));set(8,8,b(7));set(7,8,b(8));
    for(let i=9;i<15;i++)set(14-i,8,b(i));
    for(let i=0;i<8;i++)set(n-1-i,8,b(i));
    for(let i=8;i<15;i++)set(8,n-15+i,b(i));
    set(8,n-8,1);
    let p=0;
    for(let right=n-1;right>0;right-=2){
      if(right===6)right=5;
      for(let k=0;k<n;k++){
        const y=((right+1)&2)===0?n-1-k:k;
        for(let x=right;x>=right-1;x--)if(m[y][x]===null){
          const bit=p<packed.length*8?(packed[p>>3]>>>(7-(p&7)))&1:0;
          set(x,y,bit^Number((x+y)%2===0));p++;
        }
      }
    }
    if(p!==1079)throw new Error('Не удалось собрать QR-код.');
    return m;
  }
  const escapeXml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
  function card(url,options={}){
    const subtitle=escapeXml(String(options.subtitle||'').trim().slice(0,40));
    const signature=escapeXml(String(options.signature||'').trim().slice(0,52));
    const matrixValue=matrix(url);
    const path=matrixValue.map((row,y)=>row.map((v,x)=>v?'M'+x+' '+y+'h1v1h-1z':'').join('')).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 570" width="105mm" height="142.5mm" role="img" aria-label="Открытка с QR-кодом подарка">'+
      '<rect width="420" height="570" fill="#fff7ef"/><rect x="18" y="18" width="384" height="534" rx="18" fill="none" stroke="#a66574"/>'+
      '<text x="210" y="77" text-anchor="middle" fill="#824455" font-size="19" font-family="Georgia,serif">ЛИЧНОЕ ПИСЬМО</text>'+
      '<text x="210" y="127" text-anchor="middle" fill="#48272f" font-size="36" font-family="Georgia,serif">Если бы ты знала…</text>'+
      '<g transform="translate(99 173) scale(6)"><rect x="-4" y="-4" width="45" height="45" fill="#fff"/><path d="'+path+'" fill="#111" shape-rendering="crispEdges"/></g>'+
      '<text x="210" y="465" text-anchor="middle" fill="#48272f" font-size="16" font-family="system-ui,sans-serif">Наведи камеру, когда будет минутка.</text>'+
      (subtitle?'<text x="210" y="499" text-anchor="middle" fill="#824455" font-size="14" font-family="system-ui,sans-serif">'+subtitle+'</text>':'')+
      '<text x="210" y="526" text-anchor="middle" fill="#824455" font-size="'+(signature?14:24)+'" font-family="Georgia,serif">'+(signature||'♡')+'</text></svg>';
  }
  return Object.freeze({matrix,card});
});
