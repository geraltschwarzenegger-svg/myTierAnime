/**
 * Procedural Web Audio API soundscape engine for ASTRAVA's 9 worlds.
 * Zero external audio assets; synthesizes filtered noise, wind, rain,
 * thunder rumbles, fire crackle, and soft pentatonic chimes on the fly.
 */

const AUDIO_STORAGE_KEY = 'astrava.next.audio.v1';

const WORLD_PROFILES = {
  midnight: { noiseType: 'pink', filterType: 'lowpass', freq: 340, q: 0.7, chimeInterval: 7200, scale: [261.63, 311.13, 392.0, 466.16, 523.25], label: 'Полночь · Звёздный бриз' },
  ember:    { noiseType: 'brown', filterType: 'bandpass', freq: 520, q: 1.4, chimeInterval: 9000, scale: [220.0, 261.63, 329.63, 392.0], label: 'Жар · Тёплый очаг' },
  abyss:    { noiseType: 'brown', filterType: 'lowpass', freq: 210, q: 2.2, chimeInterval: 8500, scale: [196.0, 233.08, 293.66, 349.23], label: 'Бездна · Глубокий эхолот' },
  sakura:   { noiseType: 'pink', filterType: 'bandpass', freq: 680, q: 0.9, chimeInterval: 5400, scale: [293.66, 329.63, 392.0, 440.0, 587.33], label: 'Сакура · Вечерний сад' },
  shibuya:  { noiseType: 'white', filterType: 'bandpass', freq: 1350, q: 0.6, chimeInterval: 10500, scale: [261.63, 293.66, 349.23, 440.0], label: 'Дождь · Стекло Сибуи' },
  midori:   { noiseType: 'pink', filterType: 'bandpass', freq: 820, q: 1.2, chimeInterval: 6200, scale: [261.63, 329.63, 392.0, 523.25, 659.25], label: 'Мидори · Чайный сад' },
  hinode:   { noiseType: 'pink', filterType: 'lowpass', freq: 480, q: 0.8, chimeInterval: 5800, scale: [329.63, 392.0, 493.88, 587.33, 659.25], label: 'Хинодэ · Утренний свет' },
  storm:    { noiseType: 'brown', filterType: 'lowpass', freq: 920, q: 0.8, thunder: true, chimeInterval: 11000, scale: [220.0, 246.94, 293.66, 329.63], label: 'Гроза · Аметистовая ночь' },
  snow:     { noiseType: 'pink', filterType: 'highpass', freq: 1800, q: 0.5, chimeInterval: 6800, scale: [523.25, 587.33, 659.25, 783.99, 1046.5], label: 'Снег · Полярная тишина' }
};

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseSource = null;
    this.noiseBuffers = new Map();
    this.lfo = null;
    this.chimeTimer = 0;
    this.thunderTimer = 0;
    this.world = 'midnight';
    this.enabled = false;
    this.volume = 0.25;
    this.#loadState();

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx || !this.master) return;
      if (document.hidden) this.#stopLayers();
      else if (this.enabled) this.#startLayers();
      const target = document.hidden || !this.enabled ? 0 : this.volume;
      this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    });
  }

  #loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(AUDIO_STORAGE_KEY) || '{}');
      if (typeof saved.volume === 'number') this.volume = Math.max(0, Math.min(1, saved.volume));
    } catch { /* ignore */ }
  }

  #saveState() {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({ volume: this.volume }));
    } catch { /* ignore */ }
  }

  #ensureContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
  }

  #createNoiseBuffer(type) {
    if (this.noiseBuffers.has(type)) return this.noiseBuffers.get(type);
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08;
        b6 = w * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * w) / 1.02;
        data[i] = lastOut * 2.4;
      }
    }
    this.noiseBuffers.set(type, buffer);
    return buffer;
  }

  #stopLayers() {
    clearInterval(this.chimeTimer);
    clearInterval(this.thunderTimer);
    this.chimeTimer = 0;
    this.thunderTimer = 0;
    this.noiseSource?.stop();
    this.lfo?.stop();
    this.layerGain?.disconnect();
    this.layerGain = null;
    this.noiseSource = null;
    this.lfo = null;
  }

  #startLayers() {
    if (!this.ctx || !this.enabled || document.hidden) return;
    this.#stopLayers();
    const profile = WORLD_PROFILES[this.world] || WORLD_PROFILES.midnight;

    const src = this.ctx.createBufferSource();
    src.buffer = this.#createNoiseBuffer(profile.noiseType);
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = profile.filterType;
    filter.frequency.value = profile.freq;
    filter.Q.value = profile.q;

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = profile.freq * 0.22;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const bedGain = this.ctx.createGain();
    bedGain.gain.value = 0.35;

    src.connect(filter);
    filter.connect(bedGain);
    bedGain.connect(this.master);

    src.start();
    lfo.start();
    this.noiseSource = src;
    this.layerGain = bedGain;
    this.lfo = lfo;

    this.chimeTimer = setInterval(() => {
      if (!this.enabled || document.hidden) return;
      const note = profile.scale[Math.floor(Math.random() * profile.scale.length)];
      this.playTone(note, 2.4, 0.08, (Math.random() - 0.5) * 0.6);
    }, profile.chimeInterval);

    if (profile.thunder) {
      this.thunderTimer = setInterval(() => {
        if (!this.enabled || document.hidden || Math.random() > 0.45) return;
        this.playTone(58, 3.2, 0.14, (Math.random() - 0.5) * 0.4, 'triangle');
      }, 9500);
    }
  }

  playTone(freq = 523.25, duration = 0.6, gainLevel = 0.07, pan = 0, type = 'sine') {
    if (!this.ctx || !this.master || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(this.master);
    } else {
      osc.connect(gain);
      gain.connect(this.master);
    }

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  async toggle(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !this.enabled;
    if (this.pending) return this.enabled;
    if (next) {
      this.pending = true;
      try {
        this.#ensureContext();
        if (!this.ctx) return false;
        if (this.ctx.state !== 'running') await this.ctx.resume();
        if (this.ctx.state !== 'running') return false;
      } catch { return false; }
      finally { this.pending = false; }
    }
    if (!this.ctx) return false;
    this.enabled = next;
    if (this.enabled) {
      this.#startLayers();
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.3);

    } else {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      setTimeout(() => { if (!this.enabled) this.#stopLayers(); }, 350);
    }
    dispatchEvent(new Event('astrava-next-audio'));
    return this.enabled;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val) || 0));
    this.#saveState();
    if (this.ctx && this.master && this.enabled && !document.hidden) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  setWorld(worldKey) {
    const key = Object.hasOwn(WORLD_PROFILES, worldKey) ? worldKey : 'midnight';
    if (this.world === key) return;
    this.world = key;
    if (this.enabled) this.#startLayers();
  }

  getWorldLabel() {
    return WORLD_PROFILES[this.world].label;
  }
}
