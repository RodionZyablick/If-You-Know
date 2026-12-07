const MiB = 1024 * 1024;
const maxAudio = 12 * MiB, maxVoice = 6 * MiB, maxPhoto = 3 * MiB, maxMoment = 2 * MiB;
const momentKeys = ['moment1', 'moment2', 'moment3', 'moment4', 'moment5'];
const extraVoiceKeys = ['voice2','voice3'];
const mediaLimits = [['audio',maxAudio], ['voice',maxVoice], ...extraVoiceKeys.map(key => [key, 2 * MiB]), ['photo',maxPhoto], ...momentKeys.map(key => [key,maxMoment])];
const fieldsAllowed = new Set(['data', 'delivery', ...mediaLimits.map(([key]) => key)]);
const maxMedia = maxAudio + maxVoice + maxPhoto + momentKeys.length * maxMoment + extraVoiceKeys.length * 2 * MiB;
const maxUpload = maxMedia + 256 * 1024;
const prefix = '/api/terminal', giftPrefix = 'terminal/gifts/', replyPrefix = 'terminal/replies/', limitPrefix = 'terminal/quotas/';
const idPattern = '(\\d{10}_[A-Za-z0-9_-]{22})';
const giftRoute = new RegExp('^' + prefix + '/gifts/' + idPattern + '(?:/(audio|voice|voice[23]|photo|moment[1-5]|unlock|reply|reply-media))?$');
const ttlSeconds = 30 * 86400;
const common = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()'
};
const privateHeaders = {
  ...common, 'Cache-Control': 'private, no-store', 'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow, noarchive'
};
const nowSeconds = () => Math.floor(Date.now() / 1000);
const numeric = (value, min, max) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const dash = (len) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(len)))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const hash = async (str) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)))].map((c) => c.toString(16).padStart(2, '0')).join('');
const recordKey = (id) => giftPrefix + id;
const isBrowserOrigin = (request) => request.headers.get('Origin') === new URL(request.url).origin && request.headers.get('Sec-Fetch-Site') !== 'cross-site';
const problem = (status, error) => json({ error }, status);
const json = (data, status = 200) => Response.json(data, { status, headers: privateHeaders });
const isObject = (val) => val !== null && typeof val === 'object' && !Array.isArray(val);
const text = (v, n) => typeof v === 'string' && v.length <= n && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(v);
const config = {
  accents: /^#[a-f\d]{6}$/i,
  introKinds: new Set(['none','envelope','stars','type','bloom','iris','ribbon','film']),
  optional: {
    theme: new Set(['amber', 'film', 'ink']),
    track: new Set(['terminal', 'original', 'quiet', 'bright', 'none', 'catalog-morning', 'catalog-orbit', 'catalog-metro', 'catalog-home', 'catalog-snow', 'catalog-letters', 'catalog-sunrise']),
    motif: new Set(['heart', 'stars', 'rain', 'moon', 'orbit', 'rose', 'butterfly', 'diamond', 'planet', 'infinity', 'snowflake', 'crane','letter','lantern','present','cat','fox','bear','rabbit','duck','owl','frog','whale','fish','turtle','mushroom','cactus','tree','pine','palm','cloud','sun','comet','rocket','ufo','castle','cottage','bridge','coffee','cupcake','candle','key','camera','compass','hourglass','seashell','jellyfish','carousel','gramophone','firefly','typewriter','swan','gothheart']),
    edition: new Set(['terminal','novel','editorial','gothic','runic','voxel','cartoon','polaroid','letterpress','silent','neonpop','comic','notebook','cinema','stargazer','folklore','ink','botanical','watercolor','typographic','postal']),
    modelStyle: new Set(['wire','voxel','cartoon','ink','porcelain','metal','neon','paper','cel','blueprint','stained','obsidian','wood']),
    look: new Set(['amber', 'noir', 'blush', 'celestial', 'paper', 'midnight', 'porcelain', 'emerald', 'coral', 'lavender', 'neon', 'monochrome']),
    modelLoop: new Set(['drift', 'spin', 'rock', 'float', 'still']),
    motion: new Set(['type', 'reveal', 'dissolve']),
    language: new Set(['ru', 'uk', 'en', 'it', 'es']),
    loop: new Set(['none', 'aurora', 'rain', 'petals', 'fireflies', 'film']),
    sticker: new Set(['none', 'heart', 'spark', 'petal'])
  }
};

function validateData(data) {
  if (!isObject(data) || !numeric(data.duration, 4, 240) || !Array.isArray(data.scenes) || data.scenes.length < 1 || data.scenes.length > 12) return null;
  if (!text(data.recipient ?? '', 120) || !text(data.signature ?? '', 120)) return null;
  if (data.accent != null && (typeof data.accent !== 'string' || !config.accents.test(data.accent))) return null;
  let previous = -1;
  const scenes = [];
  for (const scene of data.scenes) {
    if (!isObject(scene) || !text(scene.title ?? '', 150) || !numeric(scene.start, 0, data.duration - 0.1) || scene.start <= previous || (!scenes.length && scene.start !== 0)
        || !Array.isArray(scene.lines) || scene.lines.length < 1 || scene.lines.length > 12 || !scene.lines.every((line) => text(line, 400))) return null;
    const normalized = { title: scene.title ?? '', lines: [...scene.lines], start: scene.start };
    if (scene.photoSlot != null) {
      if (!Number.isInteger(scene.photoSlot) || scene.photoSlot < 0 || scene.photoSlot > momentKeys.length) return null;
      if (scene.photoSlot) normalized.photoSlot = scene.photoSlot;
    }
    if (scene.chapter != null) {
      const chapter = globalThis.LoveGiftStoryData?.cleanChapter(scene.chapter);
      if (!chapter) return null;
      normalized.chapter = chapter;
    }
    scenes.push(normalized);
    previous = scene.start;
  }
  const out = { recipient: data.recipient ?? '', signature: data.signature ?? '', duration: data.duration, scenes };
  if (!text(data.coverTitle ?? '', 72)) return null;
  if (data.coverTitle != null) out.coverTitle = data.coverTitle;
  if (data.accent != null) out.accent = data.accent;
  if (data.modelAccent != null) {
    if (typeof data.modelAccent !== 'string' || !config.accents.test(data.modelAccent)) return null;
    out.modelAccent = data.modelAccent;
  }
  if (data.intro != null) {
    const intro = data.intro;
    if (!isObject(intro) || !config.introKinds.has(intro.kind) || !text(intro.title ?? '', 72) || !text(intro.note ?? '', 120) ||
        (intro.accent != null && (typeof intro.accent !== 'string' || !config.accents.test(intro.accent)))) return null;
    out.intro = { kind:intro.kind, title:intro.title ?? '', note:intro.note ?? '' };
    if (intro.accent != null) out.intro.accent = intro.accent;
  }
  if(data.letterStyle!=null){
    const style=globalThis.LoveGiftLetterCustom?.clean(data.letterStyle);
    if(!style)return null;
    out.letterStyle=style;
  }
  if (data.story != null) {
    const story = globalThis.LoveGiftStoryData?.clean(data.story);
    if (!story || story.envelopes.some(row => row.locked)) return null;
    out.story = story;
  }
  if (data.afterword != null) {
    const value=data.afterword;
    if (!isObject(value)||!text(value.text??'',280)||
        (value.photo!=null&&typeof value.photo!=='boolean')||
        (value.voice!=null&&typeof value.voice!=='boolean')) return null;
    out.afterword={text:value.text??'',photo:value.photo===true,voice:value.voice===true};
  }
  if (data.trackStart != null) {
    if (!numeric(data.trackStart, 0, 3600)) return null;
    out.trackStart = data.trackStart;
  }
  if (data.trackEnd != null) {
    if (!numeric(data.trackEnd, (out.trackStart ?? 0) + 0.01, 3600)) return null;
    out.trackEnd = data.trackEnd;
  }
  if (data.voiceStart != null) {
    if (!numeric(data.voiceStart, 0, data.duration - .5)) return null;
    out.voiceStart = data.voiceStart;
  }
  for (const [key, allowed] of Object.entries(config.optional))
    if (allowed.has(data[key])) out[key] = data[key];
  return out;
}

const ascii = (v, n, k) => String.fromCharCode(...v.slice(n, n + k));
function sniff(v, kind) {
  if (v.length < 8) return '';
  if (kind === 'photo') {
    if (v[0] === 0xff && v[1] === 0xd8 && v[2] === 0xff) return 'image/jpeg';
    if (v[0] === 0x89 && ascii(v,1,7) === 'PNG\r\n\x1a\n') return 'image/png';
    if (ascii(v,0,4) === 'RIFF' && ascii(v,8,4) === 'WEBP') return 'image/webp';
    return '';
  }
  if (ascii(v,0,4) === 'RIFF' && ascii(v,8,4) === 'WAVE') return 'audio/wav';
  if (v[0] === 0x1a && v[1] === 0x45 && v[2] === 0xdf && v[3] === 0xa3 && ascii(v,0,64).includes('webm')) return 'audio/webm';
  if (ascii(v,0,4) === 'OggS' && (ascii(v,28,8) === 'OpusHead' || ascii(v,29,6) === 'vorbis')) return 'audio/ogg';
  if (ascii(v,0,3) === 'ID3' || (v[0] === 255 && (v[1] & 0xe0) === 0xe0 && (v[1] & 0x06) === 0x02)) return 'audio/mpeg';
  if (ascii(v,4,4) === 'ftyp' && /^(M4A |M4B |mp42|mp41|isom)$/.test(ascii(v,8,4))) return 'audio/mp4';
  return '';
}

async function boundedForm(request, limit = maxUpload) {
  const type = request.headers.get('Content-Type');
  if (!type || !/^multipart\/form-data\s*;/i.test(type) || type.length > 200) return problem(415, 'multipart_required');
  const size = request.headers.get('Content-Length');
  if (size != null && (!/^\d+$/.test(size) || Number(size) > limit)) return problem(413, 'upload_too_large');
  if (!request.body) return problem(400, 'missing_body');
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel().catch(() => {});
        return problem(413, 'upload_too_large');
      }
      chunks.push(value);
    }
    return await new Response(new Blob(chunks), { headers: { 'Content-Type': type } }).formData();
  } catch (_) { return problem(400, 'bad_multipart'); }
  finally { reader.releaseLock(); }
}

async function reserveQuota(bucket, bytes) {
  const day = Math.floor(nowSeconds() / 86400);
  const key = limitPrefix + day;
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await bucket.get(key);
    const use = existing ? await existing.json() : { n: 0, bytes: 0 };
    if (use.n >= 100 || use.bytes + bytes > 150 * MiB) return false;
    const onlyIf = existing
      ? new Headers({ 'If-Match': existing.httpEtag ?? '"' + existing.etag + '"' })
      : new Headers({ 'If-None-Match': '*' });
    const saved = await bucket.put(key, JSON.stringify({ n: use.n + 1, bytes: use.bytes + bytes }), { onlyIf });
    if (saved) return true;
  }
  return false;
}

async function sweep(bucket) {
  if (typeof bucket.list !== 'function') return;
  const now = nowSeconds();
  // Keys begin with expiration time, so the oldest keys are first.
  const oldest = await bucket.list({ prefix: giftPrefix, limit: 20 });
  const expired = oldest.objects.filter((o) => Number(o.key.slice(giftPrefix.length, giftPrefix.length + 10)) <= now).map((o) => o.key);
  if (expired.length) await bucket.delete(expired);
  const replies = await bucket.list({ prefix: replyPrefix, limit: 20 });
  const expiredReplies = replies.objects.filter(o => Number(o.key.slice(replyPrefix.length, replyPrefix.length + 10)) <= now).map(o => o.key);
  if (expiredReplies.length) await bucket.delete(expiredReplies);
  const oldQuota = await bucket.list({ prefix: limitPrefix, limit: 10 });
  const past = oldQuota.objects.filter((o) => Number(o.key.slice(limitPrefix.length)) < Math.floor(now / 86400) - 1).map((o) => o.key);
  if (past.length) await bucket.delete(past);
}

async function publish(request, bucket, ctx) {
  if (!isBrowserOrigin(request)) return problem(403, 'wrong_origin');
  const form = await boundedForm(request);
  if (form instanceof Response) return form;
  const fields = [...form.keys()];
  if (fields.some((name) => !fieldsAllowed.has(name)) || new Set(fields).size !== fields.length) return problem(400, 'unexpected_fields');
  const raw = form.get('data');
  if (typeof raw !== 'string' || raw.length > 84000) return problem(400, 'invalid_film');
  let data;
  try { data = validateData(JSON.parse(raw)); } catch (_) {}
  if (!data) return problem(400, 'invalid_film');
  let delivery = {};
  if (form.has('delivery')) {
    const rawDelivery = form.get('delivery');
    if (typeof rawDelivery !== 'string' || rawDelivery.length > 100) return problem(400, 'invalid_delivery');
    try { delivery = JSON.parse(rawDelivery); } catch { return problem(400, 'invalid_delivery'); }
    if (!isObject(delivery) || ![7, 30, 90].includes(delivery.days) || typeof delivery.protected !== 'boolean') return problem(400, 'invalid_delivery');
  }
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const expiry = nowSeconds() + (delivery.days ? delivery.days * 86400 : ttlSeconds);
  if (data.story?.envelopes.some(row => row.opensAt != null && row.opensAt >= expiry * 1000)) return problem(400, 'envelope_after_expiry');
  const id = expiry + '_' + dash(16), token = dash(32);
  const metadata = { expire: String(expiry), revoke: await hash(token), json: String(encoded.length) };
  const accessCode = delivery.protected ? dash(9) : null;
  if (accessCode) {
    metadata.code = await hash(id + accessCode);
    metadata.access = dash(32);
  }
  if (data.story?.replies) metadata.replies = String(data.scenes.length);
  const parts = [encoded];
  let bytes = encoded.length;
  for (const [kind, max] of mediaLimits) {
    const file = form.get(kind);
    if (file == null) continue;
    if (typeof file !== 'object' || typeof file.size !== 'number' || file.size < 8) return problem(415, 'invalid_' + kind);
    if (file.size > max) return problem(413, kind + '_too_large');
    const type = sniff(new Uint8Array(await file.slice(0, 64).arrayBuffer()), kind === 'audio' || kind.startsWith('voice') ? 'audio' : 'photo');
    if (!type) return problem(415, 'invalid_' + kind);
    metadata[kind] = [bytes, file.size, type].join(',');
    bytes += file.size;
    parts.push(file);
  }
  if (bytes - encoded.length > maxMedia) return problem(413, 'upload_too_large');
  if (!(await reserveQuota(bucket, bytes))) return json({ error: 'daily_limit' }, 429);
  // One object means the JSON and all attachments publish and revoke atomically.
  const stored = await bucket.put(recordKey(id), new Blob(parts), { customMetadata: metadata, onlyIf: new Headers({ 'If-None-Match': '*' }) });
  if (!stored) return problem(503, 'publication_unavailable');
  if (ctx?.waitUntil) ctx.waitUntil(sweep(bucket).catch(() => {}));
  return json({ id, revokeToken: token, expiresAt: new Date(expiry * 1000).toISOString(), ...(accessCode ? { accessCode } : {}) }, 201);
}

function mediaRange(input, size) {
  if (!input) return { start: 0, end: size - 1, partial: false };
  const match = /^bytes=(\d*)-(\d*)$/.exec(input);
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const suffix = Number(match[2]);
    return suffix > 0 ? { start: Math.max(0, size - suffix), end: size - 1, partial: true } : null;
  }
  const start = Number(match[1]);
  const end = match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start >= size || end < start) return null;
  return { start, end, partial: true };
}

function mimeFor(name) {
  return ({ html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
    svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
    mp3: 'audio/mpeg', mp4: 'video/mp4', webm: 'video/webm', wav: 'audio/wav', ogg: 'audio/ogg', woff: 'font/woff', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8',
    webmanifest: 'application/manifest+json; charset=utf-8', json: 'application/json; charset=utf-8' })[name.split('.').pop()] ?? 'application/octet-stream';
}

function fixedBytes(value) { return Uint8Array.from(atob(value), (c) => c.charCodeAt(0)); }
function serveStatic(request, { pathname, searchParams }) {
  // V6 recipient URLs used the homepage. Keep them functional without a redirect
  // while leaving both the bare home page and older fragment links unchanged.
  if ((pathname === '/' || pathname === '/index.html') && searchParams.has('gift')) pathname = '/terminal.html';
  if (pathname === '/') pathname = '/index.html';
  const entry = Object.hasOwn(TerminalAssets, pathname) ? TerminalAssets[pathname] : undefined;
  if (!entry || !['GET', 'HEAD'].includes(request.method)) return problem(404, 'not_found');
  const [content, size, etag] = entry;
  const type = mimeFor(pathname);
  const headers = { ...common, 'Content-Type': type, ETag: etag, 'Cache-Control': 'public, max-age=0, must-revalidate' };
  if (type.startsWith('text/html')) {
    headers['Cache-Control'] = 'no-store';
    if (pathname === '/terminal.html' && !searchParams.has('gift')) {
      headers['Permissions-Policy'] = 'camera=(), geolocation=(), microphone=(self)';
    }
    if (searchParams.has('gift')) headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive';
  }
  if (pathname === '/sw.js') headers['Cache-Control'] = 'no-store';
  if (request.headers.get('If-None-Match') === etag) return new Response(null, { status: 304, headers });
  if (/^(audio|video)\//.test(type)) {
    headers['Accept-Ranges'] = 'bytes';
    const span = mediaRange(request.headers.get('Range'), size);
    if (!span) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': 'bytes */' + size } });
    const length = span.end - span.start + 1;
    headers['Content-Length'] = String(length);
    if (span.partial) headers['Content-Range'] = `bytes ${span.start}-${span.end}/${size}`;
    return new Response(request.method === 'HEAD' ? null : fixedBytes(content).subarray(span.start, span.end + 1), { status: span.partial ? 206 : 200, headers });
  }
  return new Response(request.method === 'HEAD' ? null : fixedBytes(content), { headers: { ...headers, 'Content-Length': String(size) } });
}

function constantEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}


function sessionCookie(id) {
  return 'gift_' + id.replaceAll('-', '_');
}

function mayRead(request, id, metadata) {
  if (!metadata.code) return true;
  const cookies = request.headers.get('Cookie')?.split(/;\s*/) || [];
  const name = sessionCookie(id) + '=';
  const candidate = cookies.find(cookie => cookie.startsWith(name))?.slice(name.length) ?? '';
  return constantEqual(metadata.access || '!', candidate);
}

async function authorRequest(request, metadata) {
  const token = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get('Authorization') ?? '')?.[1];
  return !!(token && metadata?.revoke && constantEqual(metadata.revoke, await hash(token)));
}

async function unlock(request, pathname, id, metadata) {
  if (request.method !== 'POST') return problem(405, 'method_not_allowed');
  if (!isBrowserOrigin(request)) return problem(403, 'wrong_origin');
  // Read the single small code from a bounded header, so this route never buffers a request body.
  const code = request.headers.get('X-Gift-Code') || '';
  if (!metadata.code || !/^[A-Za-z0-9_-]{12}$/.test(code) || !constantEqual(metadata.code, await hash(id + code))) return problem(403, 'invalid_code');
  const cookie = sessionCookie(id) + '=' + metadata.access + '; Path=' + pathname.slice(0, -'/unlock'.length) + '; Secure; HttpOnly; SameSite=Strict; Max-Age=' + (+metadata.expire - nowSeconds());
  return new Response(null, { status: 204, headers: { ...privateHeaders, 'Set-Cookie': cookie } });
}

async function replies(request, bucket, key, id, kind, metadata) {
  if (!metadata.replies) return problem(404, 'not_found');
  const storedKey = replyPrefix + id;
  if (request.method === 'POST' && kind === 'reply') {
    if (!isBrowserOrigin(request) || !mayRead(request, id, metadata)) return problem(403, 'wrong_origin');
    if (await bucket.head(storedKey)) return problem(409, 'already_replied');
    const form = await boundedForm(request, maxVoice + 8192);
    if (form instanceof Response) return form;
    const keys = Array.from(form.keys());
    if (keys.some(key => key !== 'text' && key !== 'attachment' && key !== 'chapter') || new Set(keys).size !== keys.length) return problem(400, 'invalid_reply');
    const chapterIndex = form.get('chapter') ?? '0';
    if (typeof chapterIndex !== 'string' || !/^\d{1,2}$/.test(chapterIndex) || +chapterIndex >= +metadata.replies) return problem(400, 'invalid_reply_chapter');
    const body = form.get('text');
    const file = form.get('attachment');
    if (!text(body, 1500) || (!body.trim() && !file)) return problem(400, 'invalid_reply');
    let type = '';
    if (file !== null) {
      if (!(file instanceof Blob) || file.size < 8) return problem(415, 'invalid_attachment');
      const header = new Uint8Array(await file.slice(0, 64).arrayBuffer());
      type = sniff(header, 'photo') || sniff(header, 'audio');
      if (!type) return problem(415, 'invalid_attachment');
      if (file.size > (type.startsWith('image/') ? maxPhoto : maxVoice)) return problem(413, 'attachment_too_large');
    }
    const gift = await bucket.get(key, { range: { offset:0, length:+metadata.json } });
    if (!gift) return problem(404, 'gift_not_found');
    const data = await gift.json();
    const chapter = data.scenes[+chapterIndex];
    const encoded = new TextEncoder().encode(JSON.stringify({ text:body.trim(), receivedAt:new Date().toISOString(), attachment:type || null,
      chapterIndex:+chapterIndex, chapterTitle:chapter?.title || '', original:chapter?.chapter?.perspective || chapter?.lines.join('\n') || '' }));
    if (!(await reserveQuota(bucket, encoded.length + (file?.size || 0)))) return problem(429, 'daily_limit');
    if (!(await bucket.head(key))) return problem(404, 'gift_not_found');
    const stored = await bucket.put(storedKey, new Blob(file ? [encoded, file] : [encoded]), {
      customMetadata: { size: String(encoded.length), type },
      onlyIf: new Headers({ 'If-None-Match': '*' })
    });
    if (!stored) return problem(409, 'already_replied');
    if (!(await bucket.head(key))) await bucket.delete(storedKey);
    return new Response(null, { status: 204, headers: privateHeaders });
  }
  if (request.method !== 'GET') return problem(405, 'method_not_allowed');
  if (!(await authorRequest(request, metadata))) return problem(404, 'not_found');
  const head = await bucket.head(storedKey);
  if (!head) return problem(404, 'no_reply');
  const size = +head.customMetadata.size;
  if (kind === 'reply') {
    const record = await bucket.get(storedKey, { range: { offset: 0, length: size } });
    return record ? json(await record.json()) : problem(404, 'no_reply');
  }
  const media = head.customMetadata.type && await bucket.get(storedKey, { range: { offset: size, length: head.size - size } });
  return media ? new Response(media.body, { headers: { ...privateHeaders, 'Content-Type': head.customMetadata.type } }) : problem(404, 'no_reply');
}

async function fetchRequest(request, env = {}, ctx) {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method;
  if (!pathname.startsWith(prefix + '/')) return serveStatic(request, url);
  const bucket = env.BUCKET;
  const enabled = !!(bucket?.head && bucket?.get && bucket?.put && bucket?.delete);
  if (pathname === prefix + '/capabilities' && method === 'GET') return json({ enabled });
  if (!enabled) return problem(503, 'publication_unavailable');
  if (pathname === prefix + '/gifts' && method === 'POST') return publish(request, bucket, ctx);
  const match = giftRoute.exec(pathname);
  if (!match) return problem(404, 'not_found');
  const [, id, kind] = match;
  const key = recordKey(id);
  if (Number(id.slice(0, 10)) <= nowSeconds()) return problem(404, 'gift_not_found');
  if (method === 'DELETE' && !kind) {
    if (!isBrowserOrigin(request)) return problem(403, 'wrong_origin');
    const head = await bucket.head(key);
    if (!(await authorRequest(request, head?.customMetadata))) return problem(404, 'gift_not_found');
    await bucket.delete(key);
    if (head.customMetadata.replies) await bucket.delete(replyPrefix + id);
    return new Response(null, { status: 204, headers: privateHeaders });
  }
  const head = await bucket.head(key);
  const metadata = head?.customMetadata;
  if (!metadata || +metadata.expire <= nowSeconds()) return problem(404, 'gift_not_found');
  if (kind === 'unlock') return unlock(request, pathname, id, metadata);
  if (kind === 'reply' || kind === 'reply-media') return replies(request, bucket, key, id, kind, metadata);
  if (method !== 'GET' && !(method === 'HEAD' && kind)) return problem(405, 'method_not_allowed');
  if (!mayRead(request, id, metadata)) return problem(401, 'code_required');
  if (!kind) {
    const body = await bucket.get(key, { range: { offset: 0, length: +metadata.json } });
    if (!body) return problem(404, 'gift_not_found');
    const data = await body.json();
    if (data.story) data.story = globalThis.LoveGiftStoryData.forRecipient(data.story, Date.now());
    const view = {
      data,
      expiresAt: new Date(+metadata.expire * 1000).toISOString(),
      audioUrl: metadata.audio ? pathname + '/audio' : null,
      photoUrl: metadata.photo ? pathname + '/photo' : null
    };
    if (metadata.voice) view.voiceUrl = pathname + '/voice';
    if (extraVoiceKeys.some(key => metadata[key])) view.extraVoiceUrls = extraVoiceKeys.map(key => metadata[key] ? pathname + '/' + key : null);
    if (momentKeys.some(k => metadata[k])) view.momentUrls = momentKeys.map(k => metadata[k] ? pathname + '/' + k : null);
    return json(view);
  }
  if (!metadata[kind]) return problem(404, 'media_not_found');
  const [offset, bytes, type] = metadata[kind].split(',');
  const span = mediaRange(request.headers.get('Range'), +bytes);
  const headers = { ...privateHeaders, 'Content-Type': type, 'Accept-Ranges': 'bytes' };
  if (!span) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': 'bytes */' + bytes } });
  const length = span.end - span.start + 1;
  const body = method === 'HEAD' ? null : await bucket.get(key, { range: { offset: +offset + span.start, length } });
  if (method === 'GET' && !body) return problem(404, 'media_not_found');
  if (span.partial) headers['Content-Range'] = `bytes ${span.start}-${span.end}/${bytes}`;
  return new Response(body?.body ?? null, { status: span.partial ? 206 : 200, headers: { ...headers, 'Content-Length': String(length) } });
}

export default {
  async fetch(request, env, ctx) {
    try { return await fetchRequest(request, env, ctx); }
    catch (_) { return problem(503, 'publication_unavailable'); }
  },
  // Running a scheduled sweep is optional when a compatible host supplies a trigger.
  async scheduled(_event, env, ctx) {
    if (env?.BUCKET && ctx?.waitUntil) ctx.waitUntil(sweep(env.BUCKET));
  }
};
