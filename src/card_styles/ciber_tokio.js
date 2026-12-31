// Estilo de cartas: Ciber Tokio 2099 (escenario ciber_tokio).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'ciber_tokio',
  cat: 'interior',
  scenario: 'ciber_tokio',
  badge: 'Ciudad',
  icon: '🏙️',
  name: 'Ciber Tokio 2099',
  subtitle: 'Lluvia holográfica y neón cian',
  thumb: 'linear-gradient(145deg,#ff2436 0%,#008cff 36%,#00cc55 68%,#ffe400 100%)',
  colors: {
    [CardColor.RED]: '#ff2436',
    [CardColor.BLUE]: '#008cff',
    [CardColor.GREEN]: '#00cc55',
    [CardColor.YELLOW]: '#ffe400',
    [CardColor.WILD]: '#030712',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'cyber_laser', color: '#22d3ee', accent: '#f43f5e', lift: 0.22, pulseSpeed: 4.8 },
  outerBg: '#090e1c',
  backBg: '#050814',
  rimStroke: '#22d3ee',
  darkOval: true,
  ovalFill: 'rgba(5,8,20,0.84)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(5,8,20,0.48)',
  wildOvalStroke: '#ffffff',
  textStroke: '#02040a',
  cornerStroke: '#02040a',
  backOvalFill: '#0284c7',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#02040a',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    if (isBack || wild) {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#07142b');
      bg.addColorStop(0.55, '#0b1e3d');
      bg.addColorStop(1, '#040814');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }

    g.save();
    // Lluvia digital vertical estilo Tokio futurista
    g.strokeStyle = isBack || wild ? 'rgba(34,211,238,0.28)' : 'rgba(255,255,255,0.22)';
    g.lineWidth = 2.5;
    for (const [x, y0, len] of [[68, 70, 90], [116, 160, 120], [396, 80, 110], [444, 210, 95], [84, 340, 80], [428, 390, 90]]) {
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + len); g.stroke();
    }

    // Horizonte futurista de Tokio con torre central iluminada en la base
    g.fillStyle = isBack || wild ? 'rgba(3,7,18,0.72)' : 'rgba(6,10,24,0.26)';
    const buildings = [
      [0, 0.78, 72], [68, 0.68, 62], [126, 0.74, 58], [180, 0.64, 52],
      [284, 0.66, 56], [336, 0.73, 62], [394, 0.62, 58], [448, 0.74, 64],
    ];
    for (const [bx, topF, bw] of buildings) {
      g.fillRect(bx, H * topF, bw, H * (1 - topF));
    }
    // Torre estilo Tokio en el centro-fondo
    g.beginPath();
    g.moveTo(W * 0.5, H * 0.5);
    g.lineTo(W * 0.535, H * 0.74);
    g.lineTo(W * 0.57, H);
    g.lineTo(W * 0.43, H);
    g.lineTo(W * 0.465, H * 0.74);
    g.closePath();
    g.fill();

    // Ventanas neón brillantes en los rascacielos
    g.fillStyle = isBack || wild ? '#22d3ee' : 'rgba(255,255,255,0.52)';
    for (const [wx, wy] of [
      [82, 0.71], [100, 0.71], [82, 0.76], [194, 0.67], [212, 0.67], [194, 0.73],
      [300, 0.7], [318, 0.7], [408, 0.65], [426, 0.65], [408, 0.72], [426, 0.77],
    ]) {
      g.fillRect(wx, H * wy, 8, 8);
    }

    // Marco HUD cibernético limpio con esquinas cortadas
    g.strokeStyle = isBack || wild ? '#22d3ee' : 'rgba(255,255,255,0.55)';
    g.lineWidth = 6;
    rounded_rect(g, 32, 32, W - 64, H - 64, 18);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Corchetes HUD en esquinas
    g.save();
    g.strokeStyle = '#22d3ee';
    g.lineWidth = 6;
    for (const [cx, cy, sx, sy] of [[42, 42, 1, 1], [W - 42, 42, -1, 1], [42, H - 42, 1, -1], [W - 42, H - 42, -1, -1]]) {
      g.beginPath();
      g.moveTo(cx, cy + sy * 34); g.lineTo(cx, cy); g.lineTo(cx + sx * 34, cy);
      g.stroke();
    }
    g.restore();
  },
});
