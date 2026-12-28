// Estilo de cartas: Ruinas Mayas (escenario ruinas).
// Piedra fría tallada, grecas escalonadas bien visibles y paleta templo (Granate, Cobalto, Jade, Dorado).
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

export default create_themed_style({
  id: 'ruinas',
  cat: 'planet',
  scenario: 'ruinas',
  badge: 'Planeta',
  icon: '🗿',
  name: 'Ruinas Mayas',
  subtitle: 'Grecas mayas (Granate, Cobalto, Jade, Dorado)',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#2563eb 38%,#059669 70%,#eab308 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#2563eb',
    [CardColor.GREEN]: '#059669',
    [CardColor.YELLOW]: '#eab308',
    [CardColor.WILD]: '#1c2422',
  },
  colorNames: ['Granate', 'Cobalto', 'Jade', 'Dorado'],
  highlight: { mode: 'jade_glyphs', color: '#34d399', accent: '#fde047', lift: 0.18, pulseSpeed: 3.8 },
  outerBg: '#ffffff',
  backBg: '#1c2422',
  rimStroke: '#059669',
  ovalFill: '#ffffff',
  ovalStroke: '#059669',
  ovalStrokeWidth: 9,
  backOvalFill: '#0f766e',
  backOvalStroke: '#34d399',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#1c2422',
  discardCardFill: '#ffffff',
  discardCardStroke: '#1c2422',
  discardOvalStroke: '#a7f3d0',

  draw_bg(g, { W, H, isBack }) {
    g.save();
    g.strokeStyle = isBack ? 'rgba(52,211,153,0.2)' : 'rgba(0,0,0,0.11)';
    g.lineWidth = 5;
    for (const y of [144, 300, 468, 624]) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    for (const [x, y0, y1] of [[180, 0, 144], [330, 144, 300], [160, 468, 624], [350, 624, H]]) {
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    g.translate(W / 2, H / 2);
    g.strokeStyle = 'rgba(52,211,153,0.44)';
    g.lineWidth = 9;
    g.beginPath(); g.arc(0, 0, 210, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      g.beginPath();
      g.moveTo(Math.cos(a) * 184, Math.sin(a) * 184);
      g.lineTo(Math.cos(a) * 224, Math.sin(a) * 224);
      g.stroke();
    }
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    // Grecas escalonadas gruesas y nítidas en las esquinas
    g.save();
    g.strokeStyle = isBack ? 'rgba(52,211,153,0.82)' : 'rgba(255,255,255,0.86)';
    g.lineWidth = 6.5;
    for (const [cx, cy, sx, sy] of [
      [34, 34, 1, 1],
      [W - 34, 34, -1, 1],
      [34, H - 34, 1, -1],
      [W - 34, H - 34, -1, -1],
    ]) {
      g.beginPath();
      g.moveTo(cx, cy + sy * 54);
      g.lineTo(cx + sx * 18, cy + sy * 54);
      g.lineTo(cx + sx * 18, cy + sy * 18);
      g.lineTo(cx + sx * 54, cy + sy * 18);
      g.lineTo(cx + sx * 54, cy);
      g.stroke();
    }
    g.restore();
  },
});
