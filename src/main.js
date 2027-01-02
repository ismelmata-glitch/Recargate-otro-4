// Punto de entrada: pantallas, bucle de juego y traduccion de eventos a vista.
import { GAME_TITLE, GAME_SUBTITLE } from './config.js';
import { CardData, CardColor, CardType, COLOR_LABELS } from './card_data.js';
import { SCENARIOS, DEFAULT_SCENARIO, get_scenario } from './scenarios/index.js';
import { CARD_STYLES, DEFAULT_CARD_STYLE, get_card_style, FACE_HEX, FACE_NAMES } from './card_styles/index.js';
import { RuleSettings, DeckType, RULE_LABELS, PRESET_NO_MERCY, PRESET_CLASSIC } from './rule_settings.js';
import { GameSession, TURN_SECONDS, CHOICE_SECONDS } from './game_session.js';
import { Phase, can_team_mode, team_of, partner_of } from './game_state.js';
import { World3D } from './world3d.js';
import { TOUCH_SCRUB_TOL, is_touch_drag_up } from './hand_layout.js';
import { Hud } from './hud.js';
import { AudioManager } from './audio_manager.js';
import { MusicManager, MUSIC_TRACKS, DEFAULT_MUSIC_TRACK, get_music_track } from './music_manager.js';
import { NetworkManager, parse_room_code, invite_url, MAX_SEATS } from './network_manager.js';
import { ServerRoom, server_url, server_invite_url } from './server_room.js';
import * as pwa from './pwa.js';

const $ = (id) => document.getElementById(id);
const LOCAL = 0;            // asiento por defecto en partida local

class Game {
  constructor() {
    let guardado = 'tierra';
    try {
      const g = localStorage.getItem('uno3d_escenario');
      if (g && g !== 'clasico') guardado = g;
    } catch (err) { /* sin memoria */ }
    let estilo = DEFAULT_CARD_STYLE;
    try { estilo = localStorage.getItem('uno3d_estilo_cartas') || DEFAULT_CARD_STYLE; } catch (err) { /* sin memoria */ }
    const initScenario = get_scenario(guardado).id;
    const initStyle = get_card_style(estilo).id;
    this.world = new World3D($('webgl-container'), { scenario: initScenario, cardStyle: initStyle });
    this.audio = new AudioManager();
    this.music = new MusicManager(this.audio);
    this.rules = RuleSettings.classic();
    this.session = null;
    this.queue = [];
    this.draining = false;
    this.bots = 1;
    this.me = LOCAL;          // asiento del jugador en la mesa (0 en local)
    this.online = null;       // NetworkManager cuando la partida es en linea
    this.rules_from = 'bots'; // de donde se abrio la pantalla de reglas
    this.scenario = DEFAULT_SCENARIO;
    this.local_card_style = DEFAULT_CARD_STYLE;
    this.card_style = DEFAULT_CARD_STYLE;
    this.local_music_track = DEFAULT_MUSIC_TRACK;
    this.music_track = DEFAULT_MUSIC_TRACK;
    this.seat_choice = 0;     // sillas elegidas por el anfitrion (0 = automatico)
    this.intent_lock_until = 0; // evita doble envio rapido en modo online
    this._fast_catchup = false;
    this._resuming_until = 0;
    this._drain_gen = 0;
    this._return_lobby_timer = null;
    this.show_fps = false;
    this.fps_frames = 0;
    this.fps_last = performance.now();
    this.last_t = performance.now();
    this._last_av_layout = 0;

    this.hud = new Hud(this.world, {
      on_uno: () => this.press_uno(),
      on_color: (c) => this.pick_color(c),
      on_challenge: (v) => this.order('challenge', { value: v }, () => this.session.resolve_challenge(this.me, v)),
      on_stack: () => this.stack_in_challenge(),
      on_resume_play: () => this.resume_play(),
      on_avatar: (i) => this.pick_avatar(i),
    });

    $('title-main').textContent = GAME_TITLE;
    $('subtitle-main').textContent = GAME_SUBTITLE;
    document.title = GAME_TITLE;

    this.bind_ui();
    this.build_rule_selector();
    const relayout = () => { this.world.resize(); this.hud.layout_avatars(); this.sync_hud(); };
    window.addEventListener('resize', relayout);
    window.addEventListener('orientationchange', () => {
      relayout();
      setTimeout(relayout, 180);
      setTimeout(relayout, 450);
    });
    if (typeof screen !== 'undefined' && screen.orientation && screen.orientation.addEventListener) {
      screen.orientation.addEventListener('change', () => {
        relayout();
        setTimeout(relayout, 180);
      });
    }
    this.bind_panels();
    // Orientacion guardada para movil: auto, vertical u horizontal.
    this.orientation = 'auto';
    try {
      const ori = localStorage.getItem('uno3d_orientacion');
      if (ori === 'portrait' || ori === 'landscape' || ori === 'auto') this.orientation = ori;
    } catch (err) { /* sin memoria */ }
    this.render_orientation();
    this.scenario = initScenario;
    this.local_card_style = initStyle;
    this.card_style = initStyle;
    let savedFps = false;
    try { savedFps = localStorage.getItem('uno3d_show_fps') === '1'; } catch (err) {}
    this.set_show_fps(savedFps, false);
    let savedCamDist = 135;
    try {
      const d = parseInt(localStorage.getItem('uno3d_cam_dist'), 10);
      if (Number.isFinite(d)) savedCamDist = d;
    } catch (err) {}
    this.set_camera_distance(savedCamDist, false);
    let savedHandSize = 100;
    try {
      const hs = parseInt(localStorage.getItem('uno3d_hand_size_pct_v2'), 10);
      if (Number.isFinite(hs)) savedHandSize = hs;
    } catch (err) {}
    this.set_hand_size(savedHandSize, false);
    let savedParallax = 10;
    try {
      const raw = localStorage.getItem('uno3d_parallax_strength');
      if (raw !== null) {
        const p = parseInt(raw, 10);
        if (Number.isFinite(p)) savedParallax = p;
      }
    } catch (err) {}
    this.set_parallax_strength(savedParallax, false);
    let savedVol = 75;
    try {
      const rv = localStorage.getItem('uno3d_volume');
      if (rv !== null) {
        const v = parseInt(rv, 10);
        if (Number.isFinite(v)) savedVol = v;
      }
      if (localStorage.getItem('uno3d_sound_enabled') === '0') {
        this.audio.set_enabled(false);
        this.sync_sound_ui();
      }
    } catch (err) {}
    this.set_volume(savedVol, false);
    this.init_music_ui();
    let savedTrack = DEFAULT_MUSIC_TRACK;
    let savedMusicVol = 35;
    try {
      const mt = localStorage.getItem('uno3d_music_track');
      if (mt) savedTrack = mt;
      const mv = localStorage.getItem('uno3d_music_vol');
      if (mv !== null) {
        const v = parseInt(mv, 10);
        if (Number.isFinite(v)) savedMusicVol = v;
      }
    } catch (err) {}
    this.local_music_track = get_music_track(savedTrack).id;
    this.music_track = this.local_music_track;
    this.set_music_volume(savedMusicVol, false);
    this.set_music_track(this.local_music_track, { from_remote: true, save: false });
    this.world_filter = 'all';
    this.card_style_filter = 'all';
    this.drop_visible = false;
    this.render_worlds();
    this.render_card_styles();
    const initWorldMeta = get_scenario(this.scenario);
    if ($('set-world-name')) $('set-world-name').textContent = `${initWorldMeta.name} ${initWorldMeta.icon}`;
    this.sync_card_style_ui();
    window.addEventListener('pointermove', (e) => this.on_pointer(e), { passive: true });
    // Fuera de la ventana la camara vuelve al centro: si no, se queda torcida.
    window.addEventListener('pointerleave', () => {
      this.world.set_pointer(0, 0);
      this.world.set_hover_enabled(false);
    });
    // Quien pide menos movimiento en su sistema no lleva parallax.
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.world.set_parallax(!quieto.matches);
    $('set-parallax').checked = !quieto.matches;
    quieto.addEventListener?.('change', (ev) => this.world.set_parallax(!ev.matches));
    this.bind_canvas();
    window.addEventListener('pointerdown', () => {
      this.audio.unlock();
      this.music.start();
    }, { once: false });
    // Al cerrar la pestana se avisa: asi la silla pasa a un bot al momento y
    // no hay que esperar a que el canal note la ausencia.
    window.addEventListener('pagehide', () => { if (this.online) this.online.close(); });
    requestAnimationFrame(() => this.loop());
  }

  // ------------------------------------------------------------------ pantallas
  show(id) {
    for (const s of ['menu', 'bots', 'rules', 'lobby', 'result']) $(s).classList.toggle('hidden', s !== id);
    $('hud').classList.toggle('hidden', id !== null);
    if (id === null) $('hud').classList.remove('hidden');
    // Cambiar de pantalla cierra lo que hubiera encima: si no, los ajustes se
    // quedaban tapando el menu al que acababan de llevarte.
    for (const m of ['settings', 'worlds', 'card-styles', 'color-pick', 'dialog']) $(m).classList.remove('open');
    if (id !== null) this.hud?.set_my_turn_cue(false);
  }

  bind_ui() {
    $('btn-single').addEventListener('click', () => { this.audio.unlock(); this.audio.click(); this.leave_room(); this.show('bots'); });
    $('btn-online').addEventListener('click', () => { this.audio.unlock(); this.audio.click(); this.show('lobby'); });
    $('bots-back').addEventListener('click', () => this.show('menu'));
    $('lobby-back').addEventListener('click', () => { this.leave_room(); this.show('menu'); });
    $('rules-back').addEventListener('click', () => this.show(this.rules_from || 'bots'));
    for (const b of document.querySelectorAll('[data-bots]')) {
      b.addEventListener('click', () => {
        this.bots = parseInt(b.dataset.bots, 10); this.audio.click();
        this.rules_from = 'bots'; this.show('rules');
      });
    }
    $('rules-start').addEventListener('click', () => {
      if (this.rules_from === 'lobby') {           // el anfitrion solo las guarda
        if (this.online) this.online.set_rules(this.rules);
        this.show('lobby');
      } else this.start_game();
    });
    $('btn-menu').addEventListener('click', () => { this.leave_room(); this.session = null; this.hud.set_match_timer(-1); this.show('menu'); });
    $('btn-tomenu').addEventListener('click', () => { this.leave_room(); this.session = null; this.hud.set_match_timer(-1); this.show('menu'); });
    $('btn-to-lobby').addEventListener('click', () => {
      this.audio.click();
      if (!this.online) { this.show('menu'); return; }
      if (this.online.is_leader) {
        const sent = this.online.return_to_lobby();
        if (!sent) {
          this.back_to_lobby(this.online.lobby_info());
          this.hud.toast('No hay conexión con la sala; regresando al vestíbulo.', 3000);
          return;
        }
        if (this._return_lobby_timer) clearTimeout(this._return_lobby_timer);
        this._return_lobby_timer = setTimeout(() => {
          this._return_lobby_timer = null;
          if (this.online && !$('result').classList.contains('hidden')) {
            this.back_to_lobby(this.online.lobby_info());
          }
        }, 1800);
      } else {
        // El invitado puede volver a la misma sala sin desconectarse mientras
        // quien la creo termina de mirar el resultado.
        this.back_to_lobby(this.online.lobby_info());
      }
    });
    $('btn-again').addEventListener('click', () => { this.leave_room(); this.start_game(); });
    $('btn-next').addEventListener('click', () => {
      $('result').classList.add('hidden');
      if (this.session?.is_afk?.(this.me)) this.resume_play();
      this.order('next_round', {}, () => this.session.next_round());
    });
    // Instalar: el boton solo aparece cuando el navegador lo ofrece de verdad.
    pwa.start();
    pwa.on_change((st) => $('btn-install').classList.toggle('hidden', !st.installable));
    $('btn-install').addEventListener('click', async () => {
      this.audio.click();
      const r = await pwa.install();
      if (r === 'instalada') $('btn-install').classList.add('hidden');
    });

    $('btn-sound').addEventListener('click', () => {
      this.audio.unlock();
      const on = !this.audio.enabled;
      this.audio.set_enabled(on);
      this.music.sync_gain();
      try { localStorage.setItem('uno3d_sound_enabled', on ? '1' : '0'); } catch (e) {}
      this.sync_sound_ui();
      if (on) { this.music.start(); this.audio.click(); }
    });
    $('lobby-mode-claude').addEventListener('click', () => { this.audio.click(); this.net_mode('claude'); });
    $('lobby-mode-server').addEventListener('click', () => { this.audio.click(); this.net_mode('servidor'); });
    $('lobby-server').addEventListener('keydown', (e) => { if (e.key === 'Enter') this.room_create(); });
    $('lobby-create').addEventListener('click', () => this.room_create());
    $('lobby-join').addEventListener('click', () => this.room_join());
    $('lobby-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') this.room_join(); });
    $('lobby-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') this.room_create(); });
    $('lobby-copy').addEventListener('click', () => this.copy_invite());
    $('lobby-rules').addEventListener('click', () => {
      this.rules_from = 'lobby';
      if (this.online?.rules) {
        this.rules = this.online.rules.clone();
        this.refresh_rules();
      }
      this.show('rules');
    });
    $('lobby-cards')?.addEventListener('click', () => { this.audio.click(); this.open_card_styles(); });
    $('bots-cards')?.addEventListener('click', () => { this.audio.click(); this.open_card_styles(); });
    $('lobby-start').addEventListener('click', () => this.room_start());
    $('lobby-teams')?.addEventListener('click', () => {
      if (!this.online || !this.online.is_leader) return;
      this.audio.click();
      this.online.set_teams(!this.online.lobby_info().teams);
    });
    $('lobby-pair')?.addEventListener('click', () => {
      if (!this.online || !this.online.is_leader) return;
      this.audio.click();
      this.online.set_pair_humans(!this.online.lobby_info().pair_humans);
    });
    for (const b of $('lobby-seats').children) {
      b.addEventListener('click', () => {
        if (b.disabled) return;
        this.seat_choice = parseInt(b.dataset.seats, 10);
        this.audio.click();
        if (this.online) {
          if (this.online.is_leader) this.online.set_seat_count?.(this.seat_choice);
          this.render_lobby(this.online.lobby_info());
        }
      });
    }
    const params = new URLSearchParams(location.search);
    // Un enlace con ?servidor= trae ya elegido el sitio: quien invita decide.
    const srv = params.get('servidor');
    // Donde esta corriendo esto decide que se ofrece por defecto:
    //
    //   dentro de Claude      el canal `room` existe: «aqui mismo».
    //   servido por el juego  la marca lo dice, y la direccion es esta misma.
    //   en cualquier otro     Vercel, Pages, el APK, Electron: ahi no hay canal
    //                         de Claude ni sala propia, asi que «mi servidor»
    //                         con la casilla vacia, a la espera de una direccion.
    //
    // Antes esto se adivinaba por el protocolo de la pagina, y en un alojamiento
    // de archivos acababa proponiendo como servidor a quien solo sirve archivos.
    const en_claude = !!(globalThis.claude && globalThis.claude.use);
    const propio = (typeof location !== 'undefined' && location.host && location.protocol.startsWith('http')) ? location.host : '';
    try {
      $('lobby-server').value = srv || localStorage.getItem('uno3d_servidor') || propio;
      this.modo_red = srv ? 'servidor'
        : (localStorage.getItem('uno3d_modo_red') || (en_claude ? 'claude' : 'servidor'));
    } catch (e) { this.modo_red = en_claude && !srv ? 'claude' : 'servidor'; }
    this.net_mode();
    const room = params.get('room');
    if (room) { $('lobby-code').value = room; this.show('lobby'); }
    // Accesos directos del icono instalado (manifest.webmanifest).
    else if (params.get('modo') === 'sala') this.show('lobby');
    else if (params.get('modo') === 'solo') this.show('bots');
    $('lobby-name').value = localStorage.getItem('uno3d_name') || '';
  }

  // ------------------------------------------------------------- selector reglas
  build_rule_selector() {
    const list = $('rules-list');
    const defs = [
      { key: 'deck_type', kind: 'seg', options: [['Clásico', DeckType.CLASSIC], ['No Mercy', DeckType.NO_MERCY]] },
      { key: 'stacking_enabled', kind: 'bool' },
      { key: 'mixed_stacking', kind: 'bool' },
      { key: 'seven_rule', kind: 'bool' },
      { key: 'zero_rule', kind: 'bool' },
      { key: 'mercy_enabled', kind: 'bool' },
      { key: 'mercy_limit', kind: 'step', min: 10, max: 40 },
      { key: 'draw_until_match', kind: 'bool' },
      { key: 'force_play_drawn', kind: 'bool' },
      { key: 'jump_in', kind: 'bool' },
      { key: 'challenge_wild4', kind: 'bool' },
      { key: 'uno_penalty_cards', kind: 'step', min: 0, max: 6 },
      { key: 'match_time', kind: 'match_time' },
      { key: 'win_points', kind: 'seg', options: [['Una ronda', 0], ['250', 250], ['500', 500]] },
    ];
    list.innerHTML = '';
    this.rule_rows = [];
    for (const d of defs) {
      const row = document.createElement('div');
      row.className = 'rule';
      const lab = document.createElement('label');
      lab.textContent = RULE_LABELS[d.key];
      row.appendChild(lab);
      let ctrl;
      if (d.kind === 'bool') {
        ctrl = document.createElement('div');
        ctrl.className = 'switch';
        ctrl.innerHTML = '<i></i>';
        ctrl.addEventListener('click', () => {
          if (this.rules.is_disabled(d.key)) return;
          this.rules[d.key] = !this.rules[d.key];
          if (d.key === 'stacking_enabled' && this.rules.stacking_enabled) {
            this.rules.mixed_stacking = true;
          }
          this.audio.click(); this.refresh_rules();
        });
      } else if (d.kind === 'seg') {
        ctrl = document.createElement('div');
        ctrl.className = 'seg';
        for (const [text, val] of d.options) {
          const b = document.createElement('button');
          b.textContent = text; b.dataset.val = String(val);
          b.addEventListener('click', () => { this.rules[d.key] = val; this.audio.click(); this.refresh_rules(); });
          ctrl.appendChild(b);
        }
      } else if (d.kind === 'match_time') {
        row.classList.add('rule-stack');
        ctrl = document.createElement('div');
        ctrl.className = 'rule-time-group';

        const seg = document.createElement('div');
        seg.className = 'seg';
        const opts = [
          ['Sin límite', 0],
          ['5 min', 5],
          ['7 min', 7],
          ['10 min', 10],
          ['Otro', -1],
        ];
        for (const [text, val] of opts) {
          const b = document.createElement('button');
          b.textContent = text;
          b.dataset.val = String(val);
          b.addEventListener('click', () => {
            if (val === -1) {
              this._match_time_custom = true;
              const cur = Number(this.rules.match_time) || 0;
              if (cur === 0 || cur === 5 || cur === 7 || cur === 10) {
                this.rules.match_time = 15;
              }
            } else {
              this._match_time_custom = false;
              this.rules.match_time = val;
            }
            this.audio.click();
            this.refresh_rules();
          });
          seg.appendChild(b);
        }

        const minStepper = document.createElement('div');
        minStepper.className = 'stepper time-stepper';
        const minus = document.createElement('button'); minus.textContent = '−';
        const valSpan = document.createElement('span');
        const plus = document.createElement('button'); plus.textContent = '+';
        minus.addEventListener('click', () => {
          const cur = Math.max(1, Number(this.rules.match_time) || 1);
          this.rules.match_time = Math.max(1, cur - 1);
          this._match_time_custom = true;
          this.audio.click();
          this.refresh_rules();
        });
        plus.addEventListener('click', () => {
          const cur = Math.max(1, Number(this.rules.match_time) || 1);
          this.rules.match_time = Math.min(120, cur + 1);
          this._match_time_custom = true;
          this.audio.click();
          this.refresh_rules();
        });
        minStepper.append(minus, valSpan, plus);
        ctrl.append(seg, minStepper);
        ctrl.segEl = seg;
        ctrl.minStepperEl = minStepper;
        ctrl.valSpan = valSpan;
      } else {
        ctrl = document.createElement('div');
        ctrl.className = 'stepper';
        const minus = document.createElement('button'); minus.textContent = '−';
        const val = document.createElement('span');
        const plus = document.createElement('button'); plus.textContent = '+';
        minus.addEventListener('click', () => { this.rules[d.key] = Math.max(d.min, this.rules[d.key] - 1); this.audio.click(); this.refresh_rules(); });
        plus.addEventListener('click', () => { this.rules[d.key] = Math.min(d.max, this.rules[d.key] + 1); this.audio.click(); this.refresh_rules(); });
        ctrl.append(minus, val, plus);
        ctrl.valEl = val;
      }
      row.appendChild(ctrl);
      list.appendChild(row);
      this.rule_rows.push({ def: d, row, ctrl });
    }
    $('sw-nomercy').addEventListener('click', () => {
      const on = this.rules.preset_name !== 'No Mercy';
      this.rules = on ? RuleSettings.no_mercy() : RuleSettings.classic();
      this._match_time_custom = false;
      this.audio.click(); this.refresh_rules();
    });
    this.refresh_rules();
  }

  refresh_rules() {
    for (const { def, row, ctrl } of this.rule_rows) {
      const disabled = this.rules.is_disabled(def.key);
      row.classList.toggle('off', disabled);
      if (def.kind === 'bool') ctrl.classList.toggle('on', !disabled && !!this.rules[def.key]);
      else if (def.kind === 'seg') {
        for (const b of ctrl.children) b.classList.toggle('sel', String(this.rules[def.key]) === b.dataset.val);
      } else if (def.kind === 'match_time') {
        const cur = Math.max(0, Number(this.rules.match_time) || 0);
        const isPreset = cur === 0 || cur === 5 || cur === 7 || cur === 10;
        const isCustom = !!this._match_time_custom || !isPreset;
        for (const b of ctrl.segEl.children) {
          const val = Number(b.dataset.val);
          if (val === -1) b.classList.toggle('sel', isCustom);
          else b.classList.toggle('sel', !isCustom && cur === val);
        }
        ctrl.minStepperEl.style.display = isCustom ? 'inline-flex' : 'none';
        ctrl.valSpan.textContent = `${Math.max(1, cur)} min`;
      } else ctrl.valEl.textContent = String(this.rules[def.key]);
    }
    $('preset-tag').textContent = this.rules.preset_name;
    $('sw-nomercy').classList.toggle('on', this.rules.preset_name === 'No Mercy');
  }

  // ------------------------------------------------------------------ partida
  start_game() {
    this.audio.unlock();
    if (pwa.is_installed()) pwa.go_fullscreen(document.documentElement, this.orientation);
    this.online = null;
    this.me = LOCAL;
    this._drain_gen++;
    this.queue.length = 0;
    this.draining = false;
    this.set_card_style(this.local_card_style, { from_remote: true, silent: true });
    this.set_music_track(this.local_music_track, { from_remote: true, save: false });
    const count = this.bots + 1;
    const names = ['Tú'];
    const bot_names = ['Nina', 'Teo', 'Lia', 'Max', 'Sol'];
    for (let i = 0; i < this.bots; i++) names.push(bot_names[i] || `Bot ${i + 1}`);
    this.session = new GameSession({ player_count: count, rules: this.rules, names });
    this.world.set_seats(count, this.me);
    this.hud.set_players(names, count, this.me);
    this.show(null);
    for (const s of ['menu', 'bots', 'rules', 'lobby', 'result']) $(s).classList.add('hidden');
    this.world.set_pointer(0, 0);
    this.audio.deal();
    this.enqueue(this.session.start_round());
  }

  // --------------------------------------------------------------- en linea
  lobby_say(text, kind = '') {
    $('lobby-status').textContent = text || '';
    $('lobby-status').className = `lobby-status${kind ? ' ' + kind : ''}`;
  }

  lobby_name() {
    const n = $('lobby-name').value.trim().slice(0, 14);
    if (n) localStorage.setItem('uno3d_name', n);
    return n;
  }

  net_callbacks() {
    return {
      on_lobby: (info) => this.render_lobby(info),
      on_return_lobby: (info) => this.back_to_lobby(info),
      on_start: (info) => this.begin_online(info),
      on_card_style: (id) => this.set_card_style(id, { from_remote: true, silent: !this.session }),
      on_music_track: (id) => this.set_music_track(id, { from_remote: true, save: false }),
      on_events: (ev) => {
        this.intent_lock_until = 0;
        if (this.session && !this.session.is_afk?.(this.me)) this._resuming_until = 0;
        this.enqueue(ev);
      },
      on_state: () => {
        this.intent_lock_until = 0;
        if (this.session && !this.session.is_afk?.(this.me)) this._resuming_until = 0;
        if (this.session) {
          if (!this.draining) this.sync_all();
          const ph = this.session.state.phase;
          if ((ph === Phase.ROUND_OVER || ph === Phase.GAME_OVER) && $('result').classList.contains('hidden')) {
            this.show_result({ winner: this.session.state.winner, points: 0 });
          }
        }
      },
      // Durante la partida el vestibulo no se ve: el aviso va al HUD.
      on_error: (t) => {
        this.intent_lock_until = 0;
        this._resuming_until = 0;
        this.lobby_say(t, 'bad');
        if (this.session) { this.hud.toast(t, 4200); this.sync_hud(); }
      },
      // Un aviso que no es un fallo: «espera, que esto va». En gris, no en rojo.
      on_info: (t) => { this.lobby_say(t); if (this.session) this.hud.toast(t, 3000); },
      on_room_lost: (t) => this.handle_room_lost(t),
    };
  }

  /**
   * Dos sitios donde puede vivir una sala, con la misma pinta para el jugador:
   *
   *   aqui mismo  el canal del artefacto de Claude. Cero instalacion, pero
   *               manda una pestana y hace falta permiso de edicion.
   *   mi servidor un servidor propio con server/server.mjs. Hay que levantarlo,
   *               y a cambio la partida aguanta aunque se vaya quien la creo.
   */
  net_mode(modo) {
    if (modo) {
      this.modo_red = modo;
      try { localStorage.setItem('uno3d_modo_red', modo); } catch (e) {}
    }
    const en_claude = !!(globalThis.claude && globalThis.claude.use);
    const srv = this.modo_red === 'servidor';
    const modesEl = $('lobby-mode-claude')?.parentElement;
    if (modesEl) modesEl.classList.toggle('hidden', !en_claude);
    $('lobby-mode-claude')?.classList.toggle('on', !srv);
    $('lobby-mode-server')?.classList.toggle('on', srv);
    $('lobby-server')?.classList.toggle('hidden', !srv);
    $('lobby-hint').textContent = 'Crea una sala e invita a tus amigos mediante el código o enlace para jugar en tiempo real. Los asientos libres se completan con bots.';
    return this.modo_red;
  }

  /** La direccion del servidor se recuerda entre visitas: se teclea una vez. */
  server_addr() {
    let v = $('lobby-server').value.trim();
    if (!v && typeof location !== 'undefined' && location.host && location.protocol.startsWith('http')) {
      v = location.host;
      $('lobby-server').value = v;
    }
    if (v) { try { localStorage.setItem('uno3d_servidor', v); } catch (e) {} }
    return v;
  }

  new_room() {
    if (this.modo_red !== 'servidor') return new NetworkManager(this.net_callbacks());
    const addr = this.server_addr();
    if (!addr) { this.lobby_say('Escribe la dirección de tu servidor.', 'bad'); return null; }
    const net = new ServerRoom(this.net_callbacks());
    net.set_server(addr);
    return net;
  }

  async room_create() {
    const name = this.lobby_name();
    if (!name) { this.lobby_say('Escribe tu nombre para que los demás te reconozcan.', 'bad'); return; }
    this.audio.click();
    this.leave_room();
    this.lobby_say('Abriendo la sala…');
    const net = this.new_room();
    if (!net) return;
    const defaultRules = RuleSettings.classic();
    this.rules = defaultRules.clone();
    this.refresh_rules();
    this.online = net;
    if (!await net.create(name, defaultRules, this.local_card_style, this.local_music_track)) { if (this.online === net) this.online = null; }
  }

  async room_join() {
    const name = this.lobby_name();
    if (!name) { this.lobby_say('Escribe tu nombre para que los demás te reconozcan.', 'bad'); return; }
    const code = parse_room_code($('lobby-code').value);
    if (!code) { this.lobby_say('Ese código no vale: son 6 letras y números, o el enlace completo.', 'bad'); return; }
    this.audio.click();
    this.leave_room();
    this.lobby_say(`Buscando la sala ${code}…`);
    const net = this.new_room();
    if (!net) return;
    this.online = net;
    if (!await net.join(code, name)) { if (this.online === net) this.online = null; }
  }

  room_start() {
    if (!this.online || !this.online.is_leader) return;
    const info = this.online.lobby_info();
    const humans = info.players.length;
    this.audio.click();
    // Las sillas vacias las ocupan bots, como en una partida local.
    let seats = Math.max(2, Math.min(MAX_SEATS, this.seat_choice || humans));
    if (info.teams) seats = (seats === 6 || humans > 4) ? 6 : 4;
    this.online.start(seats);
  }

  copy_invite() {
    if (!this.online || !this.online.code) return;
    // Con servidor propio el enlace lleva tambien a donde conectarse: sin eso,
    // quien lo recibe entraria con el codigo correcto en el sitio equivocado.
    const url = this.online.url
      ? server_invite_url(this.online.code, this.online.url)
      : invite_url(this.online.code);
    const done = () => this.lobby_say('Enlace copiado: pégalo donde quieras.', 'good');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, () => this.show_invite_fallback(url));
    } else this.show_invite_fallback(url);
  }

  /** Sin portapapeles (o sin permiso): se deja el enlace seleccionado. */
  show_invite_fallback(url) {
    const el = $('lobby-link');
    el.style.position = 'static';
    el.style.opacity = '1';
    el.style.width = '100%';
    el.style.height = 'auto';
    el.style.pointerEvents = 'auto';
    el.className = 'btn lobby-input';
    el.value = url;
    el.removeAttribute('aria-hidden');
    el.select();
    this.lobby_say('Copia este enlace a mano y mándaselo a quien quieras.', '');
  }

  render_wins(container, wins) {
    if (!container) return;
    const list = Array.isArray(wins) ? wins.filter((w) => w && w.wins > 0) : [];
    container.innerHTML = '';
    container.classList.toggle('hidden', list.length === 0);
    if (!list.length) return;
    const title = document.createElement('div');
    title.className = 'lobby-wins-title';
    title.textContent = 'Victorias en la sala';
    const wrap = document.createElement('div');
    wrap.className = 'lobby-wins-list';
    for (const w of list) {
      const row = document.createElement('div');
      row.className = 'lobby-win-row';
      const who = document.createElement('span');
      who.textContent = w.label;
      const cnt = document.createElement('span');
      cnt.textContent = `${w.wins} victoria${w.wins === 1 ? '' : 's'}`;
      row.append(who, cnt);
      wrap.appendChild(row);
    }
    container.append(title, wrap);
  }

  render_lobby(info) {
    const joined = !!info.code;
    $('lobby-entry').classList.toggle('hidden', joined);
    $('lobby-room').classList.toggle('hidden', !joined);
    if (!joined) return;
    $('lobby-room-code').textContent = info.code;
    // `is_leader`, no `is_host`: con servidor propio manda el servidor, pero el
    // vestibulo (reglas, sillas y la salida) sigue siendo de quien abrio la sala.
    const manda = !!info.is_leader;
    const humans = info.players.length;
    const teamsOn = !!info.teams;
    const pairHumans = info.pair_humans !== false;
    if (Number.isInteger(info.seat_count) && info.seat_count >= 2) {
      this.seat_choice = info.seat_count;
    }
    if (teamsOn) {
      this.seat_choice = (this.seat_choice === 6 || humans > 4) ? 6 : 4;
    } else if (this.seat_choice < humans) {
      this.seat_choice = Math.max(2, humans);
    }
    const seats = teamsOn
      ? ((this.seat_choice === 6 || humans > 4) ? 6 : 4)
      : Math.max(2, Math.min(MAX_SEATS, this.seat_choice));

    $('lobby-start').style.display = manda ? '' : 'none';
    $('lobby-rules').style.display = manda ? '' : 'none';
    $('lobby-seats-row').style.display = manda ? '' : 'none';
    if ($('lobby-teams-row')) $('lobby-teams-row').style.display = manda ? '' : 'none';
    $('lobby-teams')?.classList.toggle('on', teamsOn);
    $('lobby-pair-row')?.classList.toggle('hidden', !(manda && teamsOn && humans === 2));
    $('lobby-pair')?.classList.toggle('on', pairHumans);

    if (info.card_style) {
      this.set_card_style(info.card_style, { from_remote: true, silent: true });
    } else {
      this.sync_card_style_ui();
    }
    if (info.music_track) {
      this.set_music_track(info.music_track, { from_remote: true, save: false });
    } else {
      this.sync_music_ui();
    }
    const box = $('lobby-players');
    box.innerHTML = '';
    const jefe = Number.isInteger(info.leader_seat) ? info.leader_seat : 0;
    for (const p of info.players) {
      const row = document.createElement('div');
      row.className = 'lobby-player' + (p.bot ? ' bot' : (p.connected ? '' : ' off'));
      const dot = document.createElement('span');
      dot.className = 'dot';
      const who = document.createElement('span');
      who.className = 'who';
      who.textContent = `${p.seat === jefe ? '👑 ' : ''}${p.name}`;
      row.append(dot, who);

      if (teamsOn && can_team_mode(seats)) {
        const tIdx = (pairHumans && humans === 2 && !p.bot) ? 0 : team_of(p.seat, seats);
        if (tIdx >= 0) {
          const tb = document.createElement('span');
          tb.className = 'team-badge' + (tIdx === 1 ? ' t1' : (tIdx === 2 ? ' t2' : ''));
          tb.textContent = `Pareja ${tIdx + 1}`;
          row.appendChild(tb);
        }
      }
      if (manda && humans >= 2 && !(teamsOn && pairHumans && humans === 2)) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'swap-btn';
        sw.title = 'Cambiar orden de asiento';
        sw.textContent = '⇄';
        sw.addEventListener('click', () => {
          this.audio.click();
          this.online?.swap_seats(p.seat, (p.seat + 1) % humans);
        });
        row.appendChild(sw);
      }
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = p.you ? 'tú' : (p.bot ? 'bot' : (p.connected ? '' : 'desconectado'));
      row.appendChild(tag);
      box.appendChild(row);
    }
    this.render_wins($('lobby-wins'), info.wins);

    if (manda) {
      for (const b of $('lobby-seats').children) {
        const v = parseInt(b.dataset.seats, 10);
        b.disabled = teamsOn ? ((v !== 4 && v !== 6) || v < humans) : (v < humans);
        b.classList.toggle('sel', v === seats);
      }
      const bots = Math.max(0, seats - humans);
      const modeTag = teamsOn ? ' · Parejas' : '';
      $('lobby-start').textContent = bots > 0
        ? `Empezar${modeTag} · ${bots} bot${bots > 1 ? 's' : ''}`
        : `Empezar${modeTag} · ${seats} jugadores`;
      if (!info.sealed) this.lobby_say('Este navegador no cifra las manos: se juega igual, pero evita partidas importantes.', 'bad');
      else if (humans < 2) this.lobby_say('Comparte la invitación, o empieza ya y los bots ocupan las sillas libres.');
      else this.lobby_say(`${humans} personas dentro${bots > 0 ? ` y ${bots} bot${bots > 1 ? 's' : ''}` : ''}. Puedes empezar cuando queráis.`, 'good');
    } else {
      this.lobby_say(teamsOn
        ? 'Modo parejas activo. Esperando a que empiece quien creó la sala.'
        : 'Dentro de la sala. Esperando a que empiece quien la creó.', 'good');
    }
  }

  begin_online(info) {
    this.audio.unlock();
    if (this._return_lobby_timer) { clearTimeout(this._return_lobby_timer); this._return_lobby_timer = null; }
    this._fast_catchup = false;
    this._resuming_until = 0;
    this.me = info.me;
    this.rules = info.rules.clone();
    this.session = info.session;
    this._drain_gen++;
    this.queue.length = 0;
    this.draining = false;
    this.intent_lock_until = 0;
    this.refresh_rules();
    if (info.card_style) {
      this.set_card_style(info.card_style, { from_remote: true, silent: true });
    } else {
      this.sync_card_style_ui();
    }
    if (info.music_track) {
      this.set_music_track(info.music_track, { from_remote: true, save: false });
    } else {
      this.sync_music_ui();
    }
    this.world.set_seats(info.player_count, this.me);
    const players = this.online.lobby_info().players;
    const faces = info.names.map((_, i) => (players[i] && players[i].bot ? '🤖' : '🧑'));
    const partner = (info.teams && can_team_mode(info.player_count)) ? partner_of(this.me, info.player_count) : -1;
    this.hud.set_players(info.names, info.player_count, this.me, faces, partner);
    this.show(null);
    for (const sc of ['menu', 'bots', 'rules', 'lobby', 'result']) $(sc).classList.add('hidden');
    this.world.set_pointer(0, 0);
    this.audio.deal();
    if (this.online.is_host) {
      this.enqueue(this.session.start_round());
    } else {
      this.sync_all();
      this.hud.set_banner('REPARTIENDO…');
    }
  }

  back_to_lobby(info) {
    if (this._return_lobby_timer) { clearTimeout(this._return_lobby_timer); this._return_lobby_timer = null; }
    this._fast_catchup = false;
    this._resuming_until = 0;
    this.session = null;
    if (this.hud) this.hud.set_match_timer(-1);
    this._drain_gen++;
    this.queue.length = 0;
    this.draining = false;
    if (info.rules) {
      this.rules = info.rules.clone();
      this.refresh_rules();
    }
    if (Number.isInteger(info.seat_count) && info.seat_count >= 2) {
      this.seat_choice = info.seat_count;
    }
    this.intent_lock_until = 0;
    this.hud.show_color_wheel(false);
    this.hud.show_dialog(false);
    this.hud.set_afk_bar(false);
    this.hud.set_banner(null);
    this.hud.set_my_turn_cue(false);
    this.render_lobby(info);
    this.show('lobby');
  }

  leave_room() {
    if (this._return_lobby_timer) { clearTimeout(this._return_lobby_timer); this._return_lobby_timer = null; }
    this._fast_catchup = false;
    this._resuming_until = 0;
    this._drain_gen++;
    this.queue.length = 0;
    this.draining = false;
    if (!this.online) return;
    this.online.close();
    this.online = null;
    this.me = LOCAL;
    this.intent_lock_until = 0;
    this.lobby_say('');
    $('lobby-entry').classList.remove('hidden');
    $('lobby-room').classList.add('hidden');
    this.seat_choice = 0;
    this.set_card_style(this.local_card_style, { from_remote: true, silent: true });
    this.set_music_track(this.local_music_track, { from_remote: true, save: false });
  }

  handle_room_lost(msg) {
    if (this._return_lobby_timer) { clearTimeout(this._return_lobby_timer); this._return_lobby_timer = null; }
    this._fast_catchup = false;
    this._resuming_until = 0;
    this._drain_gen++;
    this.queue.length = 0;
    this.draining = false;
    this.online = null;
    this.session = null;
    this.me = LOCAL;
    this.intent_lock_until = 0;
    this.seat_choice = 0;
    this.hud.show_color_wheel(false);
    this.hud.show_dialog(false);
    this.hud.set_afk_bar(false);
    this.hud.set_banner(null);
    this.hud.set_my_turn_cue(false);
    this.hud.set_match_timer(-1);
    $('result').classList.add('hidden');
    $('lobby-entry').classList.remove('hidden');
    $('lobby-room').classList.add('hidden');
    this.set_card_style(this.local_card_style, { from_remote: true, silent: true });
    this.set_music_track(this.local_music_track, { from_remote: true, save: false });
    this.show('lobby');
    this.lobby_say(msg, 'bad');
    this.hud.toast(msg, 4500);
  }

  /**
   * Pulsa «Jugar» tras un relevo automatico de la IA: nunca debe quedar
   * bloqueado por `draining` aunque la cola siga animando jugadas de bots.
   */
  resume_play() {
    if (!this.session) return false;
    this.audio.click();
    this._fast_catchup = true;
    this._resuming_until = Date.now() + 2500;
    this.hud.set_afk_bar(false);
    if (this.online && !this.online.is_host) {
      const sent = this.online.send_intent('resume_play', {});
      if (sent === false) {
        this._resuming_until = 0;
        this.hud.toast('Sin conexión con la sala: reintentando…', 2500);
        this.sync_hud();
        return false;
      }
      return true;
    }
    const ev = this.session.resume_human(this.me);
    if (!ev || !ev.length) return false;
    this.enqueue(ev);
    this.sync_hud();
    return true;
  }

  /**
   * Unico punto por el que pasa una intencion del jugador.
   * En local y en el anfitrion se aplica al motor; en un cliente se manda al
   * anfitrion, que es quien manda. `precheck` solo sirve para contestar al
   * instante a una jugada imposible: la decision real la toma el anfitrion.
   */
  order(kind, data, local_fn, precheck = null) {
    if (this.session && kind !== 'resume_play' && kind !== 'next_round' && this.session.is_afk?.(this.me)) return false;
    if (this.online && !this.online.is_host) {
      if (!this.session || (this.draining && kind !== 'next_round')) return false;
      const isTurnAction = kind !== 'resume_play' && kind !== 'call_uno' && kind !== 'catch_uno' && kind !== 'next_round';
      if (isTurnAction && Date.now() < this.intent_lock_until) return false;
      if (precheck && !precheck()) { this.audio.block(); return false; }
      const sent = this.online.send_intent(kind, data);
      if (sent === false) {
        this.hud.toast('Sin conexión con la sala: reintentando…', 2500);
        return false;
      }
      if (isTurnAction) this.intent_lock_until = Date.now() + 1200;
      return true;
    }
    return this.act(local_fn);
  }

  /** Devuelve true si la intencion produjo eventos; false si se rechazo. */
  act(fn) {
    if (!this.session || this.draining) return false;
    const ev = fn();
    if (!ev || ev.length === 0) { this.audio.block(); return false; }
    this.enqueue(ev);
    return true;
  }

  /**
   * La camara sigue al puntero de lejos, y de paso se levanta la carta que
   * queda debajo. Solo con raton: en tactil el dedo esta casi siempre sobre
   * una carta y el mundo bailaria sin que nadie lo pida.
   */
  on_pointer(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (this.world.dragging) return;
    this.world.set_hover_source('mouse');
    this.world.set_hover_enabled(true);
    const r = this.world.rect || this.world.canvas.getBoundingClientRect();
    this.world.set_pointer(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -(((e.clientY - r.top) / r.height) * 2 - 1),
    );
    if (!this.session || this.draining) return;
    const now = performance.now();
    if (now - (this._last_pointer_ray || 0) < 32) return;
    this._last_pointer_ray = now;
    if (this.world.update_hover()) this.audio.card_hover();
    const sobre = this.world.hovered || this.world.deck_hit();
    this.world.canvas.style.cursor = sobre ? 'pointer' : '';
  }

  try_play(card_id) {
    if (!this.session || this.session.is_afk?.(this.me)) return false;
    const st = this.session.state;
    let ok = false;
    const eng = this.session.engine;
    if ((st.phase === Phase.PLAYING || st.phase === Phase.CHALLENGING) && st.current === this.me) {
      ok = this.order('play', { card_id }, () => this.session.play_card(this.me, card_id),
        () => eng.can_play(st, this.me, card_id));
    } else if (this.rules.jump_in) {
      ok = this.order('jump_in', { card_id }, () => this.session.jump_in(this.me, card_id),
        () => eng.can_jump_in(st, this.me, card_id));
    } else this.audio.block();
    // Una jugada invalida solo sonaba: ahora la carta tambien se sacude.
    if (!ok) this.world.reject(card_id);
    return ok;
  }

  /** Responde a un desafio +4 acumulando la carta de menor draw_value valida. */
  stack_in_challenge() {
    if (!this.session) return;
    const st = this.session.state, eng = this.session.engine;
    if (st.phase !== Phase.CHALLENGING || st.current !== this.me) return;
    const ids = eng.playable_ids(st, this.me);
    if (!ids.length) return;
    const cards = ids.map((id) => st.find_card(this.me, id)).filter(Boolean)
      .sort((a, b) => a.draw_value - b.draw_value);
    if (cards.length) this.try_play(cards[0].id);
  }

  /**
   * Si esa carta entraria ahora mismo, sin intentarlo.
   *
   * Hace falta para el arrastre: al soltar hay que saber, antes de tocar nada,
   * si la carta se va o vuelve a la mano. Preguntar jugando seria tarde.
   */
  puede_jugar(card_id) {
    if (!this.session) return false;
    const st = this.session.state;
    const eng = this.session.engine;
    if ((st.phase === Phase.PLAYING || st.phase === Phase.CHALLENGING) && st.current === this.me) {
      return eng.can_play(st, this.me, card_id);
    }
    if (this.rules.jump_in) return eng.can_jump_in(st, this.me, card_id);
    return false;
  }

  press_uno() {
    if (!this.session || this.session.is_afk?.(this.me)) return;
    const st = this.session.state;
    const w = st.uno_window;
    this.audio.unlock();
    if (w && w.player !== this.me) this.order('catch_uno', { target: w.player }, () => this.session.catch_uno(this.me, w.player));
    else this.order('call_uno', {}, () => this.session.call_uno(this.me));
  }

  pick_color(c) {
    if (!this.session || this.session.is_afk?.(this.me)) return;
    const st = this.session.state;
    const chooser = st.pending_roulette ? st.current : (st.resume ? st.resume.player : -1);
    if (chooser !== this.me) return;
    this.hud.show_color_wheel(false);
    this.order('color', { color: c }, () => this.session.choose_color(this.me, c));
  }

  pick_avatar(i) {
    if (!this.session || this.session.is_afk?.(this.me)) return;
    const st = this.session.state;
    if (st.phase !== Phase.CHOOSING_SWAP_TARGET) return;
    if (!st.resume || st.resume.player !== this.me) return;
    this.order('swap', { target: i }, () => this.session.choose_swap_target(this.me, i));
  }

  /**
   * Un solo gesto sobre la escena vale para todo: al soltar se mira que hay
   * bajo el puntero. Si es una carta de la mano, se juega; si es el mazo, se
   * roba; si no hay nada, no pasa nada.
   *
   * Se resuelve en `pointerup` y no en `pointerdown` porque asi el dedo puede
   * apoyarse, mirar y retirarse sin jugar: apretar no compromete nada.
   */
  bind_canvas() {
    const cv = this.world.canvas;
    let modo = null;            // 'carta' arrastrando, 'explorar' tactil, 'camara' fondo
    let desde = null;           // donde empezo el gesto, para distinguir toque de arrastre
    let movido = false;
    let dedo = null;            // que puntero manda: los demas se ignoran
    let es_tactil = false;      // si el gesto actual viene de dedo/lapiz
    let explorando_prev = null; // carta que ya estaba levantada al empezar el toque
    let explorando_sel = false; // true si el toque empezo sobre la carta ya levantada
    let ultimo_scrub = 0;

    const capturar = (id) => {
      try { cv.setPointerCapture?.(id); } catch (err) { /* puntero sintetico o ya suelto */ }
    };

    const mover = (e, gira) => {
      const r = this.world.rect || cv.getBoundingClientRect();
      this.world.set_pointer(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
        gira,
      );
    };

    cv.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      // Un segundo dedo no empieza otro gesto. Antes lo hacia, y al apoyarlo
      // mientras se arrastraba una carta el gesto pasaba a ser de camara: la
      // carta se quedaba cogida para siempre, suspendida en el aire, sin nadie
      // que la soltara. El primero que toca manda hasta que levante.
      if (modo) return;
      dedo = e.pointerId;
      desde = { x: e.clientX, y: e.clientY };
      movido = false;
      es_tactil = !!(e.pointerType && e.pointerType !== 'mouse');
      explorando_prev = null;
      explorando_sel = false;
      mover(e, false);

      if (es_tactil) {
        if (this.session && !this.draining) {
          const prev = this.world.hovered;
          const hit = this.world.hand_mesh_hit() || this.world.pick_hand_rest_mesh();
          if (hit) {
            // En tactil el primer toque solo levanta la carta (o explora al
            // deslizar con el dedo apoyado); no juega automaticamente.
            modo = 'explorar';
            explorando_prev = prev;
            explorando_sel = !!(prev && hit === prev);
            ultimo_scrub = performance.now();
            this.world.set_hover_source('touch');
            this.world.set_touch_scrubbing(true);
            this.world.set_hover_enabled(true);
            if (hit !== prev && this.world.hover_mesh(hit)) this.audio.card_lift();
            capturar(e.pointerId);
            return;
          }
        }
        this.world.clear_hover();
        modo = 'camara';
        this.world.set_parallax_hold(true);
        capturar(e.pointerId);
        return;
      }

      this.world.set_hover_source('mouse');
      if (this.session && !this.draining && this.world.grab()) {
        modo = 'carta';
        this.hud.set_drop_hint(true);
        cv.style.cursor = 'grabbing';
      } else {
        // Arrastrar el fondo gira la vista. Es la unica forma de mover la
        // camara con el dedo: en tactil no hay puntero que seguir de lejos.
        modo = 'camara';
        this.world.set_parallax_hold(true);
      }
      capturar(e.pointerId);
    });

    // El resto del gesto se escucha en la ventana, no en el lienzo. En un
    // movil el dedo se sale del lienzo o el navegador se lleva el evento, y
    // entonces el `pointerup` nunca llegaba: la carta se quedaba flotando en
    // el aire para siempre. En la ventana siempre llega.
    window.addEventListener('pointermove', (e) => {
      if (!modo || e.pointerId !== dedo) return;
      const dx = e.clientX - desde.x;
      const dy = desde.y - e.clientY;
      if (modo === 'explorar') {
        if (explorando_sel && explorando_prev && is_touch_drag_up(dx, dy)) {
          // Arrastrar claramente hacia arriba una carta ya levantada la juega.
          const objetivo = explorando_prev;
          explorando_prev = null;
          explorando_sel = false;
          this.world.clear_hover();
          mover(e, false);
          if (this.world.grab(objetivo)) {
            modo = 'carta';
            movido = true;
            this.hud.set_drop_hint(true);
            this.world.drag_to();
          }
          return;
        }
        if (Math.hypot(dx, dy) > TOUCH_SCRUB_TOL) movido = true;
        if (!movido) return;
        mover(e, false);
        const now = performance.now();
        if (now - ultimo_scrub < 20) return;
        ultimo_scrub = now;
        const cambio = this.world.update_hover(true);
        if (cambio && this.world.hovered) this.audio.card_hover();
        return;
      }
      const tol = es_tactil ? TOUCH_SCRUB_TOL : 6;
      if (desde && Math.hypot(dx, dy) > tol) movido = true;
      mover(e, modo === 'camara');
      if (modo === 'carta') {
        const dentro = this.world.drag_to();
        cv.style.cursor = dentro ? 'copy' : 'grabbing';
      }
    });

    const soltar = (e, cancelado) => {
      if (!modo) return;
      if (e.pointerId !== undefined && e.pointerId !== dedo) return;
      const era = modo;
      const era_tactil = es_tactil;
      const prev_sel = explorando_prev;
      const estaba_sel = explorando_sel;
      modo = null;
      dedo = null;
      es_tactil = false;
      explorando_prev = null;
      explorando_sel = false;
      cv.style.cursor = '';
      if (e.pointerId !== undefined) { try { cv.releasePointerCapture(e.pointerId); } catch (err) { /* ya suelto */ } }
      if (era === 'explorar') {
        this.world.set_touch_scrubbing(false);
        if (!cancelado && !movido && estaba_sel && prev_sel) {
          const card = prev_sel.userData?.card;
          this.world.clear_hover();
          if (card) this.try_play(card.id);
        } else if (cancelado) {
          this.world.clear_hover();
        }
        return;
      }
      if (era === 'carta') {
        this.hud.set_drop_hint(false);
        const r = this.world.release();
        if (!r) return;
        // En tactil solo se juega arrastrando si supero el umbral; en raton
        // tambien vale un clic rapido.
        const quiere = !cancelado && (r.soltable || (!movido && !era_tactil));
        const locked = !!(this.online && !this.online.is_host && Date.now() < this.intent_lock_until);
        const afk = !!(this.session && this.session.is_afk?.(this.me));
        const entra = quiere && !afk && !locked && this.puede_jugar(r.card.id);
        if (entra) r.mesh.visible = false;
        if (era_tactil) this.world.clear_hover();
        this.world.return_card(r.mesh, entra);
        if (quiere) this.try_play(r.card.id);
        return;
      }
      if (era === 'camara') {
        this.world.set_parallax_hold(false);
        this.world.reset_parallax();
      }
      if (cancelado || movido) return;
      if (!this.session || this.draining || this.session.is_afk?.(this.me)) return;
      const st = this.session.state;
      if (st.phase !== Phase.PLAYING || st.current !== this.me) return;
      if (this.world.deck_hit()) {
        if (this.session.engine.must_stack(st, this.me)) {
          this.audio.block();
          this.hud.toast('¡Tienes carta para acumular! Debes jugarla.');
          return;
        }
        this.order('draw', {}, () => this.session.draw(this.me));
      }
    };
    window.addEventListener('pointerup', (e) => soltar(e, false));
    window.addEventListener('pointercancel', (e) => soltar(e, true));
    // Ultima red: si la pestana se va o la ventana pierde el foco con una
    // carta en el aire, vuelve a la mano en vez de quedarse colgada.
    const abandonar = () => { if (modo) soltar({ pointerId: undefined }, true); };
    window.addEventListener('blur', abandonar);
    document.addEventListener('visibilitychange', () => { if (document.hidden) abandonar(); });
  }

  // ------------------------------------------------------------- paneles
  /** Enganches de los dos modales propios: escenarios y ajustes. */
  bind_panels() {
    const abrir = (id, on) => $(id).classList.toggle('open', on);
    $('btn-cards').addEventListener('click', () => { this.audio.click(); this.open_card_styles(); });
    $('card-styles-close').addEventListener('click', () => abrir('card-styles', false));
    $('card-styles').addEventListener('click', (e) => { if (e.target.id === 'card-styles') abrir('card-styles', false); });
    $('btn-worlds').addEventListener('click', () => { this.audio.click(); this.render_worlds(); abrir('worlds', true); });
    $('worlds-close').addEventListener('click', () => abrir('worlds', false));
    $('worlds').addEventListener('click', (e) => { if (e.target.id === 'worlds') abrir('worlds', false); });
    for (const t of document.querySelectorAll('#world-tabs .cat-tab')) {
      t.addEventListener('click', () => {
        this.audio.click();
        this.world_filter = t.dataset.filter || 'all';
        for (const o of document.querySelectorAll('#world-tabs .cat-tab')) o.classList.toggle('on', o === t);
        this.render_worlds();
      });
    }
    for (const t of document.querySelectorAll('#card-style-tabs .cat-tab')) {
      t.addEventListener('click', () => {
        this.audio.click();
        this.card_style_filter = t.dataset.filter || 'all';
        for (const o of document.querySelectorAll('#card-style-tabs .cat-tab')) o.classList.toggle('on', o === t);
        this.render_card_styles();
      });
    }
    $('card-styles-match')?.addEventListener('click', () => {
      const target = get_card_style(this.scenario);
      this.set_card_style(target.id);
      $('card-styles').classList.remove('open');
    });
    $('btn-settings').addEventListener('click', () => { this.audio.click(); this.sync_card_style_ui(); this.sync_music_ui(); abrir('settings', true); });
    $('settings-close').addEventListener('click', () => abrir('settings', false));
    $('settings').addEventListener('click', (e) => { if (e.target.id === 'settings') abrir('settings', false); });
    $('set-worlds').addEventListener('click', () => { abrir('settings', false); this.render_worlds(); abrir('worlds', true); });
    $('set-cards').addEventListener('click', () => { abrir('settings', false); this.open_card_styles(); });
    $('set-sound').addEventListener('click', () => this.toggle_sound());
    $('btn-sound-game').addEventListener('click', () => this.toggle_sound());
    $('set-volume-range')?.addEventListener('input', (e) => {
      this.audio.unlock();
      const pct = parseInt(e.target.value, 10);
      this.set_volume(Number.isFinite(pct) ? pct : 0, true);
    });
    $('set-volume-range')?.addEventListener('change', () => {
      this.audio.unlock();
      if (this.audio.enabled && this.audio.volume > 0) this.audio.click();
    });
    $('set-music-select')?.addEventListener('change', (e) => {
      this.audio.unlock();
      this.set_music_track(e.target.value, { save: true });
      if (this.audio.enabled && this.audio.volume > 0) this.audio.click();
    });
    $('set-music-vol-range')?.addEventListener('input', (e) => {
      this.audio.unlock();
      const pct = parseInt(e.target.value, 10);
      this.set_music_volume(Number.isFinite(pct) ? pct : 0, true);
      this.music.start();
    });
    $('set-parallax').addEventListener('change', (e) => this.world.set_parallax(e.target.checked));
    $('set-parallax-range').addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10);
      this.set_parallax_strength(Number.isFinite(pct) ? pct : 0, true);
    });
    $('set-fps')?.addEventListener('change', (e) => this.set_show_fps(e.target.checked, true));
    $('set-cam-dist-range')?.addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10) || 135;
      this.set_camera_distance(pct, true);
    });
    $('set-cam-dist-reset')?.addEventListener('click', () => {
      this.audio.click();
      this.set_camera_distance(135, true);
    });
    const onHandSizeInput = (e) => {
      const pct = parseInt(e.target.value, 10);
      this.set_hand_size(Number.isFinite(pct) ? pct : 100, true);
    };
    const onHandSizeReset = () => {
      this.audio.click();
      this.set_hand_size(100, true);
    };
    $('set-hand-size-range')?.addEventListener('input', onHandSizeInput);
    $('set-hand-size-reset')?.addEventListener('click', onHandSizeReset);
    for (const b of document.querySelectorAll('#set-orient button')) {
      b.addEventListener('click', () => this.set_orientation(b.dataset.orient || 'auto'));
    }
  }

  set_camera_distance(pct, save = false) {
    const val = Math.max(70, Math.min(160, Math.round((Number(pct) || 135) / 5) * 5));
    this.camera_distance = val;
    const range = $('set-cam-dist-range');
    if (range && range.value !== String(val)) range.value = String(val);
    const label = $('set-cam-dist-val');
    if (label) label.textContent = `${val}%`;
    this.world.set_camera_distance(val / 100);
    this.hud.layout_avatars();
    this.sync_hud();
    if (save) {
      try { localStorage.setItem('uno3d_cam_dist', String(val)); } catch (e) { /* sin memoria */ }
    }
  }

  set_hand_size(pct, save = false) {
    const raw = Number(pct);
    const val = Math.max(60, Math.min(200, Math.round((Number.isFinite(raw) ? raw : 100) / 5) * 5));
    this.hand_size_pct = val;
    const r = $('set-hand-size-range');
    if (r && r.value !== String(val)) r.value = String(val);
    const l = $('set-hand-size-val');
    if (l) l.textContent = `${val}%`;
    this.world.set_hand_size(val / 100);
    if (save) {
      try { localStorage.setItem('uno3d_hand_size_pct_v2', String(val)); } catch (e) { /* sin memoria */ }
    }
  }

  set_parallax_strength(pct, save = false) {
    const raw = Number(pct);
    const val = Math.max(0, Math.min(150, Math.round((Number.isFinite(raw) ? raw : 10) / 5) * 5));
    this.parallax_strength_pct = val;
    const range = $('set-parallax-range');
    if (range && range.value !== String(val)) range.value = String(val);
    const label = $('set-parallax-val');
    if (label) label.textContent = `${val}%`;
    this.world.set_parallax_strength(val / 100);
    if (save) {
      try { localStorage.setItem('uno3d_parallax_strength', String(val)); } catch (e) { /* sin memoria */ }
    }
  }

  set_show_fps(on, save = false) {
    this.show_fps = !!on;
    this.fps_frames = 0;
    this.fps_last = performance.now();
    if (save) {
      this.audio.click();
      try { localStorage.setItem('uno3d_show_fps', this.show_fps ? '1' : '0'); } catch (e) {}
    }
    const chk = $('set-fps');
    if (chk) chk.checked = this.show_fps;
    const badge = $('fps-counter');
    if (badge) {
      badge.classList.toggle('hidden', !this.show_fps);
      if (this.show_fps) badge.textContent = '-- FPS';
    }
    document.body.classList.toggle('show-fps', this.show_fps);
  }

  render_orientation(note = '') {
    const labels = { auto: 'Auto', portrait: 'Vertical', landscape: 'Horizontal' };
    const stateEl = $('set-orient-state');
    const noteEl = $('set-orient-note');
    if (stateEl) stateEl.textContent = labels[this.orientation] || 'Auto';
    if (noteEl) noteEl.textContent = note;
    for (const b of document.querySelectorAll('#set-orient button')) {
      b.classList.toggle('on', b.dataset.orient === this.orientation);
    }
  }

  async set_orientation(mode) {
    if (mode !== 'auto' && mode !== 'portrait' && mode !== 'landscape') mode = 'auto';
    this.audio.click();
    this.orientation = mode;
    try { localStorage.setItem('uno3d_orientacion', mode); } catch (e) { /* sin memoria */ }
    this.render_orientation();
    const is_mobile = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const res = await pwa.apply_orientation(mode, { fullscreen: is_mobile && mode !== 'auto' });
    this.world.resize();
    this.hud.layout_avatars();
    this.sync_hud();
    if (mode === 'auto') {
      this.render_orientation('Rotación libre según cómo sostengas el móvil.');
    } else if (res === 'ok') {
      this.render_orientation(mode === 'portrait' ? 'Bloqueado en vertical.' : 'Bloqueado en horizontal.');
    } else {
      this.render_orientation('Tu navegador no permite bloquear el giro aquí: gira el móvil o instálalo para fijarlo.');
    }
  }

  sync_sound_ui() {
    const on = this.audio.enabled && this.audio.volume > 0;
    const btn = $('btn-sound');
    if (btn) btn.textContent = `Sonido: ${on ? 'activado' : 'apagado'}`;
    const state = $('set-sound-state');
    if (state) state.textContent = on ? 'Activado 🔊' : 'Silencio 🔇';
    const icon = $('sound-icon');
    if (icon) icon.textContent = on ? '🔊' : '🔇';
  }

  set_volume(pct, save = false) {
    const val = this.audio.set_volume(pct);
    const range = $('set-volume-range');
    if (range && range.value !== String(val)) range.value = String(val);
    const label = $('set-volume-val');
    if (label) label.textContent = `${val}%`;
    if (save) {
      try { localStorage.setItem('uno3d_volume', String(val)); } catch (e) {}
    }
    this.sync_sound_ui();
  }

  init_music_ui() {
    const sel = $('set-music-select');
    if (!sel) return;
    sel.innerHTML = '';
    for (const t of MUSIC_TRACKS) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.icon} ${t.name}`;
      sel.appendChild(opt);
    }
  }

  can_edit_music() {
    return !this.online || !!this.online.is_leader;
  }

  sync_music_ui() {
    const chosen = get_music_track(this.music_track).id;
    const meta = get_music_track(chosen);
    const guest = !this.can_edit_music();
    const sel = $('set-music-select');
    if (sel) {
      if (sel.value !== chosen) sel.value = chosen;
      sel.disabled = guest;
    }
    const lbl = $('set-music-name');
    if (lbl) lbl.textContent = guest ? `${meta.name} ${meta.icon} (Sala)` : `${meta.name} ${meta.icon}`;
    const note = $('set-music-note');
    if (note) {
      note.textContent = guest
        ? 'En sala online solo quien creó la sala elige la música.'
        : '';
    }
  }

  set_music_track(id, opts = false) {
    const save = typeof opts === 'object' ? !!opts.save : !!opts;
    const from_remote = typeof opts === 'object' ? !!opts.from_remote : false;
    if (!from_remote && !this.can_edit_music()) {
      this.sync_music_ui();
      this.hud.toast('Solo quien creó la sala puede cambiar la música.');
      return this.music_track;
    }
    const chosen = this.music.set_track(id);
    this.music_track = chosen;
    if (!from_remote) {
      this.local_music_track = chosen;
      if (save) {
        try { localStorage.setItem('uno3d_music_track', chosen); } catch (e) {}
      }
      if (this.online && this.online.is_leader) this.online.set_music_track(chosen);
    }
    this.sync_music_ui();
    return chosen;
  }

  set_music_volume(pct, save = false) {
    const val = this.music.set_volume(pct);
    const range = $('set-music-vol-range');
    if (range && range.value !== String(val)) range.value = String(val);
    const lbl = $('set-music-vol-val');
    if (lbl) lbl.textContent = `${val}%`;
    if (save) {
      try { localStorage.setItem('uno3d_music_vol', String(val)); } catch (e) {}
    }
  }

  toggle_sound() {
    this.audio.unlock();
    const on = !this.audio.enabled;
    this.audio.set_enabled(on);
    this.music.sync_gain();
    try { localStorage.setItem('uno3d_sound_enabled', on ? '1' : '0'); } catch (e) {}
    this.sync_sound_ui();
    if (on) { this.music.start(); this.audio.click(); }
  }

  // ------------------------------------------------------------- escenarios
  /** Pinta la rejilla del selector, filtrada por la pestaña activa. */
  render_worlds() {
    const planetas = SCENARIOS.filter((s) => s.cat === 'planet').length;
    const interiores = SCENARIOS.length - planetas;
    for (const tab of document.querySelectorAll('#world-tabs .cat-tab')) {
      const f = tab.dataset.filter;
      if (f === 'all') tab.textContent = `Todos (${SCENARIOS.length})`;
      else if (f === 'planet') tab.textContent = `Planetas (${planetas})`;
      else if (f === 'interior') tab.textContent = `Mesas y Naves (${interiores})`;
    }
    const foot = document.querySelector('#menu .foot');
    if (foot) foot.textContent = `${SCENARIOS.length} escenarios 3D · Cartas con volumen · Interfaz en español`;
    const grid = $('worlds-grid');
    grid.innerHTML = '';
    const filtro = this.world_filter || 'all';
    for (const w of SCENARIOS) {
      if (filtro !== 'all' && w.cat !== filtro) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'world-card' + (w.id === this.scenario ? ' on' : '');
      b.dataset.world = w.id;
      const thumb = document.createElement('div');
      thumb.className = 'world-thumb';
      thumb.style.background = w.thumb;
      const pill = document.createElement('span');
      pill.className = 'cat-pill';
      pill.textContent = w.badge;
      const ico = document.createElement('span');
      ico.className = 'ico';
      ico.textContent = w.icon;
      const badge = document.createElement('span');
      badge.className = 'world-badge';
      badge.textContent = 'Activo';
      thumb.append(pill, ico, badge);
      const name = document.createElement('div');
      name.className = 'world-name';
      name.textContent = w.name;
      const sub = document.createElement('div');
      sub.className = 'world-sub';
      sub.textContent = w.subtitle;
      b.append(thumb, name, sub);
      b.addEventListener('click', () => {
        $('worlds').classList.remove('open');
        this.set_scenario(w.id);
      });
      grid.appendChild(b);
    }
  }

  set_scenario(id) {
    let e;
    try {
      e = this.world.set_scenario(id);
    } catch (err) {
      console.warn('Error al cambiar de escenario:', err);
      this.hud.toast('No se pudo cargar ese escenario.');
      return;
    }
    this.scenario = e.id;
    try { localStorage.setItem('uno3d_escenario', e.id); } catch (err) { /* sin memoria, da igual */ }
    $('set-world-name').textContent = `${e.name} ${e.icon}`;
    this.render_worlds();
    this.render_card_styles();
    try { this.audio.scenario(); } catch (err) { /* sin audio no pasa nada */ }
    this.hud.flash();
    this.hud.toast(`Escenario: ${e.name} ${e.icon}`);
    // Los rivales se sientan distinto sobre una mesa que sobre un planeta.
    if (this.session) {
      const st = this.session.state;
      for (let i = 0; i < st.player_count; i++) {
        if (i !== this.me) this.sync_table_seat(i);
      }
      this.hud.layout_avatars();
    }
  }

  sync_table_seat(i) {
    if (!this.session || i === this.me) return;
    const st = this.session.state;
    if (!st.hands || !st.hands[i]) return;
    const isPartner = this.me >= 0 && st.teams && can_team_mode(st.player_count)
      && i === partner_of(this.me, st.player_count) && !st.eliminated[i];
    this.world.sync_opponent(i, isPartner ? st.hands[i] : st.hands[i].length);
  }

  // ------------------------------------------------------- estilo de cartas
  can_edit_card_style() {
    return !this.online || !!this.online.is_leader;
  }

  open_card_styles() {
    if (!this.can_edit_card_style()) {
      this.hud.toast('Solo quien creó la sala puede cambiar el estilo de cartas.');
      return;
    }
    this.render_card_styles();
    $('card-styles').classList.add('open');
  }

  render_card_styles() {
    const planetas = CARD_STYLES.filter((s) => s.cat === 'planet').length;
    const interiores = CARD_STYLES.filter((s) => s.cat === 'interior').length;
    const especiales = CARD_STYLES.filter((s) => s.cat === 'special').length;
    for (const tab of document.querySelectorAll('#card-style-tabs .cat-tab')) {
      const f = tab.dataset.filter;
      if (f === 'all') tab.textContent = `Todos (${CARD_STYLES.length})`;
      else if (f === 'planet') tab.textContent = `Planetas (${planetas})`;
      else if (f === 'interior') tab.textContent = `Mesas y Naves (${interiores})`;
      else if (f === 'special') tab.textContent = `Especiales (${especiales})`;
    }
    const stylesBadge = $('menu-styles-badge');
    if (stylesBadge) stylesBadge.textContent = `🃏 ${CARD_STYLES.length} Estilos de Baraja`;
    const matchBtn = $('card-styles-match');
    if (matchBtn) {
      const match = get_card_style(this.scenario);
      const showMatch = this.can_edit_card_style() && match.scenario === this.scenario && match.id !== this.card_style;
      matchBtn.classList.toggle('hidden', !showMatch);
      if (showMatch) matchBtn.textContent = `Usar estilo del escenario (${match.icon})`;
    }
    const grid = $('card-styles-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const filtro = this.card_style_filter || 'all';
    for (const s of CARD_STYLES) {
      if (filtro !== 'all' && s.cat !== filtro) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'world-card' + (s.id === this.card_style ? ' on' : '');
      b.dataset.cardStyle = s.id;

      const thumb = document.createElement('div');
      thumb.className = 'world-thumb';
      thumb.style.background = s.thumb;

      const pill = document.createElement('span');
      pill.className = 'cat-pill';
      pill.textContent = s.badge || 'Estilo';

      const ico = document.createElement('span');
      ico.className = 'ico';
      ico.textContent = s.icon || '🃏';

      const mini = document.createElement('div');
      mini.className = 'style-mini-card';
      mini.style.background = s.colors?.[4] || '#121212';
      const oval = document.createElement('span');
      oval.className = 'style-mini-oval';
      oval.textContent = 'UNO';
      mini.appendChild(oval);

      const swatches = document.createElement('div');
      swatches.className = 'style-swatches';
      for (const ck of [CardColor.RED, CardColor.BLUE, CardColor.GREEN, CardColor.YELLOW]) {
        const sw = document.createElement('span');
        sw.className = 'style-swatch';
        sw.style.background = s.colors?.[ck] || '#888';
        swatches.appendChild(sw);
      }

      const badge = document.createElement('span');
      badge.className = 'world-badge';
      badge.textContent = 'Activo';

      thumb.append(pill, ico, swatches, mini, badge);

      const name = document.createElement('div');
      name.className = 'world-name';
      name.textContent = s.name;
      const sub = document.createElement('div');
      sub.className = 'world-sub';
      sub.textContent = s.subtitle;

      b.append(thumb, name, sub);
      b.addEventListener('click', () => {
        this.set_card_style(s.id);
        $('card-styles').classList.remove('open');
      });
      grid.appendChild(b);
    }
  }

  sync_card_style_ui() {
    const cs = get_card_style(this.card_style);
    const localCs = get_card_style(this.local_card_style);
    const guest = !this.can_edit_card_style();
    $('btn-cards')?.classList.toggle('hidden', guest);
    const setBtn = $('set-cards');
    if (setBtn) setBtn.disabled = guest;
    if ($('set-cards-name')) {
      $('set-cards-name').textContent = guest ? `${cs.name} ${cs.icon} (Sala)` : `${cs.name} ${cs.icon}`;
    }
    if ($('set-cards-note')) {
      $('set-cards-note').textContent = guest
        ? 'En sala online solo quien creó la sala elige el estilo de cartas.'
        : '';
    }
    if ($('lobby-style-name')) $('lobby-style-name').textContent = `${cs.name} ${cs.icon}`;
    if ($('lobby-cards')) $('lobby-cards').style.display = guest ? 'none' : '';
    if ($('bots-style-name')) $('bots-style-name').textContent = `${localCs.name} ${localCs.icon}`;
    for (const seg of document.querySelectorAll('.wheel-seg')) {
      const idx = parseInt(seg.dataset.color, 10);
      if (!Number.isInteger(idx) || idx < 0 || idx > 3) continue;
      const hex = (cs.colors && cs.colors[idx]) || FACE_HEX[idx];
      const label = (cs.colorNames && cs.colorNames[idx]) || FACE_NAMES[idx];
      seg.style.background = hex;
      const span = seg.querySelector('span');
      if (span) span.textContent = label;
    }
    if (guest) $('card-styles')?.classList.remove('open');
  }

  set_card_style(id, { from_remote = false, silent = false } = {}) {
    if (!from_remote && !this.can_edit_card_style()) {
      this.hud.toast('Solo quien creó la sala puede cambiar el estilo de cartas.');
      return null;
    }
    let cs;
    try {
      cs = this.world.set_card_style(id);
    } catch (err) {
      console.warn('Error al cambiar estilo de cartas:', err);
      this.hud.toast('No se pudo aplicar ese estilo de cartas.');
      return null;
    }
    this.card_style = cs.id;
    if (!from_remote) {
      this.local_card_style = cs.id;
      try { localStorage.setItem('uno3d_estilo_cartas', cs.id); } catch (err) { /* sin memoria */ }
      if (this.online && this.online.is_leader) this.online.set_card_style(cs.id);
    }
    this.sync_card_style_ui();
    this.render_card_styles();
    if (!silent) {
      try { this.audio.card_hit(); } catch (err) {}
      this.hud.toast(`Cartas: ${cs.name} ${cs.icon}`);
    }
    return cs;
  }

  // ------------------------------------------------------------------ eventos
  enqueue(ev) {
    // El anfitrion publica lo que acaba de pasar antes de pintarlo.
    if (this.online && this.online.is_host && ev && ev.length) this.online.broadcast(ev);
    if (!ev || !ev.length) { this.sync_all(); return; }
    this.queue.push(...ev);
    this.drain();
  }

  async drain() {
    if (this.draining || !this.session) return;
    const gen = this._drain_gen;
    this.draining = true;
    this.session.set_paused(true);
    this.hud.set_my_turn_cue(false);
    this.hud.show_color_wheel(false);
    this.hud.show_dialog(false);
    while (this.queue.length) {
      if (!this.session || gen !== this._drain_gen) break;
      const e = this.queue.shift();
      if (e.type === 'card_drawn') {
        const run = [e];
        while (this.queue.length && this.queue[0].type === 'card_drawn' && this.queue[0].player === e.player) {
          run.push(this.queue.shift());
        }
        await this.animate_draws(e.player, run, gen);
      } else {
        await this.play_event(e, gen);
      }
      if (gen !== this._drain_gen) return;
    }
    if (!this._fast_catchup) {
      while (this.session && gen === this._drain_gen && this.world.busy) await wait(0.04);
    }
    if (gen !== this._drain_gen) return;
    this._fast_catchup = false;
    this.draining = false;
    if (!this.session) return;
    this.sync_all();
    this.session.set_paused(false);
  }

  _update_seat_count(player, count) {
    if (!this.session || !Number.isInteger(player) || !Number.isInteger(count)) return;
    const st = this.session.state;
    if (player < 0 || player >= st.player_count) return;
    const isPartner = st.teams && can_team_mode(st.player_count)
      && player === partner_of(this.me, st.player_count) && !st.eliminated[player];
    if (player !== this.me && !isPartner) {
      this.world.sync_opponent(player, count);
    } else if (isPartner) {
      this.sync_table_seat(player);
    }
    const pin = this.hud.pins[player];
    if (pin) {
      this.hud.set_avatar(player, {
        count,
        turn: st.current === player && st.phase !== Phase.ROUND_OVER && st.phase !== Phase.GAME_OVER,
        elim: st.eliminated[player],
        afk: !!(this.session.is_afk && this.session.is_afk(player)),
        pickable: pin.pin.classList.contains('pickable'),
      });
    }
  }

  async play_event(e, gen = this._drain_gen) {
    if (!this.session || gen !== this._drain_gen) return;
    const st = this.session.state;
    const fast = this._fast_catchup || this.queue.length >= 6;
    switch (e.type) {
      case 'round_started': {
        if (fast) {
          this.world.hide_skip();
          this.sync_all();
          break;
        }
        // La mesa empieza vacia y las cartas salen del mazo, asiento por asiento.
        this.world.sync_discard([]);
        this.world.sync_hand([], new Set(), false);
        for (let i = 0; i < st.player_count; i++) if (i !== this.me) this.world.sync_opponent(i, 0);
        this.world.set_ring(st.active_color, st.direction);
        this.world.hide_skip();
        const dealt = 7 * st.player_count + 1;
        this.world.sync_deck(st.deck.length + dealt);
        await wait(0.2);
        if (!this.session) return;
        await this.world.animate_deal(st.player_count, 7);
        if (!this.session) return;
        for (let i = 0; i < st.player_count; i++) if (i !== this.me) this.sync_table_seat(i);
        // La mano aparece en cuanto aterriza el reparto, antes de la primera
        // del descarte: asi las cartas que vuelan se convierten en tu mano.
        this.sync_hud();
        this.world.sync_deck(st.deck.length);
        await this.world.animate_play(e.first_card, this.world.deck_top_position(), { opening: true });
        if (!this.session) return;
        this.world.sync_discard(st.discard.map((c) => c.to_dict()));
        this.audio.card_hit();
        this.world.pulse_ring();
        await wait(0.2);
        break;
      }
      case 'card_played': {
        const local = e.player === this.me;
        const card = CardData.from_dict(e.card);
        const startPose = local ? this.world.card_world_pose(card.id) : null;
        if (local) {
          // La carta sale de la mano antes de volar: si no, se veria dos veces.
          this.world.sync_hand(st.hands[this.me], new Set(), false);
        }
        if (Number.isInteger(e.hand_count)) this._update_seat_count(e.player, e.hand_count);
        else if (!local) this.sync_table_seat(e.player);
        if (fast) {
          this.audio.card_hit(card.draw_value >= 4 ? 1.25 : 0.9);
          this.world.sync_discard(st.discard.map((c) => c.to_dict()));
          if (card.type !== CardType.SKIP) this.world.hide_skip();
          break;
        }
        this.audio.card_toss();
        if (card.draw_value >= 4) { this.world.shake(0.22); this.audio.explosion(); }
        // Marca el sitio del golpe. Las cartas de castigo y las que cortan el
        // turno tienen que sentirse distintas de un numero cualquiera.
        const CORTA = [CardType.SKIP, CardType.REVERSE, CardType.SKIP_EVERYONE,
          CardType.DISCARD_ALL, CardType.WILD_COLOR_ROULETTE];
        if (card.is_draw || CORTA.includes(card.type)) {
          this.world.shockwave(card.is_wild ? st.active_color : card.color);
        }
        await this.world.animate_play(
          e.card,
          startPose ? startPose.pos : this.world.seat_world_position(e.player, 0.3),
          { fromSelf: local, startRot: startPose ? startPose.rot : undefined },
        );
        if (!this.session || gen !== this._drain_gen) return;
        this.audio.card_hit(card.is_draw || card.is_wild ? 1.22 : 1.0);
        this.world.sync_discard(st.discard.map((c) => c.to_dict()));
        // El cilindro de «saltado» solo se queda si la carta corta el turno.
        if (card.type !== CardType.SKIP) this.world.hide_skip();
        break;
      }
      case 'discard_all':
        this.hud.toast(`¡Descarta todo! ${e.cards.length} cartas más`);
        this.audio.discard_all(e.cards.length);
        this.world.sync_discard(st.discard.map((c) => c.to_dict()));
        if (e.player === this.me) this.world.sync_hand(st.hands[this.me], new Set(), false);
        if (Number.isInteger(e.hand_count)) this._update_seat_count(e.player, e.hand_count);
        else if (e.player !== this.me) this.sync_table_seat(e.player);
        if (!fast) await wait(0.15);
        break;
      case 'color_changed':
        this.world.set_ring(e.color, st.direction);
        this.world.color_burst(e.color, 40);
        this.audio.color_change(e.color);
        break;
      case 'direction_changed':
        this.world.set_ring(st.active_color, e.direction);
        this.hud.toast(e.direction > 0 ? 'Sentido horario ↻' : 'Sentido antihorario ↺');
        this.audio.reverse();
        if (!fast) await wait(0.12);
        break;
      case 'skipped':
        this.hud.stamp_skipped(e.player);
        this.world.show_skip(st.active_color, true, st.discard[st.discard.length - 1] || null);
        this.hud.burst('¡SALTADO!');
        this.audio.skip();
        if (!fast) await wait(0.2);
        break;
      case 'skip_everyone':
        this.hud.float(e.player, '¡Otra vez!');
        this.audio.skip();
        if (!fast) await wait(0.2);
        break;
      case 'penalty_changed':
        if (e.amount > 0) {
          this.hud.set_banner(`¡ACUMULACIÓN +${e.amount}!`);
          this.audio.stack_up(e.amount);
        }
        break;
      case 'hands_swapped':
        this.hud.float(e.a, '¡Cambio!');
        this.hud.float(e.b, '¡Cambio!');
        for (let i = 0; i < st.player_count; i++) {
          if (Array.isArray(e.counts) && Number.isInteger(e.counts[i])) this._update_seat_count(i, e.counts[i]);
          else this.sync_table_seat(i);
        }
        this.audio.shuffle();
        if (!fast) await wait(0.45);
        break;
      case 'hands_rotated':
        this.hud.toast('¡Las manos rotan!');
        for (let i = 0; i < st.player_count; i++) {
          if (Array.isArray(e.counts) && Number.isInteger(e.counts[i])) this._update_seat_count(i, e.counts[i]);
          else this.sync_table_seat(i);
        }
        this.audio.shuffle();
        if (!fast) await wait(0.45);
        break;
      case 'uno_window_opened':
        if (e.player !== this.me) this.hud.set_uno('catch');
        break;
      case 'uno_called':
        this.hud.float(e.player, '¡UNO!');
        if (e.player === this.me) this.hud.burst('¡UNO!');
        this.world.burst(CardColor.YELLOW, this.world.seat_world_position(e.player, 0.42), 50);
        this.audio.uno();
        if (!fast) await wait(0.3);
        break;
      case 'uno_caught':
        this.hud.toast(`¡PILLADO! ${this.session.names[e.target]} roba ${e.cards}`);
        this.audio.uno_caught();
        if (!fast) await wait(0.2);
        break;
      case 'uno_missed':
        this.hud.toast(`${this.session.names[e.player]} no dijo UNO: roba ${e.cards}`);
        this.audio.uno_caught();
        if (!fast) await wait(0.2);
        break;
      case 'challenge_resolved': {
        const lName = this.session.names[e.launcher] || 'El rival';
        const cName = this.session.names[e.challenger] || 'El retador';
        const amt = e.amount || 4;
        const fail = e.fail_penalty ?? (amt + (this.rules?.uno_penalty_cards ?? 2));
        const colName = (e.kind === 'color' && Number.isInteger(e.color))
          ? (FACE_NAMES[e.color] || COLOR_LABELS[e.color]).toLowerCase()
          : null;
        if (!e.challenged) {
          this.hud.toast(`${cName} aceptó y roba ${amt}`);
          this.audio.card_hit(0.9);
        } else if (e.success) {
          const what = colName ? `${lName} SÍ tenía una carta de color ${colName}.`
            : (e.one ? `${lName} SÍ tenía ${e.one}.` : `${lName} tenía la carta.`);
          this.hud.toast(`¡Desafío acertado! ${what} ${lName} roba ${amt}.`);
          this.audio.challenge(true);
        } else {
          const what = colName ? `${lName} NO tenía ninguna carta de color ${colName}.`
            : (e.neg ? `${lName} NO tenía ${e.neg}.` : `${lName} no la tenía.`);
          this.hud.toast(`Desafío fallido: ${what} ${cName} roba ${fail}.`);
          this.audio.challenge(false);
        }
        if (!fast) await wait(0.35);
        break;
      }
      case 'roulette_done':
        this.hud.toast(`Ruleta: ${e.count} cartas hasta sacar ${(FACE_NAMES[e.color] || COLOR_LABELS[e.color]).toLowerCase()}`);
        this.audio.roulette();
        if (!fast) await wait(0.2);
        break;
      case 'roulette_exhausted':
        this.hud.toast('Mazo agotado durante la ruleta');
        this.audio.block();
        break;
      case 'player_eliminated':
        this.hud.float(e.player, '¡Eliminado!');
        this.world.burst(CardColor.RED, this.world.seat_world_position(e.player, 0.42), 70);
        this.audio.eliminated();
        this.world.sync_opponent(e.player, 0);
        if (!fast) await wait(0.55);
        break;
      case 'deck_reshuffled':
        this.hud.toast('Se baraja el descarte');
        this.audio.shuffle();
        this.world.sync_deck(st.deck.length);
        this.world.sync_discard(st.discard.map((c) => c.to_dict()));
        break;
      case 'deck_empty':
        this.hud.toast('No quedan cartas para robar');
        this.audio.block();
        break;
      case 'jump_in':
        this.hud.toast('¡Jump-In!');
        this.audio.jump_in();
        break;
      case 'turn_timeout':
        this.hud.toast('Tiempo agotado');
        this.audio.timeout();
        break;
      case 'match_timeout':
        this.hud.toast('¡Se acabó el tiempo de la partida!');
        this.audio.timeout();
        break;
      case 'bot_takeover': {
        const name = this.session.names[e.player] || 'El jugador';
        if (e.player === this.me) {
          if (!e.active) {
            this._resuming_until = 0;
          }
          this.hud.toast(e.active
            ? 'Tardaste mucho: la IA juega por ti. Pulsa «Jugar» para volver.'
            : '¡Volviste a tomar el control!');
        } else {
          this.hud.toast(e.active
            ? `${name} tardó mucho: la IA juega por él`
            : `${name} volvió a jugar`);
        }
        this.sync_hud();
        break;
      }
      case 'drawn_playable':
        if (e.player === this.me) this.hud.toast('¡Jugaste la carta robada!');
        break;
      case 'turn_changed':
        this.world.pulse_ring();
        if (!fast && st.current === this.me && st.phase === Phase.PLAYING) {
          this.audio.turn_mine();
        }
        this.sync_hud();
        break;
      case 'round_over': {
        const teamsOn = !!(st.teams && can_team_mode(st.player_count));
        const wonByMe = e.winner === this.me
          || (teamsOn && team_of(e.winner, st.player_count) === team_of(this.me, st.player_count));
        if (wonByMe) this.audio.victory();
        else this.audio.defeat();
        if (!fast) await wait(0.5);
        if (!this.session) break;
        this.show_result(e);
        break;
      }
      case 'game_over':
        break;
      default:
        break;
    }
  }

  async animate_draws(player, run, gen = this._drain_gen) {
    if (!this.session || gen !== this._drain_gen) return;
    const st = this.session.state;
    const fast = this._fast_catchup || this.queue.length >= 6;
    if (run.length >= 2) this.hud.float(player, `+${run.length}`);
    if (fast) {
      const last = run[run.length - 1];
      this.world.sync_deck(last.deck_count);
      if (Number.isInteger(last.hand_count)) this._update_seat_count(player, last.hand_count);
      else if (player !== this.me) this.sync_table_seat(player);
      this.sync_hud();
      return;
    }
    for (let i = 0; i < run.length; i++) {
      if (!this.session || gen !== this._drain_gen) return;
      const e = run[i];
      this.world.sync_deck(e.deck_count);
      this.audio.draw_card(i);
      const mia = player === this.me;
      this.world.animate_draw(this.world.seat_world_position(player, 0.2),
        mia ? CardData.from_dict(e.card) : null, player);
      if (Number.isInteger(e.hand_count)) this._update_seat_count(player, e.hand_count);
      else if (!mia) this.sync_table_seat(player);
      await wait(0.08);                       // 0,08 s entre cartas
    }
    if (!this.session || gen !== this._drain_gen) return;
    await wait(0.2);
    if (!this.session || gen !== this._drain_gen) return;
    this.sync_hud();
  }

  // ------------------------------------------------------------------ sync
  sync_all() {
    if (!this.session) return;
    const st = this.session.state;
    this.world.sync_deck(st.deck.length);
    this.world.sync_discard(st.discard.map((c) => c.to_dict()));
    for (let i = 0; i < st.player_count; i++) if (i !== this.me) this.sync_table_seat(i);
    this.world.set_ring(st.active_color, st.direction);
    this.sync_hud();
  }

  sync_hud() {
    if (!this.session) return;
    const s = this.session, st = s.state, eng = s.engine;
    const afkRaw = !!(s.is_afk && s.is_afk(this.me));
    if (!afkRaw) this._resuming_until = 0;
    const is_my_afk = afkRaw
      && st.phase !== Phase.ROUND_OVER && st.phase !== Phase.GAME_OVER
      && !(this._resuming_until && Date.now() < this._resuming_until);
    const my_turn = !is_my_afk && st.phase === Phase.PLAYING && st.current === this.me;
    const playable = new Set(!is_my_afk && st.current === this.me ? eng.playable_ids(st, this.me) : []);
    this.world.sync_hand(st.hands[this.me], playable, my_turn);

    for (let i = 0; i < st.player_count; i++) {
      const is_actor = s.actor === i && !this.draining;
      this.hud.set_avatar(i, {
        count: st.hands[i].length,
        turn: st.current === i && st.phase !== Phase.ROUND_OVER && st.phase !== Phase.GAME_OVER,
        elim: st.eliminated[i],
        afk: !!(s.is_afk && s.is_afk(i)),
        pickable: !is_my_afk && st.phase === Phase.CHOOSING_SWAP_TARGET && st.resume && st.resume.player === this.me
          && i !== this.me && !st.eliminated[i],
        timer: is_actor ? { left: s.is_bot(i) ? -1 : s.timer, total: s.timer_total } : null,
      });
    }

    // Banner (se oculta si hay una modal encima: la rueda ya lleva su titulo)
    const chooser = st.pending_roulette ? st.current : (st.resume ? st.resume.player : -1);
    const forced_stack = !is_my_afk && eng.must_stack(st, this.me);
    const wheel = !is_my_afk && st.phase === Phase.CHOOSING_COLOR && chooser === this.me && !this.draining;
    const dlg = !is_my_afk && st.phase === Phase.CHALLENGING && st.challenge_data
      && st.challenge_data.target === this.me && !this.draining;
    const swap_pick = !is_my_afk && st.phase === Phase.CHOOSING_SWAP_TARGET && st.resume && st.resume.player === this.me;
    const my_action_turn = !is_my_afk && !this.draining && (my_turn || wheel || dlg || swap_pick);

    if (forced_stack) this.hud.set_banner(`¡ACUMULACIÓN +${st.pending_draw}! DEBES JUGAR TU CARTA`, my_action_turn);
    else if (st.pending_draw > 0) this.hud.set_banner(`¡ACUMULACIÓN +${st.pending_draw}!`, my_action_turn);
    else if (!is_my_afk && st.phase === Phase.CHOOSING_COLOR && chooser === this.me) this.hud.set_banner('ELIGE UN COLOR', my_action_turn);
    else if (swap_pick) this.hud.set_banner('ELIGE UN RIVAL', my_action_turn);
    else this.hud.set_banner(null, false);

    this.hud.set_my_turn_cue(my_action_turn);

    // Modales
    this.hud.show_color_wheel(wheel, st.pending_roulette ? 'RULETA: ELIGE UN COLOR' : 'ELIGE UN COLOR');
    if (dlg) {
      const cd = st.challenge_data;
      const lName = s.names[cd.launcher] || 'El rival';
      const amt = st.pending_draw || 4;
      const fail = amt + (this.rules?.uno_penalty_cards ?? 2);
      const anyText = (cd.kind === 'color' && Number.isInteger(cd.color))
        ? `alguna carta de color ${(FACE_NAMES[cd.color] || COLOR_LABELS[cd.color]).toLowerCase()}`
        : (cd.any || 'alguna carta del color anterior');
      const badgeBg = cd.kind === 'color' && Number.isInteger(cd.color)
        ? (FACE_HEX[cd.color] || '#dc2626')
        : (cd.kind === 'number' ? '#0f766e' : '#7c3aed');
      const r = parseInt(badgeBg.slice(1, 3), 16) || 0;
      const grn = parseInt(badgeBg.slice(3, 5), 16) || 0;
      const b = parseInt(badgeBg.slice(5, 7), 16) || 0;
      const luma = 0.299 * r + 0.587 * grn + 0.114 * b;
      const badgeFg = luma > 180 ? '#111827' : '#ffffff';
      const badgeText = cd.kind === 'color' && Number.isInteger(cd.color)
        ? `Color ${FACE_NAMES[cd.color] || COLOR_LABELS[cd.color]}`
        : (cd.kind === 'number' ? `Número ${cd.value}` : (cd.subject || 'Especial'));
      const stackCards = [...playable].map((id) => st.find_card(this.me, id)).filter(Boolean)
        .sort((a, b) => a.draw_value - b.draw_value);
      const stackLabel = (this.rules.stacking_enabled && stackCards.length > 0)
        ? `Jugar mi ${stackCards[0].label}` : null;
      this.hud.show_dialog(true, {
        title: `Comodín +4 (Acumulado +${amt})`,
        badge: badgeText,
        badge_bg: badgeBg,
        badge_fg: badgeFg,
        text: `¿Crees que ${lName} tiene ${anyText}?`,
        stakes: `Si aciertas, ${lName} roba ${amt}. Si fallas, robas ${fail}.`
          + (stackLabel ? ' O acumula con tu carta.' : ''),
        stack_label: stackLabel,
        accept_label: `Aceptar (+${amt})`,
      });
    } else {
      this.hud.show_dialog(false);
    }
    if (wheel || dlg) this.hud.set_banner(null, false);

    // Botones
    this.hud.set_afk_bar(is_my_afk);
    const w = st.uno_window;
    if (w && w.player !== this.me) this.hud.set_uno('catch');
    else if (st.hands[this.me].length <= 2 && st.hands[this.me].length > 0) this.hud.set_uno('hot');
    else this.hud.set_uno('off');
    const can_draw = my_turn && !st.has_drawn && !forced_stack && (st.pending_draw > 0 || playable.size === 0);
    this.hud.set_deck_hint(can_draw);
    this.hud.layout_avatars();
  }

  show_result(e) {
    const s = this.session, st = s.state;
    const final = st.phase === Phase.GAME_OVER;
    const isTeam = !!(st.teams && can_team_mode(st.player_count));
    const winTeam = isTeam ? team_of(e.winner, st.player_count) : -1;
    const myTeam = isTeam ? team_of(this.me, st.player_count) : -1;
    const winMembers = [];
    if (isTeam) {
      for (let i = 0; i < st.player_count; i++) if (team_of(i, st.player_count) === winTeam) winMembers.push(i);
    }
    const isTimeout = e.reason === 'match_timeout';
    const handPts = Array.isArray(e.hand_points) ? e.hand_points : null;
    const winTeamLabel = isTeam ? winMembers.map((i) => s.names[i]).join(' + ') : s.names[e.winner];
    $('result-title').textContent = isTimeout
      ? (isTeam
        ? (myTeam === winTeam ? '¡Tiempo! Tu equipo gana' : `¡Tiempo! Gana ${winTeamLabel}`)
        : (e.winner === this.me ? '¡Tiempo! Has ganado' : `¡Tiempo! Gana ${s.names[e.winner]}`))
      : (isTeam
        ? (myTeam === winTeam ? '¡Tu equipo ha ganado!' : `Gana ${winTeamLabel}`)
        : (e.winner === this.me ? '¡Has ganado!' : `Gana ${s.names[e.winner]}`));
    const baseSub = isTimeout
      ? `Se acabó el tiempo. Gana ${winTeamLabel} por tener menos puntos en la mano (+${e.points} pts).`
      : (final
        ? `${e.points} puntos en esta ronda. Partida terminada.`
        : `${e.points} puntos en esta ronda. Se juega hasta ${this.rules.win_points}.`);
    $('result-sub').textContent = baseSub;
    const box = $('result-scores');
    box.innerHTML = '';
    const order = handPts
      ? st.scores.map((v, i) => [i, v]).sort((a, b) => {
          const wa = isTeam ? team_of(a[0], st.player_count) === winTeam : a[0] === e.winner;
          const wb = isTeam ? team_of(b[0], st.player_count) === winTeam : b[0] === e.winner;
          if (wa !== wb) return wa ? -1 : 1;
          return (handPts[a[0]] || 0) - (handPts[b[0]] || 0);
        })
      : st.scores.map((v, i) => [i, v]).sort((a, b) => b[1] - a[1]);
    for (const [i, v] of order) {
      const row = document.createElement('div');
      const isWinRow = isTeam ? team_of(i, st.player_count) === winTeam : i === e.winner;
      row.className = 'score-row' + (isWinRow ? ' win' : '');
      const teamTag = isTeam ? ` · Pareja ${team_of(i, st.player_count) + 1}` : '';
      const who = document.createElement('span');
      who.textContent = `${s.names[i]}${teamTag}${st.eliminated[i] ? ' (eliminado)' : ''}`;
      const pts = document.createElement('span');
      pts.textContent = handPts ? `${handPts[i]} en mano · ${v} pts` : `${v} pts`;
      row.append(who, pts);
      box.appendChild(row);
    }
    this.render_wins($('result-wins'), final && this.online ? this.online.lobby_info().wins : []);
    // Quien no manda en la sala no reparte la ronda siguiente: la pide.
    const guest = !!(this.online && !this.online.is_leader);
    $('btn-next').style.display = final || guest ? 'none' : '';
    $('btn-again').style.display = final && !this.online ? '' : 'none';
    $('btn-to-lobby').style.display = final && this.online ? '' : 'none';
    $('btn-tomenu').textContent = this.online ? 'Salir al menú' : 'Menú';
    if (final && this.online) {
      $('result-sub').textContent = guest
        ? `${baseSub} Puedes volver a la misma sala o salir.`
        : `${baseSub} Vuelve a la sala para jugar otra o invitar a más amigos.`;
    } else if (guest && !final) {
      $('result-sub').textContent += ' Esperando a quien creó la sala.';
    }
    $('result').classList.remove('hidden');
  }

  // ------------------------------------------------------------------ bucle
  loop() {
    const now = performance.now();
    const dt = Math.min((now - this.last_t) / 1000, 0.05);
    this.last_t = now;
    if (this.session && !this.draining) {
      const ev = this.session.tick(dt);
      if (ev.length) this.enqueue(ev);
      else if (now - (this._last_hud_tick || 0) >= 100) {
        this._last_hud_tick = now;
        this.tick_hud();
      }
    } else if (this.session && this.draining) {
      if (typeof this.session.tick_match_only === 'function') this.session.tick_match_only(dt);
      if (now - (this._last_hud_tick || 0) >= 100) {
        this._last_hud_tick = now;
        this.hud.set_match_timer(this.session.match_timer);
      }
    }
    this.world.render(dt);
    // Red de seguridad para el aviso de soltar: si por lo que sea no queda
    // ningun arrastre vivo, el aviso se va. Se mira el cambio, no se escribe
    // en el DOM en cada fotograma.
    const arrastrando = !!this.world.dragging;
    if (arrastrando !== this.drop_visible) {
      this.drop_visible = arrastrando;
      this.hud.set_drop_hint(arrastrando);
    }
    // Los avatares son DOM pegados a sitios de la mesa: si la camara gira hay
    // que recolocarlos, pero en reposo basta con hacerlo ~10 veces por segundo.
    if (this.world.camera_moved) {
      this.world.camera_moved = false;
      const idleCam = !this.world.parallax_hold && this.world.parallax.x === 0 && this.world.parallax.y === 0;
      if (this.session && (!idleCam || now - this._last_av_layout >= 100)) {
        this._last_av_layout = now;
        this.hud.layout_avatars();
      }
    }
    if (this.show_fps) {
      this.fps_frames++;
      const elapsed = now - this.fps_last;
      if (elapsed >= 400) {
        const fps = Math.round((this.fps_frames * 1000) / elapsed);
        const badge = $('fps-counter');
        if (badge) badge.textContent = `${fps} FPS`;
        this.fps_frames = 0;
        this.fps_last = now;
      }
    }
    requestAnimationFrame(() => this.loop());
  }

  tick_hud() {
    const s = this.session;
    if (!s) {
      this.hud.set_timer(null);
      this.hud.set_match_timer(-1);
      return;
    }
    this.hud.set_match_timer(s.match_timer);
    if (s.actor < 0) { this.hud.set_timer(null); return; }
    if (s.is_bot(s.actor)) { this.hud.set_timer(`${s.names[s.actor]} está pensando…`); }
    else if (s.timer >= 0) this.hud.set_timer(`${Math.ceil(s.timer)} s`);
    else this.hud.set_timer(null);
    const p = this.hud.pins[s.actor];
    if (p && !s.is_bot(s.actor)) {
      this.hud.set_avatar(s.actor, {
        count: s.state.hands[s.actor].length,
        turn: s.state.current === s.actor && s.state.phase !== Phase.ROUND_OVER && s.state.phase !== Phase.GAME_OVER,
        elim: s.state.eliminated[s.actor],
        afk: !!(s.is_afk && s.is_afk(s.actor)),
        pickable: p.pin.classList.contains('pickable'),
        timer: { left: s.timer, total: s.timer_total },
      });
    }
  }
}

function wait(sec) { return new Promise((r) => setTimeout(r, sec * 1000)); }

try {
  window.game = new Game();
  // Marca para el guardian de index.html: a partir de aqui un fallo ya no es
  // un arranque con la cache envenenada, asi que no hay que recargar nada.
  window.__arrancado = true;
} catch (err) {
  // Sin WebGL no hay mesa 3D. El aviso lo pinta el guardian que index.html
  // instala antes de este modulo, para que el mensaje sea siempre el mismo.
  console.error(err);
  const falta_webgl = !document.createElement('canvas').getContext('webgl2');
  window.__crash(
    falta_webgl ? 'No se puede dibujar la mesa 3D' : 'El juego no pudo arrancar',
    falta_webgl
      ? 'Este navegador no tiene WebGL 2. Prueba con Chrome, Edge, Firefox o Safari actualizados, y comprueba que la aceleración por hardware esté activada.'
      : 'Algo falló al preparar la partida.',
    String((err && err.stack) || (err && err.message) || err));
}
