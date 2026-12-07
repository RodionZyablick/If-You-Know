(function (root, factory) {
  'use strict';
  const custom = root.LoveGiftLetterCustom || (typeof module === 'object' && module.exports ? require('./gift-letter-custom.js') : null);
  const api = factory(custom);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LoveGiftStoryData = api;
})(globalThis, function (custom) {
  'use strict';
  const formats = Object.freeze({ letter: 'Письмо', film: 'Короткометражка', album: 'Фотоальбом', quest: 'Квест' });
  const effects = Object.freeze({ still: 'Без движения', fade: 'Проявление', glass: 'Стекло и блики', parallax: 'Параллакс' });
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const text = (value, limit) => typeof value === 'string' && value.length <= limit && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value);
  const cleanText = (value, limit) => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, limit);

  const validSlot = value => [0,1,2,3,4,5].includes(value ?? 0);

  function cleanChapter(value) {
    if (!object(value) || !text(value.perspective ?? '', 900) || !text(value.clue ?? '', 220) || !validSlot(value.stampSlot) || !text(value.answer ?? '', 80) ||
        !Object.hasOwn(effects, value.effect ?? 'fade') || typeof (value.voice ?? false) !== 'boolean' || ![0,1,2,3].includes(value.voiceSlot ?? 0)) return null;
    const chapter = { perspective: value.perspective ?? '', clue: value.clue ?? '', answer: value.answer ?? '', effect: value.effect ?? 'fade', voice: value.voice === true };
    if (value.stampSlot) chapter.stampSlot = value.stampSlot;
    if (value.voiceSlot) chapter.voiceSlot = value.voiceSlot;
    if (value.style != null) {
      const style = custom?.clean(value.style);
      if (!style) return null;
      chapter.style = style;
    }
    return chapter;
  }

  function clean(value) {
    if (!object(value) || !Object.hasOwn(formats, value.format) || !validSlot(value.stampSlot) || !text(value.cover ?? '', 320) ||
        !text(value.cardDate ?? '', 40) || typeof (value.replies ?? false) !== 'boolean' ||
        !Array.isArray(value.envelopes ?? []) || (value.envelopes?.length ?? 0) > 6) return null;
    const envelopes = [];
    for (const row of value.envelopes ?? []) {
      if (!object(row) || !text(row.title ?? '', 72) || !text(row.text ?? '', 1500) ||
          !text(row.link ?? '', 400) || typeof (row.locked ?? false) !== 'boolean' ||
          (row.opensAt != null && (!Number.isSafeInteger(row.opensAt) || row.opensAt < 0 || row.opensAt >= 4e12))) return null;
      if (row.link) {
        try {
          const link = new URL(row.link);
          if (link.protocol !== 'https:' || link.username || link.password) return null;
        } catch { return null; }
      }
      const envelope = { title: row.title ?? '', text: row.text ?? '', link: row.link ?? '', opensAt: row.opensAt ?? null };
      if (row.locked) envelope.locked = true;
      envelopes.push(envelope);
    }
    return { format: value.format, cover: value.cover ?? '', cardDate: value.cardDate ?? '', replies: value.replies === true, envelopes, ...(value.stampSlot ? { stampSlot: value.stampSlot } : {}) };
  }

  function forRecipient(story, now) {
    return {
      ...story,
      envelopes: story.envelopes.map(row => row.opensAt != null && row.opensAt > now
        ? { title: row.title, opensAt: row.opensAt, text: '', link: '', locked: true }
        : { ...row, locked: false })
    };
  }

  function answerKey(value) {
    return value.normalize('NFKC').toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[^\p{Letter}\p{Number}]/gu, '');
  }

  function starter() {
    return {
      coverTitle: 'То, чего ты не знала', duration: 38, track: 'none', edition: 'novel',
      story: {
        format: 'letter', cover: 'В одном нашем вечере было две истории. Вот моя.', replies: false, cardDate: '',
        envelopes: [
          { title: 'Открой сейчас', text: 'Мне хочется, чтобы таких вечеров у нас стало больше.', link: '', opensAt: null },
          { title: 'Открой, когда захочешь улыбнуться', text: 'Здесь будет ваша личная записка или план маленького сюрприза.', link: '', opensAt: null }
        ]
      },
      scenes: [
        { title: 'Тот самый вечер', lines: ['Мы стояли на платформе и ждали поезд.', 'Тогда это казалось обычным вечером.'], start: 0, photoSlot: 1,
          chapter: { perspective: 'Я запомнил не поезд. Я запомнил, как мы стояли рядом и мне впервые не хотелось никуда спешить.', effect: 'parallax' } },
        { title: 'Что осталось со мной', lines: ['Часть таких вечеров запоминается в деталях.', 'Другую часть хочется рассказать самому.'], start: 8,
          chapter: { effect: 'glass' } },
        { title: 'Если прочитать вслух', lines: ['Спасибо, что делишь со мной даже самые обычные дни.'], start: 16,
          chapter: { voice: true, effect: 'fade' } },
        { title: 'У меня кое-что для тебя', lines: ['Я оставил два конверта. Открывай в своём порядке.'], start: 26,
          chapter: { effect: 'fade' } }
      ]
    };
  }

  return Object.freeze({ formats, effects, clean, cleanChapter, cleanText, forRecipient, answerKey, starter });
});
