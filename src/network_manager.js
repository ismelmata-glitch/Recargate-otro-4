// Sala en linea.
//
// La seccion 10.1 pide un servidor dedicado y autoritativo. Dentro de un
// artefacto no hay donde alojarlo, asi que la autoridad la tiene un navegador:
// el anfitrion ejecuta el motor de reglas y los demas solo mandan intenciones.
// Todo lo demas de la seccion 10 se mantiene: nombres de RPC, `seq_id` por
// sala, manos privadas, codigos de 6 caracteres, reconexion y bots que cubren
// a quien se va. El servidor dedicado sigue en `server/server.mjs` para quien
// prefiera la arquitectura original (ver docs/decisions.md, D-12).
//
// Lo que llega por el canal es de otros: se valida siempre y nunca se usa como
// autoridad sobre el estado propio.

import { GameSession } from './game_session.js';
import { RulesEngine } from './rules_engine.js';
import { RuleSettings } from './rule_settings.js';
import { GameState, Phase, can_team_mode, team_of, partner_of } from './game_state.js';
import { CardData, CardColor, CardType } from './card_data.js';
import { open_room, new_room_code, parse_room_code, invite_url } from './net_room.js';
import { make_keys, seal, unseal, can_seal } from './secret_hand.js';
import { hidden_card, public_state, redact, restore, MirrorSession } from './public_view.js';
import { DEFAULT_CARD_STYLE, get_card_style } from './card_styles/index.js';
import { DEFAULT_MUSIC_TRACK, get_music_track } from './music_manager.js';

// Se reexportan para que quien ya los pedia aqui los siga encontrando.
export { redact, restore, MirrorSession } from './public_view.js';

export { new_room_code, parse_room_code, invite_url };

export const MAX_SEATS = 6;
const RECONNECT_MS = 60000;              // seccion 10.5
const EMPTY_ROOM_MS = 60000;
const LOBBY_WAIT_MS = 6000;
const PEER_GONE_GRACE_MS = 6000;
const HOST_GONE_GRACE_MS = 10000;

export class NetworkManager {
  /**
   * @param {object} cb  callbacks hacia la interfaz:
   *   on_lobby(info)    estado de la sala (lista, reglas, anfitrion, error)
   *   on_start(info)    empieza la partida: { player_count, me, names, rules }
   *   on_events(ev)     eventos ya ordenados para pintar
   *   on_state(state)   estado publico nuevo (espejo)
   *   on_error(texto)   mensaje para el jugador
   */
  constructor(cb) {
    this.cb = cb;
    this.transport = null;
    this.code = null;
    this.is_host = false;
    this.host_id = null;
    this.host_pub = null;
    this.keys = null;
    this.me_seat = -1;
    this.name = '';
    this.seq = 0;                        // ultimo seq aplicado (cliente)
    this.started = false;
    this.rules = RuleSettings.classic();
    this.card_style = DEFAULT_CARD_STYLE;
    this.music_track = DEFAULT_MUSIC_TRACK;
    this.teams = false;
    this.pair_humans = true;
    this.seat_count = 0;
    this.wins = new Map();               // key -> { key, label, wins }
    this._wins_cache = [];
    this._last_win_round = -1;
    this.seats = [];                     // anfitrion: [{id,name,bot,permanent_bot,connected,left_at}]
    this.peers = new Map();              // id -> {name, pub}
    this.session = null;                 // anfitrion: partida real
    this.mirror = null;                  // cliente: espejo del estado publico
    this.engine = new RulesEngine(this.rules);
    this.names = [];
    this._offs = [];
    this._timers = [];
    this._lobby_timer = null;
    this._closed = false;
    this._tx_chain = Promise.resolve();
    this._rx_chain = Promise.resolve();
    this._resync_pending = false;
    this._drop_timers = new Map();       // id -> timeout para caidas breves de presencia
    this._host_gone_timer = null;
    this._host_gone = false;
  }

  // --------------------------------------------------------------- apertura
  async create(name, rules, card_style = DEFAULT_CARD_STYLE, music_track = DEFAULT_MUSIC_TRACK) {
    this.rules = rules.clone();
    this.card_style = get_card_style(card_style).id;
    this.music_track = get_music_track(music_track).id;
    return this._open(new_room_code(), name, true);
  }

  async join(code, name) {
    return this._open(code, name, false);
  }

  async _open(code, name, host) {
    this.name = String(name || '').slice(0, 14) || 'Jugador';
    this.code = code;
    this.is_host = host;
    this.keys = await make_keys();
    const r = await open_room(code);
    if (r.error) { this.cb.on_error(r.error); return false; }
    this.transport = r.transport;
    this.host_id = host ? this.transport.id : null;
    this.host_pub = host ? (this.keys ? this.keys.pub : null) : null;

    this._offs.push(this.transport.on('hello', (d, from) => this._on_hello(d, from)));
    this._offs.push(this.transport.on('lobby', (d, from) => this._on_lobby(d, from)));
    this._offs.push(this.transport.on('intent', (d, from) => this._on_intent(d, from)));
    this._offs.push(this.transport.on('events', (d, from) => this._on_events(d, from)));
    this._offs.push(this.transport.on('full', (d, from) => this._on_full(d, from)));
    this._offs.push(this.transport.onPeers((list) => this._on_peers(list)));

    this.transport.presence({ name: this.name, pub: this.keys ? this.keys.pub : null });

    if (host) {
      this.seats = [{ id: this.transport.id, name: this.name, bot: false, permanent_bot: false, connected: true, left_at: 0 }];
      this.me_seat = 0;
      this._push_lobby();
      this._timers.push(setInterval(() => this._host_housekeeping(), 1000));
      this.cb.on_lobby(this.lobby_info());
    } else {
      this._say_hello();
      // Si nadie contesta, la sala no existe (o no hay nadie dentro).
      this._lobby_timer = setTimeout(() => {
        if (!this.host_id) {
          this.cb.on_error(`No hay ninguna sala ${code} abierta ahora mismo. Pide a quien la creó que mantenga su pestaña abierta.`);
        }
      }, LOBBY_WAIT_MS);
    }
    return true;
  }

  _say_hello() {
    this.transport.emit('hello', { id: this.transport.id, name: this.name, pub: this.keys ? this.keys.pub : null });
  }

  close() {
    if (this._closed) return;
    this._closed = true;
    if (this.transport) {
      this.transport.emit('intent', { to: this.host_id, kind: 'leave' });
      for (const off of this._offs) { try { off(); } catch (e) { /* ignora */ } }
      this.transport.leave();
    }
    for (const t of this._timers) clearInterval(t);
    for (const t of this._drop_timers.values()) clearTimeout(t);
    this._drop_timers.clear();
    if (this._host_gone_timer) { clearTimeout(this._host_gone_timer); this._host_gone_timer = null; }
    if (this._lobby_timer) clearTimeout(this._lobby_timer);
    this.transport = null;
  }

  // ------------------------------------------------------------- presencia
  _on_peers(list) {
    const here = new Set(list.map((p) => p.id));
    for (const p of list) {
      if (p.id && !p.you) this.peers.set(p.id, { name: p.name || 'Jugador', pub: p.pub || null });
    }
    // Quien ya no esta no cuenta: si no, al heredar la sala saldrian fantasmas.
    for (const id of [...this.peers.keys()]) if (!here.has(id)) this.peers.delete(id);
    if (!this.is_host) {
      // Si el anfitrion desaparece, el humano conectado con el id mas bajo
      // hereda el papel en el vestibulo; en partida damos margen antes de avisar
      // para que un tiron breve (p.ej. al cambiar de mapa) no rompa la sala.
      if (this.host_id && here.has(this.host_id)) {
        if (this._host_gone_timer) { clearTimeout(this._host_gone_timer); this._host_gone_timer = null; }
        this._host_gone = false;
      } else if (this.host_id && !here.has(this.host_id)) {
        this._maybe_inherit(here);
      }
      return;
    }
    let changed = false;
    for (const s of this.seats) {
      if (!s.id || s.permanent_bot) continue;
      const on = here.has(s.id);
      if (on) {
        const pending = this._drop_timers.get(s.id);
        if (pending) { clearTimeout(pending); this._drop_timers.delete(s.id); }
        if (!s.connected) {
          s.connected = true; s.left_at = 0; s.bot = false;
          changed = true;
        }
      } else if (s.connected) {
        if (this.started || this.session) {
          if (!this._drop_timers.has(s.id)) {
            const seatId = s.id;
            this._drop_timers.set(seatId, setTimeout(() => {
              this._drop_timers.delete(seatId);
              if (this._closed || !this.is_host || this.peers.has(seatId)) return;
              const target = this.seats.find((x) => x && x.id === seatId);
              if (!target || !target.connected) return;
              target.connected = false; target.left_at = Date.now(); target.bot = true;
              this._apply_bot_seats();
              this._push_lobby();
              if (this.started || this.session) this.send_full();
            }, PEER_GONE_GRACE_MS));
          }
        } else {
          s.connected = false; s.left_at = Date.now(); s.bot = true;
          changed = true;
        }
      }
    }
    if (changed) {
      this._apply_bot_seats();
      this._push_lobby();
      if (this.started || this.session) this.send_full();
    }
  }

  _maybe_inherit(here) {
    // Solo se hereda en el vestibulo: una partida empezada no se puede
    // reconstruir sin el estado privado del anfitrion.
    if (this.started) {
      if (!this._host_gone && !this._host_gone_timer) {
        this._host_gone_timer = setTimeout(() => {
          this._host_gone_timer = null;
          if (this._closed || this.is_host || !this.started) return;
          if (this.host_id && this.peers.has(this.host_id)) return;
          if (!this._host_gone) {
            this._host_gone = true;
            this.cb.on_error('Se fue quien creó la sala: la partida no puede seguir. Volved al menú y abrid otra.');
          }
        }, HOST_GONE_GRACE_MS);
      }
      return;
    }
    const humans = [...here].filter((id) => id !== this.host_id).sort();
    if (!humans.length || humans[0] !== this.transport.id) return;
    this.is_host = true;
    this.host_id = this.transport.id;
    this.host_pub = this.keys ? this.keys.pub : null;
    this.seats = [{ id: this.transport.id, name: this.name, bot: false, permanent_bot: false, connected: true, left_at: 0 }];
    for (const [id, p] of this.peers) {
      if (id !== this.transport.id && this.seats.length < MAX_SEATS) {
        this.seats.push({ id, name: p.name, bot: false, permanent_bot: false, connected: true, left_at: 0 });
      }
    }
    this.me_seat = 0;
    this._timers.push(setInterval(() => this._host_housekeeping(), 1000));
    this._push_lobby();
    this.cb.on_error('El anfitrión se fue: ahora la sala es tuya.');
  }

  _host_housekeeping() {
    if (!this.is_host) return;
    const now = Date.now();
    const humans = this.seats.filter((s) => s.connected && !s.permanent_bot).length;
    if (humans === 0) {
      this._empty_since = this._empty_since || now;
      if (now - this._empty_since > EMPTY_ROOM_MS) { this.close(); return; }
    } else this._empty_since = 0;
  }

  _apply_bot_seats() {
    if (!this.session) return;
    for (let i = 0; i < this.seats.length; i++) {
      this.session.set_bot(i, !!this.seats[i].permanent_bot || !!this.seats[i].bot || !this.seats[i].connected || this.session.is_afk(i));
    }
  }

  // --------------------------------------------------------------- vestibulo
  _on_hello(d, from) {
    const id = from || (d && typeof d.id === 'string' ? d.id : null);
    if (!id || id === this.transport.id) return;
    const cleanName = typeof d.name === 'string' ? d.name.slice(0, 14) : 'Jugador';
    this.peers.set(id, {
      name: cleanName,
      pub: typeof d.pub === 'string' ? d.pub : null,
    });
    if (!this.is_host) return;
    let seat = this.seats.find((s) => s.id === id);
    if (!seat) {
      const wantName = cleanName.trim().toLowerCase();
      seat = this.seats.find((s) => !s.permanent_bot && !s.connected && String(s.name || '').trim().toLowerCase() === wantName);
    }
    if (!seat) {
      // Asiento humano desconectado cuyo id quedo libre tras un relevo.
      seat = this.seats.find((s) => !s.id && !s.permanent_bot && !s.connected);
    }
    if (!seat) {
      if (this.started || this.session) { this._deny(id, 'La partida ya ha empezado.'); return; }
      if (this.seats.length >= MAX_SEATS) { this._deny(id, 'La sala está llena.'); return; }
      seat = { id, name: cleanName, bot: false, permanent_bot: false, connected: true, left_at: 0 };
      this.seats.push(seat);
    } else {
      seat.id = id;
      if (cleanName) seat.name = cleanName;
    }
    seat.connected = true; seat.bot = false; seat.left_at = 0;
    const idx = this.seats.indexOf(seat);
    let resumeEv = [];
    if (idx >= 0 && this.session?.is_afk(idx)) resumeEv = this.session.resume_human(idx);
    this._apply_bot_seats();
    this._push_lobby();
    if (this.started || this.session) {
      if (resumeEv.length) this.cb.on_events(resumeEv);
      else this.send_full();
    }
  }

  _deny(id, reason) {
    this.transport.emit('lobby', { code: this.code, denied: { id, reason }, host: this.transport.id });
  }

  _wins_list() {
    if (this.is_host) {
      return [...this.wins.values()].sort((a, b) => b.wins - a.wins);
    }
    return this._wins_cache;
  }

  _record_win(ev) {
    if (!this.is_host || !this.session || !Array.isArray(ev)) return;
    const g = ev.find((e) => e && e.type === 'game_over');
    if (!g) return;
    const st = this.session.state;
    if (this._last_win_round === st.round_number) return;
    this._last_win_round = st.round_number;
    let key, label;
    if (st.teams && can_team_mode(st.player_count)) {
      const wt = team_of(g.winner, st.player_count);
      const members = [];
      for (let i = 0; i < st.player_count; i++) if (team_of(i, st.player_count) === wt) members.push(i);
      const rawNames = members.map((i) => this.names[i] || `Jugador ${i + 1}`);
      key = 'team:' + rawNames.map((n) => n.trim().toLowerCase()).sort().join('+');
      label = rawNames.join(' + ');
    } else {
      const wname = this.names[g.winner] || `Jugador ${g.winner + 1}`;
      key = 'solo:' + wname.trim().toLowerCase();
      label = wname;
    }
    const prev = this.wins.get(key);
    this.wins.set(key, { key, label, wins: (prev ? prev.wins : 0) + 1 });
  }

  _push_lobby(to_lobby = false) {
    if (!this.is_host) return;
    this.transport.emit('lobby', {
      code: this.code,
      host: this.transport.id,
      host_pub: this.host_pub,
      started: this.started,
      to_lobby: !!to_lobby,
      rules: this.rules.to_dict(),
      card_style: this.card_style,
      music_track: this.music_track,
      teams: this.teams,
      pair_humans: this.pair_humans,
      seat_count: this.seat_count,
      wins: this._wins_list(),
      seats: this.seats.map((s) => ({ id: s.id, name: s.name, bot: s.bot, permanent_bot: !!s.permanent_bot, connected: s.connected })),
    });
    this.cb.on_lobby(this.lobby_info());
  }

  _on_lobby(d, from) {
    if (this.is_host || !d || typeof d !== 'object') return;
    if (d.denied && d.denied.id === this.transport.id) {
      this.cb.on_error(String(d.denied.reason || 'La sala no te admite.').slice(0, 120));
      return;
    }
    if (!Array.isArray(d.seats)) return;
    if (this._lobby_timer) { clearTimeout(this._lobby_timer); this._lobby_timer = null; }
    this.host_id = (typeof d.host === 'string' && d.host) || from;
    this.host_pub = typeof d.host_pub === 'string' ? d.host_pub : null;
    this.seats = d.seats.slice(0, MAX_SEATS).map((s) => ({
      id: typeof s.id === 'string' ? s.id : null,
      name: typeof s.name === 'string' ? s.name.slice(0, 14) : 'Jugador',
      bot: !!s.bot, permanent_bot: !!s.permanent_bot, connected: !!s.connected, left_at: 0,
    }));
    this.me_seat = this.seats.findIndex((s) => s.id === this.transport.id);
    if (typeof d.teams === 'boolean') this.teams = d.teams;
    if (typeof d.pair_humans === 'boolean') this.pair_humans = d.pair_humans;
    if (typeof d.seat_count === 'number') this.seat_count = d.seat_count | 0;
    if (Array.isArray(d.wins)) this._wins_cache = d.wins;
    if (d.rules) { try { this.rules = RuleSettings.from_dict(d.rules); this.engine = new RulesEngine(this.rules); } catch (e) { /* reglas raras */ } }
    if (typeof d.card_style === 'string') {
      const next = get_card_style(d.card_style).id;
      if (next !== this.card_style) {
        this.card_style = next;
        this.cb.on_card_style?.(next);
      }
    }
    if (typeof d.music_track === 'string') {
      const next = get_music_track(d.music_track).id;
      if (next !== this.music_track) {
        this.music_track = next;
        this.cb.on_music_track?.(next);
      }
    }
    const was = this.started;
    this.started = !!d.started;
    if (d.to_lobby && !this.started) {
      this.mirror = null;
      this.seq = 0;
      if (this.cb.on_return_lobby) this.cb.on_return_lobby(this.lobby_info());
      else this.cb.on_lobby(this.lobby_info());
      return;
    }
    this.cb.on_lobby(this.lobby_info());
    if (this.started && !was && this.me_seat >= 0) this._client_start();
  }

  /**
   * Quien manda en el vestibulo. Aqui coincide con quien aplica las reglas,
   * pero con un servidor dedicado son dos cosas distintas: manda el servidor y
   * el vestibulo lo lleva quien creo la sala. main.js pregunta por esto.
   */
  get is_leader() { return this.is_host; }

  lobby_info() {
    return {
      code: this.code,
      is_host: this.is_host,
      is_leader: this.is_host,
      leader_seat: 0,
      me_seat: this.me_seat,
      started: this.started,
      sealed: can_seal() && !!this.keys,
      card_style: this.card_style,
      music_track: this.music_track,
      rules: this.rules,
      teams: this.teams,
      pair_humans: this.pair_humans,
      seat_count: this.seat_count,
      wins: this._wins_list(),
      players: this.seats.map((s, i) => ({
        seat: i, name: s.name, bot: s.bot, connected: s.connected,
        you: s.id === (this.transport ? this.transport.id : null),
      })),
    };
  }

  set_rules(rules) {
    if (!this.is_host) return;
    this.rules = rules.clone();
    this.engine = new RulesEngine(this.rules);
    this._push_lobby();
  }

  set_card_style(id) {
    if (!this.is_host) return;
    this.card_style = get_card_style(id).id;
    this._push_lobby();
  }

  set_music_track(id) {
    if (!this.is_host) return;
    this.music_track = get_music_track(id).id;
    this._push_lobby();
  }

  set_teams(v) {
    if (!this.is_host || this.started) return;
    this.teams = !!v;
    this._push_lobby();
  }

  set_pair_humans(v) {
    if (!this.is_host || this.started) return;
    this.pair_humans = !!v;
    this._push_lobby();
  }

  set_seat_count(v) {
    if (!this.is_host || this.started) return;
    this.seat_count = Math.max(2, Math.min(MAX_SEATS, v | 0));
    this._push_lobby();
  }

  swap_seats(a, b) {
    if (!this.is_host || this.started) return;
    if (!Number.isInteger(a) || !Number.isInteger(b) || a === b) return;
    if (a < 0 || b < 0 || a >= this.seats.length || b >= this.seats.length) return;
    const tmp = this.seats[a];
    this.seats[a] = this.seats[b];
    this.seats[b] = tmp;
    this.me_seat = this.seats.findIndex((s) => s.id === (this.transport ? this.transport.id : null));
    this._push_lobby();
  }

  // --------------------------------------------------------------- arranque
  /** Solo el anfitrion. Completa con bots hasta `player_count`. */
  start(player_count) {
    if (!this.is_host || this.started) return null;
    const humans = this.seats.filter((s) => !s.permanent_bot);
    let n = Math.max(2, Math.min(MAX_SEATS, player_count || humans.length));
    if (this.teams) {
      n = (n === 6 || humans.length > 4) ? 6 : 4;
    }
    this.seat_count = n;
    const bot_names = ['Nina', 'Teo', 'Lia', 'Max', 'Sol'];
    let arranged;
    if (this.teams && this.pair_humans && humans.length === 2) {
      arranged = new Array(n).fill(null);
      arranged[0] = humans[0];
      arranged[n >> 1] = humans[1];
      let bi = 0;
      for (let i = 0; i < n; i++) {
        if (!arranged[i]) {
          arranged[i] = { id: null, name: bot_names[bi] || `Bot ${bi + 1}`, bot: true, permanent_bot: true, connected: false, left_at: 0 };
          bi++;
        }
      }
    } else {
      arranged = humans.slice(0, n);
      while (arranged.length < n) {
        arranged.push({ id: null, name: bot_names[arranged.length - 1] || `Bot ${arranged.length}`, bot: true, permanent_bot: true, connected: false, left_at: 0 });
      }
    }
    this.seats = arranged;
    this.me_seat = this.seats.findIndex((s) => s.id === (this.transport ? this.transport.id : null));
    this.names = this.seats.map((s) => s.name);
    const activeTeams = this.teams && can_team_mode(n);
    this._last_win_round = -1;
    this.session = new GameSession({
      player_count: n,
      rules: this.rules,
      names: this.names,
      bot_seats: this.seats.map((s) => !!s.bot || !s.connected),
      auto_bot_on_timeout: true,
      teams: activeTeams,
    });
    this.started = true;
    this.seq = 0;
    this._push_lobby();
    this.cb.on_start({
      player_count: n,
      me: this.me_seat,
      names: this.names,
      rules: this.rules,
      card_style: this.card_style,
      music_track: this.music_track,
      teams: activeTeams,
      session: this.session,
    });
    return this.session;
  }

  /** Solo el anfitrion: vuelve al vestibulo con el mismo codigo y sin bots previos. */
  return_to_lobby() {
    if (!this.is_host) return false;
    this.seats = this.seats.filter((s) => s.id && s.connected && !s.permanent_bot && !s.bot);
    if (!this.seats.length && this.transport) {
      this.seats = [{ id: this.transport.id, name: this.name, bot: false, permanent_bot: false, connected: true, left_at: 0 }];
    }
    this.me_seat = this.seats.findIndex((s) => s.id === (this.transport ? this.transport.id : null));
    this.names = this.seats.map((s) => s.name);
    this.session = null;
    this.started = false;
    this.seq = 0;
    this._last_win_round = -1;
    this._push_lobby(true);
    if (this.cb.on_return_lobby) this.cb.on_return_lobby(this.lobby_info());
    return true;
  }

  _client_start() {
    this.names = this.seats.map((s) => s.name);
    const n = this.seats.length;
    this.mirror = new MirrorSession(n, this.rules, this.names, this.me_seat);
    this.mirror.state.teams = this.teams && can_team_mode(n);
    this.seq = 0;
    this.cb.on_start({
      player_count: n,
      me: this.me_seat,
      names: this.names,
      rules: this.rules,
      card_style: this.card_style,
      music_track: this.music_track,
      teams: this.mirror.state.teams,
      session: this.mirror,
    });
    this.send_intent('resync');
  }

  // --------------------------------------------------------------- difusion
  /** Snapshots raw hand payloads synchronously so async sealing never sees future mutations. */
  _snapshot_hands() {
    const st = this.session.state;
    const teams = !!(st.teams && can_team_mode(this.seats.length));
    const snaps = [];
    for (let i = 0; i < this.seats.length; i++) {
      const s = this.seats[i];
      if (!s.id || !s.connected) continue;
      const pub = (this.peers.get(s.id) || {}).pub || null;
      const hand = st.hands[i].map((c) => c.to_dict());
      let payload = hand;
      if (teams) {
        const ps = partner_of(i, this.seats.length);
        if (ps >= 0) {
          payload = { hand, partner_seat: ps, partner_hand: st.hands[ps].map((c) => c.to_dict()) };
        }
      }
      snaps.push({ id: s.id, pub, payload });
    }
    return snaps;
  }

  _snapshot_per_seat(by_seat) {
    const snaps = [];
    for (const [seat, payload] of Object.entries(by_seat)) {
      const s = this.seats[Number(seat)];
      if (!s || !s.id || !s.connected) continue;
      const pub = (this.peers.get(s.id) || {}).pub || null;
      snaps.push({ id: s.id, pub, payload });
    }
    return snaps;
  }

  /** Anfitrion: publica un lote de eventos ya aplicados a su estado. */
  broadcast(ev) {
    if (!this.is_host || !this.session || !this.transport) return Promise.resolve();
    this._record_win(ev);
    this.seq += 1;
    const seq = this.seq;
    const { pub, secrets } = redact(ev);
    const state = public_state(this.session);
    const wins = this._wins_list().slice();
    const host_pub = this.host_pub;
    const secretSnaps = this._snapshot_per_seat(secrets);
    const handSnaps = this._snapshot_hands();
    const run = async () => {
      if (this._closed || !this.transport) return;
      this.transport.emit('events', {
        seq,
        ev: pub,
        secrets: await this._seal_snaps(secretSnaps),
        hands: await this._seal_snaps(handSnaps),
        state,
        wins,
        host_pub,
      });
    };
    this._tx_chain = this._tx_chain.then(run, run);
    return this._tx_chain;
  }

  /** Anfitrion: estado completo, para quien llega tarde o pierde un lote. */
  send_full() {
    if (!this.is_host || !this.session || !this.transport) return Promise.resolve();
    const seq = this.seq;
    const state = public_state(this.session);
    const wins = this._wins_list().slice();
    const host_pub = this.host_pub;
    const names = this.names.slice();
    const rules = this.rules.to_dict();
    const card_style = this.card_style;
    const music_track = this.music_track;
    const handSnaps = this._snapshot_hands();
    const run = async () => {
      if (this._closed || !this.transport) return;
      this.transport.emit('full', {
        seq,
        state,
        hands: await this._seal_snaps(handSnaps),
        wins,
        host_pub,
        names,
        rules,
        card_style,
        music_track,
      });
    };
    this._tx_chain = this._tx_chain.then(run, run);
    return this._tx_chain;
  }

  async _seal_snaps(snaps) {
    const out = {};
    for (const item of snaps) {
      out[item.id] = item.pub ? await seal(this.keys, item.pub, item.payload) : { plain: item.payload };
    }
    return out;
  }

  async _seal_hands() {
    return this._seal_snaps(this._snapshot_hands());
  }

  async _seal_per_seat(by_seat) {
    return this._seal_snaps(this._snapshot_per_seat(by_seat));
  }

  /** Estado sin mano ajena, sin mazo y sin semilla (seccion 10.3). */

  // -------------------------------------------------------------- recepcion
  _on_events(d, from) {
    const run = async () => {
      if (this._closed || this.is_host || !d || typeof d !== 'object') return;
      if (this.host_id && from && from !== this.host_id) return;      // solo el anfitrion
      if (!this.mirror) return;
      const seq = Number(d.seq);
      if (!Number.isInteger(seq)) return;
      if (seq <= this.seq) return;                                    // repetido
      if (seq !== this.seq + 1) {
        if (!this._resync_pending) {
          this._resync_pending = true;
          this.send_intent('resync');
        }
        return;
      }
      this.seq = seq;
      this._resync_pending = false;
      if (typeof d.host_pub === 'string') this.host_pub = d.host_pub;
      if (Array.isArray(d.wins)) this._wins_cache = d.wins;
      const mine = await this._open_mine(d.secrets);
      const ev = restore(Array.isArray(d.ev) ? d.ev : [], mine);
      await this._apply_hands(d.hands);
      this.mirror.apply_public(d.state);
      this.cb.on_events(ev);
    };
    this._rx_chain = this._rx_chain.then(run, run);
    return this._rx_chain;
  }

  _on_full(d, from) {
    const run = async () => {
      if (this._closed || this.is_host || !d || typeof d !== 'object') return;
      if (this.host_id && from && from !== this.host_id) return;
      if (!this.mirror) return;
      const incomingSeq = Number(d.seq) || 0;
      const incomingRound = Number(d.state?.round_number) || 0;
      const curRound = Number(this.mirror.state?.round_number) || 0;
      if (!this._resync_pending && incomingSeq > 0 && incomingRound === curRound && incomingSeq < this.seq) {
        return;                                                       // snapshot viejo
      }
      if (typeof d.host_pub === 'string') this.host_pub = d.host_pub;
      if (Array.isArray(d.wins)) this._wins_cache = d.wins;
      if (Array.isArray(d.names)) this.names = d.names.map((x) => String(x).slice(0, 14));
      if (typeof d.card_style === 'string') {
        const next = get_card_style(d.card_style).id;
        if (next !== this.card_style) {
          this.card_style = next;
          this.cb.on_card_style?.(next);
        }
      }
      if (typeof d.music_track === 'string') {
        const next = get_music_track(d.music_track).id;
        if (next !== this.music_track) {
          this.music_track = next;
          this.cb.on_music_track?.(next);
        }
      }
      this.seq = incomingSeq;
      this._resync_pending = false;
      await this._apply_hands(d.hands);
      this.mirror.apply_public(d.state);
      this.cb.on_state(this.mirror);
    };
    this._rx_chain = this._rx_chain.then(run, run);
    return this._rx_chain;
  }

  async _open_mine(secrets) {
    if (!secrets || typeof secrets !== 'object') return null;
    const box = secrets[this.transport.id];
    if (!box) return null;
    if (Array.isArray(box.plain)) return box.plain;
    return await unseal(this.keys, this.host_pub, box);
  }

  async _apply_hands(hands) {
    if (!hands || typeof hands !== 'object' || !this.mirror) return;
    const box = hands[this.transport.id];
    if (!box) return;
    const val = box.plain !== undefined ? box.plain : await unseal(this.keys, this.host_pub, box);
    if (Array.isArray(val)) {
      this.mirror.set_my_hand(val);
    } else if (val && typeof val === 'object') {
      if (Array.isArray(val.hand)) this.mirror.set_my_hand(val.hand);
      if (Number.isInteger(val.partner_seat) && Array.isArray(val.partner_hand)) {
        this.mirror.set_partner_hand(val.partner_seat, val.partner_hand);
      }
    }
  }

  // ------------------------------------------------------------ intenciones
  send_intent(kind, data = {}) {
    if (!this.transport) return;
    if (this.is_host) return;                                   // el anfitrion actua directo
    this.transport.emit('intent', { to: this.host_id, from: this.transport.id, kind, ...data });
  }

  _on_intent(d, from) {
    if (!this.is_host || !this.session && !this.seats.length) return;
    if (!d || typeof d !== 'object') return;
    if (d.to && d.to !== this.transport.id) return;
    const id = from || (typeof d.from === 'string' ? d.from : null);
    const seat = this.seats.findIndex((s) => s.id === id && s.connected);
    if (d.kind === 'leave') {
      const s = this.seats.find((x) => x.id === id);
      if (s) {
        const pending = this._drop_timers.get(id);
        if (pending) { clearTimeout(pending); this._drop_timers.delete(id); }
        s.connected = false;
        s.bot = true;
        s.left_at = Date.now();
        this._apply_bot_seats();
        this._push_lobby();
        if (this.started || this.session) this.send_full();
      }
      return;
    }
    if (seat < 0) return;
    if (d.kind === 'resync') { this.send_full(); return; }
    if (!this.started || !this.session) return;
    // La ronda siguiente la lanza quien creo la sala, nadie mas.
    if (d.kind === 'next_round' && seat !== 0) return;
    const s = this.session;
    let ev = null;
    switch (d.kind) {
      case 'play':      ev = s.play_card(seat, String(d.card_id || '')); break;
      case 'jump_in':   ev = s.jump_in(seat, String(d.card_id || '')); break;
      case 'draw':      ev = s.draw(seat); break;
      case 'color':     ev = s.choose_color(seat, Number(d.color)); break;
      case 'swap':      ev = s.choose_swap_target(seat, Number(d.target)); break;
      case 'challenge': ev = s.resolve_challenge(seat, !!d.value); break;
      case 'call_uno':  ev = s.call_uno(seat); break;
      case 'catch_uno': ev = s.catch_uno(seat, Number(d.target)); break;
      case 'resume_play': {
        const seatObj = this.seats[seat];
        if (!seatObj || seatObj.permanent_bot || !seatObj.connected) return;
        seatObj.bot = false;
        ev = s.resume_human(seat);
        this._apply_bot_seats();
        break;
      }
      case 'next_round': ev = s.next_round(); break;
      default: return;
    }
    // Invariante del anfitrion: todo lo que aplica pasa por on_events, que en
    // main.js lo pinta y lo publica con broadcast(). Nada se aplica aparte.
    if (ev && ev.length) this.cb.on_events(ev);
    else this.send_full();                                      // intencion invalida: resincroniza
  }
}

