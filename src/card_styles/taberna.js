// Estilo de cartas: Taberna Medieval (escenario taberna).
// Piedra gris de castillo, hierro forjado y escudo heráldico plateado.
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'taberna',
  cat: 'interior',
  scenario: 'taberna',
  badge: 'Mesa',
  icon: '🍺',
  name: 'Taberna Medieval',
  subtitle: 'Piedra de castillo, acero y blasón',
  thumb: 'linear-gradient(145deg,#334155 0%,#475569 52%,#b91c1c 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#2563eb',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#eab308',
    [CardColor.WILD]: '#1e293b',
  },
  highlight: { mode: 'steel_sparks', color: '#3b82f6', accent: '#fde047', lift: 0.21, pulseSpeed: 4.1 },
  outerBg: '#f8fafc',
  backBg: '#1e293b',
  rimStroke: '#475569',
  ovalFill: '#ffffff',
  ovalStroke: '#64748b',
  ovalStrokeWidth: 9,
  backOvalFill: '#991b1b',
  backOvalStroke: '#cbd5e1',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#0f172a',
  discardCardFill: '#ffffff',
  discardCardStroke: '#1e293b',
  discardOvalStroke: '#cbd5e1',

  draw_bg(g, { W, H, isBack }) {
    // Sillería de piedra medieval y marco de hierro
    g.save();
    g.strokeStyle = isBack ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.09)';
    g.lineWidth = 4;
    for (const y of [156, 312, 468, 624]) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    for (const [x, y0, y1] of [[168, 0, 156], [344, 156, 312], [184, 468, 624], [328, 624, H]]) {
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
    }
    g.strokeStyle = isBack ? 'rgba(203,213,225,0.34)' : 'rgba(255,255,255,0.42)';
    rounded_rect(g, 38, 38, W - 76, H - 76, 22);
    g.stroke();
    g.restore();
  },

  draw_back_art(g, { W }) {
    // Escudo heráldico metálico detrás del óvalo
    g.save();
    g.strokeStyle = 'rgba(203,213,225,0.38)';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(W / 2 - 170, 120);
    g.lineTo(W / 2 + 170, 120);
    g.lineTo(W / 2 + 160, 420);
    g.quadraticCurveTo(W / 2, 620, W / 2, 648);
    g.quadraticCurveTo(W / 2, 620, W / 2 - 160, 420);
    g.closePath();
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Remaches de acero forjado en esquinas
    g.save();
    g.fillStyle = '#94a3b8';
    for (const [x, y] of [[52, 52], [W - 52, 52], [52, H - 52], [W - 52, H - 52]]) {
      g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },
});
