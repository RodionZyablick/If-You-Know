(function (root) {
  'use strict';
  const model = root.LoveGiftStoryData;
  const custom = root.LoveGiftLetterCustom;
  const reduce = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function button(text, action, primary = false) {
    const node = element('button', primary ? 'gs-button gs-primary' : 'gs-button', text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function link(text, address) {
    const node = element('a', 'gs-button', text);
    node.href = address;
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
    return node;
  }

  function renderStyle(node, style) {
    if (style.font) node.dataset.font = style.font;
    if (style.align) node.style.textAlign = style.align;
    if (style.size) node.style.setProperty('--gs-size', (style.size / 100) + 'em');
    if (style.textColor) node.style.setProperty('--gs-text', style.textColor);
    if (style.artColor) node.style.setProperty('--gs-art', style.artColor);
  }

  function renderArt(style, image, eager = true) {
    const art = element('figure', 'gs-art');
    if (image) {
      const photo = element('img');
      photo.alt = 'Фотография из этой главы';
      photo.decoding = 'async';
      if (!eager) photo.loading = 'lazy';
      photo.src = image;
      photo.addEventListener('error', () => { photo.hidden = true; art.classList.remove('gs-has-photo'); });
      art.classList.add('gs-has-photo');
      art.append(photo);
    }
    if (style.drawing?.length) {
      const canvas = element('canvas', 'gs-drawing');
      canvas.width = 240;
      canvas.height = 240;
      canvas.setAttribute('aria-hidden', 'true');
      custom.paint(canvas, style.drawing, style.artColor || '#e5b998');
      art.append(canvas);
    } else if (!image || style.symbol) {
      const symbol = element('span', 'gs-symbol', style.symbol || '♡');
      symbol.setAttribute('aria-hidden', 'true');
      art.append(symbol);
    }
    return art;
  }

  function replyForm(onReply, scenes) {
    const details = element('details', 'gs-envelope gs-reply');
    const summary = element('summary', '', 'Оставить свою версию');
    const form = element('form', 'gs-reply-form');
    const label = element('label', '', 'Твоё воспоминание');
    const textarea = element('textarea');
    textarea.maxLength = 1500;
    textarea.rows = 4;
    label.append(textarea);
    const chapterLabel = element('label', '', 'К какой главе относится ответ?');
    const chapter = element('select');
    scenes.forEach((scene,index)=>{
      const option=element('option','',scene.title || 'Глава '+(index+1));
      option.value=String(index);
      chapter.append(option);
    });
    chapterLabel.append(chapter);
    const attachLabel = element('label', '', 'Добавить фото или голосовой файл');
    const attach = element('input');
    attach.type = 'file';
    attach.accept = '.jpg,.jpeg,.png,.webp,.mp3,.ogg,.wav,.m4a,.webm';
    attachLabel.append(attach);
    const send = element('button', 'gs-button gs-primary', 'Отправить автору');
    send.type = 'submit';
    const status = element('p', 'gs-note');
    status.setAttribute('role', 'status');
    form.append(element('p', 'gs-note', 'Ответ увидит автор подарка.'), chapterLabel, label, attachLabel, send, status);
    details.append(summary, form);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (send.disabled) return;
      const text = textarea.value.trim();
      const file = attach.files?.[0];
      if (!text && !file) { status.textContent = 'Напиши пару строк или добавь файл.'; return; }
      send.disabled = true;
      status.textContent = 'Отправляю…';
      try {
        await onReply(text, file, Number(chapter.value));
        form.replaceChildren(status);
        status.textContent = 'Твой ответ отправлен.';
      } catch (error) {
        status.textContent = error.message;
        send.disabled = false;
      }
    });
    return details;
  }

  function mount(container, options) {
    const { data, audioUrl, voiceUrl, photoUrl, momentUrls = [], extraVoiceUrls = [], readStory, onReply, bookmark } = options;
    let story = model.clean(data.story);
    if (!story) throw new TypeError('Invalid story');
    const scenes = data.scenes;
    const format = story.format;
    const view = element('section', 'gs-view');
    view.setAttribute('aria-label', 'Интерактивное письмо');
    view.dataset.format = format;
    if (/^#[0-9a-f]{6}$/i.test(data.accent || '')) view.style.setProperty('--gs-accent', data.accent);
    const toolbar = element('div', 'gs-bar');
    toolbar.append(element('span', 'gs-format', model.formats[format]));
    const progress = element('span', 'gs-progress');
    toolbar.append(progress);
    const body = element('div', 'gs-body');
    const music = element('audio');
    music.preload = 'none';
    music.loop = data.trackEnd == null;
    if (audioUrl) music.src = audioUrl;
    let alive = true, timer = 0, coverTimer = 0, mode = 'cover', current = 0, furthest = 0, musicWanted = false;
    let index = 0;
    if (bookmark) {
      try { index = Number(localStorage.getItem(bookmark)); } catch {}
      if (Number.isInteger(index)) furthest = Math.max(0, Math.min(scenes.length, index));
    }

    const musicButton = button('Включить музыку', async () => {
      if (musicWanted) {
        musicWanted = false;
        music.pause();
      } else {
        musicWanted = true;
        const note = toolbar.querySelector('.gs-audio-status');
        note.textContent = '';
        try { await playMusic(); }
        catch { musicWanted = false; note.textContent = 'Музыка недоступна.'; }
      }
      musicButton.textContent = musicWanted ? 'Выключить музыку' : 'Включить музыку';
      musicButton.setAttribute('aria-pressed', String(musicWanted));
    });
    musicButton.setAttribute('aria-pressed', 'false');
    if (audioUrl) {
      const note = element('span', 'gs-audio-status');
      note.setAttribute('role', 'status');
      toolbar.append(musicButton, note);
      music.addEventListener('timeupdate', () => {
        if (music.currentTime >= data.trackEnd && data.trackEnd != null) music.currentTime = data.trackStart || 0;
      });
    }

    async function playMusic() {
      if (!musicWanted || !alive) return;
      if (music.currentTime < (data.trackStart || 0)) music.currentTime = data.trackStart;
      await music.play();
    }

    function stopFilm() {
      clearTimeout(timer);
      timer = 0;
    }

    function playFilm() {
      stopFilm();
      const label = body.querySelector('.gs-timer');
      if (label) label.textContent = 'Остановить показ';
      const next = scenes[current + 1]?.start ?? data.duration;
      timer = setTimeout(() => go(current + 1, true, false), 1000 * Math.max(2, next - scenes[current].start));
    }

    function chapterStyle(chapter) {
      return { ...data.letterStyle, ...chapter?.style };
    }

    function shot(scene, id) {
      const chapter = model.cleanChapter(scene.chapter) || {};
      const style = chapterStyle(chapter);
      const article = element('article', 'gs-scene');
      article.dataset.effect = chapter.effect || 'fade';
      renderStyle(article, style);
      const image = momentUrls[(scene.photoSlot || 0) - 1] ||
        (!data.afterword?.photo && id === 0 ? photoUrl : '');
      const art=renderArt(style, image, format !== 'album' || id === 0);
      const stampUrl=momentUrls[(chapter.stampSlot || 0)-1];
      if(stampUrl){
        const stamp=element('img','gs-photo-stamp');
        stamp.alt='Подпись или рисунок автора';
        stamp.src=stampUrl;
        stamp.addEventListener('error',()=>stamp.remove());
        art.append(stamp);
      }
      article.append(art);
      const words = element('div', 'gs-words');
      const heading = element('h2', '', scene.title || 'Глава ' + (id + 1));
      heading.tabIndex = -1;
      words.append(heading);
      const lines = element('div', 'gs-lines');
      for (const line of scene.lines) lines.append(element('p', '', line));
      words.append(lines);
      if (chapter.perspective?.trim()) {
        const details = element('details', 'gs-perspective');
        details.append(element('summary', '', 'А что было с моей стороны?'), element('p', '', chapter.perspective));
        words.append(details);
      }
      const voiceSlot = chapter.voiceSlot || (chapter.voice ? 1 : 0);
      const recording = voiceSlot === 1 ? (!data.afterword?.voice && voiceUrl) : extraVoiceUrls[voiceSlot - 2];
      if (recording) words.append(makeVoice(recording));
      if (format === 'quest' && chapter.clue) {
        const hint = element('details', 'gs-perspective');
        hint.append(element('summary', '', 'Подсказка к следующей главе'), element('p', '', chapter.clue));
        words.append(hint);
      }
      article.append(words);
      if (article.dataset.effect === 'parallax') {
        article.addEventListener('pointermove', event => {
          if (reduce() || event.pointerType === 'touch') return;
          const edge = article.getBoundingClientRect();
          article.style.setProperty('--gs-x', ((event.clientX - edge.left) / edge.width - .5) * 18 + 'px');
          article.style.setProperty('--gs-y', ((event.clientY - edge.top) / edge.height - .5) * 18 + 'px');
        });
        article.addEventListener('pointerleave', () => {
          article.style.removeProperty('--gs-x');
          article.style.removeProperty('--gs-y');
        });
      }
      return article;
    }

    function makeVoice(source) {
      const wrap = element('details', 'gs-voice');
      const audio = element('audio');
      audio.src = source;
      audio.preload = 'none';
      audio.controls = true;
      audio.addEventListener('play', () => {
        stopFilm();
        const timerButton = view.querySelector('.gs-timer');
        if (timerButton) timerButton.textContent = 'Запустить автопоказ';
        for (const other of view.querySelectorAll('.gs-voice audio')) if (other !== audio) other.pause();
        music.pause();
      });
      audio.addEventListener('pause', () => {
        if (audio.isConnected && mode !== 'cover' && ![...view.querySelectorAll('.gs-voice audio')].some(item => !item.paused)) playMusic().catch(() => {});
      });
      wrap.addEventListener('toggle', () => { if (!wrap.open) audio.pause(); });
      wrap.append(element('summary', '', 'Послушать голосовую записку'), audio);
      return wrap;
    }

    function stopVoices() {
      for (const audio of body.querySelectorAll('audio')) audio.pause();
    }

    function renderCover() {
      mode = 'cover';
      stopFilm();
      stopVoices();
      music.pause();
      progress.textContent = '';
      const cover = element('div', 'gs-cover');
      const art = renderArt(data.letterStyle || {}, momentUrls[(story.stampSlot||0)-1] || (format === 'film' ? (momentUrls[0] || photoUrl) : ''));
      art.classList.add('gs-seal');
      cover.append(art);
      if (data.recipient) cover.append(element('p', 'gs-format', 'Для ' + data.recipient));
      const title = element('h2', '', data.coverTitle || 'Если бы ты знала');
      title.tabIndex = -1;
      cover.append(title);
      if (story.cover) cover.append(element('p', 'gs-cover-note', story.cover));
      const actions = element('div', 'gs-actions');
      actions.append(button(format === 'letter' ? 'Распечатать конверт' : 'Открыть первую главу', event => {
        if (format !== 'letter' || reduce()) { go(0); return; }
        event.currentTarget.disabled=true;
        cover.classList.add('gs-unsealing');
        coverTimer=setTimeout(()=>{if(alive)go(0);},250);
      }, true));
      if (furthest > 0) actions.append(button(furthest >= scenes.length ? 'К конвертам' : 'Продолжить с главы ' + (furthest + 1), () => go(furthest)));
      cover.append(actions);
      if (furthest >= scenes.length) cover.append(chapterMenu());
      body.replaceChildren(cover);
      title.focus({ preventScroll: true });
    }

    function chapterMenu() {
      const menu = element('details', 'gs-chapters');
      menu.append(element('summary', '', 'Все главы'));
      const items = element('ol');
      scenes.forEach((scene, n) => {
        const item = element('li');
        item.append(button(scene.title || 'Глава ' + (n + 1), () => go(n)));
        items.append(item);
      });
      menu.append(items);
      return menu;
    }

    function renderFinal() {
      mode = 'final';
      progress.textContent = 'Последняя страница';
      const section = element('section', 'gs-final');
      const heading = element('h2', '', story.envelopes.length ? 'Для тебя' : 'Спасибо, что открыла');
      heading.tabIndex = -1;
      section.append(heading);
      if (data.signature) section.append(element('p', 'gs-signature', data.signature));
      const list = element('div', 'gs-envelope-grid');
      for (const [position, row] of story.envelopes.entries()) {
        const envelope = element('details', 'gs-envelope');
        envelope.append(element('summary', '', row.title || 'Открыть конверт'));
        const content = element('div', 'gs-envelope-body');
        if (row.locked || (row.opensAt && row.opensAt > Date.now())) {
          const date = new Date(row.opensAt).toLocaleString('ru-RU', { dateStyle: 'long', timeStyle: 'short' });
          const status = element('p', 'gs-note', 'Откроется ' + date + ' по твоему времени.');
          status.setAttribute('role', 'status');
          content.append(status);
          if (readStory) content.append(button('Проверить, открылся ли', async event => {
            const control = event.currentTarget;
            control.disabled = true;
            try {
              const next = model.clean(await readStory());
              if (!next || !alive) return;
              const updated = next.envelopes[position];
              if (updated && !updated.locked) {
                story = next;
                content.replaceChildren();
                drawEnvelope(content, updated);
              } else status.textContent = 'Пока закрыт. Откроется ' + date + '.';
            } catch (error) { status.textContent = error.message; }
            finally { control.disabled = false; }
          }));
        } else drawEnvelope(content, row);
        envelope.append(content);
        list.append(envelope);
      }
      const afterword = data.afterword;
      if (afterword?.text || (afterword?.photo && photoUrl) || (afterword?.voice && voiceUrl)) {
        const extra = element('details', 'gs-envelope');
        extra.append(element('summary', '', 'Ещё кое-что'));
        const content = element('div', 'gs-envelope-body');
        if (afterword.text) content.append(element('p', '', afterword.text));
        if (afterword.photo && photoUrl) content.append(renderArt({}, photoUrl));
        if (afterword.voice && voiceUrl) content.append(makeVoice(voiceUrl));
        extra.append(content);
        list.append(extra);
      }
      if (story.replies) list.append(replyForm(onReply || (async()=>{throw new Error('Ответ можно отправить из опубликованного подарка.');}), scenes));
      section.append(list, chapterMenu(), button('Открыть сначала', renderCover));
      body.replaceChildren(section);
      heading.focus({ preventScroll: true });
    }

    function drawEnvelope(parent, row) {
      if (!row) return;
      if (row.text) parent.append(element('p', '', row.text));
      if (row.link) parent.append(link('Открыть подарок', row.link));
    }

    function go(step, autoplay = false, focus = true) {
      clearTimeout(coverTimer);
      stopFilm();
      stopVoices();
      current = Math.max(0, Math.min(scenes.length, step));
      if (current > furthest) {
        furthest = current;
        if (bookmark) try { localStorage.setItem(bookmark, String(furthest)); } catch {}
      }
      if (current === scenes.length) { renderFinal(); return; }
      mode = 'chapter';
      progress.textContent = 'Глава ' + (current + 1) + ' из ' + scenes.length;
      const scene = scenes[current];
      const article = shot(scene, current);
      const actions = element('div', 'gs-actions gs-navigation');
      actions.append(button(current ? 'Назад' : 'К обложке', () => current ? go(current - 1) : renderCover()));
      if (format === 'film') {
        const control = button('Запустить автопоказ', () => {
          if (timer) {
            stopFilm();
            control.textContent = 'Запустить автопоказ';
          } else playFilm();
        });
        control.classList.add('gs-timer');
        actions.append(control);
      }
      const forward = current === scenes.length - 1 ? 'К финалу' : 'Дальше';
      const answer = format === 'quest' && typeof scene.chapter?.answer === 'string' ? model.answerKey(scene.chapter.answer) : '';
      if (answer && current + 1 > furthest) {
        const form = element('form', 'gs-answer');
        const label = element('label', '', 'Твой ответ');
        const input = element('input');
        input.required = true;
        input.maxLength = 80;
        input.autocomplete = 'off';
        label.append(input);
        const submit = element('button', 'gs-button gs-primary', 'Проверить ответ');
        submit.type = 'submit';
        const status = element('p', 'gs-note');
        status.setAttribute('role', 'status');
        form.append(label, submit, status);
        form.addEventListener('submit', event => {
          event.preventDefault();
          if (model.answerKey(input.value) === answer) go(current + 1);
          else { status.textContent = 'Пока не совпало. Можно ещё раз заглянуть в подсказку.'; input.focus(); }
        });
        article.querySelector('.gs-words').append(form);
      } else actions.append(button(forward, () => go(current + 1), true));
      body.replaceChildren(article, actions);
      if (format === 'album' || (furthest >= scenes.length && format !== 'quest')) body.append(chapterMenu());
      if (focus) {
        article.querySelector('h2').focus({ preventScroll: true });
        if (article.getBoundingClientRect().top < 0) article.scrollIntoView({ block:'start', behavior:reduce()?'instant':'smooth' });
      }
      if (autoplay) playFilm();
      if (musicWanted && music.paused) playMusic().catch(() => {});
    }

    function hidden() {
      if (!document.hidden) return;
      stopFilm();
      const timerButton = view.querySelector('.gs-timer');
      if (timerButton) timerButton.textContent = 'Запустить автопоказ';
      musicWanted = false;
      music.pause();
      stopVoices();
      musicButton.textContent = 'Включить музыку';
      musicButton.setAttribute('aria-pressed', 'false');
    }

    view.append(toolbar, body, music);
    container.replaceChildren(view);
    document.addEventListener('visibilitychange', hidden);
    if (Number.isInteger(options.startChapter)) go(options.startChapter);
    else renderCover();
    return {
      play() {},
      pause() { stopFilm(); music.pause(); stopVoices(); },
      destroy() {
        alive = false;
        clearTimeout(coverTimer);
        musicWanted = false;
        stopFilm();
        music.pause();
        stopVoices();
        document.removeEventListener('visibilitychange', hidden);
        view.remove();
      }
    };
  }

  root.LoveGiftStory = Object.freeze({ mount });
})(window);
