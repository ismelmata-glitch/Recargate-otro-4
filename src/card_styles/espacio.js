// Estilo de cartas: Galaxia Neón (escenario espacio).
// Anillo planetario visible al frente, estrellas brillantes y paleta cósmica (Nova, Cian, Neón, Violeta).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'espacio',
  cat: 'planet',
  scenario: 'espacio',
  badge: 'Planeta',
  icon: '🪐',
  name: 'Galaxia Neón',
  subtitle: 'Cosmos estelar (Nova, Cian, Neón, Violeta)',
  thumb: 'linear-gradient(145deg,#f43f5e 0%,#0ea5e9 38%,#10b981 70%,#a855f7 100%)',
  colors: {
    [CardColor.RED]: '#f43f5e',
    [CardColor.BLUE]: '#0ea5e9',
    [CardColor.GREEN]: '#10b981',
    [CardColor.YELLOW]: '#a855f7',
    [CardColor.WILD]: '#0b0d24',
  },
  colorNames: ['Nova', 'Cian', 'Neón', 'Violeta'],
  highlight: { mode: 'orbital_halo', color: '#c084fc', accent: '#67e8f9', lift: 0.2, pulseSpeed: 4.5 },
  outerBg: '#334185',
  backBg: '#0c102b',
  rimStroke: '#a78bfa',
  darkOval: true,
  ovalFill: 'rgba(12,16,44,0.74)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(12,16,44,0.44)',
  wildOvalStroke: '#e9d5ff',
  textStroke: '#070919',
  cornerStroke: '#070919',
  backOvalFill: '#4c1d95',
  backOvalStroke: '#38bdf8',
  backOvalWidth: 12,
  backUnoFill: '#ecfeff',
  backUnoStroke: '#090b1d',
  discardCardFill: '#171e46',
  discardCardStroke: '#e9d5ff',
  discardArrowColor: '#67e8f9',
  discardOvalStroke: '#e9d5ff',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const neb = g.createRadialGradient(W / 2, H / 2, 36, W / 2, H / 2, 360);
    neb.addColorStop(0, isBack || wild ? 'rgba(109,40,217,0.52)' : 'rgba(255,255,255,0.12)');
    neb.addColorStop(1, isBack || wild ? '#0c102b' : 'rgba(12,16,44,0.22)');
    g.fillStyle = neb;
    g.fillRect(0, 0, W, H);

    g.save();
    g.strokeStyle = isBack || wild ? '#a78bfa' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 34, 34, W - 68, H - 68, 28);
    g.stroke();

    // Anillo orbital planetario bien visible
    g.translate(W / 2, H / 2);
    g.rotate(-0.46);
    g.strokeStyle = isBack ? 'rgba(56,189,248,0.48)' : 'rgba(255,255,255,0.36)';
    g.lineWidth = 12;
    g.beginPath();
    g.ellipse(0, 0, 290, 74, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    // Estrellas de 4 puntas visibles
    g.save();
    g.fillStyle = '#ffffff';
    for (const [x, y, r] of [[78, 178, 5], [430, 146, 5.5], [108, 608, 5], [412, 622, 5.5], [182, 86, 4], [340, 680, 4]]) {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-0.46);
    g.strokeStyle = 'rgba(192,132,252,0.55)';
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(0, 0, 250, 56, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Mini planeta con anillo en las esquinas libres
    g.save();
    for (const [cx, cy] of [[W - 76, 76], [76, H - 76]]) {
      g.fillStyle = '#c084fc';
      g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#67e8f9';
      g.lineWidth = 3.5;
      g.beginPath(); g.ellipse(cx, cy, 26, 8, -0.35, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  },
});
