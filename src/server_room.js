// Sala contra un servidor dedicado (server/server.mjs), por WebSocket.
//
// Es la hermana de src/network_manager.js, que monta la sala sobre el canal
// `room` del artefacto de Claude. Las dos ofrecen a src/main.js exactamente la
// misma superficie, asi que el juego no sabe cual tiene delante.
//
// La diferencia esta en quien manda:
//
//   network_manager  el anfitrion es un navegador. No hace falta servidor, pero
//                    si cierra la pestana se acaba la partida, y las manos
//                    viajan cifradas una a una porque el canal lo oye todo el
//                    mundo.
//
//   server_room      manda el servidor. Nadie puede cerrar la partida sin
//                    querer, los asientos vacios los juegan bots, se puede
//                    volver tras una caida, y las manos no necesitan cifrado:
//                    cada jugador tiene su propio cable y por el solo se manda
//                    lo suyo.
//
// Aqui no se aplica ni una regla: `is_host` es siempre falso, asi que todo lo
// que hace el jugador sale como intencion y vuelve convertido en eventos. Lo
// unico que se guarda es un espejo para pintar.
import { RuleSettings } from './rule_settings.js';
import { MirrorSession } from './public_view.js';
import { Phase, can_team_mode } from './game_state.js';
import { DEFAULT_CARD_STYLE, get_card_style } from './card_styles/index.js';

const RECONNECT_MS = 60000;

function save_rejoin_token(code, name, token) {
  try {
    if (typeof localStorage !== 'undefined' && code && token) {
      localStorage.setItem(`uno3d_srv_rejoin_${code}`, JSON.stringify({ name, token }));
    }
  } catch (e) {}
}

function load_rejoin_token(code, name) {
  try {
    if (typeof localStorage === 'undefined' || !code) return '';
    const raw = localStorage.getItem(`uno3d_srv_rejoin_${code}`);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string') return '';
    if (!parsed.name || parsed.name.trim().toLowerCase() === String(name || '').trim().toLowerCase()) {
      return parsed.token;
    }
  } catch (e) {}
  return '';
}

function clear_rejoin_token(code) {
  try {
    if (typeof localStorage !== 'undefined' && code) localStorage.removeItem(`uno3d_srv_rejoin_${code}`);
  } catch (e) {}
}

/**
 * Admite lo que la gente escribe de verdad: `mi-servidor.com`, `localhost:9080`
 * o la direccion entera. Sin esquema se elige wss cuando la pagina va por https,
 * porque un navegador en https no abre un socket sin cifrar.
 */
export function server_url(text) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  if (/^wss?:\/\//i.test(raw)) return raw.replace(/\/+$/, '');
  if (/^https:\/\//i.test(raw)) return 'wss://' + raw.slice(8).replace(/\/+$/, '');
  if (/^http:\/\//i.test(raw)) return 'ws://' + raw.slice(7).replace(/\/+$/, '');
  const seguro = typeof location !== 'undefined' && location.protocol === 'https:';
  return (seguro ? 'wss://' : 'ws://') + raw.replace(/\/+$/, '');
}

/** Enlace para invitar: lleva el codigo y tambien a que servidor ir. */
export function server_invite_url(code, url) {
  const u = new URL(location.href);
  u.hash = '';
  u.searchParams.set('room', code);
  u.searchParams.set('servidor', url);
  return u.toString();
}

export class ServerRoom {
  constructor(cb) {
    this.cb = cb;
    this.ws = null;
    this.url = '';
    this.code = '';
    this.token = '';
    this.me_seat = -1;
    this.host_seat = 0;
    this.seats = [];
    this.rules = RuleSettings.classic();
    this.card_style = DEFAULT_CARD_STYLE;
    this.teams = false;
    this.pair_humans = true;
    this.wins = [];
    this.started = false;
    this.mirror = null;
    this.seq = 0;
    this.name = '';
    this.closing = false;
    this.retry = null;
    this._resync_pending = false;
  }

  /** El servidor manda: aqui nunca se resuelve una jugada. */
  get is_host() { return false; }

  /** Quien creo la sala manda en el vestibulo: elige reglas y da la salida. */
  get is_leader() { return this.me_seat >= 0 && this.me_seat === this.host_seat; }

  // ------------------------------------------------------------- conexion
  _connect(url) {
    return new Promise((resolve) => {
      let ws;
      try { ws = new WebSocket(url); } catch (e) { resolve(null); return; }
      const fin = (v) => { ws.onopen = ws.onerror = ws.onclose = null; resolve(v); };
      ws.onopen = () => fin(ws);
      ws.onerror = () => fin(null);
      ws.onclose = () => fin(null);
      setTimeout(() => { if (ws.readyState === 0) { try { ws.close(); } catch (e) {} fin(null); } }, 8000);
    });
  }

  _avisar(texto) { (this.cb.on_info || this.cb.on_error)(texto); }

  /**
   * Llama a la puerta por HTTP antes de insistir con el socket.
   *
   * Los alojamientos gratuitos duermen el servicio cuando nadie lo usa y tardan
   * cerca de medio minuto en levantarlo. Sin esto, el primero en entrar ve
   * «no se pudo conectar» y da por roto algo que solo estaba dormido.
   *
   * Devuelve si contesto. Un servidor apagado o una direccion equivocada
   * agotan la espera igual, pero entonces el aviso ya dice otra cosa.
   */
  async _despertar(url) {
    const salud = url.replace(/^ws/, 'http') + '/salud';
    const fin = Date.now() + 75000;
    let avisado = false;
    while (Date.now() < fin) {
      try {
        const r = await fetch(salud, { cache: 'no-store' });
        if (r.ok) return true;
      } catch (e) { /* dormido, o no hay nadie: se reintenta */ }
      if (!avisado) {
        avisado = true;
        this._avisar('Despertando el servidor… en los planes gratuitos esto tarda hasta medio minuto.');
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
    return false;
  }

  async _open(url_text) {
    const url = server_url(url_text);
    if (!url) { this.cb.on_error('Escribe la dirección del servidor.'); return false; }
    this.url = url;
    let ws = await this._connect(url);
    if (!ws && await this._despertar(url)) ws = await this._connect(url);
    if (!ws) {
      this.cb.on_error(`No se pudo conectar con ${url}. Comprueba que el servidor esté encendido y que la dirección sea correcta.`);
      return false;
    }
    this.ws = ws;
    if (this.retry) { clearTimeout(this.retry); this.retry = null; }
    ws.onmessage = (e) => {
      let m = null;
      try { m = JSON.parse(e.data); } catch (err) { return; }
      if (m && typeof m.method === 'string') this._on(m.method, m.payload || {});
    };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
    ws.onclose = () => { if (this.ws === ws) this._dropped(); };
    return true;
  }

  _send(method, payload = {}) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify({ method, payload }));
      return true;
    }
    return false;
  }

  /**
   * Se corto el cable. Mientras la partida siga, un bot juega por este asiento
   * y el servidor guarda el sitio un minuto: se reintenta en silencio y, si se
   * logra, se pide el estado entero y se sigue donde estabamos.
   */
  _dropped() {
    if (this.closing) return;
    this.ws = null;
    if (this.retry) { clearTimeout(this.retry); this.retry = null; }
    if (!this.token) { this.cb.on_error('Se perdió la conexión con el servidor.'); return; }
    this.cb.on_error('Se perdió la conexión. Reintentando…');
    let intentos = 0;
    const probar = async () => {
      this.retry = null;
      if (this.closing || this.ws) return;
      intentos++;
      if (intentos * 3000 > RECONNECT_MS) {
        this.cb.on_error('No se pudo volver a la sala: pasó demasiado tiempo.');
        return;
      }
      if (await this._open(this.url)) {
        this._send('rpc_request_reconnect', { code: this.code, token: this.token });
      } else {
        this.retry = setTimeout(probar, 3000);
      }
    };
    this.retry = setTimeout(probar, 1000);
  }

  // ------------------------------------------------------------- vestibulo
  async create(name, rules, card_style = DEFAULT_CARD_STYLE) {
    this.name = name;
    if (!await this._open(this.url_pedida)) return false;
    if (rules) this.rules = rules.clone();
    this.card_style = get_card_style(card_style).id;
    this._send('rpc_request_create_room', { name, card_style: this.card_style });
    return true;
  }

  async join(code, name) {
    this.name = name;
    if (!await this._open(this.url_pedida)) return false;
    this.code = String(code || '').toUpperCase();
    const token = load_rejoin_token(this.code, name);
    this._send('rpc_request_join_room', token ? { code: this.code, name, token } : { code: this.code, name });
    return true;
  }

  /** main.js elige el servidor antes de crear o entrar. */
  set_server(url_text) { this.url_pedida = url_text; }

  set_rules(rules) {
    this.rules = rules.clone();
    if (this.is_leader) this._send('rpc_request_set_rules', { rules: this.rules.to_dict() });
  }

  set_card_style(id) {
    if (!this.is_leader) return;
    this.card_style = get_card_style(id).id;
    this._send('rpc_request_set_card_style', { card_style: this.card_style });
  }

  set_teams(v) {
    if (!this.is_leader || this.started) return;
    this.teams = !!v;
    this._send('rpc_request_set_teams', { teams: this.teams });
  }

  set_pair_humans(v) {
    if (!this.is_leader || this.started) return;
    this.pair_humans = !!v;
    this._send('rpc_request_set_pair_humans', { pair_humans: this.pair_humans });
  }

  swap_seats(a, b) {
    if (!this.is_leader || this.started) return;
    this._send('rpc_request_swap_seats', { a, b });
  }

  start(player_count) {
    if (!this.is_leader || this.started) return null;
    this._send('rpc_request_start', { player_count });
    return null;
  }

  return_to_lobby() {
    if (!this.is_leader) return false;
    return this._send('rpc_request_return_lobby');
  }

  lobby_info() {
    return {
      code: this.code,
      is_host: false,
      is_leader: this.is_leader,
      leader_seat: this.host_seat,
      me_seat: this.me_seat,
      started: this.started,
      sealed: true,                 // cada jugador tiene su propio cable
      servidor: this.url,
      card_style: this.card_style,
      teams: this.teams,
      pair_humans: this.pair_humans,
      wins: this.wins,
      players: this.seats.map((s, i) => ({
        seat: i, name: s.name, bot: s.is_bot, connected: s.connected, you: i === this.me_seat,
      })),
    };
  }

  send_intent(kind, data = {}) {
    switch (kind) {
      case 'play':       return this._send('rpc_request_play_card', { card_id: data.card_id });
      case 'jump_in':    return this._send('rpc_request_jump_in', { card_id: data.card_id });
      case 'draw':       return this._send('rpc_request_draw');
      case 'pass':       return this._send('rpc_request_pass');
      case 'color':      return this._send('rpc_request_choose_color', { color: data.color });
      case 'swap':       return this._send('rpc_request_swap_target', { target: data.target });
      case 'challenge':  return this._send('rpc_request_challenge', { challenge: data.value });
      case 'call_uno':   return this._send('rpc_request_call_uno');
      case 'catch_uno':  return this._send('rpc_request_catch_uno', { target: data.target });
      case 'next_round': return this._send('rpc_request_next_round');
      case 'return_lobby': return this._send('rpc_request_return_lobby');
      case 'resume_play':  return this._send('rpc_request_resume_play');
      case 'resync':     return this._send('rpc_request_full_state');
      default: return undefined;
    }
  }

  /** Nunca se llama: solo el anfitrion publica, y aqui el anfitrion es el servidor. */
  broadcast() {}

  close() {
    this.closing = true;
    if (this.retry) clearTimeout(this.retry);
    clear_rejoin_token(this.code);
    this._send('rpc_request_leave');
    if (this.ws) { try { this.ws.close(); } catch (e) {} }
    this.ws = null;
  }

  // -------------------------------------------------------------- recepcion
  _on(method, p) {
    switch (method) {
      case 'rpc_room_token':        return this._token(p);
      case 'rpc_sync_lobby':        return this._lobby(p);
      case 'rpc_return_lobby':      return this._return_lobby(p);
      case 'rpc_sync_card_style':   return this._card_style(p);
      case 'rpc_sync_events':       return this._events(p);
      case 'rpc_sync_full_state':   return this._full(p);
      case 'rpc_sync_private_hand': return this._hand(p);
      case 'rpc_sync_error':        return this.cb.on_error(String(p.message || 'Error del servidor.'));
      default: return undefined;
    }
  }

  _card_style(p) {
    if (typeof p.card_style !== 'string') return;
    const next = get_card_style(p.card_style).id;
    if (next !== this.card_style) {
      this.card_style = next;
      this.cb.on_card_style?.(next);
    }
  }

  _token(p) {
    this.code = String(p.code || this.code);
    this.me_seat = p.seat | 0;
    this.token = String(p.token || '');
    save_rejoin_token(this.code, this.name, this.token);
    // Hay que repintar aqui. El servidor manda la lista de la sala antes que
    // este aviso, asi que cuando llego la lista todavia no habia codigo y el
    // vestibulo se quedo en el formulario de entrada. Con mas gente dentro
    // llegan mas listas y se arregla solo, pero quien abre la sala y espera
    // no veria nunca su propio codigo, que es justo lo que tiene que copiar.
    this.cb.on_lobby(this.lobby_info());
  }

  _lobby(p) {
    this.seats = Array.isArray(p.seats) ? p.seats : [];
    this.host_seat = p.host | 0;
    if (typeof p.teams === 'boolean') this.teams = p.teams;
    if (typeof p.pair_humans === 'boolean') this.pair_humans = p.pair_humans;
    if (Array.isArray(p.wins)) this.wins = p.wins;
    if (p.rules) this.rules = RuleSettings.from_dict(p.rules);
    if (typeof p.card_style === 'string') {
      const next = get_card_style(p.card_style).id;
      if (next !== this.card_style) {
        this.card_style = next;
        this.cb.on_card_style?.(next);
      }
    }
    const empezaba = this.started;
    this.started = !!p.started;
    // Sin asiento no hay espejo que montar: se sabria cuantas cartas tiene cada
    // cual, pero no cual de esas manos es la propia.
    if (this.started && !empezaba && this.me_seat >= 0) this._start_mirror();
    else this.cb.on_lobby(this.lobby_info());
  }

  _return_lobby(p) {
    if (Array.isArray(p.seats)) this.seats = p.seats;
    if (typeof p.host === 'number') this.host_seat = p.host | 0;
    if (typeof p.teams === 'boolean') this.teams = p.teams;
    if (typeof p.pair_humans === 'boolean') this.pair_humans = p.pair_humans;
    if (Array.isArray(p.wins)) this.wins = p.wins;
    if (p.rules) this.rules = RuleSettings.from_dict(p.rules);
    if (typeof p.card_style === 'string') {
      const next = get_card_style(p.card_style).id;
      if (next !== this.card_style) {
        this.card_style = next;
        this.cb.on_card_style?.(next);
      }
    }
    this.started = false;
    this.mirror = null;
    this.seq = 0;
    this._resync_pending = false;
    const info = this.lobby_info();
    if (this.cb.on_return_lobby) this.cb.on_return_lobby(info);
    else this.cb.on_lobby(info);
  }

  _start_mirror(pedir_estado = true) {
    const nombres = this.seats.map((s) => s.name);
    const n = nombres.length;
    this.mirror = new MirrorSession(n, this.rules, nombres, this.me_seat);
    this.mirror.state.teams = this.teams && can_team_mode(n);
    this.seq = 0;
    this._resync_pending = pedir_estado;
    this.cb.on_start({
      player_count: n,
      me: this.me_seat,
      names: nombres,
      rules: this.rules,
      card_style: this.card_style,
      teams: this.mirror.state.teams,
      session: this.mirror,
    });
    // Al volver de una caida el estado ya viene en el mismo aviso: pedirlo otra
    // vez desde aqui seria un ida y vuelta sin fin.
    if (pedir_estado) this.send_intent('resync');
  }

  _events(p) {
    if (!this.mirror) return;
    const seq = Number(p.seq_id);
    if (!Number.isInteger(seq)) return;
    if (seq <= this.seq) return;                       // repetido
    if (seq !== this.seq + 1) {
      if (!this._resync_pending) {
        this._resync_pending = true;
        this.send_intent('resync');
      }
      return;
    }
    this.seq = seq;
    this._resync_pending = false;
    if (Array.isArray(p.wins)) this.wins = p.wins;
    if (Array.isArray(p.hand)) this.mirror.set_my_hand(p.hand);
    if (Number.isInteger(p.partner_seat) && Array.isArray(p.partner_hand)) {
      this.mirror.set_partner_hand(p.partner_seat, p.partner_hand);
    }
    if (p.state) {
      this.mirror.apply_public(p.state);
      if (p.state.phase === Phase.ROUND_OVER || p.state.phase === Phase.GAME_OVER) {
        this.started = false;
      }
    }
    this.cb.on_events(Array.isArray(p.events) ? p.events : []);
  }

  _full(p) {
    if (typeof p.seat === 'number') this.me_seat = p.seat | 0;
    if (Array.isArray(p.wins)) this.wins = p.wins;
    if (p.rules) this.rules = RuleSettings.from_dict(p.rules);
    if (p.state && typeof p.state.teams === 'boolean') this.teams = p.state.teams;
    if (typeof p.card_style === 'string') {
      const next = get_card_style(p.card_style).id;
      if (next !== this.card_style) {
        this.card_style = next;
        this.cb.on_card_style?.(next);
      }
    }
    const over = p.state?.phase === Phase.ROUND_OVER || p.state?.phase === Phase.GAME_OVER;
    if (!this.mirror && Array.isArray(p.names)) {
      this.seats = p.names.map((name) => ({ name, is_bot: false, connected: true }));
      this.started = !over;
      this._start_mirror(false);
    } else if (over) {
      this.started = false;
    }
    if (!this.mirror) return;
    const incomingSeq = Number(p.seq_id) || 0;
    const incomingRound = Number(p.state?.round_number) || 0;
    const curRound = Number(this.mirror.state?.round_number) || 0;
    if (!this._resync_pending && incomingSeq > 0 && incomingRound === curRound && incomingSeq < this.seq) {
      return;
    }
    this.seq = incomingSeq;
    this._resync_pending = false;
    if (Array.isArray(p.hand)) this.mirror.set_my_hand(p.hand);
    if (Number.isInteger(p.partner_seat) && Array.isArray(p.partner_hand)) {
      this.mirror.set_partner_hand(p.partner_seat, p.partner_hand);
    }
    if (p.state) this.mirror.apply_public(p.state);
    this.cb.on_state(this.mirror);
  }

  _hand(p) {
    if (!this.mirror || !Array.isArray(p.hand)) return;
    this.mirror.set_my_hand(p.hand);
    if (Number.isInteger(p.partner_seat) && Array.isArray(p.partner_hand)) {
      this.mirror.set_partner_hand(p.partner_seat, p.partner_hand);
    }
    this.cb.on_state(this.mirror);
  }
}
