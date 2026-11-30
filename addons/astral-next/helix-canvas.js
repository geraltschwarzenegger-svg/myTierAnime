/* Canvas 2D with perspective projection over the full saved collection. */
class AstravaHelix3D {
  #dialog;
  #canvas;
  #context;
  #items = [];
  #filter = 'all';
  #images = new Map();
  #projected = [];
  #position = 0;
  #target = 0;
  #width = 0;
  #height = 0;
  #frame = 0;
  #drag;

  #ensure() {
    if (this.#dialog) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'anext-dialog anext-helix-dialog';
    dialog.setAttribute('aria-labelledby','nextHelixTitle');
    dialog.setAttribute('data-html2canvas-ignore','');
    dialog.innerHTML = `
      <header class="anext-helix-head"><h2 class="anext-title" id="nextHelixTitle">Спираль памяти на Canvas</h2>
        <button type="button" class="anext-close" aria-label="Закрыть спираль">×</button></header>
      <div class="anext-helix-filters" role="group" aria-label="Фильтр по тиру"></div>
      <div class="anext-helix-stage"><canvas class="anext-helix-canvas" aria-hidden="true"></canvas></div>
      <footer class="anext-helix-controls">
        <p data-helix-caption role="status"></p>
        <input type="range" min="1" step="1" aria-label="Позиция в спирали">
        <div class="anext-helix-nav">
          <button type="button" class="anext-pill" data-prev aria-label="Предыдущий постер">←</button>
          <button type="button" class="anext-btn-primary" data-original>Открыть карточку</button>
          <button type="button" class="anext-pill" data-next aria-label="Следующий постер">→</button>
        </div>
      </footer>`;
    document.body.append(dialog);
    this.#dialog = dialog;
    this.#canvas = dialog.querySelector('canvas');
    this.#context = this.#canvas.getContext('2d');
    dialog.querySelector('.anext-close').onclick = () => dialog.close();
    dialog.querySelector('[data-prev]').onclick = () => this.#select(this.#target-1);
    dialog.querySelector('[data-next]').onclick = () => this.#select(this.#target+1);
    dialog.querySelector('[data-original]').onclick = () => this.#openItem(this.#items[this.#target]);
    dialog.querySelector('input').oninput = event => this.#select(Number(event.target.value)-1);
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.#drag = null;
      this.#images.clear();
      this.#projected.length = 0;
      this.#canvas.width = this.#canvas.height = 1;
    });
    dialog.addEventListener('keydown', event => {
      if (event.target.matches('input, .anext-helix-filters button')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.#select(this.#target + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    const canvas = this.#canvas;
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || this.#drag) return;
      this.#drag = {id:event.pointerId, x:event.clientX, start:this.#target, moved:false};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      const drag = this.#drag;
      if (drag?.id !== event.pointerId) return;
      const diff = drag.x-event.clientX;
      drag.moved ||= Math.abs(diff) > 6;
      if (drag.moved) this.#select(drag.start+Math.round(diff/30));
    });
    canvas.addEventListener('pointerup', event => {
      const drag = this.#drag;
      this.#drag = null;
      if (drag?.id !== event.pointerId || drag.moved) return;
      const {left,top} = canvas.getBoundingClientRect();
      const x = event.clientX-left, y = event.clientY-top;
      const found = this.#projected.findLast(p => Math.abs(p.x-x)<=p.w/2 && Math.abs(p.y-y)<=p.h/2);
      if (found) this.#openItem(found.item);
    });
    for (const event of ['pointercancel','lostpointercapture']) canvas.addEventListener(event, () => {this.#drag=null;});
    canvas.addEventListener('wheel', event => {
      const delta = event.deltaY || event.deltaX;
      if (!delta || event.ctrlKey) return;
      event.preventDefault();
      this.#select(this.#target+Math.sign(delta));
    }, {passive:false});
    const resize = new ResizeObserver(() => { if (dialog.open) this.#resize(); });
    resize.observe(dialog.querySelector('.anext-helix-stage'));
    for (const event of ['quality-change','motion-change']) addEventListener(event, () => {
      if (dialog.open) this.#resize();
    });
    addEventListener('capture-start', () => { if (dialog.open) dialog.close(); });
    addEventListener('collection-rendered', () => {
      if (dialog.open) this.#applyFilter(this.#filter, this.#items[this.#target]?.uid);
    });
  }

  #applyFilter(tier, selectedUid) {
    const all = nextItems();
    const filters = this.#dialog.querySelector('.anext-helix-filters');
    const ids = [...new Set(all.map(item => item.tierId))];
    const filter = ids.includes(tier) ? tier : 'all';
    this.#filter = filter;
    filters.replaceChildren(...['all',...ids].map(id => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'anext-pill'; button.dataset.filter = id;
      button.textContent = id === 'all' ? 'Все' : id;
      button.setAttribute('aria-pressed', String(id === filter));
      button.onclick = () => {
        this.#applyFilter(id);
        [...filters.children].find(control => control.dataset.filter === id)?.focus();
      };
      return button;
    }));
    this.#items = filter === 'all' ? all : all.filter(item => item.tierId === filter);
    this.#position = Math.max(0,this.#items.findIndex(item => item.uid === selectedUid));
    this.#select(this.#position);
  }

  #select(position) {
    const count = this.#items.length;
    const index = Math.max(0,Math.min(count-1,position));
    const item = this.#items[index];
    this.#target = index;
    const range = this.#dialog.querySelector('input');
    range.value = range.max = String(Math.max(1,count));
    range.value = String(index+1);
    range.disabled = count<2;
    const caption = item ? `${item.tierId} · ${item.title} · ${index+1} из ${count}` : 'В этом тире пока нет аниме';
    range.setAttribute('aria-valuetext', caption);
    this.#dialog.querySelector('[data-helix-caption]').textContent = caption;
    this.#dialog.querySelector('[data-original]').disabled = !item;
    this.#dialog.querySelector('[data-prev]').disabled = index<=0;
    this.#dialog.querySelector('[data-next]').disabled = index>=count-1;
    this.#schedule();
  }

  #openItem(item) {
    if (!item) return;
    this.#dialog.close();
    nextOpenPreview(item.uid);
  }

  #resize() {
    const stage = this.#canvas.parentElement;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || !this.#context) return;
    const ratio = Math.min(devicePixelRatio || 1, reducedEffects() ? 1 : 1.5);
    this.#width = w; this.#height = h;
    this.#canvas.width = Math.round(w*ratio);
    this.#canvas.height = Math.round(h*ratio);
    this.#context.setTransform(ratio,0,0,ratio,0,0);
    this.#schedule();
  }

  #image(url) {
    if (!url) return null;
    if (!this.#images.has(url)) {
      if (this.#images.size >= 48) this.#images.delete(this.#images.keys().next().value);
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => this.#schedule();
      image.src = url;
      this.#images.set(url,image);
    }
    return this.#images.get(url);
  }

  #schedule() {
    if (!this.#frame && this.#dialog.open && this.#context && !document.hidden) {
      this.#frame = requestAnimationFrame(this.#draw);
    }
  }

  #draw = () => {
    this.#frame = 0;
    if (!this.#dialog.open || document.hidden) return;
    const remaining = this.#target - this.#position;
    this.#position = reducedEffects() || Math.abs(remaining)<.02 ? this.#target : this.#position+remaining*.24;
    const ctx = this.#context, w = this.#width, h = this.#height;
    ctx.clearRect(0,0,w,h);
    const windowSize = helixWindow(this.#items.length,this.#position,reducedEffects() || w<560);
    const projected = [];
    const width = Math.min(132,w*.26,h*.32);
    for (let index=windowSize.start;index<windowSize.end;index++) {
      const item = this.#items[index], pose = helixPose(index,this.#position,w,w<560);
      const scale = 680/(680-pose.z);
      projected.push({item,index,z:pose.z,x:w/2+pose.x*scale,y:h/2+pose.y*scale,
        w:width*scale,h:width*1.47*scale,alpha:pose.opacity});
    }
    projected.sort((a,b) => a.z-b.z);
    this.#projected = projected;
    for (const p of projected) {
      const x = p.x-p.w/2, y = p.y-p.h/2;
      const image = this.#image(p.item.src);
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.roundRect(x,y,p.w,p.h,7);
      ctx.fillStyle = '#15213a';
      ctx.fill();
      ctx.clip();
      if (image?.complete && image.naturalWidth) {
        const scale = Math.max(p.w/image.naturalWidth,p.h/image.naturalHeight);
        const iw = image.naturalWidth*scale, ih = image.naturalHeight*scale;
        ctx.drawImage(image,p.x-iw/2,p.y-ih/2,iw,ih);
      } else {
        ctx.fillStyle = '#f2e5ce';
        ctx.textAlign = 'center';
        ctx.font = '22px Georgia';
        ctx.fillText(p.item.tierId,p.x,p.y+7);
      }
      ctx.strokeStyle = TIER_PALETTE[p.item.tierId]?.color || '#eed1a1';
      ctx.lineWidth = p.index === this.#target ? 5 : 2;
      ctx.stroke();
      ctx.restore();
    }
    if (this.#position !== this.#target) this.#schedule();
  };

  open() {
    this.#ensure();
    if (!this.#context) { document.getElementById('memoryHelixOpen').click(); return; }
    this.#applyFilter(this.#filter,this.#items[this.#target]?.uid);
    nextShowDialog(this.#dialog,this.#dialog.querySelector('.anext-close'));
    this.#resize();
  }
}
