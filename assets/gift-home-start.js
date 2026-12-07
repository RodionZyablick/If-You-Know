(function () {
  'use strict';
  const note = document.getElementById('ge-draft-note');
  const link = document.getElementById('ge-legacy-draft');
  if (!note || !link) return;

  function hasDraft(key) {
    try {
      const draft = JSON.parse(localStorage.getItem(key));
      return Array.isArray(draft?.scenes) && draft.scenes.length > 0;
    } catch { return false; }
  }
  function updateDraftAction() {
    const story = hasDraft('love.terminal.story.v1');
    const film = hasDraft('love.terminal.draft.v1');
    note.hidden = !film && !story;
    link.href = story && !film ? './terminal.html?studio=1&story=1' : './terminal.html?studio=1&start=blank';
  }

  updateDraftAction();
  window.addEventListener('pageshow', updateDraftAction);
  window.addEventListener('storage', updateDraftAction);
})();
