// Estilo de cartas: Océano Coral (escenario océano).
// Olas marinas marcadas, burbujas blancas y conchas sobre blanco puro.
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

export default create_themed_style({
  id: 'oceano',
  cat: 'planet',
  scenario: 'oceano',
  badge: 'Planeta',
  icon: '🐠',
  name: 'Océano Coral',
  subtitle: 'Olas, conchas y burbujas marinas',
  thumb: 'linear-gradient(145deg,#f43f5e 0%,#0369a1 38%,#22c55e 70%,#facc15 100%)',
  colors: {
    [CardColor.RED]: '#f43f5e',
    [CardColor.BLUE]: '#0369a1',
    [CardColor.GREEN]: '#22c55e',
    [CardColor.YELLOW]: '#facc15',
    [CardColor.WILD]: '#072438',
  },
  colorNames: ['Coral', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'bubble_crest', color: '#06b6d4', accent: '#fde047', lift: 0.21, pulseSpeed: 4.3 },
  outerBg: '#ffffff',
  backBg: '#072840',
  rimStroke: '#0ea5e9',
  ovalFill: '#ffffff',
  ovalStroke: '#38bdf8',
  ovalStrokeWidth: 10,
  backOvalFill: '#0e7490',
  backOvalStroke: '#fda4af',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#072840',
  discardCardFill: '#ffffff',
  discardCardStroke: '#072438',
  discardOvalStroke: '#bae6fd',

  draw_bg(g, { W, H, isBack }) {
    // Olas dobles bien marcadas arriba y abajo
    g.save();
    g.fillStyle = isBack ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.24)';
    g.beginPath();
    g.moveTo(0, H * 0.72);
    g.bezierCurveTo(W * 0.28, H * 0.65, W * 0.7, H * 0.79, W, H * 0.71);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();

    // Espuma superior
    g.strokeStyle = isBack ? 'rgba(186,230,253,0.45)' : 'rgba(255,255,255,0.52)';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, H * 0.72);
    g.bezierCurveTo(W * 0.28, H * 0.65, W * 0.7, H * 0.79, W, H * 0.71);
    g.stroke();

    // Burbujas perladas bien visibles
    g.lineWidth = 4.5;
    for (const [x, y, r] of [[86, 178, 18], [422, 160, 15], [108, 608, 20], [414, 594, 16], [368, 128, 10]]) {
      g.fillStyle = isBack ? 'rgba(186,230,253,0.16)' : 'rgba(255,255,255,0.2)';
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.stroke();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Abanico de concha marina tras el óvalo
    g.save();
    g.fillStyle = 'rgba(251,113,133,0.34)';
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(W / 2, H * 0.8);
      g.arc(W / 2, H * 0.8, 260, -Math.PI / 2 + i * 0.24 - 0.08, -Math.PI / 2 + i * 0.24 + 0.08);
      g.closePath();
      g.fill();
    }
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    // Pequeñas conchas en esquinas libres
    g.save();
    g.fillStyle = isBack ? 'rgba(253,164,175,0.7)' : 'rgba(255,255,255,0.76)';
    for (const [cx, cy, rot] of [[W - 72, 74, 0.2], [72, H - 74, Math.PI + 0.2]]) {
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      g.beginPath();
      g.arc(0, 8, 22, Math.PI * 1.15, Math.PI * 1.85);
      g.lineTo(0, 14);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.restore();
  },
});
