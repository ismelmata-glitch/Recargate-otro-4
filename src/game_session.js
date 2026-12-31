// GameSession: una partida completa. Estado + reglas + temporizadores + bots.
import { GameState, Phase } from './game_state.js';
import { RulesEngine } from './rules_engine.js';
import { RuleSettings } from './rule_settings.js';
import { BotAI } from './bot_ai.js';
import { Rng } from './rng.js';

export const TURN_SECONDS = 10;
export const CHOICE_SECONDS = 10;

export class GameSession {
  constructor({ player_count = 2, rules = null, seed = null, bot_seats = null, names = null, auto_bot_on_timeout = false, teams = false, session_wins = null } = {}) {
    this.seed = (seed === null || seed === undefined) ? Rng.randomSeed() : seed;
    this.rules = rules ? rules.clone() : RuleSettings.classic();
    this.state = new GameState(player_count, this.seed);
    this.state.teams = !!teams;
    this.session_wins = Array.isArray(session_wins)
      ? Array.from({ length: player_count }, (_, i) => Math.max(0, Number(session_wins[i]) || 0))
      : Array.from({ length: player_count }, () => 0);
    this.state.session_wins = this.session_wins.slice();
    this.engine = new RulesEngine(this.rules);
    this.bot_rng = new Rng((this.seed ^ 0x9e3779b9) >>> 0);
    this.bot = new BotAI(this.bot_rng);
    this.bot_seats = bot_seats || Array.from({ length: player_count }, (_, i) => i !== 0);
    this.afk_seats = Array.from({ length: player_count }, () => false);
    this.auto_bot_on_timeout = !!auto_bot_on_timeout;
    this.names = names || Array.from({ length: player_count }, (_, i) => (i === 0 ? 'Tu' : `Bot ${i}`));

    this.paused = false;
    this.timer = -1;
    this.timer_total = CHOICE_SECONDS;
    this.match_timer = -1;
    this.match_timer_total = 0;
    this._match_timer_started = false;
    this.actor = -1;
    this.actor_kind = '';
    this.bot_delay = -1;
    this.uno_self = -1;
    this.uno_catch = -1;
    this.uno_catcher = -1;
    this._uno_ref = null;
  }

  is_bot(p) { return !!this.bot_seats[p]; }
  is_afk(p) { return !!this.afk_seats[p]; }

  /** Devuelve el control al humano cuando pulsa «Jugar» tras el relevo de la IA. */
  resume_human(seat) {
    if (seat < 0 || seat >= this.afk_seats.length) return [];
    if (!this.afk_seats[seat]) return [];
    this.afk_seats[seat] = false;
    this.set_bot(seat, false);
    return [{ type: 'bot_takeover', player: seat, active: false }];
  }

  /**
   * Un asiento pasa a manos de un bot, o vuelve a las de una persona, con la
   * partida ya empezada: ocurre cuando alguien se va o reaparece.
   *
   * Hay que rearmar el reloj en el acto si justo le tocaba a ese asiento. El
   * rearme normal solo mira si ha cambiado el turno, asi que sin esto la mesa
   * se quedaria esperando a quien ya no esta hasta agotar los 10 segundos del
   * turno, que desde fuera se ve como que el juego se ha colgado.
   *
   * Devuelve si hubo cambio, para no repetir trabajo en cada latido.
   */
  set_bot(seat, value) {
    const v = !!value;
    if (seat < 0 || seat >= this.bot_seats.length) return false;
    if (!!this.bot_seats[seat] === v) return false;
    this.bot_seats[seat] = v;
    if (this.actor === seat && !this.finished) {
      if (v) { this.bot_delay = this.bot.think_delay(); this.timer = -1; }
      else {
        const fallback = this.actor_kind === 'turn' ? TURN_SECONDS : CHOICE_SECONDS;
        this.timer = this.timer_total > 0 ? this.timer_total : fallback;
        this.bot_delay = -1;
      }
    }
    return true;
  }
  get phase() { return this.state.phase; }
  get finished() { return this.state.phase === Phase.GAME_OVER; }

  start_round() {
    if (!this._match_timer_started) {
      const mins = Number(this.rules && this.rules.match_time) || 0;
      this.match_timer = mins > 0 ? mins * 60 : -1;
      this.match_timer_total = mins > 0 ? mins * 60 : 0;
      this._match_timer_started = true;
    }
    this.state.session_wins = this.session_wins.slice();
    return this._emit(this.engine.start_round(this.state, this.rules));
  }

  /** Siguiente ronda conservando puntos (win_points 250/500). */
  next_round() {
    if (this.state.phase !== Phase.ROUND_OVER) return [];
    this.state.session_wins = this.session_wins.slice();
    return this._emit(this.engine.start_round(this.state, this.rules));
  }

  set_paused(v) { this.paused = !!v; }

  // ------------------------------------------------------------------ intenciones
  _human_blocked(player) {
    return player < 0 || player >= this.bot_seats.length || this.is_bot(player) || this.is_afk(player);
  }
  play_card(player, card_id) { return this._human_blocked(player) ? [] : this._emit(this.engine.play_card(this.state, player, card_id)); }
  jump_in(player, card_id) { return this._human_blocked(player) ? [] : this._emit(this.engine.jump_in(this.state, player, card_id)); }
  draw(player) { return this._human_blocked(player) ? [] : this._emit(this.engine.draw(this.state, player)); }
  pass_turn(player) { return this._human_blocked(player) ? [] : this._emit(this.engine.pass_turn(this.state, player)); }
  choose_color(player, color) { return this._human_blocked(player) ? [] : this._emit(this.engine.choose_color(this.state, player, color)); }
  choose_swap_target(player, t) { return this._human_blocked(player) ? [] : this._emit(this.engine.choose_swap_target(this.state, player, t)); }
  resolve_challenge(player, c) { return this._human_blocked(player) ? [] : this._emit(this.engine.resolve_challenge(this.state, player, c)); }
  call_uno(player) { return this._human_blocked(player) ? [] : this._emit(this.engine.call_uno(this.state, player)); }
  catch_uno(player, target) { return this._human_blocked(player) ? [] : this._emit(this.engine.catch_uno(this.state, player, target)); }

  // ------------------------------------------------------------------ reloj
  /** Avanza solo el reloj global de la partida mientras se reproducen animaciones. */
  tick_match_only(delta) {
    if (this.paused || this.finished || this.match_timer <= 0) return;
    const st = this.state;
    if (st.phase === Phase.LOBBY || st.phase === Phase.RULE_SELECTION) return;
    this.match_timer = Math.max(0.05, this.match_timer - delta);
  }

  tick(delta) {
    if (this.paused || this.finished) return [];
    const st = this.state;
    let ev = [];

    // Temporizador global de la partida: corre de forma continua hasta llegar a 0.
    if (this.match_timer >= 0 && st.phase !== Phase.LOBBY && st.phase !== Phase.RULE_SELECTION) {
      this.match_timer = Math.max(0, this.match_timer - delta);
      if (this.match_timer <= 0) {
        this.match_timer = 0;
        ev = ev.concat(this.engine.on_match_timeout(st));
        this._rearm();
        return ev;
      }
    }

    // La ventana de UNO corre en paralelo y no bloquea el turno.
    const w = st.uno_window;
    if (w) {
      if (this.uno_self >= 0) {
        this.uno_self -= delta;
        if (this.uno_self <= 0) { this.uno_self = -1; ev = ev.concat(this.engine.call_uno(st, w.player)); }
      }
      if (st.uno_window && this.uno_catch >= 0) {
        this.uno_catch -= delta;
        if (this.uno_catch <= 0) {
          this.uno_catch = -1;
          ev = ev.concat(this.engine.catch_uno(st, this.uno_catcher, w.player));
        }
      }
      if (st.uno_window) {
        st.uno_window.time_left -= delta;
        if (st.uno_window.time_left <= 0) ev = ev.concat(this.engine.expire_uno_window(st));
      }
    }

    if (this.bot_delay >= 0) {
      this.bot_delay -= delta;
      if (this.bot_delay <= 0) { this.bot_delay = -1; ev = ev.concat(this._bot_act()); }
    } else if (this.timer >= 0) {
      this.timer -= delta;
      if (this.timer <= 0) {
        this.timer = -1;
        const timedOutActor = this.actor;
        if (this.auto_bot_on_timeout && timedOutActor >= 0 && !this.is_bot(timedOutActor)) {
          this.afk_seats[timedOutActor] = true;
          this.set_bot(timedOutActor, true);
          ev.push({ type: 'bot_takeover', player: timedOutActor, active: true });
        } else {
          ev = ev.concat(st.phase === Phase.PLAYING
            ? this.engine.on_turn_timeout(st)
            : this.engine.on_choice_timeout(st));
        }
      }
    }

    this._rearm();
    return ev;
  }

  // ------------------------------------------------------------------ internos
  _emit(ev) { this._rearm(); return ev; }

  _bot_act() {
    const st = this.state, e = this.engine, p = this.actor;
    if (p < 0 || !this.is_bot(p)) return [];
    switch (this.actor_kind) {
      case 'turn': {
        const d = this.bot.decide_turn(e, st, p);
        if (d.action === 'play') {
          const out = e.play_card(st, p, d.card_id);
          // Anuncia UNO si se queda con una (puede olvidarlo).
          return out;
        }
        if (d.action === 'pass') return e.pass_turn(st, p);
        return e.draw(st, p);
      }
      case 'color': return e.choose_color(st, p, this.bot.choose_color(e, st, p));
      case 'swap': return e.choose_swap_target(st, p, this.bot.choose_swap_target(e, st, p));
      case 'challenge': {
        const d = this.bot.decide_challenge(e, st, p);
        if (d.action === 'stack') return e.play_card(st, p, d.card_id);
        return e.resolve_challenge(st, p, d.action === 'challenge');
      }
      default: return [];
    }
  }

  _rearm() {
    const st = this.state;
    if (st.phase === Phase.ROUND_OVER || st.phase === Phase.GAME_OVER) {
      this.timer = -1; this.bot_delay = -1; this.actor = -1; this.actor_kind = '';
      this.uno_self = -1; this.uno_catch = -1; this._uno_ref = null;
      return;
    }

    let actor = -1, kind = '', limit = CHOICE_SECONDS;
    switch (st.phase) {
      case Phase.PLAYING:
        actor = st.current; kind = 'turn'; limit = TURN_SECONDS; break;
      case Phase.CHOOSING_COLOR:
        actor = st.pending_roulette ? st.current : (st.resume ? st.resume.player : st.current);
        kind = 'color'; break;
      case Phase.CHOOSING_SWAP_TARGET:
        actor = st.resume ? st.resume.player : st.current; kind = 'swap'; break;
      case Phase.CHALLENGING:
        actor = st.challenge_data ? st.challenge_data.target : st.current; kind = 'challenge'; break;
      default:
        this.timer = -1; this.bot_delay = -1; return;
    }

    const changed = (actor !== this.actor || kind !== this.actor_kind);
    this.actor = actor; this.actor_kind = kind;
    if (changed || (this.timer < 0 && this.bot_delay < 0)) {
      if (this.is_bot(actor)) { this.bot_delay = this.bot.think_delay(); this.timer = -1; this.timer_total = limit; }
      else { this.timer = limit; this.timer_total = limit; this.bot_delay = -1; }
    }

    // Programa los bots alrededor de la ventana de UNO.
    const w = st.uno_window;
    if (w && this._uno_ref !== w) {
      this._uno_ref = w;
      this.uno_self = -1; this.uno_catch = -1; this.uno_catcher = -1;
      if (this.is_bot(w.player) && !this.bot.forgets_uno()) this.uno_self = this.bot.uno_delay();
      if (!this.is_bot(w.player)) {
        const rivals = st.active_players.filter((p) => p !== w.player && this.is_bot(p));
        if (rivals.length) {
          this.uno_catcher = rivals[this.bot_rng.randi(rivals.length)];
          this.uno_catch = this.bot.catch_delay();
        }
      }
    } else if (!w) {
      this._uno_ref = null; this.uno_self = -1; this.uno_catch = -1;
    }
  }
}
