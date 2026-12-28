// Estilo de cartas: Salón Lounge (escenario lounge).
// Diseño Art-Decó Gatsby sobre blanco puro con abanicos dorados y copa cóctel (Carmesí, Turquesa, Oro, Púrpura).
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

function draw_cocktail_icon(g, cx, cy, col) {
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = col;
  g.fillStyle = col;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-18, -14);
  g.lineTo(18, -14);
  g.lineTo(0, 6);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(0, 6); g.lineTo(0, 22);
  g.moveTo(-12, 22); g.lineTo(12, 22);
  g.stroke();
  g.restore();
}

export default create_themed_style({
  id: 'lounge',
  cat: 'interior',
  scenario: 'lounge',
  badge: 'Mesa',
  icon: '🍸',
  name: 'Salón Lounge',
  subtitle: 'Art-Decó VIP (Carmesí, Turquesa, Oro, Púrpura)',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#0891b2 38%,#eab308 70%,#9333ea 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#0891b2',
    [CardColor.GREEN]: '#9333ea',
    [CardColor.YELLOW]: '#eab308',
    [CardColor.WILD]: '#1b112c',
  },
  colorNames: ['Carmesí', 'Turquesa', 'Púrpura', 'Oro'],
  highlight: { mode: 'gatsby_deco', color: '#eab308', accent: '#fde047', lift: 0.21, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backBg: '#171024',
  rimStroke: '#eab308',
  ovalFill: '#ffffff',
  ovalStroke: '#facc15',
  ovalStrokeWidth: 11,
  backOvalFill: '#9333ea',
  backOvalStroke: '#facc15',
  backOvalWidth: 13,
  backUnoFill: '#ffffff',
  backUnoStroke: '#171024',
  discardCardFill: '#ffffff',
  discardCardStroke: '#1b112c',
  discardOvalStroke: '#fde047',

  draw_bg(g, { W, H, isBack }) {
    // Rayos Art-Decó dorados bien visibles tras el óvalo blanco
    g.save();
    g.translate(W / 2, H / 2);
    g.strokeStyle = isBack ? 'rgba(250,204,21,0.34)' : 'rgba(255,255,255,0.32)';
    g.lineWidth = 4.5;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      g.beginPath();
      g.moveTo(Math.cos(a) * 140, Math.sin(a) * 140);
      g.lineTo(Math.cos(a) * 390, Math.sin(a) * 390);
      g.stroke();
    }
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    // Abanicos escalonados Art-Decó + copas de cóctel en esquinas libres
    g.save();
    g.strokeStyle = isBack ? 'rgba(250,204,21,0.8)' : 'rgba(255,255,255,0.84)';
    g.lineWidth = 5;
    for (const [cx, cy, sx, sy] of [
      [34, 34, 1, 1],
      [W - 34, 34, -1, 1],
      [34, H - 34, 1, -1],
      [W - 34, H - 34, -1, -1],
    ]) {
      g.beginPath();
      g.moveTo(cx, cy + sy * 54);
      g.lineTo(cx + sx * 24, cy + sy * 24);
      g.lineTo(cx + sx * 54, cy);
      g.stroke();
    }
    draw_cocktail_icon(g, W - 74, 76, isBack ? 'rgba(250,204,21,0.75)' : 'rgba(255,255,255,0.78)');
    draw_cocktail_icon(g, 74, H - 76, isBack ? 'rgba(250,204,21,0.75)' : 'rgba(255,255,255,0.78)');
    g.restore();
  },
});
