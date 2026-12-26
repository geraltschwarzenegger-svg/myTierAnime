/**
 * ASTRAVA · Luxury UI Layer:
 * - Film grain overlay
 * - Cursor-tracking Spotlight Borders on Bento cards & stat tiles
 * - Magnetic button micro-interactions
 * - Instantaneous Raycast-style Command Palette (Alt+K)
 * - Studio Bento integration inside #asStudio
 */

function initLuxuryUI({ audio, helix, importer, ultra, booster, tierCrests }) {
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

  // 4. Raycast-style Instant Command Palette (Alt+K) & Standalone Settings Hub (Alt+S)
  const settingsHub = createSettingsHub({ audio, ultra, tierCrests });
  const palette = createCommandPalette({ audio, helix, importer, ultra, settingsHub, booster, tierCrests });
  document.addEventListener('keydown', (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat ||
        e.target.matches?.('input, textarea, select, [contenteditable]') ||
        document.querySelector('dialog[open], .overlay.show')) return;
    if (e.code === 'KeyK') {
      e.preventDefault();
      palette.open();
    } else if (e.code === 'KeyS') {
      e.preventDefault();
      settingsHub.open();
    } else if (e.altKey && e.code === 'KeyC') {
      e.preventDefault();
      ultra.openGachaShowcase();
    } else if (e.altKey && e.code === 'KeyH') {
      e.preventDefault();
      helix.open();
    } else if (e.altKey && e.code === 'KeyI') {
      e.preventDefault();
      importer.open();
    } else if (e.code === 'KeyB' && booster) {
      e.preventDefault();
      booster.open();
    }
  });
  if (booster) addEventListener('astrava-open-booster', () => booster.open());

  // 5. Inject ASTRAVA Next Bento Section + Quick-Launch Hub (3D-Карта, 3D-Бустер, Настройки) inside Студия (#asStudio)
  injectIntoStudio({ audio, helix, importer, ultra, palette, settingsHub, booster });

  // 6. Add Live Music Pill + Next Track button in the top appbar (sidebar stays clean!)
  injectSidebarCardNav(ultra, settingsHub, audio);

  // 7. Add "◈ Крутить в 3D" button in "Альбом шедевров · S" header
  injectAlbum3DButton(ultra);
  // 8. "✦ 3D-Бустер" entry points (Studio hub + keepsake deck — removed from sidebar)
  if (booster) injectBoosterEntryPoints(booster);
  // 9. Quick 3D Sculpture switcher pill right in the main collection toolbar
  injectToolbarSculptureSwitcher();
  const view = document.createElement('button');
  view.type = 'button';
  view.id = 'previewNextCard';
  view.textContent = '◈ Карта 3D';
  view.setAttribute('aria-haspopup','dialog');
  view.onclick = () => {
    const active = document.querySelector('#board [aria-expanded="true"][data-uid]');
    if (active) ultra.openGachaShowcase('collection', Number(active.dataset.uid));
  };
  document.querySelector('.preview-utilities').prepend(view);
}

function createSettingsHub({ audio, ultra, tierCrests }) {
  let dlg = null;
  let activeTab = 'music';
  let vizFrame = 0;

  const FX_SWITCHES = [
    ['fx-memory', 'Послесвечение карточек', 'Мягкая аура у просмотренных тайтлов'],
    ['fx-tier-motion', 'Живые буквы тиров', 'Анимация символов S / A / B / C'],
    ['fx-relic', 'Рельефные рамки постеров', '3D-оправа и грани вокруг обложек'],
    ['fx-tilt', 'Блик и наклон карточек', 'Параллакс постера за курсором'],
    ['fx-neon', 'Живой неон по контурам', 'Свечение рамок при прокрутке'],
    ['fx-cursor', 'Свечение у курсора', 'Мягкий свет в стиле Midnight'],
    ['fx-particles', 'Частицы и искры', 'Атмосферный шлейф на фоне'],
    ['fx-petals', 'Лепестки сакуры', 'Парящие лепестки в мире Сакура'],
  ];
  const CARD_3D_FLAGS = [
    ['livingArt', '✦ Живой 2.5D параллакс-шейдер', 'Дыхание, глубина и объёмный свет поверх арта (вкл. по умолчанию)'],
    ['lenticular', '◈ Лентикулярный перелив', 'Скрытый альтернативный слой при сильном наклоне карты'],
    ['slab', '▣ Коллекционный кейс PSA Slab', 'Акриловый музейный корпус с грейдингом и печатью'],
    ['kintsugi', '❖ Золотой разлом Kintsugi (K)', 'Светящиеся золотые швы и фактура лака поверх карты'],
    ['uv', '◐ УФ-фонарик 365nm (U)', 'Режим ультрафиолетового проявления скрытых чернил'],
  ];
  const RARITIES = [
    ['diamond', 'Алмаз'], ['raden', 'Радэн'], ['mythic', 'Мифик'],
    ['crystal', 'Хрусталь'], ['epic', 'Эпик'], ['sunburst', 'Призма'], ['aurora', 'Сияние']
  ];
  const WORLDS = [
    ['midnight', 'Полночь'], ['ember', 'Жар'], ['abyss', 'Бездна'],
    ['sakura', 'Сакура'], ['shibuya', 'Дождь'], ['midori', 'Мидори'],
    ['hinode', 'Хинодэ'], ['storm', 'Гроза'], ['snow', 'Снег']
  ];

  function ensure() {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.id = 'astravaSettingsDialog';
    dlg.className = 'anext-settings-dialog';
    dlg.setAttribute('data-html2canvas-ignore', '');
    dlg.setAttribute('aria-labelledby', 'anextSetTitle');

    const tracksHtml = audio.getTracks().map(t => `
      <button type="button" class="anext-track-card" data-set-track="${t.id}" aria-pressed="${audio.track === t.id}">
        <b>♫ ${t.title}</b>
        <span>${t.subtitle}</span>
      </button>
    `).join('');

    const card3dHtml = CARD_3D_FLAGS.map(([key, title, desc]) => `
      <div class="anext-set-card">
        <div class="anext-set-row">
          <div><strong>${title}</strong><small>${desc}</small></div>
          <button type="button" role="switch" class="anext-toggle-pill" data-set-cardfx="${key}" aria-checked="false" aria-label="${title}"></button>
        </div>
      </div>
    `).join('');

    const fxHtml = FX_SWITCHES.map(([key, title, desc]) => `
      <div class="anext-set-card">
        <div class="anext-set-row">
          <div><strong>${title}</strong><small>${desc}</small></div>
          <button type="button" role="switch" class="anext-toggle-pill" data-set-fx="${key}" aria-checked="false" aria-label="${title}"></button>
        </div>
      </div>
    `).join('');

    dlg.innerHTML = `
      <header class="anext-set-head">
        <div>
          <span class="anext-set-kicker">ASTRAVA · ЦЕНТР НАСТРОЕК</span>
          <h2 id="anextSetTitle">Звук, 3D-карта и эффекты</h2>
        </div>
        <button type="button" class="anext-close" data-set-close aria-label="Закрыть настройки">×</button>
      </header>
      <div class="anext-set-tabs" role="tablist" aria-label="Разделы настроек">
        <button type="button" role="tab" class="anext-set-tab" data-set-tab="music" aria-selected="true">♫ Музыка и звук</button>
        <button type="button" role="tab" class="anext-set-tab" data-set-tab="card3d" aria-selected="false">✦ 3D-карта и FX</button>
        <button type="button" role="tab" class="anext-set-tab" data-set-tab="look" aria-selected="false">🎨 Вид и сетка</button>
      </div>
      <div class="anext-set-body">
        <section class="anext-set-panel" data-set-panel="music">
          <div class="anext-set-grid">
            <div class="anext-set-card wide">
              <div class="anext-set-row">
                <div>
                  <strong>Фоновая музыка ASTRAVA</strong>
                  <small>Если добавлены твои MP3-опенинги — фоново играют они и сами переключаются. Иначе играет мягкий встроенный фон.</small>
                </div>
                <button type="button" role="switch" class="anext-toggle-pill" data-set-audio-toggle aria-checked="${audio.enabled}" aria-label="Фоновая музыка"></button>
              </div>
              <div class="anext-set-row" style="margin-top:4px">
                <div>
                  <strong style="font-size:12.5px">Авто-переключение треков на фоне</strong>
                  <small>Музыка сама сменяет композиции по кругу без повтора одной мелодии.</small>
                </div>
                <button type="button" role="switch" class="anext-toggle-pill" data-set-autorotate aria-checked="${audio.autoRotateBuiltin}" aria-label="Авто-переключение треков"></button>
              </div>
              <div class="anext-viz" data-set-viz aria-hidden="true">${'<i></i>'.repeat(16)}</div>
              <div class="anext-range-row">
                <label for="setVolRange">Громкость музыки</label>
                <output data-set-vol-out>${Math.round(audio.volume * 100)}%</output>
                <input id="setVolRange" type="range" min="0" max="1" step="0.02" value="${audio.volume}" data-set-vol style="grid-column:1/-1">
              </div>
              <div class="anext-range-row">
                <label for="setAmbRange">Атмосфера мира (ветер, дождь, очаг)</label>
                <output data-set-amb-out>${Math.round(audio.ambientLevel * 100)}%</output>
                <input id="setAmbRange" type="range" min="0" max="1" step="0.02" value="${audio.ambientLevel}" data-set-amb style="grid-column:1/-1">
              </div>
            </div>
            <div class="anext-set-card wide anext-custom-audio" data-custom-dropzone>
              <div class="anext-set-row">
                <div>
                  <strong>Опенинги · ТВ-версии</strong>
                  <small>Нажми на трек, чтобы слушать. Для прослушивания без сети добавь пакет .astrava или свои аудиофайлы. Они сохранятся в этом браузере.</small>
                </div>
                <label class="anext-bento-btn anext-upload-btn">
                  <span>+ Пакет или треки</span>
                  <input type="file" accept=".astrava,audio/*,.mp3,.ogg,.wav,.m4a,.flac,.webm" multiple hidden data-custom-file>
                </label>
              </div>
              <div class="anext-player-bar" data-custom-player hidden>
                <div class="anext-player-controls">
                  <button type="button" class="anext-chip-btn" data-custom-prev aria-label="Предыдущий трек">⏮</button>
                  <button type="button" class="anext-chip-btn" data-custom-play aria-label="Пауза или воспроизведение">▶</button>
                  <button type="button" class="anext-chip-btn" data-custom-next aria-label="Следующий трек">⏭</button>
                  <button type="button" class="anext-chip-btn" data-custom-shuffle aria-pressed="false" title="Случайный порядок">🔀</button>
                  <button type="button" class="anext-chip-btn" data-custom-repeat aria-pressed="false" title="Повтор одного трека">🔁</button>
                  <span class="anext-player-time" data-custom-time>0:00 / 0:00</span>
                </div>
                <input type="range" class="anext-player-seek" data-custom-seek min="0" max="1000" step="1" value="0" aria-label="Перемотка трека">
              </div>
              <div class="anext-custom-list" data-custom-list></div>
            </div>
            <div class="anext-set-card wide">
              <div class="anext-set-row"><div><strong>Встроенные мелодии (11 тем · Вайолет, 86, Фрирен и др.)</strong><small>Выбор трека сразу включает или переключает звучание.</small></div></div>
              <div class="anext-tracks-grid">${tracksHtml}</div>
            </div>
          </div>
        </section>

        <section class="anext-set-panel" data-set-panel="card3d" hidden>
          <div class="anext-set-grid">
            ${card3dHtml}
            <div class="anext-set-card wide">
              <div class="anext-set-row"><div><strong>Отделка канта и фольги 3D-карты</strong><small>Меняет блик, призмы и металлическую кромку.</small></div></div>
              <div class="anext-chip-row">
                ${RARITIES.map(([r, label]) => `<button type="button" class="anext-chip-btn" data-set-card-rarity="${r}" aria-pressed="false">${label}</button>`).join('')}
              </div>
            </div>
            <div class="anext-set-card wide">
              <div class="anext-set-row">
                <div><strong>🔥 Ультра FX на доске</strong><small>Золотые искры S, бирюзовая аура A и вспышки кликов</small></div>
                <button type="button" role="switch" class="anext-toggle-pill" data-set-ultra aria-checked="${ultra.enabled}" aria-label="Ультра FX"></button>
              </div>
            </div>
            ${fxHtml}
          </div>
        </section>

        <section class="anext-set-panel" data-set-panel="look" hidden>
          <div class="anext-set-grid">
            <div class="anext-set-card wide">
              <div class="anext-set-row"><div><strong>Мир и атмосфера (9 сцен)</strong><small>Свет, палитра фона и звуковой ландшафт.</small></div></div>
              <div class="anext-chip-row">
                ${WORLDS.map(([w, label]) => `<button type="button" class="anext-chip-btn" data-set-world="${w}" aria-pressed="false">${label}</button>`).join('')}
              </div>
            </div>
            <div class="anext-set-card">
              <div class="anext-set-row"><div><strong>Размер постеров в сетке</strong></div></div>
              <div class="anext-range-row">
                <input type="range" min="94" max="190" step="2" value="128" data-set-cardsize aria-label="Размер постеров">
                <output data-set-cardsize-out>128 px</output>
              </div>
              <div class="anext-chip-row">
                <button type="button" class="anext-chip-btn" data-set-seg="rhythm:cozy">Компактно</button>
                <button type="button" class="anext-chip-btn" data-set-seg="rhythm:standard">Баланс</button>
                <button type="button" class="anext-chip-btn" data-set-seg="rhythm:grand">Крупно</button>
              </div>
            </div>
            <div class="anext-set-card">
              <div class="anext-set-row"><div><strong>Производительность и движение</strong></div></div>
              <div class="anext-chip-row">
                <button type="button" class="anext-chip-btn" data-set-quality="auto">Авто</button>
                <button type="button" class="anext-chip-btn" data-set-quality="detail">Детали</button>
                <button type="button" class="anext-chip-btn" data-set-quality="lite">Лёгкий</button>
              </div>
              <div class="anext-chip-row">
                <button type="button" class="anext-chip-btn" data-set-seg="motion:auto">Авто-движение</button>
                <button type="button" class="anext-chip-btn" data-set-seg="motion:on">Всегда</button>
                <button type="button" class="anext-chip-btn" data-set-seg="motion:off">Статика</button>
              </div>
            </div>
            <div class="anext-set-card">
              <div class="anext-set-row"><div><strong>Стиль стекла и интенсивность свечения</strong></div></div>
              <div class="anext-chip-row">
                <button type="button" class="anext-chip-btn" data-set-seg="glass:frosted">Матовое</button>
                <button type="button" class="anext-chip-btn" data-set-seg="glass:standard">Баланс</button>
                <button type="button" class="anext-chip-btn" data-set-seg="glass:crystal">Кристалл</button>
              </div>
              <div class="anext-range-row">
                <input type="range" min="0.3" max="1.6" step="0.05" value="1" data-set-glow aria-label="Свечение">
                <output data-set-glow-out>100%</output>
              </div>
            </div>
            <div class="anext-set-card">
              <div class="anext-set-row"><div><strong>Стиль букв тиров S / A / B / C</strong><small>Новые 3D-эффекты и шрифт поверх тиров. Старые эмблемы сохраняются.</small></div></div>
              <div class="anext-chip-row">
                ${(tierCrests?.getStyles?.() || [['imperial', '✦ Королевский 3D'], ['hologram', '◈ Голограмма'], ['neon', '✧ Неон-хрусталь'], ['classic', 'Оригинал']]).map(([id, label]) => `<button type="button" class="anext-chip-btn" data-set-letterstyle="${id}" aria-pressed="false">${label}</button>`).join('')}
              </div>
            </div>
            <div class="anext-set-card wide">
              <div class="anext-set-row"><div><strong>Темы интерфейса (7 палитр)</strong><small>4 классические + 3 новых люкс-оформления.</small></div></div>
              <div class="anext-chip-row">
                <button type="button" class="anext-chip-btn" data-set-skin="midnight" aria-pressed="false">Полночь</button>
                <button type="button" class="anext-chip-btn" data-set-skin="obsidian" aria-pressed="false">✦ Обсидиан 24K</button>
                <button type="button" class="anext-chip-btn" data-set-skin="sapphire" aria-pressed="false">✦ Сапфир</button>
                <button type="button" class="anext-chip-btn" data-set-skin="crimson" aria-pressed="false">✦ Рубин</button>
                <button type="button" class="anext-chip-btn" data-set-skin="velvet" aria-pressed="false">Вельвет</button>
                <button type="button" class="anext-chip-btn" data-set-skin="jade" aria-pressed="false">Нефрит</button>
                <button type="button" class="anext-chip-btn" data-set-skin="pearl" aria-pressed="false">Жемчуг</button>
              </div>
            </div>
            <div class="anext-set-card wide">
              <div class="anext-set-row"><div><strong>Скульптуры и эмблемы тиров S / A / B / C · 3D</strong><small>3 новых объёмных 3D-артефакта с PBR-бликами и все старые скульптуры сохранены.</small></div></div>
              <div class="anext-chip-row">
                <button type="button" class="anext-chip-btn" data-set-sigil="sovereign3d" aria-pressed="false">✦ Суверен 3D</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="prism3d" aria-pressed="false">◈ Призма 3D</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="astral3d" aria-pressed="false">✧ Астрал 3D</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="imperial" aria-pressed="false">Императорский SVG</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="aurora" aria-pressed="false">Призма Авроры</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="divine" aria-pressed="false">Небесная печать</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="elements" aria-pressed="false">Новые стихии</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="crystal" aria-pressed="false">Кристалл</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="halo" aria-pressed="false">Рунное гало</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="rune" aria-pressed="false">Знак ранга</button>
                <button type="button" class="anext-chip-btn" data-set-sigil="off" aria-pressed="false">Без сигила</button>
              </div>
              <button type="button" class="anext-bento-btn" data-set-open-studio style="align-self:flex-start">Открыть Студию тем ◇</button>
            </div>
            <div class="anext-set-card wide">
              <div class="anext-set-row"><div><strong>Пышные рамки постеров и фотографий</strong><small>4 новые ювелирные рамки + все классические варианты.</small></div></div>
              <div class="anext-chip-row">
                <button type="button" class="anext-chip-btn" data-set-frame="auto" aria-pressed="false">✦ Все пышные (Авто)</button>
                <button type="button" class="anext-chip-btn" data-set-frame="baroque" aria-pressed="false">✦ Барокко</button>
                <button type="button" class="anext-chip-btn" data-set-frame="celestial" aria-pressed="false">◈ Небесный Алтарь</button>
                <button type="button" class="anext-chip-btn" data-set-frame="sakura_lace" aria-pressed="false">🌸 Кружево Сакуры</button>
                <button type="button" class="anext-chip-btn" data-set-frame="cathedral" aria-pressed="false">✧ Витраж Кафедраль</button>
                <button type="button" class="anext-chip-btn" data-set-frame="palace" aria-pressed="false">Палатиум</button>
                <button type="button" class="anext-chip-btn" data-set-frame="gem" aria-pressed="false">Сокровищница</button>
                <button type="button" class="anext-chip-btn" data-set-frame="kintsugi" aria-pressed="false">Кинцуги</button>
                <button type="button" class="anext-chip-btn" data-set-frame="foil" aria-pressed="false">Аврора</button>
                <button type="button" class="anext-chip-btn" data-set-frame="none" aria-pressed="false">Без рамок</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
    document.body.appendChild(dlg);

    dlg.querySelector('[data-set-close]').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { cancelAnimationFrame(vizFrame); vizFrame = 0; });

    dlg.querySelectorAll('[data-set-tab]').forEach(tab => {
      tab.addEventListener('click', () => setTab(tab.dataset.setTab));
    });

    dlg.querySelector('[data-set-audio-toggle]').addEventListener('click', async () => {
      const enable = !audio.enabled;
      const enabled = await audio.toggle(enable);
      if (enable && !enabled) toast('Не удалось запустить звук. Попробуй нажать ещё раз.');
      syncAll();
    });
    const volRange = dlg.querySelector('[data-set-vol]');
    volRange.addEventListener('input', () => {
      audio.setVolume(volRange.value);
      dlg.querySelector('[data-set-vol-out]').textContent = `${Math.round(Number(volRange.value) * 100)}%`;
      const studioVol = document.querySelector('[data-anext-vol]');
      if (studioVol) {
        studioVol.value = volRange.value;
        const txt = document.querySelector('[data-anext-vol-txt]');
        if (txt) txt.textContent = `${Math.round(Number(volRange.value) * 100)}%`;
      }
    });
    const ambRange = dlg.querySelector('[data-set-amb]');
    ambRange.addEventListener('input', () => {
      audio.setAmbientLevel(ambRange.value);
      dlg.querySelector('[data-set-amb-out]').textContent = `${Math.round(Number(ambRange.value) * 100)}%`;
    });
    dlg.querySelector('[data-set-autorotate]')?.addEventListener('click', () => {
      audio.toggleAutoRotate();
      syncAll();
    });
    dlg.querySelectorAll('[data-set-track]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await audio.setTrack(btn.dataset.setTrack);
        syncAll();
      });
    });

    const fileInput = dlg.querySelector('[data-custom-file]');
    const dropzone = dlg.querySelector('[data-custom-dropzone]');
    const handleFiles = async files => {
      let added;
      try {
        const pack = [...files].find(f=>f.name.toLowerCase().endsWith('.astrava'));
        added = pack ? await audio.importOpenings(pack) : await audio.addLocalFiles(files);
      } catch {
        toast('Не удалось сохранить музыку. Проверь файл и свободное место.');
        return;
      }
      if (added > 0) toast(`Добавлено треков: ${added}`);
      else toast('Выбери аудиофайлы (MP3, OGG, M4A, WAV)');
      syncAll();
    };
    fileInput?.addEventListener('change', async () => {
      if (fileInput.files?.length) await handleFiles(fileInput.files);
      fileInput.value = '';
    });
    if (dropzone) {
      dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('is-dragover'); });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
      dropzone.addEventListener('drop', async e => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
        if (e.dataTransfer?.files?.length) await handleFiles(e.dataTransfer.files);
      });
    }
    dlg.querySelector('[data-custom-prev]')?.addEventListener('click', () => audio.stepCustomTrack(-1));
    dlg.querySelector('[data-custom-next]')?.addEventListener('click', () => audio.stepCustomTrack(1));
    dlg.querySelector('[data-custom-play]')?.addEventListener('click', async () => {
      if (!audio.customActiveId && audio.customTracks.length) await audio.playCustomTrack(audio.customTracks[0].id);
      else await audio.toggle();
      syncAll();
    });
    dlg.querySelector('[data-custom-shuffle]')?.addEventListener('click', () => {
      audio.toggleShuffle();
      syncAll();
    });
    dlg.querySelector('[data-custom-repeat]')?.addEventListener('click', () => {
      audio.toggleRepeatOne();
      syncAll();
    });
    const seekInput = dlg.querySelector('[data-custom-seek]');
    seekInput?.addEventListener('input', () => audio.seekCustom(Number(seekInput.value) / 1000));

    dlg.querySelectorAll('[data-set-cardfx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.setCardfx;
        const next = !ultra.getFxFlags()[key];
        ultra.setFxFlag(key, next);
        syncAll();
      });
    });
    dlg.querySelectorAll('[data-set-card-rarity]').forEach(btn => {
      btn.addEventListener('click', () => {
        ultra.setRarity(btn.dataset.setCardRarity);
        syncAll();
      });
    });
    dlg.querySelector('[data-set-ultra]').addEventListener('click', () => {
      ultra.setEnabled(!ultra.enabled);
      syncAll();
    });

    dlg.querySelectorAll('[data-set-fx]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelector(`#fxPanel .fx-sw[data-fx="${btn.dataset.setFx}"]`)?.click();
        syncAll();
      });
    });
    dlg.querySelectorAll('[data-set-world]').forEach(btn => {
      btn.addEventListener('click', () => {
        const world = btn.dataset.setWorld;
        const studioBtn = document.querySelector(`#asStudio [data-world="${world}"]`);
        if (studioBtn) studioBtn.click();
        else document.querySelector(`#fxPanel [data-seg="atm"] [data-v="${world}"]`)?.click();
        syncAll();
      });
    });
    dlg.querySelectorAll('[data-set-quality]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelector(`#qualityControls [data-quality="${btn.dataset.setQuality}"]`)?.click();
        syncAll();
      });
    });
    dlg.querySelectorAll('[data-set-seg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [seg, val] = btn.dataset.setSeg.split(':');
        document.querySelector(`#fxPanel .fx-seg[data-seg="${seg}"] [data-v="${val}"]`)?.click();
        syncAll();
      });
    });

    const sz = dlg.querySelector('[data-set-cardsize]');
    sz.addEventListener('input', () => {
      const legacy = document.getElementById('cardSize');
      if (legacy) {
        legacy.value = sz.value;
        legacy.dispatchEvent(new Event('input', { bubbles: true }));
      }
      dlg.querySelector('[data-set-cardsize-out]').textContent = `${sz.value} px`;
    });
    sz.addEventListener('change', () => {
      document.getElementById('cardSize')?.dispatchEvent(new Event('change', { bubbles: true }));
      syncAll();
    });

    const gl = dlg.querySelector('[data-set-glow]');
    gl.addEventListener('input', () => {
      const legacy = document.getElementById('fxGlow');
      if (legacy) {
        legacy.value = gl.value;
        legacy.dispatchEvent(new Event('input', { bubbles: true }));
      }
      dlg.querySelector('[data-set-glow-out]').textContent = `${Math.round(Number(gl.value) * 100)}%`;
    });
    gl.addEventListener('change', () => {
      document.getElementById('fxGlow')?.dispatchEvent(new Event('change', { bubbles: true }));
    });

    dlg.querySelectorAll('[data-set-letterstyle]').forEach(btn => {
      btn.addEventListener('click', () => {
        tierCrests?.setStyle(btn.dataset.setLetterstyle);
        syncAll();
      });
    });
    dlg.querySelectorAll('[data-set-skin]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.AstralStudio?.set?.({ skin: btn.dataset.setSkin });
        syncAll();
      });
    });
    dlg.querySelectorAll('[data-set-sigil]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.AstralStudio?.set?.({ sigil: btn.dataset.setSigil });
        syncAll();
      });
    });
    dlg.querySelectorAll('[data-set-frame]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.AstralStudio?.set?.({ frame: btn.dataset.setFrame });
        syncAll();
      });
    });

    dlg.querySelector('[data-set-open-studio]').addEventListener('click', () => {
      dlg.close();
      document.getElementById('asOpen')?.click();
    });

    for (const ev of ['astrava-next-audio', 'astrava-next-effects', 'astrava-next-cardfx', 'astrava-letter-style-change', 'fx-change', 'quality-change', 'motion-change', 'astral-atmosphere-change']) {
      addEventListener(ev, () => { if (dlg.open) syncAll(); });
    }
  }

  function setTab(tabName) {
    activeTab = ['music', 'card3d', 'look'].includes(tabName) ? tabName : 'music';
    if (!dlg) return;
    dlg.querySelectorAll('[data-set-tab]').forEach(t => t.setAttribute('aria-selected', String(t.dataset.setTab === activeTab)));
    dlg.querySelectorAll('[data-set-panel]').forEach(p => { p.hidden = p.dataset.setPanel !== activeTab; });
  }

  const fmtTime = sec => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  function animateViz() {
    if (!dlg?.open) return;
    const bars = dlg.querySelectorAll('[data-set-viz] i');
    const bands = audio.getBands();
    const t = performance.now() * 0.004;
    bars.forEach((bar, i) => {
      const energy = i < 5 ? bands.bass : i < 11 ? bands.mid : bands.high;
      const h = audio.enabled ? Math.max(4, Math.min(26, 4 + energy * 48 + Math.sin(t + i * 0.7) * (energy > 0.01 ? 5 : 1))) : 4;
      bar.style.height = `${h.toFixed(1)}px`;
    });
    const prog = audio.getMediaProgress();
    const seek = dlg.querySelector('[data-custom-seek]');
    const timeEl = dlg.querySelector('[data-custom-time]');
    if (seek && timeEl && audio.customActiveId) {
      if (document.activeElement !== seek && prog.duration > 0) {
        seek.value = String(Math.round((prog.currentTime / prog.duration) * 1000));
      }
      timeEl.textContent = `${fmtTime(prog.currentTime)} / ${fmtTime(prog.duration)}`;
    }
    vizFrame = requestAnimationFrame(animateViz);
  }

  function renderCustomTracks() {
    if (!dlg) return;
    const list = dlg.querySelector('[data-custom-list]');
    const bar = dlg.querySelector('[data-custom-player]');
    if (!list || !bar) return;
    const tracks = audio.customTracks || [];
    bar.hidden = !tracks.length;
    const playBtn = dlg.querySelector('[data-custom-play]');
    if (playBtn) playBtn.textContent = audio.enabled && audio.customActiveId ? '⏸' : '▶';
    const shufBtn = dlg.querySelector('[data-custom-shuffle]');
    if (shufBtn) shufBtn.setAttribute('aria-pressed', String(audio.customShuffle));
    const repBtn = dlg.querySelector('[data-custom-repeat]');
    if (repBtn) {
      repBtn.setAttribute('aria-pressed', String(audio.customRepeatOne));
      repBtn.textContent = audio.customRepeatOne ? '🔂' : '🔁';
    }
    list.replaceChildren();
    if (!tracks.length) {
      const empty = document.createElement('p');
      empty.className = 'anext-custom-empty';
      empty.textContent = 'Пока пусто. Нажми «+ Добавить треки» или перетащи сюда MP3-опенинги (86, Violet Evergarden и др.).';
      list.appendChild(empty);
      return;
    }
    for (const track of tracks) {
      const row = document.createElement('div');
      row.className = 'anext-custom-row';
      const active = audio.customActiveId === track.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'anext-track-card anext-custom-track';
      btn.dataset.customTrack = track.id;
      btn.setAttribute('aria-pressed', String(active));
      const b = document.createElement('b');
      b.textContent = `${active && audio.enabled ? '▶ ' : '♫ '}${track.title}`;
      const sp = document.createElement('span');
      sp.textContent = track.artist + (track.source === 'stream' ? ' · AnimeThemes' : track.source === 'local' ? ' · На устройстве' : '');
      btn.append(b, sp);
      btn.addEventListener('click', async () => {
        if (audio.customActiveId === track.id) await audio.toggle();
        else await audio.playCustomTrack(track.id);
        syncAll();
      });
      row.appendChild(btn);
      if (track.source === 'local') {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'anext-custom-del';
        del.setAttribute('aria-label', `Удалить ${track.title}`);
        del.textContent = '×';
        del.addEventListener('click', () => audio.removeLocalTrack(track.id));
        row.appendChild(del);
      }
      list.appendChild(row);
    }
  }

  function syncAll() {
    if (!dlg) return;
    const flags = ultra.getFxFlags();
    const rarity = ultra.getRarity();

    dlg.querySelector('[data-set-audio-toggle]').setAttribute('aria-checked', String(audio.enabled));
    dlg.querySelector('[data-set-autorotate]')?.setAttribute('aria-checked', String(audio.autoRotateBuiltin));
    dlg.querySelectorAll('[data-set-track]').forEach(b => b.setAttribute('aria-pressed', String(!audio.customActiveId && audio.track === b.dataset.setTrack)));
    renderCustomTracks();
    const volRange = dlg.querySelector('[data-set-vol]');
    if (volRange) {
      volRange.value = String(audio.volume);
      dlg.querySelector('[data-set-vol-out]').textContent = `${Math.round(audio.volume * 100)}%`;
    }
    const ambRange = dlg.querySelector('[data-set-amb]');
    if (ambRange) {
      ambRange.value = String(audio.ambientLevel);
      dlg.querySelector('[data-set-amb-out]').textContent = `${Math.round(audio.ambientLevel * 100)}%`;
    }

    dlg.querySelectorAll('[data-set-cardfx]').forEach(b => b.setAttribute('aria-checked', String(Boolean(flags[b.dataset.setCardfx]))));
    dlg.querySelectorAll('[data-set-card-rarity]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setCardRarity === rarity)));
    dlg.querySelector('[data-set-ultra]').setAttribute('aria-checked', String(ultra.enabled));

    dlg.querySelectorAll('[data-set-fx]').forEach(b => {
      const on = document.body.classList.contains(b.dataset.setFx);
      b.setAttribute('aria-checked', String(on));
    });

    const curWorld = window.AstralStudio?.effective?.().atmosphere || audio.world || 'midnight';
    dlg.querySelectorAll('[data-set-world]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setWorld === curWorld)));

    const curQuality = document.body.dataset.quality || 'auto';
    dlg.querySelectorAll('[data-set-quality]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setQuality === curQuality)));

    dlg.querySelectorAll('[data-set-seg]').forEach(b => {
      const [seg, val] = b.dataset.setSeg.split(':');
      const legacyBtn = document.querySelector(`#fxPanel .fx-seg[data-seg="${seg}"] [data-v="${val}"]`);
      b.setAttribute('aria-pressed', String(Boolean(legacyBtn?.classList.contains('on'))));
    });

    const curLetter = tierCrests?.style || document.body.dataset.letterStyle || 'imperial';
    dlg.querySelectorAll('[data-set-letterstyle]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLetterstyle === curLetter)));
    const studioCfg = window.AstralStudio?.settings?.() || {};
    const curSkin = studioCfg.skin || document.body.dataset.asSkin || 'midnight';
    dlg.querySelectorAll('[data-set-skin]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setSkin === curSkin)));
    const curSigil = studioCfg.sigil || document.body.dataset.asSigil || 'sovereign3d';
    dlg.querySelectorAll('[data-set-sigil]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setSigil === curSigil)));
    const curFrame = studioCfg.frame || document.body.dataset.asFrame || 'auto';
    dlg.querySelectorAll('[data-set-frame]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setFrame === curFrame)));

    const legacySize = document.getElementById('cardSize');
    if (legacySize) {
      dlg.querySelector('[data-set-cardsize]').value = legacySize.value;
      dlg.querySelector('[data-set-cardsize-out]').textContent = `${legacySize.value} px`;
    }
    const legacyGlow = document.getElementById('fxGlow');
    if (legacyGlow) {
      dlg.querySelector('[data-set-glow]').value = legacyGlow.value;
      dlg.querySelector('[data-set-glow-out]').textContent = `${Math.round(Number(legacyGlow.value) * 100)}%`;
    }
  }

  function open(tab) {
    ensure();
    if (tab) setTab(tab);
    syncAll();
    if (!dlg.open) nextShowDialog(dlg, dlg.querySelector('[data-set-close]'));
    cancelAnimationFrame(vizFrame);
    vizFrame = requestAnimationFrame(animateViz);
  }

  // Upgrade #fxGear button to open the new standalone Settings Hub instead of cramped #fxPanel
  const gear = document.getElementById('fxGear');
  if (gear) {
    gear.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      document.getElementById('fxPanel')?.classList.remove('show');
      open();
    }, { capture: true });
  }
  addEventListener('astrava-open-settings', (e) => open(e.detail?.tab));

  return { open };
}

function injectSidebarCardNav(ultra, settingsHub, audio) {
  // 3D-Карта, 3D-Бустер and Настройки now live cleanly inside Студия (#asStudio) so the left rail stays spacious.
  const appbar = document.querySelector('.as-appbar');
  if (appbar && !document.getElementById('navMusicPill')) {
    const mp = document.createElement('button');
    mp.type = 'button';
    mp.id = 'navMusicPill';
    mp.className = 'anext-music-pill';
    mp.setAttribute('aria-pressed', String(audio.enabled));
    mp.title = 'Нажми для музыки или открой Настройки -> Музыка';
    mp.innerHTML = `<span class="anext-mp-bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="anext-mp-label">♫ ${audio.getTrack().title}</span>`;
    mp.addEventListener('click', () => audio.toggle());
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.id = 'navMusicNext';
    nextBtn.className = 'anext-music-next';
    nextBtn.title = 'Следующий трек';
    nextBtn.setAttribute('aria-label', 'Следующий трек');
    nextBtn.textContent = '⏭';
    nextBtn.addEventListener('click', () => audio.stepNext(1));
    const findBtn = appbar.querySelector('#asFind');
    if (findBtn) {
      appbar.insertBefore(mp, findBtn);
      appbar.insertBefore(nextBtn, findBtn);
    } else {
      appbar.append(mp, nextBtn);
    }
    const syncPill = () => {
      mp.setAttribute('aria-pressed', String(audio.enabled));
      mp.querySelector('.anext-mp-label').textContent = `${audio.enabled ? '♫' : '♪'} ${audio.getActiveDisplayTitle()}`;
    };
    addEventListener('astrava-next-audio', syncPill);
    syncPill();
  }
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

function injectIntoStudio({ audio, helix, importer, ultra, palette, settingsHub, booster }) {
  const studioBody = document.querySelector('#asStudio .as-studio-body');
  if (!studioBody || studioBody.querySelector('.anext-studio-bento')) return;

  const section = document.createElement('section');
  section.className = 'as-section wide anext-studio-bento';
  section.innerHTML = `
    <div class="anext-studio-launchpad" role="region" aria-label="Быстрый запуск из Студии">
      <button type="button" class="anext-launch-pill is-card" data-studio-card3d>
        <span class="anext-lp-ico" aria-hidden="true">◈</span>
        <span class="anext-lp-txt"><b>3D-Карта</b><small>Витрина с 5 отделками</small></span>
      </button>
      <button type="button" class="anext-launch-pill is-booster" data-anext-booster>
        <span class="anext-lp-ico" aria-hidden="true">✦</span>
        <span class="anext-lp-txt"><b>3D-Бустер</b><small>Вскрыть фольгу · 3 карты</small></span>
      </button>
      <button type="button" class="anext-launch-pill is-settings" data-anext-open-settings>
        <span class="anext-lp-ico" aria-hidden="true">⚙</span>
        <span class="anext-lp-txt"><b>Настройки и музыка</b><small>Опенинги, треки, FX и вид</small></span>
      </button>
    </div>
    <div class="as-section-head" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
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

  section.querySelector('[data-studio-card3d]')?.addEventListener('click', () => { closeStudio(); ultra.openGachaShowcase('collection'); });
  section.querySelector('[data-anext-booster]')?.addEventListener('click', () => { closeStudio(); booster?.open?.(); });
  section.querySelector('[data-anext-open-settings]')?.addEventListener('click', () => { closeStudio(); settingsHub.open(); });
  section.querySelector('[data-anext-gacha]').addEventListener('click', () => { closeStudio(); ultra.openGachaShowcase(); });
  section.querySelector('[data-anext-helix]').addEventListener('click', () => { closeStudio(); helix.open(); });
  section.querySelector('[data-anext-import]').addEventListener('click', () => { closeStudio(); importer.open(); });
  section.querySelector('[data-anext-cmd]').addEventListener('click', () => { closeStudio(); palette.open(); });
}

function injectToolbarSculptureSwitcher() {
  const bar = document.querySelector('.toolbar');
  if (!bar || bar.querySelector('[data-toolbar-sculpt]')) return;
  const MODES = [
    ['sovereign3d', '✦ 3D: Суверен'],
    ['prism3d', '◈ 3D: Призма'],
    ['astral3d', '✧ 3D: Астрал'],
    ['elements', 'Стихии']
  ];
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn anext-sculpt-btn';
  btn.setAttribute('data-toolbar-sculpt', '');
  btn.setAttribute('data-html2canvas-ignore', '');
  btn.title = 'Переключить 3D-скульптуры тиров S / A / B / C';
  const syncLabel = () => {
    const cur = window.AstralStudio?.settings?.().sigil || document.body.dataset.asSigil || 'sovereign3d';
    const found = MODES.find(([id]) => id === cur);
    btn.textContent = found ? found[1] : '✦ 3D-Скульптуры';
  };
  btn.addEventListener('click', () => {
    const cur = window.AstralStudio?.settings?.().sigil || 'sovereign3d';
    const idx = MODES.findIndex(([id]) => id === cur);
    const [nextId] = MODES[(idx + 1) % MODES.length];
    window.AstralStudio?.set?.({ sigil: nextId });
    syncLabel();
  });
  new MutationObserver(syncLabel).observe(document.body, { attributes: true, attributeFilter: ['data-as-sigil'] });
  syncLabel();
  bar.appendChild(btn);
}

function injectBoosterEntryPoints(booster) {
  // 3D-Booster lives inside Студия (#asStudio) launchpad + keepsake deck (sidebar stays clean).
  const deck = document.getElementById('keepsakeDeck');
  const actions = deck?.querySelector('.deck-actions');
  if (actions && !actions.querySelector('[data-deck-booster3d]')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.setAttribute('data-deck-booster3d', '');
    b.textContent = '✦ Открыть в 3D';
    b.addEventListener('click', () => {
      deck.close();
      requestAnimationFrame(() => booster.open());
    });
    actions.appendChild(b);
  }
}

function createCommandPalette({ audio, helix, importer, ultra, settingsHub, booster, tierCrests }) {
  let dlg = null;
  let selectedIdx = 0;
  let filtered = [];

  const COMMANDS = [
    { id: 'settings', title: 'Открыть Настройки и Музыку', sub: '3D-эффекты, 5 мелодий и внешний вид', kbd: 'Alt+S', run: () => settingsHub.open() },
    { id: 'gacha', title: 'Открыть крутящуюся 3D-карту', sub: 'Коллекционная витрина', kbd: 'Alt+C', run: () => ultra.openGachaShowcase() },
    { id: 'helix', title: 'Открыть Спираль памяти 3D', sub: 'Вся коллекция с фильтром по тиру', kbd: 'Alt+H', run: () => helix.open() },
    ...(booster ? [{ id: 'booster', title: 'Открыть 3D-Бустер воспоминаний', sub: 'Сорви фольгу и получи 3 карты', kbd: 'Alt+B', run: () => booster.open() }] : []),
    { id: 'import', title: 'Поиск и импорт из AniList', sub: 'Обложки и серии', kbd: 'Alt+I', run: () => importer.open() },
    { id: 'ultra', title: 'Переключить Ультра FX', sub: 'Пламя, аура и голография', kbd: 'FX', run: () => ultra.setEnabled(!ultra.enabled) },
    { id: 'audio', title: 'Переключить музыку ASTRAVA', sub: '10 композиций (Вайолет, Фрирен и др.)', kbd: 'Audio', run: () => audio.toggle() },
    ...(tierCrests ? [{ id: 'letters', title: 'Сменить стиль букв S / A / B / C', sub: 'Королевский 3D · Голограмма · Неон · Оригинал', kbd: '3D', run: () => { const order = ['imperial', 'hologram', 'neon', 'classic']; const next = order[(order.indexOf(tierCrests.style) + 1) % order.length]; tierCrests.setStyle(next); } }] : []),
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
