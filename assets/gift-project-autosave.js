(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LoveGiftProjectAutosave = api;
})(globalThis, function () {
  'use strict';
  const journalKey = id => 'love.terminal.pending.' + id;

  function recover(id, revision, storage) {
    try {
      const saved = JSON.parse(storage.getItem(journalKey(id)));
      return saved?.revision === revision && Array.isArray(saved.data?.scenes) ? saved : null;
    } catch { return null; }
  }

  function create({ id, revision, store, storage, snapshot, status, delay = 280 }) {
    let dirty = false;
    let withMedia = false;
    let inFlight = null;
    let failure = null;
    let timer = 0;
    const key = journalKey(id);

    function journal() {
      try {
        const { data, delivery } = snapshot();
        storage.setItem(key, JSON.stringify({ revision, data, delivery }));
      } catch {}
    }

    function mark(media = false) {
      dirty = true;
      withMedia ||= media;
      journal();
      if (failure) return;
      status('pending');
      clearTimeout(timer);
      timer = setTimeout(() => { flush().catch(() => {}); }, withMedia ? 0 : delay);
    }

    function flush() {
      clearTimeout(timer);
      if (inFlight) return inFlight;
      if (failure) return Promise.reject(failure);
      if (!dirty) return Promise.resolve();

      const save = async () => {
        status('saving');
        while (dirty) {
          const savingMedia = withMedia;
          dirty = false;
          withMedia = false;
          try {
            const result = await store.saveNamed(id, revision, snapshot(), savingMedia);
            revision = result.revision;
            if (dirty) journal();
            else {
              try { storage.removeItem(key); } catch {}
            }
          } catch (error) {
            dirty = true;
            withMedia ||= savingMedia;
            failure = error;
            journal();
            status('error', error);
            throw error;
          }
        }
        status('saved');
      };
      inFlight = save().finally(() => { inFlight = null; });
      return inFlight;
    }

    function retry() {
      failure = null;
      return flush();
    }

    return Object.freeze({ mark, flush, retry });
  }

  return Object.freeze({ create, recover });
});
