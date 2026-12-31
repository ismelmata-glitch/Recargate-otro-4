// HUD: todo lo que va encima de la escena en HTML.
//
// Desde que la mano es 3D, aqui ya no hay cartas. Quedan los pines de avatar,
// que se proyectan desde el mundo cada vez que la camara se mueve, los avisos
// y los botones. Esta capa no decide nada: recibe lo que hay que mostrar.
const $ = (id) => document.getElementById(id);

// Caras de los asientos. La primera es la de quien juega, y los rivales van
// cogiendo las siguientes; el color del marco los separa de un vistazo.
const FACES = ['🙂', '🐸', '🐨', '🦊', '🐼', '🦁'];
const SKINS = ['', 'blue', 'olive', 'red', 'purple', 'amber'];

export class Hud {
  constructor(world, callbacks) {
    this.world = world;
    this.cb = callbacks;
    this.pins = [];
    this.me = 0;
    this.names = [];

    this.avatars_el = $('avatars');
    this._was_my_turn = false;
    this._last_timer = '';
    this._last_match_timer = '';
    this._last_match_urgent = false;
    this._last_banner = null;
    this._last_banner_turn = false;
    this._last_uno = null;
    this._last_pass = null;
    this._last_afk = null;
    this._last_deck_hint = null;
    this.toast_el = $('toast');
    this.burst_el = $('uno-burst');
    this.banner_el = $('banner');
    this.timer_el = $('timer-text');
    this.match_timer_el = $('match-timer');
    this.match_timer_text_el = $('match-timer-text');
    this.deck_hint = $('deck-hint');
    this.drop_hint = $('drop-hint');
    this.uno_btn = $('btn-uno');
    this.pass_btn = $('btn-pass');
    this.flash_el = $('world-flash');

    this.uno_btn.addEventListener('click', () => this.cb.on_uno?.());
    this.pass_btn.addEventListener('click', () => this.cb.on_pass?.());
    const resumeBtn = $('btn-resume-play');
    if (resumeBtn) resumeBtn.addEventListener('click', () => this.cb.on_resume_play?.());
    for (const seg of document.querySelectorAll('.wheel-seg')) {
      seg.addEventListener('click', () => this.cb.on_color?.(parseInt(seg.dataset.color, 10)));
    }
    $('btn-challenge').addEventListener('click', () => this.cb.on_challenge?.(true));
    $('btn-stack').addEventListener('click', () => this.cb.on_stack?.());
    $('btn-accept').addEventListener('click', () => this.cb.on_challenge?.(false));
  }

  // ------------------------------------------------------------- avatares
  set_players(names, seat_count, me = 0, faces = [], partner_seat = -1) {
    this.me = me;
    this.names = names.slice();
    this.avatars_el.innerHTML = '';
    this.avatars_el.classList.toggle('many-seats', seat_count >= 5);
    this.avatars_el.dataset.seats = String(seat_count);
    this.pins = [];
    for (let i = 0; i < seat_count; i++) {
      const pin = document.createElement('div');
      pin.className = 'avatar-pin';
      pin.classList.toggle('is-me', i === me);
      pin.classList.toggle('is-partner', i === partner_seat);
      const box = document.createElement('div');
      // El color depende de la silla vista desde aqui, no del indice: asi quien
      // juega lleva siempre el mismo marco aunque cambie de asiento en la sala.
      const rel = ((i - me) % seat_count + seat_count) % seat_count;
      box.className = 'avatar-box' + (SKINS[rel] ? ` ${SKINS[rel]}` : '');
      const face = document.createElement('div');
      face.className = 'face';
      face.textContent = faces[i] || FACES[rel] || '🙂';
      const count = document.createElement('div');
      count.className = 'count';
      count.textContent = '0';
      box.append(face, count);
      const tag = document.createElement('div');
      tag.className = 'name-tag';
      tag.textContent = names[i] || `Jugador ${i + 1}`;
      pin.append(box, tag);
      pin.addEventListener('click', () => {
        if (pin.classList.contains('pickable')) this.cb.on_avatar?.(i);
      });
      this.avatars_el.appendChild(pin);
      this.pins.push({
        pin, box, count, tag,
        _lx: -9999, _ly: -9999,
        _count: 0, _turn: false, _elim: false, _pickable: false, _afk: false, _deg: -1,
      });
    }
    this.layout_avatars();
  }

  /** Lleva cada pin al punto de pantalla que le toca en este encuadre. */
  layout_avatars() {
    for (let i = 0; i < this.pins.length; i++) {
      const p = this.pins[i];
      const s = this.world.seat_screen_position(i);
      const rx = Math.round(s.x);
      const ry = Math.round(s.y);
      if (Math.abs(rx - p._lx) >= 1 || Math.abs(ry - p._ly) >= 1) {
        p._lx = rx;
        p._ly = ry;
        p.pin.style.left = `${rx}px`;
        p.pin.style.top = `${ry}px`;
      }
    }
  }

  set_avatar(i, { count, turn, elim, pickable, afk, timer }) {
    const p = this.pins[i];
    if (!p) return;
    const cVal = Number(count) || 0;
    const tVal = !!turn;
    const eVal = !!elim;
    const pkVal = !!pickable;
    if (cVal !== p._count) {
      p._count = cVal;
      p.count.textContent = String(cVal);
    }
    if (tVal !== p._turn) {
      p._turn = tVal;
      p.box.classList.toggle('active-turn', tVal);
      p.pin.classList.toggle('turn', tVal);
    }
    if (eVal !== p._elim) {
      p._elim = eVal;
      p.pin.classList.toggle('elim', eVal);
    }
    if (pkVal !== p._pickable) {
      p._pickable = pkVal;
      p.pin.classList.toggle('pickable', pkVal);
    }
    const isPartner = p.pin.classList.contains('is-partner');
    if (this.world.set_seat_state) {
      this.world.set_seat_state(i, { turn: tVal, elim: eVal, partner: isPartner });
    }
    if (afk !== undefined) {
      const aVal = !!afk;
      if (aVal !== p._afk) {
        p._afk = aVal;
        p.pin.classList.toggle('afk', aVal);
      }
    }
    // Cuantiza a pasos de 2 grados para evitar repintar el aro conico 60 veces por segundo.
    const rawDeg = timer && timer.total > 0 && timer.left >= 0
      ? Math.max(0, Math.min(1, timer.left / timer.total)) * 360
      : 360;
    const deg = Math.round(rawDeg / 2) * 2;
    if (deg !== p._deg) {
      p._deg = deg;
      p.box.style.setProperty('--turn-deg', `${deg}deg`);
    }
  }

  /** Globo de texto sobre un avatar. */
  float(player, text) {
    const p = this.pins[player];
    if (!p) return;
    const b = document.createElement('div');
    b.className = 'speech-bubble';
    b.textContent = text;
    p.box.appendChild(b);
    setTimeout(() => b.remove(), 2200);
  }

  /** Sello rojo de «saltado» encima de quien pierde el turno. */
  stamp_skipped(player) {
    const p = this.pins[player];
    if (!p) return;
    const s = document.createElement('div');
    s.className = 'skipped-stamp';
    s.textContent = '⊘';
    p.box.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }

  // ------------------------------------------------------------- avisos
  set_banner(text, is_my_turn = false) {
    const nextText = text || '';
    const nextTurn = !!(nextText && is_my_turn);
    if (this._last_banner === nextText && this._last_banner_turn === nextTurn) return;
    this._last_banner = nextText;
    this._last_banner_turn = nextTurn;
    this.banner_el.classList.toggle('hidden', !nextText);
    this.banner_el.classList.toggle('my-turn', nextTurn);
    if (nextText) this.banner_el.textContent = nextText;
  }

  set_my_turn_cue(on) {
    const active = !!on;
    if (active && !this._was_my_turn) {
      this.burst('¡TU TURNO!');
      if (this.banner_el && !this.banner_el.classList.contains('hidden')) {
        this.banner_el.classList.remove('my-turn');
        void this.banner_el.offsetWidth;
        this.banner_el.classList.add('my-turn');
      }
    }
    this._was_my_turn = active;
  }

  set_timer(text) {
    const v = text || '';
    if (v === this._last_timer) return;
    this._last_timer = v;
    this.timer_el.textContent = v;
  }

  set_match_timer(left) {
    if (!this.match_timer_el || !this.match_timer_text_el) return;
    if (typeof left !== 'number' || !Number.isFinite(left) || left < 0) {
      if (this._last_match_timer !== '') {
        this._last_match_timer = '';
        this.match_timer_el.classList.add('hidden');
        this.match_timer_el.classList.remove('urgent');
        this._last_match_urgent = false;
      }
      return;
    }
    const totalSec = Math.max(0, Math.ceil(left));
    const m = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    const text = `${m}:${sec < 10 ? '0' : ''}${sec}`;
    const urgent = totalSec <= 30;
    if (text !== this._last_match_timer) {
      this._last_match_timer = text;
      this.match_timer_text_el.textContent = text;
      this.match_timer_el.classList.remove('hidden');
    }
    if (urgent !== this._last_match_urgent) {
      this._last_match_urgent = urgent;
      this.match_timer_el.classList.toggle('urgent', urgent);
    }
  }

  toast(text, ms = 1900) {
    this.toast_el.textContent = text;
    this.toast_el.classList.add('show');
    clearTimeout(this._toast_t);
    this._toast_t = setTimeout(() => this.toast_el.classList.remove('show'), ms);
  }

  /** El grito grande en mitad de la pantalla. */
  burst(text) {
    this.burst_el.textContent = text;
    this.burst_el.classList.remove('active');
    void this.burst_el.offsetWidth;          // reinicia la animacion
    this.burst_el.classList.add('active');
  }

  /** Destello al cambiar de escenario. */
  flash() {
    this.flash_el.style.opacity = '0.32';
    setTimeout(() => { this.flash_el.style.opacity = '0'; }, 160);
  }

  /** Mientras se arrastra una carta, se dice donde hay que soltarla. */
  set_drop_hint(show) {
    this.drop_hint.classList.toggle('hidden', !show);
    if (!show) return;
    // Justo encima del descarte, que es adonde hay que llevarla.
    const s = this.world.discard_screen_position();
    this.drop_hint.style.left = `${Math.round(s.x)}px`;
    this.drop_hint.style.top = `${Math.round(Math.max(96, s.y - 74))}px`;
  }

  set_deck_hint(show) {
    const on = !!show;
    if (on === this._last_deck_hint && !on) return;
    this._last_deck_hint = on;
    this.deck_hint.classList.toggle('hidden', !on);
    if (!on) return;
    const s = this.world.deck_screen_position();
    this.deck_hint.style.left = `${Math.round(s.x)}px`;
    this.deck_hint.style.top = `${Math.round(s.y + 54)}px`;
  }

  // ------------------------------------------------------------- botones
  set_uno(mode) {
    if (mode === this._last_uno) return;
    this._last_uno = mode;
    this.uno_btn.classList.toggle('hot', mode === 'hot');
    this.uno_btn.classList.toggle('catch', mode === 'catch');
  }

  set_pass(v) {
    const on = !!v;
    if (on === this._last_pass) return;
    this._last_pass = on;
    this.pass_btn.classList.toggle('hidden', !on);
  }

  set_afk_bar(show) {
    const on = !!show;
    if (on === this._last_afk) return;
    this._last_afk = on;
    const el = $('afk-bar');
    if (el) el.classList.toggle('hidden', !on);
  }

  // ------------------------------------------------------------- modales
  show_color_wheel(show, title = 'Elige un color') {
    $('color-pick').classList.toggle('open', !!show);
    if (show) $('pick-title').textContent = title;
  }

  show_dialog(show, opts = null) {
    $('dialog').classList.toggle('open', !!show);
    if (!show || !opts) return;
    if (typeof opts === 'string') {
      $('dialog-text').textContent = opts;
      return;
    }
    if (opts.title) $('dialog-title').textContent = opts.title;
    if (opts.text) $('dialog-text').textContent = opts.text;
    const stakes = $('dialog-stakes');
    if (stakes) stakes.textContent = opts.stakes || '';
    const badge = $('dialog-badge');
    if (badge) {
      if (opts.badge) {
        badge.textContent = opts.badge;
        badge.style.background = opts.badge_bg || '#334155';
        badge.style.color = opts.badge_fg || '#fff';
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }
    const stackBtn = $('btn-stack');
    if (stackBtn) {
      if (opts.stack_label) {
        stackBtn.textContent = opts.stack_label;
        stackBtn.classList.remove('hidden');
      } else {
        stackBtn.classList.add('hidden');
      }
    }
    const acceptBtn = $('btn-accept');
    if (acceptBtn) acceptBtn.textContent = opts.accept_label || 'Aceptar';
  }
}
