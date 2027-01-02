// Cinemática pura para vuelos orgánicos de cartas (como cartulina real).
// Calcula trayectorias Bézier cúbicas suaves, giro en el aire, alabeo lateral,
// cabeceo según la velocidad, aleteo aerodinámico y leve elasticidad sin
// reconstruir geometría en cada fotograma.

export const FLIGHT_PRESETS = {
  deal: {
    dur: 0.34,
    arcMin: 1.0,
    arcScale: 0.2,
    arcMax: 2.25,
    sideAmp: 0.65,
    flutterPitch: 0.14,
    flutterRoll: 0.24,
    spinAmp: 0.34,
    stretch: 0.05,
    anticip: 0,
    overshootYaw: 0.06,
    flipLift: 0,
  },
  draw_self: {
    dur: 0.45,
    arcMin: 1.65,
    arcScale: 0.25,
    arcMax: 3.05,
    sideAmp: 0.92,
    flutterPitch: 0.17,
    flutterRoll: 0.27,
    spinAmp: 0.24,
    stretch: 0.06,
    anticip: 0.04,
    overshootYaw: 0.05,
    flipLift: 0.34,
  },
  draw_other: {
    dur: 0.38,
    arcMin: 1.25,
    arcScale: 0.22,
    arcMax: 2.65,
    sideAmp: 0.82,
    flutterPitch: 0.15,
    flutterRoll: 0.25,
    spinAmp: 0.38,
    stretch: 0.055,
    anticip: 0.02,
    overshootYaw: 0.06,
    flipLift: 0,
  },
  flip_open: {
    dur: 0.56,
    arcMin: 2.35,
    arcScale: 0.22,
    arcMax: 3.35,
    sideAmp: 0.42,
    flutterPitch: 0.22,
    flutterRoll: 0.22,
    spinAmp: 0.28,
    stretch: 0.065,
    anticip: 0.05,
    overshootYaw: 0.08,
    flipLift: 0.42,
  },
  play: {
    dur: 0.42,
    arcMin: 1.7,
    arcScale: 0.26,
    arcMax: 3.15,
    sideAmp: 1.12,
    flutterPitch: 0.17,
    flutterRoll: 0.3,
    spinAmp: 0.44,
    stretch: 0.065,
    anticip: 0.06,
    overshootYaw: 0.09,
    flipLift: 0.28,
  },
  play_heavy: {
    dur: 0.48,
    arcMin: 2.35,
    arcScale: 0.3,
    arcMax: 3.9,
    sideAmp: 1.38,
    flutterPitch: 0.22,
    flutterRoll: 0.35,
    spinAmp: 0.86,
    stretch: 0.085,
    anticip: 0.1,
    overshootYaw: 0.14,
    flipLift: 0.46,
  },
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (t) => t * t * (3 - 2 * t);

function cubic(p0, p1, p2, p3, t) {
  const m = 1 - t;
  const m2 = m * m;
  const t2 = t * t;
  return m2 * m * p0 + 3 * m2 * t * p1 + 3 * m * t2 * p2 + t2 * t * p3;
}

function cubicDeriv(p0, p1, p2, p3, t) {
  const m = 1 - t;
  return 3 * m * m * (p1 - p0) + 6 * m * t * (p2 - p1) + 3 * t * t * (p3 - p2);
}

/**
 * Construye los parámetros inmutables de un vuelo orgánico de carta.
 * `opts`: { kind, from, to, startRot, endRot, seed, flip }
 */
export function create_card_flight(opts) {
  const preset = FLIGHT_PRESETS[opts.kind] || FLIGHT_PRESETS.play;
  const from = opts.from;
  const to = opts.to;
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const dist = Math.hypot(dx, dz);
  const seed = Number.isFinite(opts.seed) ? opts.seed : 0.5;
  // Dirección lateral estable según semilla para que ráfagas se abran en abanico.
  const sideSign = seed >= 0.5 ? 1 : -1;
  const sideMag = preset.sideAmp * (0.55 + Math.abs(seed - 0.5) * 0.9);
  const nx = dist > 0.001 ? -dz / dist : 1;
  const nz = dist > 0.001 ? dx / dist : 0;
  const peak = Math.max(from.y, to.y) + Math.min(preset.arcMax, Math.max(preset.arcMin, preset.arcMin + dist * preset.arcScale));

  const c1x = from.x + dx * 0.28 + nx * sideSign * sideMag;
  const c1y = from.y + (peak - from.y) * 1.12;
  const c1z = from.z + dz * 0.28 + nz * sideSign * sideMag;

  const c2x = from.x + dx * 0.76 - nx * sideSign * sideMag * 0.36;
  const c2y = to.y + (peak - to.y) * 0.86;
  const c2z = from.z + dz * 0.76 - nz * sideSign * sideMag * 0.36;

  const startRot = opts.startRot || { x: -Math.PI / 2, y: Math.PI, z: 0 };
  const endRot = opts.endRot || { x: -Math.PI / 2, y: 0, z: 0 };
  const spin = (seed * 2 - 1) * preset.spinAmp;

  return {
    kind: opts.kind || 'play',
    dur: preset.dur,
    fromX: from.x, fromY: from.y, fromZ: from.z,
    c1x, c1y, c1z,
    c2x, c2y, c2z,
    toX: to.x, toY: to.y, toZ: to.z,
    baseY: Math.min(from.y, to.y),
    peakY: peak,
    startRX: startRot.x, startRY: startRot.y, startRZ: startRot.z,
    endRX: endRot.x, endRY: endRot.y, endRZ: endRot.z,
    sideSign,
    spin,
    phase: seed * Math.PI * 2,
    flutterPitch: preset.flutterPitch,
    flutterRoll: preset.flutterRoll,
    stretch: preset.stretch,
    anticip: preset.anticip,
    overshootYaw: preset.overshootYaw,
    flipLift: preset.flipLift,
    flip: !!opts.flip,
  };
}

/**
 * Evalúa posición, rotación, escala y sombra proyectada en el instante `rawT`.
 * Escribe directamente en `out` para evitar asignaciones en cada fotograma.
 */
export function sample_card_flight(f, rawT, out) {
  const t = clamp01(rawT);
  // Salida ágil con ligero tiempo muerto en el ápice y caída magnética firme.
  const easeOut = 1 - Math.pow(1 - t, 2.45);
  const s = smoothstep(t) * 0.56 + easeOut * 0.44;

  const x = cubic(f.fromX, f.c1x, f.c2x, f.toX, s);
  let y = cubic(f.fromY, f.c1y, f.c2y, f.toY, s);
  const z = cubic(f.fromZ, f.c1z, f.c2z, f.toZ, s);

  const vx = cubicDeriv(f.fromX, f.c1x, f.c2x, f.toX, s);
  const vy = cubicDeriv(f.fromY, f.c1y, f.c2y, f.toY, s);
  const vz = cubicDeriv(f.fromZ, f.c1z, f.c2z, f.toZ, s);
  const horiz = Math.hypot(vx, vz);

  // Pequeña anticipación al despegar en lanzamientos con peso.
  if (f.anticip > 0 && t < 0.2) {
    const aEnv = Math.sin((t / 0.2) * Math.PI);
    y -= f.anticip * aEnv * 0.5;
  }

  // Envolvente cero en inicio y aterrizaje: el aleteo y el alabeo mueren al tocar mesa.
  const airEnv = Math.sin(t * Math.PI);
  const flutterEnv = airEnv * (1 - t * 0.42);
  const flutterP = Math.sin(t * Math.PI * 2.55 + f.phase) * flutterEnv * f.flutterPitch;
  const flutterR = Math.cos(t * Math.PI * 2.15 + f.phase * 0.7) * flutterEnv * f.flutterRoll * 0.45;
  const pitchVel = -Math.atan2(vy, horiz + 3.2) * 0.42 * airEnv;
  const bank = f.sideSign * airEnv * f.flutterRoll * 0.58;

  const rotEase = smoothstep(t);
  let ry = f.startRY + (f.endRY - f.startRY) * rotEase;
  let flipPitch = 0;
  if (f.flip) {
    // Giro expresivo con leve elevación y muñequeo al pasar por el canto (90°).
    const flipT = smoothstep(clamp01((t - 0.1) / 0.6));
    const flipMid = Math.sin(flipT * Math.PI);
    ry = f.startRY + (f.endRY - f.startRY) * flipT;
    y += flipMid * f.flipLift * airEnv;
    flipPitch = flipMid * 0.22 * f.sideSign;
  }

  // Micro-sobreimpulso de giro en la caída que vuelve exacto a endRZ al tocar mesa.
  const settleEnv = t > 0.65 ? Math.sin(((t - 0.65) / 0.35) * Math.PI) * (1 - t) * 2.4 : 0;
  const yawOver = f.sideSign * f.overshootYaw * settleEnv;

  const rx = f.startRX + (f.endRX - f.startRX) * rotEase + pitchVel + flutterP + flipPitch;
  const rz = f.startRZ + (f.endRZ - f.startRZ) * rotEase + f.spin * airEnv + bank + flutterR + yawOver;

  // Leve estiramiento aerodinámico en pleno vuelo que vuelve a 1.0 exacto al aterrizar.
  const sAmp = airEnv * f.stretch;
  const sx = 1 - sAmp * 0.45;
  const sy = 1 + sAmp;

  // Sombra proyectada ligera: más pequeña y difusa en el punto más alto.
  const hNorm = clamp01((y - f.baseY) / Math.max(0.6, f.peakY - f.baseY + 0.4));
  const shScale = 1.05 - hNorm * 0.42;
  const shAlpha = (0.34 - hNorm * 0.2) * (0.25 + 0.75 * airEnv);

  out.x = x;
  out.y = y;
  out.z = z;
  out.rx = rx;
  out.ry = ry;
  out.rz = rz;
  out.sx = sx;
  out.sy = sy;
  out.sz = 1;
  out.shScale = shScale;
  out.shAlpha = shAlpha;
  return out;
}
