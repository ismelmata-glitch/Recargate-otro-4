// Pruebas de la sala contra el servidor dedicado (server/server.mjs).
//
// Aqui no se finge nada: se levanta el servidor de verdad en un puerto suelto y
// se le conectan clientes ServerRoom reales por WebSocket, los mismos que usa
// el navegador. Node 22 ya trae WebSocket, asi que el cliente no necesita nada.
//
// Lo que se vigila, por orden de importancia:
//   1. que por el cable no viaje lo que un jugador no debe ver,
//   2. que mande el servidor y no el cliente,
//   3. que la partida sobreviva a que alguien se vaya, incluido quien la creo.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ServerRoom } from '../src/server_room.js';
import { RuleSettings } from '../src/rule_settings.js';
import { Phase } from '../src/game_state.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUERTO = 9400 + (process.pid % 300);
const DIR = `localhost:${PUERTO}`;

let ok = 0;
const fallos = [];
function check(nombre, cond, detalle = '') {
  if (cond) { ok++; console.log(`  ok  ${nombre}`); }
  else { fallos.push(nombre); console.log(`  FALLA  ${nombre}${detalle ? ' — ' + detalle : ''}`); }
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Juega por un asiento de la forma mas tonta posible: roba, pasa y, si le
 * preguntan algo, contesta lo primero. Sirve para que la mesa avance y le
 * llegue el turno a quien queremos mirar, sin depender de que salga una carta
 * concreta. No decide nada: solo evita que la partida se quede parada.
 */
function conducir(c, asiento) {
  return setInterval(() => {
    const st = c.room.mirror?.state;
    if (!st || st.current !== asiento) return;
    switch (st.phase) {
      case Phase.PLAYING: {
        const eng = c.room.mirror?.engine;
        if (st.pending_draw > 0 && eng) {
          const ids = eng.playable_ids(st, asiento);
          if (ids.length) { c.room.send_intent('play', { card_id: ids[0] }); return; }
          c.room.send_intent('draw');
          return;
        }
        if (!st.has_drawn) c.room.send_intent('draw');
        return;
      }
      case Phase.CHOOSING_COLOR: return c.room.send_intent('color', { color: 0 });
      case Phase.CHOOSING_SWAP_TARGET:
        return c.room.send_intent('swap', { target: (asiento + 1) % st.hands.length });
      case Phase.CHALLENGING: return c.room.send_intent('challenge', { value: false });
      default: return;
    }
  }, 150);
}


/** Espera a que algo se cumpla, hasta un limite. Devuelve si se cumplio. */
async function hasta(fn, ms = 4000) {
  const fin = Date.now() + ms;
  while (Date.now() < fin) {
    let v = false;
    try { v = fn(); } catch (e) { v = false; }
    if (v) return true;
    await dormir(25);
  }
  return false;
}

/** Un cliente con su diario: lo que le fue llegando, para poder afirmarlo luego. */
function cliente(nombre) {
  const log = { lobby: null, return_lobby: null, start: null, eventos: [], errores: [], estado: 0 };
  const room = new ServerRoom({
    on_lobby: (i) => { log.lobby = i; },
    on_return_lobby: (i) => { log.return_lobby = i; log.lobby = i; },
    on_start: (i) => { log.start = i; },
    on_events: (ev) => { log.eventos.push(...ev); },
    on_state: () => { log.estado++; },
    on_error: (t) => { log.errores.push(t); },
  });
  room.set_server(DIR);
  return { nombre, room, log };
}

async function main() {
  const srv = spawn(process.execPath, ['server/server.mjs', `--port=${PUERTO}`], {
    cwd: RAIZ, stdio: ['ignore', 'pipe', 'pipe'],
  });
  const salida = [];
  srv.stdout.on('data', (d) => salida.push(String(d)));
  srv.stderr.on('data', (d) => salida.push(String(d)));
  const vivo = await hasta(() => salida.join('').includes('escuchando'), 6000);
  if (!vivo) {
    console.log('El servidor no arrancó:\n' + salida.join(''));
    process.exit(1);
  }

  try {
    await pruebas();
  } finally {
    srv.kill();
  }

  console.log('');
  if (fallos.length) {
    console.log(`${ok} pruebas de servidor OK, ${fallos.length} fallos:`);
    for (const f of fallos) console.log(`  - ${f}`);
    process.exit(1);
  }
  console.log(`${ok} pruebas de servidor OK, 0 fallos`);
}

async function pruebas() {
  // ------------------------------------------------------- vestibulo
  const a = cliente('Ana');
  check('crear sala', await a.room.create('Ana', RuleSettings.classic()));
  await hasta(() => a.room.code && a.log.lobby);
  check('quien crea se sienta el primero y manda', a.room.me_seat === 0 && a.room.is_leader);
  check('el servidor nunca es el cliente', a.room.is_host === false);

  const b = cliente('Bruno');
  check('entrar con el codigo', await b.room.join(a.room.code, 'Bruno'));
  await hasta(() => b.room.me_seat === 1);
  check('quien entra no manda en el vestibulo', b.room.is_leader === false);
  check('los dos se ven en la lista', await hasta(() => (a.log.lobby?.players?.length || 0) === 2
    && (b.log.lobby?.players?.length || 0) === 2));

  // El que no manda no puede dar la salida, por mucho que lo pida.
  b.room.start(2);
  await dormir(250);
  check('quien no manda no da la salida', !a.log.start && !b.log.start);

  // Solo quien crea la sala puede cambiar el estilo de las cartas.
  a.room.set_card_style('dorado');
  check('estilo de cartas del anfitrion llega al invitado',
    await hasta(() => b.room.card_style === 'dorado'));
  b.room._send('rpc_request_set_card_style', { card_style: 'neon' });
  await dormir(150);
  check('un invitado no puede cambiar el estilo en el servidor',
    a.room.card_style === 'dorado' && b.room.card_style === 'dorado');

  // Solo quien crea la sala puede cambiar la musica (predeterminada: zelda_overworld).
  check('musica predeterminada en servidor es zelda_overworld',
    a.room.music_track === 'zelda_overworld' && b.room.music_track === 'zelda_overworld');
  a.room.set_music_track('templo_astral');
  check('musica del anfitrion llega al invitado',
    await hasta(() => b.room.music_track === 'templo_astral'));
  b.room._send('rpc_request_set_music_track', { music_track: 'arcade_hero' });
  await dormir(150);
  check('un invitado no puede cambiar la musica en el servidor',
    a.room.music_track === 'templo_astral' && b.room.music_track === 'templo_astral');

  // ------------------------------------------------------- reparto
  a.room.start(3);                               // 2 humanos + 1 bot
  check('empieza la partida', await hasta(() => a.log.start && b.log.start));
  check('el hueco lo llena un bot', a.log.start?.player_count === 3);
  check('cada uno se ve en su asiento', a.log.start.me === 0 && b.log.start.me === 1);

  await hasta(() => a.room.mirror?.state.hands?.[0]?.length === 7);
  const ea = a.room.mirror.state;
  const eb = b.room.mirror.state;
  check('reparto de 7 a cada uno', ea.hands.every((h) => h.length === 7));

  // ------------------------------------------------------- privacidad
  const ajenas = eb.hands.filter((_, i) => i !== 1).flat();
  check('las manos ajenas son anonimas', ajenas.length > 0 && ajenas.every((c) => String(c.id).startsWith('h')));
  check('el mazo es anonimo', eb.deck.every((c) => String(c.id).startsWith('h')));
  check('la semilla no viaja', (eb.seed | 0) === 0);
  check('ningun evento lleva semilla', b.log.eventos.every((e) => e.seed === undefined));
  const mia = eb.hands[1];
  check('la mano propia si es de verdad', mia.length === 7 && mia.every((c) => !String(c.id).startsWith('h')));

  // ------------------------------------------------------- jugar
  const turno = ea.current;
  const quien = turno === 0 ? a : (turno === 1 ? b : null);
  if (quien) {
    const antes = quien.room.mirror.state.discard.length;
    const mano = quien.room.mirror.state.hands[turno];
    const top = quien.room.mirror.state.top;
    // Se pregunta al motor, que es quien sabe: filtrar «mismo color o mismo
    // tipo» a mano cuela dos numeros distintos y la jugada seria ilegal.
    const eng = quien.room.mirror.engine;
    const st0 = quien.room.mirror.state;
    const jugable = mano.find((c) => eng.can_play(st0, turno, c.id));
    if (jugable) {
      quien.room.send_intent('play', { card_id: jugable.id });
      check('la jugada del turno se aplica', await hasta(() =>
        quien.room.mirror.state.discard.length > antes));
      check('la ve tambien el otro', await hasta(() =>
        (quien === a ? b : a).room.mirror.state.discard.length > antes));
    }
  }

  // Fuera de turno no se mueve nada.
  const fuera = a.room.mirror.state.current === 0 ? b : a;
  const asiento = fuera === a ? 0 : 1;
  const pila = fuera.room.mirror.state.discard.length;
  const suya = fuera.room.mirror.state.hands[asiento][0];
  fuera.room.send_intent('play', { card_id: suya.id });
  await dormir(300);
  check('fuera de turno no pasa nada', fuera.room.mirror.state.discard.length === pila);

  // Una carta que no se tiene tampoco cuela.
  const actual = a.room.mirror.state.current;
  if (actual === 0 || actual === 1) {
    const c = actual === 0 ? a : b;
    const pila2 = c.room.mirror.state.discard.length;
    c.room.send_intent('play', { card_id: 'no-existe-esta-carta' });
    await dormir(300);
    check('una carta inventada no cuela', c.room.mirror.state.discard.length === pila2);

    // Doble envio rapido con la misma carta: solo debe contarse una vez.
    const manoAct = c.room.mirror.state.hands[actual];
    const jugAct = manoAct.find((card) => c.room.mirror.engine.can_play(c.room.mirror.state, actual, card.id));
    if (jugAct) {
      const pila3 = c.room.mirror.state.discard.length;
      c.room.send_intent('play', { card_id: jugAct.id });
      c.room.send_intent('play', { card_id: jugAct.id });
      await dormir(300);
      check('doble envio rapido de la misma carta solo aplica una vez',
        c.room.mirror.state.discard.length === pila3 + 1);
    }
  }

  // ------------------------------------------------------- caidas
  const token_b = b.room.token;
  const codigo = a.room.code;
  b.room.close();
  // Con Bruno fuera, un bot ocupa su asiento. Para verlo hay que dejar que le
  // llegue el turno: Ana roba y pasa cuando le toca a ella.
  const empuja = conducir(a, 0);
  // La marca se mira mientras la mesa corre, no al final: si para entonces la
  // ronda ya ha terminado, el servidor deja de refrescarla y la prueba fallaria
  // por un motivo que no tiene nada que ver con lo que se quiere comprobar.
  let marcado = false;
  // Solo cuenta lo que pase DESPUES de irse: si Bruno llego a jugar antes, su
  // jugada seguiria en el diario y la prueba se daria por buena sin que el bot
  // hubiera movido un dedo.
  const corte = a.log.eventos.length;
  check('el bot juega por el asiento vacio', await hasta(() => {
    if ((a.room.mirror?.bots || [])[1] === true) marcado = true;
    return a.log.eventos.slice(corte)
      .some((e) => e.player === 1 && (e.type === 'card_played' || e.type === 'card_drawn'));
  }, 12000));
  clearInterval(empuja);
  if (process.env.DEBUG) {
    const st = a.room.mirror?.state;
    console.log('    [debug] fase=', st?.phase, 'turno=', st?.current, 'bots=', JSON.stringify(a.room.mirror?.bots),
      'eventos por jugador=', JSON.stringify(a.log.eventos.reduce((m, e) => { m[e.player] = (m[e.player] || 0) + 1; return m; }, {})),
      'tipos=', JSON.stringify([...new Set(a.log.eventos.map((e) => e.type))]));
  }
  check('el asiento que se va queda marcado como bot', marcado);

  // Volver con el mismo token recupera el sitio y el estado.
  const b2 = cliente('Bruno');
  await b2.room._open(DIR);
  b2.room.code = codigo;
  b2.room.token = token_b;
  b2.room._send('rpc_request_reconnect', { code: codigo, token: token_b });
  const volvio = await hasta(() => b2.room.mirror && b2.room.mirror.state.hands[1].length > 0, 5000);
  check('se puede volver tras una caida', volvio, b2.log.errores.join(' | '));
  if (!volvio) return;
  const h_vuelta = b2.room.mirror.state.hands[1];
  check('al volver, la mano propia vuelve entera',
    h_vuelta.length > 0 && h_vuelta.every((c) => !String(c.id).startsWith('h')),
    `asiento=${b2.room.me_seat} espejo.me=${b2.room.mirror.me} mano=${h_vuelta.map((c) => c.id).join(',')}`);
  check('al volver, las ajenas siguen anonimas',
    b2.room.mirror.state.hands[0].every((c) => String(c.id).startsWith('h')));

  // ------------------------------------------------------- se va quien creo la sala
  a.room.close();
  await dormir(600);
  // Nadie humano queda al mando y aun asi la mesa se mueve sola: eso es
  // exactamente lo que no podia pasar cuando mandaba una pestana.
  const empuja2 = conducir(b2, 1);
  check('si se va quien creo la sala, la partida sigue', await hasta(() =>
    b2.log.eventos.some((e) => e.player === 0 && (e.type === 'card_played' || e.type === 'card_drawn')), 12000));
  clearInterval(empuja2);
  check('nadie avisa de que se acabo la partida',
    !b2.log.errores.some((t) => /no puede seguir/i.test(t)));

  b2.room.close();

  // ------------------------------------------------------- sala llena (max 6)
  const host2 = cliente('Host');
  await host2.room.create('Host', RuleSettings.classic());
  await hasta(() => host2.room.code);
  const extras = [];
  for (let i = 0; i < 6; i++) {
    const c = cliente(`J${i}`);
    await c.room.join(host2.room.code, `J${i}`);
    extras.push(c);
    await dormir(120);
  }
  check('la septima persona se queda fuera',
    extras[5].log.errores.some((t) => /llena/i.test(t)));
  host2.room.close();
  for (const c of extras) c.room.close();
  await dormir(200);

  // ------------------------------------------------------- volver a la sala tras terminar
  const h3 = cliente('Clara');
  const g3 = cliente('Diego');
  await h3.room.create('Clara', RuleSettings.classic());
  await hasta(() => h3.room.code);
  const code3 = h3.room.code;
  await g3.room.join(code3, 'Diego');
  await hasta(() => g3.room.me_seat === 1);
  // Arranca con 2 bots llenando la mesa hasta 4 asientos.
  h3.room.start(4);
  await hasta(() => h3.log.start && g3.log.start);
  await hasta(() => h3.room.mirror?.state.hands?.[0]?.length === 7);

  // Acabamos la partida rapido dejando pasar el reloj con turnos de bots
  // o enviando return_lobby una vez que el servidor marque la partida parada.
  // Para no depender del azar, se juega la primera carta/robo hasta game_over
  // en una sala con limite de misericordia no hace falta: comprobamos ademas
  // que NO se puede volver al vestibulo mientras la partida sigue viva.
  h3.room.return_to_lobby();
  await dormir(250);
  check('no se vuelve al vestibulo en mitad de la partida', !h3.log.return_lobby);

  // Partida rapida de 2 humanos + 2 bots: esperamos fin de ronda jugando rapido.
  const jugar_rapido = (c, asiento) => setInterval(() => {
    const st = c.room.mirror?.state;
    const eng = c.room.mirror?.engine;
    if (!st || !eng) return;
    if (st.hands[asiento]?.length <= 2) c.room.send_intent('call_uno');
    if (st.current !== asiento) return;
    switch (st.phase) {
      case Phase.PLAYING: {
        const ids = eng.playable_ids(st, asiento);
        if (ids.length) { c.room.send_intent('play', { card_id: ids[0] }); return; }
        if (!st.has_drawn) c.room.send_intent('draw');
        return;
      }
      case Phase.CHOOSING_COLOR: return c.room.send_intent('color', { color: 0 });
      case Phase.CHOOSING_SWAP_TARGET:
        return c.room.send_intent('swap', { target: (asiento + 1) % st.hands.length });
      case Phase.CHALLENGING: return c.room.send_intent('challenge', { value: false });
      default: return;
    }
  }, 50);
  const d_h = jugar_rapido(h3, 0);
  const d_g = jugar_rapido(g3, 1);
  const acabo = await hasta(() => h3.room.mirror?.state.phase === Phase.GAME_OVER
    || h3.room.mirror?.state.phase === Phase.ROUND_OVER, 75000);
  clearInterval(d_h);
  clearInterval(d_g);
  if (acabo) {
    h3.log.start = null;
    g3.log.start = null;
    h3.room.return_to_lobby();
    const volvieron = await hasta(() => h3.log.return_lobby && g3.log.return_lobby, 4000);
    check('al volver a la sala ambos regresan con el mismo codigo',
      volvieron && h3.room.code === code3 && g3.room.code === code3);
    check('al volver a la sala se quitan los bots previos',
      h3.log.return_lobby?.players?.length === 2
      && h3.log.return_lobby.players.every((p) => !p.bot));
    check('al volver a la sala se recuerda la cantidad de jugadores/bots',
      h3.log.return_lobby?.seat_count === 4 && g3.log.return_lobby?.seat_count === 4);

    const f3 = cliente('Elena');
    await f3.room.join(code3, 'Elena');
    check('tras terminar se puede unir otro amigo a la misma sala',
      await hasta(() => f3.room.me_seat === 2 && h3.log.lobby?.players?.length === 3, 4000));

    h3.room.start(3);
    check('se puede empezar otra partida con el nuevo amigo en la misma sala',
      await hasta(() => h3.log.start?.player_count === 3
        && g3.log.start?.player_count === 3
        && f3.log.start?.player_count === 3, 4000));
    f3.room.close();
  } else {
    check('la partida de prueba de vuelta a sala termino', false,
      `fase=${h3.room.mirror?.state.phase}`);
  }
  h3.room.close();
  g3.room.close();
  await dormir(200);

  // ------------------------------------------------------- parejas en servidor y reconexion por codigo
  const p1 = cliente('Eva');
  const p2 = cliente('Leo');
  await p1.room.create('Eva', RuleSettings.classic());
  await hasta(() => p1.room.code);
  const pcode = p1.room.code;
  await p2.room.join(pcode, 'Leo');
  await hasta(() => p2.room.me_seat === 1);
  p1.room.set_teams(true);
  p1.room.set_pair_humans(true);
  await hasta(() => p2.room.teams === true);
  p1.room.start(4);
  await hasta(() => p1.log.start && p2.log.start);
  await hasta(() => p2.room.mirror?.state.hands?.[2]?.length === 7);

  check('servidor sienta a los 2 humanos frente a frente (0 y 2)', p1.room.me_seat === 0 && p2.room.me_seat === 2);
  const evaDesdeLeo = p2.room.mirror.state.hands[0];
  check('servidor envia cartas reales del compañero al compañero',
    evaDesdeLeo.length === 7 && evaDesdeLeo.every((c) => !String(c.id).startsWith('h')));
  check('servidor mantiene anonimas las cartas de rivales en parejas',
    p2.room.mirror.state.hands[1].every((c) => String(c.id).startsWith('h'))
    && p2.room.mirror.state.hands[3].every((c) => String(c.id).startsWith('h')));

  // Reconexion mid-game usando join(codigo, nombre) directamente.
  const idLeo0 = p2.room.mirror.state.hands[2][0].id;
  const drvEva = conducir(p1, 0);
  p2.room.close();
  const leoTakenOver = await hasta(() => (p1.room.mirror?.bots || [])[2] === true, 5000);
  check('en parejas servidor, IA cubre al desconectado', leoTakenOver);
  const p2Back = cliente('Leo');
  await p2Back.room.join(pcode, 'Leo');
  const reclaimed = await hasta(() => p2Back.room.mirror && p2Back.room.mirror.state.hands[2]?.length > 0, 5000);
  clearInterval(drvEva);
  check('reconexion por codigo+nombre con partida en curso devuelve asiento y cartas',
    reclaimed && p2Back.room.me_seat === 2 && !p2Back.room.mirror.state.hands[2].some((c) => String(c.id).startsWith('h'))
    && !p2Back.room.mirror.state.hands[0].some((c) => String(c.id).startsWith('h'))
    && (p2Back.room.mirror.state.hands[2].some((c) => c.id === idLeo0) || p2Back.room.mirror.state.hands[2].length >= 1));

  p1.room.close();
  p2Back.room.close();
  await dormir(200);
  check('return_to_lobby devuelve false si el socket esta cerrado',
    p1.room.return_to_lobby() === false);

  // Al salir el anfitrion de forma ordenada en una sala con invitado, el invitado hereda el liderazgo.
  const l1 = cliente('Luz');
  const l2 = cliente('Mar');
  await l1.room.create('Luz', RuleSettings.classic());
  await hasta(() => l1.room.code);
  await l2.room.join(l1.room.code, 'Mar');
  await hasta(() => l2.room.me_seat === 1);
  l1.room.close();
  check('al irse quien creo la sala en el vestibulo, el otro hereda is_leader',
    await hasta(() => l2.room.is_leader === true, 4000));
  l2.room.close();
  await dormir(150);

  // ------------------------------------------------------- next_round y sync inmediato de bots
  const nrRules = RuleSettings.classic();
  nrRules.win_points = 500;
  const n1 = cliente('Nora');
  const n2 = cliente('Omar');
  await n1.room.create('Nora', nrRules);
  await hasta(() => n1.room.code);
  await n2.room.join(n1.room.code, 'Omar');
  await hasta(() => n2.room.me_seat === 1);
  n1.room.set_rules(nrRules);
  await hasta(() => n2.room.rules.win_points === 500);
  n1.room.start(2);
  await hasta(() => n1.room.mirror?.state.hands[0]?.length === 7 && n2.room.mirror?.state.hands[1]?.length === 7);

  // Desconexion y reconexion notifican de inmediato a Nora sin esperar un turno del bot.
  const tokN2 = n2.room.token;
  const codeN = n1.room.code;
  n2.room.close();
  check('al desconectar Omar, Nora ve bots[1]=true de inmediato',
    await hasta(() => n1.room.mirror?.bots?.[1] === true, 1200));
  const n2Back = cliente('Omar');
  await n2Back.room._open(DIR);
  n2Back.room.code = codeN;
  n2Back.room.token = tokN2;
  n2Back.room._send('rpc_request_reconnect', { code: codeN, token: tokN2 });
  check('al reconectar Omar, Nora ve bots[1]=false de inmediato',
    await hasta(() => n1.room.mirror?.bots?.[1] === false, 1500));

  // Intento fuera de turno resincroniza con full_state al emisor.
  const estadoAntes = n1.log.estado;
  const fueraN = n1.room.mirror.state.current === 0 ? n2Back : n1;
  const estadoFueraAntes = fueraN.log.estado;
  fueraN.room.send_intent('draw', {});
  check('intencion rechazada devuelve full_state al cliente',
    await hasta(() => fueraN.log.estado > estadoFueraAntes, 1500));
  void estadoAntes;

  // Jugar ronda 1 hasta ROUND_OVER y confirmar que ronda 2 llega con round_started (sin perder seq).
  const drvN = (c, seat) => setInterval(() => {
    const st = c.room.mirror?.state; const eng = c.room.mirror?.engine;
    if (!st || !eng || st.current !== seat) return;
    if (st.phase === Phase.PLAYING) {
      const ids = eng.playable_ids(st, seat);
      if (ids.length) c.room.send_intent('play', { card_id: ids[0] });
      else if (!st.has_drawn) c.room.send_intent('draw');
    } else if (st.phase === Phase.CHOOSING_COLOR) c.room.send_intent('color', { color: 0 });
    else if (st.phase === Phase.CHOOSING_SWAP_TARGET) c.room.send_intent('swap', { target: 1 - seat });
    else if (st.phase === Phase.CHALLENGING) c.room.send_intent('challenge', { value: false });
  }, 60);
  const dn1 = drvN(n1, 0), dn2 = drvN(n2Back, 1);
  const finR1 = await hasta(() => n1.room.mirror?.state.phase === Phase.ROUND_OVER
    || n1.room.mirror?.state.phase === Phase.GAME_OVER, 30000);
  clearInterval(dn1); clearInterval(dn2);
  if (finR1 && n1.room.mirror?.state.phase === Phase.ROUND_OVER) {
    const rs1 = n1.log.eventos.filter((e) => e.type === 'round_started').length;
    const rs2 = n2Back.log.eventos.filter((e) => e.type === 'round_started').length;
    n1.room.send_intent('next_round', {});
    const okR2 = await hasta(() =>
      n1.log.eventos.filter((e) => e.type === 'round_started').length > rs1
      && n2Back.log.eventos.filter((e) => e.type === 'round_started').length > rs2, 3000);
    check('next_round entrega round_started de ronda 2 a ambos clientes sin perder seq', okR2,
      `n1=${n1.log.eventos.filter((e) => e.type === 'round_started').length} n2=${n2Back.log.eventos.filter((e) => e.type === 'round_started').length}`);
  } else {
    check('ronda 1 de next_round termino para probar ronda 2', finR1, `fase=${n1.room.mirror?.state.phase}`);
  }
  n1.room.close();
  n2Back.room.close();
  await dormir(150);

  // -------------------------------------- recuperacion ante no_seat / sala cerrada
  const recSent = [];
  let lostMsg = '';
  let normalErr = '';
  const fakeRoom = new ServerRoom({
    on_lobby: () => {},
    on_start: () => {},
    on_events: () => {},
    on_state: () => {},
    on_info: () => {},
    on_error: (m) => { normalErr = m; },
    on_room_lost: (m) => { lostMsg = m; },
  });
  fakeRoom.ws = { readyState: 1, send: (raw) => recSent.push(JSON.parse(raw)), close: () => {} };
  fakeRoom.code = 'ABCDEF';
  fakeRoom.token = 'tok-123';
  fakeRoom.me_seat = 0;

  // 1) Al recibir no_seat tras elegir color, reintenta reconectar y reenvia el color tras rpc_room_token.
  fakeRoom.send_intent('color', { color: 2 });
  fakeRoom._on('rpc_sync_error', { code: 'no_seat', message: 'No estas en ninguna sala.' });
  check('no_seat intenta reconectar con code+token en vez de atascar la rueda',
    recSent.some((m) => m.method === 'rpc_request_reconnect' && m.payload.code === 'ABCDEF' && m.payload.token === 'tok-123')
    && !normalErr && !lostMsg);
  fakeRoom._on('rpc_room_token', { code: 'ABCDEF', token: 'tok-123', seat: 0 });
  const colorReplays = recSent.filter((m) => m.method === 'rpc_request_choose_color' && m.payload.color === 2);
  check('tras reconectar reenvia automaticamente la eleccion de color reciente', colorReplays.length === 2);

  // 2) Si la sala ya no existe durante una partida activa, sale limpiamente con on_room_lost.
  fakeRoom._on('rpc_sync_error', { code: 'no_room', message: 'Esa sala no existe.' });
  check('sala cerrada en partida activa dispara on_room_lost y cierra la conexion',
    !!lostMsg && fakeRoom.closing && !fakeRoom.ws);

  // 3) Al escribir mal un codigo al entrar (sin token), sigue usando on_error normal.
  let joinLost = '';
  let joinErr = '';
  const joinRoom = new ServerRoom({
    on_lobby: () => {}, on_start: () => {}, on_events: () => {}, on_state: () => {},
    on_error: (m) => { joinErr = m; },
    on_room_lost: (m) => { joinLost = m; },
  });
  joinRoom._on('rpc_sync_error', { code: 'no_room', message: 'Esa sala no existe.' });
  check('codigo inexistente al entrar usa on_error normal y no on_room_lost',
    joinErr === 'Esa sala no existe.' && !joinLost);
}

main().catch((e) => { console.error(e); process.exit(1); });
