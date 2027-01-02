// AudioManager: sintesis procedural tactil en Web Audio API.
// Sin descargas externas: buffers de ruido cacheados una sola vez, compresor
// maestro, reverberacion de sala ligera y micro-variacion natural por carta.

export function clamp_volume_pct(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 75;
  return Math.max(0, Math.min(100, Math.round(n / 5) * 5));
}

export function color_chime_freq(colorIdx) {
  // Acorde pentatonico suave segun el color elegido (Rojo, Azul, Verde, Amarillo).
  const notes = [523.25, 587.33, 659.25, 783.99];
  const i = Number.isInteger(colorIdx) ? ((colorIdx % 4) + 4) % 4 : 0;
  return notes[i];
}

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.75;        // 0..1
    this.master = null;
    this.comp = null;
    this.dry = null;
    this.reverb = null;
    this.reverbGain = null;
    this._white = null;
    this._pink = null;
    this._last = new Map();
    this._baseGain = 0.44;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    // Compresor suave para evitar distorsion cuando coinciden combos y efectos.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.006;
    comp.release.value = 0.14;

    const master = ctx.createGain();
    master.gain.value = this.enabled ? this.volume * this._baseGain : 0;

    // Envio paralelo a una reverberacion corta de sala de madera.
    const dry = ctx.createGain();
    dry.gain.value = 1.0;

    const reverb = ctx.createConvolver();
    reverb.buffer = this._build_room_ir(ctx, 0.34, 2.9);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.18;

    dry.connect(comp);
    reverb.connect(reverbGain);
    reverbGain.connect(comp);
    comp.connect(master);
    master.connect(ctx.destination);

    this.comp = comp;
    this.master = master;
    this.dry = dry;
    this.reverb = reverb;
    this.reverbGain = reverbGain;

    this._build_noise_buffers(ctx);
  }

  _build_noise_buffers(ctx) {
    const len = Math.floor(ctx.sampleRate * 0.9);
    const white = ctx.createBuffer(1, len, ctx.sampleRate);
    const wd = white.getChannelData(0);
    for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;

    // Ruido rosa aproximado (filtro Paul Kellet simplificado) para cuerpos calidos.
    const pink = ctx.createBuffer(1, len, ctx.sampleRate);
    const pd = pink.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      pd[i] = (b0 + b1 + b2 + w * 0.18) * 1.45;
    }

    this._white = white;
    this._pink = pink;
  }

  _build_room_ir(ctx, dur = 0.34, decay = 2.9) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(2, len, sr);
    let seed = 13379;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 1073741824) - 1;
    };
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (sr * 0.004)));
        lp = lp * 0.62 + rand() * 0.38;
        d[i] = lp * env;
      }
    }
    return buf;
  }

  _apply_gain(ramp = 0.02) {
    if (!this.master || !this.ctx) return;
    const target = this.enabled ? this.volume * this._baseGain : 0;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(target, t, ramp);
  }

  set_enabled(v) {
    this.enabled = !!v;
    this._apply_gain(0.015);
  }

  set_volume(pct) {
    const clamped = clamp_volume_pct(pct);
    this.volume = clamped / 100;
    this._apply_gain(0.015);
    return clamped;
  }

  _ready(key, cooldownMs) {
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const prev = this._last.get(key) || 0;
    if (now - prev < cooldownMs) return false;
    this._last.set(key, now);
    return true;
  }

  _jitter(amount = 0.07) {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  _route(node, { wet = 0.25, pan = 0 } = {}) {
    if (!this.ctx || !this.dry) return;
    let out = node;
    if (pan && typeof this.ctx.createStereoPanner === 'function') {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
      node.connect(p);
      out = p;
    }
    out.connect(this.dry);
    if (wet > 0 && this.reverb) {
      const wg = this.ctx.createGain();
      wg.gain.value = wet;
      out.connect(wg);
      wg.connect(this.reverb);
    }
  }

  _tone({
    freq = 440, dur = 0.14, type = 'triangle', gain = 0.35,
    slideTo = 0, attack = 0.008, delay = 0, lp = 0, wet = 0.25, pan = 0,
  } = {}) {
    if (!this.ctx || !this.enabled || !this.dry) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(32, freq), t0);
    if (slideTo > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(32, slideTo), t0 + dur);
    }
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    let last = osc;
    if (lp > 0) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(lp, t0);
      f.Q.value = 0.9;
      osc.connect(f);
      last = f;
    }
    last.connect(g);
    this._route(g, { wet, pan });
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  _noise({
    dur = 0.1, gain = 0.4, delay = 0, pink = true,
    filter = 'bandpass', freq = 2200, freqTo = 0, q = 1.1,
    attack = 0.004, wet = 0.18, pan = 0,
  } = {}) {
    if (!this.ctx || !this.enabled || !this.dry) return;
    const buf = pink ? this._pink : this._white;
    if (!buf) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    // Offset aleatorio en el buffer cacheado para evitar repeticiones identicas.
    const maxOff = Math.max(0, buf.duration - dur - 0.04);
    const offset = Math.random() * maxOff;

    const f = this.ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(Math.max(60, freq), t0);
    if (freqTo > 0) f.frequency.exponentialRampToValueAtTime(Math.max(60, freqTo), t0 + dur);
    f.Q.value = q;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(f);
    f.connect(g);
    this._route(g, { wet, pan });
    src.start(t0, offset, dur + 0.02);
  }

  // ------------------------------------------------------- interfaz y mano
  /** Toque de boton: madera/marimba limpia, sin onda cuadrada agresiva. */
  click() {
    if (!this._ready('click', 28)) return;
    const j = this._jitter(0.04);
    this._tone({ freq: 560 * j, slideTo: 420 * j, dur: 0.055, type: 'triangle', gain: 0.24, lp: 2800, wet: 0.14 });
    this._noise({ dur: 0.022, gain: 0.14, pink: false, filter: 'bandpass', freq: 2400 * j, q: 2.2, attack: 0.002, wet: 0.08 });
  }

  /** Roce suave de cartulina al pasar el raton o deslizar el dedo sobre la mano. */
  card_hover() {
    if (!this._ready('hover', 42)) return;
    const j = this._jitter(0.11);
    this._noise({
      dur: 0.042, gain: 0.19, pink: true, filter: 'bandpass',
      freq: 2900 * j, freqTo: 4200 * j, q: 2.1, attack: 0.006, wet: 0.1,
    });
  }

  /** Pequeño chasquido de papel al levantar una carta para seleccionarla. */
  card_lift() {
    if (!this._ready('lift', 45)) return;
    const j = this._jitter(0.07);
    this._noise({
      dur: 0.06, gain: 0.28, pink: true, filter: 'bandpass',
      freq: 1900 * j, freqTo: 3600 * j, q: 1.5, attack: 0.005, wet: 0.14,
    });
    this._tone({ freq: 280 * j, slideTo: 410 * j, dur: 0.045, type: 'sine', gain: 0.08, wet: 0.08 });
  }

  /** Impulso suave de aire cuando la carta sale lanzada hacia el centro. */
  card_toss() {
    if (!this._ready('toss', 40)) return;
    const j = this._jitter(0.08);
    this._noise({
      dur: 0.09, gain: 0.22, pink: true, filter: 'bandpass',
      freq: 950 * j, freqTo: 2300 * j, q: 1.1, attack: 0.012, wet: 0.16,
    });
  }

  // ------------------------------------------------------- acciones de carta
  /** Reparto rapido en abanico con barrido estereo sutil. */
  deal(count = 7) {
    if (!this._ready('deal', 120)) return;
    const n = Math.max(3, Math.min(8, count));
    for (let i = 0; i < n; i++) {
      const d = i * 0.062;
      const pan = ((i / Math.max(1, n - 1)) - 0.5) * 0.65;
      const j = this._jitter(0.08);
      this._noise({
        dur: 0.065, gain: 0.32, delay: d, pink: true, filter: 'bandpass',
        freq: (2100 + i * 110) * j, freqTo: 1400 * j, q: 1.25, attack: 0.004, wet: 0.16, pan,
      });
      this._tone({
        freq: 170 * j, slideTo: 95, dur: 0.04, delay: d, type: 'triangle', gain: 0.12, lp: 650, wet: 0.1, pan,
      });
    }
  }

  /** Carta aterrizando sobre la mesa: golpe de cartulina + resonancia de madera. */
  card_hit(intensity = 1, pan = 0) {
    if (!this._ready('hit', 32)) return;
    const k = Math.max(0.6, Math.min(1.5, intensity));
    const j = this._jitter(0.07);
    // Chasquido seco de cartulina.
    this._noise({
      dur: 0.052, gain: 0.48 * k, pink: false, filter: 'bandpass',
      freq: 2600 * j, freqTo: 1100 * j, q: 1.1, attack: 0.002, wet: 0.22, pan,
    });
    // Micro-deslizamiento de friccion sobre la carta inferior.
    this._noise({
      dur: 0.075, gain: 0.24 * k, delay: 0.012, pink: true, filter: 'lowpass',
      freq: 1750 * j, freqTo: 650, q: 0.8, attack: 0.008, wet: 0.18, pan,
    });
    // Golpe hueco calido de la mesa.
    this._tone({
      freq: 185 * j, slideTo: 78 * j, dur: 0.085, type: 'triangle',
      gain: 0.34 * k, lp: 580, attack: 0.003, wet: 0.18, pan,
    });
  }

  /** Robo de carta desde el mazo, con subida sutil en robos multiples. */
  draw_card(comboIndex = 0) {
    if (!this._ready('draw', 36)) return;
    const step = Math.min(8, Math.max(0, comboIndex));
    const j = this._jitter(0.06);
    const pitch = Math.pow(1.045, step) * j;
    this._noise({
      dur: 0.078, gain: 0.34, pink: true, filter: 'bandpass',
      freq: 2800 * pitch, freqTo: 4100 * pitch, q: 1.45, attack: 0.006, wet: 0.14, pan: -0.22,
    });
    this._noise({
      dur: 0.032, gain: 0.16, delay: 0.025, pink: false, filter: 'highpass',
      freq: 2600 * pitch, q: 0.8, attack: 0.003, wet: 0.08, pan: -0.18,
    });
  }

  /** Barajado en riffle (rotaciones, cambios de mano y re-barajado). */
  shuffle() {
    if (!this._ready('shuffle', 180)) return;
    for (let i = 0; i < 9; i++) {
      const d = i * 0.032;
      const pan = (i % 2 === 0 ? -0.35 : 0.35);
      const j = this._jitter(0.09);
      this._noise({
        dur: 0.04, gain: 0.30, delay: d, pink: true, filter: 'bandpass',
        freq: (1700 + i * 160) * j, q: 1.6, attack: 0.003, wet: 0.16, pan,
      });
    }
    this._noise({
      dur: 0.11, gain: 0.28, delay: 0.31, pink: true, filter: 'lowpass',
      freq: 1900, freqTo: 700, attack: 0.015, wet: 0.22,
    });
  }

  /** Cascada de cartas para "Descarta todo". */
  discard_all(count = 3) {
    const n = Math.max(2, Math.min(7, count));
    for (let i = 0; i < n; i++) {
      const d = i * 0.055;
      const j = this._jitter(0.08);
      this._noise({
        dur: 0.05, gain: 0.34, delay: d, pink: false, filter: 'bandpass',
        freq: (2200 + i * 180) * j, q: 1.2, attack: 0.002, wet: 0.2, pan: (i % 2 ? 0.2 : -0.2),
      });
      this._tone({
        freq: (175 + i * 24) * j, slideTo: 85, dur: 0.065, delay: d,
        type: 'triangle', gain: 0.2, lp: 650, wet: 0.14,
      });
    }
  }

  // ------------------------------------------------------- cartas especiales
  /** Salto: golpe seco con doble tono descendente amigable. */
  skip() {
    if (!this._ready('skip', 90)) return;
    this._tone({ freq: 440, slideTo: 290, dur: 0.11, type: 'triangle', gain: 0.3, lp: 1600, wet: 0.24 });
    this._tone({ freq: 290, slideTo: 185, dur: 0.16, delay: 0.08, type: 'triangle', gain: 0.26, lp: 1200, wet: 0.28 });
    this._noise({ dur: 0.06, gain: 0.2, pink: true, filter: 'bandpass', freq: 1100, q: 2.0, wet: 0.15 });
  }

  /** Reversa: barrido suave ida y vuelta + inversion melodica. */
  reverse() {
    if (!this._ready('reverse', 90)) return;
    this._noise({
      dur: 0.22, gain: 0.28, pink: true, filter: 'bandpass',
      freq: 650, freqTo: 2600, q: 1.6, attack: 0.04, wet: 0.3,
    });
    this._tone({ freq: 392, slideTo: 587.33, dur: 0.11, type: 'sine', gain: 0.22, wet: 0.32 });
    this._tone({ freq: 587.33, slideTo: 392, dur: 0.13, delay: 0.09, type: 'triangle', gain: 0.2, lp: 1900, wet: 0.32 });
  }

  /** Cambio de color: campanita cristalina afinada segun el color elegido. */
  color_change(colorIdx = 0) {
    const f = color_chime_freq(colorIdx);
    this._tone({ freq: f, dur: 0.22, type: 'sine', gain: 0.26, wet: 0.4 });
    this._tone({ freq: f * 1.5, dur: 0.26, delay: 0.045, type: 'triangle', gain: 0.18, lp: 4200, wet: 0.45 });
  }

  /** Acumulacion de castigo (+2, +4, +6...): acorde de tension ascendente. */
  stack_up(amount = 2) {
    if (!this._ready('stack', 80)) return;
    const steps = Math.min(10, Math.floor((Number(amount) || 2) / 2));
    const base = 260 * Math.pow(1.06, steps);
    this._tone({ freq: base, dur: 0.16, type: 'triangle', gain: 0.24, lp: 1800, wet: 0.32 });
    this._tone({ freq: base * 1.25, dur: 0.18, delay: 0.04, type: 'triangle', gain: 0.22, lp: 2100, wet: 0.36 });
  }

  /** Golpe potente para cartas comodines de castigo (+4, +6, +10, ruleta). */
  explosion() {
    if (!this._ready('explosion', 120)) return;
    // Sub-grave controlado.
    this._tone({ freq: 118, slideTo: 38, dur: 0.38, type: 'sine', gain: 0.56, attack: 0.005, wet: 0.3 });
    this._tone({ freq: 210, slideTo: 65, dur: 0.24, type: 'triangle', gain: 0.28, lp: 700, attack: 0.004, wet: 0.25 });
    // Estallido filtrado calido.
    this._noise({
      dur: 0.42, gain: 0.62, pink: true, filter: 'lowpass',
      freq: 1450, freqTo: 240, q: 0.85, attack: 0.006, wet: 0.38,
    });
    // Dispersion ligera de cartas.
    this._noise({
      dur: 0.14, gain: 0.32, delay: 0.04, pink: false, filter: 'bandpass',
      freq: 2900, freqTo: 1200, q: 1.0, attack: 0.008, wet: 0.25,
    });
  }

  /** Jump-In: entrada rapida y energica fuera de turno. */
  jump_in() {
    this._noise({ dur: 0.09, gain: 0.28, pink: true, filter: 'bandpass', freq: 1500, freqTo: 3600, q: 1.5, wet: 0.22 });
    this._tone({ freq: 523.25, dur: 0.1, type: 'triangle', gain: 0.28, lp: 3200, wet: 0.28 });
    this._tone({ freq: 783.99, dur: 0.16, delay: 0.055, type: 'sine', gain: 0.28, wet: 0.38 });
  }

  /** Ruleta de color: tics acelerados que se detienen con un brillo. */
  roulette() {
    for (let i = 0; i < 6; i++) {
      const d = i * (0.04 + i * 0.008);
      this._tone({ freq: 520 + i * 48, dur: 0.032, delay: d, type: 'triangle', gain: 0.16, lp: 2400, wet: 0.15 });
    }
    this._tone({ freq: 880, dur: 0.22, delay: 0.36, type: 'sine', gain: 0.24, wet: 0.42 });
  }

  // ------------------------------------------------------- avisos y eventos
  /** Error o jugada invalida: doble toque sordo de madera, agradable al oido. */
  block() {
    if (!this._ready('block', 100)) return;
    this._tone({ freq: 195, slideTo: 135, dur: 0.075, type: 'triangle', gain: 0.28, lp: 780, wet: 0.14 });
    this._tone({ freq: 155, slideTo: 112, dur: 0.1, delay: 0.075, type: 'triangle', gain: 0.26, lp: 650, wet: 0.16 });
  }

  /** ¡UNO!: triada celebratoria calida y brillante (sin onda cuadrada). */
  uno() {
    if (!this._ready('uno', 150)) return;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, i) => {
      const d = i * 0.068;
      this._tone({ freq: f, dur: 0.24, delay: d, type: 'triangle', gain: 0.28, lp: 3800, wet: 0.38 });
      this._tone({ freq: f * 2, dur: 0.18, delay: d, type: 'sine', gain: 0.09, wet: 0.46 });
    });
  }

  /** Pillado / olvido decir UNO: dos notas jocosas descendentes. */
  uno_caught() {
    if (!this._ready('caught', 120)) return;
    this._tone({ freq: 466.16, slideTo: 392, dur: 0.13, type: 'triangle', gain: 0.26, lp: 1800, wet: 0.25 });
    this._tone({ freq: 311.13, slideTo: 246.94, dur: 0.22, delay: 0.11, type: 'triangle', gain: 0.28, lp: 1300, wet: 0.3 });
  }

  /** Resolucion de desafio +4. */
  challenge(success) {
    if (success) {
      this._tone({ freq: 523.25, dur: 0.14, type: 'triangle', gain: 0.24, wet: 0.32 });
      this._tone({ freq: 659.25, dur: 0.18, delay: 0.07, type: 'sine', gain: 0.26, wet: 0.38 });
      this._tone({ freq: 1046.5, dur: 0.28, delay: 0.14, type: 'sine', gain: 0.22, wet: 0.45 });
    } else {
      this._tone({ freq: 240, slideTo: 180, dur: 0.16, type: 'triangle', gain: 0.26, lp: 950, wet: 0.24 });
      this._tone({ freq: 175, slideTo: 120, dur: 0.24, delay: 0.1, type: 'triangle', gain: 0.26, lp: 800, wet: 0.28 });
    }
  }

  /** Turno propio: ping suave y elegante de dos notas de marimba. */
  turn_mine() {
    if (!this._ready('turn', 280)) return;
    this._tone({ freq: 523.25, dur: 0.12, type: 'sine', gain: 0.14, wet: 0.36 });
    this._tone({ freq: 659.25, dur: 0.18, delay: 0.07, type: 'sine', gain: 0.15, wet: 0.42 });
  }

  /** Tiempo agotado: doble tic firme. */
  timeout() {
    if (!this._ready('timeout', 200)) return;
    this._tone({ freq: 620, dur: 0.06, type: 'triangle', gain: 0.2, lp: 2200, wet: 0.15 });
    this._tone({ freq: 480, dur: 0.09, delay: 0.09, type: 'triangle', gain: 0.22, lp: 1800, wet: 0.2 });
  }

  /** Jugador eliminado (No Mercy): caida grave con golpe de mesa. */
  eliminated() {
    if (!this._ready('elim', 160)) return;
    this._tone({ freq: 260, slideTo: 92, dur: 0.48, type: 'triangle', gain: 0.36, lp: 920, wet: 0.34 });
    this._tone({ freq: 130, slideTo: 54, dur: 0.46, delay: 0.03, type: 'sine', gain: 0.38, wet: 0.28 });
    this._noise({ dur: 0.26, gain: 0.28, pink: true, filter: 'lowpass', freq: 720, freqTo: 220, wet: 0.3 });
  }

  /** Fanfarria calida de victoria con brillo de campana. */
  victory() {
    if (!this._ready('victory', 400)) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const d = i * 0.115;
      this._tone({ freq: f, dur: 0.36, delay: d, type: 'triangle', gain: 0.28, lp: 3800, wet: 0.44 });
      this._tone({ freq: f * 2, dur: 0.28, delay: d + 0.01, type: 'sine', gain: 0.1, wet: 0.52 });
    });
    // Acorde final sostenido.
    this._tone({ freq: 523.25, dur: 0.62, delay: 0.46, type: 'sine', gain: 0.16, wet: 0.55 });
    this._tone({ freq: 659.25, dur: 0.62, delay: 0.46, type: 'sine', gain: 0.14, wet: 0.55 });
    this._tone({ freq: 783.99, dur: 0.62, delay: 0.46, type: 'sine', gain: 0.14, wet: 0.55 });
  }

  /** Cierre suave cuando gana un rival. */
  defeat() {
    if (!this._ready('defeat', 400)) return;
    const notes = [440, 392, 349.23, 293.66];
    notes.forEach((f, i) => {
      this._tone({ freq: f, dur: 0.32, delay: i * 0.13, type: 'triangle', gain: 0.22, lp: 1800, wet: 0.42 });
    });
  }

  /** Cambio de escenario: glissando de arpa/celesta suave. */
  scenario() {
    if (!this._ready('scenario', 200)) return;
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((f, i) => {
      this._tone({
        freq: f, slideTo: f * 1.015, dur: 0.26, delay: i * 0.052,
        type: 'sine', gain: 0.18, wet: 0.5, pan: (i - 2) * 0.18,
      });
    });
  }
}
