/**
 * ASTRAVA · Luxury UI Layer:
 * - Film grain overlay
 * - Cursor-tracking Spotlight Borders on Bento cards & stat tiles
 * - Magnetic button micro-interactions
 * - Instantaneous Raycast-style Command Palette (Alt+K)
 * - Studio Bento integration inside #asStudio
 */

function initLuxuryUI({ audio, helix, importer, ultra }) {
  // 1. Film Grain Overlay
  if (!document.querySelector('.anext-grain')) {
    const grain = document.createElement('div');
    grain.className = 'anext-grain';
    grain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grain);
  }

  let highlighted, pointerFrame = 0, pointerEvent;
  function clearSpotlight() {
    highlighted?.style.removeProperty('--mx');
    highlighted?.style.removeProperty('--my');
    highlighted?.style.removeProperty('--anext-magnet');
    highlighted = null;
  }
  document.addEventListener('pointermove', event => {
    if (!finePointer.matches || reducedEffects() || event.pointerType === 'touch') return clearSpotlight();
    const target = event.target.closest?.('.anext-bento-btn, .anext-cmd-item, .anext-spotlight, .stat-tile, .watchtime-summary, .recent-card');
    if (!target) return clearSpotlight();
    if (highlighted !== target) clearSpotlight();
    highlighted = target;
    pointerEvent = event;
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      if (!highlighted?.isConnected || reducedEffects()) return;
      const rect = highlighted.getBoundingClientRect();
      const x = pointerEvent.clientX - rect.left, y = pointerEvent.clientY - rect.top;
      if (highlighted.matches('.anext-bento-btn, .anext-cmd-item')) {
        const dx = Math.max(-4, Math.min(4,(x-rect.width/2)*.14));
        highlighted.style.setProperty('--anext-magnet', dx+'px');
      } else {
        highlighted.classList.add('anext-spotlight');
        highlighted.style.setProperty('--mx',x+'px');
        highlighted.style.setProperty('--my',y+'px');
      }
    });
  }, {passive:true});
  document.addEventListener('pointerout', event => {
    if (highlighted && !(event.relatedTarget instanceof Node && highlighted.contains(event.relatedTarget))) clearSpotlight();
  }, {passive:true});
  for (const event of ['motion-change','quality-change','capture-start']) addEventListener(event, clearSpotlight);

  // 4. Raycast-style Instant Command Palette (Alt+K)
  const palette = createCommandPalette({ audio, helix, importer, ultra });
  document.addEventListener('keydown', (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat ||
        e.target.matches?.('input, textarea, select, [contenteditable]') ||
        document.querySelector('dialog[open], .overlay.show')) return;
    if (e.code === 'KeyK') {
      e.preventDefault();
      palette.open();
    } else if (e.altKey && e.code === 'KeyC') {
      e.preventDefault();
      ultra.openGachaShowcase();
    } else if (e.altKey && e.code === 'KeyH') {
      e.preventDefault();
      helix.open();
    } else if (e.altKey && e.code === 'KeyI') {
      e.preventDefault();
      importer.open();
    }
  });

  // 5. Inject ASTRAVA Next Bento Section directly inside Студия (#asStudio)
  injectIntoStudio({ audio, helix, importer, ultra, palette });

  // 6. Add "3D-Карта" right below "Спираль памяти" in the left sidebar nav
  injectSidebarCardNav(ultra);

  // 7. Add "◈ Крутить в 3D" button in "Альбом шедевров · S" header
  injectAlbum3DButton(ultra);
  const view = document.createElement('button');
  view.type = 'button';
  view.id = 'previewNextCard';
  view.textContent = 'Карта 3D';
  view.setAttribute('aria-haspopup','dialog');
  view.onclick = () => {
    const active = document.querySelector('#board [aria-expanded="true"][data-uid]');
    if (active) ultra.openGachaShowcase('collection', Number(active.dataset.uid));
  };
  document.querySelector('.preview-utilities').prepend(view);
}

function injectSidebarCardNav(ultra) {
  const nav = document.querySelector('.site-nav nav');
  if (!nav || nav.querySelector('#asCardNav')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'asCardNav';
  btn.className = 'as-rail-button';
  btn.setAttribute('aria-haspopup','dialog');
  btn.innerHTML = `<span class="as-nav-icon" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M5 3m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z"/><path d="M12 8l3 4l-3 4l-3 -4z"/></svg></span>3D-Карта`;
  btn.addEventListener('click', () => ultra.openGachaShowcase('collection'));
  const helixNav = nav.querySelector('#asHelixNav');
  if (helixNav) helixNav.after(btn);
  else nav.appendChild(btn);
}

function injectAlbum3DButton(ultra) {
  const head = document.querySelector('.s-album-head');
  if (!head || head.querySelector('[data-album-3d]')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'anext-bento-btn';
  btn.setAttribute('data-album-3d', '');
  btn.textContent = '◈ Крутить альбом в 3D';
  btn.addEventListener('click', () => ultra.openGachaShowcase('album'));
  head.appendChild(btn);
}

function injectIntoStudio({ audio, helix, importer, ultra, palette }) {
  const studioBody = document.querySelector('#asStudio .as-studio-body');
  if (!studioBody || studioBody.querySelector('.anext-studio-bento')) return;

  const section = document.createElement('section');
  section.className = 'as-section wide anext-studio-bento';
  section.innerHTML = `
    <div class="as-section-head">
      <h3>Эффекты и инструменты</h3>
    </div>
    <div class="anext-bento-grid">
      <div class="anext-bento-card anext-spotlight">
        <div class="anext-bento-top">
          <span class="anext-bento-title">🔥 Ультра FX</span>
          <span class="anext-kbd">FX</span>
        </div>
        <p class="anext-bento-desc">Золотые искры S, бирюзовая аура A и блики на карточках.</p>
        <div class="anext-bento-actions">
          <button type="button" class="anext-bento-btn" data-anext-ultra aria-pressed="${ultra.enabled}">${ultra.enabled ? 'Включено' : 'Выключено'}</button>
        </div>
      </div>

      <div class="anext-bento-card anext-spotlight">
        <div class="anext-bento-top">
          <span class="anext-bento-title">♫ Звук миров</span>
          <span class="anext-kbd">Web Audio</span>
        </div>
        <p class="anext-bento-desc">Процедурный эмбиент для 9 атмосфер без внешних файлов.</p>
        <div class="anext-bento-actions">
          <button type="button" class="anext-bento-btn" data-anext-audio aria-pressed="${audio.enabled}">${audio.enabled ? 'Играет' : 'Включить'}</button>
          <div class="anext-vol-wrap">
            <input type="range" class="anext-vol" data-anext-vol min="0" max="1" step="0.02" value="${audio.volume}" aria-label="Громкость эмбиента">
            <span class="anext-vol-readout" data-anext-vol-txt>${Math.round(audio.volume * 100)}%</span>
          </div>
        </div>
      </div>

      <div class="anext-bento-card anext-spotlight">
        <div class="anext-bento-top">
          <span class="anext-bento-title">◈ 3D-Карта</span>
          <span class="anext-kbd">Alt+C</span>
        </div>
        <p class="anext-bento-desc">Две стороны карты и пять вариантов отделки.</p>
        <div class="anext-bento-actions">
          <button type="button" class="anext-bento-btn" data-anext-gacha>Открыть карту ↗</button>
        </div>
      </div>

      <div class="anext-bento-card anext-spotlight">
        <div class="anext-bento-top">
          <span class="anext-bento-title">✦ Спираль 3D</span>
          <span class="anext-kbd">Alt+H</span>
        </div>
        <p class="anext-bento-desc">Вся коллекция в перспективе с фильтром по тиру.</p>
        <div class="anext-bento-actions">
          <button type="button" class="anext-bento-btn" data-anext-helix>Запустить ↗</button>
        </div>
      </div>

      <div class="anext-bento-card anext-spotlight">
        <div class="anext-bento-top">
          <span class="anext-bento-title">+ AniList Каталог</span>
          <span class="anext-kbd">Alt+I</span>
        </div>
        <p class="anext-bento-desc">Поиск обложек и серий в AniList или Shikimori с открытием черновика.</p>
        <div class="anext-bento-actions">
          <button type="button" class="anext-bento-btn" data-anext-import>Поиск аниме ↗</button>
        </div>
      </div>

      <div class="anext-bento-card anext-spotlight">
        <div class="anext-bento-top">
          <span class="anext-bento-title">⌘ Палитра команд</span>
          <span class="anext-kbd">Alt+K</span>
        </div>
        <p class="anext-bento-desc">Быстрый доступ к Студии, каталогу и режимам просмотра.</p>
        <div class="anext-bento-actions">
          <button type="button" class="anext-bento-btn" data-anext-cmd>Открыть палитру</button>
        </div>
      </div>
    </div>
  `;

  studioBody.prepend(section);
  const install = document.createElement('button');
  install.type = 'button';
  install.className = 'anext-bento-btn';
  install.textContent = 'Установить ASTRAVA';
  install.hidden = true;
  section.querySelector('.as-section-head').append(install);
  let installPrompt;
  addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    install.hidden = false;
  });
  install.addEventListener('click', async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    install.hidden = true;
    await prompt.prompt().catch(() => {});
  });
  addEventListener('appinstalled', () => { install.hidden = true; installPrompt = null; });


  const closeStudio = () => document.getElementById('asStudio')?.close?.();

  const ultraBtn = section.querySelector('[data-anext-ultra]');
  const syncEffects = () => {
    ultraBtn.setAttribute('aria-pressed', String(ultra.enabled));
    ultraBtn.textContent = ultra.enabled ? 'Включено' : 'Выключено';
  };
  ultraBtn.onclick = () => ultra.setEnabled(!ultra.enabled);
  addEventListener('astrava-next-effects', syncEffects);

  const audioBtn = section.querySelector('[data-anext-audio]');
  const volInput = section.querySelector('[data-anext-vol]');
  const volTxt = section.querySelector('[data-anext-vol-txt]');
  const syncAudio = () => {
    audioBtn.setAttribute('aria-pressed', String(audio.enabled));
    audioBtn.textContent = audio.enabled ? 'Выключить звук' : 'Включить звук';
  };
  audioBtn.onclick = async () => {
    audioBtn.disabled = true;
    try {
      if (!await audio.toggle() && !audio.ctx) toast('Звук недоступен в этом браузере');
    } finally { audioBtn.disabled = false; }
  };
  addEventListener('astrava-next-audio', syncAudio);
  syncAudio();
  volInput.addEventListener('input', () => {
    audio.setVolume(volInput.value);
    volTxt.textContent = `${Math.round(Number(volInput.value) * 100)}%`;
  });

  section.querySelector('[data-anext-gacha]').addEventListener('click', () => { closeStudio(); ultra.openGachaShowcase(); });
  section.querySelector('[data-anext-helix]').addEventListener('click', () => { closeStudio(); helix.open(); });
  section.querySelector('[data-anext-import]').addEventListener('click', () => { closeStudio(); importer.open(); });
  section.querySelector('[data-anext-cmd]').addEventListener('click', () => { closeStudio(); palette.open(); });
}

function createCommandPalette({ audio, helix, importer, ultra }) {
  let dlg = null;
  let selectedIdx = 0;
  let filtered = [];

  const COMMANDS = [
    { id: 'gacha', title: 'Открыть крутящуюся 3D-карту', sub: 'Коллекционная витрина', kbd: 'Alt+C', run: () => ultra.openGachaShowcase() },
    { id: 'helix', title: 'Открыть Спираль памяти 3D', sub: 'Вся коллекция с фильтром по тиру', kbd: 'Alt+H', run: () => helix.open() },
    { id: 'import', title: 'Поиск и импорт из AniList', sub: 'Обложки и серии', kbd: 'Alt+I', run: () => importer.open() },
    { id: 'ultra', title: 'Переключить Ультра FX', sub: 'Пламя, аура и голография', kbd: 'FX', run: () => ultra.setEnabled(!ultra.enabled) },
    { id: 'audio', title: 'Переключить звук миров', sub: 'Процедурный Web Audio', kbd: 'Audio', run: () => audio.toggle() },
    { id: 'studio', title: 'Открыть Студию оформления', sub: '9 миров и 4 темы', kbd: 'Studio', run: () => document.getElementById('asOpen')?.click() }
  ];

  function ensure() {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'anext-cmd-dialog';
    dlg.setAttribute('data-html2canvas-ignore','');
    dlg.setAttribute('aria-label', 'Палитра команд ASTRAVA');
    dlg.innerHTML = `
      <div class="anext-cmd-head">
        <span class="anext-kbd">⌘</span>
        <input type="search" name="cmd" autocomplete="off" spellcheck="false" class="anext-cmd-input" data-cmd-input aria-label="Поиск команды" placeholder="3D-карта, спираль, AniList…">
        <button type="button" class="anext-close" aria-label="Закрыть палитру">×</button>
      </div>
      <div class="anext-cmd-list" data-cmd-list></div>
    `;
    document.body.appendChild(dlg);

    const input = dlg.querySelector('[data-cmd-input]');
    dlg.querySelector('.anext-close').onclick = () => dlg.close();
    input.addEventListener('input', () => render(input.value));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, filtered.length);
        highlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
        highlight();
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        const cmd = filtered[selectedIdx];
        dlg.close();
        cmd.run();
      }
    });
  }

  function highlight() {
    dlg.querySelectorAll('.anext-cmd-item').forEach((el, i) => {
      el.classList.toggle('is-selected', i === selectedIdx);
    });
    dlg.querySelector('.is-selected')?.scrollIntoView({block:'nearest'});
  }

  function render(query = '') {
    const q = query.trim().toLowerCase();
    filtered = COMMANDS.filter((c) => !q || c.title.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
    selectedIdx = 0;
    const list = dlg.querySelector('[data-cmd-list]');
    list.replaceChildren();
    for (const cmd of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'anext-cmd-item';
      btn.innerHTML = `<span>${cmd.title}<span class="anext-cmd-item-sub">${cmd.sub}</span></span><span class="anext-kbd">${cmd.kbd}</span>`;
      btn.addEventListener('click', () => { dlg.close(); cmd.run(); });
      list.appendChild(btn);
    }
    if (!filtered.length) {
      const empty = document.createElement('p'); empty.className = 'anext-cmd-empty';
      empty.setAttribute('role','status'); empty.textContent = 'Команды не найдены';
      list.append(empty);
    }
    highlight();
  }

  return {
    open() {
      ensure();
      const input = dlg.querySelector('[data-cmd-input]');
      input.value = '';
      render('');
      nextShowDialog(dlg, finePointer.matches ? input : dlg.querySelector('.anext-close'));
    }
  };
}
