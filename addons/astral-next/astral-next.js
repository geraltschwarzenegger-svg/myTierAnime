const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reducedEffects = () => document.hidden || motionPreference.matches ||
  document.body.matches('.motion-calm, .as-still, .performance-lite, .as-lite, .exporting');

function nextItems() {
  return helixEntries(state).map(({uid, item, tier}) => ({
    uid, title: item.name, tierId: tier.id, tierLabel: tier.label,
    src: itemCover(item), date: watchedLatest(normWatched(item.watched))?.date || '',
  }));
}

function nextOpenPreview(uid) {
  const anchor = document.querySelector(`#board :is(.card,.chip)[data-uid="${uid}"]`);
  if (!anchor) return;
  if (anchor.classList.contains('dim') || !anchor.getClientRects().length) {
    searchQ = ''; searchInput.value = ''; favOnly = false; reactionFilter = 'all'; collectionDay = '';
    document.getElementById('favBtn').classList.remove('on');
    renderImpressions(); applySearch();
  }
  anchor.scrollIntoView({block: 'center', behavior: 'instant'});
  requestAnimationFrame(() => { if (anchor.isConnected) showPreview(anchor, uid); });
}

function registerPWA() {
  if (!['geraltschwarzenegger-svg.github.io','localhost','127.0.0.1'].includes(location.hostname)) return;
  const manifest = document.querySelector('link[rel="manifest"]');
  if (!manifest || !isSecureContext || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register(new URL('sw.js', manifest.href)).catch(() => {});
}

function nextShowDialog(dialog, focus) {
  if (dialog.open) return;
  hidePreview(true);
  focus?.setAttribute('autofocus','');
  dialog.showModal();
  focus?.removeAttribute('autofocus');
}

function bootNext() {
  const audio = new AmbientAudioEngine();
  const helix = new AstravaHelix3D();
  const importer = new CatalogImporterUI();
  const ultra = new AstravaUltraFX();
  ultra.init();
  const booster = new AstravaBooster3D({ultra, audio});
  const observatory = new ObservatoryDiorama3D();
  const springBoard = new AstravaSpringBoard({ultra});
  const tierCrests = new AstravaTierCrests();
  const sculptures3d = new AstravaTierSculptures3D();
  const previewCinema = new AstravaPreviewCinema();
  try { observatory.init(); } catch {}
  try { springBoard.init(); } catch {}
  try { tierCrests.init(); } catch {}
  try { sculptures3d.init(); } catch {}
  try { previewCinema.init(); } catch {}
  initLuxuryUI({audio, helix, importer, ultra, booster, tierCrests});
  initViewTransitions();
  registerPWA();

  audio.setWorld(window.AstralStudio?.effective().atmosphere);
  addEventListener('astral-atmosphere-change', event => audio.setWorld(event.detail.atmosphere));
  window.AstravaNext = Object.freeze({audio, helix, importer, ultra, booster, observatory, springBoard, tierCrests, sculptures3d, previewCinema});
}
bootNext();
