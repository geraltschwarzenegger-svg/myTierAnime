const ANILIST_ENDPOINT = 'https://graphql.anilist.co';
const ANILIST_QUERY = `query ($search: String!) {
  Page(page: 1, perPage: 8) {
    media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
      id title { romaji english native } episodes duration seasonYear format
      coverImage { large } siteUrl
    }
  }
}`;

async function searchAniList(query, signal) {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: 'POST', signal, credentials: 'omit',
    headers: {'Content-Type': 'application/json', Accept: 'application/json'},
    body: JSON.stringify({query: ANILIST_QUERY, variables: {search: query}}),
  });
  if (!response.ok) throw new Error(String(response.status));
  const payload = await response.json();
  if (!Array.isArray(payload?.data?.Page?.media)) throw new Error('response');
  return payload.data.Page.media.filter(media => Number.isSafeInteger(media?.id));
}

const SHIKIMORI_ENDPOINT = 'https://shikimori.io/api/animes';

async function searchCatalog(query, signal) {
  let aniListWorked = false;
  try {
    const results = await searchAniList(query, AbortSignal.any([signal, AbortSignal.timeout(4200)]));
    if (results.length) return results;
    aniListWorked = true;
  } catch (error) {
    if (signal.aborted) throw error;
  }
  try {
    const url = new URL(SHIKIMORI_ENDPOINT);
    url.search = new URLSearchParams({search:query,limit:'8'});
    const response = await fetch(url,{signal,credentials:'omit'});
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('response');
    return data.filter(anime=>Number.isSafeInteger(anime?.id)).map(anime=>({
      id:anime.id, title:{english:anime.russian,romaji:anime.name}, episodes:anime.episodes,
      duration:anime.duration, seasonYear:Number(String(anime.aired_on || '').slice(0,4)) || null,
      coverImage:{large:typeof anime.image?.original === 'string' && anime.image.original.startsWith('/system/') ?
        'https://shikimori.io'+anime.image.original : ''},
      format:anime.kind === 'movie' ? 'MOVIE' : 'TV', provider:'Shikimori',
    }));
  } catch (error) {
    if (aniListWorked && !signal.aborted) return [];
    throw error;
  }
}

async function enrichCatalogDraft(media,signal) {
  if (media.provider !== 'Shikimori' || media.duration) return catalogDraft(media);
  try {
    const response = await fetch(`${SHIKIMORI_ENDPOINT}/${media.id}`,{
      credentials:'omit',signal:AbortSignal.any([signal,AbortSignal.timeout(2800)]),
    });
    if (response.ok) {
      const data = await response.json();
      if (data?.id === media.id) return catalogDraft({...media,episodes:data.episodes,duration:data.duration});
    }
  } catch { /* Keep the remaining catalog metadata when the detail endpoint is unavailable. */ }
  return catalogDraft(media);
}

function catalogDraft(media) {
  const name = [media.title?.english, media.title?.romaji, media.title?.native].find(title =>
    typeof title === 'string' && title.trim())?.trim().slice(0, 120) || 'Без названия';
  const cover = typeof media.coverImage?.large === 'string' &&
    /^https:\/\//i.test(media.coverImage.large) && safeImageUrl(media.coverImage.large) ? media.coverImage.large : '';
  const film = media.format === 'MOVIE';
  const label = film ? 'Фильм' : 'Сезон';
  const sourceTitle = media.provider || 'AniList';
  const sourceUrl = media.provider === 'Shikimori' ? `https://shikimori.io/animes/${media.id}` : `https://anilist.co/anime/${media.id}`;
  const base = {basis:'catalog', sourceTitle, sourceUrl, scopeLabel:label};
  const duration = film
    ? normalizeWatchDuration({...base, mode: 'total', minutes: media.duration})
    : normalizeWatchDuration({...base, mode: 'episodes', episodes: media.episodes, episodeMinutes: media.duration});
  return {name, cover, label, duration};
}

class CatalogImporterUI {
  #dialog;
  #activeSearch;
  #draftRequest;

  #ensure() {
    if (this.#dialog) return this.#dialog;
    const dialog = document.createElement('dialog');
    dialog.className = 'anext-dialog anext-import-dialog';
    dialog.setAttribute('data-html2canvas-ignore','');
    dialog.setAttribute('aria-labelledby', 'anextCatalogTitle');
    dialog.innerHTML = `
      <div class="anext-import-shell">
        <header class="anext-import-head">
          <h2 class="anext-title" id="anextCatalogTitle">Поиск по аниме-каталогам</h2>
          <button type="button" class="anext-close" data-import-close aria-label="Закрыть каталог">×</button>
        </header>
        <form class="anext-import-form" role="search">
          <input type="search" class="anext-input" name="title" aria-label="Название аниме" placeholder="Например, Frieren…" autocomplete="off" spellcheck="false" maxlength="120" required>
          <label class="anext-import-date">Дата просмотра (по желанию)<input type="date" name="watchDate" min="1900-01-01" max="9999-12-31"></label>
          <select class="anext-select" name="tier" aria-label="Тир"></select>
          <button type="submit" class="anext-btn-primary">Найти</button>
        </form>
        <p class="anext-import-status" role="status">Найди аниме и открой черновик карточки.</p>
        <div class="anext-import-grid"></div>
      </div>`;
    document.body.append(dialog);
    dialog.querySelector('[data-import-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      this.#activeSearch?.abort();
      this.#draftRequest?.abort();
    });
    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const query = event.target.elements.title.value.trim();
      if (query) this.#search(query);
    });
    this.#dialog = dialog;
    return dialog;
  }

  async #search(query) {
    this.#draftRequest?.abort();
    this.#activeSearch?.abort();
    const controller = new AbortController();
    this.#activeSearch = controller;
    const {signal} = controller;
    const timeout = setTimeout(() => controller.abort('timeout'), 12000);
    const dialog = this.#dialog;
    const status = dialog.querySelector('[role="status"]');
    const grid = dialog.querySelector('.anext-import-grid');
    grid.replaceChildren();
    status.textContent = 'Ищем в каталогах…';
    try {
      const results = await searchCatalog(query, signal);
      if (signal.aborted || !dialog.open) return;
      status.textContent = results.length ? `${results[0].provider || 'AniList'} · результатов: ${results.length}` : 'Ничего не найдено. Попробуй другое название.';
      for (const media of results) grid.append(this.#card(media));
    } catch (error) {
      if (this.#activeSearch !== controller || !dialog.open || (signal.aborted && signal.reason !== 'timeout')) return;
      status.textContent = error.message === '429'
        ? 'Каталог ограничил число запросов. Попробуй через минуту.'
        : 'Каталоги пока недоступны. Попробуй ещё раз или добавь аниме вручную.';
    } finally {
      clearTimeout(timeout);
    }
  }

  #card(media) {
    const draft = catalogDraft(media);
    const card = document.createElement('article');
    card.className = 'anext-import-card';
    card.innerHTML = `<div class="anext-import-thumb"></div><div class="anext-import-meta"><h3></h3><p></p>
      <button type="button" class="anext-btn-secondary">Открыть черновик</button></div>`;
    if (draft.cover) {
      const image = new Image(56, 82);
      image.alt = ''; image.loading = 'lazy'; image.decoding = 'async'; image.src = draft.cover;
      image.addEventListener('error', () => image.remove(), {once: true});
      card.querySelector('.anext-import-thumb').append(image);
    }
    card.querySelector('h3').textContent = draft.name;
    card.querySelector('p').textContent = [Number.isSafeInteger(media.seasonYear) ? media.seasonYear : '',
      draft.duration ? (media.format === 'MOVIE' ? `${media.duration} мин` : `${media.episodes} серий × ${media.duration} мин`) : Number.isSafeInteger(media.episodes) && media.episodes > 0 ? `${media.episodes} серий` : 'Хронометраж не указан',
    ].filter(Boolean).join(' · ');
    const button = card.querySelector('button');
    button.setAttribute('aria-label', `Открыть черновик: ${draft.name}`);
    button.addEventListener('click', async () => {
      button.disabled = true;
      const form = this.#dialog.querySelector('form');
      if (!form.reportValidity()) { button.disabled = false; return; }
      const tier = form.elements.tier.value;
      const date = form.elements.watchDate.value.split('-').reverse().join('.');
      this.#draftRequest?.abort();
      const controller = new AbortController();
      this.#draftRequest = controller;
      try {
        const draft = await enrichCatalogDraft(media,controller.signal);
        if (controller.signal.aborted || !this.#dialog.open) return;
        this.#dialog.close();
        if (readOnly && !await openPersonalCollection()) return;
        if (readOnly || locked) { toast('Сначала открой и разблокируй личную коллекцию'); return; }
        openModal(null, tier);
        fName.value = draft.name; fCover.value = draft.cover; coverCheck();
        const row = watchRow(draft.label, date, date ? draft.duration : null);
        fWatchedList.replaceChildren(row);
        if (!date && draft.duration) {
          const dateInput = row.querySelector('.wdate');
          const useCatalogTime = () => {
            const editor = row.querySelector('.wtime-editor');
            if (!parseRuDate(dateInput.value) || readDurationEditor(editor).value) return;
            setDurationEditor(editor, draft.duration);
            refreshDurationEditor(editor);
            dateInput.removeEventListener('change', useCatalogTime);
          };
          dateInput.addEventListener('change', useCatalogTime);
        }
        document.getElementById('mSub').textContent = 'Проверь данные перед сохранением. Дату просмотра можно оставить пустой.';
      } finally { button.disabled = false; }
    });
    return card;
  }

  open() {
    const dialog = this.#ensure();
    const select = dialog.querySelector('select');
    const chosen = select.value || 'A';
    select.replaceChildren(...state.tiers.map(tier => new Option(`Тир ${tier.id}`, tier.id)));
    if ([...select.options].some(option => option.value === chosen)) select.value = chosen;
    nextShowDialog(dialog, finePointer.matches ? dialog.querySelector('input') : dialog.querySelector('[data-import-close]'));
  }
}
