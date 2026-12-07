(function () {
  'use strict';
  const store = window.LoveGiftVault;
  const story = window.LoveGiftStoryData;
  const el = id => document.getElementById(id);
  const activeList = el('gp-list');
  const archivedList = el('gp-archived');
  const archive = el('gp-archive');
  const status = el('gp-status');
  const create = el('gp-create');
  const importButton = el('gp-import');
  const fileInput = el('gp-file');
  const formats = { ...story.formats, timeline:'Фильм с таймлайном' };
  const date = new Intl.DateTimeFormat('ru', { dateStyle:'medium', timeStyle:'short' });
  const query = new URL(location.href).searchParams;
  const moments=window.LoveGiftMoments;
  const moment=moments?.get(query.get('moment'));
  if(moment){
    const choice=el('gp-moment-template');
    choice.hidden=false;
    const input=choice.querySelector('input');
    input.disabled=false;
    input.checked=true;
    choice.querySelector('strong').textContent=moment.title;
    choice.querySelector('small').textContent=moment.note;
  }
  const chosen = Array.from(create.elements.format).find(choice => !choice.disabled && choice.value === query.get('format'));
  if (chosen) chosen.checked = true;
  let currentRender = 0;
  let creating = false;
  const running = new Set();

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
  }
  function button(label, onClick) {
    const control = node('button', 'gp-button', label);
    control.type = 'button';
    control.addEventListener('click', onClick);
    return control;
  }
  function studioUrl(id) {
    const url = new URL('./terminal.html', location.href);
    url.searchParams.set('studio','1');
    url.searchParams.set('project',id);
    return url.href;
  }
  function openProject(id) { location.assign(studioUrl(id)); }

  function starter(format) {
    if (format === 'moment' && moment) return moments.draft(moment);
    if (format === 'template') return story.starter();
    const editions = { letter:'novel', album:'polaroid', film:'cinema', quest:'stargazer' };
    return {
      recipient:'', signature:'', duration:10, track:'none', edition:editions[format],
      language:'ru', motif:'letter', motion:'reveal',
      story:{ format, cover:'', cardDate:'', replies:false, envelopes:[] },
      scenes:[{ title:'', lines:[''], start:0 }]
    };
  }

  function fetchArchive(file, name) {
    const url = URL.createObjectURL(file);
    const download = node('a');
    download.href = url;
    download.download = name.replace(/[\\/:*?"<>|]+/g,'-') + '.gift.json';
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  }

  async function manage(row, card, task, message, focusId = row.id) {
    if (running.has(row.id)) return;
    running.add(row.id);
    card.setAttribute('aria-busy','true');
    const controls = [...card.querySelectorAll('button')];
    for (const control of controls) control.disabled = true;
    try {
      const replacement = await task();
      await redraw(message, replacement?.id || focusId);
    } catch (error) {
      if (error?.code === 'conflict') await redraw('Проект изменился. Список обновлён.',row.id);
      else status.textContent = error.message;
    } finally {
      running.delete(row.id);
      card.removeAttribute('aria-busy');
      for (const control of controls) control.disabled = false;
    }
  }

  function renderCard(row) {
    const card = node('article','gp-card');
    card.dataset.project = row.id;
    card.dataset.format = row.format;
    const heading = node('h3');
    if (row.archived) heading.textContent = row.name;
    else {
      const title = node('a','',row.name);
      title.href = studioUrl(row.id);
      heading.append(title);
    }
    const detail = node('p','',[
      formats[row.format] || 'Подарок', 'глав: '+row.nScenes,
      row.nFiles ? 'вложений: '+row.nFiles : '', date.format(row.updatedAt)
    ].filter(Boolean).join(' · '));
    card.append(heading, detail);
    const actions = node('div','gp-actions');
    if (row.archived) {
      actions.append(button('Вернуть из архива',()=>manage(row,card,
        ()=>store.updateNamed(row.id,row.revision,{archived:false}),'Проект возвращён в черновики.')));
    } else {
      const open = node('a','gp-button gp-primary','Открыть');
      open.href = studioUrl(row.id);
      open.setAttribute('aria-label','Открыть '+row.name);
      actions.append(open);
    }
    const actionsMenu = node('details');
    actionsMenu.append(node('summary','','Действия с проектом'));
    const rename = node('form','gp-rename');
    const renameLabel = node('label','','Название проекта');
    const input = node('input');
    input.value = row.name;
    input.required = true;
    input.maxLength = 80;
    renameLabel.append(input);
    const renameButton = node('button','gp-button','Переименовать');
    renameButton.type = 'submit';
    rename.append(renameLabel,renameButton);
    rename.addEventListener('submit',event=>{
      event.preventDefault();
      void manage(row,card,()=>store.updateNamed(row.id,row.revision,{name:input.value}),'Название сохранено.');
    });
    const more = node('div','gp-actions');
    more.append(button('Сделать копию',()=>manage(row,card,async()=>{
      const project=await store.getNamed(row.id);
      return store.createNamed(project,'Копия · '+project.meta.name);
    },'Копия появилась в черновиках.')));
    more.append(button('Скачать .gift.json',async event=>{
      const control=event.currentTarget;
      control.disabled=true;
      try {
        const project=await store.getNamed(row.id);
        fetchArchive(await store.encode(project),project.meta.name);
        status.textContent='Файл проекта скачан.';
      } catch(error) { status.textContent=error.message; }
      finally { control.disabled=false; }
    }));
    if (!row.archived) more.append(button('В архив',()=>manage(row,card,
      ()=>store.updateNamed(row.id,row.revision,{archived:true}),'Проект в архиве. Его можно вернуть.',row.id)));
    actionsMenu.append(rename,more);
    card.append(actions,actionsMenu);
    return card;
  }

  async function redraw(message = '', focusId = '') {
    const token = ++currentRender;
    try {
      const rows = await store.listNamed();
      if (token !== currentRender) return;
      const current = rows.filter(item=>!item.archived);
      const saved = rows.filter(item=>item.archived);
      activeList.replaceChildren(...current.map(renderCard));
      archivedList.replaceChildren(...saved.map(renderCard));
      archive.hidden = !saved.length;
      el('gp-archive-count').textContent = saved.length ? '· ' + saved.length : '';
      status.textContent = message || (current.length ? '' : 'Здесь появятся проекты, которые ты начнёшь или импортируешь.');
      if (focusId) {
        const row = [...activeList.children,...archivedList.children].find(item=>item.dataset.project===focusId);
        if (row?.parentElement === archivedList) archive.open = true;
        row?.querySelector('.gp-actions a, .gp-actions button, summary')?.focus();
      }
    } catch (error) {
      if (token === currentRender) status.textContent = error.message;
    }
  }

  create.addEventListener('submit',async event=>{
    event.preventDefault();
    if (creating) return;
    const chosenFormat = create.elements.format.value;
    const name = create.elements.name.value.trim();
    const notice = el('gp-create-status');
    const submit = create.querySelector('[type="submit"]');
    creating = true;
    submit.disabled = true;
    notice.textContent = 'Создаю черновик…';
    try {
      const data=starter(chosenFormat);
      const row = await store.createNamed({data},name || data.coverTitle || formats[chosenFormat]);
      openProject(row.id);
    } catch (error) {
      notice.textContent = error.message;
      creating = false;
      submit.disabled = false;
    }
  });

  importButton.addEventListener('click',()=>fileInput.click());
  fileInput.addEventListener('change',async ()=>{
    const file=fileInput.files?.[0];
    fileInput.value='';
    if (!file) return;
    importButton.disabled=true;
    status.textContent='Проверяю файл проекта…';
    try {
      const project = await store.decode(file);
      const name = file.name.replace(/(?:\.gift)?\.json$/i,'');
      const row = await store.createNamed(project,name);
      openProject(row.id);
    } catch(error) {
      status.textContent=error.message;
      importButton.disabled=false;
    }
  });

  window.addEventListener('pageshow', event=>{if(event.persisted)void redraw();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void redraw();});
  void redraw();
})();
