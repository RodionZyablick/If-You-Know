/* Self-contained, offline gift export. The caller explicitly supplies local media bytes. */
(function (factory) {
  'use strict';
  const api = factory();
  if (typeof window !== 'undefined') window.LovePortable = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(function () {
  'use strict';
  const SIZE_LIMIT = 20 * 1024 * 1024;
  const PHOTO_LIMIT = 5 * 1024 * 1024;
  const encoder = new TextEncoder();
  const defaults = [
    { title: 'Всё началось с тебя', text: 'С тобой даже в самые обычные дни есть что запомнить.' },
    { title: 'Наш момент', text: 'Я всё ещё улыбаюсь, когда вспоминаю об этом.' },
    { title: 'Когда становится тихо', text: 'Иногда мне особенно не хватает твоего голоса.' },
    { title: 'Если бы ты знала…', text: 'Мне хочется, чтобы в каждом обычном дне было место для тебя.' }
  ];

  function failure(code) {
    return Object.assign(new Error(code), { code });
  }
  function cleanText(value, max) {
    return typeof value === 'string' ? Array.from(value).slice(0, max).join('') : '';
  }
  function has(bytes, offset, chars) {
    return bytes.length >= offset + chars.length &&
      Array.from(chars, (ch, i) => bytes[offset + i] === ch.charCodeAt(0)).every(Boolean);
  }
  function mediaType(bytes, declared, kind) {
    if (kind === 'image') {
      if (declared === 'image/png' && bytes[0] === 137 && has(bytes, 1, 'PNG\r\n\x1a\n') && has(bytes, 12, 'IHDR')) return 'image/png';
      if (declared === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
      if (declared === 'image/webp' && has(bytes, 0, 'RIFF') && has(bytes, 8, 'WEBPVP8') && [32, 76, 88].includes(bytes[15])) return 'image/webp';
      return '';
    }
    if (['audio/mpeg', 'audio/mp3', 'audio/x-mp3'].includes(declared)) {
      if ((bytes.length >= 10 && has(bytes, 0, 'ID3') && [2, 3, 4].includes(bytes[3])) ||
          (bytes[0] === 255 && (bytes[1] & 0xe0) === 0xe0 && (bytes[1] & 0x06) !== 0 && (bytes[1] & 0x18) !== 0x08)) return 'audio/mpeg';
    }
    if (['audio/wav', 'audio/wave', 'audio/x-wav', 'audio/vnd.wave'].includes(declared) && has(bytes, 0, 'RIFF') && has(bytes, 8, 'WAVE')) return 'audio/wav';
    if (['audio/ogg', 'application/ogg'].includes(declared) && has(bytes, 0, 'OggS') && bytes[4] === 0) return 'audio/ogg';
    if (['audio/mp4', 'audio/m4a', 'audio/x-m4a'].includes(declared) && has(bytes, 4, 'ftyp') &&
        ['M4A ', 'M4B ', 'mp42', 'mp41', 'isom'].some(brand => has(bytes, 8, brand))) return 'audio/mp4';
    return '';
  }
  function asBase64(bytes) {
    // Every non-final chunk is divisible by 3; concatenation remains one base64 stream.
    const chunks = [];
    for (let i = 0; i < bytes.length; i += 24576) {
      chunks.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))));
    }
    return chunks.join('');
  }
  async function asset(blob, kind) {
    if (!blob) return '';
    if (typeof blob.arrayBuffer !== 'function' || !Number.isSafeInteger(blob.size) || blob.size <= 0) throw failure('unsupported-' + kind);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (bytes.length !== blob.size) throw failure('unsupported-' + kind);
    const type = mediaType(bytes, String(blob.type).toLowerCase().split(';')[0].trim(), kind);
    if (!type) throw failure('unsupported-' + kind);
    return 'data:' + type + ';base64,' + asBase64(bytes);
  }
  function escapedJSON(data) {
    return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0'));
  }

  const stylesheet = `
:root{color-scheme:dark;--base:#100a10;--panel:#241322;--rose:#ffb9d0;--ink:#fff3f6;--dim:#deb6c8;--line:#a7607b75}
:root[data-theme="midnight"]{--base:#0c101c;--panel:#171d36;--rose:#cbd2ff;--ink:#f4f4ff;--dim:#b7c0dd;--line:#9baff173}
*{box-sizing:border-box}body{margin:0;color:var(--ink);background:radial-gradient(ellipse at 70% -10%,var(--panel),transparent 70%),var(--base);font:17px/1.55 system-ui,sans-serif;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:24px} :root[data-bg="dawn"] body{background:radial-gradient(ellipse at 70% 0,#633d52,transparent 70%),var(--base)} :root[data-bg="city"] body{background:repeating-linear-gradient(136deg,#9569a213 0 2px,transparent 2px 24px),var(--base)} :root[data-bg="stars"] body{background:radial-gradient(circle at 18% 20%,#fff 0 1px,transparent 2px),radial-gradient(circle at 70% 10%,var(--rose) 0 1px,transparent 2px),radial-gradient(circle at 80% 60%,#fff 0 1px,transparent 2px),var(--base)} :root[data-bg="petals"] body,:root[data-bg="velvet"] body{background:radial-gradient(ellipse at 20% 0,#5d203f,transparent 80%),var(--base)}
main{width:min(100%,730px);border:1px solid var(--line);border-radius:27px;padding:clamp(20px,6vw,54px);background:#08070b45;box-shadow:0 20px 85px #0007;text-align:center;overflow-wrap:anywhere}
:root[data-finish="glass"] main{background:linear-gradient(155deg,#fff1,transparent 38%),#08070b55;backdrop-filter:blur(10px)}:root[data-finish="film"] main{border-radius:8px;border:5px double var(--line);background:#1b121af2;box-shadow:0 20px 85px #0007,inset 0 0 30px #0008}:root[data-finish="ink"] main{border-radius:2px;box-shadow:none;background:var(--base);border:2px solid var(--line);text-align:left}:root[data-finish="ink"] .actions{justify-content:flex-start}:root[data-finish="ink"] svg,:root[data-finish="ink"] pre{margin-left:0}:root .primary{color:var(--accent-ink,var(--base))}
h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.08;margin:.3em 0 .4em;font-size:clamp(34px,8vw,74px)}h2{font-size:clamp(28px,7vw,53px)}p{margin:.65rem 0 1.25rem;white-space:pre-wrap}.eyebrow{font:700 12px/1.4 ui-monospace,monospace;letter-spacing:.18em;color:var(--rose);text-transform:uppercase}
.actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:22px}button{border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--ink);font:600 15px/1.2 system-ui;padding:12px 18px;cursor:pointer}button:focus-visible{outline:2px solid var(--rose);outline-offset:4px}button[disabled]{opacity:.45;cursor:default}.primary{background:var(--rose);color:var(--base);border-color:transparent}img{max-height:43vh;max-width:100%;width:auto;border-radius:20px;object-fit:contain;border:1px solid var(--line);margin-bottom:12px}svg{width:min(45vw,154px);height:auto;margin:0 auto;color:var(--rose)}.pulse{animation:pulse 4s ease-in-out infinite;transform-origin:center}pre{white-space:pre-wrap;text-align:left;margin:1em auto;color:var(--rose);border:1px solid var(--line);padding:.65rem 1rem;border-radius:12px;max-width:32rem;font:14px/1.5 ui-monospace,monospace}small{color:var(--dim)}[hidden]{display:none!important}[data-enter]{animation:appear .43s ease both}@keyframes pulse{50%{transform:scale(1.055)}}@keyframes appear{from{opacity:0;transform:translateY(7px)}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
  const player = `(() => {
'use strict';
const d=JSON.parse(document.getElementById('gift-data').textContent);
const $=id=>document.getElementById(id);
const cover=$('cover'),stage=$('stage'),score=$('score'),title=$('title'),photo=$('photo');
document.documentElement.dataset.theme=d.theme;
document.documentElement.dataset.bg=d.background;
document.documentElement.dataset.finish=d.finish;
document.documentElement.lang=d.language;
if(/^#[0-9a-f]{6}$/i.test(d.accent)){
 const root=document.documentElement.style;
 const [r,g,b]=d.accent.slice(1).match(/../g).map(hex=>{const v=parseInt(hex,16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
 root.setProperty('--rose',d.accent);
 root.setProperty('--accent-ink',.2126*r+.7152*g+.0722*b>.179?'#000':'#fff');
}
const labels={
 ru:['Личное письмо','Для тебя','Открыть письмо','Назад','Дальше','К обложке','Звук вкл.','Звук выкл.','Глава','Музыка недоступна. Письмо всё равно можно прочитать.'],
 uk:['Особистий лист','Для тебе','Відкрити лист','Назад','Далі','До обкладинки','Звук увімк.','Звук вимк.','Розділ','Музика недоступна. Лист можна прочитати без неї.'],
 en:['A personal letter','For you','Open the letter','Back','Next','Back to the cover','Sound on','Sound off','Chapter','Music is unavailable. You can still read the letter.'],
 it:['Una lettera personale','Per te','Apri la lettera','Indietro','Avanti','Alla copertina','Audio attivo','Audio disattivato','Capitolo','La musica non è disponibile. Puoi comunque leggere la lettera.'],
 es:['Una carta personal','Para ti','Abre la carta','Atrás','Siguiente','Volver a la portada','Sonido sí','Sonido no','Capítulo','La música no está disponible. Aun así puedes leer la carta.']
};
const l=labels[d.language]||labels.ru;
$('cover-kicker').textContent=l[0]; $('cover-title').textContent=d.to||l[1]; $('open').textContent=l[2];
$('back').textContent=l[3]; $('sound').hidden=!d.audio;
if(d.image){photo.src=d.image;photo.hidden=false;$('cover-art').hidden=true;}
if(d.audio){score.volume=.65;score.src=d.audio;}
let n=0;
function sync(){const playing=!score.paused&&!score.ended; $('sound').textContent=playing?l[6]:l[7]; $('sound').setAttribute('aria-pressed',String(playing));}
for(const type of ['play','pause','ended'])score.addEventListener(type,sync);
sync();
function animateStage(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(typeof stage.animate==='function')stage.animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:({slow:560,normal:380,fast:200}[d.pace]||380),easing:'ease-out'});
}
function render(){
 const c=d.chapters[n];$('count').textContent=l[8]+' '+(n+1)+' / 4';title.textContent=c.title;
 $('code').textContent=c.code;$('code').hidden=!c.code;
 $('prose').textContent=(n===1&&d.memory?d.memory:n===3&&d.message?d.message:c.text)+(n===3&&d.from?'\\n\\n'+d.from:'');
 $('back').disabled=n===0;$('next').textContent=n===3?l[5]:l[4];
 animateStage();title.focus();
}
function play(){const result=score.play();if(result&&result.catch)result.catch(()=>{$('status').textContent=l[9];sync();});}
$('open').addEventListener('click',()=>{n=0;cover.hidden=true;stage.hidden=false;$('status').textContent='';render();if(d.audio)play();});
$('back').addEventListener('click',()=>{if(n>0){n--;render();}});
$('next').addEventListener('click',()=>{if(n<3){n++;render();return;}score.pause();if(score.readyState)score.currentTime=0;stage.hidden=true;cover.hidden=false;$('open').focus();});
$('sound').addEventListener('click',()=>{if(score.paused||score.ended){$('status').textContent='';play();}else score.pause();});
addEventListener('pagehide',()=>score.pause());
})();`;

  async function create({ gift = {}, chapters = [], audioFile, imageFile } = {}) {
    gift = gift && typeof gift === 'object' ? gift : {};
    chapters = Array.isArray(chapters) ? chapters : [];
    // Fail before allocating any substantial buffers, counting base64 expansion.
    const raw = (audioFile?.size || 0) + (imageFile?.size || 0);
    if (imageFile?.size > PHOTO_LIMIT || raw > Math.floor((SIZE_LIMIT - 64 * 1024) * .75)) throw failure('too-large');
    const [image, audio] = await Promise.all([asset(imageFile, 'image'), asset(audioFile, 'audio')]);
    const data = {
      to: cleanText(gift.to, 36), from: cleanText(gift.from, 36), memory: cleanText(gift.memory, 100), message: cleanText(gift.message, 220),
      theme: gift.theme === 'midnight' ? 'midnight' : 'rose',
      finish: ['glass','film','ink'].includes(gift.finish) ? gift.finish : 'glass',
      accent: typeof gift.accent === 'string' && /^#[0-9a-f]{6}$/i.test(gift.accent) ? gift.accent.toLowerCase() : '',
      background: ['orbit','petals','city','dawn','stars','velvet'].includes(gift.background) ? gift.background : 'orbit',
      language: ['ru','uk','en','it','es'].includes(gift.language) ? gift.language : 'ru',
      pace: ['slow','normal','fast'].includes(gift.pace) ? gift.pace : 'normal', audio, image,
      chapters: defaults.map((fallback, index) => {
        const supplied = chapters[index] || {};
        const code = Array.isArray(supplied.code) ? supplied.code.slice(0, 4).map(line =>
          Array.isArray(line) ? line.slice(0, 4).map(piece => cleanText(piece, 100)).join('') : cleanText(line, 150)
        ).join('\n') : cleanText(supplied.code, 400);
        return { title: cleanText(supplied.title, 100) || fallback.title, text: cleanText(supplied.text, 500) || fallback.text, code };
      })
    };
    const art = '<svg viewBox="0 0 120 85" aria-hidden="true"><g class="pulse" fill="none" stroke="currentColor" stroke-width="1"><path d="M60 73C50 65 14 46 18 26c3-16 25-23 42-4 17-19 39-12 42 4 4 20-32 39-42 47Z"/><ellipse cx="60" cy="38" rx="55" ry="16" opacity=".42" transform="rotate(-20 60 38)"/></g></svg>';
    const html = '<!doctype html><html lang="' + data.language + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\';style-src \'unsafe-inline\';img-src data:;media-src data:;connect-src \'none\';object-src \'none\';base-uri \'none\';form-action \'none\'">' +
      '<title>Интерактивное письмо</title><style>' + stylesheet + '</style></head><body><main>' +
      '<section id="cover"><p class="eyebrow" id="cover-kicker"></p><img id="photo" alt="" hidden><div id="cover-art">' + art + '</div><h1 id="cover-title"></h1><div class="actions"><button class="primary" id="open" type="button"></button></div></section>' +
      '<section id="stage" hidden><p class="eyebrow" id="count"></p>' + art + '<h2 id="title" tabindex="-1"></h2><pre id="code" aria-hidden="true" hidden></pre><p id="prose"></p><div class="actions"><button id="back" type="button"></button><button id="sound" type="button" aria-pressed="false" hidden></button><button class="primary" id="next" type="button"></button></div><small id="status" role="status"></small></section>' +
      '<noscript>Чтобы открыть письмо, включи JavaScript в браузере.</noscript></main><audio id="score" preload="none"></audio>' +
      '<script id="gift-data" type="application/json">' + escapedJSON(data) + '</script><script>' + player + '</script></body></html>';
    const bytes = encoder.encode(html).length;
    if (bytes > SIZE_LIMIT) throw failure('too-large');
    return { html, bytes, audio: !!audio, image: !!image };
  }

  async function download(options) {
    const { html, ...details } = await create(options);
    const link = document.createElement('a');
    const objectUrl = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    link.href = objectUrl;
    link.download = 'love-letter.html';
    document.body.append(link);
    link.click();
    link.remove();
    // Allow mobile browser download handoff to finish before releasing the in-memory URL.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    return details;
  }

  return Object.freeze({ create, download });
});
