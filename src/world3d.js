// Mundo 3D: planeta, cielo, luces, cartas de verdad y camara viva.
//
// Esta capa solo pinta. No conoce las reglas ni decide nada: recibe cartas,
// cuentas y colores, y los convierte en objetos de la escena. Lo que antes era
// una mesa plana con la mano en HTML ahora es un planeta con la mano tambien
// en 3D, asi que todo lo que se toca (mano, mazo) se resuelve con rayos contra
// la escena y no con rectangulos del documento.
import * as THREE from '../vendor/three.module.js';
import { CardData, CardColor, CardType } from './card_data.js';
import {
  front_texture, back_texture, FACE_HEX,
  set_card_style as apply_card_style, get_card_style,
  active_highlight, highlight_texture, HL_TEX_W, HL_TEX_H,
  prewarm_card_textures,
} from './card_styles/index.js';
import {
  SCENARIOS, DEFAULT_SCENARIO, get_scenario, build_scenario,
  make_sky_tex, PLANET_R, TABLE_TOP_Y,
} from './scenarios/index.js';
import {
  FAN_PASO, FAN_MAX,
  hand_card_slot, hand_count_scale, hand_hover_pose, pick_fan_slot, solve_hand_paso,
} from './hand_layout.js';
import { create_card_flight, sample_card_flight } from './card_motion.js';
import {
  SEAT_LAYOUTS, SLOT,
  default_opp_scale, opp_fan_spread, seat_fan_pose,
} from './seat_layout.js';

const CENTER_RING_Y = -0.14;
const DISCARD_BASE_Y = -0.05;
const DRAW_PILE_BASE_Y = -0.05;
const DECK_X = -1.08;
const DISCARD_X = 1.08;
const DECK_X_NARROW = -0.95;
const DISCARD_X_NARROW = 0.95;
const CENTER_Z_LANDSCAPE = -0.55;
const CENTER_Z_NARROW = 0;
const RING_RADIUS = 2.65;

export const CARD_W = 1.46;
export const CARD_H = 2.19;
const CARD_R = 0.195;
const CORE_DEPTH = 0.016;
const FACE_Z = 0.0095;
const DISCARD_STEP_Y = 0.026;
const SKIP_HEIGHT = 2.05;
const MAX_DISCARD_SHOWN = 7;
// Medio mundo util: hasta aqui llegan los abanicos de los rivales y el mazo.
const ANCHO_UTIL = 6.3;
// Posicion de reposo de la camara: encuadre cercano y calido sobre la mesa
// o la curvatura del planeta con los jugadores y sus cartas bien visibles.
const CAM_Y = 6.8;
const CAM_Z = 10.2;
const BASE_DIST = Math.hypot(CAM_Y, CAM_Z);
// Plano a media altura por el que viaja una carta mientras se la arrastra:
// asi va siempre justo debajo del dedo, sin hundirse en el planeta.
const DRAG_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.25);
// Lo mas que puede ocupar en pantalla una carta de la mano y el abanico entero.
// Sin este tope la mano tapaba media pantalla en un monitor ancho, porque esta
// mucho mas cerca de la camara que la mesa.
const MAX_ALTO_CARTA = 0.284;
const MAX_ANCHO_MANO = 0.94;
const MAX_ANCHO_CARTA = 0.261;
const MAX_ALTO_CARTA_NARROW = 0.27;
const MAX_ANCHO_MANO_NARROW = 0.97;
const MAX_ANCHO_CARTA_NARROW = 0.27;
const HAND_Y_LANDSCAPE = 1.42;
const HAND_Y_NARROW = 1.62;
const HAND_FAN_LANDSCAPE = { fanPaso: FAN_PASO, fanMax: FAN_MAX };
const HAND_FAN_NARROW = { fanPaso: 0.079, fanMax: 0.74 };
const HAND_ALTO_HARD_CAP = 0.50;
const HAND_BOTTOM_PAD_PX = 14;
// El abanico se calcula en hand_layout.js para mantener estable el realce.

/** Orden de la mano en pantalla: por color y, dentro del color, por figura. */
const ORDEN_COLOR = { 0: 0, 3: 1, 2: 2, 1: 3, 4: 4 };
function ordenar_mano(cards) {
  return cards.slice().sort((a, b) => {
    const ca = ORDEN_COLOR[a.color] ?? 9;
    const cb = ORDEN_COLOR[b.color] ?? 9;
    if (ca !== cb) return ca - cb;
    if (a.type !== b.type) return a.type - b.type;
    if (a.value !== b.value) return a.value - b.value;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}
const MAX_OPP_CARDS = 6;

// --------------------------------------------------------------- tweens
const Easing = {
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inQuad: (t) => t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outBack: (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

// --------------------------------------------------------------- geometria
function rounded_shape(width, height, radius) {
  const s = new THREE.Shape();
  const x = -width / 2, y = -height / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

/** La cara lleva UV normalizada a mano: ShapeGeometry la deja en coordenadas
 *  del mundo y la textura saldria recortada. */
function face_geo(shape, width, height) {
  const geo = new THREE.ShapeGeometry(shape, 6);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + width / 2) / width, (pos.getY(i) + height / 2) / height);
  }
  uv.needsUpdate = true;
  return geo;
}

const CORE_SHAPE = rounded_shape(CARD_W, CARD_H, CARD_R);
const CORE_GEO = new THREE.ExtrudeGeometry(CORE_SHAPE, { depth: CORE_DEPTH, bevelEnabled: false, curveSegments: 4 });
CORE_GEO.translate(0, 0, -CORE_DEPTH / 2);
const FACE_W = CARD_W - 0.012;
const FACE_H = CARD_H - 0.012;
const FACE_GEO = face_geo(rounded_shape(FACE_W, FACE_H, CARD_R - 0.006), FACE_W, FACE_H);
const HL_GEO = new THREE.PlaneGeometry(CARD_W * (HL_TEX_W / 512), CARD_H * (HL_TEX_H / 768));
const SHADOW_GEO = new THREE.PlaneGeometry(CARD_W * 1.18, CARD_H * 1.06);
const SHADOW_TEX = (() => {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 6, 32, 32, 31);
  g.addColorStop(0, 'rgba(0,0,0,0.92)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.48)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.needsUpdate = true;
  return tex;
})();
const CORE_MAT = new THREE.MeshBasicMaterial({
  color: 0xe6ecf2, side: THREE.FrontSide,
  polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
});
const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _upY = new THREE.Vector3(0, 1, 0);
const _rightX = new THREE.Vector3(1, 0, 0);
const _qSurf = new THREE.Quaternion();
const _qYaw = new THREE.Quaternion();
const _qTilt = new THREE.Quaternion();
const _white = new THREE.Color(0xffffff);

const BACK_MAT = new THREE.MeshBasicMaterial({ map: back_texture(), side: THREE.FrontSide });
BACK_MAT.userData.compartida = true;
const HL_PULSE_MAT = new THREE.MeshBasicMaterial({
  map: highlight_texture(), transparent: true, opacity: 0.9, depthWrite: false, side: THREE.FrontSide,
});
HL_PULSE_MAT.userData.compartida = true;
const HL_HOVER_MAT = new THREE.MeshBasicMaterial({
  map: highlight_texture(), transparent: true, opacity: 1.0, depthWrite: false, side: THREE.FrontSide,
});
HL_HOVER_MAT.userData.compartida = true;
const FRONT_MATS = new Map();

function front_mat_key(card) {
  return `${card.color}_${card.type}_${card.value}`;
}

function get_front_mat(card) {
  const key = front_mat_key(card);
  let mat = FRONT_MATS.get(key);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ map: front_texture(card), side: THREE.FrontSide });
    mat.userData.compartida = true;
    mat.userData.cardRef = card;
    FRONT_MATS.set(key, mat);
  }
  return mat;
}

function beams_canvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'); g.translate(256, 256);
  for (let i = 0; i < 16; i++) {
    g.rotate((Math.PI * 2) / 16);
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-28, -260); g.lineTo(28, -260); g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function stripe_canvas() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 64, 128);
  for (let y = 0; y < 128; y += 8) {
    g.fillStyle = y % 16 === 0 ? '#cbd5e1' : '#e2e8f0';
    g.fillRect(0, y, 64, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 2);
  return t;
}

/** Traduce una carta (o nada) al glifo que proyectara el holograma. */
function holo_spec(card) {
  if (!card) return { kind: 'skip', text: '⊘', sub: null };
  switch (card.type) {
    case CardType.SKIP: return { kind: 'skip', text: '⊘', sub: null };
    case CardType.SKIP_EVERYONE: return { kind: 'skip', text: '⊘', sub: 'TODOS' };
    case CardType.NUMBER: return { kind: 'text', text: String(card.value ?? 0), sub: null };
    case CardType.REVERSE: return { kind: 'text', text: '⇄', sub: null };
    case CardType.DRAW_TWO: return { kind: 'text', text: '+2', sub: null };
    case CardType.DISCARD_ALL: return { kind: 'text', text: '≡', sub: 'TODO' };
    case CardType.WILD_DRAW_FOUR: return { kind: 'text', text: '+4', sub: null };
    case CardType.WILD_DRAW_SIX: return { kind: 'text', text: '+6', sub: null };
    case CardType.WILD_DRAW_TEN: return { kind: 'text', text: '+10', sub: null };
    case CardType.WILD_REVERSE_DRAW_FOUR: return { kind: 'text', text: '+4', sub: '⇄' };
    case CardType.WILD_COLOR_ROULETTE: return { kind: 'text', text: '★', sub: 'RULETA' };
    default: return { kind: 'skip', text: '⊘', sub: null };
  }
}

/** Dibuja el simbolo/numero luminoso con aro holografico y lineas de escaneo. */
function paint_holo_emblem(canvas, spec, hex) {
  const S = canvas.width;
  const k = S / 512;
  const cx = S / 2;
  const cy = spec.sub ? S * 0.44 : S * 0.5;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, S, S);

  // Halo suave translucido para que el holograma destaque igual sobre mesa clara que en galaxia.
  const rad = g.createRadialGradient(cx, cy, S * 0.04, cx, cy, S * 0.44);
  rad.addColorStop(0, 'rgba(255,255,255,0.28)');
  rad.addColorStop(0.45, `${hex}55`);
  rad.addColorStop(0.78, `${hex}1c`);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.beginPath();
  g.arc(cx, cy, S * 0.44, 0, Math.PI * 2);
  g.fill();

  // Reticula segmentada exterior (aspecto de proyector holografico).
  g.save();
  g.translate(cx, cy);
  g.lineCap = 'round';
  const rOuter = S * 0.405;
  g.strokeStyle = 'rgba(10, 18, 30, 0.35)';
  g.lineWidth = 13 * k;
  for (let i = 0; i < 3; i++) {
    const a0 = i * (Math.PI * 2 / 3) + 0.18;
    g.beginPath();
    g.arc(0, 0, rOuter, a0, a0 + 1.55);
    g.stroke();
  }
  g.strokeStyle = hex;
  g.shadowColor = hex;
  g.shadowBlur = 18 * k;
  g.lineWidth = 7 * k;
  for (let i = 0; i < 3; i++) {
    const a0 = i * (Math.PI * 2 / 3) + 0.18;
    g.beginPath();
    g.arc(0, 0, rOuter, a0, a0 + 1.55);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,0.88)';
  g.shadowBlur = 8 * k;
  g.lineWidth = 2.5 * k;
  for (let i = 0; i < 3; i++) {
    const a0 = i * (Math.PI * 2 / 3) + 0.24;
    g.beginPath();
    g.arc(0, 0, rOuter, a0, a0 + 1.43);
    g.stroke();
  }
  g.restore();

  if (spec.kind === 'skip') {
    // Simbolo de bloqueo/prohibido dibujado con geometria pura: nitido en todos los moviles.
    const r = S * 0.275;
    const dx = Math.cos(Math.PI * 0.75) * r;
    const dy = Math.sin(Math.PI * 0.75) * r;
    const drawGlyph = (stroke, width, blur) => {
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = stroke;
      g.lineWidth = width * k;
      g.shadowColor = blur ? hex : 'transparent';
      g.shadowBlur = blur * k;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(cx + dx, cy - dy);
      g.lineTo(cx - dx, cy + dy);
      g.stroke();
      g.restore();
    };
    drawGlyph('rgba(8, 16, 28, 0.55)', 54, 0);
    drawGlyph(hex, 42, 26);
    drawGlyph('#f4fbff', 17, 10);
  } else {
    const px = Math.round((spec.text.length >= 3 ? 170 : spec.text.length === 2 ? 210 : 260) * k);
    g.save();
    g.font = `900 ${px}px "Fredoka", "Inter", system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(8, 16, 28, 0.55)';
    g.lineWidth = 34 * k;
    g.strokeText(spec.text, cx, cy + 6 * k);
    g.strokeStyle = hex;
    g.shadowColor = hex;
    g.shadowBlur = 24 * k;
    g.lineWidth = 22 * k;
    g.strokeText(spec.text, cx, cy + 6 * k);
    g.fillStyle = '#f4fbff';
    g.shadowBlur = 12 * k;
    g.fillText(spec.text, cx, cy + 6 * k);
    g.restore();
  }

  if (spec.sub) {
    const sy = S * 0.855;
    g.save();
    g.font = `900 ${Math.round(56 * k)}px "Fredoka", "Inter", system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(8, 16, 28, 0.65)';
    g.lineWidth = 18 * k;
    g.strokeText(spec.sub, cx, sy);
    g.strokeStyle = hex;
    g.shadowColor = hex;
    g.shadowBlur = 16 * k;
    g.lineWidth = 10 * k;
    g.strokeText(spec.sub, cx, sy);
    g.fillStyle = '#f4fbff';
    g.shadowBlur = 6 * k;
    g.fillText(spec.sub, cx, sy);
    g.restore();
  }

  // Finas lineas de escaneo horizontales dentro del alfa del simbolo.
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = 'rgba(0,0,0,0.22)';
  const step = Math.max(4, Math.round(8 * k));
  const bar = Math.max(1, Math.round(2 * k));
  for (let y = 0; y < S; y += step) g.fillRect(0, y, S, bar);
  g.restore();
}

const CLOUD_PUFF_GEO = new THREE.SphereGeometry(1, 10, 8);
CLOUD_PUFF_GEO.userData.compartida = true;
const CLOUD_MATS = new Map();

function get_cloud_mat(color) {
  const key = color || 0xffffff;
  let mat = CLOUD_MATS.get(key);
  if (!mat) {
    mat = new THREE.MeshLambertMaterial({ color: key, flatShading: true });
    mat.userData.compartida = true;
    CLOUD_MATS.set(key, mat);
  }
  return mat;
}

function dispose_deep(obj) {
  obj.traverse((o) => {
    if (
      o.geometry &&
      o.geometry !== CORE_GEO &&
      o.geometry !== FACE_GEO &&
      o.geometry !== HL_GEO &&
      !o.geometry.userData?.compartida
    ) {
      o.geometry.dispose?.();
    }
    const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    for (const m of mats) {
      if (m === CORE_MAT || m.userData?.compartida) continue;
      // Las caras de las cartas estan en una cache compartida: se reparten
      // entre la mano, los abanicos de los rivales, el mazo y cada carta que
      // vuela. Destruirlas aqui las borraba de la memoria de video y la
      // siguiente vez habia que volver a subirlas enteras, que es de donde
      // salia el tiron al jugar o robar: un gasto que no se ve en el
      // procesador ni en la memoria porque ocurre en la tarjeta grafica.
      if (m.map && m.map.isCanvasTexture && !(m.map.userData && m.map.userData.compartida)) m.map.dispose?.();
      m.dispose?.();
    }
  });
}

function detect_software_gl() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return /swiftshader|llvmpipe|software|angle.*swiftshader/i.test(String(renderer || ''));
  } catch {
    return false;
  }
}

export class World3D {
  constructor(container, opts = {}) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.isSoftwareGl = detect_software_gl();
    const isCoarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCoarse ? 1.25 : 1.0));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false;
    container.appendChild(this.renderer.domElement);
    this.canvas = this.renderer.domElement;
    this.context_lost = false;
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.context_lost = true;
    }, false);
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.context_lost = false;
      try {
        this.set_scenario(this.scenario);
        this.set_ring(this.active_color ?? CardColor.RED, this.direction);
      } catch (err) {
        console.warn('Error al restaurar el contexto WebGL:', err);
      }
    }, false);

    this.camera = new THREE.PerspectiveCamera(45, 1, 1.0, 95);
    this.base_pos = new THREE.Vector3(0, CAM_Y, CAM_Z);
    this.base_look = new THREE.Vector3(0, 0.05, -0.45);
    this.cam_pos = this.base_pos.clone();
    this.cam_look = this.base_look.clone();
    this.parallax = new THREE.Vector2(0, 0);
    this.parallax_on = true;
    this.parallax_strength = 0.1;
    this.cam_dist = 1.35;
    this.hand_size_mul = 1;
    this.hand_current_paso = null;
    this.deck_x = DECK_X;
    this.discard_x = DISCARD_X;
    this.center_z = CENTER_Z_LANDSCAPE;
    this.parallax_idle = 0;
    this.parallax_hold = false;
    this.camera.position.copy(this.base_pos);
    this.camera.lookAt(this.base_look);
    this.camera_moved = true;
    this.shake_timer = 0;

    this.tweens = [];
    this.bursts = [];
    this._burst_pool = [];
    this._fly_pool = [];
    this._flights = [];
    this._flight_sample = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1, shScale: 1, shAlpha: 0 };
    this._flight_seq = 0;
    this._last_play_dir = { dx: 0, dz: 0, active: false };
    this._seat_recoil_ts = [0, 0, 0, 0, 0, 0];
    this.flying = 0;
    this.animated = [];
    this.particles = null;
    this.particle_mode = 'none';
    this.scenario = DEFAULT_SCENARIO;
    this.card_style = get_card_style().id;
    this.highlight_cfg = active_highlight();
    this.active_color = CardColor.RED;
    this.skip_color = CardColor.RED;
    this.skip_card = null;
    this.seats = SEAT_LAYOUTS[2];
    this.me = 0;
    this.hand_cards = [];
    this.hand_meshes = [];
    this._hand_fronts = [];
    this.my_turn = false;
    this.hovered = null;
    this.hover_enabled = false;
    this.hover_source = 'mouse';
    this.touch_scrubbing = false;
    this.direction = 1;

    const initialScenario = opts.scenario || DEFAULT_SCENARIO;
    const initialStyle = opts.cardStyle || DEFAULT_CARD_STYLE;
    const appliedStyle = apply_card_style(initialStyle);
    this.card_style = appliedStyle.id;
    this.highlight_cfg = active_highlight();
    BACK_MAT.map = back_texture(); BACK_MAT.needsUpdate = true;
    const ht = highlight_texture();
    HL_PULSE_MAT.map = ht; HL_PULSE_MAT.needsUpdate = true;
    HL_HOVER_MAT.map = ht; HL_HOVER_MAT.needsUpdate = true;
    this._lights();
    this._planet();
    this._center();
    this._deck();
    this._hands();
    this.resize();
    this.set_scenario(initialScenario);
    prewarm_card_textures();
    if (!this.isSoftwareGl) this.renderer.compile(this.scene, this.camera);
  }

  // ------------------------------------------------------------------ montaje
  _lights() {
    this.amb = new THREE.AmbientLight(0xffffff, 0.38);
    this.scene.add(this.amb);
    this.hemi = new THREE.HemisphereLight(0xe4f7ff, 0x4ca61e, 0.92);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff8dc, 0.92);
    this.sun.position.set(6, 18, 10);
    this.scene.add(this.sun);
    this.accent = new THREE.PointLight(0xffffff, 0, 26);
    this.accent.position.set(-4, 5, -5);
    this.scene.add(this.accent);
  }

  _planet() {
    // El centro cae un radio por debajo de la altura de juego: la cima del
    // planeta queda exactamente donde se apoyan las cartas.
    this.planet_center = new THREE.Vector3(0, TABLE_TOP_Y - PLANET_R, 0);
    this.planet_mat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0.02 });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(PLANET_R, 32, 20), this.planet_mat);
    this.dome.position.copy(this.planet_center);
    this.scene.add(this.dome);

    this.halo_mat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false,
    });
    this.halo = new THREE.Mesh(new THREE.SphereGeometry(PLANET_R + 0.48, 22, 16), this.halo_mat);
    this.halo.position.copy(this.planet_center);
    this.scene.add(this.halo);

    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(PLANET_R + 1.4, PLANET_R + 3.2, 36),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee, transparent: true, opacity: 0.36, side: THREE.DoubleSide,
        depthWrite: false, blending: THREE.AdditiveBlending,
      }),
    );
    this.ring.position.set(0, -PLANET_R + 8.8, -1.8);
    this.ring.rotation.set(Math.PI / 2 - 0.36, 0.18, 0.12);
    this.ring.visible = false;
    this.scene.add(this.ring);

    this.beams_mat = new THREE.MeshBasicMaterial({
      transparent: true, opacity: 0.85, depthWrite: false,
      blending: THREE.AdditiveBlending, color: 0xfff8b5, map: beams_canvas(),
    });
    this.beams = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), this.beams_mat);
    this.beams.position.set(0, 3.2, -14);
    this.scene.add(this.beams);

    this.aurora = new THREE.Group();
    [0x34d399, 0x38bdf8, 0xc084fc].forEach((col, i) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 4.2, 12, 1),
        new THREE.MeshBasicMaterial({
          color: col, transparent: true, opacity: 0.24, side: THREE.DoubleSide,
          depthWrite: false, blending: THREE.AdditiveBlending,
        }),
      );
      m.position.set((i - 1) * 4, 5.2 + i * 0.9, -15 - i * 1.2);
      m.rotation.z = (i - 1) * 0.08;
      this.aurora.add(m);
    });
    this.aurora.visible = false;
    this.scene.add(this.aurora);

    this.group = new THREE.Group();          // todo lo que pone cada escenario
    this.scene.add(this.group);
  }

  _center() {
    // Aro de turno: dos tubos curvos con su punta, girando segun el sentido.
    this.arrow_ring = new THREE.Group();
    this.arrow_ring.position.y = CENTER_RING_Y;
    this.arrow_mat = new THREE.MeshBasicMaterial({ color: 0xe52521, transparent: true, opacity: 0.92, depthWrite: false });
    const build_arrows = (dir) => {
      const grp = new THREE.Group();
      for (const sa of [0, Math.PI]) {
        const pts = [];
        for (let i = 0; i < 18; i++) {
          const a = sa + dir * (i / 17) * Math.PI * 0.72;
          pts.push(new THREE.Vector3(Math.cos(a) * RING_RADIUS, 0, Math.sin(a) * RING_RADIUS));
        }
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.14, 6, false),
          this.arrow_mat,
        );
        tube.renderOrder = 95;
        tube.updateMatrix();
        tube.matrixAutoUpdate = false;
        grp.add(tube);
        const ea = sa + dir * Math.PI * 0.72;
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.64, 8), this.arrow_mat);
        head.position.set(Math.cos(ea) * RING_RADIUS, 0, Math.sin(ea) * RING_RADIUS);
        // La punta del cono apunta a +Y; se alinea exactamente con la tangente
        // del arco para que ambas flechas senalen siempre el sentido de giro.
        const tangent = new THREE.Vector3(-Math.sin(ea) * dir, 0, Math.cos(ea) * dir).normalize();
        head.quaternion.setFromUnitVectors(_upY, tangent);
        head.renderOrder = 95;
        head.updateMatrix();
        head.matrixAutoUpdate = false;
        grp.add(head);
      }
      return grp;
    };
    this.arrow_cw = build_arrows(1);
    this.arrow_ccw = build_arrows(-1);
    this.arrow_ccw.visible = false;
    this.arrow_ring.add(this.arrow_cw, this.arrow_ccw);
    this.scene.add(this.arrow_ring);

    this.tri = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.46, 4),
      new THREE.MeshBasicMaterial({ color: 0xe52521, transparent: true, opacity: 0.95, depthWrite: false }),
    );
    this.tri.rotation.z = Math.PI;
    this.tri.position.set(0, 0.22, -RING_RADIUS + 0.14);
    this.tri.renderOrder = 96;
    this.scene.add(this.tri);

    this.discard = new THREE.Group();
    this.discard.position.set(DISCARD_X, DISCARD_BASE_Y, 0);
    this.scene.add(this.discard);

    // Holograma de bloqueo/carta: se proyecta hacia arriba desde el descarte
    // con haz translucido, lineas de escaneo y el simbolo flotando mirando a camara.
    this.skip = new THREE.Group();
    this.skip.position.set(DISCARD_X, DISCARD_BASE_Y + 0.1, 0);
    this.skip.visible = false;

    this.holo_time = 0;
    this.holo_color = new THREE.Color(FACE_HEX[CardColor.RED]);
    this.holo_canvas = document.createElement('canvas');
    this.holo_canvas.width = 256;
    this.holo_canvas.height = 256;
    paint_holo_emblem(this.holo_canvas, holo_spec(null), FACE_HEX[CardColor.RED]);
    this.holo_tex = new THREE.CanvasTexture(this.holo_canvas);
    this.holo_tex.colorSpace = THREE.SRGBColorSpace;
    this.holo_tex.needsUpdate = true;

    // 1. Aro emisor plano sobre la carta superior.
    this.holo_base_mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: this.holo_color.clone() },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float d = length(p);
          float pulse = 0.78 + 0.22 * sin(uTime * 5.0 - d * 12.0);
          float ring = smoothstep(1.0, 0.76, d) * smoothstep(0.45, 0.72, d);
          float core = smoothstep(0.75, 0.56, d) * 0.22;
          float angle = atan(p.y, p.x);
          float dash = 0.72 + 0.28 * sin(angle * 8.0 + uTime * 2.5);
          float alpha = clamp((ring * dash * 0.85 + core) * pulse, 0.0, 0.9);
          vec3 col = mix(uColor, vec3(0.92, 0.98, 1.0), 0.35 * ring);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const baseRing = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.05), this.holo_base_mat);
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.04;
    baseRing.renderOrder = 178;
    baseRing.updateMatrix();
    baseRing.matrixAutoUpdate = false;
    this.skip.add(baseRing);

    // 2. Haz conico translucido con lineas de escaneo y brillo Fresnel.
    this.holo_beam_mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: this.holo_color.clone() },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = -mvPos.xyz;
          vNormal = normalMatrix * normal;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float nLen = max(length(vNormal), 0.0001);
          float vLen = max(length(vViewDir), 0.0001);
          float ndv = abs(dot(vNormal / nLen, vViewDir / vLen));
          float fresnel = pow(max(0.0, 1.0 - ndv), 1.5);
          float vFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          float scan = 0.72 + 0.28 * sin(vUv.y * 74.0 - uTime * 9.0);
          float sweep = exp(-pow(abs(vUv.y - fract(uTime * 0.55)) * 7.0, 2.0));
          float rays = 0.8 + 0.2 * sin(vUv.x * 6.28318 * 14.0 + uTime * 1.1);
          float flicker = 0.92 + 0.08 * sin(uTime * 31.0);
          float alpha = (fresnel * 0.50 + 0.12 + sweep * 0.28) * vFade * scan * rays * flicker;
          alpha = clamp(alpha, 0.0, 0.62);
          vec3 col = mix(uColor, vec3(0.92, 0.98, 1.0), clamp(sweep * 0.55 + fresnel * 0.28, 0.0, 0.7));
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.16, 0.74, SKIP_HEIGHT, 28, 1, true),
      this.holo_beam_mat,
    );
    beam.position.y = SKIP_HEIGHT / 2;
    beam.renderOrder = 180;
    beam.updateMatrix();
    beam.matrixAutoUpdate = false;
    this.skip.add(beam);

    // 3. Anillo laser fino que sube y baja escaneando el haz.
    this.holo_ring_mat = new THREE.MeshBasicMaterial({
      color: this.holo_color.clone().lerp(_white, 0.35),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    this.holo_scan_ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.024, 6, 32), this.holo_ring_mat);
    this.holo_scan_ring.rotation.x = Math.PI / 2;
    this.holo_scan_ring.position.y = 0.6;
    this.holo_scan_ring.renderOrder = 182;
    this.skip.add(this.holo_scan_ring);

    // 4. Simbolo o numero flotante holografico (siempre orientado a camara).
    this.holo_head = new THREE.Group();
    this.holo_head.position.set(0, 1.22, 0);
    this.holo_sym_mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: this.holo_color.clone() },
        uMap: { value: this.holo_tex },
        uOpacity: { value: 0.96 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform sampler2D uMap;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.02) discard;
          float scan = 0.88 + 0.12 * sin(vUv.y * 92.0 - uTime * 11.0);
          float band = exp(-pow(abs(vUv.y - fract(uTime * 0.45)) * 8.0, 2.0)) * 0.35;
          float flicker = 0.95 + 0.05 * sin(uTime * 27.0);
          vec3 col = mix(tex.rgb, mix(uColor, vec3(1.0), 0.72), band);
          gl_FragColor = vec4(col * scan * flicker, clamp(tex.a * uOpacity, 0.0, 1.0));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.holo_echo_mat = this.holo_sym_mat.clone();
    this.holo_echo_mat.uniforms = {
      uTime: this.holo_sym_mat.uniforms.uTime,
      uColor: this.holo_sym_mat.uniforms.uColor,
      uMap: this.holo_sym_mat.uniforms.uMap,
      uOpacity: { value: 0.34 },
    };

    this.holo_echo = new THREE.Mesh(new THREE.PlaneGeometry(1.54, 1.54), this.holo_echo_mat);
    this.holo_echo.position.set(0, 0, -0.11);
    this.holo_echo.renderOrder = 184;
    this.holo_head.add(this.holo_echo);

    this.holo_front = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.48), this.holo_sym_mat);
    this.holo_front.renderOrder = 186;
    this.holo_front.updateMatrix();
    this.holo_front.matrixAutoUpdate = false;
    this.holo_head.add(this.holo_front);
    this.skip.add(this.holo_head);

    // 5. Particulas finas ascendentes dentro del haz de proyeccion.
    const sparkCount = 16;
    const sparkPos = new Float32Array(sparkCount * 3);
    this.holo_spark_seeds = [];
    for (let i = 0; i < sparkCount; i++) {
      const a = (i / sparkCount) * Math.PI * 2 + Math.random() * 0.4;
      const r = 0.55 + Math.random() * 0.42;
      const y = Math.random() * (SKIP_HEIGHT - 0.15);
      sparkPos[i * 3] = Math.cos(a) * r;
      sparkPos[i * 3 + 1] = y;
      sparkPos[i * 3 + 2] = Math.sin(a) * r;
      this.holo_spark_seeds.push({ a, r, speed: 0.45 + Math.random() * 0.65 });
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    this.holo_spark_mat = new THREE.PointsMaterial({
      color: this.holo_color.clone().lerp(new THREE.Color(0xffffff), 0.45),
      size: 0.11,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.holo_sparks = new THREE.Points(sparkGeo, this.holo_spark_mat);
    this.holo_sparks.renderOrder = 185;
    this.skip.add(this.holo_sparks);

    this.scene.add(this.skip);

    this.shock = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.25, 36),
      new THREE.MeshBasicMaterial({ color: 0xffe859, side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.shock.rotation.x = -Math.PI / 2;
    this.shock.position.set(DISCARD_X, CENTER_RING_Y + 0.02, 0);
    this.shock.renderOrder = 94;
    this.scene.add(this.shock);
  }

  _deck() {
    this.deck_group = new THREE.Group();
    const DEPTH = 0.38;
    const block_geo = new THREE.ExtrudeGeometry(CORE_SHAPE, { depth: DEPTH, bevelEnabled: false, curveSegments: 6 });
    block_geo.translate(0, 0, -DEPTH / 2);
    const block = new THREE.Mesh(block_geo, new THREE.MeshBasicMaterial({
      map: stripe_canvas(), color: 0xffffff,
      polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
    }));
    block.rotation.x = Math.PI / 2;
    block.renderOrder = 100;
    block.updateMatrix();
    block.matrixAutoUpdate = false;
    this.deck_group.add(block);
    this.deck_block = block;

    const top = new THREE.Mesh(FACE_GEO, BACK_MAT);
    top.rotation.x = -Math.PI / 2;
    top.position.y = DEPTH / 2 + 0.008;
    top.renderOrder = 105;
    top.updateMatrix();
    top.matrixAutoUpdate = false;
    this.deck_group.add(top);
    this.deck_top = top;

    // Area tactil invisible un poco mas amplia que el mazo para que robar
    // carta con el dedo en movil sea comodo y preciso.
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(CARD_W + 0.4, 0.9, CARD_H + 0.35),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    );
    hit.position.y = 0.12;
    hit.updateMatrix();
    hit.matrixAutoUpdate = false;
    this.deck_group.add(hit);
    this.deck_hit_box = hit;

    this.diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshPhongMaterial({ color: 0xffd926, emissive: 0xaa6600, emissiveIntensity: 0.4, specular: 0xfff3b0, shininess: 85 }),
    );
    this.diamond.scale.set(0.55, 0.82, 0.55);
    this.diamond.position.set(0, 0.88, 0);
    this.diamond.renderOrder = 108;
    this.deck_group.add(this.diamond);

    this.deck_group.position.set(DECK_X, DRAW_PILE_BASE_Y + 0.19, 0);
    this.deck_group.rotation.set(0, 0.04, 0);
    this.scene.add(this.deck_group);
  }

  _hands() {
    this.seat_pads = null;
    this.fans = [null, ...Array.from({ length: 5 }, () => new THREE.Group())];
    for (let i = 1; i <= 5; i++) this.scene.add(this.fans[i]);
    this.hand = new THREE.Group();
    this.hand.position.set(0, HAND_Y_LANDSCAPE, 5.05);
    this.hand.rotation.set(-0.36, 0, 0);
    this.scene.add(this.hand);
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
  }

  // ------------------------------------------------------------------ cartas
  _card(card, with_highlight = false) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(CORE_GEO, CORE_MAT);
    core.updateMatrix();
    core.matrixAutoUpdate = false;
    g.add(core);
    const front = new THREE.Mesh(FACE_GEO, get_front_mat(card));
    front.position.z = FACE_Z;
    front.updateMatrix();
    front.matrixAutoUpdate = false;
    g.add(front);
    const back = new THREE.Mesh(FACE_GEO, BACK_MAT);
    back.position.z = -FACE_Z;
    back.rotation.set(0, Math.PI, 0);
    back.updateMatrix();
    back.matrixAutoUpdate = false;
    g.add(back);
    let hl = null;
    if (with_highlight) {
      hl = new THREE.Mesh(HL_GEO, HL_PULSE_MAT);
      hl.position.z = FACE_Z + 0.0018;
      hl.visible = false;
      hl.updateMatrix();
      hl.matrixAutoUpdate = false;
      g.add(hl);
    }
    g.userData = { card, core, front, back, hl };
    front.userData.cardGroup = g;
    return g;
  }

  _order(group, base) {
    const d = group.userData;
    if (!d) return;
    if (d.core) d.core.renderOrder = base;
    if (d.front) d.front.renderOrder = base + 1;
    if (d.back) d.back.renderOrder = base + 1;
    if (d.hl) d.hl.renderOrder = base + 2;
  }

  // ------------------------------------------------------------------ escenario
  set_scenario(id) {
    const prevScenario = this.scenario;
    const meta = get_scenario(id);
    this.scenario = meta.id;

    // Fuera lo del escenario anterior, incluidas sus texturas.
    while (this.group.children.length) {
      const ch = this.group.children[0];
      dispose_deep(ch);
      this.group.remove(ch);
    }
    this.animated = [];
    if (this.particles) {
      this.scene.remove(this.particles);
      dispose_deep(this.particles);
      this.particles = null;
    }
    this.particle_mode = 'none';
    this.aurora.visible = false;
    this.ring.visible = false;
    this.accent.intensity = 0;

    const planet = meta.cat === 'planet';
    this.dome.visible = planet;
    this.halo.visible = planet;
    this.beams.visible = planet;
    const prevBg = this.scene.background;
    const prevPlanetMap = this.planet_mat.map;

    const w = {
      group: this.group,
      hemi: this.hemi, sun: this.sun, accent: this.accent,
      beams_mat: this.beams_mat, halo_mat: this.halo_mat, planet_mat: this.planet_mat,
      aurora: this.aurora, ring: this.ring,
      animated: this.animated,
      sky: (a, b, c, stars) => {
        const nextBg = make_sky_tex(a, b, c, stars);
        if (this.scene.background && this.scene.background !== prevBg && this.scene.background.isTexture) {
          this.scene.background.dispose();
        }
        this.scene.background = nextBg;
      },
      fog: (hex, near, far) => { this.scene.fog = hex === null ? null : new THREE.Fog(hex, near, far); },
      place: (obj, theta, phi, hOff) => this.place_on_planet(obj, theta, phi, hOff),
      cloud: (x, y, z, s, color) => this._cloud(x, y, z, s, color),
      particles: (...a) => this._particles(...a),
    };
    try {
      build_scenario(meta.id, w);
    } catch (err) {
      console.warn(`No se pudo cargar el escenario "${meta.id}":`, err);
      while (this.group.children.length) {
        const ch = this.group.children[0];
        dispose_deep(ch);
        this.group.remove(ch);
      }
      this.animated = [];
      if (this.particles) {
        this.scene.remove(this.particles);
        dispose_deep(this.particles);
        this.particles = null;
      }
      this.particle_mode = 'none';
      const fallback = get_scenario(prevScenario === meta.id ? DEFAULT_SCENARIO : prevScenario);
      this.scenario = fallback.id;
      const fbPlanet = fallback.cat === 'planet';
      this.dome.visible = fbPlanet;
      this.halo.visible = fbPlanet;
      this.beams.visible = fbPlanet;
      build_scenario(fallback.id, w);
      if (this.scene.background !== prevBg && prevBg?.isTexture) prevBg.dispose();
      if (this.planet_mat.map !== prevPlanetMap && prevPlanetMap?.dispose) prevPlanetMap.dispose();
      if (!fbPlanet && this.planet_mat.map) { this.planet_mat.map = null; this.planet_mat.needsUpdate = true; }
      this.accent.visible = this.accent.intensity > 0;
      this.beams.visible = fbPlanet && this.beams_mat.opacity > 0.01;
      if (fbPlanet) this.planet_mat.needsUpdate = true;
      this._layout_fans();
      return fallback;
    }
    if (this.scene.background !== prevBg && prevBg?.isTexture) prevBg.dispose();
    if (planet) {
      if (this.planet_mat.map !== prevPlanetMap && prevPlanetMap?.dispose) prevPlanetMap.dispose();
      this.planet_mat.needsUpdate = true;
    } else if (this.planet_mat.map) {
      this.planet_mat.map.dispose?.();
      this.planet_mat.map = null;
      this.planet_mat.needsUpdate = true;
    }
    this.accent.visible = this.accent.intensity > 0;
    this.beams.visible = planet && this.beams_mat.opacity > 0.01;
    const animatedSet = new Set(this.animated);
    this.group.traverse((obj) => {
      if (obj === this.group) return;
      obj.updateMatrix();
      if (!animatedSet.has(obj)) obj.matrixAutoUpdate = false;
    });
    this._layout_fans();

    // Entrada: el mundo crece un pelin hasta su tamano.
    this._kill(this.group);
    this.group.scale.setScalar(0.92);
    this._tween(this.group, this.group.scale, { x: 1, y: 1, z: 1 }, 0.32, Easing.outBack);
    return meta;
  }

  /** Cambia el estilo de cartas en vivo reciclando la cache compartida sin fugas de GPU. */
  set_card_style(id) {
    let style;
    try {
      style = apply_card_style(id);
    } catch (err) {
      console.warn(`No se pudo cargar el estilo de cartas "${id}":`, err);
      style = apply_card_style(DEFAULT_CARD_STYLE);
    }
    if (this.card_style === style.id) return style;
    this.card_style = style.id;
    this.highlight_cfg = active_highlight();

    try {
      const bt = back_texture();
      if (BACK_MAT.map !== bt) { BACK_MAT.map = bt; BACK_MAT.needsUpdate = true; }
      const ht = highlight_texture();
      if (HL_PULSE_MAT.map !== ht) { HL_PULSE_MAT.map = ht; HL_PULSE_MAT.needsUpdate = true; }
      if (HL_HOVER_MAT.map !== ht) { HL_HOVER_MAT.map = ht; HL_HOVER_MAT.needsUpdate = true; }
      for (const mat of FRONT_MATS.values()) {
        const cardRef = mat.userData.cardRef;
        if (cardRef) {
          const ft = front_texture(cardRef);
          if (mat.map !== ft) { mat.map = ft; mat.needsUpdate = true; }
        }
      }
      prewarm_card_textures();
    } catch (err) {
      console.warn('Error al actualizar texturas de cartas en set_card_style:', err);
    }

    const nHand = this.hand_meshes.length;
    for (let i = 0; i < nHand; i++) {
      const m = this.hand_meshes[i];
      const slot = this._hand_slot(i, nHand, this.hand_current_paso);
      const showHl = !!(this.my_turn && m.userData.playable);
      const restY = slot.y + (showHl ? this.highlight_cfg.lift : 0);
      m.userData.base.set(slot.x, restY, slot.z);
      m.userData.base_rz = slot.rz;
      if (this.hovered !== m && (!this.dragging || this.dragging.mesh !== m)) {
        m.position.set(slot.x, restY, slot.z);
        m.rotation.set(0, 0, slot.rz);
        m.scale.setScalar(1);
        this._order(m, m.userData.base_order);
      }
    }

    this.set_ring(this.active_color ?? CardColor.RED, this.direction);
    if (this.skip.visible) {
      this.show_skip(this.skip_color ?? CardColor.RED, false, this.skip_card);
    }
    return style;
  }

  /** Pone un objeto sobre la superficie del planeta, de pie en su normal. */
  place_on_planet(obj, theta, phi, hOff) {
    _v3.set(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi),
      Math.sin(phi) * Math.sin(theta),
    ).normalize();
    obj.position.copy(this.planet_center).addScaledVector(_v3, PLANET_R + (hOff || 0));
    obj.quaternion.setFromUnitVectors(_upY, _v3);
  }

  _cloud(x, y, z, s, color) {
    const mat = get_cloud_mat(color);
    const cloud = new THREE.Group();
    for (const [dx, dy, dz, r] of [[0, 0, 0, 1.5], [-1.5, -0.25, 0.2, 1.05], [1.45, -0.3, -0.15, 1.15], [0.6, 0.55, 0.3, 0.95], [-0.7, 0.4, -0.25, 0.85]]) {
      const puff = new THREE.Mesh(CLOUD_PUFF_GEO, mat);
      puff.position.set(dx, dy, dz);
      puff.scale.setScalar(r);
      puff.updateMatrix();
      puff.matrixAutoUpdate = false;
      cloud.add(puff);
    }
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(s || 1);
    cloud.updateMatrix();
    this.group.add(cloud);
    return cloud;
  }

  _particles(mode, color, count, spreadX, heightY, zOffset, size) {
    this.particle_mode = mode;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spreadX;
      pos[i * 3 + 1] = -2 + Math.random() * heightY;
      pos[i * 3 + 2] = zOffset + (Math.random() - 0.5) * 14;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color, size: size || 0.16, transparent: true, opacity: 0.85, depthWrite: false });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  // ------------------------------------------------------------------ asientos
  set_seats(player_count, me = 0) {
    this.seats = SEAT_LAYOUTS[player_count] || SEAT_LAYOUTS[6];
    this.me = me;
    const slotRel = new Map();
    for (let rel = 1; rel < this.seats.length; rel++) {
      slotRel.set(SLOT[this.seats[rel]], rel);
    }
    for (let p = 1; p <= 5; p++) {
      const used = slotRel.has(p);
      const g = this.fans[p];
      if (g) {
        g.visible = used;
        if (!used) {
          while (g.children.length) { const c = g.children[0]; dispose_deep(c); g.remove(c); }
        }
      }
    }
    this._layout_fans();
  }

  /** Actualiza el estado visual del lugar en la mesa/planeta (turno, companero, eliminado). */
  set_seat_state() {}

  /** Qué ranura visual (arriba, izquierda, derecha, diagonales) ocupa un jugador. */
  slot_of(index) {
    const n = this.seats.length;
    const rel = ((index - this.me) % n + n) % n;
    return SLOT[this.seats[rel]];
  }

  /** Coloca una ranura (abanico) apoyada sobre la mesa o el planeta. */
  _place_slot(p) {
    const g = this.fans[p];
    if (!g) return;
    const table = !get_scenario(this.scenario).cat.startsWith('planet');
    const spread = this.spread === undefined ? 1 : this.spread;
    const playerCount = this.seats.length;
    const narrow = this.camera.aspect < 0.9;
    const faceUp = !!(g && g.userData.faceUp);
    const cardScale = (g && g.userData.cardScale) || default_opp_scale(playerCount, narrow, faceUp);
    const opts = {
      playerCount,
      table,
      narrow,
      spread,
      tableTopY: TABLE_TOP_Y,
      planetR: PLANET_R,
      cardScale,
      cardH: CARD_H,
      faceUp,
    };

    if (g) {
      const fp = seat_fan_pose(p, opts);
      g.position.set(fp.x, fp.y, fp.z);
      _v3.set(fp.nx, fp.ny, fp.nz);
      _qSurf.setFromUnitVectors(_upY, _v3);
      _qYaw.setFromAxisAngle(_upY, fp.yaw);
      _qTilt.setFromAxisAngle(_rightX, -fp.tiltX);
      g.quaternion.copy(_qSurf).multiply(_qYaw).multiply(_qTilt);
      g.userData.surfScale = cardScale;
    }
  }

  /** Coloca todos los abanicos y posavasos a la altura que toca: sobre la mesa o el planeta. */
  _layout_fans() {
    for (let p = 1; p <= 5; p++) {
      this._place_slot(p);
    }
  }

  seat_world_position(index, y = 0) {
    const slot = this.slot_of(index);
    if (slot === 0) return this.hand.position.clone().setY(this.hand.position.y + y);
    return this.fans[slot].position.clone().setY(this.fans[slot].position.y + y);
  }

  /** El pin del avatar, alineado con el abanico de cada jugador y la pantalla. */
  seat_screen_position(index) {
    const slot = this.slot_of(index);
    const n = this.seats.length;
    const many = n >= 5;
    const r = this.rect || this.canvas.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    const portrait = w < h;
    const low = h < 470;
    const pin = many ? Math.min(58, Math.max(40, w * 0.048)) : Math.min(74, Math.max(50, w * 0.06));
    const half_pin = pin * 0.5;
    const pad_x = Math.max(many ? 42 : 52, half_pin + 12);
    const min_y = low ? 92 : (portrait ? 120 : (many ? 132 : 108));
    const max_y = h - (half_pin + 36);
    const projX = (x, y, z) => {
      _v3.set(x, y, z).project(this.camera);
      return (_v3.x * 0.5 + 0.5) * w;
    };
    const projY = (x, y, z) => {
      _v3.set(x, y, z).project(this.camera);
      return (-_v3.y * 0.5 + 0.5) * h;
    };
    const proj = (x, y, z) => {
      _v3.set(x, y, z).project(this.camera);
      return { x: (_v3.x * 0.5 + 0.5) * w, y: (-_v3.y * 0.5 + 0.5) * h };
    };
    const fanHalfH = (s) => {
      const f = this.fans[s];
      const sc = (f && (f.userData.cardScale || f.userData.surfScale)) || default_opp_scale(n, w < h, !!(f && f.userData.faceUp));
      return CARD_H * sc * 0.54;
    };

    if (slot === 0) {
      // En vertical va en la banda inferior libre, debajo del abanico de cartas,
      // para nunca tapar ninguna carta ni quedar detras de ella.
      const x = portrait ? Math.max(44, half_pin + 18) : Math.max(pad_x + 10, Math.round(w * 0.08));
      const y = portrait ? max_y : Math.min(max_y, h - Math.round(half_pin + (low ? 30 : 38)));
      return { x, y };
    }

    if (!many) {
      if (slot === 1) {
        const f = this.fans[1].position;
        const fc = proj(f.x, f.y, f.z);
        const top_y = projY(f.x, f.y + fanHalfH(1), f.z);
        const above_y = top_y - half_pin - (portrait ? 20 : 24);
        // En pantallas muy bajas ponemos el pin a un lado para no chocar con el aviso superior.
        if (low || above_y < min_y) {
          const edgeOff = this.fans[1].userData.faceUp ? 2.35 : 1.15;
          const edgeX = projX(f.x - edgeOff, f.y, f.z);
          const gap = Math.max(16, pin * 0.28);
          return {
            x: Math.max(pad_x, Math.min(w - pad_x, edgeX - half_pin - gap)),
            y: Math.max(min_y, Math.min(max_y, fc.y)),
          };
        }
        return {
          x: Math.max(pad_x, Math.min(w - pad_x, fc.x)),
          y: Math.max(min_y, Math.min(max_y, above_y)),
        };
      }

      // Izquierda (2) y derecha (3): centrados sobre su abanico y ambos a la misma
      // altura, dejando aire entre la etiqueta de nombre y las cartas.
      const f = this.fans[slot].position;
      const f2 = this.fans[2].position;
      const f3 = this.fans[3].position;
      const fcX = projX(f.x, f.y, f.z);
      const top_y = Math.min(
        projY(f2.x, f2.y + fanHalfH(2), f2.z),
        projY(f3.x, f3.y + fanHalfH(3), f3.z),
      );
      const side_clearance = half_pin + (portrait ? 24 : 26);
      return {
        x: Math.max(pad_x, Math.min(w - pad_x, fcX)),
        y: Math.max(min_y, Math.min(max_y, top_y - side_clearance)),
      };
    }

    // 5 o 6 jugadores: cada pin se situa junto a su abanico con holgura para
    // evitar colisiones entre si, con las cartas y con el aviso de turno superior.
    const f = this.fans[slot].position;
    const fc = proj(f.x, f.y, f.z);
    if (slot === 1) {
      const top_edge_y = projY(f.x, f.y + fanHalfH(1), f.z);
      const above_y = top_edge_y - half_pin - (portrait ? 18 : 22);
      if (low || above_y < min_y) {
        const edge_x = projX(f.x + (this.fans[1].userData.faceUp ? 1.65 : 1.0), f.y, f.z);
        return {
          x: Math.max(pad_x, Math.min(w - pad_x, edge_x + half_pin + 10)),
          y: Math.max(min_y, Math.min(max_y, fc.y)),
        };
      }
      return {
        x: Math.max(pad_x, Math.min(w - pad_x, fc.x)),
        y: Math.max(min_y, Math.min(max_y, above_y)),
      };
    }
    if (slot === 4 || slot === 5) {
      const f4 = this.fans[4].position;
      const f5 = this.fans[5].position;
      const top_y = Math.min(
        projY(f4.x, f4.y + fanHalfH(4), f4.z),
        projY(f5.x, f5.y + fanHalfH(5), f5.z),
      );
      const clearance = half_pin + (portrait ? 22 : 24);
      return {
        x: Math.max(pad_x, Math.min(w - pad_x, fc.x)),
        y: Math.max(min_y, Math.min(max_y, top_y - clearance)),
      };
    }
    // Izquierda (2) y derecha (3): centrados sobre su abanico y simetricos.
    const f2 = this.fans[2].position;
    const f3 = this.fans[3].position;
    const top_y = Math.min(
      projY(f2.x, f2.y + fanHalfH(2), f2.z),
      projY(f3.x, f3.y + fanHalfH(3), f3.z),
    );
    const side_clearance = half_pin + (portrait ? 14 : 24);
    return {
      x: Math.max(pad_x, Math.min(w - pad_x, fc.x)),
      y: Math.max(min_y, Math.min(max_y, top_y - side_clearance)),
    };
  }

  /** El mazo, ya en pixeles: el aviso de «toca el mazo» cuelga de ahi. */
  deck_screen_position() {
    const r = this.rect || this.canvas.getBoundingClientRect();
    const y = this.deck_top ? this.deck_top.position.y : 0.33;
    _v3.set(this.deck_group.position.x, this.deck_group.position.y + y, this.deck_group.position.z).project(this.camera);
    return { x: (_v3.x * 0.5 + 0.5) * r.width, y: (-_v3.y * 0.5 + 0.5) * r.height };
  }

  // ------------------------------------------------------------------ estado
  sync_deck(n) {
    const vis = n > 0;
    this.deck_group.visible = vis;
    if (!vis) return;
    // El bloque adelgaza apoyado en la mesa y la carta superior baja con el.
    const k = Math.max(0.18, Math.min(1, n / 60));
    const h = 0.38 * k;
    this.deck_block.scale.z = k;
    this.deck_block.position.y = -0.19 + h / 2;
    this.deck_block.updateMatrix();
    if (this.deck_top) {
      this.deck_top.position.y = -0.19 + h + 0.008;
      this.deck_top.updateMatrix();
    }
  }

  sync_discard(cards) {
    const shown = cards.slice(-MAX_DISCARD_SHOWN);
    const sig = shown.map((d) => `${d.color}:${d.type}:${d.value}:${d.id}`).join('|');
    if (this.discard.userData.sig === sig) {
      if (this.skip.visible) this.skip.position.y = this.discard_top_y() + 0.08 + SKIP_HEIGHT / 2;
      return;
    }
    this.discard.userData.sig = sig;
    const prevLen = this.discard.children.length;
    const prevTopId = prevLen ? this.discard.children[prevLen - 1].userData?.card?.id : null;
    while (this.discard.children.length < shown.length) {
      const c = this._card(CardData.from_dict(shown[0]));
      this.discard.add(c);
    }
    while (this.discard.children.length > shown.length) {
      const c = this.discard.children[this.discard.children.length - 1];
      dispose_deep(c); this.discard.remove(c);
    }
    const newTopId = shown.length ? shown[shown.length - 1].id : null;
    const skidTop = !!(this._last_play_dir.active && newTopId !== null && newTopId !== prevTopId);
    const skidDx = this._last_play_dir.dx;
    const skidDz = this._last_play_dir.dz;
    if (skidTop) this._last_play_dir.active = false;
    shown.forEach((d, i) => {
      const c = this.discard.children[i];
      const cardObj = CardData.from_dict(d);
      c.userData.card = cardObj;
      if (c.userData.front) {
        c.userData.front.material = get_front_mat(cardObj);
        c.userData.front.visible = true;
      }
      if (c.userData.back) c.userData.back.visible = false;
      const targetYaw = ((i * 2654435761) % 1000 / 1000 - 0.5) * 0.5;
      const targetX = ((i * 40503) % 100 / 100 - 0.5) * 0.12;
      const targetY = i * DISCARD_STEP_Y;
      const targetZ = ((i * 69621) % 100 / 100 - 0.5) * 0.12;
      this._kill(c);
      this._order(c, 110 + i * 3);
      c.visible = true;
      if (skidTop && i === shown.length - 1) {
        // Pequeño derrape de fricción al caer la nueva carta superior sobre el descarte.
        c.matrixAutoUpdate = true;
        c.position.set(targetX - skidDx * 0.14, targetY + 0.035, targetZ - skidDz * 0.14);
        c.rotation.set(-Math.PI / 2, 0, targetYaw - (skidDx >= 0 ? 0.09 : -0.09));
        this._tween(c, c.position, { x: targetX, y: targetY, z: targetZ }, 0.16, Easing.outCubic, () => {
          c.position.set(targetX, targetY, targetZ);
          c.rotation.set(-Math.PI / 2, 0, targetYaw);
          c.updateMatrix();
          c.matrixAutoUpdate = false;
        });
        this._tween(c, c.rotation, { x: -Math.PI / 2, y: 0, z: targetYaw }, 0.16, Easing.outCubic);
      } else {
        c.rotation.set(-Math.PI / 2, 0, targetYaw);
        c.position.set(targetX, targetY, targetZ);
        c.updateMatrix();
        c.matrixAutoUpdate = false;
      }
    });
    if (this.skip.visible) this.skip.position.y = this.discard_top_y() + 0.08 + SKIP_HEIGHT / 2;
  }

  discard_top_y() {
    return DISCARD_BASE_Y + Math.max(0, this.discard.children.length - 1) * DISCARD_STEP_Y + 0.015;
  }

  discard_land_y() {
    return DISCARD_BASE_Y + Math.min(MAX_DISCARD_SHOWN - 1, this.discard.children.length) * DISCARD_STEP_Y;
  }

  sync_opponent(index, arg) {
    const slot = this.slot_of(index);
    if (slot === 0) return;
    const g = this.fans[slot];
    if (!g) return;
    const n = this.seats.length;
    const narrow = this.camera.aspect < 0.9;
    const faceUp = Array.isArray(arg);
    if (faceUp) {
      const sorted = ordenar_mano(arg).slice(0, 12);
      const sig = `U:${sorted.map((c) => `${c.id}:${c.color}:${c.type}:${c.value}`).join('|')}:${n}:${narrow}`;
      if (g.userData.sig === sig) return;
      const prevScale = g.userData.cardScale;
      const prevFace = g.userData.faceUp;
      const cardScale = default_opp_scale(n, narrow, true);
      g.userData.sig = sig;
      g.userData.faceUp = true;
      g.userData.cardScale = cardScale;
      const vis = sorted.length;
      while (g.children.length < vis) {
        g.add(this._card(sorted[0]));
      }
      while (g.children.length > vis) {
        const c = g.children[g.children.length - 1];
        dispose_deep(c); g.remove(c);
      }
      const fanSpread = opp_fan_spread(n, narrow, vis, true);
      for (let i = 0; i < vis; i++) {
        const c = g.children[i];
        const cardObj = sorted[i];
        c.userData.card = cardObj;
        if (c.userData.front) {
          c.userData.front.material = get_front_mat(cardObj);
          c.userData.front.visible = true;
        }
        if (c.userData.back) c.userData.back.visible = false;
        c.visible = true;
        const t = vis === 1 ? 0 : (i / (vis - 1)) * 2 - 1;
        c.position.set(t * fanSpread, -Math.pow(t, 2) * 0.12, i * 0.03);
        c.rotation.set(0, 0, -t * 0.16);
        c.scale.setScalar(cardScale);
        c.updateMatrix();
        c.matrixAutoUpdate = false;
        this._order(c, 80 + slot * 18 + i * 2);
      }
      if (!prevFace || prevScale !== cardScale) this._place_slot(slot);
      return;
    }

    const count = Number(arg) || 0;
    const vis = Math.min(count, MAX_OPP_CARDS);
    const sig = `D:${vis}:${n}:${narrow}`;
    if (g.userData.sig === sig) return;
    const prevScale = g.userData.cardScale;
    const prevFace = g.userData.faceUp;
    const cardScale = default_opp_scale(n, narrow, false);
    g.userData.sig = sig;
    g.userData.faceUp = false;
    g.userData.cardScale = cardScale;
    const wild = new CardData(CardColor.WILD, 6, -1, 'x');
    while (g.children.length < vis) {
      g.add(this._card(wild));
    }
    while (g.children.length > vis) {
      const c = g.children[g.children.length - 1];
      dispose_deep(c); g.remove(c);
    }
    const fanSpread = opp_fan_spread(n, narrow, vis, false);
    for (let i = 0; i < vis; i++) {
      const c = g.children[i];
      if (c.userData.front) c.userData.front.visible = false;
      if (c.userData.back) c.userData.back.visible = true;
      c.visible = true;
      const t = vis === 1 ? 0 : (i / (vis - 1)) * 2 - 1;
      c.position.set(t * fanSpread, -Math.pow(t, 2) * 0.16, i * 0.028);
      c.rotation.set(0, Math.PI, t * 0.22);
      c.scale.setScalar(cardScale);
      c.updateMatrix();
      c.matrixAutoUpdate = false;
      this._order(c, 80 + slot * 18 + i * 2);
    }
    if (prevFace || prevScale !== cardScale) this._place_slot(slot);
  }

  /** La mano propia, en 3D. Todas conservan su brillo y las jugables resaltan con el estilo activo. */
  sync_hand(cards, playable, my_turn) {
    if (this.dragging) {
      const dm = this.dragging.mesh;
      this._kill(dm);
      this.hand.attach(dm);
      this.dragging = null;
    }
    this.my_turn = !!my_turn;
    const hlCfg = this.highlight_cfg || active_highlight();
    // La mano se ordena solo para verla. El motor guarda las cartas en el
    // orden en que llegaron, y ese orden importa para el reparto y para la
    // sala; aqui se ordena una copia, de modo que robar una carta no
    // desbaraja el abanico: entra en su sitio, junto a las de su color.
    cards = ordenar_mano(cards);
    this.hand_cards = cards.slice();
    const n = cards.length;

    // Las cartas que ya estaban se reaprovechan y se deslizan a su hueco
    // nuevo. Antes la mano se tiraba y se rehacia entera en cada cambio: de
    // ahi el corte al robar, porque la carta no entraba, aparecia.
    const antes = new Map();
    for (const m of this.hand_meshes) antes.set(m.userData.card.id, m);

    const spacing = Math.min(1.06, Math.max(0.52, 5.6 / Math.max(1, n)));
    this.hand_spacing = spacing;

    this.hand_meshes = [];
    const vistas = new Set();
    cards.forEach((card, i) => {
      const { x: bx, y: by, z: bz, rz: brz } = this._hand_slot(i, n);
      const orden = 200 + i * 3;

      let m = antes.get(card.id);
      const nueva = !m;
      if (nueva) { m = this._card(card, true); this.hand.add(m); }
      vistas.add(card.id);

      const isPlayable = playable.has(card.id);
      const showHl = !!(this.my_turn && isPlayable);
      const restY = by + (showHl ? hlCfg.lift : 0);
      m.userData.playable = isPlayable;
      if (m.userData.hl) {
        m.userData.hl.visible = showHl;
        m.userData.hl.material = HL_PULSE_MAT;
      }
      m.matrixAutoUpdate = true;
      if (m.userData.front) m.userData.front.visible = true;
      if (m.userData.back) m.userData.back.visible = false;
      m.userData.hand_idx = i;
      m.userData.base = new THREE.Vector3(bx, restY, bz);
      m.userData.base_rz = brz;
      m.userData.base_order = orden;
      this._order(m, orden);
      this._kill(m);
      m.visible = true;

      if (nueva) {
        // La carta recién robada entra inclinada desde el lateral y se asienta con resorte.
        m.position.set(bx - 0.34, restY - 0.42, bz - 0.08);
        m.rotation.set(0.18, 0.14, brz - 0.28);
        m.scale.setScalar(0.72);
      }
      m.userData._is_new = nueva;
      this.hand_meshes.push(m);
    });

    for (const [id, m] of antes) {
      if (vistas.has(id)) continue;
      this._kill(m); this.hand.remove(m); dispose_deep(m);
    }
    this._hand_fronts.length = 0;
    for (let i = 0; i < this.hand_meshes.length; i++) {
      this._hand_fronts.push(this.hand_meshes[i].userData.front);
    }
    const prevHoverId = this.hovered?.userData?.card?.id ?? null;
    this.hovered = null;
    this.fit_hand(false);
    // Anima cada carta directo hacia su posición final resuelta (ancha o pegadita).
    for (let i = 0; i < this.hand_meshes.length; i++) {
      const m = this.hand_meshes[i];
      const b = m.userData.base;
      const brz = m.userData.base_rz || 0;
      const nueva = !!m.userData._is_new;
      m.userData._is_new = false;
      if (nueva) {
        this._tween(m, m.position, { x: b.x, y: b.y, z: b.z }, 0.32, Easing.outBack);
        this._tween(m, m.rotation, { x: 0, y: 0, z: brz }, 0.34, Easing.outBack);
        this._tween(m, m.scale, { x: 1, y: 1, z: 1 }, 0.28, Easing.outBack);
      } else {
        this._tween(m, m.position, { x: b.x, y: b.y, z: b.z }, 0.26, Easing.outCubic);
        this._tween(m, m.rotation, { x: 0, y: 0, z: brz }, 0.3, Easing.outBack);
        this._tween(m, m.scale, { x: 1, y: 1, z: 1 }, 0.22, Easing.outCubic);
      }
    }
    if (this.hover_source === 'touch' && !this.touch_scrubbing) {
      if (this.hover_enabled && prevHoverId !== null) {
        const keep = this.hand_meshes.find((m) => m.userData.card.id === prevHoverId);
        if (keep) this._lift_card(keep);
        else this.clear_hover();
      }
      return;
    }
    // El puntero no se ha movido, pero la mano si: hay que volver a levantar
    // la carta que tenga debajo, o el realce se perderia en cada redibujado.
    this.update_hover(this.touch_scrubbing);
  }

  /**
   * Encoge el abanico hasta que quepa de lado a lado.
   *
   * La camara es la misma en todas las pantallas, asi que en vertical el mundo
   * se ve mucho mas estrecho y una mano de diez cartas se saldria por los dos
   * costados. En apaisado no se toca nada: el factor sale 1.
   */
  fit_hand(snapPositions = true) {
    const mul = this.view_mul || 1;
    const sizeMul = this.hand_size_mul || 1;
    const n = this.hand_meshes.length;
    const narrow = this.camera.aspect < 0.9;
    const baseY = (narrow ? HAND_Y_NARROW : HAND_Y_LANDSCAPE) * mul;
    if (!n) {
      this.hand.position.set(0, baseY, 5.05 * mul);
      this.hand.scale.setScalar(mul);
      this.hand_current_paso = null;
      return null;
    }
    const r = this.rect || this.canvas.getBoundingClientRect();
    const maxAlto = narrow ? MAX_ALTO_CARTA_NARROW : MAX_ALTO_CARTA;
    const maxAnchoMano = narrow ? MAX_ANCHO_MANO_NARROW : MAX_ANCHO_MANO;
    const maxAnchoCarta = narrow ? MAX_ANCHO_CARTA_NARROW : MAX_ANCHO_CARTA;
    const cfg = narrow ? HAND_FAN_NARROW : HAND_FAN_LANDSCAPE;
    const hiPaso = n <= 1 ? 0 : Math.min(cfg.fanPaso, cfg.fanMax / Math.max(1, n - 1));
    const maxWidthPx = r.width * maxAnchoMano;
    const cx = r.width * 0.5;
    const hlLift = (this.highlight_cfg || active_highlight()).lift;

    // Medida neutra de una sola carta en reposo para escalar según el selector del jugador.
    this.hand.position.set(0, baseY, 5.05 * mul);
    this.hand.scale.setScalar(1);
    this.hand.updateMatrixWorld(true);
    let mIz = Infinity, mDe = -Infinity, mAr = Infinity, mAb = -Infinity;
    for (const dx of [-CARD_W / 2, CARD_W / 2]) {
      for (const dy of [-CARD_H / 2, CARD_H / 2]) {
        for (const dz of [-CORE_DEPTH / 2, CORE_DEPTH / 2]) {
          _v3.set(dx, dy, dz);
          this.hand.localToWorld(_v3).project(this.camera);
          const x = (_v3.x * 0.5 + 0.5) * r.width;
          const y = (-_v3.y * 0.5 + 0.5) * r.height;
          if (x < mIz) mIz = x;
          if (x > mDe) mDe = x;
          if (y < mAr) mAr = y;
          if (y > mAb) mAb = y;
        }
      }
    }
    const cardW1 = Math.max(1, mDe - mIz);
    const cardH1 = Math.max(1, mAb - mAr);
    const countScale = hand_count_scale(n);
    const targetAltoPx = Math.min(r.height * HAND_ALTO_HARD_CAP, r.height * maxAlto * sizeMul * countScale);
    const targetAnchoPx = Math.min(maxWidthPx, r.width * maxAnchoCarta * sizeMul * countScale);
    let escala = Math.min(mul * Math.max(1, sizeMul), targetAltoPx / cardH1, targetAnchoPx / cardW1);
    if (!Number.isFinite(escala) || escala <= 0) escala = 1;

    const measureBounds = (paso, scaleVal, posY) => {
      this.hand.position.set(0, posY, 5.05 * mul);
      this.hand.scale.setScalar(scaleVal);
      this.hand.updateMatrixWorld(true);
      let iz = Infinity, de = -Infinity, ar = Infinity, ab = -Infinity;
      for (let i = 0; i < n; i++) {
        const slot = hand_card_slot(i, n, { paso });
        const m = this.hand_meshes[i];
        const showHl = !!(this.my_turn && m.userData.playable);
        const restY = slot.y + (showHl ? hlLift : 0);
        const cos = Math.cos(slot.rz), sin = Math.sin(slot.rz);
        for (const dx of [-CARD_W / 2, CARD_W / 2]) {
          for (const dy of [-CARD_H / 2, CARD_H / 2]) {
            for (const dz of [-CORE_DEPTH / 2, CORE_DEPTH / 2]) {
              _v3.set(slot.x + dx * cos - dy * sin, restY + dx * sin + dy * cos, slot.z + dz);
              this.hand.localToWorld(_v3).project(this.camera);
              const x = (_v3.x * 0.5 + 0.5) * r.width;
              const y = (-_v3.y * 0.5 + 0.5) * r.height;
              if (x < iz) iz = x;
              if (x > de) de = x;
              if (y < ar) ar = y;
              if (y > ab) ab = y;
            }
          }
        }
      }
      const effWidth = Math.max(cx - iz, de - cx) * 2;
      return { iz, de, ar, ab, effWidth };
    };

    // Única regla: todas las cartas caben siempre dentro de la pantalla, apretándose si hace falta.
    let paso = n <= 1
      ? 0
      : solve_hand_paso((p) => measureBounds(p, escala, baseY).effWidth, maxWidthPx, hiPaso, 0.002, 10);
    let bounds = measureBounds(paso, escala, baseY);
    if (bounds.effWidth > maxWidthPx && bounds.effWidth > 1) {
      escala *= (maxWidthPx / bounds.effWidth) * 0.99;
      bounds = measureBounds(paso, escala, baseY);
    }

    // Si las cartas crecen tanto que el borde inferior saldría de pantalla, subimos la mano.
    let posY = baseY;
    const maxBottomPx = r.height - HAND_BOTTOM_PAD_PX;
    if (bounds.ab > maxBottomPx) {
      for (let k = 0; k < 3 && bounds.ab > maxBottomPx + 0.5; k++) {
        const testStep = 0.45 * mul;
        const lifted = measureBounds(paso, escala, posY + testStep);
        const pxPerUnit = Math.max(1, bounds.ab - lifted.ab) / testStep;
        const needY = (bounds.ab - maxBottomPx) / pxPerUnit;
        posY += Math.max(0.02, Math.min(3.0 * mul, needY));
        bounds = measureBounds(paso, escala, posY);
      }
      if (bounds.effWidth > maxWidthPx) {
        paso = n <= 1
          ? 0
          : solve_hand_paso((p) => measureBounds(p, escala, posY).effWidth, maxWidthPx, paso, 0.002, 8);
        bounds = measureBounds(paso, escala, posY);
        if (bounds.effWidth > maxWidthPx && bounds.effWidth > 1) {
          escala *= (maxWidthPx / bounds.effWidth) * 0.99;
        }
      }
    }

    this.hand.position.set(0, posY, 5.05 * mul);
    this.hand.scale.setScalar(Number.isFinite(escala) && escala > 0 ? escala : 1);
    this.hand.updateMatrixWorld(true);
    this.hand_current_paso = paso;

    for (let i = 0; i < n; i++) {
      const m = this.hand_meshes[i];
      const slot = hand_card_slot(i, n, { paso });
      const showHl = !!(this.my_turn && m.userData.playable);
      const restY = slot.y + (showHl ? hlLift : 0);
      m.userData.base.set(slot.x, restY, slot.z);
      m.userData.base_rz = slot.rz;
      if (snapPositions && this.hovered !== m && (!this.dragging || this.dragging.mesh !== m)) {
        this._kill(m);
        m.position.set(slot.x, restY, slot.z);
        m.rotation.set(0, 0, slot.rz);
        m.scale.setScalar(1);
      }
    }
    return paso;
  }

  _hand_slot(index, total, pasoOverride = null) {
    if (Number.isFinite(pasoOverride)) {
      return hand_card_slot(index, total, { paso: pasoOverride });
    }
    return hand_card_slot(index, total, this.camera.aspect < 0.9 ? HAND_FAN_NARROW : HAND_FAN_LANDSCAPE);
  }

  set_ring(color, direction) {
    this.active_color = color;
    this.direction = direction >= 0 ? 1 : -1;
    if (this.arrow_cw) this.arrow_cw.visible = this.direction === 1;
    if (this.arrow_ccw) this.arrow_ccw.visible = this.direction === -1;
    const hex = FACE_HEX[color] || '#e52521';
    this.arrow_mat.color.set(hex);
    this.tri.material.color.set(hex);
  }

  pulse_ring() {
    this._kill(this.arrow_ring);
    this.arrow_ring.scale.setScalar(1.14);
    this._tween(this.arrow_ring, this.arrow_ring.scale, { x: 1, y: 1, z: 1 }, 0.3, Easing.outBack);
  }

  show_skip(color, slam, card = null) {
    this.skip_color = color;
    this.skip_card = card;
    const hex = FACE_HEX[color] || '#e52521';
    this.holo_color.set(hex);
    this.holo_base_mat.uniforms.uColor.value.copy(this.holo_color);
    this.holo_beam_mat.uniforms.uColor.value.copy(this.holo_color);
    this.holo_sym_mat.uniforms.uColor.value.copy(this.holo_color);
    this.holo_ring_mat.color.copy(this.holo_color).lerp(_white, 0.35);
    this.holo_spark_mat.color.copy(this.holo_color).lerp(_white, 0.45);
    paint_holo_emblem(this.holo_canvas, holo_spec(card), hex);
    this.holo_tex.needsUpdate = true;

    this.skip.visible = true;
    const y = this.discard_top_y() + 0.02;
    this.skip.position.set(this.discard_x, y, this.center_z);
    if (slam) {
      this._kill(this.skip);
      this.skip.scale.set(0.42, 0.08, 0.42);
      this._tween(this.skip, this.skip.scale, { x: 1, y: 1, z: 1 }, 0.34, Easing.outBack);
      this.shockwave(color);
      this.shake_timer = 0.16;
    } else {
      this.skip.scale.setScalar(1);
    }
  }

  hide_skip() {
    if (!this.skip.visible) return;
    this._kill(this.skip);
    this._tween(this.skip, this.skip.scale, { x: 0.65, y: 0.01, z: 0.65 }, 0.2, Easing.inQuad, () => {
      this.skip.visible = false;
    });
  }

  shockwave(color) {
    this._kill(this.shock);
    this.shock.material.color.set(FACE_HEX[color] || '#ffe859');
    this.shock.scale.setScalar(0.5);
    this.shock.material.opacity = 0.92;
    this._tween(this.shock, this.shock.scale, { x: 3.6, y: 3.6, z: 1 }, 0.5, Easing.outCubic);
    this._tween(this.shock, this.shock.material, { opacity: 0 }, 0.5, Easing.outQuad);
  }

  shake(dur = 0.2) { this.shake_timer = dur; }

  // ------------------------------------------------------------------ vuelos
  /** Retroceso sutil del mazo al sacar una carta. */
  punch_deck() {
    if (!this.deck_group.visible) return;
    this._kill(this.deck_group);
    this.deck_group.scale.set(1.04, 0.94, 1.04);
    this._tween(this.deck_group, this.deck_group.scale, { x: 1, y: 1, z: 1 }, 0.16, Easing.outBack);
  }

  /** Pequeño rebote firme al golpear una carta el descarte. */
  punch_discard(heavy = false) {
    if (this.dragging) return;
    this._kill(this.discard);
    const sx = heavy ? 1.07 : 1.035;
    const sy = heavy ? 0.93 : 0.965;
    this.discard.scale.set(sx, sy, sx);
    this._tween(this.discard, this.discard.scale, { x: 1, y: 1, z: 1 }, heavy ? 0.2 : 0.14, Easing.outBack);
  }

  /** Micro-impulso cuando el abanico de un rival atrapa una carta robada. */
  punch_seat(slot) {
    if (!slot || slot < 1 || slot > 5) return;
    const g = this.fans[slot];
    if (!g) return;
    const now = performance.now();
    if (now - this._seat_recoil_ts[slot] < 90) return;
    this._seat_recoil_ts[slot] = now;
    this._kill(g);
    g.scale.set(1.045, 1.045, 1.045);
    this._tween(g, g.scale, { x: 1, y: 1, z: 1 }, 0.14, Easing.outCubic);
  }

  _ensure_flight_shadow(c) {
    if (!SHADOW_TEX) return null;
    if (c.userData.shadow) return c.userData.shadow;
    const mat = new THREE.MeshBasicMaterial({
      map: SHADOW_TEX, transparent: true, opacity: 0.25, depthWrite: false,
    });
    const sh = new THREE.Mesh(SHADOW_GEO, mat);
    sh.rotation.x = -Math.PI / 2;
    sh.renderOrder = 104;
    c.userData.shadow = sh;
    return sh;
  }

  /** Posición y orientación actuales de una carta de la mano en el mundo. */
  card_world_pose(card_id) {
    const m = this.hand_meshes.find((x) => x.userData.card.id === card_id);
    if (!m) return null;
    this.hand.updateMatrixWorld(true);
    const pos = m.getWorldPosition(new THREE.Vector3());
    const rz = (m.rotation ? m.rotation.z : 0) || 0;
    return {
      pos,
      rot: { x: this.hand.rotation.x, y: 0, z: rz },
    };
  }

  /** Una carta que vuela con arco Bézier orgánico, alabeo, aleteo, giro y sombra ligera. */
  fly(from, to, card, face_up, on_done, opts = {}) {
    this.flying++;
    let c = this._fly_pool.pop();
    if (c) {
      c.userData.card = card;
      if (c.userData.front) c.userData.front.material = get_front_mat(card);
    } else {
      c = this._card(card);
    }
    c.matrixAutoUpdate = true;
    if (c.userData.front) c.userData.front.visible = true;
    if (c.userData.back) c.userData.back.visible = true;
    if (c.userData.hl) c.userData.hl.visible = false;
    c.visible = true;
    this._order(c, 600 + (this._flight_seq % 40));
    this.scene.add(c);

    // Sombra radial reutilizada (0 shadow maps) limitada durante ráfagas grandes.
    const useShadow = this._flights.length < 10 ? this._ensure_flight_shadow(c) : null;
    if (useShadow) {
      useShadow.visible = true;
      this.scene.add(useShadow);
    }

    // Semilla alterna ligeramente izquierda/derecha para que las ráfagas respiren.
    const seq = ++this._flight_seq;
    const seed = Number.isFinite(opts.seed)
      ? opts.seed
      : ((seq * 0.61803398875 + Math.random() * 0.25) % 1);
    const startRot = opts.startRot || { x: -Math.PI / 2, y: face_up ? 0 : Math.PI, z: 0 };
    const endRot = opts.endRot || { x: -Math.PI / 2, y: face_up ? 0 : Math.PI, z: (seed - 0.5) * 0.36 };
    const kind = opts.kind || (face_up ? 'play' : 'deal');
    const flight = create_card_flight({
      kind,
      from,
      to,
      startRot,
      endRot,
      seed,
      flip: opts.flip ?? (startRot.y !== endRot.y),
    });

    const s = this._flight_sample;
    sample_card_flight(flight, 0, s);
    c.position.set(s.x, s.y, s.z);
    c.rotation.set(s.rx, s.ry, s.rz);
    c.scale.set(s.sx, s.sy, s.sz);
    if (useShadow) {
      useShadow.position.set(s.x, CENTER_RING_Y + 0.03, s.z);
      useShadow.scale.setScalar(s.shScale);
      useShadow.material.opacity = s.shAlpha;
    }

    if (opts.punchDeck) this.punch_deck();

    const finish = () => {
      this.scene.remove(c);
      if (useShadow) {
        this.scene.remove(useShadow);
        useShadow.visible = false;
      }
      c.scale.setScalar(1);
      if (this._fly_pool.length < 32) this._fly_pool.push(c);
      else {
        if (c.userData.shadow) {
          c.userData.shadow.material.dispose();
          c.userData.shadow = null;
        }
        dispose_deep(c);
      }
      this.flying--;
      if (opts.punchDiscard) this.punch_discard(kind === 'play_heavy');
      if (opts.punchSeat) this.punch_seat(opts.punchSeat);
      on_done?.();
    };

    this._flights.push({ mesh: c, shadow: useShadow, flight, t: 0, done: finish });
  }

  _tick_flights(dt) {
    const s = this._flight_sample;
    for (let i = this._flights.length - 1; i >= 0; i--) {
      const fl = this._flights[i];
      fl.t += dt;
      const p = Math.min(1, fl.t / fl.flight.dur);
      sample_card_flight(fl.flight, p, s);
      const m = fl.mesh;
      m.position.set(s.x, s.y, s.z);
      m.rotation.set(s.rx, s.ry, s.rz);
      m.scale.set(s.sx, s.sy, s.sz);
      const sh = fl.shadow;
      if (sh) {
        sh.position.set(s.x, CENTER_RING_Y + 0.03, s.z);
        sh.rotation.z = s.rz;
        sh.scale.setScalar(s.shScale);
        sh.material.opacity = s.shAlpha;
      }
      if (p >= 1) {
        this._flights.splice(i, 1);
        fl.done();
      }
    }
  }

  /** Igual que `fly`, pero devolviendo una promesa para la cola de eventos. */
  fly_async(from, to, card, face_up, opts) {
    return new Promise((res) => this.fly(from, to, card, face_up, res, opts));
  }

  deck_top_position() {
    const y = this.deck_top ? this.deck_top.position.y : 0.33;
    return this.deck_group.position.clone().setY(this.deck_group.position.y + y);
  }

  /** El descarte, ya en pixeles: lo usa el aviso de donde soltar. */
  discard_screen_position() {
    _v3.set(this.discard_x, this.discard_land_y() + 0.6, this.center_z);
    return this._screen_of(_v3);
  }

  discard_position() {
    return new THREE.Vector3(this.discard_x, this.discard_land_y(), this.center_z);
  }

  /** Reparto inicial: una carta por jugador y vuelta, con salida ágil del mazo. */
  async animate_deal(player_count, per) {
    const from = this.deck_top_position();
    for (let r = 0; r < per; r++) {
      for (let p = 0; p < player_count; p++) {
        const to = this.seat_world_position(p, 0.2);
        const slot = this.slot_of(p);
        this.fly(from, to, new CardData(CardColor.WILD, 6, -1, 'd'), false, undefined, {
          kind: 'deal',
          startRot: { x: -Math.PI / 2, y: Math.PI, z: 0 },
          endRot: { x: -Math.PI / 2, y: Math.PI, z: ((p + r * 0.37) % 1 - 0.5) * 0.38 },
          flip: false,
          punchDeck: true,
          punchSeat: slot > 0 ? slot : 0,
        });
        await wait(0.05);
      }
    }
    while (this.flying > 0) await wait(0.04);
  }

  /** Una carta jugada sale en arco con alabeo y aterriza con derrape suave en el descarte. */
  animate_play(card_dict, from, opts = {}) {
    const card = CardData.from_dict(card_dict);
    const origin = from || this.hand.position.clone();
    const target = this.discard_position();
    const ddx = target.x - origin.x;
    const ddz = target.z - origin.z;
    const dlen = Math.hypot(ddx, ddz) || 1;
    this._last_play_dir.dx = ddx / dlen;
    this._last_play_dir.dz = ddz / dlen;
    this._last_play_dir.active = true;

    const opening = !!opts.opening;
    const fromSelf = !!opts.fromSelf;
    const heavy = !opening && (
      card.draw_value >= 2
      || card.is_wild
      || card.type === CardType.DISCARD_ALL
      || card.type === CardType.SKIP_EVERYONE
      || card.type === CardType.WILD_COLOR_ROULETTE
    );
    const idx = Math.min(MAX_DISCARD_SHOWN - 1, this.discard.children.length);
    const endYaw = (((idx * 2654435761) % 1000) / 1000 - 0.5) * 0.5;
    const startRot = opts.startRot || (
      opening
        ? { x: -Math.PI / 2, y: Math.PI, z: 0 }
        : fromSelf
          ? { x: this.hand.rotation.x, y: 0, z: 0 }
          : { x: -0.7, y: Math.PI, z: 0 }
    );
    return this.fly_async(origin, target, card, true, {
      kind: opening ? 'flip_open' : (heavy ? 'play_heavy' : 'play'),
      startRot,
      endRot: { x: -Math.PI / 2, y: 0, z: endYaw },
      flip: !fromSelf,
      punchDeck: opening,
      punchDiscard: true,
    });
  }

  /** Una carta robada sale del mazo con curva; la mía se voltea en el aire para revelarse. */
  animate_draw(to, card, player = -1) {
    const mine = !!card;
    const slot = !mine && player >= 0 ? this.slot_of(player) : 0;
    return this.fly_async(
      this.deck_top_position(),
      to,
      card || new CardData(CardColor.WILD, 6, -1, 'r'),
      mine,
      {
        kind: mine ? 'draw_self' : 'draw_other',
        startRot: { x: -Math.PI / 2, y: Math.PI, z: 0 },
        endRot: mine
          ? { x: this.hand.rotation.x, y: 0, z: 0 }
          : { x: -Math.PI / 2, y: Math.PI, z: (Math.random() - 0.5) * 0.35 },
        flip: mine,
        punchDeck: true,
        punchSeat: slot > 0 ? slot : 0,
      },
    );
  }

  /** Chispas de colores en un punto del mundo (con pool de geometria para evitar GC). */
  burst(color, at, count = 40) {
    let b = null;
    for (let i = this._burst_pool.length - 1; i >= 0; i--) {
      if (this._burst_pool[i].count === count) {
        b = this._burst_pool.splice(i, 1)[0];
        break;
      }
    }
    if (!b) {
      const pos = new Float32Array(count * 3);
      const vel = new Float32Array(count * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xffe859,
        size: 0.22, transparent: true, opacity: 1, depthWrite: false,
      });
      const pts = new THREE.Points(geo, mat);
      pts.renderOrder = 300;
      b = { pts, pos, vel, count, t: 0 };
    }
    const { pts, pos, vel } = b;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.2 + Math.random() * 0.5;
      const idx = i * 3;
      pos[idx] = at.x; pos[idx + 1] = at.y; pos[idx + 2] = at.z;
      vel[idx] = Math.cos(a) * r;
      vel[idx + 1] = 1.4 + Math.random() * 2.2;
      vel[idx + 2] = Math.sin(a) * r;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    pts.material.color.set(FACE_HEX[color] || '#ffe859');
    pts.material.opacity = 1;
    b.t = 0;
    this.scene.add(pts);
    this.bursts.push(b);
  }

  color_burst(color, count = 40) {
    this.burst(color, new THREE.Vector3(this.discard_x, 0.3, this.center_z), count);
  }

  _tick_bursts(dt) {
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.t += dt;
      const arr = b.pos;
      const vel = b.vel;
      for (let k = 0; k < arr.length; k += 3) {
        arr[k] += vel[k] * dt;
        arr[k + 1] += vel[k + 1] * dt;
        arr[k + 2] += vel[k + 2] * dt;
        vel[k + 1] -= 5.2 * dt;            // gravedad
      }
      b.pts.geometry.attributes.position.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, 1 - b.t / 0.9);
      if (b.t >= 0.9) {
        this.scene.remove(b.pts);
        if (this._burst_pool.length < 8) {
          this._burst_pool.push(b);
        } else {
          dispose_deep(b.pts);
        }
        this.bursts.splice(i, 1);
      }
    }
  }

  get busy() { return this.flying > 0; }

  // ------------------------------------------------------------------ puntero
  /**
   * Donde esta el puntero, en coordenadas de pantalla normalizadas.
   *
   * `mueve_camara` existe porque el dedo y el raton piden cosas distintas: el
   * raton pasea por encima y la camara lo sigue de lejos, pero un dedo solo
   * toca cuando quiere jugar, y si la camara le hiciera caso el mundo daria un
   * tumbo en cada toque. En tactil se apunta sin mover nada.
   */
  set_pointer(nx, ny, mueve_camara = true) {
    this.ndc.set(nx, ny);
    if (mueve_camara && this.parallax_on) {
      this.parallax.set(nx, ny);
      this.parallax_idle = 0;
    }
  }

  /** Devuelve la camara al centro sin alterar el punto de toque (ndc). */
  reset_parallax() {
    this.parallax.set(0, 0);
    this.parallax_idle = 0;
  }

  set_parallax_hold(hold) {
    this.parallax_hold = !!hold;
    if (!this.parallax_hold) this.parallax_idle = 0;
  }

  set_parallax(on) {
    this.parallax_on = on;
    if (!on) this.parallax.set(0, 0);
  }

  set_parallax_strength(v) { this.parallax_strength = v; }

  /** Ajusta el zoom/distancia de la camara respecto a la mesa (0.7 = cerca, 1.6 = lejos). */
  set_camera_distance(v) {
    const n = Number(v);
    this.cam_dist = Number.isFinite(n) ? Math.max(0.7, Math.min(1.6, n)) : 1.35;
    this.resize();
    // Actualiza al instante para que se note en vivo al arrastrar el control.
    this.cam_pos.copy(this.base_pos);
    this.camera.position.copy(this.cam_pos);
    this.camera.lookAt(this.cam_look);
    this.camera.updateMatrixWorld(true);
    this.fit_hand();
    this.camera_moved = true;
  }

  /** Escala de las cartas de la mano (0.6 a 2.0) manteniendo todas visibles en pantalla. */
  set_hand_size(v) {
    const n = Number(v);
    this.hand_size_mul = Number.isFinite(n) ? Math.max(0.6, Math.min(2.0, n)) : 1;
    this.fit_hand(true);
    if (this.hover_source !== 'touch' || this.touch_scrubbing) {
      this.update_hover(this.touch_scrubbing);
    }
  }

  _pick(objects, recursive = true) {
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return this.raycaster.intersectObjects(objects, recursive);
  }

  /** Qué carta de la mano está bajo el puntero (malla o null). */
  hand_mesh_hit() {
    if (!this._hand_fronts.length) return null;
    const hits = this._pick(this._hand_fronts, false);
    if (!hits.length) return null;
    return hits[0].object.userData.cardGroup || null;
  }

  /** Qué carta de la mano está bajo el puntero, si hay alguna. */
  hand_hit() {
    const m = this.hand_mesh_hit();
    return m ? m.userData.card : null;
  }

  /**
   * Elige la carta bajo el puntero usando los rectángulos proyectados en reposo.
   * Evita saltos o parpadeos al deslizar el dedo sobre el abanico táctil.
   */
  pick_hand_rest_mesh() {
    const n = this.hand_meshes.length;
    if (!n) return null;
    const r = this.rect || this.canvas.getBoundingClientRect();
    const px = (this.ndc.x * 0.5 + 0.5) * r.width;
    const py = (-this.ndc.y * 0.5 + 0.5) * r.height;
    this.hand.updateMatrixWorld(true);
    const rects = new Array(n);
    const hw = CARD_W / 2;
    const hh = CARD_H / 2;
    for (let i = 0; i < n; i++) {
      const m = this.hand_meshes[i];
      const b = m.userData.base;
      const rz = m.userData.base_rz || 0;
      const c = Math.cos(rz);
      const s = Math.sin(rz);
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      for (const dx of [-hw, hw]) {
        for (const dy of [-hh, hh]) {
          _v3.set(
            b.x + dx * c - dy * s,
            b.y + dx * s + dy * c,
            b.z,
          ).applyMatrix4(this.hand.matrixWorld);
          const sp = this._screen_of(_v3);
          if (sp.x < left) left = sp.x;
          if (sp.x > right) right = sp.x;
          if (sp.y < top) top = sp.y;
          if (sp.y > bottom) bottom = sp.y;
        }
      }
      rects[i] = { left, right, top, bottom };
    }
    const idx = pick_fan_slot(rects, px, py);
    return idx >= 0 ? this.hand_meshes[idx] : null;
  }

  deck_hit() {
    if (!this.deck_group.visible || !this.deck_hit_box) return false;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return this.raycaster.intersectObject(this.deck_hit_box, false).length > 0;
  }

  // --------------------------------------------------------- arrastre
  /**
   * Coge la carta que haya bajo el puntero y la saca de la mano.
   *
   * Se pasa al `scene` con `attach`, que conserva la posicion en el mundo:
   * desde ahi la carta se mueve en coordenadas de mundo, sin pelearse con la
   * inclinacion del abanico. Al soltarla vuelve a la mano del mismo modo.
   */
  grab(targetMesh = null) {
    if (this.dragging || !this._hand_fronts.length) return null;
    const m = targetMesh && this.hand_meshes.includes(targetMesh)
      ? targetMesh
      : this.hand_mesh_hit();
    if (!m) return null;
    if (this.hovered) {
      const h = this.hovered;
      this.hovered = null;
      if (h.userData.hl) h.userData.hl.material = HL_PULSE_MAT;
      if (h !== m) {
        this._kill(h);
        this._order(h, h.userData.base_order);
        const hb = h.userData.base;
        this._tween(h, h.position, { x: hb.x, y: hb.y, z: hb.z }, 0.16, Easing.outCubic);
        this._tween(h, h.rotation, { x: 0, y: 0, z: h.userData.base_rz }, 0.16, Easing.outCubic);
        this._tween(h, h.scale, { x: 1, y: 1, z: 1 }, 0.15, Easing.outCubic);
      }
    }
    this._kill(m);
    if (m.userData.hl) m.userData.hl.visible = false;
    const desde = m.getWorldPosition(_v3).clone();
    const hand_s = this.hand.scale.x || 1;
    this.scene.attach(m);
    this._order(m, 900);
    // Escala relativa a la mano: en movil la mano se encoge (hand_s < 1) y fijar
    // un 1.1 absoluto en espacio de mundo duplicaba el tamano de la carta.
    m.scale.setScalar(hand_s * 1.08);
    this.dragging = { mesh: m, desde, y0: this._screen_of(desde).y, soltable: false };
    return m.userData.card;
  }

  /** Lleva la carta cogida bajo el puntero, sobre un plano a media altura. */
  drag_to() {
    const d = this.dragging;
    if (!d) return false;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    if (!this.raycaster.ray.intersectPlane(DRAG_PLANE, _v3)) return d.soltable;
    d.mesh.position.copy(_v3);
    d.mesh.rotation.set(-0.95, 0, 0);
    // Se suelta cuando la carta ha subido lo bastante hacia el tablero. Es un
    // gesto, no una diana: en una pantalla de movil apuntar al descarte con el
    // pulgar seria pedir demasiado.
    const sube = d.y0 - this._screen_of(_v3).y;
    const antes = d.soltable;
    d.soltable = sube > (this.rect ? this.rect.height : 720) * 0.12;
    if (d.soltable !== antes) {
      this._kill(this.discard);
      const k = d.soltable ? 1.14 : 1;
      this._tween(this.discard, this.discard.scale, { x: k, y: k, z: k }, 0.16, Easing.outBack);
    }
    return d.soltable;
  }

  /** Suelta la carta. Devuelve si cayo dentro del tablero. */
  release() {
    const d = this.dragging;
    if (!d) return null;
    this.dragging = null;
    this._kill(this.discard);
    this._tween(this.discard, this.discard.scale, { x: 1, y: 1, z: 1 }, 0.18, Easing.outBack);
    return { card: d.mesh.userData.card, soltable: d.soltable, mesh: d.mesh };
  }

  /** Devuelve a su hueco una carta arrastrada que no llego a jugarse. */
  return_card(mesh, inmediato = false) {
    if (!mesh || !mesh.userData) return;
    if (!this.hand_meshes.includes(mesh)) return;
    if (this.hovered === mesh) this.hovered = null;
    const b = mesh.userData.base;
    if (!b) return;
    this._kill(mesh);
    this.hand.attach(mesh);
    if (mesh.userData.hl) {
      mesh.userData.hl.visible = !!(this.my_turn && mesh.userData.playable);
      mesh.userData.hl.material = HL_PULSE_MAT;
    }
    this._order(mesh, mesh.userData.base_order);
    if (inmediato) {
      mesh.position.set(b.x, b.y, b.z);
      mesh.rotation.set(0, 0, mesh.userData.base_rz);
      mesh.scale.setScalar(1);
      return;
    }
    if (mesh.scale.x > 1.25 || mesh.scale.x < 0.75) mesh.scale.setScalar(1.08);
    this._tween(mesh, mesh.position, { x: b.x, y: b.y, z: b.z }, 0.24, Easing.outCubic);
    this._tween(mesh, mesh.rotation, { x: 0, y: 0, z: mesh.userData.base_rz }, 0.24, Easing.outCubic);
    this._tween(mesh, mesh.scale, { x: 1, y: 1, z: 1 }, 0.22, Easing.outCubic);
  }

  _lower_card(h) {
    if (!h || !h.userData) return;
    if (h.userData.hl) h.userData.hl.material = HL_PULSE_MAT;
    this._kill(h);
    this._order(h, h.userData.base_order);
    const b = h.userData.base;
    if (b) {
      this._tween(h, h.position, { x: b.x, y: b.y, z: b.z }, 0.16, Easing.outCubic);
      this._tween(h, h.rotation, { x: 0, y: 0, z: h.userData.base_rz }, 0.16, Easing.outCubic);
      this._tween(h, h.scale, { x: 1, y: 1, z: 1 }, 0.15, Easing.outCubic);
    }
  }

  _lift_card(hit) {
    if (!hit || !hit.userData || !hit.userData.base) return;
    if (this.hovered && this.hovered !== hit) this._lower_card(this.hovered);
    this.hovered = hit;
    if (hit.userData.hl) hit.userData.hl.material = HL_HOVER_MAT;
    this._kill(hit);
    const b = hit.userData.base;
    const pose = hand_hover_pose(b, this.hand_meshes.length);
    // Mantiene su capa (base_order), profundidad (b.z) y ángulo (base_rz):
    // solo se levanta hacia arriba sin ponerse por encima de las vecinas.
    this._order(hit, hit.userData.base_order);
    this._tween(hit, hit.position, { x: b.x, y: pose.y, z: pose.z }, 0.17, Easing.outBack);
    this._tween(hit, hit.rotation, { x: 0, y: 0, z: hit.userData.base_rz }, 0.15, Easing.outCubic);
    this._tween(hit, hit.scale, { x: pose.scale, y: pose.scale, z: pose.scale }, 0.14, Easing.outCubic);
  }

  set_hover_source(src) {
    this.hover_source = src === 'touch' ? 'touch' : 'mouse';
  }

  set_touch_scrubbing(on) {
    this.touch_scrubbing = !!on;
  }

  hover_mesh(mesh) {
    if (this.dragging) return false;
    if (mesh === this.hovered) return false;
    if (!mesh) {
      if (this.hovered) {
        this._lower_card(this.hovered);
        this.hovered = null;
        return true;
      }
      return false;
    }
    this._lift_card(mesh);
    return true;
  }

  clear_hover() {
    this.touch_scrubbing = false;
    this.set_hover_enabled(false);
  }

  /** Activa o desactiva el realce al pasar el raton o explorar en tactil. */
  set_hover_enabled(on) {
    this.hover_enabled = !!on;
    if (!this.hover_enabled && this.hovered) {
      const h = this.hovered;
      this.hovered = null;
      this._lower_card(h);
    }
  }

  /** De un punto del mundo a pixeles de pantalla. */
  _screen_of(v) {
    const r = this.rect || this.canvas.getBoundingClientRect();
    _v3b.copy(v).project(this.camera);
    return { x: (_v3b.x * 0.5 + 0.5) * r.width, y: (-_v3b.y * 0.5 + 0.5) * r.height };
  }

  /** Levanta la carta señalada y devuelve la anterior a su sitio. */
  update_hover(by_slot = false) {
    if (this.dragging) return false;
    if (!this.hover_enabled) {
      if (this.hovered) this.set_hover_enabled(false);
      return false;
    }
    const hit = by_slot ? this.pick_hand_rest_mesh() : this.hand_mesh_hit();
    return this.hover_mesh(hit);
  }

  /** Sacudida lateral de una carta que no se puede jugar. */
  reject(card_id) {
    const m = this.hand_meshes.find((x) => x.userData.card.id === card_id);
    if (!m || !m.userData.base) return;
    if (this.hovered === m) {
      this.hovered = null;
      if (m.userData.hl) m.userData.hl.material = HL_PULSE_MAT;
    }
    this._kill(m);
    const b = m.userData.base;
    this._order(m, m.userData.base_order);
    this._tween(m, m.position, { y: b.y, z: b.z }, 0.16, Easing.outCubic);
    this._tween(m, m.rotation, { x: 0, y: 0, z: m.userData.base_rz }, 0.16, Easing.outCubic);
    this._tween(m, m.scale, { x: 1, y: 1, z: 1 }, 0.16, Easing.outCubic);
    const bx = b.x;
    this._tween(m, m.position, { x: bx + 0.18 }, 0.06, Easing.outQuad, () => {
      this._tween(m, m.position, { x: bx - 0.16 }, 0.07, Easing.outQuad, () => {
        this._tween(m, m.position, { x: bx }, 0.06, Easing.outQuad);
      });
    });
  }

  /** Dónde está en pantalla una carta de la mano (para globos y textos). */
  card_screen(card_id) {
    const m = this.hand_meshes.find((x) => x.userData.card.id === card_id);
    const r = this.rect || this.canvas.getBoundingClientRect();
    (m || this.hand).getWorldPosition(_v3);
    _v3.project(this.camera);
    return { x: (_v3.x * 0.5 + 0.5) * r.width, y: (-_v3.y * 0.5 + 0.5) * r.height };
  }

  // ------------------------------------------------------------------ tweens
  _tween(target, obj, props, dur, ease, done) {
    const start = {};
    const keys = Object.keys(props);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      start[k] = obj[k];
    }
    this.tweens.push({ target, obj, start, props, keys, dur: Math.max(0.001, dur || 0.2), t: 0, ease: ease || Easing.outCubic, done: done || null });
  }

  _kill(target) {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      if (this.tweens[i].target === target) this.tweens.splice(i, 1);
    }
  }

  _tick_tweens(dt) {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i];
      tw.t += dt;
      const p = Math.min(1, tw.t / tw.dur);
      const e = tw.ease(p);
      const keys = tw.keys;
      for (let j = 0; j < keys.length; j++) {
        const k = keys[j];
        tw.obj[k] = tw.start[k] + (tw.props[k] - tw.start[k]) * e;
      }
      if (p >= 1) {
        this.tweens.splice(i, 1);
        tw.done?.();
      }
    }
  }

  // ------------------------------------------------------------------ bucle
  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.rect = this.canvas.getBoundingClientRect();
    this.camera_moved = true;
    // La camara es siempre la misma, asi que en una pantalla estrecha el mundo
    // se veria mas estrecho y los abanicos de los lados se saldrian. En vez de
    // inventar un numero, se calcula a que distancia hay que ponerse para que
    // quepan los 5,8 de mundo que ocupan los rivales, y la mano se aleja con
    // ella para quedarse siempre en el mismo sitio de la pantalla.
    const media = Math.tan(this.camera.fov * Math.PI / 360) * this.camera.aspect;
    const antes = this.spread;
    const prevNarrow = this._last_narrow;
    const narrow = this.camera.aspect < 0.9;
    this._last_narrow = narrow;
    let baseMul = 1;
    if (narrow) {
      const falta = ANCHO_UTIL / Math.max(0.05, media);
      baseMul = Math.min(1.65, Math.max(1, falta / BASE_DIST));
      this.spread = Math.min(1, (BASE_DIST * baseMul * media * 0.9) / ANCHO_UTIL);
    } else {
      baseMul = 1;
      this.spread = 1;
    }
    const mul = baseMul * (this.cam_dist || 1.35);
    this.view_mul = mul;
    if (antes === undefined || Math.abs(antes - this.spread) > 0.001 || prevNarrow !== narrow) this._layout_fans();
    if (prevNarrow !== undefined && prevNarrow !== narrow && this.seats.length >= 2) {
      for (let p = 1; p <= 5; p++) {
        const g = this.fans[p];
        if (!g) continue;
        const vis = g.children.length;
        const faceUp = !!g.userData.faceUp;
        const cardScale = default_opp_scale(this.seats.length, narrow, faceUp);
        g.userData.cardScale = cardScale;
        const fanSpread = opp_fan_spread(this.seats.length, narrow, vis, faceUp);
        for (let i = 0; i < vis; i++) {
          const c = g.children[i];
          const t = vis === 1 ? 0 : (i / (vis - 1)) * 2 - 1;
          c.position.x = t * fanSpread;
          c.scale.setScalar(cardScale);
          c.updateMatrix();
        }
        this._place_slot(p);
      }
    }
    this.base_pos.set(0, CAM_Y * mul, CAM_Z * mul);
    if (this.cam_pos.distanceTo(this.base_pos) > 2.5) {
      this.cam_pos.copy(this.base_pos);
      this.camera.position.copy(this.cam_pos);
      this.camera.lookAt(this.cam_look);
      this.camera.updateMatrixWorld(true);
    }
    this._layout_center(narrow);
    this.hand.position.set(0, (narrow ? HAND_Y_NARROW : HAND_Y_LANDSCAPE) * mul, 5.05 * mul);
    this.fit_hand(true);
  }

  _layout_center(narrow) {
    this.deck_x = narrow ? DECK_X_NARROW : DECK_X;
    this.discard_x = narrow ? DISCARD_X_NARROW : DISCARD_X;
    this.center_z = narrow ? CENTER_Z_NARROW : CENTER_Z_LANDSCAPE;
    if (this.arrow_ring) this.arrow_ring.position.set(0, CENTER_RING_Y, this.center_z);
    if (this.tri) this.tri.position.set(0, 0.22, this.center_z - RING_RADIUS + 0.14);
    if (this.deck_group) this.deck_group.position.set(this.deck_x, DRAW_PILE_BASE_Y + 0.19, this.center_z);
    if (this.discard) this.discard.position.set(this.discard_x, DISCARD_BASE_Y, this.center_z);
    if (this.skip) this.skip.position.set(this.discard_x, this.discard_top_y() + 0.02, this.center_z);
    if (this.shock) this.shock.position.set(this.discard_x, CENTER_RING_Y + 0.02, this.center_z);
  }

  render(dt) {
    if (this.context_lost) return;
    const now = performance.now();
    this._tick_tweens(dt);
    this._tick_flights(dt);
    this._tick_bursts(dt);

    if (this.dome && this.dome.visible) this.dome.rotation.y += dt * 0.035;
    if (this.halo && this.halo.visible) this.halo.rotation.y += dt * 0.018;

    if (this.beams.visible) this.beams.rotation.z += dt * 0.04;
    this.arrow_ring.rotation.y -= dt * 0.85 * this.direction;
    if (this.deck_group.visible) {
      this.diamond.rotation.y += dt * 1.9;
      const top_y = this.deck_top ? this.deck_top.position.y : 0.33;
      this.diamond.position.y = top_y + 0.85 + Math.sin(now * 0.004) * 0.14;
    }
    this.tri.position.y = 0.22 + Math.sin(now * 0.005) * 0.06;

    if (this.my_turn && this.hand_meshes.length) {
      const speed = (this.highlight_cfg && this.highlight_cfg.pulseSpeed) || 4.0;
      HL_PULSE_MAT.opacity = 0.85 + 0.15 * (0.5 + 0.5 * Math.sin(now * 0.001 * speed));
    }

    if (this.skip.visible) {
      this.holo_time += dt;
      const t = this.holo_time;
      this.holo_base_mat.uniforms.uTime.value = t;
      this.holo_beam_mat.uniforms.uTime.value = t;
      this.holo_sym_mat.uniforms.uTime.value = t;
      const wave = (t * 0.62) % 1;
      this.holo_scan_ring.position.y = 0.12 + wave * (SKIP_HEIGHT - 0.28);
      const rScale = (0.76 + wave * 0.44) / 0.9;
      this.holo_scan_ring.scale.setScalar(rScale);
      this.holo_ring_mat.opacity = 0.85 * Math.sin(wave * Math.PI);
      this.holo_head.position.y = 1.2 + Math.sin(t * 3.1) * 0.09;
      this.holo_head.lookAt(this.camera.position);
      this.holo_echo.position.x = Math.sin(t * 7.5) * 0.025;
      if (now - (this._last_holo_ms || 0) >= 32) {
        const hdt = Math.min(0.1, (now - (this._last_holo_ms || now - 32)) * 0.001);
        this._last_holo_ms = now;
        const sp = this.holo_sparks.geometry.attributes.position.array;
        for (let i = 0; i < this.holo_spark_seeds.length; i++) {
          const sd = this.holo_spark_seeds[i];
          let y = sp[i * 3 + 1] + hdt * sd.speed;
          if (y > SKIP_HEIGHT) y -= SKIP_HEIGHT;
          const ang = sd.a + t * 0.55;
          const rr = sd.r * (0.78 + (y / SKIP_HEIGHT) * 0.42);
          sp[i * 3] = Math.cos(ang) * rr;
          sp[i * 3 + 1] = y;
          sp[i * 3 + 2] = Math.sin(ang) * rr;
        }
        this.holo_sparks.geometry.attributes.position.needsUpdate = true;
      }
    }

    if (this.aurora.visible) {
      for (let i = 0; i < this.aurora.children.length; i++) {
        const m = this.aurora.children[i];
        m.position.x = Math.sin(now * 0.0007 + i * 1.4) * 2.2;
        m.material.opacity = 0.18 + Math.sin(now * 0.0012 + i) * 0.08;
      }
    }
    if (this.ring.visible) this.ring.rotation.z += dt * 0.06;
    for (let i = 0; i < this.animated.length; i++) this.animated[i].rotation.y += dt * 0.08;

    const pmode = this.particle_mode;
    if (this.particles && (pmode === 'snow' || pmode === 'ember' || pmode === 'firefly' || pmode === 'dust')
      && now - (this._last_p_ms || 0) >= 32) {
      const pdt = Math.min(0.1, (now - (this._last_p_ms || now - 32)) * 0.001);
      this._last_p_ms = now;
      const arr = this.particles.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        if (pmode === 'snow') {
          arr[i + 1] -= pdt * 1.6;
          arr[i] += Math.sin(now * 0.001 + i) * pdt * 0.4;
          if (arr[i + 1] < -3) arr[i + 1] = 11;
        } else if (pmode === 'ember') {
          arr[i + 1] += pdt * 1.9;
          arr[i] += Math.sin(now * 0.002 + i) * pdt * 0.5;
          if (arr[i + 1] > 11) arr[i + 1] = -2;
        } else if (pmode === 'firefly') {
          arr[i + 1] += Math.sin(now * 0.002 + i) * pdt * 0.35;
          arr[i] += Math.cos(now * 0.0015 + i) * pdt * 0.25;
        } else {
          arr[i] += pdt * 0.9;
          if (arr[i] > 12) arr[i] = -12;
        }
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    const sx = this.shake_timer > 0 ? (Math.random() - 0.5) * 0.24 : 0;
    const sy = this.shake_timer > 0 ? (Math.random() - 0.5) * 0.24 : 0;
    if (this.shake_timer > 0) this.shake_timer = Math.max(0, this.shake_timer - dt);

    // Tras soltar o dejar quieto el puntero, la camara vuelve sola al centro
    // para que la mano de cartas nunca quede en un angulo incomodo o recortada.
    this.parallax_idle += dt;
    if (!this.parallax_hold && this.parallax_idle > 0.35 && (this.parallax.x !== 0 || this.parallax.y !== 0)) {
      const k = Math.min(1, dt * 3.8);
      this.parallax.x *= 1 - k;
      this.parallax.y *= 1 - k;
      if (Math.abs(this.parallax.x) < 0.002) this.parallax.x = 0;
      if (Math.abs(this.parallax.y) < 0.002) this.parallax.y = 0;
    }

    const s = this.parallax_on ? this.parallax_strength : 0;
    const tx = this.base_pos.x + this.parallax.x * 2.15 * s;
    const ty = this.base_pos.y - this.parallax.y * 1.0 * s + Math.sin(now * 0.0008) * 0.08;
    const tz = this.base_pos.z - Math.abs(this.parallax.x) * 0.42 * s;
    const lx = this.base_look.x + this.parallax.x * 0.72 * s;
    const ly = this.base_look.y - this.parallax.y * 0.34 * s;

    const lerpK = 1 - Math.exp(-3.8 * dt);
    const before = this.cam_pos.x + this.cam_pos.y + this.cam_pos.z + this.cam_look.x + this.cam_look.y;
    this.cam_pos.x += (tx - this.cam_pos.x) * lerpK;
    this.cam_pos.y += (ty - this.cam_pos.y) * lerpK;
    this.cam_pos.z += (tz - this.cam_pos.z) * lerpK;
    this.cam_look.x += (lx - this.cam_look.x) * lerpK;
    this.cam_look.y += (ly - this.cam_look.y) * lerpK;
    const after = this.cam_pos.x + this.cam_pos.y + this.cam_pos.z + this.cam_look.x + this.cam_look.y;
    if (Math.abs(after - before) > 0.0002 || sx !== 0 || sy !== 0) {
      this.camera_moved = true;
      this.camera.position.set(this.cam_pos.x + sx, this.cam_pos.y + sy, this.cam_pos.z);
      this.camera.lookAt(this.cam_look);
    }
    this.renderer.render(this.scene, this.camera);
  }
}

function wait(sec) { return new Promise((r) => setTimeout(r, sec * 1000)); }

export { SCENARIOS, DEFAULT_SCENARIO, get_scenario };
