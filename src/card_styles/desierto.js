// Estilo de cartas: Desierto Dorado (escenario desierto).
// Blanco puro, siluetas marcadas de pirámides y dunas con 4 colores de oasis.
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

function draw_pyramid_icon(g, cx, cy, col) {
  g.save();
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(cx, cy - 20);
  g.lineTo(cx + 26, cy + 16);
  g.lineTo(cx - 26, cy + 16);
  g.closePath();
  g.fill();
  g.restore();
}

export default create_themed_style({
  id: 'desierto',
  cat: 'planet',
  scenario: 'desierto',
  badge: 'Planeta',
  icon: '🏜️',
  name: 'Desierto Dorado',
  subtitle: 'Pirámides y oasis (Terracota, Turquesa, Esmeralda, Ámbar)',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#0891b2 38%,#15803d 70%,#f59e0b 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#0891b2',
    [CardColor.GREEN]: '#15803d',
    [CardColor.YELLOW]: '#f59e0b',
    [CardColor.WILD]: '#3a220d',
  },
  colorNames: ['Terracota', 'Turquesa', 'Esmeralda', 'Ámbar'],
  highlight: { mode: 'pyramid_crest', color: '#ea580c', accent: '#fde047', lift: 0.21, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backBg: '#2e1a09',
  rimStroke: '#d97706',
  ovalFill: '#ffffff',
  ovalStroke: '#f59e0b',
  ovalStrokeWidth: 8,
  backOvalFill: '#b45309',
  backOvalStroke: '#facc15',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#2e1a09',
  discardCardFill: '#ffffff',
  discardCardStroke: '#3a220d',
  discardOvalStroke: '#fde68a',

  draw_bg(g, { W, H, isBack }) {
    g.save();
    g.fillStyle = isBack ? 'rgba(250,204,21,0.14)' : 'rgba(255,255,255,0.22)';
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(W * 0.5, -20);
      g.lineTo(W * (0.5 + i * 0.28) - 42, H);
      g.lineTo(W * (0.5 + i * 0.28) + 42, H);
      g.closePath();
      g.fill();
    }
    // Dunas bien contrastadas en la base
    g.fillStyle = isBack ? 'rgba(217,119,6,0.34)' : 'rgba(120,53,15,0.12)';
    g.beginPath();
    g.moveTo(0, H * 0.72);
    g.quadraticCurveTo(W * 0.3, H * 0.62, W * 0.65, H * 0.73);
    g.quadraticCurveTo(W * 0.86, H * 0.78, W, H * 0.7);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    g.fillStyle = 'rgba(251,191,36,0.28)';
    g.beginPath(); g.arc(W / 2, H * 0.42, 134, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(180,83,9,0.68)';
    g.beginPath();
    g.moveTo(W / 2, H * 0.14);
    g.lineTo(W * 0.84, H * 0.68);
    g.lineTo(W * 0.16, H * 0.68);
    g.closePath();
    g.fill();
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    const col = isBack ? 'rgba(250,204,21,0.72)' : 'rgba(255,255,255,0.72)';
    draw_pyramid_icon(g, W - 74, 74, col);
    draw_pyramid_icon(g, 74, H - 74, col);
  },
});
