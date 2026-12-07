/* One browser-local project, plus a portable, non-executable JSON backup. */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LoveGiftVault = api;
})(typeof window !== 'undefined' ? window : null, function (root) {
  'use strict';
  const custom=root?.LoveGiftLetterCustom||(typeof module==='object'&&module.exports?require('./gift-letter-custom.js'):null);
  const storyModel=root?.LoveGiftStoryData||(typeof module==='object'&&module.exports?require('./gift-story-data.js'):null);
  const catalog=root?.LoveGiftCatalog||(typeof module==='object'&&module.exports?require('./gift-catalog.js'):null);
  const editions=root?.LoveGiftFilmEditions||(typeof module==='object'&&module.exports?require('./gift-film-editions.js'):null);
  const MiB = 1024 * 1024;
  const LIMIT = Object.freeze({ audio: 12 * MiB, voice: 6 * MiB, photo: 3 * MiB, moment: 2 * MiB, voice2: 2 * MiB, voice3: 2 * MiB, project: 50 * MiB });
  const MOMENT_SLOTS = 5;
  const introKinds = new Set(['none','envelope','stars','type','bloom','iris','ribbon','film']);
  const DB = 'love-gift-local-project', STORE = 'vault', KEY = 'current';
  const FORMAT = 'love-gift-project', VERSION = 3;
  const types = Object.freeze({
    audio: Object.freeze({
      '.mp3': ['audio/mpeg', 'audio/mp3'],
      '.wav': ['audio/wav', 'audio/wave', 'audio/x-wav', 'audio/vnd.wave', 'audio/x-pn-wav'],
      '.ogg': ['audio/ogg', 'application/ogg'],
      '.m4a': ['audio/mp4', 'audio/m4a', 'audio/x-m4a'],
      '.webm': ['audio/webm']
    }),
    photo: Object.freeze({'.jpg': ['image/jpeg'], '.jpeg': ['image/jpeg'], '.png': ['image/png'], '.webp': ['image/webp']})
  });
  const enums = {
    motif: catalog?.motifs || ['heart', 'stars', 'rain', 'moon', 'orbit', 'rose', 'butterfly', 'diamond', 'planet', 'infinity', 'snowflake', 'crane'],
    look: ['amber', 'noir', 'blush', 'celestial', 'paper', 'midnight', 'porcelain', 'emerald', 'coral', 'lavender', 'neon', 'monochrome'],
    modelLoop: ['drift', 'spin', 'rock', 'float', 'still'],
    motion: ['type','reveal','dissolve'],
    loop: ['none','aurora','rain','petals','fireflies','film'],
    sticker: ['none','heart','spark','petal'],
    language: ['ru','uk','en','it','es'],
    track: ['terminal', 'original', 'quiet', 'bright', 'none', 'catalog-morning', 'catalog-orbit', 'catalog-metro', 'catalog-home', 'catalog-snow', 'catalog-letters', 'catalog-sunrise'],
    category: ['love','distance','friendship','occasion'],
    edition: editions?.list.map(item=>item.id) || ['terminal'],
    modelStyle: catalog?.modelStyles || ['wire'],
    theme: ['amber','film','ink']
  };
  const msg = {
    invalid: 'Файл проекта не распознан или повреждён.',
    version: 'Эта версия проекта пока не поддерживается.',
    size: 'Файл проекта больше 50 МБ.',
    media: 'В проекте есть повреждённое фото или музыка неподдерживаемого формата.',
    storage: 'Не удалось сохранить или открыть черновик в этом браузере.',
    conflict: 'Этот проект уже изменился в другой вкладке. Текущие правки можно сохранить отдельным проектом.',
    missing: 'Такого проекта в этом браузере нет.',
    archived: 'Этот проект убран в архив. Его можно вернуть из списка проектов.',
    quota: 'В браузере не хватает места для черновика. Скачай файл проекта.'
  };
  function error(code) { const e = new Error(msg[code]); e.code = code; return e; }
  const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const number = (x, lo, hi) => Number.isFinite(x) && x >= lo && x <= hi;
  const text = (x, max) => typeof x === 'string' && x.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(x);
  function cleanData(s) {
    if (!object(s) || !number(s.duration, 4, 90) || !Array.isArray(s.scenes) || s.scenes.length < 1 || s.scenes.length > 12 ||
        !text(s.recipient ?? '', 72) || !text(s.signature ?? '', 72)) throw error('invalid');
    const scenes = []; let last = -1;
    for (const row of s.scenes) {
      if (!object(row) || !number(row.start, 0, s.duration - .1) || row.start <= last || (!scenes.length && row.start !== 0) ||
          !text(row.title, 65) || !Array.isArray(row.lines) || !row.lines.length || row.lines.length > 6 ||
          !row.lines.every(line => text(line, 145))) throw error('invalid');
      const scene = { title: row.title, lines: [...row.lines], start: row.start };
      if (row.photoSlot != null) {
        if (!Number.isInteger(row.photoSlot) || row.photoSlot < 0 || row.photoSlot > MOMENT_SLOTS) throw error('invalid');
        if (row.photoSlot) scene.photoSlot = row.photoSlot;
      }
      if (row.chapter != null) {
        const chapter = storyModel?.cleanChapter(row.chapter);
        if (!chapter) throw error('invalid');
        scene.chapter = chapter;
      }
      scenes.push(scene);
      last = row.start;
    }
    const out = {recipient: s.recipient ?? '', signature: s.signature ?? '', duration: s.duration, scenes};
    if (s.coverTitle != null) {
      if (!text(s.coverTitle, 72)) throw error('invalid');
      out.coverTitle=s.coverTitle;
    }
    if (s.modelAccent != null) {
      if (typeof s.modelAccent !== 'string' || !/^#[a-f\d]{6}$/i.test(s.modelAccent)) throw error('invalid');
      out.modelAccent=s.modelAccent;
    }
    if (s.accent != null) {
      if (typeof s.accent !== 'string' || !/^#[\da-f]{6}$/i.test(s.accent)) throw error('invalid');
      out.accent = s.accent;
    }
    if (s.intro != null) {
      const intro = s.intro;
      if (!object(intro) || !introKinds.has(intro.kind) || !text(intro.title ?? '', 72) || !text(intro.note ?? '', 120) ||
          (intro.accent != null && (typeof intro.accent !== 'string' || !/^#[\da-f]{6}$/i.test(intro.accent)))) throw error('invalid');
      out.intro = {kind:intro.kind, title:intro.title ?? '', note:intro.note ?? ''};
      if (intro.accent != null) out.intro.accent = intro.accent;
    }
    if(s.letterStyle!=null){
      const value=custom?.clean(s.letterStyle);
      if(!value)throw error('invalid');
      out.letterStyle=value;
    }
    if (s.story != null) {
      const story = storyModel?.clean(s.story);
      if (!story || story.envelopes.some(row=>row.locked)) throw error('invalid');
      out.story = story;
    }
    if (s.afterword != null) {
      const value=s.afterword;
      if (!object(value)||!text(value.text??'',280)||
          (value.photo!=null&&typeof value.photo!=='boolean')||
          (value.voice!=null&&typeof value.voice!=='boolean')) throw error('invalid');
      out.afterword={text:value.text??'',photo:value.photo===true,voice:value.voice===true};
    }
    for (const [field, allowed] of Object.entries(enums)) {
      if (s[field] == null) continue;
      if (!allowed.includes(s[field])) throw error('invalid');
      out[field] = s[field];
    }
    if (s.trackStart != null) {
      if (!number(s.trackStart, 0, 899.5)) throw error('invalid');
      out.trackStart = s.trackStart;
    }
    if (s.trackEnd != null) {
      if (!number(s.trackEnd, (out.trackStart ?? 0) + .01, 900)) throw error('invalid');
      out.trackEnd = s.trackEnd;
    }
    if (s.voiceStart != null) {
      if (!number(s.voiceStart, 0, s.duration - .5)) throw error('invalid');
      out.voiceStart = s.voiceStart;
    }
    return out;
  }
  function cleanName(name) {
    if (!text(name, 180) || /[\\/:<>|?*"\u202a-\u202e\u2066-\u2069]/u.test(name) || name.trim() !== name) throw error('media');
    return name;
  }
  function mediaInfo(kind, f, size) {
    if (!object(f) || !Number.isSafeInteger(size) || size < 8 || size > LIMIT[kind]) throw error('media');
    const name = cleanName(f.name);
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
    const allowed = types[kind === 'moment' ? 'photo' : kind.startsWith('voice') ? 'audio' : kind][ext];
    // Some OS file pickers supply an empty/generic type. Keep it unchanged
    // after validating the extension and signature, rather than relabel bytes.
    const mime = f.type;
    if (!allowed || typeof mime !== 'string' || !(mime === '' || mime === 'application/octet-stream' || allowed.includes(mime)) ||
        !Number.isSafeInteger(f.lastModified) || f.lastModified < 0) throw error('media');
    return {name, type:mime, ext, lastModified:f.lastModified};
  }
  function signature(v, ext) {
    if (ext === '.webm') return v[0] === 0x1a && v[1] === 0x45 && v[2] === 0xdf && v[3] === 0xa3 && String.fromCharCode(...v).includes('webm');
    const ascii = (i, n) => String.fromCharCode(...v.subarray(i, i + n));
    switch (ext) {
      case '.jpg': case '.jpeg': return v[0] === 255 && v[1] === 216 && v[2] === 255;
      case '.png': return v[0] === 137 && ascii(1,7) === 'PNG\r\n\x1a\n';
      case '.webp': return ascii(0,4) === 'RIFF' && ascii(8,4) === 'WEBP';
      case '.wav': return ascii(0,4) === 'RIFF' && ascii(8,4) === 'WAVE';
      case '.ogg': return ascii(0,4) === 'OggS' && (ascii(28,8) === 'OpusHead' || ascii(29,6) === 'vorbis');
      case '.mp3': return ascii(0,3) === 'ID3' || (v[0] === 255 && (v[1] & 224) === 224 && (v[1] & 6) === 2);
      case '.m4a': return ascii(4,4) === 'ftyp' && /^(M4A |M4B |mp42|mp41|isom)$/.test(ascii(8,4));
      default: return false;
    }
  }
  async function inspect(kind, file) {
    if (file == null) return null;
    if (!(file instanceof Blob)) throw error('media');
    const meta = mediaInfo(kind, file, file.size);
    if (!signature(new Uint8Array(await file.slice(0, 64).arrayBuffer()), meta.ext)) throw error('media');
    const {name, type, lastModified} = meta;
    return {name,type,lastModified, blob:file};
  }
  async function collectMedia(snapshot) {
    const [audio,photo] = await Promise.all([inspect('audio', snapshot.audio),inspect('photo', snapshot.photo)]);
    const result = {audio,photo};
    for (const key of ['voice','voice2','voice3']) if (snapshot[key] != null) result[key] = await inspect(key,snapshot[key]);
    if (snapshot.moments != null) result.moments = await Promise.all(momentSlots(snapshot.moments).map(file=>inspect('moment',file)));
    return result;
  }
  async function record(snapshot) {
    if (!object(snapshot)) throw error('invalid');
    return {data:cleanData(snapshot.data), ...await collectMedia(snapshot)};
  }
  function momentSlots(files) {
    if (!Array.isArray(files) || files.length !== MOMENT_SLOTS || Array.from({length:MOMENT_SLOTS},(_,i)=>i).some(i=>!Object.hasOwn(files,i)) || Object.keys(files).length !== MOMENT_SLOTS) throw error('media');
    return files;
  }
  function toFile(item) {
    if (!item) return null;
    return new File([item.blob], item.name, {type:item.type,lastModified:item.lastModified});
  }
  function bytesToBase64(bytes) {
    const chunks = [];
    for (let i=0; i<bytes.length; i+=24576) chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
    return chunks.join('');
  }
  async function toWire(item) {
    if (!item) return null;
    return {name:item.name,type:item.type,lastModified:item.lastModified,
      bytes:bytesToBase64(new Uint8Array(await item.blob.arrayBuffer()))};
  }
  async function encode(snapshot) {
    const checked = await record(snapshot);
    const audio = await toWire(checked.audio), photo = await toWire(checked.photo);
    const wire = {format:FORMAT,version:VERSION,data:checked.data,audio,photo};
    for (const key of ['voice','voice2','voice3']) if (checked[key]) wire[key] = await toWire(checked[key]);
    if (snapshot.delivery != null) wire.delivery = deliveryOptions(snapshot.delivery);
    if (checked.moments) {
      wire.moments = [];
      // Keep only one full decoded moment buffer live while encoding each slot.
      for (const item of checked.moments) wire.moments.push(await toWire(item));
    }
    return new Blob([JSON.stringify(wire)], {type:'application/json'});
  }
  function fromWire(kind, item) {
    if (item === null) return null;
    if (!object(item) || typeof item.bytes !== 'string') throw error('media');
    const b64 = item.bytes;
    const end = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
    const size = b64.length / 4 * 3 - end;
    const meta = mediaInfo(kind,item,size);
    if (!b64 || b64.length % 4 || /[^A-Za-z0-9+/]/.test(b64.slice(0,b64.length-end))) throw error('media');
    // Verify the magic bytes before allocating a full decoded attachment.
    try {
      const head = Uint8Array.from(atob(b64.slice(0,88)), x=>x.charCodeAt(0));
      if (!signature(head,meta.ext)) throw error('media');
      const chunks = [];
      for (let i=0; i<b64.length; i+=65536) chunks.push(Uint8Array.from(atob(b64.slice(i,i+65536)), c=>c.charCodeAt(0)));
      return new File(chunks, meta.name, {type:meta.type,lastModified:meta.lastModified});
    } catch (_) { throw error('media'); }
  }
  async function decode(file) {
    if (!(file instanceof Blob) || !file.size) throw error('invalid');
    if (file.size > LIMIT.project) throw error('size');
    let raw;
    try { raw = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())); }
    catch (_) { throw error('invalid'); }
    if (!object(raw) || raw.format !== FORMAT) throw error('invalid');
    if (![1,2,VERSION].includes(raw.version)) throw error('version');
    const data = cleanData(raw.data);
    const audio = fromWire('audio', raw.audio), photo = fromWire('photo',raw.photo);
    const result = {data,audio,photo};
    if (raw.version >= 3 && raw.delivery != null) result.delivery = deliveryOptions(raw.delivery);
    if (raw.version >= 3) for (const key of ['voice','voice2','voice3']) if (raw[key] != null) result[key] = fromWire(key,raw[key]);
    if (raw.version >= 2 && raw.moments != null) result.moments = momentSlots(raw.moments).map(item=>fromWire('moment',item));
    return result;
  }
  function open() {
    return new Promise((resolve,reject)=>{
      let timer, req, done=false;
      function finish(err, db) {
        if (done) { db?.close(); return; }
        done=true;clearTimeout(timer);
        if(err) reject(err);else resolve(db);
      }
      try {
        if (!root?.indexedDB) { finish(error('storage')); return; }
        req=root.indexedDB.open(DB,1);
      } catch (_) { finish(error('storage')); return; }
      timer=setTimeout(()=>finish(error('storage')),3500);
      req.onupgradeneeded=()=>{
        try { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); }
        catch (_) { finish(error('storage')); }
      };
      req.onsuccess=()=>finish(null,req.result);
      req.onerror=req.onblocked=()=>finish(error('storage'));
    });
  }
  function translate(cause) { return error(cause?.name==='QuotaExceededError'?'quota':'storage'); }
  async function request(mode, op) {
    const db=await open();
    try {
      return await new Promise((resolve,reject)=>{
        let tx,q,result;
        try { tx=db.transaction(STORE,mode); q=op(tx.objectStore(STORE)); }
        catch (cause) { reject(translate(cause)); return; }
        q.onsuccess=()=>{ result=q.result; };
        tx.oncomplete=()=>resolve(result);
        tx.onerror=tx.onabort=()=>reject(translate(q.error || tx.error));
      });
    } finally { db.close(); }
  }
  let tail=Promise.resolve();
  function queue(fn) {
    const run=tail.then(fn);
    tail=run.catch(()=>{});
    return run;
  }
  function save(snapshot) {
    return queue(async()=>{
      const checked=await record(snapshot);
      await request('readwrite',store=>store.put(checked,KEY));
    });
  }
  function load() {
    return queue(async()=>{
      const saved=await request('readonly',store=>store.get(KEY));
      if (!saved) return null;
      return {data:cleanData(saved.data),...toFiles(saved)};
    });
  }
  function clear() { return queue(()=>request('readwrite',store=>store.delete(KEY)).then(()=>undefined)); }

  const projectMeta='named/meta/';
  const validProjectId=id=>typeof id==='string'&&/^[0-9a-f-]{36}$/.test(id);
  const projectKey=(kind,id)=>'named/'+kind+'/'+id;
  const label=(value,fallback='Без названия')=>{
    const normalized=typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,80):'';
    return normalized || fallback;
  };
  function toFiles(saved) {
    const result={audio:toFile(saved.audio),photo:toFile(saved.photo)};
    for(const key of ['voice','voice2','voice3'])if(saved[key])result[key]=toFile(saved[key]);
    if(saved.moments)result.moments=momentSlots(saved.moments).map(toFile);
    return result;
  }
  function deliveryOptions(value) {
    return {days:[7,30,90].includes(value?.days)?value.days:30,protected:value?.protected===true};
  }
  function createMeta(id,name,data,saved,previous) {
    const nFiles=saved
      ? ['audio','photo','voice','voice2','voice3'].filter(key=>saved[key]).length+(saved.moments?.filter(Boolean).length||0)
      : (previous?.nFiles||0);
    return {
      id,name,updatedAt:Date.now(),revision:(previous?.revision||0)+1,
      format:data.story?.format||'timeline',nScenes:data.scenes.length,nFiles,archived:false
    };
  }
  async function namedTransaction(mode, apply) {
    const db=await open();
    try {
      return await new Promise((resolve,reject)=>{
        let tx,result,expectedError;
        try{
          tx=db.transaction(STORE,mode);
          const store=tx.objectStore(STORE);
          const set=value=>{result=value;};
          const fail=cause=>{expectedError=cause;tx.abort();};
          const when=(req,next)=>{
            req.onsuccess=()=>{
              try{next(req.result);}catch(cause){fail(cause);}
            };
          };
          tx.oncomplete=()=>resolve(result);
          tx.onabort=()=>reject(expectedError||translate(tx.error));
          apply(store,set,when);
        }catch(cause){
          try{tx?.abort();}catch{}
          reject(cause?.code?cause:translate(cause));
        }
      });
    }finally{db.close();}
  }
  function listNamed() {
    return namedTransaction('readonly',(store,set,when)=>{
      const span=root.IDBKeyRange.bound(projectMeta,projectMeta+'\uffff');
      when(store.getAll(span),rows=>set(rows.filter(row=>validProjectId(row?.id)).sort((a,b)=>b.updatedAt-a.updatedAt)));
    });
  }
  function getNamed(id) {
    if(!validProjectId(id))return Promise.reject(error('missing'));
    return namedTransaction('readonly',(store,set,when)=>{
      when(store.get(projectKey('meta',id)),meta=>{
        if(!meta)throw error('missing');
        when(store.get(projectKey('text',id)),source=>{
          if(!source)throw error('invalid');
          when(store.get(projectKey('media',id)),saved=>{
            set({meta,data:cleanData(source.data),delivery:deliveryOptions(source.delivery),...toFiles(saved||{})});
          });
        });
      });
    });
  }
  async function createNamed(snapshot,name) {
    const data=cleanData(snapshot.data);
    const saved=await collectMedia(snapshot);
    const id=root.crypto.randomUUID();
    const meta=createMeta(id,label(name,label(data.coverTitle)),data,saved);
    return namedTransaction('readwrite',(store,set)=>{
      store.add(meta,projectKey('meta',id));
      store.add({data,delivery:deliveryOptions(snapshot.delivery)},projectKey('text',id));
      store.add(saved,projectKey('media',id));
      set(meta);
    });
  }
  async function saveNamed(id,revision,snapshot,withMedia=false) {
    if(!validProjectId(id))throw error('missing');
    const data=cleanData(snapshot.data);
    const saved=withMedia?await collectMedia(snapshot):null;
    return namedTransaction('readwrite',(store,set,when)=>{
      when(store.get(projectKey('meta',id)),previous=>{
        if(!previous)throw error('missing');
        if(previous.archived)throw error('archived');
        if(previous.revision!==revision)throw error('conflict');
        const meta=createMeta(id,previous.name,data,saved,previous);
        store.put(meta,projectKey('meta',id));
        store.put({data,delivery:deliveryOptions(snapshot.delivery)},projectKey('text',id));
        if(saved)store.put(saved,projectKey('media',id));
        set(meta);
      });
    });
  }
  function updateNamed(id,revision,changes) {
    if(!validProjectId(id))return Promise.reject(error('missing'));
    return namedTransaction('readwrite',(store,set,when)=>{
      when(store.get(projectKey('meta',id)),previous=>{
        if(!previous)throw error('missing');
        if(previous.revision!==revision)throw error('conflict');
        const next={...previous};
        if(changes.name!=null)next.name=label(changes.name,previous.name);
        if(typeof changes.archived==='boolean')next.archived=changes.archived;
        // Name is project metadata. Changing it never invalidates the editor's text revision.
        if(next.archived!==previous.archived)next.revision++;
        next.updatedAt=Date.now();
        store.put(next,projectKey('meta',id));
        set(next);
      });
    });
  }

  return Object.freeze({load,save,clear,encode,decode,limits:LIMIT,validProjectId,listNamed,getNamed,createNamed,saveNamed,updateNamed});
});
