// Geometría del abanico de la mano y distancia constante al pasar por encima.
// Mantiene centrada la profundidad del abanico sin importar cuántas cartas haya
// para que al señalar una carta con muchas no salga disparada hacia la cámara.

export const FAN_PASO = 0.088;
export const FAN_MAX = 0.82;
export const FAN_RADIO = 9.0;

export const HAND_Z_STEP = 0.038;
export const HAND_Z_MIN_STEP = 0.026;
export const HAND_Z_SPAN_MAX = 0.72;

// Elevación vertical clara manteniendo su profundidad, ángulo y lugar exactos.
export const HOVER_Y_LIFT = 0.62;
export const HOVER_SCALE = 1.0;

export function hand_z_step(total) {
  const n = Math.max(1, total | 0);
  if (n <= 1) return HAND_Z_STEP;
  return Math.max(HAND_Z_MIN_STEP, Math.min(HAND_Z_STEP, HAND_Z_SPAN_MAX / (n - 1)));
}

export function hand_card_slot(index, total, opts = null) {
  const n = Math.max(1, total | 0);
  const half = (n - 1) / 2;
  let paso;
  if (opts && Number.isFinite(opts.paso)) {
    paso = Math.max(0, opts.paso);
  } else {
    const fanPaso = opts?.fanPaso ?? FAN_PASO;
    const fanMax = opts?.fanMax ?? FAN_MAX;
    paso = Math.min(fanPaso, fanMax / Math.max(1, n - 1));
  }
  const z_step = hand_z_step(n);
  const norm = n <= 1 ? 0 : (index - half) / half;
  const ang = (index - half) * paso;
  const x = Math.sin(ang) * FAN_RADIO;
  const y = Math.cos(ang) * FAN_RADIO - FAN_RADIO - Math.pow(norm, 2) * 0.04;
  const z = (index - half) * z_step;
  return { x, y, z, rz: -ang };
}

/**
 * Busca el mayor ángulo de separación (<= hiPaso) cuyo ancho total proyectado
 * quepa dentro de maxWidth. Si ni siquiera el paso normal cabe, aprieta las
 * cartas hasta loPaso para que siempre se vean todas en pantalla.
 */
export function solve_hand_paso(measureWidth, maxWidth, hiPaso, loPaso = 0.002, iters = 10) {
  const hi = Math.max(0, hiPaso);
  const lo = Math.max(0, Math.min(hi, loPaso));
  if (hi <= lo || measureWidth(hi) <= maxWidth) return hi;
  if (measureWidth(lo) >= maxWidth) return lo;
  let a = lo;
  let b = hi;
  for (let i = 0; i < iters; i++) {
    const mid = (a + b) * 0.5;
    if (measureWidth(mid) <= maxWidth) a = mid;
    else b = mid;
  }
  return a;
}

/**
 * Factor dinámico según cuántas cartas hay en la mano: hasta 7 cartas
 * mantiene 1.0 y, al crecer la mano, reduce ligeramente el tamaño para
 * mantener buena visibilidad sin tapar la mesa.
 */
export function hand_count_scale(total) {
  const n = Math.max(1, total | 0);
  if (n <= 7) return 1;
  return Math.max(0.76, 1 - (n - 7) * 0.025);
}

export function hand_hover_pose(base) {
  return {
    y: base.y + HOVER_Y_LIFT,
    z: base.z,
    scale: HOVER_SCALE,
  };
}

export const TOUCH_SCRUB_TOL = 12;
export const TOUCH_DRAG_UP_MIN = 28;
export const TOUCH_DRAG_SLOPE = 1.25;

/**
 * Devuelve true cuando un gesto táctil sobre una carta ya levantada tira
 * claramente hacia arriba (para jugarla arrastrando), y no de lado (explorar).
 */
export function is_touch_drag_up(dx, dy) {
  return dy > TOUCH_DRAG_UP_MIN && dy > Math.abs(dx) * TOUCH_DRAG_SLOPE;
}

/**
 * Elige qué carta del abanico corresponde a una coordenada de pantalla (px, py)
 * usando los rectángulos proyectados en REPOSO ({ left, right, top, bottom }).
 * Recorre de delante hacia atrás (n-1 → 0) para coincidir con las franjas
 * visibles reales y evitar parpadeos o cartas tapadas al deslizar el dedo.
 */
export function pick_fan_slot(rects, px, py, marginX = 12, marginTop = 24, marginBottom = 36) {
  const n = rects.length;
  if (!n) return -1;
  let bandTop = Infinity;
  let bandBottom = -Infinity;
  for (let i = 0; i < n; i++) {
    if (rects[i].top < bandTop) bandTop = rects[i].top;
    if (rects[i].bottom > bandBottom) bandBottom = rects[i].bottom;
  }
  if (py < bandTop - marginTop || py > bandBottom + marginBottom) return -1;
  for (let i = n - 1; i >= 0; i--) {
    const r = rects[i];
    const left = i === 0 ? r.left - marginX : r.left;
    const right = i === n - 1 ? r.right + marginX : r.right;
    if (px >= left && px <= right) return i;
  }
  return -1;
}

