import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS, DEFAULT_SCENARIO, get_scenario, is_planet } from '../src/scenarios/index.js';
import { CARD_STYLES, DEFAULT_CARD_STYLE, get_card_style, set_card_style, active_highlight, FACE_HEX, FACE_NAMES } from '../src/card_styles/index.js';
import { CardColor } from '../src/card_data.js';
import { hand_card_slot, hand_hover_pose, hand_z_step, pick_fan_slot, is_touch_drag_up } from '../src/hand_layout.js';

test('escenarios modulares registrados sin duplicados ni fugas de arranque', () => {
  assert.equal(SCENARIOS.length, 32);
  const ids = new Set(SCENARIOS.map((s) => s.id));
  assert.equal(ids.size, 32);
  assert.equal(get_scenario(DEFAULT_SCENARIO).id, 'tierra');
  assert.equal(get_scenario('inexistente').id, 'tierra');
  assert.equal(is_planet('tierra'), true);
  assert.equal(is_planet('alfombra'), false);
  assert.equal(is_planet('cafeteria'), false);
  assert.equal(SCENARIOS.filter((s) => s.cat === 'planet').length, 10);
  assert.equal(SCENARIOS.filter((s) => s.cat === 'interior').length, 22);
});

test('estilos de cartas por escenario mas especiales registrados y conmutables', () => {
  assert.equal(CARD_STYLES.length, 34);
  const ids = new Set(CARD_STYLES.map((s) => s.id));
  assert.equal(ids.size, 34);
  assert.equal(CARD_STYLES.filter((s) => s.cat === 'planet').length, 10);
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
  assert.equal(highlightModes.size, 22, 'Cada estilo de carta debe tener su propio modo de resaltado');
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

