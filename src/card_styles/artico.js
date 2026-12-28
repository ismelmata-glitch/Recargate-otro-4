// Estilo de cartas: Glaciar Ártico (escenario ártico).
// Copos de nieve nítidos, cintas de aurora y 4 tonos polares (Coral, Zafiro, Menta, Violeta).
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

function draw_snowflake(g, cx, cy, radius, stroke, lw = 4) {
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = stroke;
  g.lineWidth = lw;
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i * Math.PI) / 3);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -radius);
    g.moveTo(-radius * 0.24, -radius * 0.62);
    g.lineTo(0, -radius * 0.8);
    g.lineTo(radius * 0.24, -radius * 0.62);
    g.stroke();
    g.restore();
  }
  g.restore();
}

export default create_themed_style({
  id: 'artico',
  cat: 'planet',
  scenario: 'artico',
  badge: 'Planeta',
  icon: '❄️',
  name: 'Glaciar Ártico',
  subtitle: 'Copos polares (Coral, Zafiro, Menta, Violeta)',
  thumb: 'linear-gradient(145deg,#f43f5e 0%,#2563eb 38%,#10b981 70%,#8b5cf6 100%)',
  colors: {
    [CardColor.RED]: '#f43f5e',
    [CardColor.BLUE]: '#2563eb',
    [CardColor.GREEN]: '#10b981',
    [CardColor.YELLOW]: '#8b5cf6',
    [CardColor.WILD]: '#091b30',
  },
  colorNames: ['Coral', 'Zafiro', 'Menta', 'Violeta'],
  highlight: { mode: 'frost_crystals', color: '#0284c7', accent: '#bae6fd', lift: 0.21, pulseSpeed: 3.9 },
  outerBg: '#ffffff',
  backBg: '#091b30',
  rimStroke: '#38bdf8',
  ovalFill: '#ffffff',
  ovalStroke: '#7dd3fc',
  ovalStrokeWidth: 10,
  backOvalFill: '#0284c7',
  backOvalStroke: '#a7f3d0',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#091b30',
  discardCardFill: '#ffffff',
  discardCardStroke: '#091b30',
  discardOvalStroke: '#bae6fd',

  draw_bg(g, { W, H, isBack }) {
    // Ondas brillantes de aurora boreal
    g.save();
    const aur = g.createLinearGradient(0, 0, W, H);
    aur.addColorStop(0, isBack ? 'rgba(56,189,248,0.34)' : 'rgba(255,255,255,0.3)');
    aur.addColorStop(0.5, isBack ? 'rgba(110,231,183,0.28)' : 'rgba(224,242,254,0.24)');
    aur.addColorStop(1, 'rgba(56,189,248,0)');
    g.fillStyle = aur;
    g.beginPath();
    g.moveTo(0, H * 0.12);
    g.bezierCurveTo(W * 0.35, H * 0.04, W * 0.65, H * 0.34, W, H * 0.22);
    g.lineTo(W, H * 0.56);
    g.bezierCurveTo(W * 0.6, H * 0.68, W * 0.3, H * 0.4, 0, H * 0.48);
    g.closePath();
    g.fill();

    // Picos de glaciar abajo
    g.fillStyle = isBack ? 'rgba(186,230,253,0.16)' : 'rgba(255,255,255,0.24)';
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(W * 0.28, H * 0.78);
    g.lineTo(W * 0.52, H * 0.9);
    g.lineTo(W * 0.76, H * 0.76);
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    draw_snowflake(g, W / 2, H / 2, 220, 'rgba(186,230,253,0.44)', 9);
  },

  draw_frame(g, { W, H, isBack }) {
    // Copos de nieve nítidos en esquinas libres
    const col = isBack ? 'rgba(186,230,253,0.72)' : 'rgba(255,255,255,0.82)';
    draw_snowflake(g, W - 74, 76, 26, col, 3.5);
    draw_snowflake(g, 74, H - 76, 26, col, 3.5);
  },
});
