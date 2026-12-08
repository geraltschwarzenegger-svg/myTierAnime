/**
 * Procedural Web Audio API soundscape & music engine for ASTRAVA.
 * Zero external audio files: synthesizes 5 curated anime-inspired compositions
 * (piano nocturne, music box waltz, lofi keys, Kyoto koto, astral synth)
 * layered softly with the world's atmospheric sound bed, auto-armed by default.
 */

const AUDIO_STORAGE_KEY = 'astrava.next.audio.v2';

const MUSIC_TRACKS = {
  nocturne: {
    id: 'nocturne',
    title: 'Ночной ноктюрн',
    subtitle: 'По умолчанию · Фортепиано и тёплый пэд',
    bpm: 72,
    wave: 'triangle',
    subWave: 'sine',
    cutoff: 1550,
    arp: true,
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
    ],
    melody: [523.25, 659.25, 587.33, 523.25, 440.0, 493.88, 523.25, 392.0, 440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0],
  },
  violet: {
    id: 'violet',
    title: 'Вайолет · Шкатулка писем',
    subtitle: 'Хрустальная челеста, арфа и вальс струнных',
    bpm: 82,
    wave: 'sine',
    subWave: 'triangle',
    cutoff: 2650,
    bell: true,
    arp: true,
    strings: true,
    chords: [
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 349.23], // Fmaj7
      [130.81, 196.0, 261.63, 329.63], // Cmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ],
    melody: [659.25, 783.99, 880.0, 659.25, 587.33, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33],
  },
  violet_orchestra: {
    id: 'violet_orchestra',
    title: 'Вайолет · Письмо сквозь время',
    subtitle: 'Камерный оркестр, арфа и лирическое пианино',
    bpm: 68,
    wave: 'triangle',
    subWave: 'sine',
    cutoff: 1900,
    arp: true,
    strings: true,
    chords: [
      [146.83, 220.0, 261.63, 349.23], // Dm9
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [130.81, 196.0, 261.63, 329.63], // Cmaj
      [164.81, 220.0, 261.63, 329.63], // Am/E
    ],
    melody: [587.33, 659.25, 698.46, 880.0, 783.99, 698.46, 659.25, 523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25, 440.0],
  },
  frieren: {
    id: 'frieren',
    title: 'Фрирен · Дорога на север',
    subtitle: 'Кельтская арфа, воздушная флейта и квинты',
    bpm: 76,
    wave: 'sine',
    subWave: 'triangle',
    cutoff: 2250,
    pluck: true,
    arp: true,
    chords: [
      [164.81, 246.94, 329.63, 392.0], // Em7
      [130.81, 196.0, 261.63, 329.63], // Cmaj7
      [196.0, 293.66, 392.0, 493.88],  // Gmaj7
      [146.83, 220.0, 293.66, 369.99], // Dmaj
    ],
    melody: [659.25, 739.99, 783.99, 987.77, 880.0, 783.99, 739.99, 659.25, 587.33, 659.25, 783.99, 880.0, 987.77, 880.0, 739.99, 587.33],
  },
  yourname: {
    id: 'yourname',
    title: 'Твоё имя · Сумерки',
    subtitle: 'Аниме-пианино, звёздная челеста и шлейф',
    bpm: 74,
    wave: 'triangle',
    subWave: 'sine',
    cutoff: 2450,
    bell: true,
    arp: true,
    strings: true,
    chords: [
      [185.0, 220.0, 277.18, 329.63],  // F#m7
      [146.83, 220.0, 277.18, 369.99], // Dmaj7
      [220.0, 277.18, 329.63, 440.0],  // Amaj
      [164.81, 246.94, 329.63, 415.3], // Emaj
    ],
    melody: [880.0, 987.77, 1108.73, 880.0, 739.99, 659.25, 739.99, 880.0, 659.25, 739.99, 880.0, 1108.73, 987.77, 880.0, 739.99, 659.25],
  },
  cyberpunk: {
    id: 'cyberpunk',
    title: 'Найт-Сити · Лунный синтвейв',
    subtitle: 'Тёплый аналоговый бас и мечтательный неон',
    bpm: 86,
    wave: 'sawtooth',
    subWave: 'triangle',
    cutoff: 1280,
    arp: true,
    chords: [
      [138.59, 207.65, 246.94, 329.63], // C#m7
      [110.0, 164.81, 207.65, 246.94],  // Amaj7
      [123.47, 185.0, 246.94, 311.13],  // Bmaj
      [164.81, 207.65, 246.94, 329.63], // Emaj
    ],
    melody: [659.25, 622.25, 493.88, 554.37, 659.25, 739.99, 622.25, 493.88, 440.0, 493.88, 554.37, 659.25, 739.99, 659.25, 622.25, 493.88],
  },
  ghibli: {
    id: 'ghibli',
    title: 'Летний сад · Вальс облаков',
    subtitle: 'Лёгкое фортепиано и пасторальная гармония',
    bpm: 80,
    wave: 'triangle',
    subWave: 'sine',
    cutoff: 2100,
    arp: true,
    strings: true,
    chords: [
      [174.61, 220.0, 261.63, 349.23], // Fmaj
      [196.0, 246.94, 293.66, 392.0],  // Gmaj
      [164.81, 196.0, 246.94, 329.63], // Em7
      [220.0, 261.63, 329.63, 392.0],  // Am7
    ],
    melody: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25],
  },
  lofi: {
    id: 'lofi',
    title: 'Сибуя Lo-Fi',
    subtitle: 'Родес-клавиши и мягкий ночной грув',
    bpm: 66,
    wave: 'sine',
    subWave: 'sine',
    cutoff: 980,
    chords: [
      [155.56, 196.0, 233.08, 293.66], // Ebmaj7
      [130.81, 155.56, 196.0, 233.08], // Cm7
      [174.61, 207.65, 261.63, 311.13], // Fm7
      [116.54, 174.61, 207.65, 261.63], // Bb9
    ],
    melody: [466.16, 587.33, 523.25, 466.16, 392.0, 466.16, 523.25, 349.23, 392.0, 466.16, 587.33, 622.25, 587.33, 466.16, 392.0, 349.23],
  },
  kyoto: {
    id: 'kyoto',
    title: 'Сад Киото',
    subtitle: 'Японское кото (Хирадзёси) и флейта',
    bpm: 78,
    wave: 'sawtooth',
    subWave: 'sine',
    cutoff: 1700,
    pluck: true,
    chords: [
      [146.83, 220.0, 233.08, 293.66], // Dm/Bb
      [155.56, 233.08, 293.66, 349.23], // Eb/Bb
      [196.0, 233.08, 293.66, 392.0],   // Gm
      [146.83, 220.0, 293.66, 311.13], // D sus
    ],
    melody: [587.33, 622.25, 783.99, 880.0, 932.33, 880.0, 783.99, 622.25, 587.33, 466.16, 587.33, 783.99, 932.33, 880.0, 622.25, 587.33],
  },
  astral: {
    id: 'astral',
    title: 'Астральный дрим',
    subtitle: 'Космический арпеджиатор и глубокий хор',
    bpm: 88,
    wave: 'triangle',
    subWave: 'sawtooth',
    cutoff: 1950,
    arp: true,
    strings: true,
    chords: [
      [146.83, 220.0, 277.18, 329.63], // Dmaj9
      [185.0, 220.0, 277.18, 329.63],  // F#m7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [220.0, 277.18, 329.63, 440.0],  // Amaj
    ],
    melody: [587.33, 659.25, 739.99, 880.0, 739.99, 659.25, 587.33, 554.37, 659.25, 739.99, 880.0, 1174.66, 987.77, 880.0, 739.99, 659.25],
  }
};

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
  #requestId = 0;

  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.echoDelay = null;
    this.noiseSource = null;
    this.noiseBuffers = new Map();
    this.lfo = null;
    this.chimeTimer = 0;
    this.thunderTimer = 0;
    this.seqTimer = 0;
    this.stepIndex = 0;
    this.chordIndex = 0;
    this.world = 'midnight';
    this.track = 'nocturne';
    this.enabled = false;
    this.autoPlay = true;
    this.volume = 0.34;
    this.ambientLevel = 0.22;
    this.#loadState();

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx || !this.master) return;
      if (document.hidden) this.#stopLayers();
      else if (this.enabled) this.#startLayers();
      const target = document.hidden || !this.enabled ? 0 : this.volume;
      this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    });

    this.#armFirstGesture();
  }

  #loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(AUDIO_STORAGE_KEY) || '{}');
      if (typeof saved.volume === 'number') this.volume = Math.max(0, Math.min(1, saved.volume));
      if (typeof saved.ambientLevel === 'number') this.ambientLevel = Math.max(0, Math.min(1, saved.ambientLevel));
      if (typeof saved.track === 'string' && Object.hasOwn(MUSIC_TRACKS, saved.track)) this.track = saved.track;
      if (typeof saved.autoPlay === 'boolean') this.autoPlay = saved.autoPlay;
    } catch { /* ignore */ }
  }

  #saveState() {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({
        volume: this.volume,
        ambientLevel: this.ambientLevel,
        track: this.track,
        autoPlay: this.autoPlay
      }));
    } catch { /* ignore */ }
  }

  #armFirstGesture() {
    if (!this.autoPlay) return;
    const audioControls = '#astravaSettingsDialog, #asSettingsNav, #fxGear, #asOpen, #asStudio, #navMusicPill, .anext-cmd-dialog';
    const wake = async (event) => {
      if (!this.autoPlay || this.enabled) {
        document.removeEventListener('click', wake, true);
        return;
      }
      if (!event.isTrusted || this.pending || event.target?.closest?.(audioControls)) return;
      if (navigator.userActivation?.isActive === false) return;
      if (await this.toggle(true, false)) document.removeEventListener('click', wake, true);
    };
    document.addEventListener('click', wake, { capture: true, passive: true });
  }

  #ensureContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.8;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    // Studio-grade dual-tap concert hall echo + soft dynamics compressor
    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.92;
    this.echoDelay = this.ctx.createDelay(1.2);
    this.echoDelay.delayTime.value = 0.34;
    const echoDelay2 = this.ctx.createDelay(1.2);
    echoDelay2.delayTime.value = 0.51;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.28;
    const damp = this.ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1750;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.42;

    this.musicBus.connect(this.master);
    this.musicBus.connect(this.echoDelay);
    this.echoDelay.connect(damp);
    damp.connect(echoDelay2);
    echoDelay2.connect(feedback);
    feedback.connect(this.echoDelay);
    damp.connect(wetGain);
    echoDelay2.connect(wetGain);
    wetGain.connect(this.master);

    if (typeof this.ctx.createDynamicsCompressor === 'function') {
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 18;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.012;
      comp.release.value = 0.22;
      this.master.connect(comp);
      comp.connect(this.analyser);
    } else {
      this.master.connect(this.analyser);
    }
    this.analyser.connect(this.ctx.destination);
  }

  /** Returns normalized [0..1] energy bands when ambient audio is running. */
  getBands() {
    if (!this.enabled || !this.analyser || !this.freqData || this.ctx?.state !== 'running') {
      return { bass: 0, mid: 0, high: 0 };
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const d = this.freqData;
    const avg = (a, b) => {
      let sum = 0;
      for (let i = a; i < b; i++) sum += d[i] || 0;
      return sum / (Math.max(1, b - a) * 255);
    };
    return { bass: avg(0, 5), mid: avg(5, 18), high: avg(18, 42) };
  }

  #createNoiseBuffer(type) {
    if (this.noiseBuffers.has(type)) return this.noiseBuffers.get(type);
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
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
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.07;
        b6 = w * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * w) / 1.02;
        data[i] = lastOut * 2.2;
      }
    }
    this.noiseBuffers.set(type, buffer);
    return buffer;
  }

  #stopLayers() {
    clearInterval(this.chimeTimer);
    clearInterval(this.thunderTimer);
    clearInterval(this.seqTimer);
    this.chimeTimer = 0;
    this.thunderTimer = 0;
    this.seqTimer = 0;
    this.noiseSource?.stop();
    this.lfo?.stop();
    this.layerGain?.disconnect();
    this.layerGain = null;
    this.noiseSource = null;
    this.lfo = null;
  }

  #playPadChord(notes, durationSec, track) {
    if (!this.ctx || !this.musicBus || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(1200, track.cutoff * 0.72), now);
    const padGain = this.ctx.createGain();
    const peak = track.strings ? 0.085 : 0.07;
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(peak, now + Math.min(track.strings ? 1.1 : 0.85, durationSec * 0.3));
    padGain.gain.setTargetAtTime(0.0001, now + durationSec * 0.72, 0.42);
    filter.connect(padGain);
    padGain.connect(this.musicBus);

    for (const freq of notes) {
      const osc = this.ctx.createOscillator();
      osc.type = track.subWave || 'sine';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      osc.detune.value = (Math.random() - 0.5) * 10;
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + durationSec + 0.65);
      if (track.strings) {
        const str = this.ctx.createOscillator();
        str.type = 'sawtooth';
        str.frequency.setValueAtTime(freq, now);
        str.detune.value = (Math.random() - 0.5) * 14;
        const sg = this.ctx.createGain();
        sg.gain.value = 0.22;
        str.connect(sg);
        sg.connect(filter);
        str.start(now);
        str.stop(now + durationSec + 0.65);
      }
    }
  }

  #playVoiceNote(freq, durationSec, track, gainLevel = 0.095, pan = 0) {
    if (!this.ctx || !this.musicBus || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = track.wave || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const hGain = this.ctx.createGain();
    hGain.gain.value = track.bell ? 0.34 : track.pluck ? 0.24 : 0.14;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.cutoff || 1500, now);
    if (track.pluck) filter.frequency.exponentialRampToValueAtTime(420, now + Math.min(0.9, durationSec));

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + (track.pluck ? 0.012 : 0.035));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);

    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.8, Math.min(0.8, pan));
      gain.connect(panner);
      panner.connect(this.musicBus);
    } else {
      gain.connect(this.musicBus);
    }

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + durationSec + 0.08);
    harmonic.stop(now + durationSec + 0.08);
  }

  #startLayers() {
    if (!this.ctx || !this.enabled || document.hidden) return;
    this.#stopLayers();
    const profile = WORLD_PROFILES[this.world] || WORLD_PROFILES.midnight;
    const track = MUSIC_TRACKS[this.track] || MUSIC_TRACKS.nocturne;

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
    bedGain.gain.value = 0.35 * this.ambientLevel;

    src.connect(filter);
    filter.connect(bedGain);
    bedGain.connect(this.master);

    src.start();
    lfo.start();
    this.noiseSource = src;
    this.layerGain = bedGain;
    this.lfo = lfo;

    // Musical step sequencer (plays warm chord pads + lyrical lead melody)
    const stepMs = Math.round((60 / track.bpm) * 500); // eighth/quarter-feel groove
    const triggerStep = () => {
      if (!this.enabled || document.hidden || this.ctx?.state !== 'running') return;
      const step = this.stepIndex++;
      const activeChord = track.chords[Math.floor(step / 4) % track.chords.length];
      if (step % 4 === 0) {
        this.#playPadChord(activeChord, (stepMs * 4) / 1000, track);
        // Gentle root bass note on downbeat
        this.#playVoiceNote(activeChord[0] * 0.5, (stepMs * 2.2) / 1000, track, 0.065, -0.1);
        this.chordIndex++;
      } else if (track.arp && activeChord) {
        // Delicate harp/piano arpeggio weaving beneath the lead voice
        const arpNote = activeChord[step % activeChord.length] * 2;
        this.#playVoiceNote(arpNote, (stepMs * 1.45) / 1000, track, 0.036, (step % 2 ? -0.35 : 0.35));
      }
      // Subtle expressive rest probability so melody breathes organically
      if (step % 4 === 0 || Math.random() > 0.22) {
        const note = track.melody[step % track.melody.length];
        const pan = Math.sin(step * 0.7) * 0.42;
        this.#playVoiceNote(note, (stepMs * 2.4) / 1000, track, 0.092, pan);
      }
    };
    triggerStep();
    this.seqTimer = setInterval(triggerStep, stepMs);

    this.chimeTimer = setInterval(() => {
      if (!this.enabled || document.hidden) return;
      const note = profile.scale[Math.floor(Math.random() * profile.scale.length)];
      this.playTone(note, 2.2, 0.045, (Math.random() - 0.5) * 0.65);
    }, profile.chimeInterval);

    if (profile.thunder) {
      this.thunderTimer = setInterval(() => {
        if (!this.enabled || document.hidden || Math.random() > 0.45) return;
        this.playTone(58, 3.2, 0.11, (Math.random() - 0.5) * 0.4, 'triangle');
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

  /** Tactile collector Foley cues (plays only when user audio is active & running). */
  playFoley(kind, intensity = 0.6) {
    if (!this.enabled || document.hidden || !this.ctx || !this.master || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const lvl = Math.max(0.15, Math.min(1, Number(intensity) || 0.6));

    if (kind === 'packTear') {
      const src = this.ctx.createBufferSource();
      src.buffer = this.#createNoiseBuffer('white');
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600 + lvl * 2400, now);
      bp.Q.value = 2.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 0.085);
      this.playTone(520 + lvl * 640, 0.09, 0.032, (lvl - 0.5) * 0.6, 'triangle');
    } else if (kind === 'packBurst') {
      const notes = lvl >= 0.9 ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [440.0, 554.37, 659.25, 880.0];
      notes.forEach((f, idx) => {
        setTimeout(() => {
          if (!this.enabled) return;
          this.playTone(f, 0.75, 0.052, (idx - 2) * 0.22, 'triangle');
        }, idx * 45);
      });
      if (lvl >= 0.9) this.playTone(110, 0.55, 0.08, 0, 'sine');
    } else if (kind === 'cardFlip') {
      this.playTone(lvl >= 0.9 ? 1046.5 : 783.99, 0.32, 0.045, 0.12, 'sine');
      this.playTone(lvl >= 0.9 ? 1567.98 : 1174.66, 0.24, 0.025, -0.12, 'triangle');
    } else if (kind === 'carouselTick') {
      this.playTone(880, 0.045, 0.024, 0, 'sine');
    }
  }

  async #resumeContext() {
    this.#ensureContext();
    if (!this.ctx) return false;
    if (this.ctx.state === 'running') return true;
    let timeout;
    try {
      // Autoplay restrictions can leave the browser's resume promise pending.
      await Promise.race([
        this.ctx.resume(),
        new Promise(resolve => { timeout = setTimeout(resolve, 2000); })
      ]);
      return this.ctx.state === 'running';
    } finally {
      clearTimeout(timeout);
    }
  }

  async toggle(forceState, userInitiated = true) {
    const next = typeof forceState === 'boolean' ? forceState : !this.enabled;
    if (this.pending && !userInitiated) return this.enabled;
    const requestId = ++this.#requestId;
    this.pending = next;
    if (next) {
      try {
        if (!await this.#resumeContext()) return this.enabled;
      } catch {
        return this.enabled;
      } finally {
        if (requestId === this.#requestId) this.pending = false;
      }
    }
    if (requestId !== this.#requestId || !this.ctx) return this.enabled;
    this.enabled = next;
    if (userInitiated) {
      this.autoPlay = next;
      this.#saveState();
    }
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

  setAmbientLevel(val) {
    this.ambientLevel = Math.max(0, Math.min(1, Number(val) || 0));
    this.#saveState();
    if (this.ctx && this.layerGain && this.enabled && !document.hidden) {
      this.layerGain.gain.setTargetAtTime(0.35 * this.ambientLevel, this.ctx.currentTime, 0.12);
    }
  }

  async setTrack(trackId) {
    const key = Object.hasOwn(MUSIC_TRACKS, trackId) ? trackId : 'nocturne';
    this.track = key;
    this.stepIndex = 0;
    this.chordIndex = 0;
    this.#saveState();
    if (!this.enabled) await this.toggle(true, true);
    else this.#startLayers();
    dispatchEvent(new Event('astrava-next-audio'));
  }

  getTracks() {
    return Object.values(MUSIC_TRACKS);
  }

  getTrack() {
    return MUSIC_TRACKS[this.track] || MUSIC_TRACKS.nocturne;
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
