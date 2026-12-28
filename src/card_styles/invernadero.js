// Estilo de cartas: Invernadero Botánico (escenario invernadero).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'invernadero',
  cat: 'interior',
  scenario: 'invernadero',
  badge: 'Jardín',
  icon: '🌿',
  name: 'Invernadero Botánico',
  subtitle: 'Hierro forjado, jade y rocío solar',
  thumb: 'linear-gradient(180deg,#091914 0%,#0f766e 52%,#fde047 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#0284c7',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#fde047',
    [CardColor.WILD]: '#091914',
  },
  colorNames: ['Amapola', 'Rocío', 'Jade', 'Sol'],
  highlight: { mode: 'fairy_lights', color: '#86efac', accent: '#fde047', lift: 0.2, pulseSpeed: 3.8 },
  outerBg: '#15332a',
  backBg: '#091914',
  rimStroke: '#fde047',
  darkOval: true,
  ovalFill: 'rgba(9,25,20,0.86)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(9,25,20,0.52)',
  wildOvalStroke: '#fef08a',
  textStroke: '#030a08',
  cornerStroke: '#030a08',
  backOvalFill: '#0f766e',
  backOvalStroke: '#fde047',
  backOvalWidth: 12,
  backUnoFill: '#ecfdf5',
  backUnoStroke: '#030a08',
  discardCardFill: '#15332a',
  discardCardStroke: '#fde047',
  discardArrowColor: '#86efac',
  discardOvalStroke: '#fde047',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(15,118,110,0.7)' : 'rgba(236,253,245,0.16)');
    bg.addColorStop(1, isBack || wild ? '#091914' : 'rgba(21,51,42,0.4)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Arcos concéntricos de cúpula botánica
    g.save();
    g.strokeStyle = isBack || wild ? '#fde047' : 'rgba(254,240,138,0.28)';
    g.globalAlpha = isBack || wild ? 0.22 : 1;
    g.lineWidth = 2.5;
    for (let r = 64; r < H * 0.62; r += 46) {
      g.beginPath(); g.arc(W / 2, H / 2, r, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;

    // Doble marco forjado
    g.strokeStyle = isBack || wild ? '#fde047' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 30, 30, W - 60, H - 60, 26);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(134,239,172,0.65)' : 'rgba(253,224,71,0.72)';
    g.lineWidth = 3.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 18);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#fde047';
    g.font = '26px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.fillText('✿', cx, cy);
    }
    g.restore();
  },
});
