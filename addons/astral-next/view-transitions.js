function initViewTransitions() {
  const controls = document.getElementById('viewSeg');
  if (typeof document.startViewTransition !== 'function') return;
  let transition;
  controls.addEventListener('click', event => {
    const control = event.target.closest('[data-view]');
    if (!control || control.dataset.view === view || reducedEffects() || !finePointer.matches) return;
    event.stopImmediatePropagation();
    transition?.skipTransition();
    transition = document.startViewTransition(() => setView(control.dataset.view));
    transition.finished.catch(() => {});
  }, {capture: true});
  for (const event of ['motion-change', 'quality-change', 'capture-start']) {
    addEventListener(event, () => transition?.skipTransition());
  }
}
