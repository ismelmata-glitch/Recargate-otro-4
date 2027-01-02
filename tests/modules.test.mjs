import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS, DEFAULT_SCENARIO, get_scenario, is_planet } from '../src/scenarios/index.js';
import { CARD_STYLES, DEFAULT_CARD_STYLE, get_card_style, set_card_style, active_highlight, FACE_HEX, FACE_NAMES } from '../src/card_styles/index.js';
import { CardColor } from '../src/card_data.js';
import { hand_card_slot, hand_count_scale, hand_hover_pose, hand_z_step, pick_fan_slot, is_touch_drag_up, solve_hand_paso } from '../src/hand_layout.js';
import { FLIGHT_PRESETS, create_card_flight, sample_card_flight } from '../src/card_motion.js';
import { MUSIC_TRACKS, DEFAULT_MUSIC_TRACK, get_music_track, clamp_music_vol_pct } from '../src/music_manager.js';

test('escenarios modulares registrados sin duplicados ni fugas de arranque', () => {
  assert.equal(SCENARIOS.length, 33);
  const ids = new Set(SCENARIOS.map((s) => s.id));
  assert.equal(ids.size, 33);
  assert.equal(get_scenario(DEFAULT_SCENARIO).id, 'tierra');
  assert.equal(get_scenario('inexistente').id, 'tierra');
  assert.equal(is_planet('tierra'), true);
  assert.equal(is_planet('reino_hyrule'), true);
  assert.equal(is_planet('alfombra'), false);
  assert.equal(is_planet('cafeteria'), false);
  assert.equal(SCENARIOS.filter((s) => s.cat === 'planet').length, 11);
  assert.equal(SCENARIOS.filter((s) => s.cat === 'interior').length, 22);
});

test('estilos de cartas por escenario mas especiales registrados y conmutables', () => {
  assert.equal(CARD_STYLES.length, 35);
  const ids = new Set(CARD_STYLES.map((s) => s.id));
  assert.equal(ids.size, 35);
  assert.equal(CARD_STYLES.filter((s) => s.cat === 'planet').length, 11);
  assert.equal(CARD_STYLES.filter((s) => s.cat === 'interior').length, 22);
  assert.equal(CARD_STYLES.filter((s) => s.cat === 'special').length, 2);

  for (const sc of SCENARIOS) {
    const match = get_card_style(sc.id);
    assert.equal(match.id, sc.id, `Falta estilo de carta para escenario ${sc.id}`);
    assert.equal(match.scenario, sc.id);
    assert.equal(match.cat, sc.cat);
  }

  assert.equal(get_card_style(DEFAULT_CARD_STYLE).id, 'clasico');
  assert.equal(get_card_style('inexistente').id, 'clasico');
  const highlightModes = new Set();
  for (const style of CARD_STYLES) {
    set_card_style(style.id);
    const hl = active_highlight();
    assert.ok(hl && typeof hl.mode === 'string' && hl.mode.length > 0, `Falta modo de resaltado en ${style.id}`);
    assert.match(hl.color, /^#[0-9a-f]{6}$/i);
    assert.match(hl.accent, /^#[0-9a-f]{6}$/i);
    assert.ok(hl.lift >= 0.14 && hl.lift <= 0.3);
    assert.ok(hl.pulseSpeed >= 3 && hl.pulseSpeed <= 7);
    highlightModes.add(hl.mode);
    for (const c of [CardColor.RED, CardColor.BLUE, CardColor.GREEN, CardColor.YELLOW, CardColor.WILD]) {
      assert.match(FACE_HEX[c], /^#[0-9a-f]{6}$/i);
    }
    assert.equal(style.colorNames.length, 4);
    const rgbs = [0, 1, 2, 3].map((k) => {
      const hex = FACE_HEX[k];
      return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    });
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const dist = Math.hypot(rgbs[i][0] - rgbs[j][0], rgbs[i][1] - rgbs[j][1], rgbs[i][2] - rgbs[j][2]);
        assert.ok(dist >= 95, `Colores muy parecidos en ${style.id}: ${FACE_HEX[i]} vs ${FACE_HEX[j]} (dist=${dist.toFixed(1)})`);
      }
    }
  }
  assert.equal(highlightModes.size, 23, 'Cada estilo de carta debe tener su propio modo de resaltado');
  set_card_style('dorado');
  assert.deepEqual([...FACE_NAMES], ['Rojo', 'Azul', 'Verde', 'Amarillo']);
  set_card_style('alfombra');
  assert.deepEqual([...FACE_NAMES], ['Rojo', 'Azul', 'Verde', 'Amarillo']);
  set_card_style(DEFAULT_CARD_STYLE);
  assert.equal(FACE_HEX[CardColor.RED], '#e52521');
  assert.deepEqual([...FACE_NAMES], ['Rojo', 'Azul', 'Verde', 'Amarillo']);
});

test('abanico de mano centrado y realce en su propio lugar sin saltar al frente', () => {
  for (const n of [1, 3, 5, 7, 15, 25, 35]) {
    const step = hand_z_step(n);
    assert.ok(step >= 0.022, `Z step demasiado fino para ${n} cartas: ${step}`);
    for (let i = 0; i < n; i++) {
      const slot = hand_card_slot(i, n);
      const pose = hand_hover_pose(slot, n);
      assert.equal(pose.z, slot.z, `La carta ${i}/${n} debe mantener su profundidad en Z`);
      assert.equal(pose.scale, 1, `La carta ${i}/${n} no debe agrandarse al levantarse`);
      assert.ok(pose.y > slot.y, `La carta ${i}/${n} debe levantarse en Y`);
    }
    const frontSlot = hand_card_slot(n - 1, n);
    const backSlot = hand_card_slot(0, n);
    assert.ok(Math.abs(frontSlot.z + backSlot.z) < 1e-9, `El abanico en ${n} debe quedar centrado en Z`);
    const hoverFirst = hand_hover_pose(backSlot, n);
    const hoverLast = hand_hover_pose(frontSlot, n);
    assert.equal(hoverFirst.z, backSlot.z);
    assert.equal(hoverLast.z, frontSlot.z);
  }

  // Cuando el ancho sobra, conserva el paso normal; si no cabe, aprieta hasta caber.
  const measureWidth = (paso) => 2 * 9 * Math.sin(3 * paso) + 1.46;
  assert.equal(solve_hand_paso(measureWidth, 20, 0.088), 0.088);
  const tight = solve_hand_paso(measureWidth, 3.0, 0.088, 0.002, 12);
  assert.ok(tight < 0.088 && tight >= 0.002);
  assert.ok(measureWidth(tight) <= 3.0 + 1e-6);
  // Si ni a paso mínimo cabe, devuelve exactamente loPaso como suelo seguro.
  assert.equal(solve_hand_paso(measureWidth, 0.5, 0.088, 0.002, 12), 0.002);
  // Override explícito opts.paso se respeta en hand_card_slot.
  const s0 = hand_card_slot(0, 7, { paso: 0.02 });
  const s6 = hand_card_slot(6, 7, { paso: 0.02 });
  assert.ok(Math.abs(s6.x - s0.x - 2 * 9 * Math.sin(3 * 0.02)) < 1e-9);
  // Escala dinámica: hasta 7 cartas mantiene 1.0 y al crecer encoge con suavidad hasta 0.76.
  assert.equal(hand_count_scale(1), 1);
  assert.equal(hand_count_scale(7), 1);
  assert.ok(hand_count_scale(10) < 1 && hand_count_scale(10) > hand_count_scale(14));
  assert.equal(hand_count_scale(30), 0.76);
});

test('selección táctil por abanico en reposo e intención de arrastre vertical', () => {
  const rects = [
    { left: 40, right: 120, top: 600, bottom: 720 },
    { left: 75, right: 155, top: 595, bottom: 715 },
    { left: 110, right: 190, top: 595, bottom: 715 },
    { left: 145, right: 225, top: 600, bottom: 720 },
  ];
  assert.equal(pick_fan_slot([], 100, 650), -1);
  // Recorre cada franja visible de izquierda a derecha sin saltar cartas.
  assert.equal(pick_fan_slot(rects, 50, 650), 0);
  assert.equal(pick_fan_slot(rects, 90, 650), 1);
  assert.equal(pick_fan_slot(rects, 125, 650), 2);
  assert.equal(pick_fan_slot(rects, 180, 650), 3);
  assert.equal(pick_fan_slot(rects, 232, 650), 3);
  assert.equal(pick_fan_slot(rects, 32, 650), 0);
  // Fuera de la banda vertical o demasiado lejos en horizontal se deselecciona.
  assert.equal(pick_fan_slot(rects, 125, 500), -1);
  assert.equal(pick_fan_slot(rects, 125, 800), -1);
  assert.equal(pick_fan_slot(rects, 300, 650), -1);

  // Explorar de lado nunca dispara arrastre de jugada; tirar claro hacia arriba sí.
  assert.equal(is_touch_drag_up(60, 10), false);
  assert.equal(is_touch_drag_up(40, 35), false);
  assert.equal(is_touch_drag_up(0, -40), false);
  assert.equal(is_touch_drag_up(6, 48), true);
  assert.equal(is_touch_drag_up(-15, 60), true);
});

test('cinemática orgánica de vuelo de cartas: curva suave, giro, elasticidad y aterrizaje exacto', () => {
  const from = { x: -1.05, y: 0.3, z: 0 };
  const to = { x: 1.05, y: 0.1, z: 4.5 };
  const out = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1, shScale: 1, shAlpha: 0 };

  for (const kind of Object.keys(FLIGHT_PRESETS)) {
    const flip = kind === 'draw_self' || kind === 'flip_open' || kind === 'play' || kind === 'play_heavy';
    const f = create_card_flight({
      kind,
      from,
      to,
      startRot: { x: -Math.PI / 2, y: Math.PI, z: 0 },
      endRot: { x: -Math.PI / 2, y: flip ? 0 : Math.PI, z: 0.15 },
      seed: 0.82,
      flip,
    });

    sample_card_flight(f, 0, out);
    assert.ok(Math.abs(out.x - from.x) < 1e-6 && Math.abs(out.y - from.y) < 1e-6 && Math.abs(out.z - from.z) < 1e-6);
    assert.ok(Math.abs(out.sx - 1) < 1e-6 && Math.abs(out.sy - 1) < 1e-6);

    sample_card_flight(f, 0.5, out);
    assert.ok(out.y > Math.max(from.y, to.y) + 0.5, `${kind} debe elevarse en arco`);
    assert.ok(out.sy > 1.01, `${kind} debe mostrar leve elasticidad aerodinámica en el aire`);
    assert.ok(out.shScale > 0.5 && out.shScale < 1.1, `${kind} escala de sombra en rango válido`);
    assert.ok(out.shAlpha > 0.05 && out.shAlpha < 0.4, `${kind} opacidad de sombra en rango válido`);
    assert.ok(Number.isFinite(out.rx) && Number.isFinite(out.ry) && Number.isFinite(out.rz));
    if (flip) {
      assert.ok(out.ry > 0.2 && out.ry < Math.PI - 0.2, `${kind} debe voltear a mitad del vuelo (${out.ry})`);
    }

    sample_card_flight(f, 1, out);
    assert.ok(Math.abs(out.x - to.x) < 1e-6 && Math.abs(out.y - to.y) < 1e-6 && Math.abs(out.z - to.z) < 1e-6);
    assert.ok(Math.abs(out.rx - (-Math.PI / 2)) < 1e-6);
    assert.ok(Math.abs(out.ry - (flip ? 0 : Math.PI)) < 1e-6);
    assert.ok(Math.abs(out.rz - 0.15) < 1e-6);
    assert.ok(Math.abs(out.sx - 1) < 1e-6 && Math.abs(out.sy - 1) < 1e-6);
  }

  // Continuidad de velocidad en la cima del arco (sin quiebre rígido en t=0.5).
  const arc = create_card_flight({ kind: 'play', from, to, seed: 0.2, flip: true });
  const a = { ...out }, b = { ...out }, c = { ...out };
  sample_card_flight(arc, 0.48, a);
  sample_card_flight(arc, 0.5, b);
  sample_card_flight(arc, 0.52, c);
  const dx1 = b.x - a.x, dx2 = c.x - b.x;
  const dy1 = b.y - a.y, dy2 = c.y - b.y;
  assert.ok(Math.abs(dx2 - dx1) < 0.08, 'Movimiento horizontal suave sin quiebre en la cima');
  assert.ok(Math.abs(dy2 - dy1) < 0.08, 'Movimiento vertical suave sin quiebre en la cima');
});

test('pistas de musica de fondo registradas sin duplicados y con volumen seguro', () => {
  assert.equal(MUSIC_TRACKS.length, 11);
  const ids = new Set(MUSIC_TRACKS.map((t) => t.id));
  assert.equal(ids.size, MUSIC_TRACKS.length);
  assert.equal(get_music_track(DEFAULT_MUSIC_TRACK).id, 'zelda_overworld');
  assert.equal(get_music_track('inexistente').id, 'zelda_overworld');
  assert.equal(get_music_track('off').bpm, 0);
  for (const t of MUSIC_TRACKS) {
    if (t.id !== 'off') assert.ok(t.bpm > 0, `BPM invalido en ${t.id}`);
  }
  assert.equal(clamp_music_vol_pct(150), 100);
  assert.equal(clamp_music_vol_pct(-10), 0);
  assert.equal(clamp_music_vol_pct(37), 35);
  assert.equal(clamp_music_vol_pct(NaN), 35);
});


