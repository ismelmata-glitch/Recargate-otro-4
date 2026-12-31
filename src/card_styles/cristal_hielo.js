// Estilo de cartas: Palacio de Escarcha (escenario cristal_hielo).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'cristal_hielo',
  cat: 'interior',
  scenario: 'cristal_hielo',
  badge: 'Cámara',
  icon: '❄️',
  name: 'Palacio de Escarcha',
  subtitle: 'Cuarzo glacial y aurora boreal',
  thumb: 'linear-gradient(145deg,#e82936 0%,#0f73ed 36%,#18b050 68%,#ffd000 100%)',
  colors: {
    [CardColor.RED]: '#e82936',
    [CardColor.BLUE]: '#0f73ed',
    [CardColor.GREEN]: '#18b050',
    [CardColor.YELLOW]: '#ffd000',
    [CardColor.WILD]: '#04101d',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'frost_crystals', color: '#e0f2fe', accent: '#6ee7b7', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#0c2842',
  backBg: '#04101d',
  rimStroke: '#e0f2fe',
  darkOval: true,
  ovalFill: 'rgba(4,16,29,0.86)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(4,16,29,0.48)',
  wildOvalStroke: '#bae6fd',
  textStroke: '#02070f',
  cornerStroke: '#02070f',
  backOvalFill: '#0284c7',
  backOvalStroke: '#e0f2fe',
  backOvalWidth: 12,
  backUnoFill: '#f0f9ff',
  backUnoStroke: '#02070f',
  discardCardFill: '#0c2842',
  discardCardStroke: '#e0f2fe',
  discardArrowColor: '#6ee7b7',
  discardOvalStroke: '#e0f2fe',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(2,132,199,0.72)' : 'rgba(240,249,255,0.22)');
    bg.addColorStop(1, isBack || wild ? '#04101d' : 'rgba(12,40,66,0.4)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Malla hexagonal de hielo
    g.save();
    g.strokeStyle = isBack || wild ? '#e0f2fe' : 'rgba(240,249,255,0.28)';
    g.globalAlpha = isBack || wild ? 0.22 : 1;
    g.lineWidth = 2;
    const stepY = 56, stepX = 64, rad = 22;
    for (let y = 0; y < H + stepY; y += stepY) {
      for (let x = 0; x < W + stepX; x += stepX) {
        const ox = (Math.round(y / stepY) % 2) * (stepX / 2);
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const px = x + ox + Math.cos(a) * rad;
          const py = y + Math.sin(a) * rad;
          if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath();
        g.stroke();
      }
    }
    g.globalAlpha = 1;

    // Doble marco escarchado con brillo
    g.shadowColor = '#e0f2fe';
    g.shadowBlur = 16;
    g.strokeStyle = isBack || wild ? '#e0f2fe' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 30, 30, W - 60, H - 60, 26);
    g.stroke();
    g.shadowBlur = 0;

    g.strokeStyle = 'rgba(224,242,254,0.68)';
    g.lineWidth = 3.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 18);
    g.stroke();

    // Brillo cristalino foil
    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.2)');
    fg.addColorStop(0.55, 'rgba(110,231,183,0.16)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#e0f2fe';
    g.font = '28px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.fillText('✦', cx, cy);
    }
    g.restore();
  },
});
