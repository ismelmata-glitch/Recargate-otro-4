// Pruebas del protocolo de sala en linea. Ejecutar: node tests/run_net_tests.mjs
//
// No hay navegador: se inyecta un transporte falso con la misma interfaz que
// `room`, de modo que se prueba el protocolo entero (vestibulo, reparto,
// redaccion, manos cifradas, espejo y resincronizacion) sin pintar nada.

import { set_transport_factory } from '../src/net_room.js';
import { NetworkManager, redact, restore, MirrorSession } from '../src/network_manager.js';
import { RuleSettings } from '../src/rule_settings.js';
import { Phase } from '../src/game_state.js';

let pass = 0, fail = 0;
const failures = [];
async function test(name, fn) {
  try { await fn(); pass++; }
  catch (e) { fail++; failures.push(`${name}: ${e.message}`); }
}
function ok(c, m) { if (!c) throw new Error(m || 'esperaba verdadero'); }
function eq(a, b, m) { if (a !== b) throw new Error(`${m || ''} esperaba ${b}, obtuve ${a}`); }
const tick = (n = 4) => new Promise((r) => setTimeout(r, n));

// --------------------------------------------------- transporte de mentira
class Hub {
  constructor() { this.nodes = []; this.sent = 0; this.drop = null; }
  make(name) {
    const t = new FakeTransport(this, name);
    this.nodes.push(t);
    this.announce();
    return t;
  }
  announce() {
    const list = this.nodes.map((n) => ({ id: n.id, name: n.pres.name || '', pub: n.pres.pub || null }));
    for (const n of this.nodes) n._peers(list.map((p) => ({ ...p, you: p.id === n.id })));
  }
  deliver(from, topic, data) {
    this.sent += 1;
    if (this.drop && this.drop(topic, this.sent)) return;      // perdida simulada
    const copy = JSON.parse(JSON.stringify(data));             // el canal serializa
    for (const n of this.nodes) if (n.id !== from) n._in(topic, copy, from);
  }
  remove(id) { this.nodes = this.nodes.filter((n) => n.id !== id); this.announce(); }
}

class FakeTransport {
  constructor(hub, id) {
    this.kind = 'fake'; this.hub = hub; this.id = id;
    this.handlers = new Map(); this.peer_cbs = new Set(); this.pres = {}; this.list = [];
  }
  emit(topic, data) { this.hub.deliver(this.id, topic, data); }
  on(topic, fn) {
    if (!this.handlers.has(topic)) this.handlers.set(topic, new Set());
    this.handlers.get(topic).add(fn);
    return () => this.handlers.get(topic).delete(fn);
  }
  presence(patch) { Object.assign(this.pres, patch); this.hub.announce(); }
  onPeers(fn) { this.peer_cbs.add(fn); fn(this.list); return () => this.peer_cbs.delete(fn); }
  peers() { return this.list; }
  leave() { this.hub.remove(this.id); }
  _in(topic, data, from) { for (const fn of this.handlers.get(topic) || []) fn(data, from); }
  _peers(list) { this.list = list; for (const fn of this.peer_cbs) fn(list); }
}

function spy(label) {
  const log = { lobby: [], start: [], events: [], state: 0, errors: [] };
  return {
    log,
    cb: {
      on_lobby: (i) => log.lobby.push(i),
      on_start: (i) => log.start.push(i),
      // Copia la invariante de main.js: lo que el anfitrion aplica, lo publica.
      on_events: (ev) => { log.events.push(...ev); if (log.host && ev.length) log.host.broadcast(ev); },
      on_state: () => { log.state += 1; },
      on_error: (t) => log.errors.push(`${label}: ${t}`),
    },
  };
}

/** Monta una sala: un anfitrion y `guests` invitados, ya dentro. */
async function room(guests, rules = RuleSettings.classic()) {
  const hub = new Hub();
  let next = 0;
  const names = ['Ana', 'Bruno', 'Cris', 'Dani'];
  set_transport_factory(() => hub.make(`p${next++}`));
  const sp = [spy('Ana')];
  const host = new NetworkManager(sp[0].cb);
  sp[0].log.host = host;
  await host.create(names[0], rules);
  const clients = [];
  for (let i = 1; i <= guests; i++) {
    const s = spy(names[i]);
    sp.push(s);
    const c = new NetworkManager(s.cb);
    await c.join(host.code, names[i]);
    clients.push(c);
    await tick();
  }
  await tick(20);
  return { hub, host, clients, spies: sp };
}

// ======================================================= 1. redaccion pura
await test('redact quita la semilla y la carta robada', () => {
  const ev = [
    { type: 'round_started', seed: 12345, first_card: { id: 'c1' } },
    { type: 'card_drawn', player: 2, card: { id: 'c9' } },
    { type: 'turn_changed', player: 3 },
  ];
  const { pub, secrets } = redact(ev);
  eq(pub[0].seed, undefined, 'la semilla sale en claro');
  eq(pub[0].first_card.id, 'c1', 'la primera carta si es publica');
  eq(pub[1].card, undefined, 'la carta robada sale en claro');
  eq(secrets[2].length, 1, 'el secreto no va al asiento que roba');
  eq(secrets[2][0].card.id, 'c9');
  eq(pub[2].player, 3, 'los eventos publicos se mantienen');
  eq(ev[0].seed, 12345, 'redact no debe tocar el original');
});

await test('restore devuelve solo lo que me tocaba', () => {
  const ev = [{ type: 'card_drawn', player: 1 }, { type: 'card_drawn', player: 2 }];
  const back = restore(ev, [{ i: 1, card: { id: 'c9' } }]);
  eq(back[0].card, undefined, 'no deberia rellenar la ajena');
  eq(back[1].card.id, 'c9');
});

// ======================================================== 2. vestibulo
await test('el invitado entra y recibe asiento, reglas y lista', async () => {
  const { host, clients, spies } = await room(2);
  eq(host.seats.length, 3, 'sillas en el anfitrion');
  eq(clients[0].me_seat, 1, 'asiento del primer invitado');
  eq(clients[1].me_seat, 2, 'asiento del segundo invitado');
  eq(clients[1].seats[0].name, 'Ana', 'el invitado ve al anfitrion');
  ok(spies[2].log.errors.length === 0, 'errores: ' + spies[2].log.errors.join('; '));
  ok(clients[0].host_id === host.transport.id, 'el invitado no identifico al anfitrion');
});

await test('las reglas del anfitrion llegan a los invitados', async () => {
  const { host, clients } = await room(1);
  const r = RuleSettings.no_mercy();
  host.set_rules(r);
  await tick(20);
  eq(clients[0].rules.deck_type, r.deck_type, 'tipo de baraja');
  eq(clients[0].rules.preset_name, 'No Mercy');
});

await test('solo quien crea la sala elige el estilo de cartas y se sincroniza', async () => {
  const { host, clients } = await room(1);
  host.set_card_style('neon');
  await tick(20);
  eq(host.card_style, 'neon', 'estilo en anfitrion');
  eq(clients[0].card_style, 'neon', 'estilo recibido por el invitado');
  clients[0].set_card_style('dorado');
  await tick(20);
  eq(host.card_style, 'neon', 'un invitado no puede cambiar las cartas');
  eq(clients[0].card_style, 'neon', 'invitado mantiene el estilo del anfitrion');
});

await test('solo quien crea la sala elige la musica y se sincroniza', async () => {
  const { host, clients } = await room(1);
  eq(host.music_track, 'zelda_overworld', 'musica predeterminada en anfitrion');
  eq(clients[0].music_track, 'zelda_overworld', 'musica predeterminada en invitado');
  host.set_music_track('bosque_hada');
  await tick(20);
  eq(host.music_track, 'bosque_hada', 'musica en anfitrion');
  eq(clients[0].music_track, 'bosque_hada', 'musica recibida por el invitado');
  clients[0].set_music_track('taberna_real');
  await tick(20);
  eq(host.music_track, 'bosque_hada', 'un invitado no puede cambiar la musica');
  eq(clients[0].music_track, 'bosque_hada', 'invitado mantiene la musica del anfitrion');
});

await test('la sala llena rechaza a quien sobra', async () => {
  const hub = new Hub();
  let next = 0;
  set_transport_factory(() => hub.make(`q${next++}`));
  const host = new NetworkManager(spy('Ana').cb);
  await host.create('Ana', RuleSettings.classic());
  const made = [];
  for (const n of ['B', 'C', 'D', 'E', 'F']) {
    const c = new NetworkManager(spy(n).cb);
    await c.join(host.code, n);
    made.push(c);
    await tick();
  }
  const s = spy('G');
  const extra = new NetworkManager(s.cb);
  await extra.join(host.code, 'G');
  await tick(30);
  eq(host.seats.length, 6, 'el anfitrion no acepto hasta seis');
  ok(s.log.errors.some((t) => t.includes('llena')), 'no aviso de sala llena: ' + s.log.errors.join('; '));
});

await test('sala de 6 jugadores con 2 humanos y 4 bots arranca y sincroniza', async () => {
  const { host, clients, spies } = await room(1);
  host.start(6);                                  // 2 personas + 4 bots
  await tick(20);
  eq(host.session.state.player_count, 6, 'sillas');
  eq(host.session.bot_seats.filter(Boolean).length, 4, 'bots');
  const botNames = host.seats.filter((s) => s.bot).map((s) => s.name);
  eq(botNames.join(','), 'Teo,Lia,Max,Sol', 'nombres de bots');
  ok(spies[1].log.start.length === 1, 'el invitado no arranco');

  await host.broadcast(host.session.start_round());
  await tick(30);

  const c = clients[0];
  eq(c.mirror.state.player_count, 6, 'espejo player_count');
  eq(c.mirror.state.hands[c.me_seat].length, 7, 'mi mano');
  for (let i = 0; i < 6; i++) {
    eq(c.mirror.state.hands[i].length, 7, `mano de asiento ${i}`);
    if (i !== c.me_seat) ok(c.mirror.state.hands[i].every((x) => x.id.startsWith('h')), `filtrada mano ${i}`);
  }
});

// ======================================================= 3. partida en linea
await test('reparto: el espejo del invitado cuadra con el anfitrion', async () => {
  const { host, clients, spies } = await room(2);
  host.start(4);                                  // 3 personas + 1 bot
  await tick(20);
  eq(host.session.state.player_count, 4, 'sillas');
  eq(host.session.bot_seats.filter(Boolean).length, 1, 'bots');
  ok(spies[1].log.start.length === 1, 'el invitado no arranco');

  const ev = host.session.start_round();
  await host.broadcast(ev);
  await tick(30);

  const c = clients[0];
  const mine = c.mirror.state.hands[c.me_seat];
  eq(mine.length, 7, 'mi mano');
  eq(mine[0].id, host.session.state.hands[1][0].id, 'mi mano no coincide con la real');
  eq(c.mirror.state.hands[0].length, 7, 'cuenta ajena');
  ok(c.mirror.state.hands[0].every((x) => x.id.startsWith('h')), 'identidad de cartas ajenas filtrada');
  ok(c.mirror.state.deck.every((x) => x.id.startsWith('h')), 'identidad del mazo filtrada');
  eq(c.mirror.state.top.id, host.session.state.top.id, 'carta superior');
  eq(c.mirror.state.phase, host.session.state.phase, 'fase');
  eq(c.mirror.state.current, host.session.state.current, 'turno');
  eq(c.mirror.state.seed, 0, 'la semilla llego al cliente');
  const started = spies[1].log.events.find((e) => e.type === 'round_started');
  ok(started, 'no llego round_started');
  eq(started.seed, undefined, 'la semilla viajo dentro del evento');
});

await test('un invitado no puede abrir la mano de otro', async () => {
  const { host, clients } = await room(2);
  host.start(3);
  await host.broadcast(host.session.start_round());
  await tick(30);
  // Cris intenta leer el sobre dirigido a Bruno.
  const sealed = await host._seal_hands();
  const para_bruno = sealed[host.seats[1].id];
  ok(para_bruno && para_bruno.box, 'la mano no viajo cifrada');
  const { unseal } = await import('../src/secret_hand.js');
  const robado = await unseal(clients[1].keys, clients[1].host_pub, para_bruno);
  eq(robado, null, 'Cris pudo abrir la mano de Bruno');
});

await test('una intencion del invitado la aplica el anfitrion', async () => {
  const { host, clients } = await room(1);
  host.start(2);
  await host.broadcast(host.session.start_round());
  await tick(30);
  const st = host.session.state;
  // Fuerza el turno del invitado para que su intencion sea valida.
  st.current = 1;
  st.has_drawn = false;
  const antes = st.hands[1].length;
  clients[0].send_intent('draw', {});
  await tick(30);
  eq(host.session.state.hands[1].length, antes + 1, 'el anfitrion no aplico el robo');
  eq(clients[0].mirror.state.hands[1].length, antes + 1, 'el espejo no se entero');
});

await test('una intencion desde el asiento equivocado se ignora', async () => {
  const { host, clients } = await room(1);
  host.start(2);
  await host.broadcast(host.session.start_round());
  await tick(30);
  const st = host.session.state;
  st.current = 0;                                  // le toca al anfitrion
  const antes = JSON.stringify(st.hands.map((h) => h.length));
  clients[0].send_intent('draw', {});              // el invitado roba fuera de turno
  await tick(30);
  eq(JSON.stringify(host.session.state.hands.map((h) => h.length)), antes, 'robo fuera de turno');
});

await test('un intento de suplantar otro asiento no cuela', async () => {
  const { host, clients } = await room(2);
  host.start(3);
  await host.broadcast(host.session.start_round());
  await tick(30);
  const st = host.session.state;
  st.current = 1;                                  // le toca a Bruno
  const antes = st.hands[1].length;
  // Cris manda la intencion diciendo que es Bruno.
  clients[1].transport.emit('intent', { to: host.transport.id, from: host.seats[1].id, kind: 'draw' });
  await tick(30);
  eq(host.session.state.hands[1].length, antes, 'el anfitrion creyo el remitente falso');
});

await test('un lote perdido provoca resincronizacion', async () => {
  const { hub, host, clients } = await room(1);
  host.start(2);
  await host.broadcast(host.session.start_round());
  await tick(30);
  const seq0 = clients[0].seq;
  hub.drop = (topic) => topic === 'events';        // se cae el siguiente lote
  host.session.state.current = 0;
  await host.broadcast(host.session.draw(0));
  await tick(20);
  eq(clients[0].seq, seq0, 'el cliente aplico un lote que no recibio');
  hub.drop = null;
  host.session.state.current = 0;
  await host.broadcast(host.session.draw(0));
  await tick(40);                                   // pide full y se pone al dia
  eq(clients[0].seq, host.seq, 'el cliente no se puso al dia');
  eq(clients[0].mirror.state.hands[0].length, host.session.state.hands[0].length, 'cuentas tras resincronizar');
  eq(clients[0].mirror.state.top.id, host.session.state.top.id, 'descarte tras resincronizar');
});

await test('quien se va deja su silla a un bot', async () => {
  const { host, clients } = await room(2);
  host.start(3);
  await host.broadcast(host.session.start_round());
  await tick(20);
  eq(host.session.bot_seats.filter(Boolean).length, 0, 'empieza sin bots');
  clients[1].close();
  await tick(30);
  ok(host.session.bot_seats[2], 'la silla de Cris no la cubrio un bot');
  ok(host.seats[2].bot, 'el vestibulo no marca la silla como bot');
});

await test('el fin de ronda llega al invitado y solo el anfitrion sigue', async () => {
  const r = RuleSettings.classic();
  r.win_points = 500;                              // asi hay ronda siguiente
  const { host, clients, spies } = await room(1, r);
  host.start(2);
  await host.broadcast(host.session.start_round());
  await tick(30);
  // Deja al anfitrion con una sola carta y hazle ganar la ronda.
  const st = host.session.state;
  st.current = 0;
  st.has_drawn = false;
  st.drawn_card_id = null;
  const keep = st.hands[0][0];
  keep.color = st.active_color;
  keep.type = 0;
  keep.value = st.top.is_number ? st.top.value : 5;
  if (!st.top.is_number) { st.discard[st.discard.length - 1].type = 0; st.discard[st.discard.length - 1].value = 5; }
  st.hands[0] = [keep];
  const ev = host.session.play_card(0, keep.id);
  ok(ev.some((e) => e.type === 'round_over'), 'no hubo fin de ronda: ' + ev.map((e) => e.type).join(','));
  await host.broadcast(ev);
  await tick(30);
  const over = spies[1].log.events.find((e) => e.type === 'round_over');
  ok(over, 'el invitado no recibio round_over');
  eq(over.winner, 0, 'ganador');
  // Un invitado no puede empezar la ronda siguiente.
  eq(host.session.state.phase, Phase.ROUND_OVER, 'deberia quedar ronda por jugar');
  const ronda = host.session.state.round_number;
  clients[0].send_intent('next_round', {});
  await tick(30);
  eq(host.session.state.round_number, ronda, 'un invitado lanzo la ronda siguiente');
  // El anfitrion si puede.
  await host.broadcast(host.session.next_round());
  await tick(30);
  eq(host.session.state.round_number, ronda + 1, 'el anfitrion no pudo seguir');
  eq(clients[0].mirror.state.round_number, ronda + 1, 'el espejo no vio la ronda nueva');
  eq(clients[0].mirror.state.hands[1].length, 7, 'el invitado no recibio mano nueva');
});

await test('el espejo interpola el reloj pero no inventa eventos', () => {
  const m = new MirrorSession(2, RuleSettings.classic(), ['Ana', 'Bruno'], 1);
  m.apply_public({ phase: Phase.PLAYING, current: 0, counts: [7, 7], deck_count: 10, timer: 20, timer_total: 20, bots: [false, false] });
  eq(m.tick(1).length, 0, 'el espejo genero eventos');
  eq(Math.round(m.timer), 19, 'el reloj no bajo');
  m.set_paused(true);
  m.tick(5);
  eq(Math.round(m.timer), 19, 'el reloj corrio en pausa');
  eq(m.is_bot(0), false);
});

await test('parejas en red: 2 humanos frente a frente, cartas visibles solo para pareja, victorias y reconexion en curso', async () => {
  const { host, clients, spies } = await room(1);
  host.set_teams(true);
  host.set_pair_humans(true);
  await tick(20);
  eq(clients[0].teams, true, 'el invitado ve teams activo');
  host.start(4);
  await tick(20);
  eq(host.session.state.teams, true, 'la sesion arranca en modo parejas');
  eq(host.me_seat, 0, 'anfitrion en asiento 0');
  eq(clients[0].me_seat, 2, 'pareja humana sentada enfrente en asiento 2');

  await host.broadcast(host.session.start_round());
  await tick(30);

  // Privacidad de pareja: Bruno (asiento 2) ve las cartas reales de Ana (asiento 0) y no las de los rivales bots (1 y 3).
  const brunoMirror = clients[0].mirror;
  eq(brunoMirror.partner_seat, 0, 'pareja detectada en espejo');
  eq(brunoMirror.state.hands[0][0].id, host.session.state.hands[0][0].id, 'el compañero ve la mano real');
  ok(brunoMirror.state.hands[1].every((c) => String(c.id).startsWith('h')), 'rival 1 sigue oculto');
  ok(brunoMirror.state.hands[3].every((c) => String(c.id).startsWith('h')), 'rival 3 sigue oculto');

  // Victorias acumuladas por pareja sobreviven al regreso a sala.
  const st = host.session.state;
  st.current = 0;
  st.has_drawn = false;
  st.drawn_card_id = null;
  const winCard = st.hands[0][0];
  winCard.color = st.active_color;
  winCard.type = 0;
  winCard.value = st.top.is_number ? st.top.value : 5;
  if (!st.top.is_number) { st.discard[st.discard.length - 1].type = 0; st.discard[st.discard.length - 1].value = 5; }
  st.hands[0] = [winCard];
  await host.broadcast(host.session.play_card(0, winCard.id));
  await tick(20);
  const wins = host.lobby_info().wins;
  eq(wins.length, 1, 'hay una entrada de victoria');
  eq(wins[0].label, 'Ana + Bruno', 'nombre combinado de la pareja');
  eq(wins[0].wins, 1, 'contador en 1 victoria');

  host.return_to_lobby();
  await tick(20);
  eq(clients[0].lobby_info().wins[0].wins, 1, 'el contador sobrevive al volver a la sala');
  eq(host.lobby_info().seat_count, 4, 'la cantidad de asientos sobrevive al volver a la sala');
  eq(clients[0].lobby_info().seat_count, 4, 'los invitados reciben seat_count conservado');
  ok(host.lobby_info().teams, 'el modo parejas sobrevive al volver a la sala');

  // Partida 2 y reconexion por codigo y nombre con partida en curso.
  host.start(4);
  await host.broadcast(host.session.start_round());
  await tick(30);
  const savedCardId = host.session.state.hands[2][0].id;
  clients[0].close();
  await tick(20);
  ok(host.session.bot_seats[2], 'IA toma el sitio al desconectar');

  const rejoined = new NetworkManager(spy('BrunoRejoin').cb);
  await rejoined.join(host.code, 'Bruno');
  await tick(40);
  eq(rejoined.me_seat, 2, 'recupera su asiento 2 al unirse por codigo con partida en curso');
  ok(!host.session.bot_seats[2], 'el asiento vuelve a humano al reconectar');
  eq(rejoined.mirror.state.hands[2][0].id, savedCardId, 'recupera sus cartas reales');
  eq(rejoined.mirror.state.hands[0][0].id, host.session.state.hands[0][0].id, 'recupera tambien las cartas de su pareja');
  rejoined.close();
});

await test('relevo AFK con todos los bots jugando permite volver con resume_play y jugar en turno', async () => {
  const { host, clients } = await room(1);
  host.start(4); // 2 humanos (0, 1) + 2 bots (2, 3)
  await host.broadcast(host.session.start_round());
  await tick(30);

  // Ambos humanos caen AFK por timeout (ahora los 4 asientos juegan con bot).
  for (let guard = 0; guard < 12 && (!host.session.is_afk(0) || !host.session.is_afk(1)); guard++) {
    const ev = host.session.tick(20.5);
    if (ev.length) await host.broadcast(ev);
  }
  ok(host.session.is_afk(0) && host.session.is_afk(1), 'ambos humanos pasan a modo bot por AFK');
  ok(host.session.bot_seats.every(Boolean), 'los 4 asientos estan jugando como bots');

  // Avanzan varias jugadas en automatico con todos como bots.
  for (let t = 0; t < 6; t++) {
    const ev = host.session.tick(1.2);
    if (ev.length) await host.broadcast(ev);
  }

  // Invitado envia resume_play y recupera el control humano.
  clients[0].send_intent('resume_play', {});
  await tick(30);
  eq(host.session.is_afk(1), false, 'el invitado dejo de estar AFK');
  eq(host.session.is_bot(1), false, 'el invitado volvio a humano en anfitrion');
  eq(clients[0].mirror.is_afk(1), false, 'el espejo del invitado refleja la vuelta');

  // Si es su turno (o al llegar su turno), puede robar/jugar sin bloqueo.
  host.session.state.current = 1;
  host.session.state.phase = Phase.PLAYING;
  host.session.state.has_drawn = false;
  host.session.state.pending_draw = 0;
  host.session.state.pending_draw_value = 0;
  host.session._rearm();
  const antes = host.session.state.hands[1].length;
  clients[0].send_intent('draw', {});
  await tick(30);
  eq(host.session.state.hands[1].length, antes + 1, 'el humano vuelve a poder jugar al tomar control');
});

await test('rafaga rapida de broadcasts con todos en bot no desincroniza espejo ni on_state', async () => {
  const { host, clients, spies } = await room(1);
  let lastStateArg = null;
  const origOnState = clients[0].cb.on_state;
  clients[0].cb.on_state = (arg) => { lastStateArg = arg; origOnState(arg); };
  host.start(4);
  await host.broadcast(host.session.start_round());
  await tick(20);
  // Todos los asientos quedan en bot y avanzan muchos turnos sin esperar await.
  for (let i = 0; i < 4; i++) host.session.afk_seats[i] = true;
  host._apply_bot_seats();
  for (let t = 0; t < 40 && !host.session.finished && host.session.phase !== Phase.ROUND_OVER; t++) {
    const ev = host.session.tick(2.0);
    if (ev.length) host.broadcast(ev);
  }
  await tick(80);
  eq(clients[0].seq, host.seq, 'seq cliente igual a seq anfitrion tras rafaga');
  eq(JSON.stringify(clients[0].mirror.state.hands.map((h) => h.length)),
    JSON.stringify(host.session.state.hands.map((h) => h.length)), 'cuentas de mano identicas');
  eq(clients[0].mirror.state.top?.id, host.session.state.top?.id, 'top descarte identico');
  eq(clients[0].mirror.state.current, host.session.state.current, 'turno actual identico');
  eq(clients[0].mirror.state.phase, host.session.state.phase, 'fase identica');
  eq(clients[0].mirror.state.hands[1].map((c) => c.id).join(','),
    host.session.state.hands[1].map((c) => c.id).join(','), 'mano propia identica');
  // Verifica que send_full pasa MirrorSession en on_state (igual que ServerRoom).
  await host.send_full();
  await tick(30);
  ok(lastStateArg && lastStateArg === clients[0].mirror && lastStateArg.state,
    'on_state debe recibir MirrorSession igual que ServerRoom');
  ok(spies[1].log.errors.length === 0, 'sin errores: ' + spies[1].log.errors.join('; '));
});

await test('MirrorSession actualiza el numero de cartas del compañero si cambia counts', () => {
  const m = new MirrorSession(4, RuleSettings.classic(), ['A', 'B', 'C', 'D'], 0);
  m.set_partner_hand(2, [
    { color: 0, type: 0, value: 3, id: 'p1' },
    { color: 1, type: 0, value: 5, id: 'p2' },
    { color: 2, type: 0, value: 7, id: 'p3' },
  ]);
  m.apply_public({ teams: true, phase: Phase.PLAYING, current: 0, counts: [7, 7, 2, 7], deck_count: 10, bots: [false, true, false, true] });
  eq(m.state.hands[2].length, 2, 'la mano del compañero no debe quedarse pegada en 3');
});

await test('desconexion en red sincroniza estado de bot inmediatamente a los demas clientes', async () => {
  const { host, clients } = await room(2);
  host.start(3);
  await host.broadcast(host.session.start_round());
  await tick(30);
  eq(clients[0].mirror.is_bot(2), false, 'Cris empieza como humano');
  clients[1].close();
  await tick(40);
  eq(clients[0].mirror.is_bot(2), true, 'Bruno ve inmediatamente que Cris paso a bot');
});

await test('caida breve de presencia (cambio de mapa/tiron) no saca a nadie ni tumba la partida', async () => {
  const { host, clients, spies } = await room(1);
  host.start(2);
  await host.broadcast(host.session.start_round());
  await tick(30);

  // El anfitrion desaparece brevemente de la lista de presencia y vuelve.
  const hostList = clients[0].transport.list.slice();
  clients[0].transport._peers(hostList.filter((p) => p.id !== host.transport.id));
  await tick(60);
  clients[0].transport._peers(hostList);
  await tick(60);
  eq(clients[0]._host_gone, false, 'no debe marcarse como caido el anfitrion tras un tiron breve');
  ok(!spies[1].log.errors.some((t) => t.includes('Se fue quien creó la sala')),
    'no debe avisar que se fue el anfitrion si volvio pronto');

  // El invitado desaparece brevemente de la lista de presencia y vuelve.
  const guestList = host.transport.list.slice();
  host.transport._peers(guestList.filter((p) => p.id !== clients[0].transport.id));
  await tick(60);
  eq(host.session.bot_seats[1], false, 'no debe pasar a bot de inmediato por un tiron de presencia');
  host.transport._peers(guestList);
  await tick(60);
  eq(host.session.bot_seats[1], false, 'el invitado sigue siendo humano al volver');
  eq(host.seats[1].connected, true, 'el asiento sigue conectado');
});

// ============================================================= Informe
console.log('');
if (failures.length) { console.log('FALLOS:'); for (const f of failures) console.log('  x ' + f); console.log(''); }
console.log(`${pass} pruebas de red OK, ${fail} fallos`);
process.exit(fail === 0 ? 0 : 1);
