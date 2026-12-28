// Estilo de cartas: Reino Volcánico (escenario volcán).
// Obsidiana oscura con grietas de magma nítidas y brasas ardientes.
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'volcan',
  cat: 'planet',
  scenario: 'volcan',
  badge: 'Planeta',
  icon: '🌋',
  name: 'Reino Volcánico',
  subtitle: 'Magma y obsidiana (Lava, Cian, Azufre, Ámbar)',
  thumb: 'linear-gradient(145deg,#ef4444 0%,#06b6d4 38%,#22c55e 70%,#f59e0b 100%)',
  colors: {
    [CardColor.RED]: '#ef4444',
    [CardColor.BLUE]: '#06b6d4',
    [CardColor.GREEN]: '#22c55e',
    [CardColor.YELLOW]: '#f59e0b',
    [CardColor.WILD]: '#180d0a',
  },
  colorNames: ['Lava', 'Cian', 'Azufre', 'Ámbar'],
  highlight: { mode: 'ember_blaze', color: '#fb923c', accent: '#fde047', lift: 0.2, pulseSpeed: 4.8 },
  outerBg: '#4f2014',
  backBg: '#1c0b07',
  rimStroke: '#f97316',
  darkOval: true,
  ovalFill: 'rgba(28,11,7,0.74)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(28,11,7,0.44)',
  wildOvalStroke: '#fed7aa',
  textStroke: '#0d0604',
  cornerStroke: '#0d0604',
  backOvalFill: '#9a3412',
  backOvalStroke: '#fb923c',
  backOvalWidth: 14,
  backUnoFill: '#ffffff',
  backUnoStroke: '#1a0a06',
  discardCardFill: '#2f1610',
  discardCardStroke: '#fed7aa',
  discardArrowColor: '#fde047',
  discardOvalStroke: '#f97316',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 360);
    gr.addColorStop(0, isBack || wild ? '#2e120a' : 'rgba(255,215,170,0.12)');
    gr.addColorStop(1, isBack || wild ? '#1a0a06' : 'rgba(28,10,5,0.22)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);

    const vein = isBack || wild ? '#f97316' : hex;
    g.save();
    g.strokeStyle = vein;
    g.lineWidth = 10;
    rounded_rect(g, 34, 34, W - 68, H - 68, 28);
    g.stroke();

    // Grietas volcánicas luminosas y gruesas
    g.globalAlpha = 0.85;
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(34, 168); g.lineTo(116, 226); g.lineTo(82, 310); g.lineTo(156, 372);
    g.moveTo(W - 36, H - 150); g.lineTo(W - 118, H - 216); g.lineTo(W - 76, H - 294);
    g.stroke();
    g.restore();

    g.save();
    g.fillStyle = '#fed7aa';
    g.globalAlpha = 0.82;
    for (const [x, y, r] of [[86, 610, 6], [140, 668, 5], [398, 600, 7], [426, 174, 5], [92, 134, 5]]) {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    const rg = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 230);
    rg.addColorStop(0, 'rgba(251,146,60,0.48)');
    rg.addColorStop(1, 'rgba(251,146,60,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
  },

  draw_frame(g, { W, H }) {
    // Llamas estilizadas en esquinas libres
    g.save();
    g.fillStyle = '#fb923c';
    for (const [cx, cy] of [[W - 74, 78], [74, H - 72]]) {
      g.beginPath();
      g.moveTo(cx, cy - 20);
      g.quadraticCurveTo(cx + 20, cy + 4, cx, cy + 16);
      g.quadraticCurveTo(cx - 20, cy + 4, cx, cy - 20);
      g.fill();
    }
    g.restore();
  },
});
