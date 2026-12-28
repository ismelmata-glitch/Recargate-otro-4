// Geometria y ubicacion de asientos sobre mesas y planetas.
//
// Modulo puro (sin dependencia de Three.js ni DOM) para mantener un encuadre
// armonico, sin cartas flotando en el aire y facil de comprobar en pruebas.

export const SEAT_LAYOUTS = Object.freeze({
  1: ['bottom'],
  2: ['bottom', 'top'],
  3: ['bottom', 'left', 'right'],
  4: ['bottom', 'left', 'top', 'right'],
  5: ['bottom', 'left', 'topLeft', 'topRight', 'right'],
  6: ['bottom', 'left', 'topLeft', 'top', 'topRight', 'right'],
});

export const SLOT = Object.freeze({
  bottom: 0,
  top: 1,
  left: 2,
  right: 3,
  topLeft: 4,
  topRight: 5,
});

// Colores de posavasos emparejados con SKINS de hud.js (segun asiento relativo).
export const SEAT_HEX = Object.freeze([
  0x4ade80, // yo (verde)
  0x38bdf8, // blue
  0x84cc16, // olive
  0xf87171, // red
  0xc084fc, // purple
  0xfbbf24, // amber
]);

export const PAD_RADIUS = 0.85;
export const PAD_THICKNESS = 0.036;
export const SEAT_TILT_X = 0.22;

export function default_opp_scale(playerCount, narrow, faceUp = false) {
  if (faceUp) {
    return playerCount >= 6 ? (narrow ? 0.60 : 0.72) : (narrow ? 0.66 : 0.79);
  }
  if (playerCount >= 6) return narrow ? 0.58 : 0.66;
  if (playerCount === 5) return narrow ? 0.62 : 0.71;
  return narrow ? 0.73 : 0.80;
}

export function opp_fan_spread(playerCount, narrow, vis, faceUp = false) {
  if (faceUp) {
    if (vis <= 1) return 0;
    return playerCount >= 6
      ? Math.min(narrow ? 1.28 : 1.56, (vis - 1) * 0.27)
      : Math.min(narrow ? 1.42 : 1.92, (vis - 1) * 0.31);
  }
  if (playerCount >= 6) return narrow ? 0.52 : 0.64;
  if (playerCount === 5) return narrow ? 0.58 : 0.70;
  return narrow ? 0.76 : 0.84;
}

/** Altura exacta de la superficie del planeta (o mesa) bajo (x, z). */
export function surface_point(x, z, { table, tableTopY, planetR }) {
  if (table) {
    return {
      x,
      y: tableTopY,
      z,
      nx: 0,
      ny: 1,
      nz: 0,
    };
  }
  const r2 = x * x + z * z;
  const maxR2 = planetR * planetR * 0.92;
  const clampedR2 = Math.min(r2, maxR2);
  const scale = r2 > maxR2 && r2 > 0 ? Math.sqrt(maxR2 / r2) : 1;
  const px = x * scale;
  const pz = z * scale;
  const ny = Math.sqrt(Math.max(0.04, 1 - clampedR2 / (planetR * planetR)));
  const nx = px / planetR;
  const nz = pz / planetR;
  return {
    x: px,
    y: tableTopY - planetR + planetR * ny,
    z: pz,
    nx,
    ny,
    nz,
  };
}

/** Coordenadas (x, z) armonicas sobre la mesa o la cupula del planeta. */
export function seat_xz(slot, playerCount, { table, narrow = false, spread = 1 }) {
  const k = spread === undefined ? 1 : spread;
  if (playerCount <= 4) {
    if (table) {
      if (slot === 1) return { x: 0, z: -4.68 };
      if (slot === 2) return { x: -4.82 * k, z: 0.32 };
      if (slot === 3) return { x: 4.82 * k, z: 0.32 };
    } else {
      if (slot === 1) return { x: 0, z: -4.56 };
      if (slot === 2) return { x: -4.64 * k, z: 0.25 };
      if (slot === 3) return { x: 4.64 * k, z: 0.25 };
    }
    return { x: 0, z: 4.35 };
  }

  if (playerCount === 5) {
    if (narrow) {
      if (slot === 2) return { x: -3.38, z: 2.05 };
      if (slot === 4) return { x: -2.45, z: -3.92 };
      if (slot === 5) return { x: 2.45, z: -3.92 };
      if (slot === 3) return { x: 3.38, z: 2.05 };
    } else if (table) {
      if (slot === 2) return { x: -4.85 * k, z: 0.72 };
      if (slot === 4) return { x: -2.80 * k, z: -3.96 };
      if (slot === 5) return { x: 2.80 * k, z: -3.96 };
      if (slot === 3) return { x: 4.85 * k, z: 0.72 };
    } else {
      if (slot === 2) return { x: -4.65 * k, z: 0.60 };
      if (slot === 4) return { x: -2.70 * k, z: -3.76 };
      if (slot === 5) return { x: 2.70 * k, z: -3.76 };
      if (slot === 3) return { x: 4.65 * k, z: 0.60 };
    }
    return { x: 0, z: 4.35 };
  }

  // 6 jugadores
  if (narrow) {
    if (slot === 2) return { x: -3.42, z: 2.15 };
    if (slot === 4) return { x: -2.96, z: -3.28 };
    if (slot === 1) return { x: 0, z: -4.72 };
    if (slot === 5) return { x: 2.96, z: -3.28 };
    if (slot === 3) return { x: 3.42, z: 2.15 };
  } else if (table) {
    if (slot === 2) return { x: -4.88 * k, z: 1.08 };
    if (slot === 4) return { x: -3.12 * k, z: -2.72 };
    if (slot === 1) return { x: 0, z: -4.74 };
    if (slot === 5) return { x: 3.12 * k, z: -2.72 };
    if (slot === 3) return { x: 4.88 * k, z: 1.08 };
  } else {
    if (slot === 2) return { x: -4.68 * k, z: 0.96 };
    if (slot === 4) return { x: -3.02 * k, z: -2.62 };
    if (slot === 1) return { x: 0, z: -4.54 };
    if (slot === 5) return { x: 3.02 * k, z: -2.62 };
    if (slot === 3) return { x: 4.68 * k, z: 0.96 };
  }
  return { x: 0, z: 4.35 };
}

/** Posicion y orientacion del marcador/posavasos sobre la mesa o planeta. */
export function seat_pad_pose(slot, opts) {
  const { x, z } = seat_xz(slot, opts.playerCount, opts);
  const surf = surface_point(x, z, opts);
  const lift = PAD_THICKNESS * 0.55;
  return {
    x: surf.x + surf.nx * lift,
    y: surf.y + surf.ny * lift,
    z: surf.z + surf.nz * lift,
    nx: surf.nx,
    ny: surf.ny,
    nz: surf.nz,
    surfY: surf.y,
  };
}

/** Posicion y orientacion del abanico apoyado sobre su lugar en mesa o planeta. */
export function seat_fan_pose(slot, opts) {
  const { x, z } = seat_xz(slot, opts.playerCount, opts);
  const surf = surface_point(x, z, opts);
  const cardScale = opts.cardScale ?? default_opp_scale(opts.playerCount, opts.narrow, opts.faceUp);
  const cardH = opts.cardH ?? 2.19;
  const halfH = (cardH * cardScale) * 0.5;
  const tiltX = SEAT_TILT_X;
  // El abanico se apoya sobre la parte superior del posavasos (+0.04) sin
  // hundirse en la mesa ni flotar separado de su sitio.
  const lift = PAD_THICKNESS + 0.02 + halfH * Math.cos(tiltX) + 0.09;
  const lookZ = opts.narrow ? 8.2 : 3.4;
  const yaw = Math.atan2(-x, lookZ - z);
  return {
    x: surf.x + surf.nx * lift,
    y: surf.y + surf.ny * lift,
    z: surf.z + surf.nz * lift,
    nx: surf.nx,
    ny: surf.ny,
    nz: surf.nz,
    yaw,
    tiltX,
    lift,
    surfY: surf.y,
  };
}
