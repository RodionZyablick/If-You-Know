/* The gift travels in a URL fragment, not a server request. It is not encrypted. */
(function (factory) {
  'use strict';
  const api = factory();
  if (typeof window !== 'undefined') window.LoveShare = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(function () {
  'use strict';
  const prefix = 'gift=';
  const maxFragmentLength = 2300;
  // Enum order is part of the version 2 wire format. Do not reorder.
  const options = {
    template: ['letter', 'valentine', 'birthday', 'thankyou', 'distance', 'justbecause'],
    background: ['orbit', 'petals', 'city', 'dawn', 'stars', 'velvet'],
    mood: ['tender', 'bright', 'nostalgic', 'cinematic'],
    language: ['ru', 'uk', 'en', 'it', 'es'],
    pace: ['normal', 'slow', 'fast'],
    track: ['original', 'quiet', 'bright', 'none']
  };
  const optionKeys = Object.keys(options);
  const finishes = ['glass', 'film', 'ink'];
  const hasStyle = gift => ['finish','accent'].some(k => Object.prototype.hasOwnProperty.call(gift,k));
  const hasExtras = gift => optionKeys.some(key => Object.prototype.hasOwnProperty.call(gift, key));

  function copyText(value, limit) {
    if (typeof value !== 'string') return '';
    const text = value
      .replace(/\r\n?/g, '\n')
      .replace(/[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/gu, '')
      .replace(/[\uD800-\uDFFF]/gu, '\uFFFD')
      .trim();
    return Array.from(text).slice(0, limit).join('').trimEnd();
  }

  function normalize(input) {
    const gift = input && typeof input === 'object' ? input : {};
    const result = {
      to: copyText(gift.to, 36),
      from: copyText(gift.from, 36),
      memory: copyText(gift.memory, 100),
      message: copyText(gift.message, 220),
      theme: gift.theme === 'midnight' ? 'midnight' : 'rose',
      music: gift.music !== false
    };
    if (hasExtras(gift) || hasStyle(gift)) {
      for (const key of optionKeys) {
        result[key] = options[key].includes(gift[key]) ? gift[key] : options[key][0];
      }
    }
    if (hasStyle(gift)) {
      result.finish = finishes.includes(gift.finish) ? gift.finish : 'glass';
      result.accent = typeof gift.accent==='string' && /^#[0-9a-f]{6}$/i.test(gift.accent) ? gift.accent.toLowerCase() : '';
    }
    return result;
  }

  function asBase64Url(bytes) {
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function encode(input) {
    const g = normalize(input);
    const v2 = hasExtras(g);
    const v3 = hasStyle(g);
    const wire = [v3 ? 3 : v2 ? 2 : 1, g.to, g.from, g.memory, g.message, g.theme === 'midnight' ? 1 : 0, g.music ? 1 : 0];
    if (v2) wire.push(...optionKeys.map(key => options[key].indexOf(g[key])));
    if (v3) wire.push(finishes.indexOf(g.finish),g.accent);
    return prefix + asBase64Url(new TextEncoder().encode(JSON.stringify(wire)));
  }

  function decode(hash) {
    if (typeof hash !== 'string') return null;
    const fragment = hash.startsWith('#') ? hash.slice(1) : hash;
    if (!fragment.startsWith(prefix) || fragment.length > maxFragmentLength) return null;
    const encoded = fragment.slice(prefix.length);
    if (!/^[a-zA-Z0-9_-]+$/.test(encoded) || encoded.length % 4 === 1) return null;
    try {
      const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
      const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
      if (encoded !== asBase64Url(bytes)) return null;
      const wire = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
      if (!Array.isArray(wire) ||
          !((wire[0] === 1 && wire.length === 7) || (wire[0] === 2 && wire.length === 7 + optionKeys.length) || (wire[0] === 3 && wire.length === 9 + optionKeys.length)) ||
          !wire.slice(1, 5).every(value => typeof value === 'string') ||
          ![0, 1].includes(wire[5]) || ![0, 1].includes(wire[6])) return null;
      const [, to, from, memory, message, theme, music] = wire;
      const gift = { to, from, memory, message, theme: theme ? 'midnight' : 'rose', music: !!music };
      if (wire[0] === 2 || wire[0] === 3) {
        for (let i = 0; i < optionKeys.length; i++) {
          const key = optionKeys[i];
          const selected = wire[7 + i];
          if (!Number.isInteger(selected) || selected < 0 || selected >= options[key].length) return null;
          gift[key] = options[key][selected];
        }
      }
      if (wire[0] === 3) {
        const finish=wire[7+optionKeys.length],accent=wire[8+optionKeys.length];
        if(!Number.isInteger(finish)||!finishes[finish]||typeof accent!=='string'||(accent!==''&&!/^#[0-9a-f]{6}$/i.test(accent))) return null;
        gift.finish=finishes[finish];gift.accent=accent;
      }
      return normalize(gift);
    } catch {
      return null;
    }
  }

  function url(input, base) {
    const result = new URL(base || window.location.href);
    if (!['https:', 'http:', 'file:'].includes(result.protocol)) {
      throw new TypeError('A website URL is required');
    }
    result.username = '';
    result.password = '';
    result.search = '';
    result.hash = encode(input);
    return result.href;
  }

  return Object.freeze({ normalize, encode, decode, url });
});
