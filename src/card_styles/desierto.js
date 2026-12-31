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
  subtitle: 'Pirámides y oasis en tonos vivos',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#0a7ecc 36%,#199443 68%,#f7c400 100%)',
  colors: {
    [CardColor.RED]: '#e52222',
    [CardColor.BLUE]: '#0a7ecc',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#f7c400',
    [CardColor.WILD]: '#3a220d',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'pyramid_crest', color: '#ea580c', accent: '#fde047', lift: 0.21, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backBg: '#2e1a09',
  rimStroke: '#cbd5e1',
  ovalFill: '#ffffff',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 8,
  backOvalFill: '#b45309',
  backOvalStroke: '#fde68a',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#2e1a09',

  draw_bg(g, { W, H, isBack }) {
    g.save();
    // Rayos solares muy limpios en blanco puro (sin veladura naranja ni marrón)
    g.fillStyle = isBack ? 'rgba(250,204,21,0.14)' : 'rgba(255,255,255,0.14)';
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(W * 0.5, -20);
      g.lineTo(W * (0.5 + i * 0.28) - 36, H);
      g.lineTo(W * (0.5 + i * 0.28) + 36, H);
      g.closePath();
      g.fill();
    }
    // Dunas nítidas y limpias en la base (blanco translúcido, cero tinte sucio)
    g.fillStyle = isBack ? 'rgba(250,204,21,0.22)' : 'rgba(255,255,255,0.18)';
    g.beginPath();
    g.moveTo(0, H * 0.74);
    g.quadraticCurveTo(W * 0.3, H * 0.65, W * 0.65, H * 0.74);
    g.quadraticCurveTo(W * 0.86, H * 0.79, W, H * 0.71);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();

    // Siluetas de pirámides limpias sobre las dunas
    g.fillStyle = isBack ? 'rgba(254,240,138,0.18)' : 'rgba(255,255,255,0.22)';
    g.beginPath();
    g.moveTo(W * 0.22, H * 0.7);
    g.lineTo(W * 0.34, H * 0.84);
    g.lineTo(W * 0.1, H * 0.84);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(W * 0.76, H * 0.72);
    g.lineTo(W * 0.9, H * 0.86);
    g.lineTo(W * 0.62, H * 0.86);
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
    const col = isBack ? 'rgba(250,204,21,0.72)' : 'rgba(255,255,255,0.82)';
    draw_pyramid_icon(g, W - 74, 74, col);
    draw_pyramid_icon(g, 74, H - 74, col);
  },
});
