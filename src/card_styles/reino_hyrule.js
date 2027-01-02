// Estilo de cartas: Reino de Leyenda (escenario reino_hyrule).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

function draw_triforce(g, cx, cy, size, fill, stroke, alpha = 1) {
  const h = size * 0.866;
  const tri = (x, y, s) => {
    const th = s * 0.866;
    g.beginPath();
    g.moveTo(x, y - th * 0.66);
    g.lineTo(x + s * 0.5, y + th * 0.34);
    g.lineTo(x - s * 0.5, y + th * 0.34);
    g.closePath();
    g.fill();
    if (stroke) g.stroke();
  };
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = fill;
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = Math.max(2, size * 0.045);
    g.lineJoin = 'round';
  }
  const s = size * 0.5;
  tri(cx, cy - h * 0.25, s);
  tri(cx - s * 0.5, cy + h * 0.25, s);
  tri(cx + s * 0.5, cy + h * 0.25, s);
  g.restore();
}

function draw_wings(g, cx, cy, span, col, alpha = 1) {
  g.save();
  g.translate(cx, cy);
  g.globalAlpha = alpha;
  g.fillStyle = col;
  for (const sx of [-1, 1]) {
    g.save();
    g.scale(sx, 1);
    g.beginPath();
    g.moveTo(span * 0.24, -6);
    g.quadraticCurveTo(span * 0.62, -52, span, -42);
    g.lineTo(span * 0.78, -14);
    g.lineTo(span * 0.92, -6);
    g.lineTo(span * 0.64, 14);
    g.lineTo(span * 0.74, 24);
    g.quadraticCurveTo(span * 0.42, 34, span * 0.22, 16);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.restore();
}

function draw_rupee(g, x, y, r, fill, stroke, alpha = 0.85) {
  g.save();
  g.translate(x, y);
  g.globalAlpha = alpha;
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(0, -r);
  g.lineTo(r * 0.58, -r * 0.42);
  g.lineTo(r * 0.58, r * 0.42);
  g.lineTo(0, r);
  g.lineTo(-r * 0.58, r * 0.42);
  g.lineTo(-r * 0.58, -r * 0.42);
  g.closePath();
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 2.5;
    g.stroke();
  }
  g.restore();
}

export default create_themed_style({
  id: 'reino_hyrule',
  cat: 'planet',
  scenario: 'reino_hyrule',
  badge: 'Reino',
  icon: '🗡️',
  name: 'Reliquia de Leyenda',
  subtitle: 'Trifuerza, espadas y escudos',
  thumb: 'linear-gradient(145deg,#c81e2d 0%,#1056b8 35%,#15803d 68%,#eab308 100%)',
  colors: {
    [CardColor.RED]: '#c81e2d',
    [CardColor.BLUE]: '#1056b8',
    [CardColor.GREEN]: '#15803d',
    [CardColor.YELLOW]: '#eab308',
    [CardColor.WILD]: '#182032',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'triforce_crest', color: '#facc15', accent: '#fef08a', lift: 0.22, pulseSpeed: 4.0 },
  outerBg: '#1c1917',
  backOuterBg: '#171513',
  backBg: '#14263b',
  rimStroke: '#f5c542',
  backRimStroke: '#facc15',
  darkOval: true,
  ovalFill: 'rgba(19, 28, 42, 0.90)',
  ovalStroke: '#facc15',
  ovalStrokeWidth: 11,
  wildCenterTint: 'rgba(15, 23, 42, 0.52)',
  wildOvalStroke: '#facc15',
  textStroke: '#090d16',
  cornerFill: '#fef9c3',
  cornerStroke: '#1c1917',
  backOvalFill: '#0e3c6b',
  backOvalStroke: '#facc15',
  backOvalWidth: 12,
  backUnoFill: '#facc15',
  backUnoStroke: '#0f172a',

  draw_bg(g, { wild, W, H, isBack }) {
    const dark = isBack || wild;
    g.save();
    if (dark) {
      const bg = g.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, 430);
      bg.addColorStop(0, '#1e4263');
      bg.addColorStop(0.55, '#13283d');
      bg.addColorStop(1, '#0a1420');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    } else {
      const bg = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 420);
      bg.addColorStop(0, 'rgba(255,255,255,0.14)');
      bg.addColorStop(1, 'rgba(0,0,0,0.22)');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }

    // Celosía real de rombos sutiles tipo tapiz de castillo.
    g.strokeStyle = dark ? 'rgba(250,204,21,0.14)' : 'rgba(254,249,195,0.18)';
    g.lineWidth = 2;
    const step = 48;
    for (let x = -H; x < W + H; x += step) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.stroke();
      g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke();
    }

    // Marco doble dorado real.
    g.strokeStyle = dark ? 'rgba(250,204,21,0.72)' : 'rgba(254,240,138,0.68)';
    g.lineWidth = 5.5;
    rounded_rect(g, 32, 32, W - 64, H - 64, 28);
    g.stroke();
    g.strokeStyle = dark ? 'rgba(250,204,21,0.34)' : 'rgba(255,255,255,0.3)';
    g.lineWidth = 2;
    rounded_rect(g, 46, 46, W - 92, H - 92, 20);
    g.stroke();

    // Emblema alado sutil de la Trifuerza en la base del dorso.
    if (isBack) {
      draw_wings(g, W / 2, 128, 165, '#facc15', 0.42);
      draw_triforce(g, W / 2, 122, 74, '#facc15', '#78350f', 0.88);
      draw_wings(g, W / 2, H - 128, 165, '#facc15', 0.36);
      draw_triforce(g, W / 2, H - 122, 68, '#facc15', '#78350f', 0.8);
    } else {
      draw_triforce(g, W / 2, 118, 62, 'rgba(254,240,138,0.5)', null, 1);
      draw_triforce(g, W / 2, H - 118, 62, 'rgba(254,240,138,0.5)', null, 1);
    }
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    draw_rupee(g, W - 78, 78, 22, '#facc15', '#78350f', isBack ? 0.92 : 0.86);
    draw_rupee(g, 78, H - 78, 22, '#facc15', '#78350f', isBack ? 0.92 : 0.86);
  },
});
