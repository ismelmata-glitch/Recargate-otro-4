import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEAT_LAYOUTS,
  SLOT,
  PAD_THICKNESS,
  default_opp_scale,
  opp_fan_spread,
  surface_point,
  seat_xz,
  seat_pad_pose,
  seat_fan_pose,
} from '../src/seat_layout.js';

const TABLE_TOP_Y = -0.22;
const PLANET_R = 12.0;
const CARD_H = 2.19;

test('surface_point keeps tables flat at TABLE_TOP_Y and follows sphere on planets', () => {
  const flat = surface_point(4.4, -3.2, { table: true, tableTopY: TABLE_TOP_Y, planetR: PLANET_R });
  assert.equal(flat.y, TABLE_TOP_Y);
  assert.equal(flat.nx, 0);
  assert.equal(flat.ny, 1);
  assert.equal(flat.nz, 0);

  const dome = surface_point(4.3, 0.2, { table: false, tableTopY: TABLE_TOP_Y, planetR: PLANET_R });
  const expectedY = TABLE_TOP_Y - PLANET_R + Math.sqrt(PLANET_R * PLANET_R - 4.3 * 4.3 - 0.2 * 0.2);
  assert.ok(Math.abs(dome.y - expectedY) < 1e-6);
  const normLen = Math.hypot(dome.nx, dome.ny, dome.nz);
  assert.ok(Math.abs(normLen - 1) < 1e-6);
  assert.ok(dome.y < TABLE_TOP_Y, 'planet curvature slopes below apex');
});

test('all table seats stay inside smallest table boundary (museo_egipcio ±5.58 & nave apothem 5.63) and clear of center ring (2.65)', () => {
  for (const playerCount of [2, 3, 4, 5, 6]) {
    for (const narrow of [false, true]) {
      for (const name of SEAT_LAYOUTS[playerCount]) {
        const slot = SLOT[name];
        if (slot === 0) continue;
        const { x, z } = seat_xz(slot, playerCount, { table: true, narrow, spread: 1 });
        const r = Math.hypot(x, z);
        assert.ok(Math.abs(x) <= 4.92, `seat ${name} x=${x} fits inside square/hex rim`);
        assert.ok(Math.abs(z) <= 4.92, `seat ${name} z=${z} fits inside square/hex rim`);
        assert.ok(r >= 3.35, `seat ${name} r=${r} clears center ring 2.65`);
      }
    }
  }
});

test('seat fans rest directly on top of seat pads instead of floating high above tables or planets', () => {
  for (const table of [true, false]) {
    for (const playerCount of [2, 4, 5, 6]) {
      for (const name of SEAT_LAYOUTS[playerCount]) {
        const slot = SLOT[name];
        if (slot === 0) continue;
        const opts = { table, playerCount, narrow: false, spread: 1, tableTopY: TABLE_TOP_Y, planetR: PLANET_R, cardH: CARD_H };
        const pad = seat_pad_pose(slot, opts);
        const fan = seat_fan_pose(slot, opts);
        const dist = Math.hypot(fan.x - pad.x, fan.y - pad.y, fan.z - pad.z);
        // Bottom edge of center card sits just above the pad thickness (~0.02..0.22 clearance).
        assert.ok(dist > 0.65 && dist < 1.15, `fan grounded closely on pad (dist=${dist}, table=${table}, count=${playerCount}, slot=${name})`);
        assert.ok(pad.y > pad.surfY && pad.y <= pad.surfY + PAD_THICKNESS, 'pad sits flush on surface');
      }
    }
  }
});

test('opponent card scale and fan spread stay proportional across 2-6 seats', () => {
  assert.ok(default_opp_scale(4, false) >= 0.78 && default_opp_scale(4, false) <= 0.85);
  assert.ok(default_opp_scale(6, false) >= 0.64 && default_opp_scale(6, false) <= 0.72);
  assert.ok(opp_fan_spread(4, false, 6, false) > opp_fan_spread(6, false, 6, false));
  assert.equal(opp_fan_spread(4, false, 1, true), 0);
});

test('left/right seats are mirror symmetric and clear tabletop props at (±4.5, -3.6)', () => {
  for (const playerCount of [3, 4, 5, 6]) {
    const L = seat_xz(SLOT.left, playerCount, { table: true, narrow: false, spread: 1 });
    const R = seat_xz(SLOT.right, playerCount, { table: true, narrow: false, spread: 1 });
    assert.equal(L.x, -R.x);
    assert.equal(L.z, R.z);
  }
  for (const playerCount of [5, 6]) {
    const TL = seat_xz(SLOT.topLeft, playerCount, { table: true, narrow: false, spread: 1 });
    const distProp = Math.hypot(TL.x - (-4.5), TL.z - (-3.6));
    assert.ok(distProp >= 1.5, `topLeft clears tabletop props at (-4.5,-3.6): dist=${distProp}`);
  }
});
