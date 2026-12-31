// Pruebas obligatorias (seccion 13). Ejecutar: node tests/run_tests.mjs
import { CardData, CardColor, CardType } from '../src/card_data.js';
import { RuleSettings, DeckType, PRESET_CLASSIC, PRESET_NO_MERCY } from '../src/rule_settings.js';
import { build_deck, deck_size } from '../src/deck_builder.js';
import { GameState, Phase, can_team_mode, team_of, partner_of } from '../src/game_state.js';
import { RulesEngine } from '../src/rules_engine.js';
import { BotAI } from '../src/bot_ai.js';
import { Rng } from '../src/rng.js';
import { GameSession } from '../src/game_session.js';
import { public_state } from '../src/public_view.js';
import fs from 'node:fs';
import path from 'node:path';

let pass = 0, fail = 0;
const failures = [];
function test(name, fn) {
  try { fn(); pass++; }
  catch (e) { fail++; failures.push(`${name}: ${e.message}`); }
}
function ok(c, m) { if (!c) throw new Error(m || 'esperaba verdadero'); }
function eq(a, b, m) { if (a !== b) throw new Error(`${m || ''} esperaba ${b}, obtuve ${a}`); }

// Utilidades ---------------------------------------------------------------
function mkCard(color, type, value, id) { return new CardData(color, type, value, id); }
function setup(player_count, rules, hands, top, opts = {}) {
  const st = new GameState(player_count, opts.seed ?? 1);
  const eng = new RulesEngine(rules);
  st.total_cards = deck_size(rules.deck_type);
  st.deck = build_deck(rules.deck_type);
  // Quita de la baraja los ids usados en las manos preparadas y reasigna ids unicos.
  let n = 0;
  st.hands = hands.map((h) => h.map((c) => mkCard(c.color, c.type, c.value, `h${n++}`)));
  st.discard = [mkCard(top.color, top.type, top.value, 'top0')];
  st.active_color = top.color === CardColor.WILD ? (opts.active_color ?? CardColor.RED) : top.color;
  st.phase = Phase.PLAYING;
  st.current = opts.current ?? 0;
  st.direction = opts.direction ?? 1;
  if (opts.deck) st.deck = opts.deck.map((c, i) => mkCard(c.color, c.type, c.value, `d${i}`));
  st.total_cards = st.count_all_cards();
  return { st, eng };
}
const N = (col, v) => ({ color: col, type: CardType.NUMBER, value: v });
const T = (col, t) => ({ color: col, type: t, value: -1 });
const W = (t) => ({ color: CardColor.WILD, type: t, value: -1 });
const R = CardColor.RED, B = CardColor.BLUE, G = CardColor.GREEN, Y = CardColor.YELLOW;

// === HITO 1 ================================================================
test('mazo clasico tiene 122 cartas', () => eq(build_deck(DeckType.CLASSIC).length, 122));
test('mazo no mercy tiene 160 cartas', () => eq(build_deck(DeckType.NO_MERCY).length, 160));
test('clasico: composicion por color', () => {
  const d = build_deck(DeckType.CLASSIC);
  for (const col of [R, B, G, Y]) {
    const cs = d.filter((c) => c.color === col);
    eq(cs.length, 28, `color ${col}`);
    eq(cs.filter((c) => c.is_number && c.value === 0).length, 1, 'ceros');
    for (let v = 1; v <= 9; v++) eq(cs.filter((c) => c.is_number && c.value === v).length, 2, `valor ${v}`);
    for (const t of [CardType.SKIP, CardType.REVERSE, CardType.DRAW_TWO]) eq(cs.filter((c) => c.type === t).length, 2);
    eq(cs.filter((c) => c.type === CardType.DISCARD_ALL).length, 3);
  }
  eq(d.filter((c) => c.type === CardType.WILD).length, 4);
  eq(d.filter((c) => c.type === CardType.WILD_DRAW_FOUR).length, 6);
});
test('no mercy: composicion por color', () => {
  const d = build_deck(DeckType.NO_MERCY);
  for (const col of [R, B, G, Y]) {
    const cs = d.filter((c) => c.color === col);
    eq(cs.length, 35, `color ${col}`);
    for (let v = 0; v <= 9; v++) eq(cs.filter((c) => c.is_number && c.value === v).length, 2);
    for (const t of [CardType.SKIP, CardType.REVERSE, CardType.DRAW_TWO]) eq(cs.filter((c) => c.type === t).length, 3);
    eq(cs.filter((c) => c.type === CardType.DISCARD_ALL).length, 4);
    eq(cs.filter((c) => c.type === CardType.SKIP_EVERYONE).length, 2);
  }
  eq(d.filter((c) => c.type === CardType.WILD_DRAW_SIX).length, 2);
  eq(d.filter((c) => c.type === CardType.WILD_DRAW_TEN).length, 2);
  eq(d.filter((c) => c.type === CardType.WILD_REVERSE_DRAW_FOUR).length, 8);
  eq(d.filter((c) => c.type === CardType.WILD_COLOR_ROULETTE).length, 8);
});
test('todas las rutas de textura existen', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const all = [...build_deck(DeckType.CLASSIC), ...build_deck(DeckType.NO_MERCY)];
  const missing = new Set();
  for (const c of all) { const f = path.join(root, c.get_texture_path()); if (!fs.existsSync(f)) missing.add(c.get_texture_path()); }
  const back = path.join(root, CardData.back_texture_path());
  if (!fs.existsSync(back)) missing.add(CardData.back_texture_path());
  // La vista 3D pinta su mundo a canvas, asi que de los SVG solo quedan los que
  // se ven en el menu y los iconos de la aplicacion.
  for (const extra of ['assets/icons/icon-512.png', 'assets/icons/icon-192.png']) {
    if (!fs.existsSync(path.join(root, extra))) missing.add(extra);
  }
  ok(missing.size === 0, `faltan assets: ${[...missing].join(', ')}`);
});
test('ids unicos por copia fisica', () => {
  for (const dt of [DeckType.CLASSIC, DeckType.NO_MERCY]) {
    const d = build_deck(dt); eq(new Set(d.map((c) => c.id)).size, d.length);
  }
});
test('draw_value correcto', () => {
  eq(mkCard(R, CardType.DRAW_TWO, -1, 'a').draw_value, 2);
  eq(mkCard(CardColor.WILD, CardType.WILD_DRAW_FOUR, -1, 'a').draw_value, 4);
  eq(mkCard(CardColor.WILD, CardType.WILD_REVERSE_DRAW_FOUR, -1, 'a').draw_value, 4);
  eq(mkCard(CardColor.WILD, CardType.WILD_DRAW_SIX, -1, 'a').draw_value, 6);
  eq(mkCard(CardColor.WILD, CardType.WILD_DRAW_TEN, -1, 'a').draw_value, 10);
  eq(mkCard(R, CardType.NUMBER, 5, 'a').draw_value, 0);
});
test('RuleSettings to_dict / from_dict ida y vuelta', () => {
  const a = RuleSettings.no_mercy(); a.mercy_limit = 33; a.win_points = 500; a.uno_penalty_cards = 4;
  const b = RuleSettings.from_dict(a.to_dict());
  eq(JSON.stringify(b.to_dict()), JSON.stringify(a.to_dict()));
});
test('from_dict valida rangos y tipos', () => {
  const r = RuleSettings.from_dict({ mercy_limit: 99, uno_penalty_cards: -3, win_points: 7, stacking_enabled: 'si', deck_type: 9 });
  eq(r.mercy_limit, 25); eq(r.uno_penalty_cards, 2); eq(r.win_points, 0);
  eq(r.stacking_enabled, false); eq(r.deck_type, DeckType.CLASSIC);
});
test('presets y nombre personalizado', () => {
  eq(RuleSettings.classic().preset_name, 'Clásico');
  eq(RuleSettings.no_mercy().preset_name, 'No Mercy');
  const c = RuleSettings.classic(); c.seven_rule = true;
  eq(c.preset_name, 'Personalizado');
});
test('mixed_stacking y challenge_wild4 funcionan correctamente', () => {
  const c = RuleSettings.classic();
  ok(c.is_disabled('mixed_stacking')); eq(c.eff('mixed_stacking'), false);
  ok(!c.is_disabled('challenge_wild4')); eq(c.eff('challenge_wild4'), true);
  const n = RuleSettings.no_mercy();
  ok(!n.is_disabled('mixed_stacking'));
  ok(!n.is_disabled('challenge_wild4')); eq(n.eff('challenge_wild4'), true);
});

// === HITO 2: reglas =======================================================
test('reparto: 7 cartas, primera del descarte es numero, invariante', () => {
  for (const rules of [RuleSettings.classic(), RuleSettings.no_mercy()]) {
    for (let s = 0; s < 40; s++) {
      const st = new GameState(4, s); const eng = new RulesEngine(rules);
      eng.start_round(st);
      for (const h of st.hands) eq(h.length, 7);
      ok(st.top.is_number, 'la primera carta debe ser numero');
      eq(st.active_color, st.top.color);
      eq(st.count_all_cards(), deck_size(rules.deck_type), 'invariante de cartas');
    }
  }
});
test('jugada valida: comodin, color, mismo numero, mismo tipo', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(B, 5), N(G, 7), W(CardType.WILD), T(G, CardType.SKIP)], [N(R, 1)]], N(R, 5));
  const h = st.hands[0];
  ok(eng.can_play(st, 0, h[0].id), 'azul 5 sobre rojo 5 (mismo numero)');
  ok(!eng.can_play(st, 0, h[1].id), 'verde 7 no vale');
  ok(eng.can_play(st, 0, h[2].id), 'comodin siempre vale');
  ok(!eng.can_play(st, 0, h[3].id), 'salto verde no vale sobre numero rojo');
});
test('mismo tipo especial vale aunque cambie el color', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[T(B, CardType.SKIP)], [N(R, 1)]], T(R, CardType.SKIP));
  ok(eng.can_play(st, 0, st.hands[0][0].id));
});
test('SKIP salta al siguiente (3 jugadores)', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(3, r, [[T(R, CardType.SKIP), N(Y, 8)], [N(R, 1)], [N(R, 2)]], N(R, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.current, 2, 'debe tocarle al jugador 2');
  ok(ev.some((e) => e.type === 'skipped' && e.player === 1));
});
test('REVERSE invierte el sentido (3 jugadores)', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(3, r, [[T(R, CardType.REVERSE), N(Y, 8)], [N(R, 1)], [N(R, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.direction, -1); eq(st.current, 2);
});
test('REVERSE con 2 jugadores equivale a SKIP', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[T(R, CardType.REVERSE), N(R, 3)], [N(R, 1)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.current, 0, 'vuelve al mismo jugador');
});
test('+2 sin acumulacion: el siguiente roba 2 y pierde el turno', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(3, r, [[T(R, CardType.DRAW_TWO), N(Y, 8)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.hands[1].length, 3, 'el jugador 1 tenia 1 y roba 2');
  eq(st.current, 2); eq(st.pending_draw, 0);
});
test('acumulacion: +2 sobre +2 y total robado', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[T(R, CardType.DRAW_TWO), N(Y, 8)], [T(B, CardType.DRAW_TWO), N(G, 9)],
    [T(G, CardType.DRAW_TWO), N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.pending_draw, 2); eq(st.current, 1);
  eng.play_card(st, 1, st.hands[1][0].id);
  eq(st.pending_draw, 4, 'el jugador 2 tiene respuesta, sigue pendiente'); eq(st.current, 2);
  ok(eng.must_stack(st, 2), 'con +2 pendiente y carta valida, debe acumular');
  eq(eng.draw(st, 2).length, 0, 'no puede robar voluntariamente teniendo respuesta a +2');
  const before0 = st.hands[0].length;
  eng.play_card(st, 2, st.hands[2][0].id);
  eq(st.hands[0].length, before0 + 6, 'el jugador 0 no tiene respuesta y roba el total acumulado');
  eq(st.pending_draw, 0);
});
test('acumulacion obligatoria: sobre +2 con +4 debes jugar el +4, pero +2 no vale sobre +4', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [
    [T(R, CardType.DRAW_TWO), N(Y, 8)],
    [W(CardType.WILD_DRAW_FOUR), N(G, 9)],
    [T(B, CardType.DRAW_TWO), N(G, 2)],
  ], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.pending_draw, 2); eq(st.current, 1);
  ok(eng.can_play(st, 1, st.hands[1][0].id), '+4 vale sobre +2');
  ok(eng.must_stack(st, 1), 'debe jugar obligatoriamente su +4 sobre +2');
  eq(eng.draw(st, 1).length, 0, 'no puede elegir robar en vez de jugar +4 sobre +2');
  eng.play_card(st, 1, st.hands[1][0].id);
  eng.choose_color(st, 1, B);
  eq(st.pending_draw, 6); eq(st.current, 2); eq(st.phase, Phase.CHALLENGING);
  ok(!eng.can_play(st, 2, st.hands[2][0].id), '+2 NO vale sobre +4');
  // Al no poder responder con +2, solo puede desafiar o aceptar (+6).
  const before = st.hands[2].length;
  eng.resolve_challenge(st, 2, false);
  eq(st.hands[2].length, before + 6, 'roba las 6 acumuladas');
});
test('acumulacion mixta: sobre +4 valen +4/+6/+10 pero no +2', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(2, r, [[W(CardType.WILD_DRAW_FOUR), N(Y, 8)],
    [T(R, CardType.DRAW_TWO), W(CardType.WILD_DRAW_SIX), W(CardType.WILD_REVERSE_DRAW_FOUR), W(CardType.WILD_DRAW_TEN)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eng.choose_color(st, 0, B);
  eq(st.pending_draw, 4); eq(st.current, 1);
  const h = st.hands[1];
  ok(!eng.can_play(st, 1, h[0].id), '+2 no vale sobre +4');
  ok(eng.can_play(st, 1, h[1].id), '+6 vale');
  ok(eng.can_play(st, 1, h[2].id), 'reversa +4 vale');
  ok(eng.can_play(st, 1, h[3].id), '+10 vale');
});
test('acumulacion no mixta: exige el mismo draw_value', () => {
  const r = RuleSettings.no_mercy(); r.mixed_stacking = false;
  const { st, eng } = setup(2, r, [[T(R, CardType.DRAW_TWO), N(Y, 8)], [T(B, CardType.DRAW_TWO), W(CardType.WILD_DRAW_SIX)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  ok(eng.can_play(st, 1, st.hands[1][0].id), '+2 sobre +2 vale');
  ok(!eng.can_play(st, 1, st.hands[1][1].id), '+6 no vale sin mixta');
});
test('DISCARD_ALL tira el resto de su color sin activar efectos', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[T(R, CardType.DISCARD_ALL), N(R, 4), T(R, CardType.SKIP), N(B, 2)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.hands[0].length, 1, 'solo le queda el azul 2');
  eq(st.hands[0][0].color, B);
  eq(st.current, 1, 'el salto rojo descartado no tiene efecto');
  eq(st.top.type, CardType.DISCARD_ALL, 'la jugada queda arriba');
});
test('DISCARD_ALL en modo clasico descarta todas las cartas del mismo color', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[T(G, CardType.DISCARD_ALL), N(G, 2), N(G, 7), W(CardType.WILD), N(R, 3)], [N(B, 1)]], N(G, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'discard_all' && e.cards.length === 2));
  eq(st.hands[0].length, 2, 'conserva el comodin y la carta roja');
  eq(st.top.type, CardType.DISCARD_ALL);
});
test('DISCARD_ALL ganador: vaciar la mano gana al instante', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[T(R, CardType.DISCARD_ALL), N(R, 4), N(R, 9)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'round_over' && e.winner === 0), 'debe ganar el jugador 0');
  eq(st.phase, Phase.GAME_OVER);
});
test('SKIP_EVERYONE: el mismo jugador vuelve a tirar', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[T(R, CardType.SKIP_EVERYONE), N(R, 4)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.current, 0);
  ok(ev.some((e) => e.type === 'turn_changed' && e.fresh), 'temporizador nuevo');
});
test('reversa +4 con 2 jugadores: el turno vuelve al lanzador, roba 4, luego juega B', () => {
  const r = RuleSettings.classic(); r.stacking_enabled = false;
  const { st, eng } = setup(2, r, [[W(CardType.WILD_REVERSE_DRAW_FOUR), N(R, 3)], [N(R, 1)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.phase, Phase.CHOOSING_COLOR);
  eng.choose_color(st, 0, B);
  eq(st.direction, -1, 'el sentido se invierte');
  eq(st.hands[0].length, 1 + 4, 'A acumula o roba 4');
  eq(st.current, 1, 'luego juega B');
  eq(st.active_color, B, 'el color elegido se mantiene');
});
test('regla del 7: intercambio de manos completas', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[N(R, 7), N(B, 1)], [N(G, 1), N(G, 2), N(G, 3)], [N(Y, 4)]], N(R, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'request_hand_swap' && e.player === 0));
  eq(st.phase, Phase.CHOOSING_SWAP_TARGET);
  eng.choose_swap_target(st, 0, 1);
  eq(st.hands[0].length, 3); eq(st.hands[1].length, 1);
  eq(st.hands[0][0].color, G); eq(st.hands[1][0].color, B);
  eq(st.current, 1);
});
test('regla del 0: las manos rotan en el sentido del turno', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[N(R, 0), N(B, 1)], [N(G, 1), N(G, 2)], [N(Y, 4), N(Y, 5), N(Y, 6)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.hands[1].length, 1, 'la mano de 0 pasa a 1');
  eq(st.hands[1][0].color, B);
  eq(st.hands[2].length, 2, 'la de 1 pasa a 2');
  eq(st.hands[0].length, 3, 'la de 2 pasa a 0');
});
test('ultima carta: gana sin aplicar efectos ni pedir color', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(3, r, [[W(CardType.WILD_DRAW_FOUR)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'round_over' && e.winner === 0));
  ok(!ev.some((e) => e.type === 'request_color'), 'no pide color');
  eq(st.hands[1].length, 1, 'nadie roba');
});
test('desafio +4 dinamico acertado: el lanzador roba el acumulado y el retador juega', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[W(CardType.WILD_DRAW_FOUR), N(R, 9)], [N(G, 1), N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eng.choose_color(st, 0, B);
  eq(st.phase, Phase.CHALLENGING);
  eq(st.current, 1);
  // Fuerza match = true para probar resolucion de desafio acertado de forma determinista.
  st.challenge_data.match = true;
  const ev = eng.resolve_challenge(st, 1, true);
  ok(ev.some((e) => e.type === 'challenge_resolved' && e.success === true && e.amount === 4));
  eq(st.hands[0].length, 1 + 4, 'el lanzador roba 4');
  eq(st.hands[1].length, 2, 'el retador no roba');
  eq(st.current, 1, 'el retador juega normalmente');
  eq(st.active_color, B, 'el color elegido se mantiene');
});
test('desafio +4 dinamico fallido: el retador roba acumulado + penalizacion UNO y pierde el turno', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[W(CardType.WILD_DRAW_FOUR), N(B, 9)], [N(G, 1), N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eng.choose_color(st, 0, B);
  st.challenge_data.match = false;
  const ev = eng.resolve_challenge(st, 1, true);
  ok(ev.some((e) => e.type === 'challenge_resolved' && e.success === false && e.fail_penalty === 6));
  eq(st.hands[1].length, 2 + 6, 'el retador roba 4 + 2 (penalizacion UNO)');
  eq(st.current, 0, 'pierde el turno');
  // Con penalizacion UNO configurada en 4, fallar el desafio suma 4 + 4 = 8.
  const r4 = RuleSettings.classic(); r4.uno_penalty_cards = 4;
  const c4 = setup(2, r4, [[W(CardType.WILD_DRAW_FOUR), N(B, 9)], [N(G, 1), N(G, 2)]], N(R, 5));
  c4.eng.play_card(c4.st, 0, c4.st.hands[0][0].id);
  c4.eng.choose_color(c4.st, 0, B);
  c4.st.challenge_data.match = false;
  const ev4 = c4.eng.resolve_challenge(c4.st, 1, true);
  ok(ev4.some((e) => e.type === 'challenge_resolved' && e.success === false && e.fail_penalty === 8));
  eq(c4.st.hands[1].length, 2 + 8, 'el retador roba 4 + 4 (penalizacion UNO configurada)');
});
test('desafio +4 aceptado: roba 4 y pierde el turno', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[W(CardType.WILD_DRAW_FOUR), N(B, 9)], [N(G, 1), N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eng.choose_color(st, 0, B);
  eng.resolve_challenge(st, 1, false);
  eq(st.hands[1].length, 2 + 4);
  eq(st.current, 0);
});
test('desafio y acumulacion: solo el primer +4 activa desafio, responder con +4 ya no', () => {
  const r = RuleSettings.classic(); r.stacking_enabled = true; r.mixed_stacking = true; r.challenge_wild4 = true;
  const { st, eng } = setup(2, r, [[W(CardType.WILD_DRAW_FOUR), N(B, 9)], [W(CardType.WILD_DRAW_FOUR), N(G, 2)]], N(R, 5));
  const before0 = st.hands[0].length - 1; // tras jugar su +4
  eng.play_card(st, 0, st.hands[0][0].id);
  eng.choose_color(st, 0, B);
  eq(st.phase, Phase.CHALLENGING, 'el primer +4 entra en CHALLENGING');
  eq(st.pending_draw, 4, 'mantiene la acumulacion');
  ok(eng.can_play(st, 1, st.hands[1][0].id), 'puede elegir acumular su +4 durante el desafio');
  eng.play_card(st, 1, st.hands[1][0].id);
  eq(st.phase, Phase.CHOOSING_COLOR, 'jugo su +4 y elige color');
  eng.choose_color(st, 1, G);
  // Al responder con otro +4 ya NO se activa desafio: el rival sin respuesta roba +8 directo.
  eq(st.phase, Phase.PLAYING, 'ya no entra en CHALLENGING al responder a otro +4');
  eq(st.challenge_data, null, 'no genera challenge_data en la respuesta');
  eq(st.pending_draw, 0, 'el jugador 0 no tiene otro +4 y roba +8');
  eq(st.hands[0].length, before0 + 8, 'roba las 8 acumuladas');
});
test('desafio dinamico genera preguntas de color, tipo y numero sin filtrar la respuesta', () => {
  const r = RuleSettings.no_mercy();
  const kinds = new Set();
  for (let s = 1; s <= 40; s++) {
    const st = new GameState(2, s); const eng = new RulesEngine(r);
    const remaining = [N(R, 7), T(B, CardType.DRAW_TWO), W(CardType.WILD)];
    const q = eng.build_challenge_query(st, remaining, R);
    kinds.add(q.kind);
    if (q.kind === 'color') eq(q.match, q.color === R || q.color === B);
    if (q.kind === 'type') eq(q.match, q.card_type === CardType.DRAW_TWO || q.card_type === CardType.WILD);
    if (q.kind === 'number') eq(q.match, q.value === 7);
    st.challenge_data = { target: 1, launcher: 0, ...q };
    const pub = public_state({ state: st, actor: 1, actor_kind: 'challenge', timer: 10, timer_total: 10, bot_seats: [false, true] });
    ok(!('match' in pub.challenge_data), 'no filtra match');
    ok(!('had_prev_color' in pub.challenge_data), 'no filtra had_prev_color');
    ok(typeof pub.challenge_data.any === 'string' && pub.challenge_data.any.length > 0);
  }
  ok(kinds.has('color') && kinds.has('type') && kinds.has('number'), 'genera los tres tipos de pregunta');
});
test('ruleta: el siguiente elige color y roba hasta sacarlo', () => {
  const r = RuleSettings.no_mercy();
  const deck = [N(G, 1), N(B, 7), W(CardType.WILD), N(Y, 2), N(R, 3)]; // pop() desde el final
  const { st, eng } = setup(2, r, [[W(CardType.WILD_COLOR_ROULETTE), N(R, 9)], [N(G, 5)]], N(R, 5), { deck });
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'request_color' && e.reason === 'roulette' && e.player === 1));
  eq(st.current, 1, 'elige el siguiente jugador');
  eng.choose_color(st, 1, B);
  eq(st.active_color, B);
  // roba R3, Y2, WILD (no cuenta), B7 -> para
  eq(st.hands[1].length, 1 + 4, 'se queda con todas las robadas');
  eq(st.pending_draw, 0, 'no se acumula');
  eq(st.current, 0, 'pierde el turno');
});
test('ruleta + piedad: eliminado a mitad del robo', () => {
  const r = RuleSettings.no_mercy(); r.mercy_limit = 10;
  const deck = Array.from({ length: 30 }, () => N(G, 1)); // nunca sale azul
  const hand1 = Array.from({ length: 8 }, () => N(Y, 3));
  const { st, eng } = setup(3, r, [[W(CardType.WILD_COLOR_ROULETTE), N(R, 9)], hand1, [N(Y, 4)]], N(R, 5), { deck });
  eng.play_card(st, 0, st.hands[0][0].id);
  const ev = eng.choose_color(st, 1, B);
  ok(ev.some((e) => e.type === 'player_eliminated' && e.player === 1), 'el jugador 1 queda eliminado');
  ok(st.eliminated[1]);
  eq(st.hands[1].length, 0, 'sus cartas vuelven al mazo');
});
test('piedad: eliminado al llegar al limite y gana el ultimo', () => {
  const r = RuleSettings.no_mercy(); r.mercy_limit = 10;
  const hand1 = Array.from({ length: 9 }, () => N(Y, 3));
  const { st, eng } = setup(2, r, [[T(R, CardType.DRAW_TWO), N(R, 9)], hand1], N(R, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'player_eliminated' && e.player === 1));
  ok(ev.some((e) => e.type === 'round_over' && e.winner === 0), 'queda uno solo y gana');
});
test('robar: sin draw_until_match se roba 1 aunque haya jugadas', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(R, 3)], [N(G, 1)]], N(R, 5), { deck: [N(R, 2)] });
  eng.draw(st, 0);
  eq(st.hands[0].length, 2, 'roba 1 aunque el rojo 3 fuera jugable');
  ok(st.has_drawn);
  eq(st.current, 0, 'sigue siendo su turno porque la robada es valida');
});
test('robar: la carta robada no valida pasa el turno automaticamente', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(B, 3)], [N(G, 1)]], N(R, 5), { deck: [N(G, 8)] });
  eng.draw(st, 0);
  eq(st.current, 1, 'pasa automaticamente');
});
test('robar: la carta robada valida solo permite jugar esa o pasar', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(B, 3), N(B, 4)], [N(G, 1)]], N(R, 5), { deck: [N(R, 8)] });
  eng.draw(st, 0);
  eq(st.drawn_card_id, st.hands[0][2].id);
  ok(!eng.can_play(st, 0, st.hands[0][0].id), 'no puede jugar otra');
  ok(eng.can_play(st, 0, st.drawn_card_id));
  ok(eng.can_pass(st, 0), 'puede pasar');
});
test('draw_until_match: solo roba sin jugada y para en la primera valida', () => {
  const r = RuleSettings.no_mercy(); r.force_play_drawn = false;
  const { st, eng } = setup(2, r, [[N(B, 3)], [N(G, 1)]], N(R, 5), { deck: [N(G, 7), N(R, 2), N(Y, 8), N(G, 9)] });
  eq(eng.draw(st, 0).length > 0, true);
  eq(st.hands[0].length, 4, 'roba G9, Y8 y para en R2');
  eq(st.drawn_card_id, st.hands[0][3].id);
});
test('draw_until_match: con jugada valida no se puede robar', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(2, r, [[N(R, 3)], [N(G, 1)]], N(R, 5), { deck: [N(B, 2)] });
  eq(eng.draw(st, 0).length, 0, 'intencion invalida');
  eq(st.hands[0].length, 1);
});
test('force_play_drawn juega sola la carta robada', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(2, r, [[N(B, 3), N(G, 4)], [N(G, 1)]], N(R, 5), { deck: [N(R, 8)] });
  eng.draw(st, 0);
  eq(st.top.value, 8, 'la carta robada se jugo');
  eq(st.current, 1);
});
test('mazo agotado: se baraja el descarte salvo la carta superior', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(B, 3)], [N(G, 1)]], N(R, 5), { deck: [] });
  st.discard = [N(R, 1), N(R, 2), N(R, 3), N(R, 4)].map((c, i) => mkCard(c.color, c.type, c.value, `x${i}`));
  st.total_cards = st.count_all_cards();
  const ev = eng.draw(st, 0);
  ok(ev.some((e) => e.type === 'deck_reshuffled'));
  eq(st.discard.length, 1);
  eq(st.count_all_cards(), st.total_cards, 'invariante');
});
test('mazo y descarte agotados: se deja de robar y se continua', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(B, 3)], [N(G, 1)]], N(R, 5), { deck: [] });
  st.discard = [mkCard(R, CardType.NUMBER, 5, 'top0')];
  st.total_cards = st.count_all_cards();
  const ev = eng.draw(st, 0);
  ok(ev.some((e) => e.type === 'deck_empty'));
  eq(st.current, 1, 'el turno continua');
});
test('UNO: anuncio preventivo con 2 cartas y una jugable', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(R, 3), N(B, 4)], [N(G, 1)]], N(R, 5));
  ok(eng.call_uno(st, 0).length > 0);
  ok(st.uno_declared[0]);
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.uno_window, null, 'no se abre ventana si ya anuncio');
});
test('UNO: ventana abierta y pillado por un rival', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(3, r, [[N(R, 3), N(B, 4)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'uno_window_opened' && e.player === 0));
  const ev2 = eng.catch_uno(st, 2, 0);
  ok(ev2.some((e) => e.type === 'uno_caught' && e.catcher === 2));
  eq(st.hands[0].length, 1 + 2, 'penalizacion de 2 cartas');
});
test('UNO: si nadie pulsa, expira con penalizacion', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(3, r, [[N(R, 3), N(B, 4)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  const ev = eng.expire_uno_window(st);
  ok(ev.some((e) => e.type === 'uno_missed' && e.player === 0));
  eq(st.hands[0].length, 3);
});
test('UNO se reinicia al cambiar la mano (robo, 0, 7)', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[N(R, 3), N(B, 4)], [N(G, 1)], [N(G, 2)]], N(R, 5), { deck: [N(Y, 9)] });
  eng.call_uno(st, 0);
  ok(st.uno_declared[0]);
  eng._drawOne(st, 0, []);
  ok(!st.uno_declared[0], 'robar reinicia UNO');
  st.uno_declared[1] = true;
  eng.choose_swap_target(st, 1, 2); // intencion invalida: no cambia nada
  ok(st.uno_declared[1], 'una intencion invalida no toca el estado');
});
test('UNO: recibir 1 carta por un 0 no obliga a anunciar', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[N(R, 0), N(B, 1)], [N(G, 1)], [N(Y, 4), N(Y, 5)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.hands[1].length, 1, 'el jugador 1 recibe 1 carta por la rotacion');
  eq(st.uno_window, null, 'no se abre ventana para el jugador 1');
});
test('timeout de turno: roba una sola carta y pasa', () => {
  const r = RuleSettings.no_mercy(); // draw_until_match activo
  const { st, eng } = setup(2, r, [[N(B, 3)], [N(G, 1)]], N(R, 5), { deck: [N(G, 7), N(Y, 8), N(G, 9)] });
  const ev = eng.on_turn_timeout(st);
  ok(ev.some((e) => e.type === 'turn_timeout'));
  eq(st.hands[0].length, 2, 'una sola carta aunque draw_until_match este activo');
  eq(st.current, 1);
});
test('timeout de turno con acumulacion: roba el total', () => {
  const r = RuleSettings.no_mercy();
  const { st, eng } = setup(3, r, [[T(R, CardType.DRAW_TWO), N(Y, 8)], [T(B, CardType.DRAW_TWO), N(G, 3)], [N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.current, 1);
  eng.on_turn_timeout(st);
  eq(st.hands[1].length, 2 + 2);
  eq(st.current, 2);
});
test('timeout de eleccion: color mas abundante, empate -> rojo', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[W(CardType.WILD), N(B, 1), N(B, 2), N(R, 1), N(R, 2)], [N(G, 1)]], N(G, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eq(st.phase, Phase.CHOOSING_COLOR);
  eng.on_choice_timeout(st);
  eq(st.active_color, R, 'empate 2-2 -> rojo por prioridad');
});
test('timeout de eleccion: desafio -> no desafiar', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[W(CardType.WILD_DRAW_FOUR), N(R, 9)], [N(G, 1), N(G, 2)]], N(R, 5));
  eng.play_card(st, 0, st.hands[0][0].id);
  eng.choose_color(st, 0, B);
  eng.on_choice_timeout(st);
  eq(st.hands[1].length, 2 + 4, 'acepta y roba 4');
});
test('Jump-In: fuera de turno con carta identica', () => {
  const r = RuleSettings.classic(); r.jump_in = true;
  const { st, eng } = setup(3, r, [[N(G, 1)], [N(R, 5), N(B, 1)], [N(G, 2)]], N(R, 5));
  const ev = eng.jump_in(st, 1, st.hands[1][0].id);
  ok(ev.some((e) => e.type === 'jump_in' && e.player === 1));
  eq(st.top.value, 5);
  eq(st.current, 2, 'el turno sigue desde quien intercepto');
});
test('Jump-In: rechazado sin la regla, con comodin o con acumulacion', () => {
  const off = RuleSettings.classic();
  const a = setup(3, off, [[N(G, 1)], [N(R, 5)], [N(G, 2)]], N(R, 5));
  eq(a.eng.jump_in(a.st, 1, a.st.hands[1][0].id).length, 0, 'sin la regla no se permite');
  const on = RuleSettings.classic(); on.jump_in = true;
  const b = setup(3, on, [[N(G, 1)], [W(CardType.WILD)], [N(G, 2)]], N(R, 5));
  eq(b.eng.jump_in(b.st, 1, b.st.hands[1][0].id).length, 0, 'sin comodines');
  const c = setup(3, on, [[N(G, 1)], [N(R, 5)], [N(G, 2)]], N(R, 5));
  c.st.pending_draw = 2;
  eq(c.eng.jump_in(c.st, 1, c.st.hands[1][0].id).length, 0, 'no con acumulacion pendiente');
});
test('intencion invalida devuelve lista vacia y no cambia nada', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(3, r, [[N(B, 3)], [N(G, 1)], [N(G, 2)]], N(R, 5));
  const snap = JSON.stringify(st.to_public_dict(0));
  eq(eng.play_card(st, 0, st.hands[0][0].id).length, 0, 'carta no valida');
  eq(eng.play_card(st, 1, st.hands[1][0].id).length, 0, 'no es su turno');
  eq(eng.pass_turn(st, 0).length, 0, 'no ha robado');
  eq(eng.choose_color(st, 0, R).length, 0, 'fase incorrecta');
  eq(eng.resolve_challenge(st, 0, true).length, 0, 'fase incorrecta');
  eq(eng.choose_swap_target(st, 0, 1).length, 0, 'fase incorrecta');
  eq(JSON.stringify(st.to_public_dict(0)), snap, 'el estado no cambia');
});
test('puntos: numeros, especiales 20, comodines 50, eliminado 100', () => {
  const r = RuleSettings.no_mercy(); r.mercy_limit = 10;
  const { st, eng } = setup(3, r, [[N(R, 9)], [N(B, 7), T(B, CardType.SKIP), W(CardType.WILD)], [N(G, 3)]], N(R, 5));
  st.eliminated_this_round = 1;
  const ev = eng._endRound(st, 0, []);
  const e = ev.find((x) => x.type === 'round_over');
  eq(e.points, 7 + 20 + 50 + 3 + 100);
});
test('win_points 250: se juegan rondas hasta alcanzar la cifra', () => {
  const r = RuleSettings.classic(); r.win_points = 250;
  const { st, eng } = setup(2, r, [[N(R, 9)], [N(B, 7)]], N(R, 5));
  eng._endRound(st, 0, []);
  eq(st.phase, Phase.ROUND_OVER, 'la partida sigue');
  st.scores[0] = 300;
  eng._endRound(st, 0, []);
  eq(st.phase, Phase.GAME_OVER);
});
test('el estado publico nunca incluye manos ajenas', () => {
  const r = RuleSettings.classic();
  const st = new GameState(3, 7); const eng = new RulesEngine(r);
  eng.start_round(st);
  const pub = st.to_public_dict(1);
  eq(pub.your_hand.length, 7);
  eq(pub.hand_counts.length, 3);
  ok(!JSON.stringify(pub).includes('"deck"'), 'el mazo no sale');
  const ids = new Set(pub.your_hand.map((c) => c.id));
  for (const c of st.hands[0]) ok(!ids.has(c.id), 'no hay cartas del jugador 0');
});

// === HITO 2: simulaciones ==================================================
function simulate(rules, seed, max_turns = 5000) {
  const st = new GameState(2 + (seed % 3), seed);
  const eng = new RulesEngine(rules);
  const bot = new BotAI(new Rng((seed ^ 0x5bf03635) >>> 0));
  eng.start_round(st);
  let steps = 0;
  const expected = deck_size(rules.deck_type);
  while (st.phase !== Phase.GAME_OVER && st.phase !== Phase.ROUND_OVER && steps < max_turns) {
    steps++;
    if (st.count_all_cards() !== expected) {
      return { ok: false, reason: `invariante roto: ${st.count_all_cards()} != ${expected}`, seed, steps };
    }
    let ev = [];
    if (st.uno_window) {
      const w = st.uno_window;
      ev = bot.forgets_uno() ? eng.expire_uno_window(st) : eng.call_uno(st, w.player);
      if (ev.length) continue;
      st.uno_window = null;
      continue;
    }
    switch (st.phase) {
      case Phase.PLAYING: {
        const p = st.current;
        const d = bot.decide_turn(eng, st, p);
        if (d.action === 'play') ev = eng.play_card(st, p, d.card_id);
        else if (d.action === 'pass') ev = eng.pass_turn(st, p);
        else ev = eng.draw(st, p);
        if (ev.length === 0) ev = eng.on_turn_timeout(st);
        break;
      }
      case Phase.CHOOSING_COLOR: {
        const p = st.pending_roulette ? st.current : (st.resume ? st.resume.player : st.current);
        ev = eng.choose_color(st, p, bot.choose_color(eng, st, p));
        break;
      }
      case Phase.CHOOSING_SWAP_TARGET: {
        const p = st.resume ? st.resume.player : st.current;
        ev = eng.choose_swap_target(st, p, bot.choose_swap_target(eng, st, p));
        break;
      }
      case Phase.CHALLENGING: {
        const cd = st.challenge_data;
        const p = cd ? cd.target : st.current;
        const d = bot.decide_challenge(eng, st, p);
        ev = d.action === 'stack'
          ? eng.play_card(st, p, d.card_id)
          : eng.resolve_challenge(st, p, d.action === 'challenge');
        break;
      }
      default: break;
    }
    if (ev.length === 0) { ev = eng.on_choice_timeout(st); if (ev.length === 0) return { ok: false, reason: 'bloqueo: ninguna intencion avanza', seed, steps, phase: st.phase }; }
  }
  if (st.count_all_cards() !== expected) return { ok: false, reason: 'invariante roto al final', seed, steps };
  return { ok: true, steps, hit_limit: steps >= max_turns, winner: st.winner, phase: st.phase };
}

function runBatch(label, makeRules, count) {
  let limited = 0, worst = 0;
  const errors = [];
  for (let i = 0; i < count; i++) {
    const seed = (i * 2654435761) >>> 0;
    const res = simulate(makeRules(seed), seed);
    if (!res.ok) { errors.push(`semilla ${seed}: ${res.reason} (paso ${res.steps}, fase ${res.phase})`); if (errors.length > 4) break; }
    else { if (res.hit_limit) limited++; worst = Math.max(worst, res.steps); }
  }
  test(`${count} partidas de bots [${label}]`, () => {
    ok(errors.length === 0, errors.join(' | '));
  });
  return { limited, worst };
}

test('en linea: si un humano tarda mucho la IA toma el relevo y resume_human le devuelve el control', () => {
  const s = new GameSession({
    player_count: 2,
    rules: RuleSettings.classic(),
    seed: 42,
    bot_seats: [false, false],
    names: ['Ana', 'Beto'],
    auto_bot_on_timeout: true,
  });
  s.start_round();
  const actor = s.actor;
  ok(!s.is_afk(actor) && !s.is_bot(actor));
  // Agota el temporizador del turno del jugador humano.
  const evTakeover = s.tick(25);
  ok(evTakeover.some((e) => e.type === 'bot_takeover' && e.player === actor && e.active === true));
  ok(s.is_afk(actor), 'queda marcado como afk');
  ok(s.is_bot(actor), 'la IA toma el control del asiento');
  const pub = public_state(s);
  eq(pub.afk[actor], true, 'public_state publica que la IA juega por ese asiento');
  // El humano pulsa «Jugar» y recupera el control inmediatamente.
  const evBack = s.resume_human(actor);
  ok(evBack.some((e) => e.type === 'bot_takeover' && e.player === actor && e.active === false));
  ok(!s.is_afk(actor) && !s.is_bot(actor), 'recupera el control humano');
  ok(s.timer > 0, 'restaura el temporizador humano si seguia en su turno');
});

test('AFK bloquea acciones humanas mientras el bot controla el asiento y evita doble jugada', () => {
  const s = new GameSession({
    player_count: 2,
    rules: RuleSettings.classic(),
    seed: 101,
    bot_seats: [false, false],
    names: ['Ana', 'Beto'],
    auto_bot_on_timeout: true,
  });
  s.start_round();
  const actor = s.actor;
  const st = s.state;
  const card = new CardData(st.active_color, CardType.NUMBER, 5, 'afk_c1');
  const skip = new CardData(st.active_color, CardType.SKIP, 0, 'afk_s1');
  st.hands[actor].push(card, skip);

  // Entra en modo AFK (IA toma el relevo y programa bot_delay).
  const evAfk = s.tick(25);
  ok(evAfk.some((e) => e.type === 'bot_takeover' && e.player === actor && e.active === true));
  ok(s.bot_delay > 0, 'la IA tiene retraso programado');

  // Mientras la IA controla el asiento, ningun intento humano debe ejecutarse.
  eq(s.play_card(actor, card.id).length, 0, 'play_card bloqueado en AFK');
  eq(s.play_card(actor, skip.id).length, 0, 'play_card de salto bloqueado en AFK');
  eq(s.draw(actor).length, 0, 'draw bloqueado en AFK');
  eq(s.pass_turn(actor).length, 0, 'pass_turn bloqueado en AFK');
  eq(s.choose_color(actor, CardColor.BLUE).length, 0, 'choose_color bloqueado en AFK');
  eq(s.resolve_challenge(actor, false).length, 0, 'resolve_challenge bloqueado en AFK');
  eq(s.call_uno(actor).length, 0, 'call_uno bloqueado en AFK');
  eq(s.catch_uno(actor, 1 - actor).length, 0, 'catch_uno bloqueado en AFK');
  eq(s.actor, actor, 'el turno no cambio por intentos bloqueados');

  // Al pulsar «Jugar» recupera el control, cancela bot_delay y pasa el turno tras jugar normal.
  s.resume_human(actor);
  eq(s.bot_delay, -1, 'se cancela la jugada pendiente del bot');
  ok(s.timer > 0, 'se restaura el reloj humano');
  const evPlay = s.play_card(actor, card.id);
  ok(evPlay.some((e) => e.type === 'card_played' && e.player === actor), 'humano juega al volver');
  eq(s.state.current, 1 - actor, 'el turno pasa al otro jugador');
  // Intento rapido consecutivo sobre otra carta valida no debe ejecutarse.
  eq(s.play_card(actor, skip.id).length, 0, 'segunda carta consecutiva rechazada');
  eq(s.state.current, 1 - actor, 'el turno sigue siendo del otro jugador');
});

test('cartas numericas siempre pasan el turno en 2 a 6 jugadores', () => {
  for (const n of [2, 3, 4, 5, 6]) {
    const r = RuleSettings.classic();
    r.zero_rule = false;
    r.seven_rule = false;
    const s = new GameSession({
      player_count: n,
      rules: r,
      seed: 200 + n,
      bot_seats: Array.from({ length: n }, () => false),
    });
    s.start_round();
    const first = s.state.current;
    const c1 = new CardData(s.state.active_color, CardType.NUMBER, 4, `n${n}_1`);
    const c2 = new CardData(s.state.active_color, CardType.NUMBER, 4, `n${n}_2`);
    s.state.hands[first].push(c1, c2);
    const ev = s.play_card(first, c1.id);
    ok(ev.some((e) => e.type === 'card_played' && e.player === first));
    const expectedNext = (first + 1) % n;
    eq(s.state.current, expectedNext, `con ${n} jugadores pasa al asiento ${expectedNext}`);
    eq(s.play_card(first, c2.id).length, 0, `no deja jugar doble en ${n} jugadores`);
  }
});

test('regla del 0 rota las manos en los 6 jugadores sin perder cartas', () => {
  const r = RuleSettings.no_mercy();
  const s = new GameSession({
    player_count: 6,
    rules: r,
    seed: 606,
    bot_seats: Array.from({ length: 6 }, () => false),
  });
  s.start_round();
  const actor = s.state.current;
  const beforeCounts = s.state.hands.map((h) => h.length);
  const totalBefore = beforeCounts.reduce((a, b) => a + b, 0);
  const zero = new CardData(s.state.active_color, CardType.NUMBER, 0, 'z6_rot');
  s.state.hands[actor].push(zero);
  const ev = s.play_card(actor, zero.id);
  ok(ev.some((e) => e.type === 'hands_rotated'), 'roto manos en 6 jugadores');
  const totalAfter = s.state.hands.reduce((a, h) => a + h.length, 0);
  eq(totalAfter, totalBefore, 'total de cartas tras jugar el 0 y rotar');
});

test('partida simulada de 6 jugadores en Clasico y No Mercy termina sin bloquearse', () => {
  for (const preset of [RuleSettings.classic(), RuleSettings.no_mercy()]) {
    const s = new GameSession({
      player_count: 6,
      rules: preset,
      seed: 9006,
      bot_seats: Array.from({ length: 6 }, () => true),
    });
    s.start_round();
    let steps = 0;
    while (steps < 4000 && s.state.phase !== Phase.ROUND_OVER && s.state.phase !== Phase.GAME_OVER) {
      s.tick(0.5);
      steps++;
    }
    ok(s.state.phase === Phase.ROUND_OVER || s.state.phase === Phase.GAME_OVER,
      `la partida de 6 jugadores (${preset.preset_name}) no termino en ${steps} pasos`);
  }
});

test('eliminacion por penalizacion en 3 jugadores avanza el turno al siguiente vivo', () => {
  const r = RuleSettings.no_mercy();
  r.stacking_enabled = false;
  r.mercy_enabled = true;
  r.mercy_limit = 5;
  const eng = new RulesEngine(r);
  const st = new GameState(3, 77);
  eng.start_round(st, r);
  st.current = 0;
  st.direction = 1;
  st.hands[0] = [new CardData(st.active_color, CardType.DRAW_TWO, 0, 'm_d2')];
  st.hands[1] = [
    new CardData(CardColor.RED, CardType.NUMBER, 1, 'm1'),
    new CardData(CardColor.BLUE, CardType.NUMBER, 2, 'm2'),
    new CardData(CardColor.GREEN, CardType.NUMBER, 3, 'm3'),
    new CardData(CardColor.YELLOW, CardType.NUMBER, 4, 'm4'),
  ];
  st.hands[2] = [new CardData(CardColor.RED, CardType.NUMBER, 9, 'm5')];
  st.hands[0].push(new CardData(CardColor.GREEN, CardType.NUMBER, 8, 'm0'));
  eng.play_card(st, 0, 'm_d2');
  ok(st.eliminated[1], 'el asiento 1 es eliminado al llegar al limite de misericordia');
  eq(st.current, 2, 'el turno avanza al asiento 2 vivo, no queda atascado en el eliminado');
});

test('resume_human no hace nada si el asiento no es AFK y bot_seats siempre rechaza intenciones humanas', () => {
  const s = new GameSession({
    player_count: 2,
    rules: RuleSettings.classic(),
    seed: 55,
    bot_seats: [false, true],
  });
  s.start_round();
  s.state.current = 1;
  s._rearm();
  const c = new CardData(s.state.active_color, CardType.NUMBER, 3, 'b_c1');
  s.state.hands[1].push(c);
  eq(s.play_card(1, c.id).length, 0, 'asiento bot no acepta play_card humano');
  eq(s.resume_human(1).length, 0, 'resume_human no toma un asiento bot permanente');
  ok(s.is_bot(1), 'el bot permanente sigue siendo bot');
});

test('parejas: mapeo frente a frente para 4 y 6 jugadores', () => {
  ok(!can_team_mode(2) && !can_team_mode(3) && can_team_mode(4) && !can_team_mode(5) && can_team_mode(6));
  eq(team_of(0, 4), 0); eq(team_of(2, 4), 0);
  eq(team_of(1, 4), 1); eq(team_of(3, 4), 1);
  eq(partner_of(0, 4), 2); eq(partner_of(2, 4), 0);
  eq(partner_of(1, 4), 3); eq(partner_of(3, 4), 1);
  eq(partner_of(0, 6), 3); eq(partner_of(1, 6), 4); eq(partner_of(2, 6), 5);
});

test('parejas: ganar una ronda da puntos a ambos compañeros y no cuenta cartas del compañero', () => {
  const r = RuleSettings.classic(); r.win_points = 500;
  const { st, eng } = setup(4, r, [
    [N(R, 9)],
    [N(B, 7)],
    [N(G, 9), W(CardType.WILD)], // compañero del asiento 0 (asiento 2)
    [N(Y, 3)],
  ], N(R, 5));
  st.teams = true;
  const ev = eng._endRound(st, 0, []);
  const over = ev.find((x) => x.type === 'round_over');
  eq(over.points, 7 + 3, 'solo suma las cartas de los rivales (asientos 1 y 3)');
  eq(over.winner_team, 0);
  eq(st.scores[0], 10, 'anota para el asiento 0');
  eq(st.scores[2], 10, 'anota igual para el compañero (asiento 2)');
  eq(st.scores[1], 0);
});

test('parejas: eliminacion por piedad gana cuando solo queda un equipo vivo', () => {
  const r = RuleSettings.no_mercy();
  r.stacking_enabled = false;
  r.mercy_enabled = true;
  r.mercy_limit = 5;
  const { st, eng } = setup(4, r, [
    [T(R, CardType.DRAW_TWO), N(R, 8)],
    [N(R, 1), N(B, 2), N(G, 3), N(Y, 4)],
    [N(Y, 9)],
    [N(G, 6)],
  ], N(R, 5));
  st.teams = true;
  st.eliminated[3] = true;
  st.hands[3] = [];
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(st.eliminated[1], 'asiento 1 eliminado');
  const over = ev.find((x) => x.type === 'round_over');
  ok(over, 'termina la ronda al quedar un solo equipo vivo');
  eq(team_of(over.winner, 4), 0, 'gana el equipo 0');
});

test('parejas: BotAI no intenta intercambiar mano con su compañero ni frena por compañero con pocas cartas', () => {
  const r = RuleSettings.no_mercy();
  const bot = new BotAI(new Rng(12));
  const { st, eng } = setup(4, r, [
    [N(R, 7), N(B, 4)],
    [N(G, 1), N(G, 2), N(G, 3), N(G, 4)],
    [N(Y, 5)], // compañero de 0 con 1 carta
    [N(B, 8), N(B, 9)],
  ], N(R, 5));
  st.teams = true;
  st.phase = Phase.CHOOSING_SWAP_TARGET;
  st.resume = { player: 0, stage: 'swap' };
  const target = bot.choose_swap_target(eng, st, 0);
  ok(target !== 2, 'el bot no roba la mano de 1 carta de su propio compañero');
  eq(target, 3, 'elige al rival con menos cartas (asiento 3)');
});

test('reparto dinamico y divertido: jugadores reciben cartas especiales y variedad de colores', () => {
  for (const r of [RuleSettings.classic(), RuleSettings.no_mercy()]) {
    const st = new GameState(4, 777);
    const eng = new RulesEngine(r);
    eng.start_round(st);
    for (let p = 0; p < 4; p++) {
      const hand = st.hands[p];
      eq(hand.length, 7, `mano jugador ${p} tiene 7 cartas`);
      const hasActionOrWild = hand.some((c) => c.is_action || c.is_wild);
      ok(hasActionOrWild, `jugador ${p} tiene al menos una carta especial o comodin`);
      const distinctColors = new Set(hand.map((c) => c.color));
      ok(distinctColors.size >= 2, `jugador ${p} tiene variedad de colores (al menos 2)`);
    }
  }
});

test('regla match_time: duracion de la partida en minutos sin alterar el reloj por turno', () => {
  const c = RuleSettings.classic();
  eq(c.match_time, 0, 'modo normal por defecto sin limite de partida');
  for (const m of [0, 1, 5, 7, 10, 15, 60, 120]) {
    const parsed = RuleSettings.from_dict({ ...c.to_dict(), match_time: m });
    eq(parsed.match_time, m, `match_time ${m} min preservado`);
  }
  eq(RuleSettings.from_dict({ match_time: -3 }).match_time, 0, 'valor negativo rechazado');
  eq(RuleSettings.from_dict({ match_time: 999 }).match_time, 0, 'valor fuera de rango rechazado');
  eq(RuleSettings.from_dict({ match_time: 2.5 }).match_time, 0, 'valor no entero rechazado');

  // El reloj de turno de cada jugador es de 10s independientemente de match_time.
  const s0 = new GameSession({ player_count: 2, rules: RuleSettings.from_dict({ match_time: 0 }), seed: 12, bot_seats: [false, false] });
  s0.start_round();
  eq(s0.match_timer, -1, 'sin reloj global en modo normal');
  eq(s0.timer, 10, 'reloj por turno en 10s');

  const s5 = new GameSession({ player_count: 2, rules: RuleSettings.from_dict({ match_time: 5, win_points: 500 }), seed: 12, bot_seats: [false, false] });
  s5.start_round();
  eq(s5.match_timer, 300, 'temporizador global de 5 minutos = 300s');
  eq(s5.match_timer_total, 300);
  eq(s5.timer, 10, 'reloj por turno sigue siendo 10s');

  // El reloj global corre de forma continua sin detenerse entre ticks.
  s5.tick(10);
  eq(s5.match_timer, 290, 'descuenta 10s continuos');

  // Al llegar a 0 se publica correctamente en public_state.
  const pub = public_state(s5);
  eq(pub.match_timer, 290, 'public_state incluye match_timer');
  eq(pub.match_timer_total, 300, 'public_state incluye match_timer_total');
});

test('match_timeout: gana quien tiene menos puntos en la mano (individual y parejas)', () => {
  // Individual: jugador 0 tiene 50 (comodin), jugador 1 tiene 3, jugador 2 tiene 20 (salto). Gana 1.
  const r = RuleSettings.classic();
  r.match_time = 5;
  r.win_points = 500;
  const s = new GameSession({ player_count: 3, rules: r, seed: 42, bot_seats: [false, false, false] });
  s.start_round();
  s.state.hands = [
    [mkCard(CardColor.WILD, CardType.WILD, -1, 'w0')],
    [mkCard(R, CardType.NUMBER, 3, 'n1')],
    [mkCard(B, CardType.SKIP, -1, 'sk2')],
  ];
  s.match_timer = 1;
  const ev = s.tick(2);
  ok(ev.some((e) => e.type === 'match_timeout'), 'emite match_timeout');
  const ro = ev.find((e) => e.type === 'round_over');
  const go = ev.find((e) => e.type === 'game_over');
  ok(ro && go, 'termina inmediatamente la partida completa incluso con win_points=500');
  eq(s.phase, Phase.GAME_OVER);
  eq(ro.reason, 'match_timeout');
  eq(ro.winner, 1, 'gana el jugador con menos puntos en la mano');
  eq(ro.hand_points[0], 50);
  eq(ro.hand_points[1], 3);
  eq(ro.hand_points[2], 20);
  eq(s.match_timer, 0, 'temporizador queda en 0');

  // Parejas (4 jugadores: equipo 0 = asientos 0 y 2, equipo 1 = asientos 1 y 3).
  // Asiento 2 tiene menos puntos (1), asi que gana el equipo 0 (0 + 2).
  const sTeam = new GameSession({ player_count: 4, rules: r, seed: 42, bot_seats: [false, false, false, false], teams: true });
  sTeam.start_round();
  sTeam.state.hands = [
    [mkCard(CardColor.WILD, CardType.WILD, -1, 'wt0')], // 50
    [mkCard(R, CardType.NUMBER, 7, 'nt1')],             // 7
    [mkCard(G, CardType.NUMBER, 1, 'nt2')],             // 1 -> menor mano!
    [mkCard(B, CardType.NUMBER, 9, 'nt3')],             // 9
  ];
  sTeam.match_timer = 0.5;
  const evT = sTeam.tick(1);
  const roT = evT.find((e) => e.type === 'round_over');
  ok(roT && roT.teams === true, 'modo parejas preservado');
  eq(roT.winner, 2, 'jugador 2 tiene la mano mas baja');
  eq(roT.winner_team, team_of(2, 4), 'gana el equipo del jugador con menos puntos');
  eq(JSON.stringify(roT.team_members.slice().sort()), JSON.stringify([0, 2]), 'ambos integrantes del equipo ganan');

  // Desempate por cantidad de cartas cuando empatan en puntos (9 vs 4+5).
  const sTie = new GameSession({ player_count: 2, rules: r, seed: 42, bot_seats: [false, false] });
  sTie.start_round();
  sTie.state.hands = [
    [mkCard(R, CardType.NUMBER, 4, 'ta'), mkCard(B, CardType.NUMBER, 5, 'tb')], // 9 pts, 2 cartas
    [mkCard(G, CardType.NUMBER, 9, 'tc')],                                      // 9 pts, 1 carta
  ];
  sTie.match_timer = 0.1;
  const evTie = sTie.tick(1);
  eq(evTie.find((e) => e.type === 'round_over').winner, 1, 'desempate por menos cartas');

  // Si un jugador ya gano antes de que acabe el tiempo, match_timer no vuelve a disparar timeout.
  const sDone = new GameSession({ player_count: 2, rules: r, seed: 42, bot_seats: [false, false] });
  sDone.start_round();
  sDone.state.phase = Phase.GAME_OVER;
  sDone.match_timer = 0.1;
  eq(sDone.tick(5).length, 0, 'no hace nada si la partida ya termino');
});

test('barajado al reciclar descarte no crea bucles ciclicos', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(B, 3)], [N(G, 1)]], N(R, 5), { deck: [] });
  st.discard = [N(R, 1), N(R, 2), N(R, 3), N(R, 4), N(B, 5), N(Y, 6)].map((c, i) => mkCard(c.color, c.type, c.value, `c${i}`));
  const ev = eng.draw(st, 0);
  ok(ev.some((e) => e.type === 'deck_reshuffled'));
  eq(st.discard.length, 1);
  ok(st.deck.length >= 4);
});

test('Fair RNG: mulligan inteligente garantiza mano jugable, accion/comodin, colores e IDs unicos', () => {
  for (const r of [RuleSettings.classic(), RuleSettings.no_mercy()]) {
    for (let s = 1; s <= 25; s++) {
      const st = new GameState(4, s);
      const eng = new RulesEngine(r);
      eng.start_round(st);
      const expected = deck_size(r.deck_type);
      eq(st.count_all_cards(), expected, 'invariante de cartas');
      const allIds = [
        ...st.deck.map((c) => c.id),
        ...st.discard.map((c) => c.id),
        ...st.hands.flat().map((c) => c.id),
      ];
      eq(new Set(allIds).size, expected, 'sin cartas duplicadas');
      for (let p = 0; p < 4; p++) {
        const hand = st.hands[p];
        eq(hand.length, 7);
        ok(eng.has_any_play(st, p), `jugador ${p} tiene al menos una jugada inicial`);
        ok(hand.some((c) => c.is_action || c.is_wild), `jugador ${p} tiene accion o comodin`);
        ok(new Set(hand.map((c) => c.color)).size >= 2, `jugador ${p} tiene >= 2 colores`);
      }
    }
  }
});

test('Fair RNG: PRD y regla de piedad evitan rachas largas de robos muertos o sin especiales', () => {
  const r = RuleSettings.classic();
  const st = new GameState(2, 123);
  const eng = new RulesEngine(r);
  st.round_number = 1;
  st.phase = Phase.PLAYING;
  st.hands = [[N(B, 3)].map((c, i) => mkCard(c.color, c.type, c.value, `h0_${i}`)), [mkCard(G, CardType.NUMBER, 1, 'h1_0')]];
  st.discard = [mkCard(R, CardType.NUMBER, 5, 'top0')];
  st.active_color = R;
  // Mazo con carta jugable abajo y dos no jugables arriba (pop desde el final).
  st.deck = [
    mkCard(R, CardType.SKIP, -1, 'd0'),
    mkCard(G, CardType.NUMBER, 8, 'd1'),
    mkCard(Y, CardType.NUMBER, 2, 'd2'),
    mkCard(B, CardType.NUMBER, 4, 'd3'),
  ];
  st.total_cards = st.count_all_cards();
  st.draw_streak = [2, 0];
  st.dry_draws = [3, 0];
  const card = eng._drawOne(st, 0, []);
  ok(eng._matches(st, card), 'la regla de piedad entrega una carta jugable tras racha de robos');
  ok(card.is_action || card.is_wild, 'PRD prioriza especial jugable cuando dry_draws >= 2');
  eq(st.draw_streak[0], 0, 'reinicia draw_streak al recibir carta jugable');
  eq(st.dry_draws[0], 0, 'reinicia dry_draws al recibir carta especial');
  eq(st.count_all_cards(), st.total_cards, 'invariante intacto');
});

test('sin eventos sorpresa: no cambia sentido, color ni resta cartas sin una jugada real', () => {
  const r = RuleSettings.classic();
  const st = new GameState(3, 19);
  const eng = new RulesEngine(r);
  eng.start_round(st);
  const handsBefore = st.hands.map((h) => h.length);
  const dirBefore = st.direction;
  const colorBefore = st.active_color;
  const ev = [];
  for (let i = 0; i < 20; i++) {
    eng._advanceTurn(st, ev, 1);
  }
  ok(!ev.some((e) => e.type === 'table_event'), 'no debe emitir eventos sorpresa de mesa');
  ok(!ev.some((e) => e.type === 'direction_changed'), 'no cambia el sentido sin jugar Reversa');
  ok(!ev.some((e) => e.type === 'color_changed'), 'no cambia el color sin jugar carta');
  eq(st.direction, dirBefore, 'direccion intacta');
  eq(st.active_color, colorBefore, 'color activo intacto');
  eq(JSON.stringify(st.hands.map((h) => h.length)), JSON.stringify(handsBefore), 'no resta ni altera cartas en mano');
});

test('mazo vacio se baraja de inmediato al robar la ultima carta para quedar listo', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[N(B, 3)], [N(G, 1)]], N(R, 5), {
    deck: [N(Y, 2)],
  });
  st.discard = [N(R, 1), N(R, 2), N(G, 4), N(B, 7), N(R, 5)].map((c, i) => mkCard(c.color, c.type, c.value, `rd${i}`));
  st.total_cards = st.count_all_cards();
  const topId = st.top.id;
  const ev = eng.draw(st, 0);
  ok(ev.some((e) => e.type === 'deck_reshuffled'), 'rebaraja automaticamente al agotar la ultima carta del mazo');
  ok(st.deck.length === 4, 'el mazo queda repuesto y listo de inmediato sin esperar otro turno');
  eq(st.discard.length, 1, 'solo queda la carta superior en el descarte');
  eq(st.top.id, topId, 'se conserva la carta superior del descarte');
  eq(st.count_all_cards(), st.total_cards, 'invariante de cartas intacto');
});

test('mazo vacio se baraja de inmediato tras jugar carta si ya habia descarte acumulado', () => {
  const r = RuleSettings.classic();
  const { st, eng } = setup(2, r, [[T(R, CardType.DISCARD_ALL), N(R, 4), N(R, 6), N(B, 9)], [N(G, 1)]], N(R, 5), {
    deck: [],
  });
  const ev = eng.play_card(st, 0, st.hands[0][0].id);
  ok(ev.some((e) => e.type === 'deck_reshuffled'), 'rebaraja automaticamente al haber cartas disponibles en descarte');
  ok(st.deck.length > 0, 'el mazo vuelve a tener cartas inmediatamente');
  eq(st.discard.length, 1, 'conserva solo la carta superior');
  eq(st.count_all_cards(), st.total_cards, 'invariante de cartas intacto');
});

test('Fair RNG: balanceo por historial da sinergia a rezagados sin castigar al lider', () => {
  const r = RuleSettings.classic();
  for (let s = 1; s <= 20; s++) {
    const sess = new GameSession({
      player_count: 4,
      rules: r,
      seed: s,
      session_wins: [4, 0, 0, 0],
    });
    sess.start_round();
    const st = sess.state;
    const eng = sess.engine;
    const total = deck_size(r.deck_type);
    eq(st.count_all_cards(), total);
    // El lider sigue recibiendo una mano justa completa (no castigada).
    ok(eng.has_any_play(st, 0), 'el lider conserva mano jugable');
    ok(st.hands[0].some((c) => c.is_action || c.is_wild), 'el lider conserva carta especial');
    // Los demas jugadores reciben sinergia inicial (>= 2 jugables o par del mismo color).
    for (let p = 1; p < 4; p++) {
      const h = st.hands[p];
      const playable = h.filter((c) => eng._matchesCard(c, st.top)).length;
      const samePair = eng._hasSameColorPair(h);
      ok(playable >= 2 || samePair, `jugador rezagado ${p} tiene sinergia inicial`);
    }
  }
});

test('Fair RNG: mayor frecuencia (no siempre) de +4 inicial para todos los jugadores', () => {
  for (const r of [RuleSettings.classic(), RuleSettings.no_mercy()]) {
    let allHavePlusFour = 0;
    const ROUNDS = 120;
    const expected = deck_size(r.deck_type);
    const isPlusFour = (c) => c.type === CardType.WILD_DRAW_FOUR || c.type === CardType.WILD_REVERSE_DRAW_FOUR;
    for (let s = 1; s <= ROUNDS; s++) {
      const st = new GameState(4, 1000 + s);
      const eng = new RulesEngine(r);
      eng.start_round(st);
      eq(st.count_all_cards(), expected, 'invariante de cartas');
      if (st.hands.every((h) => h.some(isPlusFour))) allHavePlusFour++;
    }
    ok(allHavePlusFour >= 50, `debe ocurrir con alta frecuencia en ${r.preset_name}: ${allHavePlusFour}/${ROUNDS}`);
    ok(allHavePlusFour < ROUNDS, `no debe ocurrir siempre en ${r.preset_name}: ${allHavePlusFour}/${ROUNDS}`);
  }
});

const stats = [];
stats.push(['Clasico', runBatch('Clasico', () => RuleSettings.classic(), 1000)]);
stats.push(['No Mercy', runBatch('No Mercy', () => RuleSettings.no_mercy(), 1000)]);
stats.push(['Aleatorio', runBatch('reglas aleatorias', (seed) => {
  const rng = new Rng(seed);
  const r = rng.next() < 0.5 ? RuleSettings.classic() : RuleSettings.no_mercy();
  r.deck_type = rng.next() < 0.5 ? DeckType.CLASSIC : DeckType.NO_MERCY;
  r.stacking_enabled = rng.next() < 0.5;
  r.mixed_stacking = rng.next() < 0.5;
  r.seven_rule = rng.next() < 0.5;
  r.zero_rule = rng.next() < 0.5;
  r.mercy_enabled = rng.next() < 0.5;
  r.mercy_limit = 10 + rng.randi(31);
  r.draw_until_match = rng.next() < 0.5;
  r.force_play_drawn = rng.next() < 0.5;
  r.jump_in = false;
  r.challenge_wild4 = rng.next() < 0.5;
  r.uno_penalty_cards = rng.randi(7);
  r.win_points = [0, 250, 500][rng.randi(3)];
  return r;
}, 1000)]);

// === Informe ===============================================================
console.log('');
for (const [label, s] of stats) {
  console.log(`  simulacion ${label}: ${s.limited} partidas alcanzaron el limite de 5000 turnos (maximo observado: ${s.worst} pasos)`);
}
console.log('');
if (failures.length) { console.log('FALLOS:'); for (const f of failures) console.log('  x ' + f); console.log(''); }
console.log(`${pass} pruebas OK, ${fail} fallos`);
process.exit(fail === 0 ? 0 : 1);
