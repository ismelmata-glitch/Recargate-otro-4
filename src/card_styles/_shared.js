// Utilidades compartidas y constructor base para estilos de cartas.
// Ningun estilo necesita repetir geometria o cache: basta con definir su paleta
// y sus trazos caracteristicos mediante `create_themed_style`, o dibujar
// `draw_back` y `draw_front` por completo.
import * as THREE from '../../vendor/three.module.js';
import { CardColor, CardType } from '../card_data.js';

// El dibujo se hace en 512x768 y se guarda a 320x480 para mantener el consumo
// de VRAM bajo en moviles (~66 MB en lugar de 162 MB) sin perder nitidez.
export const CARD_TEX_W = 512;
export const CARD_TEX_H = 768;
export const CARD_TEX_SCALE = 0.625;
export const CARD_TEX_ANISO = 2;

export const CARD_FONT = '900 {px}px "Fredoka", "Inter", system-ui, sans-serif';

export const DEFAULT_CARD_COLORS = Object.freeze({
  [CardColor.RED]: '#e52521',
  [CardColor.BLUE]: '#0077cc',
  [CardColor.GREEN]: '#25a244',
  [CardColor.YELLOW]: '#f5c400',
  [CardColor.WILD]: '#14151a',
});

export const DEFAULT_COLOR_NAMES = Object.freeze(['Rojo', 'Azul', 'Verde', 'Amarillo']);

export const HL_PAD = 68;
export const HL_TEX_W = CARD_TEX_W + HL_PAD * 2;
export const HL_TEX_H = CARD_TEX_H + HL_PAD * 2;
export const HL_TEX_SCALE = 0.5;

export const DEFAULT_HIGHLIGHT = Object.freeze({
  mode: 'sunburst',
  color: '#f59e0b',
  accent: '#fef08a',
  lift: 0.21,
  pulseSpeed: 4.2,
});

export function normalize_highlight(hl) {
  return Object.freeze({ ...DEFAULT_HIGHLIGHT, ...(hl || {}) });
}

export function blank_highlight_canvas() {
  const c = document.createElement('canvas');
  c.width = Math.round(HL_TEX_W * HL_TEX_SCALE);
  c.height = Math.round(HL_TEX_H * HL_TEX_SCALE);
  c.getContext('2d').scale(HL_TEX_SCALE, HL_TEX_SCALE);
  return c;
}

function draw_hl_star(g, cx, cy, r, col) {
  g.save();
  g.translate(cx, cy);
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.36;
    if (i === 0) g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = 7;
  g.strokeStyle = 'rgba(7, 11, 22, 0.86)';
  g.stroke();
  g.fillStyle = col;
  g.fill();
  g.restore();
}

function draw_hl_sakura(g, cx, cy, r, col, accent) {
  g.save();
  g.translate(cx, cy);
  g.lineWidth = 6.5;
  g.strokeStyle = 'rgba(7, 11, 22, 0.82)';
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i * Math.PI * 2) / 5);
    g.beginPath();
    g.ellipse(0, -r * 0.62, r * 0.35, r * 0.54, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  g.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i * Math.PI * 2) / 5);
    g.beginPath();
    g.ellipse(0, -r * 0.62, r * 0.35, r * 0.54, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.fillStyle = accent;
  g.beginPath();
  g.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function draw_hl_snowflake(g, cx, cy, r, col) {
  g.save();
  g.translate(cx, cy);
  g.lineCap = 'round';
  const strokeFlake = (stroke, lw) => {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(0, -r);
      g.moveTo(-r * 0.26, -r * 0.58); g.lineTo(0, -r * 0.82); g.lineTo(r * 0.26, -r * 0.58);
      g.stroke();
      g.restore();
    }
  };
  strokeFlake('rgba(7, 11, 22, 0.85)', 8.5);
  strokeFlake(col, 4.2);
  g.restore();
}

function draw_hl_crown(g, cx, cy, r, col) {
  g.save();
  g.translate(cx, cy);
  g.scale(r / 20, r / 20);
  g.beginPath();
  g.moveTo(-18, 10); g.lineTo(-22, -10); g.lineTo(-9, 0);
  g.lineTo(0, -16); g.lineTo(9, 0); g.lineTo(22, -10); g.lineTo(18, 10);
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = 6.5;
  g.strokeStyle = 'rgba(7, 11, 22, 0.88)';
  g.stroke();
  g.fillStyle = col;
  g.fill();
  g.restore();
}

/** Dibuja el resaltado característico de cada estilo para cartas jugables. */
export function draw_highlight_overlay(g, style) {
  const hl = normalize_highlight(style && style.highlight);
  const W = CARD_TEX_W, H = CARD_TEX_H;
  const col = hl.color;
  const acc = hl.accent;

  g.save();
  g.translate(HL_PAD, HL_PAD);

  // Halo con respaldo oscuro para que brille igual sobre cartas blancas y fondos claros
  g.save();
  g.shadowColor = 'rgba(7, 11, 22, 0.85)';
  g.shadowBlur = 18;
  g.strokeStyle = 'rgba(7, 11, 22, 0.78)';
  g.lineWidth = 26;
  rounded_rect(g, -4, -4, W + 8, H + 8, 66);
  g.stroke();

  g.shadowColor = col;
  g.shadowBlur = 30;
  g.strokeStyle = col;
  g.lineWidth = 15;
  rounded_rect(g, -4, -4, W + 8, H + 8, 66);
  g.stroke();

  g.shadowBlur = 0;
  g.strokeStyle = 'rgba(7, 11, 22, 0.74)';
  g.lineWidth = 10;
  rounded_rect(g, 1, 1, W - 2, H - 2, 62);
  g.stroke();

  g.shadowColor = acc;
  g.shadowBlur = 10;
  g.strokeStyle = acc;
  g.lineWidth = 5.5;
  rounded_rect(g, 1, 1, W - 2, H - 2, 62);
  g.stroke();
  g.restore();

  const topDots = [[192, -2], [320, -2], [W - 44, 34]];
  const sideDots = [[-2, 200], [-2, 384], [-2, 568], [W + 2, 210], [W + 2, 384], [W + 2, 558]];
  const botDots = [[44, H - 34], [192, H + 2], [320, H + 2]];

  switch (hl.mode) {
    case 'hud_lock':
    case 'cyber_laser': {
      g.save();
      const drawBrackets = (stroke, lw, blur) => {
        g.strokeStyle = stroke;
        g.shadowColor = blur ? col : 'transparent';
        g.shadowBlur = blur;
        g.lineWidth = lw;
        for (const [cx, cy, sx, sy] of [[-14, -14, 1, 1], [W + 14, -14, -1, 1], [-14, H + 14, 1, -1], [W + 14, H + 14, -1, -1]]) {
          g.beginPath();
          g.moveTo(cx, cy + sy * 92); g.lineTo(cx, cy); g.lineTo(cx + sx * 92, cy);
          g.stroke();
        }
        for (const y of [220, 384, 548]) {
          g.beginPath();
          g.moveTo(-24, y); g.lineTo(8, y);
          g.moveTo(W - 8, y); g.lineTo(W + 24, y);
          g.stroke();
        }
      };
      drawBrackets('rgba(7, 11, 22, 0.85)', 12, 0);
      drawBrackets(acc, 7, 16);
      g.restore();
      break;
    }
    case 'pixel_chase': {
      g.save();
      for (const [cx, cy, sx, sy] of [[-12, -12, 1, 1], [W + 12, -12, -1, 1], [-12, H + 12, 1, -1], [W + 12, H + 12, -1, -1]]) {
        const rx = cx - (sx < 0 ? 58 : 0), ry = cy - (sy < 0 ? 16 : 0);
        const vx = cx - (sx < 0 ? 16 : 0), vy = cy - (sy < 0 ? 58 : 0);
        g.fillStyle = 'rgba(7, 11, 22, 0.85)';
        g.fillRect(rx - 3, ry - 3, 64, 22);
        g.fillRect(vx - 3, vy - 3, 22, 64);
        g.fillStyle = acc;
        g.fillRect(rx, ry, 58, 16);
        g.fillRect(vx, vy, 16, 58);
      }
      for (const [px, py] of [[186, -14], [326, -14], [-14, 260], [-14, 500], [W, 260], [W, 500]]) {
        g.fillStyle = 'rgba(7, 11, 22, 0.85)';
        g.fillRect(px - 3, py - 3, 22, 22);
        g.fillStyle = acc;
        g.fillRect(px, py, 16, 16);
      }
      g.restore();
      break;
    }
    case 'sakura_petals': {
      for (const [x, y] of [[W - 44, 38], [44, H - 38], [-10, 250], [W + 10, 518], [256, -10], [256, H + 10]]) {
        draw_hl_sakura(g, x, y, 25, col, acc);
      }
      break;
    }
    case 'frost_crystals': {
      for (const [x, y] of [[W - 44, 38], [44, H - 38], [-10, 250], [W + 10, 518], [256, -10], [256, H + 10]]) {
        draw_hl_snowflake(g, x, y, 25, acc);
      }
      break;
    }
    case 'triforce_crest': {
      g.save();
      const drawTri = (cx, cy, s, colFill) => {
        const th = s * 0.866;
        g.save();
        g.translate(cx, cy);
        g.fillStyle = colFill;
        g.strokeStyle = 'rgba(7, 11, 22, 0.88)';
        g.lineWidth = 5;
        g.lineJoin = 'round';
        const tri = (x, y, sz) => {
          const h = sz * 0.866;
          g.beginPath();
          g.moveTo(x, y - h * 0.66);
          g.lineTo(x + sz * 0.5, y + h * 0.34);
          g.lineTo(x - sz * 0.5, y + h * 0.34);
          g.closePath();
          g.stroke();
          g.fill();
        };
        const half = s * 0.5;
        tri(0, -th * 0.25, half);
        tri(-half * 0.5, th * 0.25, half);
        tri(half * 0.5, th * 0.25, half);
        g.restore();
      };
      const drawCorners = (stroke, lw) => {
        g.strokeStyle = stroke;
        g.lineWidth = lw;
        for (const [cx, cy, sx, sy] of [[-12, -12, 1, 1], [W + 12, -12, -1, 1], [-12, H + 12, 1, -1], [W + 12, H + 12, -1, -1]]) {
          g.beginPath();
          g.moveTo(cx, cy + sy * 74);
          g.lineTo(cx + sx * 18, cy + sy * 18);
          g.lineTo(cx + sx * 74, cy);
          g.stroke();
        }
      };
      drawCorners('rgba(7, 11, 22, 0.86)', 12);
      drawCorners(acc, 6.5);
      drawTri(256, -12, 34, col);
      drawTri(W - 40, 38, 28, acc);
      drawTri(40, H - 38, 28, acc);
      g.restore();
      break;
    }
    case 'royal_crown':
    case 'gatsby_deco': {
      g.save();
      const drawDeco = (stroke, lw) => {
        g.strokeStyle = stroke;
        g.lineWidth = lw;
        for (const [cx, cy, sx, sy] of [[-10, -10, 1, 1], [W + 10, -10, -1, 1], [-10, H + 10, 1, -1], [W + 10, H + 10, -1, -1]]) {
          g.beginPath();
          g.moveTo(cx, cy + sy * 72);
          g.lineTo(cx + sx * 24, cy + sy * 24);
          g.lineTo(cx + sx * 72, cy);
          g.stroke();
        }
      };
      drawDeco('rgba(7, 11, 22, 0.85)', 11);
      drawDeco(acc, 6);
      draw_hl_crown(g, 256, -8, 21, acc);
      draw_hl_star(g, W - 44, 36, 20, acc);
      draw_hl_star(g, 44, H - 36, 20, acc);
      g.restore();
      break;
    }
    case 'boho_stitch':
    case 'bistro_frame':
    case 'archive_seal': {
      g.save();
      g.setLineDash([20, 14]);
      g.strokeStyle = 'rgba(7, 11, 22, 0.84)';
      g.lineWidth = 11.5;
      rounded_rect(g, -12, -12, W + 24, H + 24, 70);
      g.stroke();
      g.strokeStyle = acc;
      g.lineWidth = 6.5;
      rounded_rect(g, -12, -12, W + 24, H + 24, 70);
      g.stroke();
      g.setLineDash([]);
      for (const [x, y] of [[W - 42, 36], [42, H - 36], [256, -12], [-12, 384], [W + 12, 384]]) {
        draw_hl_star(g, x, y, 20, acc);
      }
      g.restore();
      break;
    }
    case 'fireflies':
    case 'bubble_crest':
    case 'ember_blaze':
    case 'fairy_lights':
    case 'candy_sprinkles': {
      g.save();
      for (const [x, y] of [...topDots, ...sideDots, ...botDots]) {
        g.fillStyle = 'rgba(7, 11, 22, 0.82)';
        g.beginPath(); g.arc(x, y, 20, 0, Math.PI * 2); g.fill();
        g.fillStyle = col;
        g.beginPath(); g.arc(x, y, 15.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = acc;
        g.beginPath(); g.arc(x, y, 8.5, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      break;
    }
    case 'jade_glyphs':
    case 'pyramid_crest':
    case 'steel_sparks': {
      g.save();
      const drawFrets = (stroke, lw) => {
        g.strokeStyle = stroke;
        g.lineWidth = lw;
        for (const [cx, cy, sx, sy] of [[-12, -12, 1, 1], [W + 12, -12, -1, 1], [-12, H + 12, 1, -1], [W + 12, H + 12, -1, -1]]) {
          g.beginPath();
          g.moveTo(cx, cy + sy * 66);
          g.lineTo(cx + sx * 20, cy + sy * 66);
          g.lineTo(cx + sx * 20, cy + sy * 20);
          g.lineTo(cx + sx * 66, cy + sy * 20);
          g.lineTo(cx + sx * 66, cy);
          g.stroke();
        }
      };
      drawFrets('rgba(7, 11, 22, 0.85)', 12);
      drawFrets(acc, 6.5);
      draw_hl_star(g, 256, -10, 21, acc);
      draw_hl_star(g, W - 44, 36, 18, acc);
      draw_hl_star(g, 44, H - 36, 18, acc);
      g.restore();
      break;
    }
    default: {
      // sunburst / orbital_halo / nordic_warmth / steam_swirl
      g.save();
      const drawCornerArcs = (stroke, lw) => {
        g.strokeStyle = stroke;
        g.lineWidth = lw;
        for (const [cx, cy, sx, sy] of [[-10, -10, 1, 1], [W + 10, -10, -1, 1], [-10, H + 10, 1, -1], [W + 10, H + 10, -1, -1]]) {
          g.beginPath();
          g.moveTo(cx, cy + sy * 68);
          g.lineTo(cx, cy);
          g.lineTo(cx + sx * 68, cy);
          g.stroke();
        }
      };
      drawCornerArcs('rgba(7, 11, 22, 0.84)', 11.5);
      drawCornerArcs(acc, 6);
      for (const [x, y] of [[W - 44, 38], [44, H - 38], [256, -10], [-10, 280], [-10, 490], [W + 10, 280], [W + 10, 490]]) {
        draw_hl_star(g, x, y, 20, acc);
      }
      g.restore();
      break;
    }
  }

  g.restore();
}

/** Glifo grande y subtitulo pequeno de cada tipo de carta. */
export function card_marks(card) {
  switch (card.type) {
    case CardType.NUMBER: return { big: String(card.value), small: null };
    case CardType.SKIP: return { big: '⊘', small: null };
    case CardType.REVERSE: return { big: '⇄', small: null };
    case CardType.DRAW_TWO: return { big: '+2', small: null };
    case CardType.DISCARD_ALL: return { big: '≡', small: 'TODO' };
    case CardType.SKIP_EVERYONE: return { big: '⊘', small: 'TODOS' };
    case CardType.WILD: return { big: 'UNO', small: null };
    case CardType.WILD_DRAW_FOUR: return { big: '+4', small: null };
    case CardType.WILD_DRAW_SIX: return { big: '+6', small: null };
    case CardType.WILD_DRAW_TEN: return { big: '+10', small: null };
    case CardType.WILD_REVERSE_DRAW_FOUR: return { big: '+4', small: '⇄' };
    case CardType.WILD_COLOR_ROULETTE: return { big: '★', small: 'RULETA' };
    default: return { big: '?', small: null };
  }
}

export function rounded_rect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function blank_card_canvas() {
  const c = document.createElement('canvas');
  c.width = Math.round(CARD_TEX_W * CARD_TEX_SCALE);
  c.height = Math.round(CARD_TEX_H * CARD_TEX_SCALE);
  c.getContext('2d').scale(CARD_TEX_SCALE, CARD_TEX_SCALE);
  return c;
}

export function finish_card_texture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  // Las texturas viven en la cache compartida por tipo de carta: las mallas
  // no las destruyen individualmente al desaparecer.
  t.userData = { compartida: true };
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = CARD_TEX_ANISO;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

function draw_discard_corner(g, x, y, rot, cardFill, cardStroke, arrowColor) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const cards = [
    { x: -38, y: 12, a: -0.78 },
    { x: -20, y: 0, a: -0.45 },
    { x: -2, y: -6, a: -0.14 },
    { x: 18, y: -4, a: 0.14 },
  ];
  for (const cd of cards) {
    g.save();
    g.translate(cd.x, cd.y);
    g.rotate(cd.a);
    rounded_rect(g, -22, -32, 44, 64, 7);
    g.fillStyle = cardFill;
    g.fill();
    g.lineWidth = 4.2;
    g.strokeStyle = cardStroke;
    g.stroke();
    g.restore();
  }
  g.strokeStyle = arrowColor;
  g.lineWidth = 7.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-36, 18);
  g.quadraticCurveTo(4, -22, 48, -4);
  g.stroke();
  g.fillStyle = arrowColor;
  g.beginPath();
  g.moveTo(62, 4);
  g.lineTo(39, -15);
  g.lineTo(35, 11);
  g.closePath();
  g.fill();
  g.restore();
}

function draw_stack_card(g, cx, cy, cardFill, cardStroke) {
  g.beginPath();
  g.moveTo(cx - 72, cy - 38);
  g.lineTo(cx + 88, cy - 38);
  g.quadraticCurveTo(cx + 100, cy - 38, cx + 98, cy - 26);
  g.lineTo(cx + 82, cy + 44);
  g.quadraticCurveTo(cx + 80, cy + 54, cx + 68, cy + 54);
  g.lineTo(cx - 88, cy + 54);
  g.quadraticCurveTo(cx - 100, cy + 54, cx - 98, cy + 44);
  g.lineTo(cx - 84, cy - 26);
  g.quadraticCurveTo(cx - 82, cy - 38, cx - 72, cy - 38);
  g.closePath();
  g.fillStyle = cardFill;
  g.fill();
  g.lineWidth = 8.5;
  g.strokeStyle = cardStroke;
  g.lineJoin = 'round';
  g.stroke();
}

function draw_discard_all_core(g, hex, opts) {
  const W = CARD_TEX_W, H = CARD_TEX_H;
  const dark = !!opts.darkOval;
  const cardFill = dark ? '#111827' : '#ffffff';
  const cardStroke = dark ? '#ffffff' : '#111111';
  const arrowColor = dark ? '#ffffff' : '#111111';
  const ovalStroke = '#ffffff';

  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.36);
  g.lineWidth = 20;
  g.strokeStyle = ovalStroke;
  g.beginPath();
  g.ellipse(0, 0, 184, 282, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  g.save();
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.beginPath();
  g.ellipse(186, 560, 108, 42, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  for (let i = 0; i < 4; i++) {
    draw_stack_card(g, 178, 536 - i * 20, cardFill, cardStroke);
  }

  const fan = [
    { x: 222, y: 294, a: -0.34 },
    { x: 264, y: 280, a: -0.15 },
    { x: 308, y: 274, a: 0.04 },
    { x: 350, y: 288, a: 0.24 },
  ];
  for (const cd of fan) {
    g.save();
    g.translate(cd.x, cd.y);
    g.rotate(cd.a);
    rounded_rect(g, -48, -72, 96, 144, 12);
    g.fillStyle = cardFill;
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = cardStroke;
    g.stroke();
    g.restore();
  }

  g.save();
  g.strokeStyle = arrowColor;
  g.lineWidth = 11.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(328, 326);
  g.quadraticCurveTo(334, 428, 250, 448);
  g.stroke();
  g.fillStyle = arrowColor;
  g.beginPath();
  g.moveTo(222, 452);
  g.lineTo(260, 428);
  g.lineTo(262, 466);
  g.closePath();
  g.fill();
  g.restore();

  draw_discard_corner(g, 114, 108, 0, cardFill, cardStroke, arrowColor);
  draw_discard_corner(g, W - 114, H - 108, Math.PI, cardFill, cardStroke, arrowColor);
}

/** Construye un estilo completo a partir de su paleta y trazos propios. */
export function create_themed_style(spec) {
  const W = CARD_TEX_W, H = CARD_TEX_H;
  const pad = spec.innerPad ?? 22;
  const innerR = spec.innerRadius ?? 42;
  const rimCol = spec.rimStroke ?? '#b8c4d0';
  const rimW = spec.rimWidth ?? 10;
  const outerCol = spec.outerBg ?? '#ffffff';

  return {
    id: spec.id,
    cat: spec.cat || 'planet',
    scenario: spec.scenario || null,
    badge: spec.badge,
    icon: spec.icon,
    name: spec.name,
    subtitle: spec.subtitle,
    thumb: spec.thumb,
    colors: Object.freeze({ ...DEFAULT_CARD_COLORS, ...spec.colors }),
    colorNames: Object.freeze(Array.isArray(spec.colorNames) && spec.colorNames.length === 4 ? spec.colorNames : DEFAULT_COLOR_NAMES),
    highlight: normalize_highlight(spec.highlight),

    draw_back(g) {
      const backOuter = spec.backOuterBg ?? outerCol;
      g.fillStyle = backOuter;
      g.fillRect(0, 0, W, H);

      g.save();
      rounded_rect(g, pad, pad, W - pad * 2, H - pad * 2, innerR);
      g.clip();
      g.fillStyle = spec.backBg || '#10141f';
      g.fillRect(0, 0, W, H);

      spec.draw_bg?.(g, { hex: this.colors[CardColor.WILD], wild: true, colors: this.colors, W, H, isBack: true });
      spec.draw_back_art?.(g, { colors: this.colors, W, H });

      if (!spec.customBackUno) {
        g.save();
        g.translate(W / 2, H / 2);
        g.rotate(-0.42);
        g.fillStyle = spec.backOvalFill || this.colors[CardColor.RED];
        g.beginPath();
        g.ellipse(0, 0, 190, 288, 0, 0, Math.PI * 2);
        g.fill();
        if (spec.backOvalStroke) {
          g.lineWidth = spec.backOvalWidth || 12;
          g.strokeStyle = spec.backOvalStroke;
          g.stroke();
        }
        g.rotate(0.18);
        g.font = CARD_FONT.replace('{px}', '132');
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineWidth = 22;
        g.strokeStyle = spec.backUnoStroke || '#111111';
        g.strokeText('UNO', 0, 6);
        g.fillStyle = spec.backUnoFill || this.colors[CardColor.YELLOW];
        g.fillText('UNO', 0, 6);
        g.restore();
      }

      spec.draw_frame?.(g, { hex: this.colors[CardColor.WILD], wild: true, colors: this.colors, W, H, isBack: true });
      g.restore();

      g.strokeStyle = spec.backRimStroke || (typeof rimCol === 'function' ? rimCol(this.colors[CardColor.WILD]) : rimCol);
      g.lineWidth = rimW;
      rounded_rect(g, 5, 5, W - 10, H - 10, 60);
      g.stroke();
    },

    draw_front(g, card, m) {
      const wild = card.color === CardColor.WILD;
      const hex = this.colors[card.color];
      const frontRim = typeof rimCol === 'function' ? rimCol(hex) : rimCol;
      const frontOuter = typeof outerCol === 'function' ? outerCol(hex) : outerCol;

      g.fillStyle = frontOuter;
      g.fillRect(0, 0, W, H);

      g.save();
      rounded_rect(g, pad, pad, W - pad * 2, H - pad * 2, innerR);
      g.clip();
      g.fillStyle = hex;
      g.fillRect(0, 0, W, H);

      spec.draw_bg?.(g, { hex, wild, colors: this.colors, W, H, isBack: false, card });

      if (card.type === CardType.DISCARD_ALL && !wild) {
        draw_discard_all_core(g, hex, spec);
        spec.draw_frame?.(g, { hex, wild, colors: this.colors, W, H, isBack: false, card });
        g.restore();
        g.strokeStyle = frontRim;
        g.lineWidth = rimW;
        rounded_rect(g, 5, 5, W - 10, H - 10, 60);
        g.stroke();
        return;
      }

      if (wild) {
        g.save();
        g.translate(W / 2, H / 2);
        g.rotate(-0.38);
        for (const [col, at] of [
          [this.colors[CardColor.RED], 0],
          [this.colors[CardColor.BLUE], 0.5],
          [this.colors[CardColor.YELLOW], 1],
          [this.colors[CardColor.GREEN], 1.5],
        ]) {
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(0, 0);
          g.arc(0, 0, 188, at * Math.PI, (at + 0.5) * Math.PI);
          g.closePath();
          g.fill();
        }
        if (spec.wildCenterTint) {
          g.fillStyle = spec.wildCenterTint;
          g.beginPath();
          g.arc(0, 0, 126, 0, Math.PI * 2);
          g.fill();
        }
        g.lineWidth = spec.wildOvalWidth ?? 16;
        g.strokeStyle = spec.wildOvalStroke || '#ffffff';
        g.beginPath();
        g.ellipse(0, 0, 182, 264, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      } else {
        g.save();
        g.translate(W / 2, H / 2);
        g.rotate(-0.38);
        g.fillStyle = typeof spec.ovalFill === 'function' ? spec.ovalFill(hex) : (spec.ovalFill || '#ffffff');
        g.beginPath();
        g.ellipse(0, 0, 178, 272, 0, 0, Math.PI * 2);
        g.fill();
        if (spec.ovalStroke) {
          g.lineWidth = spec.ovalStrokeWidth ?? 10;
          g.strokeStyle = typeof spec.ovalStroke === 'function' ? spec.ovalStroke(hex) : spec.ovalStroke;
          g.stroke();
        }
        g.restore();
      }

      spec.draw_front_art?.(g, { hex, wild, colors: this.colors, W, H, card });

      const size = m.big.length >= 3 ? 150 : (m.big.length === 2 ? 212 : 264);
      const dy = m.small ? -26 : 12;
      const darkCenter = !!spec.darkOval;
      const textFill = wild
        ? (spec.wildTextFill || '#ffffff')
        : (typeof spec.textFill === 'function' ? spec.textFill(hex) : (spec.textFill || (darkCenter ? '#ffffff' : hex)));
      const textStroke = spec.textStroke || (darkCenter ? '#090d16' : '#111111');

      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = CARD_FONT.replace('{px}', String(size));
      g.lineWidth = 22;
      g.strokeStyle = textStroke;
      g.strokeText(m.big, W / 2, H / 2 + dy);
      g.fillStyle = textFill;
      g.fillText(m.big, W / 2, H / 2 + dy);
      if (m.small) {
        g.font = CARD_FONT.replace('{px}', '66');
        g.lineWidth = 12;
        g.strokeStyle = textStroke;
        g.strokeText(m.small, W / 2, H / 2 + 112);
        g.fillStyle = textFill;
        g.fillText(m.small, W / 2, H / 2 + 112);
      }
      g.restore();

      const corner = card.type === CardType.WILD ? '★' : m.big;
      const cornerFill = spec.cornerFill || '#ffffff';
      const cornerStroke = spec.cornerStroke || '#111111';
      g.save();
      g.font = CARD_FONT.replace('{px}', corner.length >= 3 ? '56' : '82');
      g.fillStyle = cornerFill;
      g.strokeStyle = cornerStroke;
      g.lineWidth = 9;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.strokeText(corner, 50, 44);
      g.fillText(corner, 50, 44);
      g.translate(W - 50, H - 44);
      g.rotate(Math.PI);
      g.strokeText(corner, 0, 0);
      g.fillText(corner, 0, 0);
      g.restore();

      spec.draw_frame?.(g, { hex, wild, colors: this.colors, W, H, isBack: false, card });
      g.restore();

      g.strokeStyle = frontRim;
      g.lineWidth = rimW;
      rounded_rect(g, 5, 5, W - 10, H - 10, 60);
      g.stroke();
    },
  };
}
