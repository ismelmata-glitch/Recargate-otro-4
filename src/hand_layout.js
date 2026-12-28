// Geometría del abanico de la mano y distancia constante al pasar por encima.
// Mantiene centrada la profundidad del abanico sin importar cuántas cartas haya
// para que al señalar una carta con muchas no salga disparada hacia la cámara.

export const FAN_PASO = 0.115;
export const FAN_MAX = 0.92;
export const FAN_RADIO = 7.4;

export const HAND_Z_STEP = 0.032;
export const HAND_Z_MIN_STEP = 0.022;
export const HAND_Z_SPAN_MAX = 0.62;

export const HOVER_Y_LIFT = 0.54;
export const HOVER_Z_CLEARANCE = 0.62;
export const HOVER_SCALE = 1.12;

export function hand_z_step(total) {
  const n = Math.max(1, total | 0);
  if (n <= 1) return HAND_Z_STEP;
  return Math.max(HAND_Z_MIN_STEP, Math.min(HAND_Z_STEP, HAND_Z_SPAN_MAX / (n - 1)));
}

export function hand_card_slot(index, total) {
  const n = Math.max(1, total | 0);
  const half = (n - 1) / 2;
  const paso = Math.min(FAN_PASO, FAN_MAX / Math.max(1, n - 1));
  const z_step = hand_z_step(n);
  const norm = n <= 1 ? 0 : (index - half) / half;
  const ang = (index - half) * paso;
  const x = Math.sin(ang) * FAN_RADIO;
  const y = Math.cos(ang) * FAN_RADIO - FAN_RADIO - Math.pow(norm, 2) * 0.1;
  const z = (index - half) * z_step;
  return { x, y, z, rz: -ang };
}

export function hand_hover_pose(base, total) {
  const n = Math.max(1, total | 0);
  const half = (n - 1) / 2;
  const max_bz = half * hand_z_step(n);
  return {
    y: base.y + HOVER_Y_LIFT,
    z: Math.max(base.z, max_bz) + HOVER_Z_CLEARANCE,
    scale: HOVER_SCALE,
  };
}
